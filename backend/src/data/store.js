const bcrypt = require('bcrypt');

const users = [
  {
    id: 'agent-1',
    name: 'Default Agent',
    email: 'agent@swiftparcel.com',
    passwordHash: bcrypt.hashSync('agent123', 10),
    role: 'agent',
  },
];

const hubs = [
  { id: 'hub-1', city: 'Ahmedabad', code: 'AMD', active: true },
  { id: 'hub-2', city: 'Mumbai', code: 'BOM', active: true },
  { id: 'hub-3', city: 'Delhi', code: 'DEL', active: true },
];

const parcels = [];

module.exports = { users, hubs, parcels };
