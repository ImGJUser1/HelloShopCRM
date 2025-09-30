const express = require('express');
const { body, param, validationResult } = require('express-validator');
const PouchDB = require('pouchdb');
const router = express.Router();
const dbUsers = new PouchDB('users');

const validateRequest = validations => async (req, res, next) => {
  await Promise.all(validations.map(v => v.run(req)));
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  next();
};

router.post('/', validateRequest([
  body('username').isString().notEmpty().trim(),
  body('email').isEmail().normalizeEmail(),
  body('role').isIn(['admin', 'user']),
  body('password').isString().isLength({ min: 6 }),
]), async (req, res, next) => {
  try {
    const { username, email, role, password } = req.body;
    const user = {
      _id: `user_${email}`,
      username,
      email,
      role,
      password, // In production, hash this (e.g., bcrypt)
      createdAt: new Date(),
    };
    await dbUsers.put(user);
    res.status(201).json({ message: 'User created successfully', user: { ...user, password: undefined } });
  } catch (e) {
    if (e.status === 409) {
      return res.status(409).json({ error: 'User already exists' });
    }
    next(e);
  }
});

router.get('/', async (req, res, next) => {
  try {
    const { rows } = await dbUsers.allDocs({ include_docs: true });
    const users = rows.map(r => ({ ...r.doc, password: undefined }));
    res.json({ data: users });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
