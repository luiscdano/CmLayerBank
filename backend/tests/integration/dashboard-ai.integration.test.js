import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Dashboard AI', () => {
  let auth = null;
  let account = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Cuenta IA', type: 'checking', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;

    await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'deposit', amount: 1500, description: 'Depósito inicial' })
      .expect(201);
  });

  test('generates and fetches dashboard snapshot', async () => {
    const generate = await request(app)
      .post('/api/dashboard-ai')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(generate.body).toHaveProperty('insights');
    expect(generate.body).toHaveProperty('predicted_cashflow');

    const latest = await request(app)
      .get('/api/dashboard-ai')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(latest.body.insights.length).toBeGreaterThan(0);
  });
});
