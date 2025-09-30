require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const PouchDB = require('pouchdb');
const { body, query, param, validationResult } = require('express-validator');
const cron = require('node-cron');
const fs = require('fs').promises;
const fssync = require('fs');
const path = require('path');
const multer = require('multer');
const axios = require('axios');
const { renderTemplate } = require('./templateRenderer');
const QRCode = require('qrcode');
const { google } = require('googleapis');
const CryptoJS = require('crypto-js');
const jwt = require('jsonwebtoken');
// ---------- PouchDB Databases ----------
const dbCustomers = new PouchDB('customers');
const dbCampaigns = new PouchDB('campaigns');
const dbReceipts = new PouchDB('receipts');
const dbPayments = new PouchDB('payments');
const dbTemplates = new PouchDB('templates');
const dbAuth = new PouchDB('auth');
const dbLeads = new PouchDB('leads');
const dbMessages = new PouchDB('messages');
const dbTasks = new PouchDB('tasks');
const dbBackups = new PouchDB('backups');

// ---------- Upload Directory ----------
const UPLOAD_DIR = path.join(__dirname, 'Uploads');
if (!fssync.existsSync(UPLOAD_DIR)) fssync.mkdirSync(UPLOAD_DIR, { recursive: true });

// ---------- Multer Storage Setup ----------
const storage = multer.memoryStorage();
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } }); // 10MB limit

// ---------- Express App Setup ----------

const app = express();
app.use(helmet());
app.use(compression());
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept-Language'],
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));


// ---------- Routes ----------
app.use('/api/v1/leads', require('./routes/leads'));
app.use('/api/v1/messages', require('./routes/messages'));
app.use('/api/v1/settings', require('./routes/settings'))
app.use('/api/v1/tasks', require('./routes/tasks'));
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/invoices', require('./routes/invoices'));

// ---------- Internationalization Middleware ----------
app.use((req, _res, next) => {
  req.language = 'en'; // Default to English
  req.tr = (en, _hi) => en; // Always English for now
  next();
});

// ---------- Rate Limiting ----------
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, try again later' },
});
app.use(limiter);

// ---------- Static Uploads ----------
app.use('/Uploads', express.static(UPLOAD_DIR));

// ---------- Validation Wrapper ----------
const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// ---------- PouchDB Upsert Helper ----------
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

const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: { title: 'HelloShop CRM API', version: '1.0.0', description: 'API docs for HelloShop CRM' },
  servers: [{ url: 'http://localhost:' + (process.env.PORT || 5000), description: 'Local server' }],
};

const options = {
  swaggerDefinition,
  apis: ['./routes/*.js', './server.js'],
};

const swaggerSpec = swaggerJsdoc(options);

app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ---------- Google API Setup ----------
const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// ---------- WhatsApp Integration ----------
let whatsappConnected = false;
let phoneNumberId = null;

const WHATSAPP_API_BASE = 'https://graph.facebook.com/v17';
const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

