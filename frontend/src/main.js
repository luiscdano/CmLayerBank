const app = document.getElementById('app');
const API_BASE = window.API_BASE || '';

const VIEWS = ['home', 'dashboard', 'bnpl', 'transferencias', 'ahorros', 'cajas', 'configuracion', 'modo-fantasma'];

const state = {
  session: null,
  view: 'home',
  data: {
    accounts: [],
    dashboard: null,
    goals: [],
    cards: [],
    layershield: null,
    analysis: null,
    bnplOrders: [],
    merchants: []
  }
};

const formatCurrency = (value, currency = 'DOP') =>
  new Intl.NumberFormat('es-DO', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(value || 0);

const api = async (path, options = {}) => {
  const headers = options.headers || {};
  if (state.session?.token) {
    headers.Authorization = `Bearer ${state.session.token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...headers
    }
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) {
    const error = new Error(data?.message || 'Error en la API');
    error.status = res.status;
    throw error;
  }
  return data;
};

const loginOrRegister = async (email, password) => {
  try {
    return await api('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  } catch (error) {
    if (error.status === 401 || error.status === 404) {
      await api('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name: email.split('@')[0] || 'Usuario', email, password })
      });
      return api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
    }
    throw error;
  }
};

const loadData = async () => {
  const [accounts, dashboard, goals, cards, layershield, analysis, bnplOrders, merchants] = await Promise.all([
    api('/api/accounts').catch(() => []),
    api('/api/dashboard-ai').catch(() => null),
    api('/api/goals').catch(() => []),
    api('/api/cards').catch(() => []),
    api('/api/layershield').catch(() => null),
    api('/api/analysis/snapshot').catch(() => null),
    api('/api/bnpl/orders').catch(() => []),
    api('/api/bnpl/merchants').catch(() => [])
  ]);
  state.data = { accounts, dashboard, goals, cards, layershield, analysis, bnplOrders, merchants };
};

const renderStatus = (message) => {
  app.innerHTML = `
    <div class="shell center">
      <p class="status">${message}</p>
    </div>
  `;
};

const renderLogin = () => {
  app.innerHTML = `
    <div class="shell">
      <header class="hero">
        <div>
          <p class="eyebrow">CmLayerBank</p>
          <h1>Tu dinero, con inteligencia.</h1>
          <p class="subhead">Entra para ver tu dashboard con IA, metas y control absoluto.</p>
        </div>
        <div class="badge">Dominicana · Seguro · IA</div>
      </header>
      <div class="panel grid">
        <form class="card form" id="login-form">
          <p class="tag">Login seguro</p>
          <h2>Bienvenido</h2>
          <label>Email
            <input type="email" name="email" placeholder="tu@email.com" required />
          </label>
          <label>Contraseña
            <input type="password" name="password" placeholder="********" required />
          </label>
          <button type="submit" class="btn primary" id="login-btn">Ingresar</button>
          <p class="hint">Si no existes, se crea tu cuenta automáticamente.</p>
        </form>
        <div class="card highlight">
          <p class="tag">Dashboard IA</p>
          <h3>Proyecciones en segundos</h3>
          <ul class="bullets">
            <li>Interés dinámico 3% - 7% según tu comportamiento.</li>
            <li>Ahorro automático con redondeo y depósitos programados.</li>
            <li>Modo Fantasma para ocultar saldos cuando lo necesites.</li>
          </ul>
        </div>
      </div>
    </div>
  `;

  const form = document.getElementById('login-form');
  const loginBtn = document.getElementById('login-btn');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const email = formData.get('email');
    const password = formData.get('password');

    if (!email || !password) {
      alert('Completa tus credenciales');
      return;
    }

    loginBtn.disabled = true;
    loginBtn.textContent = 'Conectando...';

    try {
      const result = await loginOrRegister(email, password);
      state.session = { token: result.tokens.accessToken, user: result.user };
      localStorage.setItem('cmlayer_token', state.session.token);
      localStorage.setItem('cmlayer_user', JSON.stringify(state.session.user));
      await loadData();
      renderShell();
    } catch (error) {
      alert(error.message || 'No se pudo iniciar sesión');
      loginBtn.disabled = false;
      loginBtn.textContent = 'Ingresar';
    }
  });
};

const renderNav = () => {
  return `
    <nav class="tabs">
      ${VIEWS.map(
        (view) => `
          <button class="tab ${state.view === view ? 'active' : ''}" data-view="${view}">
            ${view.replace('-', ' ')}
          </button>
        `
      ).join('')}
      <div class="tab-spacer"></div>
      <button class="tab ghost" id="logout-btn">Salir</button>
    </nav>
  `;
};

const renderHome = () => {
  const accounts = state.data.accounts || [];
  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Resumen</p>
        <h3>Bienvenido, ${state.session.user.name || 'Cliente'}</h3>
        <p class="subhead">${state.session.user.email}</p>
        <ul class="bullets">
          <li>Interés dinámico activo</li>
          <li>Transferencias internas en segundos</li>
          <li>Seguridad LayerShield™</li>
        </ul>
      </div>
      <div class="card">
        <p class="tag">Cuentas</p>
        ${accounts
          .map(
            (acc) => `
              <div class="metric">
                <p class="label">${acc.name}</p>
                <p class="value">${formatCurrency(acc.balance, acc.currency || 'DOP')}</p>
                <p class="pill">${acc.type}</p>
              </div>
            `
          )
          .join('') || '<p class="muted">Sin cuentas aún.</p>'}
      </div>
    </section>
  `;
};

const renderDashboardView = () => {
  const accounts = state.data.accounts || [];
  const dashboard = state.data.dashboard;
  const goals = state.data.goals || [];
  const cards = state.data.cards || [];
  const analysis = state.data.analysis;

  const insights = dashboard?.insights || ['Activa tu primer dashboard IA para ver recomendaciones.'];
  const recommendations = dashboard?.recommendations || [];
  const balances = accounts.map((acc) => ({
    label: acc.name,
    amount: acc.balance,
    currency: acc.currency || 'DOP'
  }));

  return `
    <section class="grid balances">
      ${balances
        .map(
          (item) => `
        <div class="card metric">
          <p class="label">${item.label}</p>
          <p class="value">${formatCurrency(item.amount, item.currency)}</p>
          <p class="pill">Tasa dinámica activa</p>
        </div>
      `
        )
        .join('')}
      <div class="card metric accent">
        <p class="label">Tarjetas</p>
        <p class="value">${cards.length} activa(s)</p>
        <p class="pill">CmLayer VISA</p>
      </div>
    </section>

    <section class="grid two">
      <div class="card">
        <div class="section-header">
          <p class="tag">AI Insights</p>
          <span class="dot"></span>
        </div>
        <ul class="insights">
          ${insights.map((insight) => `<li>${insight}</li>`).join('')}
          ${recommendations
            .map((rec) => `<li class="recommendation">Recomendación: ${rec}</li>`)
            .join('')}
        </ul>
      </div>
      <div class="card">
        <div class="section-header">
          <p class="tag">Metas</p>
        </div>
        <div class="goals">
          ${
            goals.length === 0
              ? '<p class="muted">Aún no tienes metas. Crea una desde el app móvil o API.</p>'
              : goals
                  .map(
                    (goal) => `
              <div class="goal">
                <div class="goal-head">
                  <p>${goal.name}</p>
                  <p class="goal-amount">${formatCurrency(goal.currentAmount)}</p>
                </div>
                <div class="progress">
                  <div class="bar" style="width:${Math.min(
                    100,
                    Math.round((goal.currentAmount / goal.targetAmount) * 100)
                  )}%;"></div>
                </div>
                <p class="goal-progress">${formatCurrency(goal.targetAmount)} meta</p>
              </div>
            `
                  )
                  .join('')
          }
        </div>
      </div>
      <div class="card">
        <div class="section-header">
          <p class="tag">Análisis (30 días)</p>
        </div>
        ${
          analysis
            ? `
          <div class="metrics row">
            <div>
              <p class="label">Ingresos</p>
              <p class="value">${formatCurrency(analysis.summary.income)}</p>
            </div>
            <div>
              <p class="label">Gastos</p>
              <p class="value">${formatCurrency(analysis.summary.expenses)}</p>
            </div>
            <div>
              <p class="label">Neto</p>
              <p class="value ${analysis.summary.net >= 0 ? 'positive' : 'negative'}">
                ${formatCurrency(analysis.summary.net)}
              </p>
            </div>
          </div>
          <div class="grid two">
            <div>
              <p class="tag">Alertas</p>
              <ul class="bullets">
                ${analysis.alerts.map((a) => `<li>${a}</li>`).join('')}
              </ul>
            </div>
            <div>
              <p class="tag">Top categorías</p>
              <ul class="bullets">
                ${analysis.categories
                  .slice(0, 3)
                  .map((c) => `<li>${c.name}: ${formatCurrency(c.total)}</li>`)
                  .join('') || '<li>Sin datos</li>'}
              </ul>
            </div>
          </div>
        `
            : '<p class="muted">Activa transacciones para ver tu análisis.</p>'
        }
      </div>
    </section>

    <section class="actions">
      <button class="chip primary" id="action-transfer">↗ Transferir</button>
      <button class="chip secondary" id="action-deposit">⬤ Depositar</button>
      <button class="chip ghost" id="action-ghost">👻 Modo Fantasma</button>
    </section>
  `;
};

