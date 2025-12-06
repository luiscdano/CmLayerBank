export const appLayout = ({ nav, content, actions = '' }) => `
  <div class="shell app-shell">
    <header class="topbar">
      <div class="brand">
        <p class="eyebrow">CmLayerBank</p>
        <h2>Experiencia CmLayer</h2>
      </div>
      <div class="top-actions">
        ${actions}
      </div>
    </header>
    ${nav || ''}
    <main class="app-body">
      ${content}
    </main>
  </div>
`;
