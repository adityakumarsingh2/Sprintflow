const request = require('supertest');
const app = require('../src/app');

describe('Auth API (/api/v1/auth)', () => {
  const sampleUser = {
    name: 'Alex Rivera',
    email: 'alex@sprintflow.io',
    password: 'password123',
  };

  it('registers a new user and returns a JWT without exposing password', async () => {
    const res = await request(app).post('/api/v1/auth/register').send(sampleUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(sampleUser.email);
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);
    const res = await request(app).post('/api/v1/auth/register').send(sampleUser);

    expect(res.statusCode).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('logs in with valid credentials and rejects invalid password', async () => {
    await request(app).post('/api/v1/auth/register').send(sampleUser);

    const validRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: sampleUser.email, password: sampleUser.password });
    expect(validRes.statusCode).toBe(200);
    expect(validRes.body.data.token).toBeDefined();

    const invalidRes = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: sampleUser.email, password: 'wrongpassword' });
    expect(invalidRes.statusCode).toBe(401);
  });

  it('protects /auth/me when token is missing or invalid', async () => {
    const unauthRes = await request(app).get('/api/v1/auth/me');
    expect(unauthRes.statusCode).toBe(401);

    const regRes = await request(app).post('/api/v1/auth/register').send(sampleUser);
    const token = regRes.body.data.token;

    const authRes = await request(app)
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(authRes.statusCode).toBe(200);
    expect(authRes.body.data.user.email).toBe(sampleUser.email);
  });
});
