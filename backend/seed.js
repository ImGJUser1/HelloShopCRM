const PouchDB = require('pouchdb');
const CryptoJS = require('crypto-js');
const dbLeads = new PouchDB('leads');
const dbMessages = new PouchDB('messages');
const dbTasks = new PouchDB('tasks');
const dbUsers = new PouchDB('users');
const dbReceipts = new PouchDB('receipts');
const dbBackups = new PouchDB('backups');

async function seed() {
  await dbLeads.bulkDocs([
    { _id: 'lead_1', name: 'John Doe', phone: '1234567890', status: 'hot', interactions: ['call', 'email'], score: 60, createdAt: new Date() },
    { _id: 'lead_2', name: 'Jane Smith', email: 'jane@example.com', status: 'warm', interactions: ['email'], score: 35, createdAt: new Date() }
  ]);
  await dbMessages.bulkDocs([
    { _id: 'message_1', recipient: '1234567890', channel: 'whatsapp', content: 'Hello!', status: 'sent', createdAt: new Date() },
    { _id: 'message_2', recipient: 'user@example.com', channel: 'email', content: 'Welcome!', status: 'pending', createdAt: new Date() }
  ]);
  await dbTasks.bulkDocs([
    { _id: 'task_1', description: 'Follow up with John', dueDate: new Date(), customerId: 'customer_123', status: 'pending', createdAt: new Date() }
  ]);
  await dbUsers.bulkDocs([
    { _id: 'user_1', username: 'admin', email: 'admin@example.com', role: 'admin', password: 'hashed_password', createdAt: new Date() }
  ]);
  await dbReceipts.bulkDocs([
    { _id: 'receipt_1', customerId: 'customer_123', date: new Date(), items: [{ name: 'Item 1', qty: 1, price: 100, gstRate: 18, subtotal: 100, cgst: 9, sgst: 9, igst: 0, total: 118 }], total: 118, totalGST: 18, qrCodeUrl: 'data:image/png;base64,...', createdAt: new Date(), status: 'pending' }
  ]);
  const sampleData = { sample: 'data' };
  const encrypted = CryptoJS.AES.encrypt(JSON.stringify(sampleData), 'secret-key').toString();
  await dbBackups.put({ _id: new Date().toISOString(), data: encrypted, createdAt: new Date() });
  console.log('Databases seeded');
}

seed().catch(console.error);
