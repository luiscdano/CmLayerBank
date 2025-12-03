import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Transactions (ledger)', () => {
  let auth = null;
  let account = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Cuenta transacciones', type: 'checking', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;
  });

  test('performs deposit and withdrawal', async () => {
    const deposit = await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'deposit', amount: 1000 })
      .expect(201);

    expect(deposit.body.account.balance).toBe(1000);

    const withdraw = await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'withdraw', amount: 400 })
      .expect(201);

    expect(withdraw.body.account.balance).toBe(600);
  });

  test('lists ledger transactions', async () => {
    await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'deposit', amount: 500 })
      .expect(201);

    const list = await request(app)
      .get(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(list.body.length).toBeGreaterThanOrEqual(1);
  });

  test('transfers between accounts', async () => {
    // Create destination account
    const destAccountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Destino', type: 'checking' })
      .expect(201);
    const destAccount = destAccountResponse.body;

    // deposit to source
    await request(app)
      .post(`/api/accounts/${account.id}/transactions`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ type: 'deposit', amount: 800 })
      .expect(201);

    const transfer = await request(app)
      .post('/api/transactions/transfer')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        fromAccountId: account.id,
        toAccountId: destAccount.id,
        amount: 300,
        description: 'Prueba transferencia'
      })
      .expect(201);

    expect(transfer.body.debit.accountId).toBe(account.id);
    expect(transfer.body.credit.accountId).toBe(destAccount.id);

    const accountDetail = await request(app)
      .get(`/api/accounts/${account.id}`)
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(accountDetail.body.balance).toBe(500);
  });
});
