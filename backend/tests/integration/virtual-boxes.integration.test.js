import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Virtual boxes', () => {
  let owner = null;
  let member = null;
  let account = null;

  beforeEach(async () => {
    owner = await authenticateTestUser();
    member = await authenticateTestUser({ email: `box${Date.now()}@cmlayer.com` });

    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Caja principal', type: 'checking', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;

    await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ type: 'deposit', amount: 1000 })
      .expect(201);
  });

  test('creates box, adds member and approves withdrawal', async () => {
    const box = await request(app)
      .post('/api/virtual-boxes')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Caja multi-sig', multiSig: true })
      .expect(201);

    const boxId = box.body.id;
    expect(boxId).toBeDefined();

    await request(app)
      .post(`/api/virtual-boxes/${boxId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ userId: member.user.id, role: 'member', approvalsRequired: 2 })
      .expect(201);

    const tx = await request(app)
      .post(`/api/virtual-boxes/${boxId}/transactions`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ type: 'withdraw', amount: 200, description: 'Gasto', accountId: account.id })
      .expect(201);

    expect(tx.body.status).toBe('pending');

    const approve = await request(app)
      .post(`/api/virtual-boxes/${boxId}/transactions/${tx.body.id}/approve`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ approve: true, accountId: account.id })
      .expect(200);

    expect(approve.body.status).toBe('approved');
    expect(approve.body.ledgerTransactionId).toBeDefined();
  });
});
