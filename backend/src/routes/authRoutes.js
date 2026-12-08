const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const router = express.Router();

function createToken(customer) {
  return jwt.sign(
    { id: customer._id.toString(), role: customer.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );
}

function sanitizeCustomer(customer) {
  return {
    id: customer._id,
    name: customer.name,
    email: customer.email,
    phone: customer.phone,
    role: customer.role,
  };
}

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!password) {
      return res.status(400).json({ message: 'Password is required' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const customer = await Customer.create({
      name,
      email,
      password: passwordHash,
      phone,
      role: 'customer',
    });

    const token = createToken(customer);
    return res.status(201).json({ token, user: sanitizeCustomer(customer) });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const customer = await Customer.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!customer) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await bcrypt.compare(password, customer.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = createToken(customer);
    return res.status(200).json({ token, user: sanitizeCustomer(customer) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
