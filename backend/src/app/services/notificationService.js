import { Resend } from 'resend';
import notificationRepository from '../../domain/repositories/notificationRepository.js';

const getResend = () => {
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return null;
  return new Resend(process.env.RESEND_API_KEY);
};

class NotificationService {
  async listForUser(userId) {
    return notificationRepository.listByUser(userId);
  }

  async push(userId, { template, channel = 'in-app', payload = {}, status = 'pending' }) {
    const client = getResend();
    let finalStatus = status;
    if (channel === 'email' && client) {
      try {
        await client.emails.send({
          from: process.env.MAIL_FROM,
          to: process.env.CONTACT_TO || 'admin@cmlayerbank.com',
          subject: `[${template}] CmLayerBank`,
          html: `<pre>${JSON.stringify(payload, null, 2)}</pre>`
        });
        finalStatus = 'sent';
      } catch {
        finalStatus = status;
      }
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
