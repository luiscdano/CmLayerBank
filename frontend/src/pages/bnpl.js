const breakdownCard = () => `
  <div class="card highlight">
    <p class="tag">Desglose transparente</p>
    <ul class="bullets">
      <li>Cuota 1 · vence 07/01 · RD$ —</li>
      <li>Cuota 2 · vence 14/01 · RD$ —</li>
      <li>Cuota 3 · vence 21/01 · RD$ —</li>
      <li class="muted">Impacto en score: puntualidad mejora CmLayerScore™</li>
    </ul>
  </div>
`;

const timeline = () => `
  <div class="card">
    <p class="tag">Seguimiento de cuotas</p>
    <div class="timeline">
      <div class="step active">
        <span class="dot"></span>
        <div>
          <p class="label">Orden creada</p>
          <p class="muted">Se generó el calendario Pay in 3/4</p>
        </div>
      </div>
      <div class="step">
        <span class="dot"></span>
        <div>
          <p class="label">Próxima cuota</p>
          <p class="muted">Recordatorios activados</p>
        </div>
      </div>
      <div class="step">
        <span class="dot"></span>
        <div>
          <p class="label">Score</p>
          <p class="muted">Puntualidad suma al CmLayerScore™</p>
        </div>
      </div>
    </div>
  </div>
`;

const confirmCard = () => `
  <div class="card">
    <p class="tag">Confirmación</p>
    <p class="muted">Resumen de montos, fechas y términos antes de confirmar.</p>
    <div class="chips">
      <button class="chip primary">Confirmar</button>
      <button class="chip ghost">Cancelar</button>
    </div>
  </div>
`;

export const BnplPage = () => `
  <section class="grid two">
    <div class="card">
      <p class="tag">Pay in 3 / Pay in 4</p>
      <div class="form grid two">
        <label>Monto
          <input type="number" placeholder="RD$" />
        </label>
        <label>Cuotas
          <select>
            <option>3 cuotas</option>
            <option>4 cuotas</option>
          </select>
        </label>
        <label>Descripción
          <input type="text" placeholder="Compra BNPL" />
        </label>
      </div>
      ${breakdownCard()}
      ${confirmCard()}
    </div>
    ${timeline()}
  </section>
`;
