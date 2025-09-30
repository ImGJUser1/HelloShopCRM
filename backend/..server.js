const express = require('express');
const cors = require('cors');
const axios = require('axios');
const PouchDB = require('pouchdb');
const { body, query, param, validationResult } = require('express-validator');
const cron = require('node-cron');
const fs = require('fs').promises;
const path = require('path');
const QRCode = require('qrcode');

// Initialize PouchDB databases
const dbCustomers = new PouchDB('customers');
const dbCampaigns = new PouchDB('campaigns');
const dbReceipts = new PouchDB('receipts');
const dbPayments = new PouchDB('payments');
const dbTemplates = new PouchDB('templates');
const dbAuth = new PouchDB('auth');

// Internationalization middleware
const i18nMiddleware = (req, res, next) => {
  req.language = req.headers['accept-language']?.split(',')[0].substring(0, 2) || req.query.lang || 'en';
  next();
};

// Input validation middleware
const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(validation => validation.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Enhanced error handler middleware
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  if (err.isAxiosError) {
    return res.status(502).json({ error: 'External API error', detail: err.message });
  }
  res.status(500).json({ error: err.message || 'Internal Server Error' });
};

// WhatsApp API Authentication
let cachedWhatsAppCreds = null;
let lastTokenFetchTime = 0;
const TOKEN_CACHE_DURATION_MS = 5 * 60 * 1000; // 5 min cache

const getWhatsAppCredentials = async () => {
  if (cachedWhatsAppCreds && Date.now() - lastTokenFetchTime < TOKEN_CACHE_DURATION_MS) {
    return cachedWhatsAppCreds;
  }

  try {
    let authDoc;
    try {
      authDoc = await dbAuth.get('whatsapp_auth');
    } catch {
      authDoc = null;
    }

    if (authDoc && authDoc.token) {
      try {
        const meResp = await axios.get('https://graph.facebook.com/v20.0/me', {
          headers: { Authorization: `Bearer ${authDoc.token}` },
          timeout: 5000,
        });
        const businessAccountId = meResp.data.id;
        const phoneResp = await axios.get(`https://graph.facebook.com/v20.0/${businessAccountId}/phone_numbers`, {
          headers: { Authorization: `Bearer ${authDoc.token}` },
          timeout: 5000,
        });
        const phoneNumberId = phoneResp.data.data[0].id;
        cachedWhatsAppCreds = { token: authDoc.token, phoneNumberId, businessAccountId };
        lastTokenFetchTime = Date.now();
        return cachedWhatsAppCreds;
      } catch {
        await dbAuth.remove(authDoc);
      }
    }

    const platformToken = process.env.WHATSAPP_TOKEN || 'PLATFORM_MANAGED_TOKEN';
    const meResp = await axios.get('https://graph.facebook.com/v20.0/me', {
      headers: { Authorization: `Bearer ${platformToken}` },
      timeout: 5000,
    });
    const businessAccountId = meResp.data.id;
    const phoneResp = await axios.get(`https://graph.facebook.com/v20.0/${businessAccountId}/phone_numbers`, {
      headers: { Authorization: `Bearer ${platformToken}` },
      timeout: 5000,
    });
    const phoneNumberId = phoneResp.data.data[0].id;

    cachedWhatsAppCreds = { token: platformToken, phoneNumberId, businessAccountId };
    lastTokenFetchTime = Date.now();

    await dbAuth.put({
      _id: 'whatsapp_auth',
      token: platformToken,
      createdAt: new Date(),
    });

    return cachedWhatsAppCreds;
  } catch (error) {
    console.error('WhatsApp auth error:', error.response?.data?.error?.message || error.message);
    throw new Error(`WhatsApp authentication failed: ${error.response?.data?.error?.message || error.message}`);
  }
};

// Middleware to enforce WhatsApp authentication
const requireWhatsAppAuth = async (req, res, next) => {
  try {
    await getWhatsAppCredentials();
    next();
  } catch (error) {
    return res.status(401).json({
      error: 'WhatsApp authentication required',
      message: req.language === 'hi' ? 'व्हाट्सएप प्रमाणीकरण आवश्यक है' : 'WhatsApp authentication required',
      qrCodeUrl: await QRCode.toDataURL('https://business.whatsapp.com/setup'),
    });
  }
};