const connectWhatsApp = async (req, res) => {
  const WHATSAPP_API_BASE = 'https://graph.facebook.com/v17.0';
  const WHATSAPP_PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const WHATSAPP_ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

  try {
    if (whatsappConnected) {
      return res.json({ connected: true, message: req.tr('WhatsApp is already connected') });
    }
    // Validate token and phone number id by fetching phone info
    const response = await axios.get(`${WHATSAPP_API_BASE}/${WHATSAPP_PHONE_NUMBER_ID}`, {
      headers: { Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}` },
      params: { fields: 'id,display_phone_number' },
    });
    if (response.status === 200) {
      whatsappConnected = true;
      phoneNumberId = response.data.id;
      return res.json({ connected: true, message: req.tr('WhatsApp connected successfully') });
    } else {
      return res.status(400).json({ connected: false, message: req.tr('Invalid WhatsApp credentials') });
    }
  } catch (err) {
    console.error('WhatsApp connection error', err.message);
    return res.status(500).json({ error: req.tr('Connection error') });
  }
};
const verifyWhatsAppConnection = async () => {
  try {
    const authDoc = await dbAuth.get('whatsapp_auth');
    if (authDoc.qrCodeUrl) {
      whatsappConnected = true;
      phoneNumberId = 'sample_phone_id'; // Replace with actual API call
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

const sendWhatsAppMessage = async (phone, templateName, templateParams = []) => {
  if(!whatsappConnected) throw new Error('WhatsApp not connected');

  const url = `${WHATSAPP_API_BASE}/${WHATSAPP_PHONE_NUMBER_ID}/messages`;
  const body = {
    messaging_product: "whatsapp",
    to: phone,
    type: templateName ? "template" : "text",
  };

  if(templateName) {
    body.template = {
      name: templateName,
      language: { code: "en_US" },
      components: [{
        type: "body",
        parameters: templateParams
      }],
    };
  } else {
    body.text = { body: templateParams.length ? templateParams[0].text : "Hello!" };
  }

  const response = await axios.post(url, body, {
    headers: {
      Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json',
    }
  });

  return response.data;
};

// ---------- Health Check ----------
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'OK',
    whatsappAuthenticated: whatsappConnected,
    timestamp: new Date().toISOString(),
  });
});

// ---------- WhatsApp Auth ----------
app.post('/api/auth/whatsapp', async (req, res) => {
  await connectWhatsApp(req, res);
});
// Verify webhook - GET
app.get('/api/webhooks/whatsapp', (req, res) => {
  const VERIFY_TOKEN = process.env.WHATSAPP_VERIFY_TOKEN;
  const mode = req.query['hub.mode'];
  const token = req.query['hub.verify_token'];
  const challenge = req.query['hub.challenge'];

  if (mode && token === VERIFY_TOKEN) {
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

const { Configuration, OpenAIApi } = require("openai");

const openaiConfig = new Configuration({ apiKey: process.env.OPENAI_API_KEY });
const openai = new OpenAIApi(openaiConfig);

app.post('/api/v1/ai/chat', async (req, res, next) => {
  try {
    const { prompt } = req.body;
    const response = await openai.createChatCompletion({
      model: "gpt-4",
      messages: [{ role: "user", content: prompt }]
    });
    res.json(response.data);
  } catch (e) {
    next(e);
  }
});

// Receive webhook events from WhatsApp - POST
app.post('/api/webhooks/whatsapp', (req, res) => {
  console.log('Received WhatsApp webhook:', JSON.stringify(req.body));
  // TODO: Implement event processing logic for messages/status updates.
  res.sendStatus(200);
});

// ---------- Customers API ----------
app.post('/api/customers', validateRequest([
  body('name').isString().notEmpty().trim(),
  body('phone').isString().isLength({ min: 10, max: 15 }).trim(),
  body('tags').optional().isArray(),
  body('language').optional().isString().isLength({ min: 2, max: 2 }),
]), async (req, res, next) => {
  try {
    const { name, phone, tags = [], language } = req.body;
    const id = `customer_${phone}`;
    const doc = {
      _id: id,
      name,
      phone,
      tags,
      language: (language || req.language).toLowerCase(),
      purchases: [],
      createdAt: new Date(),
    };
    try {
      await dbCustomers.put(doc);
    } catch (e) {
      if (e.status === 409) {
        await upsert(dbCustomers, id, d => ({
          ...d,
          name,
          phone,
          tags,
          language: doc.language,
          updatedAt: new Date(),
        }));
      } else {
        throw e;
      }
    }
    const saved = await dbCustomers.get(id);
    res.status(201).json(saved);
  } catch (e) {
    next(e);
  }
});

app.put('/api/customers/:id', validateRequest([
  param('id').isString().notEmpty(),
  body('name').optional().isString().notEmpty().trim(),
  body('phone').optional().isString().isLength({ min: 10, max: 15 }).trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('tags').optional().isArray(),
  body('address').optional().isString().trim(),
  body('creditEnabled').optional().isBoolean(),
  body('creditLimit').optional().isInt({ min: 0 }),
]), async (req, res, next) => {
  try {
    const { id } = req.params;
    let customer;
    try {
      customer = await dbCustomers.get(id);
    } catch {
      return res.status(404).json({ error: req.tr('Customer not found') });
    }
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
    if (phone && id !== `customer_${phone}`) {
      updated._id = `customer_${phone}`;
      delete updated._rev;
      await dbCustomers.put(updated);
      await dbCustomers.remove(customer);
    } else {
      await dbCustomers.put(updated);
    }
    const fresh = phone ? await dbCustomers.get(`customer_${phone}`) : await dbCustomers.get(id);
    res.json({ message: req.tr('Customer updated successfully'), customer: fresh });
  } catch (e) {
    next(e);
  }
});

app.get('/api/customers', validateRequest([
  query('search').optional().isString().trim(),
  query('tags').optional().isString(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res, next) => {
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
  } catch (e) {
    next(e);
  }
});

// ---------- Campaigns -----------
async function resolveSegmentCustomers(segment) {
  const all = await dbCustomers.allDocs({ include_docs: true });
  if (!segment || segment.includes('all')) return all.rows.map(r => r.doc);
  return all.rows.map(r => r.doc).filter(c => Array.isArray(c.tags) && c.tags.some(t => segment.includes(t)));
}

app.post('/api/campaigns', validateRequest([
  body('template').isString().notEmpty().trim(),
  body('segment').isArray().notEmpty(),
  body('language').optional().isString().isLength({ min: 2, max: 2 }),
  body('schedule').optional().isISO8601(),
]), async (req, res, next) => {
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

    if (!campaign.schedule && whatsappConnected) {
      const customers = await resolveSegmentCustomers(segment);
      await Promise.all(customers.map(customer =>
        sendWhatsAppMessage(customer.phone, template, [{ type: 'text', text: customer.name }])
      ));
      campaign.sent = true;
      await dbCampaigns.put(campaign);
    }
    res.status(201).json(campaign);
  } catch (e) {
    next(e);
  }
});

app.get('/api/campaigns', validateRequest([
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { rows } = await dbCampaigns.allDocs({ include_docs: true });
    const campaigns = rows
      .map(r => r.doc)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    const total = campaigns.length;
    const start = (page - 1) * limit;
    res.json({ data: campaigns.slice(start, start + limit), pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (e) {
    next(e);
  }
});

// ---------- Cron Job for Scheduled Campaigns & Tasks ----------
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    // Campaigns
    const { rows: campaignRows } = await dbCampaigns.allDocs({ include_docs: true });
    const toSend = campaignRows.map(r => r.doc).filter(c => c.schedule && new Date(c.schedule) <= now && !c.sent);
    for (const c of toSend) {
      if (whatsappConnected) {
        const customers = await resolveSegmentCustomers(c.segment);
        await Promise.all(customers.map(customer =>
          sendWhatsAppMessage(customer.phone, c.template, [{ type: 'text', text: customer.name }])
        ));
        c.sent = true;
        await dbCampaigns.put(c);
        console.log(`Campaign ${c._id} sent at ${now.toISOString()}`);
      }
    }
    // Tasks
    const { rows: taskRows } = await dbTasks.allDocs({ include_docs: true });
    const dueTasks = taskRows.map(r => r.doc).filter(t => t.dueDate && new Date(t.dueDate) <= now && t.status === 'pending');
    for (const t of dueTasks) {
      if (whatsappConnected) {
        await sendWhatsAppMessage(t.customerId, 'task_reminder', [
          { type: 'text', text: `Reminder: ${t.description} is due.` },
        ]);
        t.status = 'notified';
        await dbTasks.put(t);
        console.log(`Task ${t._id} notified at ${now.toISOString()}`);
      }
    }
  } catch (e) {
    console.error('Cron job error:', e.message);
  }
});

// ---------- Templates -----------
app.get('/api/templates', async (_req, res, next) => {
  try {
    const { rows } = await dbTemplates.allDocs({ include_docs: true });
    res.json(rows.map(r => r.doc));
  } catch (e) {
    next(e);
  }
});

app.post('/api/templates', validateRequest([
  body('name').isString().notEmpty().trim(),
  body('content').isObject(),
]), async (req, res, next) => {
  try {
    const doc = {
      _id: `template_${Date.now()}`,
      name: req.body.name,
      content: req.body.content,
      approved: false,
      createdAt: new Date(),
    };
    await dbTemplates.put(doc);
    res.status(201).json(doc);
  } catch (e) {
    next(e);
  }
});

// ---------- Settings (Backup & 2FA) ----------
app.post('/api/settings/backup', async (req, res, next) => {
  try {
    const allDocs = await Promise.all([
      dbCustomers.allDocs({ include_docs: true }),
      dbLeads.allDocs({ include_docs: true }),
      dbMessages.allDocs({ include_docs: true }),
      dbTasks.allDocs({ include_docs: true }),
      dbReceipts.allDocs({ include_docs: true }),
      dbPayments.allDocs({ include_docs: true }),
      dbTemplates.allDocs({ include_docs: true }),
      dbAuth.allDocs({ include_docs: true }),
    ]);
    const encrypted = CryptoJS.AES.encrypt(JSON.stringify(allDocs), process.env.ENCRYPTION_KEY || 'secret-key').toString();
    const backup = { _id: new Date().toISOString(), data: encrypted, createdAt: new Date() };
    await dbBackups.put(backup);
    // Optional: Sync to Google Drive
    if (process.env.GOOGLE_ACCESS_TOKEN) {
      const drive = google.drive({ version: 'v3', auth: oauth2Client });
      await drive.files.create({
        requestBody: { name: `helloshop_backup_${backup._id}.json` },
        media: { mimeType: 'application/json', body: JSON.stringify(backup) },
      });
    }
    res.status(201).json({ message: req.tr('Backup completed'), backupId: backup._id });
  } catch (e) {
    next(e);
  }
});

app.post('/api/settings/2fa', validateRequest([
  body('phone').isString().isLength({ min: 10, max: 15 }).trim(),
]), async (req, res, next) => {
  try {
    const { phone } = req.body;
    // Placeholder: Send OTP via WhatsApp or SMS
    await sendWhatsAppMessage(phone, '2fa_otp', [{ type: 'text', text: 'Your OTP is 123456' }]);
    res.json({ message: req.tr('2FA OTP sent') });
  } catch (e) {
    next(e);
  }
});

// ---------- Send Quotation/Bill (with GST & E-Invoicing) ----------
app.post('/api/send-quotation',
  upload.single('uploadedFile'),
  (req, res, next) => {
    ['newCustomer', 'items'].forEach(field => {
      if (req.body[field] && typeof req.body[field] === 'string') {
        try {
          req.body[field] = JSON.parse(req.body[field]);
        } catch (e) {
          return res.status(400).json({ errors: [{ msg: `Invalid ${field} JSON format`, param: field }] });
        }
      }
    });
    if (req.body.includePaymentLink) {
      if (typeof req.body.includePaymentLink === 'string') {
        req.body.includePaymentLink = req.body.includePaymentLink.toLowerCase() === 'true';
      }
    } else {
      req.body.includePaymentLink = false;
    }
    next();
  },
  validateRequest([
    body('customerId').custom((value, { req }) => {
      if (!value && !req.body.newCustomer) {
        throw new Error('Either customerId or newCustomer must be provided');
      }
      return true;
    }).optional(),
    body('date').isISO8601(),
    body('type').isIn(['bill', 'quotation']),
    body('includePaymentLink').optional().isBoolean(),
    body('notes').optional().isString(),
    body('items').isArray({ min: 1 }).custom((items) => {
      const ok = items.every(it =>
        it.name && typeof it.qty === 'number' && it.qty > 0 && typeof it.price === 'number' && it.price >= 0 &&
        typeof it.gstRate === 'number' && [0, 5, 12, 18, 28].includes(it.gstRate)
      );
      if (!ok) throw new Error('Invalid items format or GST rate');
      return true;
    }),
    body('newCustomer').optional().custom(newCustomer => {
      if (newCustomer && (typeof newCustomer !== 'object' || !newCustomer.name || !newCustomer.phone)) {
        throw new Error('newCustomer must be an object with name and phone');
      }
      return true;
    }),
  ]),
  async (req, res, next) => {
    try {
      const { customerId, newCustomer, date, type, includePaymentLink, notes, items } = req.body;

      // Load shop profile settings
      const settingsPath = path.join(__dirname, '../settings.json');
      let settings = {};
      try {
        const settingsRaw = await fs.readFile(settingsPath, 'utf8');
        settings = JSON.parse(settingsRaw).businessProfile || {};
      } catch (e) {
        console.error('Failed to load settings:', e);
        settings = {};
      }

      // Handle customer create/update
      let customerDoc;
      if (newCustomer) {
        const key = `customer_${newCustomer.phone}`;
        const custDoc = {
          _id: key,
          name: newCustomer.name,
          phone: newCustomer.phone,
          language: newCustomer.language || 'en',
          createdAt: new Date(),
        };
        try {
          await dbCustomers.put(custDoc);
          customerDoc = await dbCustomers.get(key);
        } catch (e) {
          if (e.status === 409) {
            const existing = await dbCustomers.get(key);
            await dbCustomers.put({ ...existing, ...custDoc, updatedAt: new Date() });
            customerDoc = await dbCustomers.get(key);
          } else throw e;
        }
      } else {
        try {
          customerDoc = await dbCustomers.get(`customer_${customerId}`);
        } catch {
          return res.status(404).json({ error: req.tr('Customer not found') });
        }
      }

      // Calculate GST
      const gstBreakdown = items.map(item => {
        const subtotal = item.qty * item.price;
        const gstAmount = subtotal * (item.gstRate / 100);
        return {
          ...item,
          subtotal,
          cgst: settings.isSameState ? gstAmount / 2 : 0,
          sgst: settings.isSameState ? gstAmount / 2 : 0,
          igst: settings.isSameState ? 0 : gstAmount,
          total: subtotal + gstAmount,
        };
      });
      const total = gstBreakdown.reduce((sum, i) => sum + i.total, 0);
      const totalGST = gstBreakdown.reduce((sum, i) => sum + (i.cgst + i.sgst + i.igst), 0);

      const receiptId = `receipt_${Date.now()}_${customerDoc._id}`;
      const receiptDoc = {
        _id: receiptId,
        customerId: customerDoc._id,
        date: new Date(date),
        type,
        items: gstBreakdown,
        total,
        totalGST,
        notes: notes || '',
        createdAt: new Date(),
        status: 'pending',
      };

      // Save uploaded file if present
      if (req.file) {
        const ext = path.extname(req.file.originalname) || '.bin';
        const filePath = path.join(UPLOAD_DIR, `${receiptId}${ext}`);
        await fs.writeFile(filePath, req.file.buffer);
        receiptDoc.filePath = `/Uploads/${receiptId}${ext}`;
      }

      // Generate e-invoice QR code
      const eInvoiceData = {
        SellerGSTIN: settings.gstNumber || 'NA',
        InvoiceNo: receiptId,
        InvoiceDate: new Date(date).toISOString(),
        TotalAmount: total.toFixed(2),
        GSTAmount: totalGST.toFixed(2),
      };
      const qrCodeUrl = await QRCode.toDataURL(JSON.stringify(eInvoiceData));
      receiptDoc.qrCodeUrl = qrCodeUrl;

      await dbReceipts.put(receiptDoc);

      // Prepare template data
      const templateData = {
        shopName: settings.name || 'Your Business',
        businessAddress: settings.address || '',
        phoneNumber: settings.phone || '',
        email: settings.email || '',
        gstNumber: settings.gstNumber || '',
        logoUrl: settings.logoUrl || '',
        customerName: customerDoc.name,
        customerPhone: customerDoc.phone,
        date: new Date(date).toLocaleDateString(),
        type,
        items: gstBreakdown.map(item => ({
          name: item.name,
          description: item.description || '',
          qty: item.qty,
          price: item.price.toFixed(2),
          cgst: item.cgst.toFixed(2),
          sgst: item.sgst.toFixed(2),
          igst: item.igst.toFixed(2),
          total: item.total.toFixed(2),
        })),
        totalAmount: total.toFixed(2),
        totalGST: totalGST.toFixed(2),
        includePayment: includePaymentLink,
        paymentLink: includePaymentLink ? `https://pay.example.com/${receiptId}` : '',
        uploadedImage: receiptDoc.filePath || '',
        qrCodeUrl,
      };

      const html = await renderTemplate('./defaultQuotation.html', templateData);

      let paymentLink = includePaymentLink ? templateData.paymentLink : null;

      // Send via WhatsApp if bill
      if (type === 'bill' && paymentLink && whatsappConnected) {
        try {
          await sendWhatsAppMessage(customerDoc.phone, 'payment_link', [
            { type: 'text', text: `Dear ${customerDoc.name}, your bill is ready.` },
            { type: 'text', text: `Pay here: ${paymentLink}` },
            { type: 'image', url: qrCodeUrl },
          ]);
          await upsert(dbReceipts, receiptId, doc => ({ ...doc, paymentLink, paymentLinkGeneratedAt: new Date() }));
        } catch (err) {
          console.error('WhatsApp send failed:', err);
        }
      }

      res.status(200).json({ html, paymentLink, qrCodeUrl });
    } catch (err) {
      next(err);
    }
  }
);

