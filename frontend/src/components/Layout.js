export const appLayout = ({ nav, content }) => `
  <div class="app-shell">
    <header class="app-top">
      <div>
        <p class="eyebrow">CmLayerBank</p>
        <h2>Experiencia CmLayer</h2>
        <p class="subhead">Visual base · Paso a paso</p>
      </div>
    </header>
    ${nav}
    <main class="app-body">
      ${content}
    </main>
  </div>
`;
