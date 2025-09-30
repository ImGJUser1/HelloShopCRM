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

// ---------- PouchDB Databases ----------
const dbCustomers = new PouchDB('customers');
const dbCampaigns = new PouchDB('campaigns');
const dbReceipts = new PouchDB('receipts');
const dbPayments = new PouchDB('payments');
const dbTemplates = new PouchDB('templates');
const dbAuth = new PouchDB('auth');

// ---------- Upload Directory ----------
const UPLOAD_DIR = path.join(__dirname, 'uploads');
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

// ---------- Internationalization Middleware (English Only) ----------
app.use((req, _res, next) => {
  req.language = 'en';
  req.tr = (en, _hi) => en; // Always English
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
app.use('/uploads', express.static(UPLOAD_DIR));

// ---------- Validation wrapper ----------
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

// ---------- WhatsApp Integration (Automated Flow) ----------
let whatsappConnected = false;
let phoneNumberId = null;

const connectWhatsApp = async (req, res) => {
  try {
    if (whatsappConnected) {
      return res.json({ connected: true, message: req.tr('WhatsApp is already connected') });
    }
    const qrCodeUrl = await axios.get('https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=https://wa.me/').then(r => r.request.res.responseUrl);
    const authDoc = { _id: 'whatsapp_auth', qrCodeUrl, createdAt: new Date() };
    await dbAuth.put(authDoc);
    res.json({ connected: false, qrCodeUrl, message: req.tr('Please scan with WhatsApp to connect') });
  } catch (error) {
    res.status(500).json({ error: req.tr('Connection error') });
  }
};

const verifyWhatsAppConnection = async () => {
  try {
    const authDoc = await dbAuth.get('whatsapp_auth');
    if (authDoc.qrCodeUrl) {
      whatsappConnected = true;
      phoneNumberId = 'sample_phone_id'; // Placeholder, replace with actual API call
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

const sendWhatsAppMessage = async (phone, template, parameters) => {
  if (!whatsappConnected) throw new Error('WhatsApp not connected');
  console.log(`Message sent to ${phone} with template ${template}`);
  return { success: true };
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
app.post('/api/auth/whatsapp', async (req, res, next) => {
  await connectWhatsApp(req, res);
});

// ---------- Customers API -----------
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

// ---------- Cron job for scheduled campaigns ----------
cron.schedule('* * * * *', async () => {
  try {
    const now = new Date();
    const { rows } = await dbCampaigns.allDocs({ include_docs: true });
    const toSend = rows.map(r => r.doc).filter(c => c.schedule && new Date(c.schedule) <= now && !c.sent);
    for (const c of toSend) {
      if (whatsappConnected) {
        const customers = await resolveSegmentCustomers(c.segment);
        await Promise.all(customers.map(customer =>
          sendWhatsAppMessage(customer.phone, c.template, [{ type: 'text', text: customer.name }])
        ));
      }
      c.sent = true;
      await dbCampaigns.put(c);
      console.log(`Campaign ${c._id} marked as sent at ${now.toISOString()}`);
    }
  } catch (e) {
    console.error('Campaign scheduling error:', e.message);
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

// ---------- Settings -----------
app.post('/api/settings', validateRequest([
  body('language').optional().isString().isLength({ min: 2, max: 2 }),
  body('features').optional().isObject(),
  body('businessProfile').optional().isObject(),
]), async (req, res, next) => {
  try {
    const settingsPath = path.join(__dirname, '../settings.json');
    let settings = {};
    try {
      settings = JSON.parse(await fs.readFile(settingsPath, 'utf-8'));
    } catch {}
    settings.language = (req.body.language || settings.language || 'en').toLowerCase();
    settings.features = req.body.features || settings.features || {};
    settings.businessProfile = req.body.businessProfile || settings.businessProfile || {};
    await fs.writeFile(settingsPath, JSON.stringify(settings, null, 2));
    res.json({ message: req.tr('Settings saved'), settings });
  } catch (e) {
    next(e);
  }
});

app.get('/api/settings', async (_req, res, next) => {
  try {
    const raw = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf-8');
    res.json(JSON.parse(raw));
  } catch (e) {
    next(e);
  }
});

// ---------- Send Quotation/Bill ----------
app.post('/api/send-quotation',
  upload.single('uploadedFile'),
  (req, res, next) => {
    // Parse JSON strings from form data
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
        it.name && typeof it.qty === 'number' && it.qty > 0 && typeof it.price === 'number' && it.price >= 0
      );
      if (!ok) throw new Error('Invalid items format');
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

      const receiptId = `receipt_${Date.now()}_${customerDoc._id}`;
      const total = items.reduce((sum, i) => sum + i.qty * i.price, 0);

      const receiptDoc = {
        _id: receiptId,
        customerId: customerDoc._id,
        date: new Date(date),
        type,
        items,
        total,
        notes: notes || '',
        createdAt: new Date(),
        status: 'pending',
      };

      // Save uploaded file if present
      if (req.file) {
        const ext = path.extname(req.file.originalname) || '.bin';
        const filePath = path.join(UPLOAD_DIR, `${receiptId}${ext}`);
        await fs.writeFile(filePath, req.file.buffer);
        receiptDoc.filePath = `/uploads/${receiptId}${ext}`;
      }

      await dbReceipts.put(receiptDoc);

      // Prepare data for template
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
        items: items.map(item => ({
          name: item.name,
          description: item.description || '',
          qty: item.qty,
          price: item.price.toFixed(2),
          total: (item.qty * item.price).toFixed(2),
        })),
        totalAmount: total.toFixed(2),
        includePayment: includePaymentLink,
        paymentLink: includePaymentLink ? `https://pay.example.com/${receiptId}` : '',
        uploadedImage: receiptDoc.filePath || '',
      };

      const html = await renderTemplate('./defaultQuotation.html', templateData);

      let paymentLink = includePaymentLink ? templateData.paymentLink : null;

      // Optional WhatsApp send if connected and type is bill
      if (type === 'bill' && paymentLink && whatsappConnected) {
        try {
          await sendWhatsAppMessage(customerDoc.phone, 'payment_link', [
            { type: 'text', text: `Dear ${customerDoc.name}, your bill is ready.` },
            { type: 'text', text: `Pay here: ${paymentLink}` },
          ]);
          await upsert(dbReceipts, receiptId, doc => ({ ...doc, paymentLink, paymentLinkGeneratedAt: new Date() }));
        } catch (err) {
          console.error('WhatsApp send failed:', err);
        }
      }

      res.status(200).json({ html, paymentLink });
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

// ---------- Start function ----------
// Determine Node.js executable path
function getNodeExecutable() {
  if (app.isPackaged) {
    // In packaged mode, use the Node.js binary bundled with Electron
    const isWin = process.platform === "win32";
    return path.join(
      path.dirname(process.execPath),
      isWin ? "node.exe" : "node"
    );
  }
  // In development mode, use system Node.js
  return process.env.NODE || "node";
}

// Start backend as child process with retries
function startBackend(attempt = 1, maxAttempts = 3) {
  const port = process.env.PORT || 5000;
  const backendPath = getBackendPath("server.js");
  const nodePath = getNodeExecutable();

  console.log(`Starting backend on port ${port} (attempt ${attempt}) using ${nodePath}...`);

  backendProcess = spawn(nodePath, [backendPath], {
    stdio: ["pipe", "pipe", "pipe", "ipc"],
    env: { ...process.env, PORT: port },
    cwd: path.join(__dirname, "backend"),
  });
}
  // At the end of server.js
function createBackend(port = process.env.PORT || 5000) {
  return new Promise((resolve, reject) => {
    try {
      // Verify upload directory
      if (!fssync.existsSync(UPLOAD_DIR)) {
        console.log(`Creating upload directory at ${UPLOAD_DIR}`);
        fssync.mkdirSync(UPLOAD_DIR, { recursive: true });
      }

      // Verify PouchDB databases
      Promise.all([
        dbCustomers.info(),
        dbCampaigns.info(),
        dbReceipts.info(),
        dbPayments.info(),
        dbTemplates.info(),
        dbAuth.info(),
      ])
        .then(([custInfo, campInfo, recInfo, payInfo, tempInfo, authInfo]) => {
          console.log('PouchDB databases initialized:', {
            customers: custInfo,
            campaigns: campInfo,
            receipts: recInfo,
            payments: payInfo,
            templates: tempInfo,
            auth: authInfo,
          });
        })
        .catch(err => {
          console.error('Failed to initialize PouchDB databases:', err);
          reject(err);
          return;
        });

      // Start the server
      const server = app.listen(port, () => {
        console.log(`Backend running on port ${port}`);
        resolve(server);
      });

      server.on('error', (err) => {
        console.error('Server error:', err);
        reject(err);
      });

      server.on('close', () => {
        console.log('Server closed');
      });
    } catch (err) {
      console.error('Failed to start server:', err);
      reject(err);
    }
  });
}

// Export for Electron main.js
module.exports = { createBackend };

// If running directly with node (not from Electron), auto-start
if (require.main === module) {
  createBackend().then(() => {
    console.log("Backend started in standalone mode");
  }).catch(err => {
    console.error("Failed to start backend in standalone mode:", err);
    process.exit(1); // Exit with error code to indicate failure
  });
}