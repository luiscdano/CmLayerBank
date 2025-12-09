export const NotificationsPage = (state = {}) => {
  const items = state.notifications || [];
  return `
    <section class="card">
      <p class="tag">Notificaciones</p>
      ${
        items.length
          ? `<ul class="bullets">
          ${items
            .map(
              (n) =>
                `<li><strong>${n.template}</strong> · ${n.channel} · ${n.status} · ${new Date(
                  n.createdAt
                ).toLocaleString()}</li>`
            )
            .join('')}
        </ul>`
          : '<p class="muted">Aún no tienes notificaciones.</p>'
      }
    </section>
  `;
};

