# PowerShell script to create HelloShop-CRM project structure without .env
# Uses PouchDB for local storage, no authentication, single backend file
# Integrates with WhatsApp Business API via dynamic detection
# Preserves existing /public and /src

# Set project root directory
$projectRoot = "HelloShop-CRM"

# Create project root if it doesn't exist
if (-not (Test-Path $projectRoot)) {
    New-Item -ItemType Directory -Path $projectRoot | Out-Null
}

# Define backend directory structure
$backendDirs = @(
    "backend"
)

# Define backend and root files with content, using single-quoted here-strings
$files = @{
    "backend/server.js" = @'
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const PouchDB = require('pouchdb');

// Initialize PouchDB (local database)
const dbCustomers = new PouchDB('customers');
const dbCampaigns = new PouchDB('campaigns');
const dbReceipts = new PouchDB('receipts');
const dbPayments = new PouchDB('payments');

// WhatsApp Authentication
const getWhatsAppCredentials = async () => {
  try {
    const response = await axios.get('https://graph.facebook.com/v20.0/me', {
      headers: {
        Authorization: `Bearer your-temporary-token` // Replace with BSP token or device-linked token
      }
    });
    const { id: businessAccountId } = response.data;
    const phoneResponse = await axios.get(
      `https://graph.facebook.com/v20.0/${businessAccountId}/phone_numbers`,
      {
        headers: { Authorization: `Bearer your-temporary-token` }
      }
    );
    const phoneNumberId = phoneResponse.data.data[0].id;
    return {
      token: 'your-temporary-token',
      phoneNumberId,
      businessAccountId
    };
  } catch (error) {
    throw new Error(`WhatsApp authentication failed: ${error.response?.data?.error?.message || error.message}`);
  }
};

// WhatsApp API Functions
const sendWhatsAppMessage = async (phone, template, parameters, language = 'en') => {
  const { token, phoneNumberId } = await getWhatsAppCredentials();
  try {
    const response = await axios.post(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'template',
        template: {
          name: template,
          language: { code: language },
          components: [{ type: 'body', parameters }]
        }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw new Error(`WhatsApp message failed: ${error.response?.data?.error?.message || error.message}`);
  }
};

const sendPaymentRequest = async (phone, orderId, amount, items, currency = 'INR') => {
  const { token, phoneNumberId } = await getWhatsAppCredentials();
  try {
    const response = await axios.post(
      `https://graph.facebook.com/v20.0/${phoneNumberId}/messages`,
      {
        messaging_product: 'whatsapp',
        to: phone,
        type: 'interactive',
        interactive: {
          type: 'order',
          header: { type: 'text', text: 'Order Confirmation' },
          body: { text: `Please pay ₹${amount} for your order (${orderId})` },
          footer: { text: 'Thank you for shopping with us!' },
          action: {
            catalog_id: 'your_catalog_id', // Replace with actual catalog ID
            product_retailer_id: orderId // Use orderId as product ID
          }
        }
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    throw new Error(`WhatsApp payment request failed: ${error.response?.data?.error?.message || error.message}`);
  }
};

// Error Handler
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
};

// Controllers
const addCustomer = async (req, res) => {
  const { name, phone, tags } = req.body;
  try {
    const customer = {
      _id: `customer_${phone}`,
      name,
      phone,
      tags: tags || [],
      purchases: [],
      language: 'en',
      createdAt: new Date()
    };
    await dbCustomers.put(customer);
    res.status(201).json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCustomers = async (req, res) => {
  const { search, tags } = req.query;
  try {
    const { rows } = await dbCustomers.allDocs({ include_docs: true });
    let customers = rows.map(row => row.doc);
    if (search) {
      customers = customers.filter(c => c.name.match(new RegExp(search, 'i')) || c.phone.match(new RegExp(search, 'i')));
    }
    if (tags) {
      const tagArray = tags.split(',');
      customers = customers.filter(c => c.tags.some(t => tagArray.includes(t)));
    }
    res.json(customers.slice(0, 100));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createCampaign = async (req, res) => {
  const { template, segment, product, schedule, language } = req.body;
  try {
    const campaign = {
      _id: `campaign_${Date.now()}`,
      template,
      segment,
      product,
      schedule: schedule ? new Date(schedule) : null,
      createdAt: new Date()
    };
    await dbCampaigns.put(campaign);
    if (!schedule) {
      const customers = segment === 'all' ? (await dbCustomers.allDocs({ include_docs: true })).rows.map(row => row.doc) : 
        (await dbCustomers.allDocs({ include_docs: true })).rows.map(row => row.doc).filter(c => c.tags.some(t => segment.includes(t)));
      await Promise.all(customers.map(async (customer) => {
        await sendWhatsAppMessage(
          customer.phone,
          template,
          [
            { type: 'text', text: customer.name },
            { type: 'text', text: product?.name || '' },
            { type: 'text', text: `Pay ₹${product?.amount || 0}` }
          ],
          language || customer.language
        );
        if (product) {
          await sendPaymentRequest(
            customer.phone,
            product.order_id,
            product.amount,
            [product.name],
            'INR'
          );
        }
      }));
    }
    res.status(201).json(campaign);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCampaigns = async (req, res) => {
  try {
    const { rows } = await dbCampaigns.allDocs({ include_docs: true });
    const campaigns = rows.map(row => row.doc).sort((a, b) => b.createdAt - a.createdAt).slice(0, 100);
    res.json(campaigns);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getCustomerProfile = async (req, res) => {
  const { id } = req.params;
  try {
    const customer = await dbCustomers.get(id);
    const { rows } = await dbReceipts.allDocs({ include_docs: true });
    customer.purchases = rows.map(row => row.doc).filter(r => r.customerId === id);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    res.json(customer);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const createReceipt = async (req, res) => {
  const { customerId, orderId, amount, items, addPaymentLink } = req.body;
  try {
    const customer = await dbCustomers.get(customerId);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });
    const receipt = {
      _id: `receipt_${orderId}`,
      customerId,
      orderId,
      amount,
      items,
      createdAt: new Date()
    };
    await dbReceipts.put(receipt);
    await sendWhatsAppMessage(
      customer.phone,
      'receipt_template',
      [
        { type: 'text', text: customer.name },
        { type: 'text', text: orderId },
        { type: 'text', text: amount.toString() }
      ],
      customer.language || 'en'
    );
    if (addPaymentLink) {
      await sendPaymentRequest(customer.phone, orderId, amount, items, 'INR');
    }
    customer.purchases.push(receipt._id);
    await dbCustomers.put(customer);
    res.status(201).json(receipt);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getAnalytics = async (req, res) => {
  try {
    const { rows: paymentRows } = await dbPayments.allDocs({ include_docs: true });
    const payments = paymentRows.map(row => row.doc);
    const paymentStats = payments.reduce((acc, p) => {
      acc[p.status] = (acc[p.status] || 0) + 1;
      return acc;
    }, {});
    const { rows: receiptRows } = await dbReceipts.allDocs({ include_docs: true });
    const receipts = receiptRows.length;
    res.json({ payments: Object.entries(paymentStats).map(([status, count]) => ({ _id: status, count })), receipts });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const handlePaymentWebhook = async (req, res) => {
  const { order_id, status, amount, currency, phone } = req.body;
  try {
    const payment = {
      _id: `payment_${order_id}`,
      orderId: order_id,
      status,
      amount: amount / 100, // Convert paise to rupees
      currency,
      customerPhone: phone,
      createdAt: new Date()
    };
    await dbPayments.put(payment);
    await sendWhatsAppMessage(
      phone,
      'order_status_template',
      [
        { type: 'text', text: order_id },
        { type: 'text', text: status === 'completed' ? 'Payment Successful' : 'Payment Failed' },
        { type: 'text', text: (amount / 100).toString() }
      ],
      'en'
    );
    res.status(200).json({ message: 'Webhook processed' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const saveSettings = async (req, res) => {
  const fs = require('fs').promises;
  const path = require('path');
  const { language, features } = req.body;
  try {
    const settings = { language, features };
    await fs.writeFile(path.join(__dirname, '../settings.json'), JSON.stringify(settings, null, 2));
    res.json({ message: 'Settings saved' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const getSettings = async (req, res) => {
  const fs = require('fs').promises;
  const path = require('path');
  try {
    const settings = await fs.readFile(path.join(__dirname, '../settings.json'), 'utf8');
    res.json(JSON.parse(settings));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Express App
const app = express();
app.use(cors());
app.use(express.json());

// Routes (no authentication)
app.post('/api/customers', addCustomer);
app.get('/api/customers', getCustomers);
app.post('/api/customers/campaigns', createCampaign);
app.get('/api/campaigns', getCampaigns);
app.get('/api/receipts/profile/:id', getCustomerProfile);
app.post('/api/receipts', createReceipt);
app.get('/api/analytics', getAnalytics);
app.post('/api/payments/webhook', handlePaymentWebhook);
app.post('/api/settings', saveSettings);
app.get('/api/settings', getSettings);

// Error handling
app.use(errorHandler);

// Start server
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
'@

    ".gitignore" = @'
node_modules
dist
build
settings.json
'@

    "README.md" = @'
# HelloShop CRM

A mobile-first CRM for small Indian shop owners, built with React.js, Tailwind CSS, Node.js, PouchDB, and WhatsApp Business API (including WhatsApp Pay for UPI payments). Runs locally on your device with no cloud setup or authentication, designed for ease of use in villages.

## Setup

1. **Install Node.js**:
   - Download and install Node.js from https://nodejs.org (use LTS version).
   - For Android, use Termux (available on Google Play) and run:
     ```bash
     pkg install nodejs
     ```

2. **Clone the repository**:
   - If you have Git:
     ```bash
     git clone https://github.com/your-repo/helloshop-crm.git
     cd helloshop-crm
     ```
   - Or download and extract the ZIP file manually.

3. **Backend Setup**:
   - Navigate to `/backend`:
     ```bash
     cd backend
     npm install
     ```
   - Start the backend:
     ```bash
     npm start
     ```

4. **Frontend Setup**:
   - Navigate to project root:
     ```bash
     cd ..
     npm install
     ```
   - Start the frontend:
     ```bash
     npm run dev
     ```
   - Open the app in your browser (e.g., http://localhost:5173).

5. **WhatsApp Pay Setup**:
   - Ensure WhatsApp Business is installed on your device with a UPI-enabled bank account linked.
   - Replace `your-temporary-token` in `server.js` with your WhatsApp Business API token (contact your BSP like AiSensy).
   - Replace `your_catalog_id` in `server.js` with your WhatsApp catalog ID (or remove if not using catalogs).
   - Configure webhook in Meta Business Manager for payment status updates (use http://localhost:5000/api/payments/webhook for local testing).
   - Use approved templates (`receipt_template`, `order_status_template`).

## Notes
- **Local Storage**: Data is stored on your device using PouchDB, no internet required for most operations.
- **WhatsApp**: The app automatically detects your WhatsApp Business account via the API.
- **Requirements**: Android phone (2GB RAM), WhatsApp Business app, UPI-enabled bank account.

## License
Commercial License ($99). Contact for details.
'@
}

# Create backend directories
foreach ($dir in $backendDirs) {
    $dirPath = Join-Path $projectRoot $dir
    if (-not (Test-Path $dirPath)) {
        New-Item -ItemType Directory -Path $dirPath | Out-Null
        Write-Host "Created directory: $dirPath"
    }
}

# Create files with content
foreach ($file in $files.Keys) {
    $filePath = Join-Path $projectRoot $file
    if (-not (Test-Path $filePath)) {
        New-Item -ItemType File -Path $filePath -Force | Out-Null
        Set-Content -Path $filePath -Value $files[$file]
        Write-Host "Created file: $filePath"
    } else {
        Write-Host "File already exists, skipping: $filePath"
    }
}

# Verify existing frontend directories (do not create)
$frontendDirs = @("public", "src")
foreach ($dir in $frontendDirs) {
    $dirPath = Join-Path $projectRoot $dir
    if (Test-Path $dirPath) {
        Write-Host "Existing frontend directory found: $dirPath"
    } else {
        Write-Host "Warning: Expected frontend directory not found: $dirPath"
    }
}

Write-Host "HelloShop-CRM project structure created successfully!"