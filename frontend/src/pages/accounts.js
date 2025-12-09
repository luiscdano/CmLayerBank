export const AccountsPage = (state = {}) => {
  const accounts = state.accounts || [];
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Cuentas</p>
        ${
          accounts.length
            ? accounts
                .map(
                  (a) => `
          <div class="goal">
            <div class="goal-head">
              <p>${a.name || 'Cuenta'} (${a.currency || 'DOP'})</p>
              <p class="goal-amount sensitive">RD$ ${Number(a.balance || 0).toFixed(2)}</p>
            </div>
            <p class="muted">${a.type || 'checking'}</p>
          </div>
        `
                )
                .join('')
            : '<p class="muted">No tienes cuentas aún.</p>'
        }
      </div>
      <div class="card">
        <p class="tag">Acciones</p>
        <ul class="bullets">
          <li>Consulta saldos y movimientos.</li>
          <li>Próximamente: crear subcuentas, transferencias y ahorros.</li>
        </ul>
      </div>
    </section>
  `;
};
