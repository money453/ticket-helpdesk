const mongoose = require('mongoose');
const User = require('../models/User');
const Article = require('../models/Article');
const Ticket = require('../models/Ticket');
require('dotenv').config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Article.deleteMany({});
  await Ticket.deleteMany({});

  const users = [
    { name: 'Admin', email: 'admin@example.com', password_hash: 'admin123', role: 'admin' },
    { name: 'Agent', email: 'agent@example.com', password_hash: 'agent123', role: 'agent' },
    { name: 'User', email: 'user@example.com', password_hash: 'user123', role: 'user' }
  ];
  const savedUsers = await User.insertMany(users);

  const articles = [
    { title: 'How to update payment method', body: 'Log in to your account and go to billing settings.', tags: ['billing', 'payments'], status: 'published' },
    { title: 'Troubleshooting 500 errors', body: 'Check server logs and restart the application.', tags: ['tech', 'errors'], status: 'published' },
    { title: 'Tracking your shipment', body: 'Use the tracking number provided in your order confirmation.', tags: ['shipping', 'delivery'], status: 'published' }
  ];
  await Article.insertMany(articles);

  const tickets = [
    { title: 'Refund for double charge', description: 'I was charged twice for order #1234', category: 'other', createdBy: savedUsers[2]._id },
    { title: 'App shows 500 on login', description: 'Stack trace mentions auth module', category: 'other', createdBy: savedUsers[2]._id },
    { title: 'Where is my package?', description: 'Shipment delayed 5 days', category: 'other', createdBy: savedUsers[2]._id }
  ];
  await Ticket.insertMany(tickets);

  console.log('Database seeded');
  mongoose.disconnect();
}

seed().catch(err => console.error('Seed error:', err));