// server.js
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const axios = require('axios');
const PouchDB = require('pouchdb');
const { body, query, param, validationResult } = require('express-validator');
const cron = require('node-cron');
const fs = require('fs').promises;
const fssync = require('fs');
const path = require('path');
const QRCode = require('qrcode');
const multer = require('multer');

// ---------- PouchDB ----------
const dbCustomers = new PouchDB('customers');
const dbCampaigns = new PouchDB('campaigns');
const dbReceipts  = new PouchDB('receipts');
const dbPayments  = new PouchDB('payments');
const dbTemplates = new PouchDB('templates');
const dbAuth      = new PouchDB('auth');

// ---------- Helpers ----------
const UPLOAD_DIR = path.join(__dirname, 'uploads');
if (!fssync.existsSync(UPLOAD_DIR)) fssync.mkdirSync(UPLOAD_DIR, { recursive: true });

// Multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB

// Language/i18n-lite: en default, optional ?lang or Accept-Language
const i18nMiddleware = (req, _res, next) => {
  const headerLang = req.headers['accept-language']?.split(',')[0]?.slice(0, 2);
  req.language = (req.query.lang || headerLang || 'en').toLowerCase();
  req.tr = (en, hi) => (req.language === 'hi' ? (hi || en) : en);
  next();
};

// Validation wrapper
const validateRequest = (validations) => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Pouch upsert by id
async function upsert(db, id, updater) {
  try {
    const doc = await db.get(id);
    const updated = await updater(doc);
    return db.put({ ...doc, ...updated });
  } catch (e) {
    if (e.status === 404) {
      const created = await updater({ _id: id });
      return db.put({ _id: id, ...created });
    }
    throw e;
  }
}

// ---------- WhatsApp Auth + Send ----------
let cachedWhatsAppCreds = null;
let lastTokenFetchTime = 0;
const TOKEN_CACHE_MS = 5 * 60 * 1000;

async function getWhatsAppCredentials() {
  if (cachedWhatsAppCreds && Date.now() - lastTokenFetchTime < TOKEN_CACHE_MS) {
    return cachedWhatsAppCreds;
  }

  // 1) Try stored token
  let authDoc = null;
  try { authDoc = await dbAuth.get('whatsapp_auth'); } catch {}

  const tryToken = async (token) => {
    const meResp = await axios.get('https://graph.facebook.com/v20.0/me', {
      headers: { Authorization: `Bearer ${token}` }, timeout: 8000,
    });
    const businessAccountId = meResp.data.id;
    const phoneResp = await axios.get(`https://graph.facebook.com/v20.0/${businessAccountId}/phone_numbers`, {
      headers: { Authorization: `Bearer ${token}` }, timeout: 8000,
    });
    const phoneNumberId = phoneResp.data?.data?.[0]?.id;
    if (!phoneNumberId) throw new Error('No phone number connected to business account');
    cachedWhatsAppCreds = { token, phoneNumberId, businessAccountId };
    lastTokenFetchTime = Date.now();
    return cachedWhatsAppCreds;
  };

  try {
    if (authDoc?.token) {
      try {
        const creds = await tryToken(authDoc.token);
        return creds;
      } catch {
        // drop invalid token
        try { await dbAuth.remove(authDoc); } catch {}
      }
    }
    // 2) Fallback to platform token
    const platformToken = process.env.WHATSAPP_TOKEN;
    if (!platformToken) throw new Error('WHATSAPP_TOKEN missing');
    const creds = await tryToken(platformToken);
    // store/update
    await upsert(dbAuth, 'whatsapp_auth', (doc) => ({ ...doc, token: platformToken, createdAt: new Date() }));
    return creds;
  } catch (err) {
    const msg = err.response?.data?.error?.message || err.message;
    throw new Error(`WhatsApp authentication failed: ${msg}`);
  }
}

async function sendWhatsAppMessage({ to, template, parameters, language = 'en', retries = 3 }) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const { token, phoneNumberId } = await getWhatsAppCredentials();
      const payload = {
        messaging_product: 'whatsapp',
        to,
        type: 'template',
        template: {
          name: template,
          language: { code: language },
          components: [{ type: 'body', parameters }],
        },
      };
      const resp = await axios.post(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        payload,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 15000 }
      );
      return resp.data;
    } catch (err) {
      if (attempt === retries) {
        const msg = err.response?.data?.error?.message || err.message;
        throw new Error(`WhatsApp send failed: ${msg}`);
      }
      await new Promise(r => setTimeout(r, 1000 * attempt));
    }
  }
}

// ---------- App ----------
const app = express();

// Security & perf
app.use(helmet());
app.use(compression());