// ---------- Error Handler ----------
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// ---------- Start Server ----------
function createBackend(port = process.env.PORT || 5000) {
  return new Promise((resolve, reject) => {
    try {
      const server = app.listen(port, () => {
        console.log(`Backend running on port ${port}`);
        resolve(server);
      });
    } catch (err) {
      reject(err);
    }
  });
}

// Export for Electron
module.exports = { createBackend };

// Auto-start if running directly
if (require.main === module) {
  createBackend();
}
// ---------- Error Handler ----------
app.use((err, req, res, _next) => {
  console.error(err);
  if (err instanceof Error) {
    return res.status(500).json({ error: err.message });
  }
  res.status(500).json({ error: 'Internal server error' });
});

 app.use((err, req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  });

  return app;

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Scheduled backup
nodeCron.schedule('0 0 * * *', async () => {
  try {
    const databases = ['customers', 'leads', 'messages', 'tasks', 'receipts', 'payments', 'templates', 'auth'];
    const allDocs = await Promise.all(
      databases.map(dbName => new PouchDB(dbName).allDocs({ include_docs: true }))
    );
    const dbBackups = new PouchDB('backups');
    await dbBackups.put({
      _id: new Date().toISOString(),
      data: JSON.stringify(allDocs),
      createdAt: new Date(),
    });
    console.log('Backup completed');
  } catch (err) {
    console.error('Backup failed:', err);
  }
});