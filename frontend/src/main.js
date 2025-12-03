const app = document.getElementById('app');
const API_BASE = window.API_BASE || '';

const state = {
  session: null,
  data: {
    accounts: [],
    dashboard: null,
    goals: [],
    cards: []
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
  const [accounts, dashboard, goals, cards] = await Promise.all([
    api('/api/accounts').catch(() => []),
    api('/api/dashboard-ai').catch(() => null),
    api('/api/goals').catch(() => []),
    api('/api/cards').catch(() => [])
  ]);
  state.data = { accounts, dashboard, goals, cards };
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
      renderDashboard();
    } catch (error) {
      alert(error.message || 'No se pudo iniciar sesión');
      loginBtn.disabled = false;
      loginBtn.textContent = 'Ingresar';
    }
  });
};

const renderDashboard = () => {
  const accounts = state.data.accounts || [];
  const dashboard = state.data.dashboard;
  const goals = state.data.goals || [];
  const cards = state.data.cards || [];

  const insights = dashboard?.insights || ['Activa tu primer dashboard IA para ver recomendaciones.'];
  const recommendations = dashboard?.recommendations || [];
  const balances = accounts.map((acc) => ({
    label: acc.name,
    amount: acc.balance,
    currency: acc.currency || 'DOP'
  }));

  app.innerHTML = `
    <div class="shell">
      <header class="topbar">
        <div>
          <p class="eyebrow">Dashboard IA</p>
          <h2>Hola, ${state.session.user.name || 'Cliente'}</h2>
          <p class="subhead">${state.session.user.email}</p>
        </div>
        <div class="top-actions">
          <button class="btn ghost" id="logout-btn">Salir</button>
          <button class="btn primary" id="refresh-btn">Refrescar IA</button>
        </div>
      </header>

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
      </section>

      <section class="actions">
        <button class="chip primary" id="action-transfer">↗ Transferir</button>
        <button class="chip secondary" id="action-deposit">⬤ Depositar</button>
        <button class="chip ghost" id="action-ghost">👻 Modo Fantasma</button>
      </section>
    </div>
  `;

  document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.removeItem('cmlayer_token');
    localStorage.removeItem('cmlayer_user');
    state.session = null;
    renderLogin();
  });

  document.getElementById('refresh-btn').addEventListener('click', async () => {
    renderStatus('Actualizando datos de IA...');
    try {
      state.data.dashboard = await api('/api/dashboard-ai', { method: 'POST' });
      await loadData();
      renderDashboard();
    } catch (error) {
      alert(error.message || 'No se pudo refrescar IA');
      renderDashboard();
    }
  });

  document.getElementById('action-transfer').addEventListener('click', () => {
    alert('Transferencias disponibles pronto en la web. Usa la API para operar ya.');
  });
  document.getElementById('action-deposit').addEventListener('click', () => {
    alert('Deposita vía API /accounts/{id}/transactions (deposit).');
  });
  document.getElementById('action-ghost').addEventListener('click', () => {
    alert('Modo Fantasma pronto en la web. Configúralo por API /layershield.');
  });
};

const hydrateSession = async () => {
  const token = localStorage.getItem('cmlayer_token');
  const user = localStorage.getItem('cmlayer_user');
  if (token && user) {
    state.session = { token, user: JSON.parse(user) };
    try {
      await loadData();
      renderDashboard();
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