// CORS (tighten origin in prod)
app.use(cors({ origin: '*', methods: ['GET','POST','PUT','DELETE'], allowedHeaders: ['Content-Type','Authorization','Accept-Language'] }));

// Body parsers
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// i18n-lite
app.use(i18nMiddleware);

// Rate limit (per-IP). Message must be a function to access req.
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: (req) => ({
    error: req.tr('Too many requests, try again later', 'बहुत अधिक अनुरोध, बाद में पुनः प्रयास करें'),
  }),
});
app.use(limiter);

// Static uploads
app.use('/uploads', express.static(UPLOAD_DIR));

// ---------- Health ----------
app.get('/api/health', async (req, res) => {
  let wa = false;
  try { await getWhatsAppCredentials(); wa = true; } catch {}
  res.json({ status: 'OK', whatsappAuthenticated: wa, timestamp: new Date().toISOString() });
});

// ---------- WhatsApp auth kickoff ----------
app.post(
  '/api/auth/whatsapp',
  validateRequest([
    body('query').optional().isString(),
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
  ]),
  async (req, res, next) => {
    try {
      try {
        await getWhatsAppCredentials();
        return res.json({ authenticated: true });
      } catch {
        const qrCodeUrl = await QRCode.toDataURL('https://business.whatsapp.com/setup');
        return res.json({
          authenticated: false,
          qrCodeUrl,
          message: req.tr('Set up a WhatsApp Business Account', 'व्हाट्सएप बिज़नेस खाता सेटअप करें'),
        });
      }
    } catch (e) { next(e); }
  }
);

// ---------- Customers ----------
app.post(
  '/api/customers',
  validateRequest([
    body('name').isString().notEmpty().trim(),
    body('phone').isString().isLength({ min: 10, max: 15 }).trim(),
    body('tags').optional().isArray(),
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
  ]),
  async (req, res, next) => {
    try {
      const { name, phone, tags = [], language } = req.body;
      const id = `customer_${phone}`;
      const doc = {
        _id: id,
        name, phone, tags,
        language: (language || req.language || 'en').toLowerCase(),
        purchases: [],
        createdAt: new Date(),
      };
      try {
        await dbCustomers.put(doc);
      } catch (e) {
        if (e.status === 409) {
          // Already exists -> update minimal fields
          await upsert(dbCustomers, id, (d) => ({
            ...d,
            name, phone, tags, language: doc.language, updatedAt: new Date(),
          }));
        } else { throw e; }
      }
      const saved = await dbCustomers.get(id);
      res.status(201).json(saved);
    } catch (e) { next(e); }
  }
);

app.put(
  '/api/customers/:id',
  validateRequest([
    param('id').isString().notEmpty(),
    body('name').optional().isString().notEmpty().trim(),
    body('phone').optional().isString().isLength({ min: 10, max: 15 }).trim(),
    body('email').optional().isEmail().normalizeEmail(),
    body('tags').optional().isArray(),
    body('address').optional().isString().trim(),
    body('creditEnabled').optional().isBoolean(),
    body('creditLimit').optional().isInt({ min: 0 }),
  ]),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      let customer;
      try { customer = await dbCustomers.get(id); }
      catch { return res.status(404).json({ error: req.tr('Customer not found','ग्राहक नहीं मिला') }); }

      const { name, phone, email, tags, address, creditEnabled, creditLimit } = req.body;
      let updated = {
        ...customer,
        ...(name && { name }),
        ...(phone && { phone }),
        ...(email && { email }),
        ...(tags && { tags }),
        ...(address && { address }),
        ...(typeof creditEnabled === 'boolean' && { creditEnabled }),
        ...(typeof creditLimit === 'number' && { creditLimit }),
        updatedAt: new Date(),
      };

      // Handle id change if phone changes
      if (phone && id !== `customer_${phone}`) {
        updated._id = `customer_${phone}`;
        delete updated._rev;
        await dbCustomers.put(updated);
        await dbCustomers.remove(customer);
      } else {
        await dbCustomers.put(updated);
      }

      const fresh = phone ? await dbCustomers.get(`customer_${phone}`) : await dbCustomers.get(id);
      res.json({ message: req.tr('Customer updated successfully','ग्राहक सफलतापूर्वक अपडेट किया गया'), customer: fresh });
    } catch (e) { next(e); }
  }
);

