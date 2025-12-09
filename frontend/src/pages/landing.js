export const LandingPage = () => `
  <section class="landing-hero premium-full fade-in">
    <div class="hero-stack">
      <img src="/assets/logo-neon.png" alt="CmLayerBank" class="hero-logo-top soft-float" />
      <span class="hero-badge">CMLAYERBANK</span>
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
          <input type="text" name="hp" class="hidden" autocomplete="off" tabindex="-1" aria-hidden="true" />
          <label>Message *
            <textarea name="message" rows="4" required></textarea>
          </label>
          <input type="hidden" name="captchaToken" id="contact-captcha-token" />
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
