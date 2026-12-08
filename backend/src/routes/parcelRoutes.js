const express = require('express');
const mongoose = require('mongoose');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateParcel = require('../middleware/validateParcel');

const router = express.Router();

const NEXT_STATUS = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

function calculateCharge(weightKg, serviceType) {
  const base = 50 + 20 * weightKg;
  return serviceType === 'express' ? Math.round(base * 1.5) : Math.round(base);
}

function generateTrackingId() {
  return `SP-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
}

async function findParcelByIdentifier(id) {
  if (mongoose.Types.ObjectId.isValid(id)) {
    const byId = await Parcel.findById(id);
    if (byId) return byId;
  }
  return Parcel.findOne({ trackingId: id });
}

router.post('/', authGuard, validateParcel, async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;
    if (!originHubId) {
      return res.status(400).json({ message: 'originHubId is required' });
    }

    const hub = await Hub.findById(originHubId);
    if (!hub) {
      return res.status(404).json({ message: 'Origin hub not found' });
    }

    if (!hub.isOperational) {
      return res.status(400).json({ message: 'Origin hub is currently not operational' });
    }

    const numericWeight = Number(weightKg);
    const charge = calculateCharge(numericWeight, serviceType);

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType,
      charge,
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || '',
    });

    return res.status(201).json({ trackingId: parcel.trackingId, parcel });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authGuard, async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({ parcels });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/cancel', authGuard, async (req, res, next) => {
  try {
    const parcel = await findParcelByIdentifier(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden: not your parcel' });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({ message: 'Only booked parcels can be cancelled' });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({ parcel });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/status', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const { status } = req.body;
    const parcel = await findParcelByIdentifier(req.params.id);
    if (!parcel) {
      return res.status(404).json({ message: 'Parcel not found' });
    }

    if (NEXT_STATUS[parcel.status] !== status) {
      return res.status(400).json({
        message: `Invalid status transition from ${parcel.status} to ${status}`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({ parcel });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
