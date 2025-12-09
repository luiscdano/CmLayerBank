import notificationService from '../services/notificationService.js';

export const listNotifications = async (req, res) => {
  try {
    const items = await notificationService.listForUser(req.user.id);
    return res.json({ items });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando notificaciones' });
  }
};

