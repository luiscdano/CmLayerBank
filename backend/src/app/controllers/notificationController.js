import notificationService from '../services/notificationService.js';

export const listNotifications = async (req, res) => {
  try {
    const items = await notificationService.listForUser(req.user.id);
    return res.json({ items });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'Error cargando notificaciones' });
  }
};

export const createNotification = async (req, res) => {
  try {
    const notif = await notificationService.push(req.user.id, req.body);
    return res.status(201).json(notif);
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo crear la notificación' });
  }
};