const renderBnpl = () => {
  const merchants = state.data.merchants || [];
  const orders = state.data.bnplOrders || [];
  const merchantOptions = merchants
    .map((m) => `<option value="${m.id}">${m.name} · ${m.category}</option>`)
    .join('');

  return `
    <section class="grid two">
      <div class="card">
        <p class="tag">Marketplace BNPL</p>
        <div class="grid two">
          ${merchants
            .map(
              (m) => `
            <div class="card">
              <p class="label">${m.name}</p>
              <p class="subhead">${m.category}</p>
              <p class="muted">QR listo para Pay in 3/4</p>
            </div>
          `
            )
            .join('') || '<p class="muted">Sin comercios cargados.</p>'}
        </div>
      </div>
      <div class="card">
        <p class="tag">Crear BNPL (Pay in 3/4)</p>
        <form class="form" id="bnpl-form">
          <label>Comercio
            <select name="merchantId">${merchantOptions}</select>
          </label>
          <label>Monto (DOP)
            <input type="number" step="0.01" name="amount" required />
          </label>
          <label>Cuotas
            <select name="installments">
              <option value="3">Pay in 3</option>
              <option value="4">Pay in 4</option>
            </select>
          </label>
          <label>Descripción
            <input type="text" name="description" placeholder="Compra BNPL" />
          </label>
          <button class="btn primary" type="submit">Crear BNPL</button>
        </form>
        <hr style="border-color: rgba(255,255,255,0.05); margin: 12px 0;" />
        <p class="tag">QR-Pay Later</p>
        <form class="form" id="bnpl-qr-form">
          <label>Payload QR (JSON)
            <input type="text" name="qrData" placeholder='{"merchantId":"...","amount":1200}' />
          </label>
          <button class="btn secondary" type="submit">Pagar con QR</button>
        </form>
      </div>
    </section>

    <section class="card">
      <p class="tag">Órdenes BNPL</p>
      ${
        orders.length
          ? orders
              .map(
                (o) => `
          <div class="goal">
            <div class="goal-head">
              <p>${o.metadata?.merchantName || 'Comercio'}</p>
              <p class="goal-amount">${formatCurrency(o.amount)}</p>
            </div>
            <p class="muted">${o.installments} cuotas · ${o.status}</p>
            <ul class="bullets">
              ${(o.installments || [])
                .map(
                  (i) =>
                    `<li>Cuota ${i.number} · vence ${i.dueDate} · ${formatCurrency(i.amount)} (${
                      i.status
                    })</li>`
                )
                .join('')}
            </ul>
            <div class="progress">
              <div class="bar" style="width:${Math.min(
                100,
                Math.round(
                  ((o.installments?.filter((i) => i.status === 'paid').length || 0) /
                    (o.installments?.length || 1)) *
                    100
                )
              )}%"></div>
            </div>
            <p class="goal-progress">Cuotas pendientes: ${
              (o.installments || []).filter((i) => i.status !== 'paid').length
            }</p>
          </div>
        `
              )
              .join('')
          : '<p class="muted">Aún no tienes órdenes BNPL.</p>'
      }
    </section>
  `;
};

