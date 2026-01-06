// tests/auth.register.test.js
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app'); // your Express app (CommonJS export)

// helper: read raw user doc from collection (bypasses requiring a User model)
const findUserInDb = async (email) => {
  return await mongoose.connection.collection('users').findOne({ email });
};
                 
describe('POST /api/auth/register', () => {
  const validUser = {
    name: 'Alice Tester',
    email: 'alice@test.com',
    password: 'StrongPass123!'
  };

  it('should register a new user and return 201 with user data (no password)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send(validUser)
      .set('Accept', 'application/json');

    expect(res.status).toBe(201);

    // Response shape: adapt to your API shape (here we expect { user: { ... } })
    expect(res.body).toHaveProperty('user');
    const userFromResponse = res.body.user;

    expect(userFromResponse).toHaveProperty('name', validUser.name);
    expect(userFromResponse).toHaveProperty('email', validUser.email);

    // ensure password is not leaked
    expect(userFromResponse).not.toHaveProperty('password');

    // DB assertions: user exists and password stored is hashed (not equal to plaintext)
    const userDoc = await findUserInDb(validUser.email);
    expect(userDoc).toBeTruthy();
    expect(userDoc.email).toBe(validUser.email);

    // ensure stored password is not plaintext
    if (userDoc.password) {
      expect(userDoc.password).not.toBe(validUser.password);
      // you can also assert it's a string and length > 0
      expect(typeof userDoc.password).toBe('string');
      expect(userDoc.password.length).toBeGreaterThan(0);
    }
  });

  it('should return 400 when required fields are missing', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'NoEmail' }) // missing email & password
      .set('Accept', 'application/json');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  it('should return 400 for invalid email format', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'BadEmail', email: 'not-an-email', password: 'ValidPass1' })
      .set('Accept', 'application/json');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('message');
  });

  it('should return 409 (or 400) when email already exists', async () => {
    // create initial user directly via the API or by inserting into DB
    await request(app).post('/api/auth/register').send({
      name: 'First',
      email: 'duplicate@test.com',
      password: 'SomePass123'
    });

    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Second',
        email: 'duplicate@test.com',
        password: 'AnotherPass123'
      });

    // Some apps return 409, others 400. Accept either but must be 4xx.
    expect([400, 409]).toContain(res.status);
    expect(res.body).toHaveProperty('message');
  });
});
 