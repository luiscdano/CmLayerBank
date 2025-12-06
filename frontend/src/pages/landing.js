export const LandingPage = () => `
  <section class="landing-hero premium-full">
    <div class="hero-text">
      <h1 class="hero-title-premium">CMLAYERBANK</h1>
      <p class="hero-slogan-premium">Tu dinero, con inteligencia.</p>
      <p class="hero-launch">LAUNCHING SOON</p>
    </div>
    <div class="contact-float">
      <div class="contact-card-premium">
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
