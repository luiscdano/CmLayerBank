import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('LayerShield module', () => {
  let auth = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
  });

  test('gets default settings and toggles ghost mode', async () => {
    const initial = await request(app)
      .get('/api/layershield')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(initial.body.settings).toHaveProperty('ghostMode', false);

    const toggledResponse = await request(app)
      .post('/api/layershield/ghost-mode')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ enabled: true })
      .expect(200);

    expect(toggledResponse.body.settings.ghostMode).toBe(true);

    const updated = await request(app)
      .post('/api/layershield')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ hiddenAccounts: [], privacyRules: { blur: true } })
      .expect(200);

    expect(updated.body.settings.ghostMode).toBe(true);
    expect(updated.body.settings.privacyRules).toHaveProperty('blur', true);
  });
});
