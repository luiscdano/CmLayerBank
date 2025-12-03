import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('SplitPay', () => {
  let owner = null;
  let member = null;

  beforeEach(async () => {
    owner = await authenticateTestUser();
    member = await authenticateTestUser({ email: `split${Date.now()}@cmlayer.com` });
  });

  test('creates group, adds member, registers expense with assignments', async () => {
    const group = await request(app)
      .post('/api/splitpay')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Viaje equipo', description: 'Gastos compartidos' })
      .expect(201);

    const groupId = group.body.id;
    expect(groupId).toBeDefined();

    const addMember = await request(app)
      .post(`/api/splitpay/${groupId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ userId: member.user.id, weight: 1 })
      .expect(201);
    expect(addMember.body.userId).toBe(member.user.id);

    const expense = await request(app)
      .post(`/api/splitpay/${groupId}/expenses`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ amount: 1000, paidBy: owner.user.id, description: 'Hotel', autoSettle: false })
      .expect(201);

    expect(expense.body.expense.amount).toBe(1000);
    expect(expense.body.assignments.length).toBeGreaterThanOrEqual(2);
  });
});