// Search + pagination
app.get(
  '/api/customers',
  validateRequest([
    query('search').optional().isString().trim(),
    query('tags').optional().isString(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ]),
  async (req, res, next) => {
    try {
      const { search, tags, page = 1, limit = 20 } = req.query;
      const { rows } = await dbCustomers.allDocs({ include_docs: true });
      let list = rows.map(r => r.doc);
      if (search) {
        const rx = new RegExp(search, 'i');
        list = list.filter(c => rx.test(c.name) || rx.test(c.phone || ''));
      }
      if (tags) {
        const tagArr = tags.split(',').map(s => s.trim());
        list = list.filter(c => Array.isArray(c.tags) && c.tags.some(t => tagArr.includes(String(t))));
      }
      const total = list.length;
      const start = (page - 1) * limit;
      res.json({
        data: list.slice(start, start + limit),
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      });
    } catch (e) { next(e); }
  }
);

// ---------- Campaigns ----------
async function resolveSegmentCustomers(segment) {
  const all = await dbCustomers.allDocs({ include_docs: true });
  if (!segment || segment.includes('all')) return all.rows.map(r => r.doc);
  return all.rows.map(r => r.doc).filter(c => Array.isArray(c.tags) && c.tags.some(t => segment.includes(t)));
}

app.post(
  '/api/campaigns',
  validateRequest([
    body('template').isString().notEmpty().trim(),
    body('segment').isArray().notEmpty(),
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
    body('schedule').optional().isISO8601(),
  ]),
  async (req, res, next) => {
    try {
      const { template, segment, schedule, language } = req.body;
      const campaign = {
        _id: `campaign_${Date.now()}`,
        template,
        segment,
        schedule: schedule ? new Date(schedule) : null,
        language: (language || 'en').toLowerCase(),
        createdAt: new Date(),
        sent: false,
      };
      await dbCampaigns.put(campaign);

      // Immediate send if no schedule
      if (!campaign.schedule) {
        try {
          await getWhatsAppCredentials();
          const customers = await resolveSegmentCustomers(segment);
          await Promise.all(customers.map((c) =>
            sendWhatsAppMessage({
              to: c.phone,
              template,
              parameters: [{ type: 'text', text: c.name }],
              language: c.language || campaign.language || 'en',
            })
          ));
          campaign.sent = true;
          await dbCampaigns.put(campaign);
        } catch (err) {
          const qrCodeUrl = await QRCode.toDataURL('https://business.whatsapp.com/setup');
          return res.status(401).json({
            error: 'WhatsApp authentication required for immediate campaign sending',
            qrCodeUrl,
          });
        }
      }
      res.status(201).json(campaign);
    } catch (e) { next(e); }
  }
);

// List campaigns
app.get(
  '/api/campaigns',
  validateRequest([
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
  ]),
  async (req, res, next) => {
    try {
      const { page = 1, limit = 20 } = req.query;
      const { rows } = await dbCampaigns.allDocs({ include_docs: true });
      const campaigns = rows.map(r => r.doc).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      const total = campaigns.length;
      const start = (page - 1) * limit;
      res.json({ data: campaigns.slice(start, start + limit), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
    } catch (e) { next(e); }
  }
);

// Cron: send scheduled each minute
cron.schedule('* * * * *', async () => {
  try {
    await getWhatsAppCredentials();
    const now = new Date();
    const { rows } = await dbCampaigns.allDocs({ include_docs: true });
    const toSend = rows.map(r => r.doc).filter(c => c.schedule && new Date(c.schedule) <= now && !c.sent);

    for (const c of toSend) {
      const customers = await resolveSegmentCustomers(c.segment);
      await Promise.all(customers.map((cust) =>
        sendWhatsAppMessage({
          to: cust.phone,
          template: c.template,
          parameters: [{ type: 'text', text: cust.name }],
          language: cust.language || c.language || 'en',
        })
      ));
      c.sent = true;
      await dbCampaigns.put(c);
      console.log(`Campaign ${c._id} sent at ${now.toISOString()}`);
    }
  } catch (e) {
    console.error('Campaign scheduling error:', e.message);
  }
});

// ---------- Templates ----------
app.get('/api/templates', async (_req, res, next) => {
  try {
    const { rows } = await dbTemplates.allDocs({ include_docs: true });
    res.json(rows.map(r => r.doc));
  } catch (e) { next(e); }
});

app.post(
  '/api/templates',
  validateRequest([ body('name').isString().notEmpty().trim(), body('content').isObject() ]),
  async (req, res, next) => {
    try {
      const doc = { _id: `template_${Date.now()}`, name: req.body.name, content: req.body.content, approved: false, createdAt: new Date() };
      await dbTemplates.put(doc);
      res.status(201).json(doc);
    } catch (e) { next(e); }
  }
);

// ---------- Settings ----------
app.post(
  '/api/settings',
  validateRequest([
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
    body('features').optional().isObject(),
    body('businessProfile').optional().isObject(),
  ]),
  async (req, res, next) => {
    try {
      const settingsPath = path.join(__dirname, '../settings.json');
      let settings = {};
      try { settings = JSON.parse(await fs.readFile(settingsPath, 'utf-8')); } catch {}
      settings.language = (req.body.language || settings.language || 'en').toLowerCase();
      settings.features = req.body.features || settings.features || {};
      settings.businessProfile = req.body.businessProfile || settings.businessProfile || {};
      await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2));
      res.json({ message: 'Settings saved', settings });
    } catch (e) { next(e); }
  }
);

app.get('/api/settings', async (_req, res, next) => {
  try {
    const raw = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf-8');
    res.json(JSON.parse(raw));
  } catch (e) { next(e); }
});

// ---------- Send quotation/bill ----------
app.post(
  '/api/send-quotation',
  upload.single('uploadedFile'),
  validateRequest([
    body('customerId').isString().notEmpty().trim(),   // pass only the phone part, we prepend
    body('date').isISO8601(),
    body('type').isIn(['bill', 'quotation']),
    body('includePaymentLink').optional().isBoolean(),
    body('notes').optional().isString(),
    body('items').isArray({ min: 1 }).custom((items) => {
      const ok = items.every(it => it.name && typeof it.qty === 'number' && it.qty > 0 && typeof it.price === 'number' && it.price >= 0);
      if (!ok) throw new Error('Invalid items format');
      return true;
    }),
  ]),
  async (req, res, next) => {
    try {
      const { customerId, date, type, includePaymentLink, notes, items } = req.body;
      const file = req.file;

      let customer;
      try { customer = await dbCustomers.get(`customer_${customerId}`); }
      catch { return res.status(404).json({ error: req.tr('Customer not found','ग्राहक नहीं मिला') }); }

      const receiptId = `receipt_${Date.now()}_${customerId}`;
      const total = items.reduce((s, it) => s + it.qty * it.price, 0);

      const receiptDoc = {
        _id: receiptId,
        customerId: `customer_${customerId}`,
        date: new Date(date),
        type,
        items,
        total,
        notes: notes || '',
        createdAt: new Date(),
        status: 'pending',
      };

      if (file) {
        const ext = path.extname(file.originalname) || '.bin';
        const fileName = `${receiptId}${ext}`;
        const filePath = path.join(UPLOAD_DIR, fileName);
        await fs.writeFile(filePath, file.buffer);
        receiptDoc.filePath = `/uploads/${fileName}`;
      }

      await dbReceipts.put(receiptDoc);

      // Simple HTML preview
      const html = `<!DOCTYPE html>
<html lang="${req.language}">
<head><meta charset="utf-8"><title>${type === 'bill' ? 'Bill' : 'Quotation'}</title></head>
<body>
  <h1>${type === 'bill' ? 'Bill' : 'Quotation'} for ${customer.name}</h1>
  <p>Date: ${new Date(date).toLocaleDateString()}</p>
  <ul>
    ${items.map(it => `<li>${it.name} — Qty: ${it.qty} @ ₹${it.price} = ₹${(it.qty * it.price).toFixed(2)}</li>`).join('')}
  </ul>
  <p><strong>Total: ₹${total.toFixed(2)}</strong></p>
  ${notes ? `<p>Notes: ${notes}</p>` : ''}
  ${receiptDoc.filePath ? `<p>Attachment: <a href="${receiptDoc.filePath}">Download</a></p>` : ''}
</body>
</html>`;

      if (includePaymentLink && type === 'bill') {
        try {
          await getWhatsAppCredentials();
          const paymentLink = `https://example.com/pay/${receiptId}`; // TODO: replace with real link
          await sendWhatsAppMessage({
            to: customer.phone,
            template: 'payment_reminder',
            parameters: [{ type: 'text', text: customer.name }, { type: 'text', text: paymentLink }],
            language: customer.language || req.language || 'en',
          });
          await upsert(dbReceipts, receiptId, (d) => ({ ...d, paymentLinkSent: true, updatedAt: new Date() }));
        } catch (e) {
          console.error('Payment link send failed:', e.message);
        }
      }

      res.status(200).json({ html });
    } catch (e) { next(e); }
  }
);

// ---------- Error handler (last) ----------
app.use((err, req, res, _next) => {
  console.error(`Error at ${req.path}:`, err.stack || err);
  if (err.isAxiosError) {
    return res.status(502).json({ error: 'External API error', detail: err.message });
  }
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// ---------- Start ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`ShopWhatsApp CRM Backend listening on port ${PORT}`);
});
