const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const PouchDB = require('pouchdb');
const { renderTemplate } = require('./templateRenderer');

const router = express.Router();

const dbCustomers = new PouchDB('customers');
const dbReceipts = new PouchDB('receipts');

const UPLOAD_DIR = path.join(__dirname, 'uploads');

const upload = multer({
  dest: UPLOAD_DIR,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

let whatsappConnected = true;  // simulate connected for demo

async function sendWhatsApp(msg) {
  if (!whatsappConnected) throw new Error('WhatsApp not connected');
  // Your WhatsApp API calling logic here
  console.log('WhatsApp sent:', msg);
  return { success: true };
}

router.post('/api/send-quotation', upload.single('uploadedFile'), async (req, res, next) => {
  try {
    let { customerId, items, date, type, includePaymentLink, notes, newCustomer } = req.body;

    if (!customerId && !newCustomer) return res.status(400).json({ error: 'Customer info required' });

    if (typeof items === 'string') items = JSON.parse(items);
    if (typeof newCustomer === 'string') newCustomer = JSON.parse(newCustomer);

    includePaymentLink = includePaymentLink === 'true' || includePaymentLink === true;

    // Load business profile
    const settingPath = path.join(__dirname, '../settings.json');
    let settingData = {};
    try {
      const sRaw = await fs.readFile(settingPath, 'utf8');
      const sJson = JSON.parse(sRaw);
      settingData = sJson.businessProfile || {};
    } catch {}

    // Handle customer record
    let customerDoc;
    if (newCustomer) {
      const cid = `customer_${newCustomer.phone}`;
      const custDoc = {
        _id: cid,
        name: newCustomer.name,
        phone: newCustomer.phone,
        language: newCustomer.language || 'en',
        purchases: [],
        createdAt: new Date(),
      };
      try {
        await dbCustomers.put(custDoc);
        customerDoc = await dbCustomers.get(cid);
      } catch (e) {
        if (e.status === 409) {
          const existing = await dbCustomers.get(cid);
          await dbCustomers.put({ ...existing, ...custDoc, updatedAt: new Date() });
          customerDoc = await dbCustomers.get(cid);
        } else throw e;
      }
    } else {
      customerDoc = await dbCustomers.get(`customer_${customerId}`);
    }

    const receiptId = `receipt_${Date.now()}_${customerDoc._id}`;
    const totalAmt = items.reduce((acc, i) => acc + i.qty * i.price, 0);

    let receiptDoc = {
      _id: receiptId,
      customerId: customerDoc._id,
      type,
      items,
      total: totalAmt,
      notes: notes || '',
      date: new Date(date),
      status: 'pending',
      createdAt: new Date(),
    };

    if (req.file) {
      const ext = path.extname(req.file.originalname);
      const newFilename = `${receiptId}${ext}`;
      const newPath = path.join(UPLOAD_DIR, newFilename);
      await fs.rename(req.file.path, newPath);
      receiptDoc.filePath = `/uploads/${newFilename}`;
    }

    await dbReceipts.put(receiptDoc);

    const templateData = {
      ...settingData,
      customerName: customerDoc.name,
      customerPhone: customerDoc.phone,
      date: new Date(date).toLocaleDateString(),
      type,
      items: items.map(i => ({
        name: i.name,
        description: i.description || '',
        qty: i.qty,
        price: i.price.toFixed(2),
        total: (i.qty * i.price).toFixed(2),
      })),
      totalAmount: totalAmt.toFixed(2),
      includePaymentLink,
      paymentLink: includePaymentLink ? `https://pay.example.com/${receiptId}` : null,
      uploadedImage: receiptDoc.filePath || null,
    };

    const html = await renderTemplate('defaultTemplate.html', templateData);

    if (includePaymentLink && type === 'bill' && whatsappConnected) {
      try {
        await sendWhatsApp({
          phone: customerDoc.phone,
          message: `Hi ${customerDoc.name}, your bill is ready. Pay here: ${templateData.paymentLink}`,
        });
        await dbReceipts.put({
          ...receiptDoc,
          paymentLink: templateData.paymentLink,
          paymentLinkGeneratedAt: new Date(),
        });
      } catch (e) {
        console.error('WhatsApp send failed', e);
      }
    }

    res.json({ html, paymentLink: templateData.paymentLink });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
