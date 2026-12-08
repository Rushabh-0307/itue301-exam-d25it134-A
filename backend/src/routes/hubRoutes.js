const express = require('express');
const Hub = require('../models/Hub');
const cache = require('../config/cache');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const HUBS_CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({ hubs: cachedHubs });
    }

    const hubs = await Hub.find().sort({ name: 1 });
    cache.set(HUBS_CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    return res.status(200).json({ hubs });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const updates = {};
    const { name, city, pincode, isOperational } = req.body;
    if (name !== undefined) updates.name = name;
    if (city !== undefined) updates.city = city;
    if (pincode !== undefined) updates.pincode = pincode;
    if (isOperational !== undefined) updates.isOperational = Boolean(isOperational);

    const hub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!hub) {
      return res.status(404).json({ message: 'Hub not found' });
    }

    cache.del(HUBS_CACHE_KEY);
    return res.status(200).json({ hub });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
