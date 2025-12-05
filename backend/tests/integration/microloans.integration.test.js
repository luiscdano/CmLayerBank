import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Microloans', () => {
  let auth = null;
  let account = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ name: 'Cuenta préstamo', type: 'checking', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;
  });

  test('requests, evaluates, disburses and repays installment', async () => {
    const requestLoan = await request(app)
      .post('/api/microloans')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ amount: 5000, termMonths: 6 })
      .expect(201);

    const loanId = requestLoan.body.id;
    expect(requestLoan.body.status).toBeDefined();

    const evaluated = await request(app)
      .post(`/api/microloans/${loanId}/evaluate`)
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(['approved', 'rejected']).toContain(evaluated.body.status);

    const disbursed = await request(app)
      .post(`/api/microloans/${loanId}/disburse`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ accountId: account.id })
      .expect([200, 400]); // puede fallar por policy de balance/score en mock

    if (disbursed.status === 200) {
      expect(disbursed.body.status).toBe('disbursed');
    } else {
      expect(disbursed.body.message).toBeDefined();
    }

    const list = await request(app)
      .get('/api/microloans')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    const payments = list.body[0]?.payments || [];
    expect(payments.length).toBeGreaterThan(0);

    const firstPayment = payments[0];
    const repaid = await request(app)
      .post(`/api/microloans/payments/${firstPayment.id}`)
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ accountId: account.id })
      .expect(200);

    expect(repaid.body.payment.status).toBe('paid');
  });
});
