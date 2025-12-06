import contactService from '../services/contactService.js';

export const submitContact = async (req, res) => {
  try {
    const { name, email, message, device, language } = req.body || {};
    await contactService.handleContact({
      name,
      email,
      message,
      source: req.body?.source || 'landing',
      ip: req.ip,
      device: device || req.get('user-agent'),
      language: language || req.get('accept-language')
    });
    return res.status(202).json({ message: 'Mensaje recibido' });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo enviar el mensaje' });
  }
};
