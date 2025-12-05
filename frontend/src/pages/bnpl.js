export const BnplPage = () => `
  <section class="card">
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
    <div class="card highlight" style="margin-top:12px;">
      <p class="tag">Desglose</p>
      <p class="muted">Montos, fechas e impacto en score (visual).</p>
    </div>
  </section>
`;
