const express = require('express');
const { body, query, param, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const router = express.Router();
const dbTasks = new PouchDB('tasks');

const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post('/', validateRequest([
  body('description').isString().notEmpty().trim(),
  body('dueDate').isISO8601(),
  body('customerId').isString().notEmpty(),
  body('status').optional().isIn(['pending', 'notified', 'completed']),
]), async (req, res, next) => {
  try {
    const { description, dueDate, customerId, status = 'pending' } = req.body;
    const task = {
      _id: `task_${Date.now()}`,
      description,
      dueDate: new Date(dueDate),
      customerId,
      status,
      createdAt: new Date(),
    };
    await dbTasks.put(task);
    res.status(201).json(task);
  } catch (e) {
    next(e);
  }
});

router.get('/', validateRequest([
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(),
]), async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const { rows } = await dbTasks.allDocs({ include_docs: true });
    const tasks = rows.map(r => r.doc);
    const total = tasks.length;
    const start = (page - 1) * limit;
    res.json({
      data: tasks.slice(start, start + limit),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
