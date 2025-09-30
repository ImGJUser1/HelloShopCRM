const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const axios = require('axios');
const router = express.Router();
const dbMessages = new PouchDB('messages');

// Import WhatsApp send function from server.js
const { sendWhatsAppMessage } = require('../server');

// Validation wrapper
const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Send a message (WhatsApp, SMS, or Email)
router.post('/', validateRequest([
  body('recipient').isString().notEmpty().trim(),
  body('channel').isIn(['whatsapp', 'sms', 'email']),
  body('content').isString().notEmpty().trim(),
  body('template').optional().isString().trim(),
  body('parameters').optional().isArray(),
]), async (req, res, next) => {
  try {
    const { recipient, channel, content, template, parameters = [] } = req.body;
    const message = {
      _id: `message_${Date.now()}`,
      recipient,
      channel,
      content,
      template: template || null,
      parameters,
      status: 'pending',
      createdAt: new Date(),
    };

    // Handle message sending based on channel
    if (channel === 'whatsapp') {
      try {
        await sendWhatsAppMessage(recipient, template || 'generic', [{ type: 'text', text: content }, ...parameters]);
        message.status = 'sent';
      } catch (err) {
        message.status = 'failed';
        message.error = err.message;
      }
    } else if (channel === 'sms') {
      // Placeholder for SMS (e.g., using Twilio)
      console.log(`Sending SMS to ${recipient}: ${content}`);
      message.status = 'sent'; // Update with actual SMS API call
    } else if (channel === 'email') {
      // Placeholder for email (e.g., using Nodemailer)
      console.log(`Sending email to ${recipient}: ${content}`);
      message.status = 'sent'; // Update with actual email API call
    }

    await dbMessages.put(message);
    res.status(201).json(message);
  } catch (e) {
    next(e);
  }
});

// Get all messages
router.get('/', validateRequest([
  query('recipient').optional().isString().trim(),
  query('channel').optional().isIn(['whatsapp', 'sms', 'email']),
  query('status').optional().isIn(['pending', 'sent', 'failed']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res, next) => {
  try {
    const { recipient, channel, status, page = 1, limit = 20 } = req.query;
    const { rows } = await dbMessages.allDocs({ include_docs: true });
    let list = rows.map(r => r.doc);

    if (recipient) {
      list = list.filter(m => m.recipient === recipient);
    }
    if (channel) {
      list = list.filter(m => m.channel === channel);
    }
    if (status) {
      list = list.filter(m => m.status === status);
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

// Delete a message
router.delete('/:id', validateRequest([
  param('id').isString().notEmpty(),
]), async (req, res, next) => {
  try {
    const { id } = req.params;
    const message = await dbMessages.get(id);
    await dbMessages.remove(message);
    res.json({ message: 'Message deleted successfully' });
  } catch (e) {
    if (e.status === 404) {
      return res.status(404).json({ error: 'Message not found' });
    }
    next(e);
  }
});

module.exports = router;
