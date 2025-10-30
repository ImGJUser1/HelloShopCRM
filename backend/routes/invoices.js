const express = require('express');
const { body, param, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const QRCode = require('qrcode');
const router = express.Router();
const dbReceipts = new PouchDB('receipts');
const dbCustomers = new PouchDB('customers');
const db = require('../utils');

const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post('/po-templates', (req, res) => {
  const { name, data, locked } = req.body;
  const id = Date.now().toString();
  db.put('po-templates', id, { name, data: JSON.stringify(data), locked, timestamp: new Date().toISOString() });
  res.json({ success: true, id });
});

// Load template
router.get('/po-templates/:id', (req, res) => {
  const template = db.get('po-templates', req.params.id);
  if (template) {
    res.json(template);
  } else {
    res.status(404).json({ error: 'Template not found' });
  }
});



router.post('/create', validateRequest([
  body('customerId').isString().notEmpty(),
  body('date').isISO8601(),
  body('items').isArray({ min: 1 }).custom(items => {
    return items.every(it =>
      it.name && typeof it.qty === 'number' && it.qty > 0 &&
      typeof it.price === 'number' && it.price >= 0 &&
      typeof it.gstRate === 'number' && [0, 5, 12, 18, 28].includes(it.gstRate)
    );
  }),
]), async (req, res, next) => {
  try {
    const { customerId, date, items } = req.body;
    const customer = await dbCustomers.get(`customer_${customerId}`);
    const gstBreakdown = items.map(item => {
      const subtotal = item.qty * item.price;
      const gstAmount = subtotal * (item.gstRate / 100);
      return {
        ...item,
        subtotal,
        cgst: gstAmount / 2, // Simplified: assumes same-state GST
        sgst: gstAmount / 2,
        igst: 0,
        total: subtotal + gstAmount,
      };
    });
    const total = gstBreakdown.reduce((sum, i) => sum + i.total, 0);
    const totalGST = gstBreakdown.reduce((sum, i) => sum + (i.cgst + i.sgst + i.igst), 0);

    const receiptId = `receipt_${Date.now()}_${customerId}`;
    const eInvoiceData = {
      SellerGSTIN: 'NA', // Replace with actual GSTIN from settings
      InvoiceNo: receiptId,
      InvoiceDate: new Date(date).toISOString(),
      TotalAmount: total.toFixed(2),
      GSTAmount: totalGST.toFixed(2),
    };
    const qrCodeUrl = await QRCode.toDataURL(JSON.stringify(eInvoiceData));

    const invoice = {
      _id: receiptId,
      customerId,
      date: new Date(date),
      items: gstBreakdown,
      total,
      totalGST,
      qrCodeUrl,
      createdAt: new Date(),
      status: 'pending',
    };
    await dbReceipts.put(invoice);
    res.status(201).json(invoice);
  } catch (e) {
    if (e.status === 404) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await dbReceipts.allDocs({ include_docs: true });
    res.json({ data: rows.map(r => r.doc) });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
