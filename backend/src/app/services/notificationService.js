import { Resend } from 'resend';
import notificationRepository from '../../domain/repositories/notificationRepository.js';

const getResend = () => {
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return null;
  return new Resend(process.env.RESEND_API_KEY);
};

const sendEmail = async (template, payload) => {
  const client = getResend();
  if (!client) return false;
  try {
    await client.emails.send({
      from: process.env.MAIL_FROM,
      to: process.env.CONTACT_TO || 'admin@cmlayerbank.com',
      subject: `[${template}] CmLayerBank`,
      html: `<pre>${JSON.stringify(payload, null, 2)}</pre>`
    });
    return true;
  } catch {
    return false;
  }
};

const sendTwilio = async ({ to, body, channel }) => {
  if (process.env.TWILIO_ENABLED !== 'true') return false;
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM;
  if (!sid || !token || !from || !to) return false;
  const auth = Buffer.from(`${sid}:${token}`).toString('base64');
  const endpoint =
    channel === 'whatsapp'
      ? `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`
      : `https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`;
  try {
    const params = new URLSearchParams();
    params.append('To', channel === 'whatsapp' ? `whatsapp:${to}` : to);
    params.append('From', channel === 'whatsapp' ? `whatsapp:${from}` : from);
    params.append('Body', body);
    await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: params
    });
    return true;
  } catch {
    return false;
  }
};

class NotificationService {
  async listForUser(userId) {
    return notificationRepository.listByUser(userId);
  }

  async push(userId, { template, channel = 'in-app', payload = {}, status = 'pending' }) {
    let finalStatus = status;
    if (channel === 'email') {
      const sent = await sendEmail(template, payload);
      finalStatus = sent ? 'sent' : status;
    }
    if (channel === 'sms' || channel === 'whatsapp') {
      const to = payload.phone || process.env.NOTIF_SMS_TO || process.env.CONTACT_TO;
      const sent = await sendTwilio({
        to,
        body: `[${template}] ${JSON.stringify(payload)}`,
        channel
      });
      finalStatus = sent ? 'sent' : status;
    }
    return notificationRepository.create({
      userId,
      template,
      channel,
      payload,
      status: finalStatus
    });
  }
}

const notificationService = new NotificationService();
export default notificationService;
