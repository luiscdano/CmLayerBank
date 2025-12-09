export const LayerShieldPage = (state = {}) => {
  const profile = state.layershield || {};
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Seguridad LayerShield</p>
        <ul class="bullets">
          <li>MFA: ${profile.mfaEnabled ? 'Activo' : 'Pendiente'}</li>
          <li>Límite por transacción: ${profile.spendLimits?.perTransaction || 0}</li>
          <li>Límite diario: ${profile.spendLimits?.daily || 0}</li>
        </ul>
        <p class="muted">Configura MFA y vincula dispositivos desde los botones de la parte superior.</p>
      </div>
      <div class="card">
        <p class="tag">Modo fantasma</p>
        <p class="muted">Oculta saldos sensibles desde el botón de ghost mode en el topbar.</p>
        <p class="tag">Próximamente</p>
        <ul class="bullets">
          <li>Fingerprint persistente y dispositivo autorizado.</li>
          <li>Alertas en operaciones sensibles.</li>
          <li>Privacidad de cuentas ocultas.</li>
        </ul>
      </div>
    </section>
  `;
};
