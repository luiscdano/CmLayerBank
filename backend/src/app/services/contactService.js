import { Resend } from 'resend';

const getClient = () => {
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_FROM) return null;
  return new Resend(process.env.RESEND_API_KEY);
};

export async function sendContactEmail({ name, email, message, device, language, source }) {
  const client = getClient();

  if (!client || !process.env.CONTACT_TO) {
    console.warn('RESEND: API key/MAIL_FROM/CONTACT_TO no configurados, modo dev');
    return { ok: false, devMode: true };
  }

  try {
    await client.emails.send({
      from: process.env.MAIL_FROM,
      to: process.env.CONTACT_TO,
      subject: `Nuevo mensaje de contacto — ${name}`,
      html: `
        <h2>Nuevo mensaje desde CmLayerBank</h2>
        <p><strong>Nombre:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Mensaje:</strong><br>${message}</p>
        <hr/>
        <p><strong>Device:</strong> ${device}</p>
        <p><strong>Idioma:</strong> ${language}</p>
        <p><strong>Source:</strong> ${source}</p>
      `
    });

    return { ok: true };
  } catch (error) {
    console.error('RESEND ERROR:', error);
    return { ok: false, error };
  }
}
