import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Interest and auto-savings', () => {
  let auth = null;
  let account = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Cuenta ahorro', type: 'savings', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;

    // deposit balance to generate interest
    await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'deposit', amount: 10000 })
      .expect(201);
  });

  test('creates auto-savings rule and applies interest', async () => {
    const rule = await request(app)
      .post('/api/auto-savings')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ accountId: account.id, amount: 500, frequency: 'monthly' })
      .expect(201);

    expect(rule.body.status).toBe('active');

    const simulate = await request(app)
      .post(`/api/interest/${account.id}/simulate`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ hasRecurrentPayments: true, hasCardUsage: true })
      .expect(200);

    expect(simulate.body.annualRate).toBeGreaterThanOrEqual(0.03);
    expect(simulate.body.annualRate).toBeLessThanOrEqual(0.07);

    const apply = await request(app)
      .post(`/api/interest/${account.id}/apply`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ hasRecurrentPayments: true, hasCardUsage: true })
      .expect(201);

    expect(apply.body.ledger.account.balance).toBeGreaterThan(10000);
  });
});
