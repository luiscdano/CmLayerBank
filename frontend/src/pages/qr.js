export const QrPage = (state = {}) => {
  const qr = state.qrResult;
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Escanear QR</p>
        <div class="scanner">
          <div class="scanner-frame">
            <div class="scan-line"></div>
          </div>
          <p class="muted">Placeholder de cámara. Ingresa payload QR para validar.</p>
        </div>
        <form class="form" id="qr-scan-form">
          <label>Payload QR (JSON)
            <input type="text" name="qrData" placeholder='{"merchantId":"...","amount":1200,"currency":"DOP","description":"Compra","expiresAt":"2025-12-31T00:00:00Z","checksum":"..."}' />
          </label>
          <button class="btn primary" type="submit">Validar QR</button>
        </form>
      </div>
      <div class="card">
        <p class="tag">Detalle del comercio</p>
        ${
          qr && !qr.error
            ? `
          <p class="label">${qr.merchant?.name || 'Comercio'}</p>
          <p class="value">RD$ ${Number(qr.amount).toFixed(2)} (${qr.currency})</p>
          <p class="muted">${qr.description}</p>
          <p class="muted">Expira: ${qr.expiresAt}</p>
          <form class="form" id="qr-create-bnpl-form">
            <input type="hidden" name="qrData" value='${JSON.stringify(qr)}' />
            <button class="btn secondary" type="submit">Crear BNPL desde QR</button>
          </form>
        `
            : `<p class="muted">${qr?.error || 'Valida un QR para ver detalles.'}</p>`
        }
      </div>
    </section>
  `;
};
