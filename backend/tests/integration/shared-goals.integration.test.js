import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Shared goals', () => {
  let owner = null;
  let member = null;
  let account = null;

  beforeEach(async () => {
    owner = await authenticateTestUser();
    member = await authenticateTestUser({ email: `member${Date.now()}@cmlayer.com` });

    const accountResponse = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ name: 'Cuenta metas', type: 'savings', currency: 'DOP' })
      .expect(201);
    account = accountResponse.body;
  });

  test('creates shared goal, invites member and logs contribution', async () => {
    const goalResponse = await request(app)
      .post('/api/shared-goals')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({
        name: 'Meta grupal',
        description: 'Viaje',
        targetAmount: 5000,
        accountId: account.id
      })
      .expect(201);

    const goalId = goalResponse.body.id;
    expect(goalId).toBeDefined();

    const invite = await request(app)
      .post(`/api/shared-goals/${goalId}/members`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ userId: member.user.id, role: 'contributor' })
      .expect(201);
    expect(invite.body.role).toBe('contributor');

    const contribution = await request(app)
      .post(`/api/shared-goals/${goalId}/contributions`)
      .set('Authorization', `Bearer ${member.token}`)
      .send({ amount: 500, message: 'Aporte inicial', type: 'manual' })
      .expect(201);

    expect(contribution.body.goal.currentAmount).toBeGreaterThanOrEqual(500);
    expect(contribution.body.contribution.amount).toBe(500);

    const detail = await request(app)
      .get(`/api/shared-goals/${goalId}`)
      .set('Authorization', `Bearer ${owner.token}`)
      .expect(200);
    expect(detail.body.members.length).toBe(2);
    expect(detail.body.contributions.length).toBeGreaterThanOrEqual(1);
  });
});
