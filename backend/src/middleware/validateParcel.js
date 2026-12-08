function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ message: 'destinationCity is required' });
  }

  const weight = Number(weightKg);
  if (!Number.isFinite(weight) || weight <= 0) {
    return res.status(400).json({ message: 'weightKg must be a positive number' });
  }

  if (serviceType !== 'standard' && serviceType !== 'express') {
    return res.status(400).json({ message: 'serviceType must be standard or express' });
  }

  next();
}

module.exports = validateParcel;
