import nodemailer from 'nodemailer';
import { logger } from '../middleware/logger.js';

const CONTACT_TO = process.env.CONTACT_TO || 'luiscdano@gmail.com';

const buildTransport = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

const isValidEmail = (val) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(val || '');

class ContactService {
  async handleContact({ name, email, message, source, ip, device, language }) {
    if (!name || !email || !message) {
      const error = new Error('Campos obligatorios: nombre, email, mensaje');
      error.status = 400;
      throw error;
    }
    if (!isValidEmail(email)) {
      const error = new Error('Email inválido');
      error.status = 400;
      throw error;
    }

    const transporter = buildTransport();
    const content = `Nuevo contacto desde ${source || 'LandingPage'}\n\nNombre: ${name}\nEmail: ${email}\nMensaje: ${message}\nDevice: ${device || 'N/A'}\nLanguage: ${language || 'N/A'}\nIP: ${ip || 'N/A'}\nFecha: ${new Date().toISOString()}`;

    if (!transporter) {
      logger.warn({ event: 'contact_dev_mode', name, email, message });
      return { accepted: false, devMode: true };
    }

    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || CONTACT_TO,
        to: CONTACT_TO,
        subject: 'Nuevo contacto desde CmLayerBank',
        text: content
      });
    } catch (err) {
      logger.error({ event: 'contact_send_fail', error: err.message });
      return { accepted: false, devMode: true };
    }

    return { accepted: true };
  }
}

const contactService = new ContactService();
export default contactService;
