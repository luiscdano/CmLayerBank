import notificationRepository from '../../domain/repositories/notificationRepository.js';

class NotificationService {
  async listForUser(userId) {
    return notificationRepository.listByUser(userId);
  }

  async push(userId, { template, channel = 'in-app', payload = {}, status = 'pending' }) {
    return notificationRepository.create({
      userId,
      template,
      channel,
      payload,
      status
    });
  }
}

const notificationService = new NotificationService();
export default notificationService;
