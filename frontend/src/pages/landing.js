export const LandingPage = (state = {}) => {
  const showAccess = Boolean(state.access);
  return `
    <section class="hero">
      <div>
        <p class="eyebrow">CMLAYERBANK</p>
        <h1>Tu dinero, con inteligencia.</h1>
        <p class="subhead">Neobanco dominicano en construcción. Preparing...</p>
        ${
          showAccess
            ? `<div style="margin-top:16px;"><button class="btn primary" id="btn-access-login">Iniciar Sesión</button></div>`
            : ''
        }
      </div>
    </section>
    <section class="card" style="margin-top:20px;">
      <p class="tag">Contacto</p>
      <form class="form" id="contact-form">
        <label>Nombre completo
          <input type="text" name="name" required />
        </label>
        <label>Correo electrónico
          <input type="email" name="email" required />
        </label>
        <label>Mensaje
          <textarea name="message" rows="4" required></textarea>
        </label>
        <button class="btn primary" type="submit">Enviar mensaje</button>
        <p class="muted" id="contact-status"></p>
      </form>
    </section>
  `;
};
