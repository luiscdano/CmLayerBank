import { sendContactEmail } from '../services/contactService.js';

export async function contactController(req, res) {
  try {
    const { name, email, message, device, language, source, captchaToken, honeypot } =
      req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ message: 'Nombre, email y mensaje son obligatorios' });
    }

    if (honeypot && String(honeypot).trim().length > 0) {
      return res.status(400).json({ message: 'Solicitud inválida' });
    }

    if (process.env.RECAPTCHA_SECRET) {
      if (!captchaToken) {
        return res.status(400).json({ message: 'Captcha requerido' });
      }
      try {
        const resp = await fetch('https://www.google.com/recaptcha/api/siteverify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: `secret=${process.env.RECAPTCHA_SECRET}&response=${captchaToken}`
        });
        const data = await resp.json();
        if (!data.success) {
          return res.status(400).json({ message: 'Captcha inválido' });
        }
      } catch (error) {
        console.error('Captcha verification failed', error);
        return res.status(500).json({ message: 'No se pudo validar el captcha' });
      }
    }

    const emailResult = await sendContactEmail({
      name,
      email,
      message,
      device: device || req.get('user-agent'),
      language: language || req.get('accept-language'),
      source: source || 'landing'
    });

    if (emailResult?.ok || emailResult?.devMode) {
      return res.status(202).json({
        message: emailResult?.devMode
          ? 'Mensaje recibido (modo dev: correo no enviado, falta configuración MAIL_FROM/CONTACT_TO/RESEND_API_KEY)'
          : 'Mensaje recibido'
      });
    }

    return res.status(500).json({ message: 'No se pudo enviar el mensaje, revisa MAIL_FROM/CONTACT_TO/RESEND' });
  } catch (error) {
    return res.status(500).json({ message: 'No se pudo enviar el mensaje' });
  }
}
