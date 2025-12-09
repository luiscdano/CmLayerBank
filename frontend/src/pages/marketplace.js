export const MarketplacePage = (state = {}) => {
  const products = state.marketplace || [];
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Marketplace BNPL</p>
        <p class="muted">Selecciona un producto y crea un BNPL desde la vista BNPL.</p>
        ${
          products.length
            ? products
                .map(
                  (p) => `
          <div class="goal">
            <div class="goal-head">
              <p>${p.name}</p>
              <p class="goal-amount">${p.currency} ${Number(p.price).toFixed(2)}</p>
            </div>
            <p class="muted">Merchant: ${p.merchantId || 'N/A'} · Estado: ${p.status}</p>
            <button class="chip primary" data-action="select-product" data-product-id="${p.id}">Usar en BNPL</button>
          </div>
        `
                )
                .join('')
            : '<p class="muted">No hay productos disponibles.</p>'
        }
      </div>
      <div class="card">
        <p class="tag">Tips</p>
        <ul class="bullets">
          <li>Usa Pay in 3/4 en comercios afiliados.</li>
          <li>Transparencia total de cuotas.</li>
          <li>Qr-Pay Later disponible si el comercio lo habilita.</li>
        </ul>
      </div>
    </section>
  `;
};