// Send WhatsApp message with retry logic
const sendWhatsAppMessage = async (phone, template, parameters, language = 'en', retries = 3) => {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      const { token, phoneNumberId } = await getWhatsAppCredentials();
      const response = await axios.post(
        `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
        {
          messaging_product: 'whatsapp',
          to: phone,
          type: 'template',
          template: {
            name: template,
            language: { code: language },
            components: [{ type: 'body', parameters }],
          },
        },
        {
          headers: { Authorization: `Bearer ${token}` },
          timeout: 10000,
        }
      );
      console.log(`WhatsApp message sent to ${phone}`);
      return response.data;
    } catch (error) {
      console.error(`Attempt ${attempt} failed for WhatsApp message to ${phone}:`, error.message);
      if (attempt === retries) {
        throw new Error(`WhatsApp message failed: ${error.response?.data?.error?.message || error.message}`);
      }
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }
};

// Campaign scheduling
cron.schedule('* * * * *', async () => {
  try {
    await getWhatsAppCredentials();
    const now = new Date();
    const { rows } = await dbCampaigns.allDocs({ include_docs: true });
    const campaignsToSend = rows
      .map(r => r.doc)
      .filter(c => c.schedule && new Date(c.schedule) <= now && !c.sent);

    for (const campaign of campaignsToSend) {
      let customers;
      if (!campaign.segment || campaign.segment.includes('all')) {
        const allCus = await dbCustomers.allDocs({ include_docs: true });
        customers = allCus.rows.map(r => r.doc);
      } else {
        const allCus = await dbCustomers.allDocs({ include_docs: true });
        customers = allCus.rows
          .map(r => r.doc)
          .filter(c => c.tags && c.tags.some(t => campaign.segment.includes(t)));
      }

      await Promise.all(customers.map(customer =>
        sendWhatsAppMessage(
          customer.phone,
          campaign.template,
          [{ type: 'text', text: customer.name }],
          customer.language || campaign.language || 'en'
        )
      ));

      campaign.sent = true;
      await dbCampaigns.put(campaign);
      console.log(`Campaign ${campaign._id} sent at ${now.toISOString()}`);
    }
  } catch (ex) {
    console.error('Campaign scheduling error:', ex.message);
  }
});

// Express app setup
const app = express();

// Configure CORS
const corsOptions = {
  origin: '*', // Restrict in production
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'],
};
app.use(cors(corsOptions));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' })); // For form data
app.use(i18nMiddleware);

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Health check endpoint
app.get('/api/health', async (req, res) => {
  try {
    await getWhatsAppCredentials();
    res.status(200).json({ status: 'OK', whatsappAuthenticated: true, timestamp: new Date().toISOString() });
  } catch {
    res.status(200).json({ status: 'OK', whatsappAuthenticated: false, timestamp: new Date().toISOString() });
  }
});

// WhatsApp authentication endpoint
app.post(
  '/api/auth/whatsapp',
  validateRequest([
    body('query').isString().equals('Would you like to access WhatsApp to access HelloShop?'),
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
  ]),
  async (req, res, next) => {
    try {
      const { language = 'en' } = req.body;
      try {
        await getWhatsAppCredentials();
        res.json({ authenticated: true });
      } catch {
        const qrCodeUrl = await QRCode.toDataURL('https://business.whatsapp.com/setup');
        res.json({
          authenticated: false,
          qrCodeUrl,
          message: language === 'hi' ? 'व्हाट्सएप बिजनेस खाता सेटअप करें' : 'Set up a WhatsApp Business Account',
        });
      }
    } catch (error) {
      next(error);
    }
  }
);

// Customer creation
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
      const { name, phone, tags, language } = req.body;
      const customerDoc = {
        _id: `customer_${phone}`,
        name,
        phone,
        tags: tags || [],
        purchases: [],
        language: language || req.language || 'en',
        createdAt: new Date(),
      };
      await dbCustomers.put(customerDoc);
      res.status(201).json(customerDoc);
    } catch (error) {
      next(error);
    }
  }
);

// Update customer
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
      const { name, phone, email, tags, address, creditEnabled, creditLimit } = req.body;

      let customer;
      try {
        customer = await dbCustomers.get(id);
      } catch (error) {
        return res.status(404).json({
          error: req.language === 'hi' ? 'ग्राहक नहीं मिला' : 'Customer not found',
        });
      }

      const updatedCustomer = {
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

      if (phone && phone !== customer.phone) {
        updatedCustomer._id = `customer_${phone}`;
        await dbCustomers.remove(customer);
      }

      await dbCustomers.put(updatedCustomer);
      res.json({
        message: req.language === 'hi' ? 'ग्राहक सफलतापूर्वक अपडेट किया गया' : 'Customer updated successfully',
        customer: updatedCustomer,
      });
    } catch (error) {
      next(error);
    }
  }
);

// Update customer language
app.put(
  '/api/customers/:id/language',
  validateRequest([
    param('id').isString().notEmpty(),
    body('language').isString().isLength({ min: 2, max: 2 }),
  ]),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const { language } = req.body;
      const customer = await dbCustomers.get(id);
      customer.language = language;
      await dbCustomers.put(customer);
      res.json({ message: 'Language updated', customer });
    } catch (error) {
      next(error);
    }
  }
);

// Customer search with pagination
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
      let customers = rows.map(r => r.doc);
      if (search) {
        const regex = new RegExp(search, 'i');
        customers = customers.filter(c => regex.test(c.name) || regex.test(c.phone));
      }
      if (tags) {
        const tagArr = tags.split(',');
        customers = customers.filter(c => c.tags && c.tags.some(t => tagArr.includes(t)));
      }
      const total = customers.length;
      const start = (page - 1) * limit;
      const paginatedCustomers = customers.slice(start, start + limit);
      res.json({
        data: paginatedCustomers,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Campaign creation and immediate send/schedule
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
      const campaignDoc = {
        _id: `campaign_${Date.now()}`,
        template,
        segment,
        schedule: schedule ? new Date(schedule) : null,
        language: language || 'en',
        createdAt: new Date(),
        sent: false,
      };
      await dbCampaigns.put(campaignDoc);

      if (!schedule) {
        try {
          await getWhatsAppCredentials();
          const { rows } = await dbCustomers.allDocs({ include_docs: true });
          const customers = campaignDoc.segment.includes('all')
            ? rows.map(r => r.doc)
            : rows.map(r => r.doc).filter(c => c.tags && c.tags.some(t => segment.includes(t)));

          await Promise.all(customers.map(customer =>
            sendWhatsAppMessage(
              customer.phone,
              campaignDoc.template,
              [{ type: 'text', text: customer.name }],
              customer.language || campaignDoc.language || 'en'
            )
          ));

          campaignDoc.sent = true;
          await dbCampaigns.put(campaignDoc);
        } catch (error) {
          return res.status(401).json({
            error: 'WhatsApp authentication required for immediate campaign sending',
            qrCodeUrl: await QRCode.toDataURL('https://business.whatsapp.com/setup'),
          });
        }
      }
      res.status(201).json(campaignDoc);
    } catch (error) {
      next(error);
    }
  }
);

// List campaigns with pagination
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
      const campaigns = rows
        .map(r => r.doc)
        .sort((a, b) => b.createdAt - a.createdAt);
      const total = campaigns.length;
      const start = (page - 1) * limit;
      const paginatedCampaigns = campaigns.slice(start, start + limit);
      res.json({
        data: paginatedCampaigns,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
      });
    } catch (error) {
      next(error);
    }
  }
);

// Templates endpoints
app.get('/api/templates', async (req, res, next) => {
  try {
    const { rows } = await dbTemplates.allDocs({ include_docs: true });
    res.json(rows.map(r => r.doc));
  } catch (error) {
    next(error);
  }
});

app.post(
  '/api/templates',
  validateRequest([
    body('name').isString().notEmpty().trim(),
    body('content').isObject(),
  ]),
  async (req, res, next) => {
    try {
      const templateDoc = {
        _id: `template_${Date.now()}`,
        name: req.body.name,
        content: req.body.content,
        approved: false,
        createdAt: new Date(),
      };
      await dbTemplates.put(templateDoc);
      res.status(201).json(templateDoc);
    } catch (error) {
      next(error);
    }
  }
);

// Settings endpoints
app.post(
  '/api/settings',
  validateRequest([
    body('language').optional().isString().isLength({ min: 2, max: 2 }),
    body('features').optional().isObject(),
    body('businessProfile').optional().isObject(),
  ]),
  async (req, res, next) => {
    try {
      let settings = {};
      try {
        const raw = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf-8');
        settings = JSON.parse(raw);
      } catch {
        // No existing settings file, start fresh
      }
      settings.language = req.body.language || settings.language || 'en';
      settings.features = req.body.features || settings.features || {};
      settings.businessProfile = req.body.businessProfile || settings.businessProfile || {};

      await fs.writeFile(path.join(__dirname, '../settings.json'), JSON.stringify(settings, null, 2));
      res.json({ message: 'Settings saved', settings });
    } catch (error) {
      next(error);
    }
  }
);

app.get('/api/settings', async (req, res, next) => {
  try {
    const raw = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf-8');
    res.json(JSON.parse(raw));
  } catch (error) {
    next(error);
  }
});

// New endpoint for sending quotations/bills
app.post(
  '/api/send-quotation',
  validateRequest([
    body('customerId').isString().notEmpty().trim(),
    body('date').isISO8601(),
    body('type').isIn(['bill', 'quotation']),
    body('includePaymentLink').optional().isBoolean(),
    body('notes').optional().isString(),
    body('items').isArray({ min: 1 }).custom((items) => {
      if (!items.every(item => item.name && typeof item.qty === 'number' && item.qty > 0 && typeof item.price === 'number' && item.price >= 0)) {
        throw new Error('Invalid items format: each item must have a name, valid quantity (> 0), and price (>= 0)');
      }
      return true;
    }),
  ]),
  async (req, res, next) => {
    try {
      const { customerId, date, type, includePaymentLink, notes, items } = req.body;
      const uploadedFile = req.files?.uploadedFile || req.file; // Handle file upload

      // Fetch customer
      let customer;
      try {
        customer = await dbCustomers.get(`customer_${customerId}`);
      } catch (error) {
        return res.status(404).json({
          error: req.language === 'hi' ? 'ग्राहक नहीं मिला' : 'Customer not found',
        });
      }

      // Generate receipt ID
      const receiptId = `receipt_${Date.now()}_${customerId}`;
      const receiptDoc = {
        _id: receiptId,
        customerId: `customer_${customerId}`,
        date: new Date(date),
        type,
        items,
        total: items.reduce((sum, item) => sum + item.qty * item.price, 0),
        notes: notes || '',
        createdAt: new Date(),
        status: 'pending',
      };

      if (uploadedFile) {
        const fileExtension = path.extname(uploadedFile.name);
        const fileName = `${receiptId}${fileExtension}`;
        const filePath = path.join(__dirname, 'uploads', fileName);
        await fs.writeFile(filePath, uploadedFile.buffer);
        receiptDoc.filePath = `/uploads/${fileName}`;
      }

      await dbReceipts.put(receiptDoc);

      // Generate simple HTML preview
      const html = `
        <!DOCTYPE html>
        <html lang="${req.language}">
        <head><title>${type === 'bill' ? 'Bill' : 'Quotation'}</title></head>
        <body>
          <h1>${type === 'bill' ? 'Bill' : 'Quotation'} for ${customer.name}</h1>
          <p>Date: ${new Date(date).toLocaleDateString()}</p>
          <ul>
            ${items.map(item => `<li>${item.name} - Qty: ${item.qty} @ ₹${item.price} = ₹${(item.qty * item.price).toFixed(2)}</li>`).join('')}
          </ul>
          <p>Total: ₹${receiptDoc.total.toFixed(2)}</p>
          ${notes ? `<p>Notes: ${notes}</p>` : ''}
          ${uploadedFile ? `<p>Attached File: <a href="${receiptDoc.filePath}">Download</a></p>` : ''}
        </body>
        </html>
      `;

      if (includePaymentLink && type === 'bill') {
        try {
          await getWhatsAppCredentials();
          const paymentLink = `https://example.com/pay/${receiptId}`; // Replace with actual payment link generation
          await sendWhatsAppMessage(
            customer.phone,
            'payment_reminder',
            [{ type: 'text', text: customer.name }, { type: 'text', text: paymentLink }],
            customer.language || req.language || 'en'
          );
          receiptDoc.paymentLinkSent = true;
          await dbReceipts.put(receiptDoc);
        } catch (error) {
          console.error('Failed to send payment link:', error.message);
          // Continue without failing the request
        }
      }

      res.status(200).json({ html });
    } catch (error) {
      next(error);
    }
  }
);

// Use error handler last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`ShopWhatsApp CRM Backend listening on port ${PORT}`);
});