const renderTransferencias = () => {
  const accounts = state.data.accounts || [];
  const options = accounts.map((acc) => `<option value="${acc.id}">${acc.name} (${formatCurrency(acc.balance)})</option>`).join('');
  return `
    <section class="card">
      <p class="tag">Transferencias internas</p>
      <form id="transfer-form" class="form grid">
        <label>Cuenta origen
          <select name="fromAccountId" required>${options}</select>
        </label>
        <label>Cuenta destino
          <select name="toAccountId" required>${options}</select>
        </label>
        <label>Monto
          <input type="number" step="0.01" name="amount" required />
        </label>
        <label>Descripción
          <input type="text" name="description" placeholder="Motivo" />
        </label>
        <button class="btn primary" type="submit">Transferir</button>
      </form>
    </section>
  `;
};

const renderAhorros = () => {
  const goals = state.data.goals || [];
  return `
    <section class="card">
      <p class="tag">Metas de ahorro</p>
      ${
        goals.length
          ? goals
              .map(
                (g) => `
              <div class="goal">
                <div class="goal-head">
                  <p>${g.name}</p>
                  <p class="goal-amount">${formatCurrency(g.currentAmount)}</p>
                </div>
                <div class="progress">
                  <div class="bar" style="width:${Math.min(
                    100,
                    Math.round((g.currentAmount / g.targetAmount) * 100)
                  )}%;"></div>
                </div>
                <p class="goal-progress">${formatCurrency(g.targetAmount)} meta</p>
              </div>
            `
              )
              .join('')
          : '<p class="muted">Sin metas aún.</p>'
      }
    </section>
  `;
};

