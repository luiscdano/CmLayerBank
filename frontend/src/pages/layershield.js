export const LayerShieldPage = (state = {}) => {
  const profile = state.layershield || {};
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Seguridad LayerShield</p>
        <form class="form" id="layershield-form">
          <label>MFA
            <select name="mfaEnabled">
              <option value="true" ${profile.mfaEnabled ? 'selected' : ''}>Activo</option>
              <option value="false" ${!profile.mfaEnabled ? 'selected' : ''}>Inactivo</option>
            </select>
          </label>
          <label>Límite por transacción
            <input type="number" name="perTransaction" value="${profile.spendLimits?.perTransaction || 0}" />
          </label>
          <label>Límite diario
            <input type="number" name="daily" value="${profile.spendLimits?.daily || 0}" />
          </label>
          <button class="btn primary" type="submit">Guardar</button>
        </form>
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
