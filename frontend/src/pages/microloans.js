export const MicroloansPage = (state = {}) => {
  const loans = state.microloans || [];
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Solicitar microcrédito</p>
        <form class="form" id="microloan-form">
          <label>Monto <input type="number" name="amount" min="500" max="20000" required /></label>
          <label>Plazo (meses) <input type="number" name="termMonths" value="6" /></label>
          <button class="btn primary" type="submit">Solicitar</button>
        </form>
      </div>
      <div class="card">
        <p class="tag">Préstamos</p>
        ${
          loans.length
            ? loans
                .map(
                  (l) => `
          <div class="goal">
            <div class="goal-head">
              <p>Loan ${l.id.slice(0, 6)} · ${l.status}</p>
              <p class="goal-amount">RD$ ${Number(l.amount || 0).toFixed(2)}</p>
            </div>
            <p class="muted">Interés ${l.interestRate || 12}% · Plazo ${l.termMonths}m</p>
            <ul class="bullets">
              ${(l.payments || [])
                .map((p) => `<li>${p.status} · ${p.amount} · vence ${p.dueDate}</li>`)
                .join('') || '<li>Sin cuotas</li>'}
            </ul>
          </div>
        `
                )
                .join('')
            : '<p class="muted">No hay préstamos aún.</p>'
        }
      </div>
    </section>
  `;
};
