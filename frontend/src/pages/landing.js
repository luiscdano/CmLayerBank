export const LandingPage = () => `
  <section class="landing-hero premium-full fade-in">
    <div class="hero-text">
      <div class="brand-logo-glow">
        <div class="logo-mark"></div>
        <span class="logo-text">CMLAYERBANK</span>
      </div>
      <h1 class="hero-title-premium soft-float">CmLayerBank</h1>
      <p class="hero-slogan-premium">Tu dinero, con inteligencia.</p>
      <p class="hero-subtext">Neobanco dominicano diseñado con IA, seguridad y transparencia.</p>
      <p class="hero-launch neon">LAUNCHING SOON</p>
    </div>
    <div class="contact-float">
      <div class="contact-card-premium soft-float">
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
    </div>
    <footer class="landing-footer premium-footer">
      <span>© 2025 CmLayerBank. All rights reserved</span>
      <span>Powered by CmLayer</span>
    </footer>
  </section>
`;
