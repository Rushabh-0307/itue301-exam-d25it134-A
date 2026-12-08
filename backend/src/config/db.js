const mongoose = require('mongoose');
const Hub = require('../models/Hub');

const DEFAULT_HUBS = [
  { name: 'Ahmedabad Central Hub', city: 'Ahmedabad', pincode: '380001', isOperational: true },
  { name: 'Mumbai West Hub', city: 'Mumbai', pincode: '400001', isOperational: true },
  { name: 'Surat South Hub', city: 'Surat', pincode: '395001', isOperational: false },
];

async function seedHubs() {
  const count = await Hub.countDocuments();
  if (count === 0) {
    await Hub.insertMany(DEFAULT_HUBS);
  }
}

async function connectDB() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  await seedHubs();
}

module.exports = { connectDB, seedHubs };
