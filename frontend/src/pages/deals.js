export const DealsPage = (state = {}) => {
  const deals = state.deals || [];
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">CmLayer Deals</p>
        ${
          deals.length
            ? deals
                .map(
                  (d) => `
          <div class="goal">
            <div class="goal-head">
              <p>${d.title}</p>
              <p class="goal-amount">${d.tag || 'BNPL'}</p>
            </div>
            <p class="muted">${d.description}</p>
            <p class="muted">Categoría: ${d.category}</p>
            ${
              d.product
                ? `<p class="muted">Producto sugerido: ${d.product.name} · ${d.product.currency} ${Number(
                    d.product.price
                  ).toFixed(2)}</p>`
                : ''
            }
          </div>
        `
                )
                .join('')
            : '<p class="muted">Sin deals disponibles.</p>'
        }
      </div>
      <div class="card">
        <p class="tag">Recomendaciones IA</p>
        <ul class="bullets">
          <li>Combina Deals con Pay in 3/4.</li>
          <li>Activa recordatorios para evitar atrasos.</li>
          <li>Impacto en score: paga a tiempo.</li>
        </ul>
      </div>
    </section>
  `;
};

