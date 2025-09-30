const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const router = express.Router();
const dbLeads = new PouchDB('leads');

// Validation wrapper
const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

// Helper to calculate lead score
const calculateLeadScore = (lead) => {
  let score = 0;
  if (lead.email) score += 20;
  if (lead.phone) score += 20;
  if (lead.interactions && lead.interactions.length > 0) score += lead.interactions.length * 10;
  if (lead.status === 'hot') score += 30;
  else if (lead.status === 'warm') score += 15;
  return Math.min(score, 100);
};

// Create a lead
router.post('/', validateRequest([
  body('name').isString().notEmpty().trim(),
  body('phone').optional().isString().isLength({ min: 10, max: 15 }).trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('status').optional().isIn(['hot', 'warm', 'cold']),
  body('interactions').optional().isArray(),
]), async (req, res, next) => {
  try {
    const { name, phone, email, status = 'cold', interactions = [] } = req.body;
    const id = `lead_${phone || email || Date.now()}`;
    const lead = {
      _id: id,
      name,
      phone,
      email,
      status,
      interactions,
      score: calculateLeadScore({ name, phone, email, status, interactions }),
      createdAt: new Date(),
    };
    await dbLeads.put(lead);
    res.status(201).json(lead);
  } catch (e) {
    next(e);
  }
});

// Update a lead
router.put('/:id', validateRequest([
  param('id').isString().notEmpty(),
  body('name').optional().isString().notEmpty().trim(),
  body('phone').optional().isString().isLength({ min: 10, max: 15 }).trim(),
  body('email').optional().isEmail().normalizeEmail(),
  body('status').optional().isIn(['hot', 'warm', 'cold']),
  body('interactions').optional().isArray(),
]), async (req, res, next) => {
  try {
    const { id } = req.params;
    let lead;
    try {
      lead = await dbLeads.get(id);
    } catch {
      return res.status(404).json({ error: 'Lead not found' });
    }
    const { name, phone, email, status, interactions } = req.body;
    const updated = {
      ...lead,
      ...(name && { name }),
      ...(phone && { phone }),
      ...(email && { email }),
      ...(status && { status }),
      ...(interactions && { interactions }),
      score: calculateLeadScore({ ...lead, name, phone, email, status, interactions }),
      updatedAt: new Date(),
    };
    await dbLeads.put(updated);
    res.json({ message: 'Lead updated successfully', lead: updated });
  } catch (e) {
    next(e);
  }
});

// Get all leads
router.get('/', validateRequest([
  query('search').optional().isString().trim(),
  query('status').optional().isString(),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 20 } = req.query;
    const { rows } = await dbLeads.allDocs({ include_docs: true });
    let list = rows.map(r => r.doc);
    if (search) {
      const rx = new RegExp(search, 'i');
      list = list.filter(l => rx.test(l.name) || rx.test(l.phone || '') || rx.test(l.email || ''));
    }
    if (status) {
      list = list.filter(l => l.status === status);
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

// Delete a lead
router.delete('/:id', validateRequest([
  param('id').isString().notEmpty(),
]), async (req, res, next) => {
  try {
    const { id } = req.params;
    const lead = await dbLeads.get(id);
    await dbLeads.remove(lead);
    res.json({ message: 'Lead deleted successfully' });
  } catch (e) {
    if (e.status === 404) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    next(e);
  }
});

module.exports = router;