const renderCajas = () => `
  <section class="card">
    <p class="tag">Cajas virtuales</p>
    <p class="muted">Próximamente UI web. Puedes operar vía API /api/virtual-boxes.</p>
  </section>
`;

const renderConfiguracion = () => {
  const ls = state.data.layershield?.settings;
  const profile = state.data.layershield?.securityProfile;
  const accounts = state.data.accounts || [];
  const accountOptions = accounts
    .map((acc) => `<option value="${acc.id}">${acc.name} (${acc.currency || 'DOP'})</option>`)
    .join('');
  return `
    <section class="card">
      <p class="tag">Seguridad LayerShield™</p>
      ${
        ls
          ? `<p>Ghost mode: <strong>${ls.ghostMode ? 'Activo' : 'Inactivo'}</strong></p>`
          : '<p class="muted">No se pudo cargar LayerShield.</p>'
      }
      <form class="form" id="layershield-form">
        <label class="inline">
          <input type="checkbox" name="mfaEnabled" ${profile?.mfaEnabled ? 'checked' : ''} />
          MFA activo
        </label>
        <label class="inline">
          <input type="checkbox" name="deviceBinding" ${profile?.deviceBinding ? 'checked' : ''} />
          Vincular dispositivo
        </label>
        <label>Límite por transacción (DOP)
          <input type="number" name="perTransaction" value="${profile?.spendLimits?.perTransaction || 0}" min="0" />
        </label>
        <label>Límite diario (DOP)
          <input type="number" name="daily" value="${profile?.spendLimits?.daily || 0}" min="0" />
        </label>
        <button class="btn primary" type="submit">Guardar LayerShield</button>
      </form>
      <p class="muted">Trusted devices: ${profile?.trustedDevices?.length || 0}</p>
    </section>

    <section class="card">
      <p class="tag">Tarjeta virtual Protect</p>
      <form class="form" id="issue-protect-form">
        <label>Cuenta asociada
          <select name="accountId" required>
            ${accountOptions}
          </select>
        </label>
        <button class="btn secondary" type="submit">Emitir tarjeta Protect</button>
      </form>
    </section>
  `;
};

const renderModoFantasma = () => `
  <section class="card">
    <p class="tag">Modo Fantasma</p>
    <p class="muted">Pronto podrás activarlo desde la web. Mientras, usa POST /api/layershield/ghost-mode.</p>
  </section>
`;

const renderViewContent = () => {
  switch (state.view) {
    case 'home':
      return renderHome();
    case 'dashboard':
      return renderDashboardView();
    case 'bnpl':
      return renderBnpl();
    case 'transferencias':
      return renderTransferencias();
    case 'ahorros':
      return renderAhorros();
    case 'cajas':
      return renderCajas();
    case 'configuracion':
      return renderConfiguracion();
    case 'modo-fantasma':
      return renderModoFantasma();
    default:
      return renderHome();
  }
};

