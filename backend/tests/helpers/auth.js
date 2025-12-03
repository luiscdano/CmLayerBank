import request from 'supertest';
import app from '../../src/app.js';

export const registerUser = async (overrides = {}) => {
  const payload = {
    name: overrides.name || 'Test User',
    email: overrides.email || `tester+${Date.now()}@cmlayer.com`,
    password: overrides.password || 'Password123!'
  };

  const response = await request(app).post('/api/auth/register').send(payload).expect(201);
  return { ...payload, user: response.body.user };
};

export const authenticateTestUser = async (overrides = {}) => {
  const credentials = await registerUser(overrides);
  const loginResponse = await request(app)
    .post('/api/auth/login')
    .send({ email: credentials.email, password: credentials.password })
    .expect(200);

  return {
    token: loginResponse.body.tokens.accessToken,
    refreshToken: loginResponse.body.tokens.refreshToken,
    user: loginResponse.body.user,
    userId: loginResponse.body.user?.id,
    credentials
  };
};
