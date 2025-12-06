import nodemailer from 'nodemailer';
import { logger } from '../middleware/logger.js';

const CONTACT_TO = process.env.CONTACT_TO || 'luiscdano@gmail.com';

const buildTransport = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
};

class ContactService {
  async handleContact({ name, email, message, source, ip }) {
    if (!name || !email || !message) {
      const error = new Error('Campos obligatorios: nombre, email, mensaje');
      error.status = 400;
      throw error;
    }

    const transporter = buildTransport();
    const content = `Nuevo contacto desde ${source || 'landing'}\n\nNombre: ${name}\nEmail: ${email}\nMensaje: ${message}\nIP: ${ip || 'N/A'}\nFecha: ${new Date().toISOString()}`;

    if (!transporter) {
      logger.warn({ event: 'contact_dev_mode', name, email, message });
      return { accepted: false, devMode: true };
    }

    await transporter.sendMail({
      from: process.env.SMTP_FROM || CONTACT_TO,
      to: CONTACT_TO,
      subject: 'Nuevo contacto desde CmLayerBank',
      text: content
    });

    return { accepted: true };
  }
}

const contactService = new ContactService();
export default contactService;
