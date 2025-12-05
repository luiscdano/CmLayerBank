export const QrPage = () => `
  <section class="grid two">
    <div class="card">
      <p class="tag">Escanear QR</p>
      <div class="scanner">
        <div class="scanner-frame">
          <div class="scan-line"></div>
        </div>
        <p class="muted">Placeholder de cámara. Aquí irá el lector en fases posteriores.</p>
      </div>
    </div>
    <div class="card">
      <p class="tag">Detalle del comercio</p>
      <p class="label">Nombre comercio</p>
      <p class="value">—</p>
      <p class="label">Monto detectado</p>
      <p class="value">RD$ —</p>
      <p class="muted">Payload firmado, validación anti-fraude y BNPL listo.</p>
    </div>
  </section>

  <section class="grid two">
    <div class="card">
      <p class="tag">Pay in 3/4 desde QR</p>
      <div class="form grid two">
        <label>Cuotas
          <select>
            <option>3 cuotas</option>
            <option>4 cuotas</option>
          </select>
        </label>
        <label>Descripción
          <input type="text" placeholder="Compra QR" />
        </label>
      </div>
      <div class="chips">
        <button class="chip primary">Confirmar</button>
        <button class="chip ghost">Cancelar</button>
      </div>
    </div>
    <div class="card">
      <p class="tag">Confirmación</p>
      <p class="muted">Resumen de cuotas y fechas antes de pagar.</p>
      <ul class="bullets">
        <li>Cuota 1 · fecha estimada</li>
        <li>Cuota 2 · fecha estimada</li>
        <li>Cuota 3 · fecha estimada</li>
      </ul>
    </div>
  </section>
`;
