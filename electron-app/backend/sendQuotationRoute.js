const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs').promises;
const PouchDB = require('pouchdb');
const { renderTemplate } = require('./templateRenderer');

const dbCustomers = new PouchDB('customers');

// Configure multer for file uploads
const upload = multer({
  dest: path.join(__dirname, 'uploads/'),
  limits: {
    fileSize: 5 * 1024 * 1024, // max 5MB
  },
});

// POST /api/send-quotation - handles JSON and file uploads
router.post('/send-quotation', upload.single('uploadedImage'), async (req, res, next) => {
  try {
    let { customerId, items, date, type, includePaymentLink } = req.body;

    // Validate customerId existence
    if (!customerId) {
      return res.status(400).json({ error: 'Missing customerId' });
    }

    // Parse items if sent as string (multipart form)
    if (typeof items === 'string') {
      try {
        items = JSON.parse(items);
      } catch {
        return res.status(400).json({ error: 'Invalid items JSON' });
      }
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Items must be a non-empty array' });
    }

    // Load business profile from settings.json
    const rawSettings = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf-8');
    const settings = JSON.parse(rawSettings);
    const businessProfile = settings.businessProfile || {};

    // Fetch customer document from DB
    let customer;
    try {
      customer = await dbCustomers.get(customerId);
    } catch {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Calculate total amount
    const totalAmount = items.reduce((acc, item) => acc + (item.qty * item.price), 0);

    // Compose template data for rendering
    const templateData = {
      ...businessProfile,
      customerName: customer.name,
      customerPhone: customer.phone,
      date: date || new Date().toLocaleDateString('en-IN'),
      type: type || 'quotation',
      items: items.map(i => ({
        name: i.name,
        description: i.description || '',
        qty: i.qty,
        price: Number(i.price).toFixed(2),
        total: (i.qty * i.price).toFixed(2),
      })),
      totalAmount: totalAmount.toFixed(2),
      includePaymentLink: type === 'bill' && (includePaymentLink === 'true' || includePaymentLink === true),
      paymentLink: null,
      uploadedImageUrl: null,
    };

    // Generate payment link for bills if requested
    if (templateData.includePaymentLink) {
      templateData.paymentLink = `https://payment.example.com/pay/${customerId}`; // Replace with actual generation
    }

    // Handle uploaded image URL if image is received
    if (req.file) {
      // URL assumes static serving from /uploads route in your Express app
      templateData.uploadedImageUrl = `/uploads/${req.file.filename}`;
    }

    // Render the HTML from the template with populated data
    const html = await renderTemplate('quotationTemplate.html', templateData);

    return res.json({
      message: `${templateData.type.charAt(0).toUpperCase() + templateData.type.slice(1)} generated`,
      html,
    });

  } catch (err) {
    next(err);
  }
});

module.exports = router;
