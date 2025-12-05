export const LoginPage = () => `
  <section class="grid two hero">
    <div>
      <p class="eyebrow">Acceso seguro</p>
      <h1>Entra a tu experiencia CmLayerBank</h1>
      <p class="subhead">Login minimal, sin conexión a backend en esta fase.</p>
      <div class="chips">
        <button class="chip primary" data-view="home">Volver a la landing</button>
      </div>
    </div>
    <form class="card form" id="login-form">
      <p class="tag">Login demo</p>
      <label>Email
        <input type="email" name="email" placeholder="tu@email.com" required />
      </label>
      <label>Contraseña
        <input type="password" name="password" placeholder="********" required />
      </label>
      <button class="btn primary" type="submit">Continuar</button>
      <p class="muted">Sin backend en esta fase. Próximamente autenticación real.</p>
    </form>
  </section>
`;
