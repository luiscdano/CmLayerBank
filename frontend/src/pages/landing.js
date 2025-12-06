export const LandingPage = () => `
  <section class="landing-pro">
    <div class="landing-center">
      <p class="landing-brand">CmLayerBank</p>
      <p class="landing-sub">Tu dinero, con inteligencia.</p>
      <h1 class="landing-title">Launching Soon</h1>
    </div>

    <div class="contact-block">
      <h3>Contact Us</h3>
      <form class="form contact-form" id="contact-form">
        <label>Name *
          <input type="text" name="name" required />
        </label>
        <label>Email *
          <input type="email" name="email" required />
        </label>
        <label>Message *
          <textarea name="message" rows="4" required></textarea>
        </label>
        <button class="btn primary wide" type="submit">SEND</button>
        <p class="muted" id="contact-status"></p>
      </form>
    </div>

    <footer class="landing-footer">
      <span>© 2025 CmLayerBank. All rights reserved</span>
      <span>Powered by CmLayer</span>
    </footer>
  </section>
`;
