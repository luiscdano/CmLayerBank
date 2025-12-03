import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Cards module', () => {
  let auth = null;
  let account = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Cuenta tarjeta', type: 'checking', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;
  });

  test('issues and updates card status', async () => {
    const issue = await request(app)
      .post('/api/cards')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ accountId: account.id, type: 'debit' })
      .expect(201);

    expect(issue.body.last4).toHaveLength(4);
    expect(issue.body.status).toBe('active');

    const list = await request(app)
      .get('/api/cards')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);
    expect(list.body.length).toBe(1);

    const block = await request(app)
      .patch(`/api/cards/${issue.body.id}/status`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ status: 'blocked' })
      .expect(200);
    expect(block.body.status).toBe('blocked');
  });
});
