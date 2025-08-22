const request = require('supertest');
const app = require('../src/app');
const mongoose = require('mongoose');
const User = require('../src/models/User');
const Ticket = require('../src/models/Ticket');

describe('Ticket API', () => {
  let token;
  let userId;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.create({ name: 'Test', email: 'test3@example.com', password_hash: 'test123', role: 'user' });
    userId = user._id;
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test3@example.com', password: 'test123' });
    token = res.body.token;
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  it('should create a ticket', async () => {
    const res = await request(app)
      .post('/api/tickets')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'Test Ticket', description: 'Test issue' });
    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty('_id');
  });

  it('should get tickets', async () => {
    await Ticket.create({ title: 'Test Ticket', description: 'Test issue', createdBy: userId });
    const res = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${token}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
  });
});