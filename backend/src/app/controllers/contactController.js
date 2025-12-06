import contactService from '../services/contactService.js';

export const submitContact = async (req, res) => {
  try {
    const { name, email, message } = req.body || {};
    await contactService.handleContact({
      name,
      email,
      message,
      source: req.body?.source || 'landing',
      ip: req.ip
    });
    return res.status(202).json({ message: 'Mensaje recibido' });
  } catch (error) {
    return res.status(error.status || 500).json({ message: error.message || 'No se pudo enviar el mensaje' });
  }
};
