import { sendContactEmail } from '../services/contactService.js';

export async function contactController(req, res) {
  try {
    const { name, email, message, device, language, source } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Nombre, email y mensaje son obligatorios' });
    }

    await sendContactEmail({
      name,
      email,
      message,
      device: device || req.get('user-agent'),
      language: language || req.get('accept-language'),
      source: source || 'landing'
    });

    return res.status(202).json({ message: 'Mensaje recibido' });
  } catch (error) {
    return res.status(500).json({ message: 'No se pudo enviar el mensaje' });
  }
}
