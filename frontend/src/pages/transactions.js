export const TransactionsPage = (state = {}) => {
  const txs = state.transactions || [];
  return `
    <section class="card">
      <p class="tag">Movimientos</p>
      ${
        txs.length
          ? `<ul class="bullets">
          ${txs
            .map(
              (t) =>
                `<li><strong>${t.type}</strong> · RD$ ${Number(t.amount || 0).toFixed(
                  2
                )} · ${t.description || ''} · ${new Date(t.createdAt).toLocaleString()}</li>`
            )
            .join('')}
        </ul>`
          : '<p class="muted">Sin movimientos.</p>'
      }
    </section>
  `;
};
