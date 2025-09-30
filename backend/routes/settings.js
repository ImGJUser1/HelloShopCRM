const express = require('express');
const { body, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const CryptoJS = require('crypto-js');
const { google } = require('googleapis');
const router = express.Router();
const dbBackups = new PouchDB('backups');
const dbAuth = new PouchDB('auth');

// Import oauth2Client from server.js
const { oauth2Client } = require('../server');

// Validation wrapper
const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Create a backup
router.post('/backup', async (req, res, next) => {
  try {
    const databases = ['customers', 'leads', 'messages', 'tasks', 'receipts', 'payments', 'templates', 'auth'];
    const allDocs = await Promise.all(
      databases.map(dbName => new PouchDB(dbName).allDocs({ include_docs: true }))
    );
    const encrypted = CryptoJS.AES.encrypt(
      JSON.stringify(allDocs),
      process.env.ENCRYPTION_KEY || 'secret-key'
    ).toString();
    const backup = {
      _id: new Date().toISOString(),
      data: encrypted,
      createdAt: new Date(),
    };
    await dbBackups.put(backup);

    // Optional: Sync to Google Drive
    if (process.env.GOOGLE_ACCESS_TOKEN) {
      oauth2Client.setCredentials({ access_token: process.env.GOOGLE_ACCESS_TOKEN });
      const drive = google.drive({ version: 'v3', auth: oauth2Client });
      await drive.files.create({
        requestBody: { name: `helloshop_backup_${backup._id}.json` },
        media: { mimeType: 'application/json', body: JSON.stringify(backup) },
      });
      backup.googleDriveId = backup._id;
    }

    res.status(201).json({ message: 'Backup completed', backupId: backup._id });
  } catch (e) {
    next(e);
  }
});

// Restore a backup
router.post('/restore/:id', validateRequest([
  body('id').isString().notEmpty(),
]), async (req, res, next) => {
  try {
    const { id } = req.params;
    const backup = await dbBackups.get(id);
    const decrypted = CryptoJS.AES.decrypt(backup.data, process.env.ENCRYPTION_KEY || 'secret-key').toString(CryptoJS.enc.Utf8);
    const allDocs = JSON.parse(decrypted);

    const databases = ['customers', 'leads', 'messages', 'tasks', 'receipts', 'payments', 'templates', 'auth'];
    await Promise.all(
      databases.map(async (dbName, index) => {
        const db = new PouchDB(dbName);
        await db.bulkDocs(allDocs[index].rows.map(row => row.doc));
      })
    );

    res.json({ message: 'Backup restored successfully' });
  } catch (e) {
    if (e.status === 404) {
      return res.status(404).json({ error: 'Backup not found' });
    }
    next(e);
  }
});

// Configure 2FA
router.post('/2fa', validateRequest([
  body('phone').isString().isLength({ min: 10, max: 15 }).trim(),
]), async (req, res, next) => {
  try {
    const { phone } = req.body;
    const otp = Math.floor(100000 + Math.random() * 900000).toString(); // Generate 6-digit OTP
    await dbAuth.put({ _id: `2fa_${phone}`, phone, otp, createdAt: new Date() });

    // Placeholder: Send OTP via WhatsApp (using sendWhatsAppMessage from server.js)
    const { sendWhatsAppMessage } = require('../server');
    await sendWhatsAppMessage(phone, '2fa_otp', [{ type: 'text', text: `Your OTP is ${otp}` }]);

    res.json({ message: '2FA OTP sent' });
  } catch (e) {
    next(e);
  }
});

// Verify 2FA OTP
router.post('/2fa/verify', validateRequest([
  body('phone').isString().isLength({ min: 10, max: 15 }).trim(),
  body('otp').isString().isLength({ min: 6, max: 6 }),
]), async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    const authDoc = await dbAuth.get(`2fa_${phone}`);
    if (authDoc.otp !== otp) {
      return res.status(400).json({ error: 'Invalid OTP' });
    }
    await dbAuth.put({ ...authDoc, verified: true, verifiedAt: new Date() });
    res.json({ message: '2FA verified successfully' });
  } catch (e) {
    if (e.status === 404) {
      return res.status(404).json({ error: '2FA session not found' });
    }
    next(e);
  }
});

// Google OAuth2 callback for Calendar/Drive
router.post('/google-auth', validateRequest([
  body('code').isString().notEmpty(),
]), async (req, res, next) => {
  try {
    const { code } = req.body;
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Save tokens to auth database
    await dbAuth.put({
      _id: 'google_auth',
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiry: tokens.expiry_date,
      createdAt: new Date(),
    });

    res.json({ message: 'Google authentication successful' });
  } catch (e) {
    next(e);
  }
});

// Get all backups
router.get('/backups', async (req, res, next) => {
  try {
    const { rows } = await dbBackups.allDocs({ include_docs: true });
    const backups = rows.map(r => ({
      id: r.doc._id,
      createdAt: r.doc.createdAt,
      googleDriveId: r.doc.googleDriveId || null,
    }));
    res.json({ data: backups });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
