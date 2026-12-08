const express = require('express');
const { parcels } = require('../data/store');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();
const VALID_STATUSES = [
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled',
];

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base);
}

function findParcelByIdOrTracking(id) {
  return parcels.find((p) => p.id === id || p.trackingId === id);
}

router.post('/', authGuard, validateParcel, (req, res) => {
  const { originHub, destinationCity, weightKg, serviceType } = req.body;
  const numericWeight = Number(weightKg);

  const parcel = {
    id: `parcel-${parcels.length + 1}`,
    trackingId: `SP-${1000 + parcels.length + 1}`,
    customerId: req.user.id,
    originHub: originHub ? originHub.trim() : 'Main Hub',
    destinationCity: destinationCity.trim(),
    weightKg: numericWeight,
    serviceType,
    status: 'booked',
    charge: calculateCharge(numericWeight, serviceType),
    createdAt: new Date().toISOString(),
  };

  parcels.push(parcel);
  return res.status(201).json({ trackingId: parcel.trackingId, parcel });
});

router.get('/my', authGuard, (req, res) => {
  const myParcels = parcels.filter((p) => p.customerId === req.user.id);
  return res.status(200).json({ parcels: myParcels });
});

router.patch('/:id/cancel', authGuard, (req, res) => {
  const parcel = findParcelByIdOrTracking(req.params.id);
  if (!parcel) {
    return res.status(404).json({ message: 'Parcel not found' });
  }

  if (parcel.customerId !== req.user.id) {
    return res.status(403).json({ message: 'Forbidden: not your parcel' });
  }

  if (parcel.status !== 'booked') {
    return res.status(409).json({ message: 'Only booked parcels can be cancelled' });
  }

  parcel.status = 'cancelled';
  return res.status(200).json({ parcel });
});

router.patch('/:id/status', authGuard, authorize('agent'), (req, res) => {
  const { status } = req.body;
  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({ message: 'Invalid parcel status' });
  }

  const parcel = findParcelByIdOrTracking(req.params.id);
  if (!parcel) {
    return res.status(404).json({ message: 'Parcel not found' });
  }

  parcel.status = status;
  return res.status(200).json({ parcel });
});

module.exports = router;
