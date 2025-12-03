import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('Accounts module', () => {
  let auth = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
  });

  const createAccount = async (overrides = {}) => {
    const payload = {
      name: overrides.name || 'Cuenta principal',
      type: overrides.type || 'checking',
      currency: overrides.currency || 'DOP'
    };
    const response = await request(app)
      .post('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .send(payload)
      .expect(201);
    return response.body;
  };

  test('creates and retrieves accounts', async () => {
    const account = await createAccount();

    const listResponse = await request(app)
      .get('/api/accounts')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(listResponse.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: account.id,
          name: 'Cuenta principal'
        })
      ])
    );
  });

  test('returns account detail', async () => {
    const account = await createAccount();

    const detail = await request(app)
      .get(`/api/accounts/${account.id}`)
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(detail.body.id).toBe(account.id);
    expect(detail.body.subaccounts).toEqual([]);
  });
});
