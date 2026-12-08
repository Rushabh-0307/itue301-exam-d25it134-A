const express = require('express');
const { hubs } = require('../data/store');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(200).json({ hubs });
});

router.patch('/:id', authGuard, authorize('agent'), (req, res) => {
  const hub = hubs.find((h) => h.id === req.params.id);
  if (!hub) {
    return res.status(404).json({ message: 'Hub not found' });
  }

  const { city, code, active } = req.body;
  if (city !== undefined) hub.city = city;
  if (code !== undefined) hub.code = code;
  if (active !== undefined) hub.active = Boolean(active);

  return res.status(200).json({ hub });
});

module.exports = router;
