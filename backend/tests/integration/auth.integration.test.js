import request from 'supertest';
import app from '../../src/app.js';

describe('Auth module', () => {
  const baseUser = {
    name: 'Test User',
    email: `user${Date.now()}@cmlayer.com`,
    password: 'Password123!'
  };

  test('registers a new user', async () => {
    const response = await request(app).post('/api/auth/register').send(baseUser).expect(201);

    expect(response.body.user).toMatchObject({
      name: baseUser.name,
      email: baseUser.email
    });
    expect(response.body.tokens).toHaveProperty('accessToken');
    expect(response.body.tokens).toHaveProperty('refreshToken');
  });

  test('logs in and returns tokens', async () => {
    await request(app).post('/api/auth/register').send(baseUser).expect(201);

    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: baseUser.email, password: baseUser.password })
      .expect(200);

    expect(response.body.user.email).toBe(baseUser.email);
    expect(response.body.tokens).toHaveProperty('accessToken');
  });

  test('refresh token returns new token pair', async () => {
    await request(app).post('/api/auth/register').send(baseUser).expect(201);

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: baseUser.email, password: baseUser.password })
      .expect(200);

    const refreshResponse = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken: loginResponse.body.tokens.refreshToken })
      .expect(200);

    expect(refreshResponse.body.tokens).toHaveProperty('accessToken');
  });

  test('me endpoint returns authenticated profile', async () => {
    await request(app).post('/api/auth/register').send(baseUser).expect(201);

    const loginResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: baseUser.email, password: baseUser.password })
      .expect(200);

    const meResponse = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${loginResponse.body.tokens.accessToken}`)
      .expect(200);

    expect(meResponse.body.user.email).toBe(baseUser.email);
  });
});
