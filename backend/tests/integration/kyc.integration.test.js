import request from 'supertest';
import app from '../../src/app.js';
import { authenticateTestUser } from '../helpers/auth.js';

describe('KYC module', () => {
  let auth = null;

  beforeEach(async () => {
    auth = await authenticateTestUser();
  });

  test('initiates and verifies KYC with OTP', async () => {
    const initiate = await request(app)
      .post('/api/kyc/initiate')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({
        fullName: 'Tester McTest',
        documentType: 'cedula',
        documentNumber: '001-0000000-0'
      })
      .expect(200);

    expect(initiate.body.record.status).toBe('pending');
    const otp = initiate.body.debugOtp;
    expect(otp).toHaveLength(6);

    await request(app)
      .post('/api/kyc/verify')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ otp: '000000' })
      .expect(400);

    const verify = await request(app)
      .post('/api/kyc/verify')
      .set('Authorization', `Bearer ${auth.token}`)
      .send({ otp })
      .expect(200);

    expect(verify.body.status).toBe('approved');

    const status = await request(app)
      .get('/api/kyc/status')
      .set('Authorization', `Bearer ${auth.token}`)
      .expect(200);

    expect(status.body.status).toBe('approved');
    expect(status.body.attemptCount).toBeGreaterThanOrEqual(1);
  });
});