const renderShell = () => {
  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div>
          <p class="eyebrow">CmLayerBank</p>
          <h2>${state.view === 'home' ? 'Bienvenido' : state.view}</h2>
          <p class="subhead">${state.session.user.email}</p>
        </div>
        <div class="top-actions">
          <button class="btn primary" id="refresh-btn">Refrescar datos</button>
        </div>
      </header>
      ${renderNav()}
      ${renderViewContent()}
    </div>
  `;

  document.querySelectorAll('.tab[data-view]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.view;
      renderShell();
    });
  });

  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('cmlayer_token');
    localStorage.removeItem('cmlayer_user');
    state.session = null;
    renderLogin();
  });

  document.getElementById('refresh-btn').addEventListener('click', async () => {
    renderStatus('Actualizando datos...');
    try {
      await loadData();
      renderShell();
    } catch (error) {
      alert(error.message || 'No se pudo refrescar datos');
      renderShell();
    }
  });

  const layerShieldForm = document.getElementById('layershield-form');
  if (layerShieldForm) {
    layerShieldForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(layerShieldForm);
      const payload = {
        securityProfile: {
          mfaEnabled: Boolean(form.get('mfaEnabled')),
          deviceBinding: Boolean(form.get('deviceBinding')),
          spendLimits: {
            perTransaction: Number(form.get('perTransaction') || 0),
            daily: Number(form.get('daily') || 0)
          }
        }
      };
      try {
        await api('/api/layershield', { method: 'POST', body: JSON.stringify(payload) });
        await loadData();
        alert('LayerShield actualizado');
        renderShell();
      } catch (error) {
        alert(error.message || 'No se pudo actualizar LayerShield');
      }
    });
  }

  const issueProtectForm = document.getElementById('issue-protect-form');
  if (issueProtectForm) {
    issueProtectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(issueProtectForm);
      const accountId = form.get('accountId');
      try {
        await api('/api/cards', {
          method: 'POST',
          body: JSON.stringify({ accountId, type: 'virtual_protect' })
        });
        await loadData();
        alert('Tarjeta Protect emitida');
        renderShell();
      } catch (error) {
        alert(error.message || 'No se pudo emitir la tarjeta');
      }
    });
  }

  const bnplForm = document.getElementById('bnpl-form');
  if (bnplForm) {
    bnplForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(bnplForm);
      const payload = {
        merchantId: form.get('merchantId') || undefined,
        amount: Number(form.get('amount') || 0),
        installments: form.get('installments'),
        description: form.get('description')
      };
      try {
        await api('/api/bnpl/orders', { method: 'POST', body: JSON.stringify(payload) });
        await loadData();
        alert('BNPL creado');
        renderShell();
      } catch (error) {
        alert(error.message || 'No se pudo crear el BNPL');
      }
    });
  }

  const bnplQrForm = document.getElementById('bnpl-qr-form');
  if (bnplQrForm) {
    bnplQrForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const form = new FormData(bnplQrForm);
      const qrData = form.get('qrData');
      try {
        await api('/api/bnpl/orders', { method: 'POST', body: JSON.stringify({ qrData }) });
        await loadData();
        alert('BNPL vía QR creado');
        renderShell();
      } catch (error) {
        alert(error.message || 'No se pudo procesar el QR');
      }
    });
  }

  const transferForm = document.getElementById('transfer-form');
  if (transferForm) {
    transferForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(transferForm);
      const payload = {
        fromAccountId: formData.get('fromAccountId'),
        toAccountId: formData.get('toAccountId'),
        amount: Number(formData.get('amount')),
        description: formData.get('description')
      };
      try {
        await api('/api/transactions/transfer', {
          method: 'POST',
          body: JSON.stringify(payload)
        });
        alert('Transferencia realizada');
        await loadData();
        renderShell();
      } catch (error) {
        alert(error.message || 'Error en transferencia');
      }
    });
  }
};

const hydrateSession = async () => {
  const token = localStorage.getItem('cmlayer_token');
  const user = localStorage.getItem('cmlayer_user');
  if (token && user) {
    state.session = { token, user: JSON.parse(user) };
    try {
      await loadData();
      renderShell();
      return;
    } catch {
      localStorage.removeItem('cmlayer_token');
      localStorage.removeItem('cmlayer_user');
      state.session = null;
    }
  }
  renderLogin();
};

if (app) {
  renderStatus('Conectando con CmLayerBank...');
  hydrateSession();
}
