import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

jest.setTimeout(20000);

describe('Kids & Teens integration', () => {
  test('crea tutor, cuenta kids, configura límites y registra movimiento', async () => {
    const { token } = await authenticateTestUser({ email: `tutor+${Date.now()}@cmlayer.com` });

    const createRes = await request(app)
      .post('/api/kids/accounts')
      .set('Authorization', `Bearer ${token}`)
      .send({ childName: 'Niño A', nickname: 'KidA', currency: 'DOP' })
      .expect(201);

    const childId = createRes.body.child.id;

    await request(app)
      .patch(`/api/kids/accounts/${childId}/rules`)
      .set('Authorization', `Bearer ${token}`)
      .send({ maxAmount: 80, blockedCategories: ['alcohol'] })
      .expect(200);

    const moveRes = await request(app)
      .post(`/api/kids/accounts/${childId}/movements`)
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 50, category: 'food', description: 'Snacks' })
      .expect(201);

    expect(moveRes.body.account).toBeDefined();
  });
});
