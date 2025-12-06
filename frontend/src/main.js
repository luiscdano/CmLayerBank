import { appLayout } from './components/Layout.js';
import { Nav } from './components/Nav.js';
import { HomePage } from './pages/home.js';
import { DashboardPage } from './pages/dashboard.js';
import { BnplPage } from './pages/bnpl.js';
import { QrPage } from './pages/qr.js';
import { KidsHomePage } from './pages/kids-home.js';
import { KidsMissionsPage } from './pages/kids-missions.js';
import { TutorKidsPage } from './pages/kids-tutor.js';
import { CardsPage } from './pages/cards.js';
import { LandingPage } from './pages/landing.js';
import { palette } from './ui/theme.js';
import { api, authApi, scoreApi, aiRateApi, setToken } from './api/client.js';
import { protectCardApi } from './api/cards.js';
import { insightsApi } from './api/client.js';
import { bnplApi } from './api/bnpl.js';
import { mfaApi } from './api/layershield.js';
import { qrApi } from './api/qr.js';
import { kidsApi } from './api/kids.js';
import { contactApi } from './api/contact.js';

const app = document.getElementById('app');

const ROUTES = {
  landing: LandingPage,
  home: HomePage,
  login: () => import('./pages/login.js').then((m) => m.LoginPage()),
  dashboard: DashboardPage,
  bnpl: BnplPage,
  qr: QrPage,
  kids: KidsHomePage,
  'kids-missions': KidsMissionsPage,
  'kids-tutor': TutorKidsPage,
  cards: CardsPage
};

const state = {
  view: 'landing',
  session: null,
  score: null,
  aiRate: null,
  cards: [],
  insights: null,
  bnplOrders: [],
  merchants: [],
  qrResult: null,
  kids: { guardian: null, accounts: [] }
};

const render = () => {
  if (!app) return;
  const isAuthenticated = Boolean(state.session?.token);
  if (!isAuthenticated && state.view !== 'landing' && state.view !== 'login') {
    state.view = 'landing';
    window.history.replaceState({}, '', '/');
  }
  const isLanding = state.view === 'landing';
  const navViews = Object.keys(ROUTES).filter((v) => !['landing', 'login'].includes(v));
  const nav = isAuthenticated ? Nav({ current: state.view, views: navViews }) : '';
  const actions = isAuthenticated
    ? `<div class="top-actions">
        <span class="pill">${state.session?.user?.email || 'Admin'}</span>
        <button class="btn ghost" id="btn-logout">Cerrar sesión</button>
      </div>`
    : `<div class="top-actions"><button class="btn pill-button" id="btn-top-login">Log In</button></div>`;
  const renderPage = async () => {
    const pageFactory = ROUTES[state.view] || LandingPage;
    const pageContent =
      typeof pageFactory === 'function' && pageFactory.constructor.name === 'AsyncFunction'
        ? await pageFactory(state)
        : typeof pageFactory === 'function'
        ? pageFactory(state)
        : HomePage(state);

    app.innerHTML = appLayout({
      nav,
      content: pageContent,
      palette,
      actions,
      bare: isLanding,
      brand: 'CMLAYERBANK'
    });

    if (isAuthenticated) {
      document.querySelectorAll('[data-view]').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.view = btn.dataset.view;
          render();
        });
      });
    }

    const loginAction = document.getElementById('btn-top-login');
    if (loginAction) {
      loginAction.addEventListener('click', () => {
        state.view = 'login';
        window.history.pushState({}, '', '/login');
        render();
      });
    }

    const logoutAction = document.getElementById('btn-logout');
    if (logoutAction) {
      logoutAction.addEventListener('click', () => {
        localStorage.removeItem('cmlayer_token');
        localStorage.removeItem('cmlayer_user');
        state.session = null;
        setToken(null);
        state.view = 'landing';
        window.history.replaceState({}, '', '/');
        render();
      });
    }

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = new FormData(loginForm);
        const email = form.get('email');
        const password = form.get('password');
        try {
          const result = await authApi.login(email, password);
          const token = result?.tokens?.accessToken;
          const user = result?.user;
          if (token) {
            setToken(token);
            state.session = { token, user };
            localStorage.setItem('cmlayer_token', token);
            localStorage.setItem('cmlayer_user', JSON.stringify(user));
            state.view = 'dashboard';
            window.history.replaceState({}, '', '/');
            await fetchSessionData();
            render();
          } else {
            alert('No se recibió token');
          }
        } catch (error) {
          alert(error.message || 'No se pudo iniciar sesión');
        }
      });
    }

    const createKidForm = document.getElementById('create-kid-form');
    if (createKidForm) {
      createKidForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = new FormData(createKidForm);
        try {
          await kidsApi.createAccount({
            childName: form.get('childName'),
            nickname: form.get('nickname'),
            currency: form.get('currency') || 'DOP'
          });
          await fetchKids();
          render();
        } catch (error) {
          alert(error.message || 'No se pudo crear la cuenta Kids');
        }
      });
    }

    document.querySelectorAll('.kid-rules-form').forEach((formEl) => {
      formEl.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = new FormData(formEl);
        const childId = formEl.dataset.childId;
        try {
          await kidsApi.updateRules(childId, {
            maxAmount: Number(form.get('maxAmount') || 0),
            allowedCategories: form.get('allowedCategories')?.split(',').map((c) => c.trim()).filter(Boolean) || [],
            blockedCategories: form.get('blockedCategories')?.split(',').map((c) => c.trim()).filter(Boolean) || []
          });
          await fetchKids();
          render();
        } catch (error) {
          alert(error.message || 'No se pudo actualizar reglas');
        }
      });
    });

    const movementForm = document.getElementById('kid-movement-form');
    if (movementForm) {
      movementForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = new FormData(movementForm);
        const childId = form.get('childId');
        try {
          await kidsApi.recordMovement(childId, {
            amount: Number(form.get('amount') || 0),
            category: form.get('category') || '',
            description: form.get('description') || ''
          });
          await fetchKids();
          render();
        } catch (error) {
          alert(error.message || 'No se pudo registrar movimiento');
        }
      });
    }

    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = new FormData(contactForm);
        const statusEl = document.getElementById('contact-status');
        if (statusEl) statusEl.textContent = 'Enviando...';
        try {
          await contactApi.send({
            name: form.get('name'),
            email: form.get('email'),
            message: form.get('message'),
            device: navigator?.userAgent || 'web',
            language: navigator?.language || navigator?.userLanguage || 'es'
          });
          if (statusEl) statusEl.textContent = 'Mensaje enviado';
          contactForm.reset();
        } catch (error) {
          if (statusEl) statusEl.textContent = 'No se pudo enviar el mensaje';
        }
      });
    }
  };

  renderPage();
};

const fetchSessionData = async () => {
  if (!state.session?.token) return;
  try {
    const me = await authApi.me();
    state.session.user = me?.user || state.session.user;
    await fetchScore();
    await fetchAiRate();
    await fetchCards();
    await fetchInsights();
    await fetchBnpl();
    await fetchKids();
  } catch (error) {
    // si falla, limpiar sesión
    localStorage.removeItem('cmlayer_token');
    localStorage.removeItem('cmlayer_user');
    state.session = null;
    setToken(null);
    state.view = 'landing';
  }
};

const fetchScore = async () => {
  if (!state.session?.token) return;
  try {
    const data = await scoreApi.get();
    state.score = data;
  } catch (error) {
    state.score = null;
  }
};

const fetchAiRate = async () => {
  if (!state.session?.token) return;
  try {
    const data = await aiRateApi.get();
    state.aiRate = data;
  } catch (error) {
    state.aiRate = null;
  }
};

const fetchCards = async () => {
  if (!state.session?.token) return;
  try {
    const data = await api('/api/cards');
    state.cards = data || [];
  } catch (error) {
    state.cards = [];
  }
};

const fetchInsights = async () => {
  if (!state.session?.token) return;
  try {
    const data = await insightsApi.get();
    state.insights = data;
  } catch (error) {
    state.insights = null;
  }
};

const fetchBnpl = async () => {
  if (!state.session?.token) return;
  try {
    const [orders, merchants] = await Promise.all([
      bnplApi.listOrders(),
      bnplApi.listMerchants()
    ]);
    state.bnplOrders = orders || [];
    state.merchants = merchants || [];
  } catch (error) {
    state.bnplOrders = [];
    state.merchants = [];
  }
};

const fetchKids = async () => {
  if (!state.session?.token) return;
  try {
    const data = await kidsApi.listAccounts();
    state.kids = data || { guardian: null, accounts: [] };
  } catch (error) {
    state.kids = { guardian: null, accounts: [] };
  }
};
const scanQrPayload = async (qrData) => {
  if (!state.session?.token) return;
  try {
    const data = await qrApi.scan(qrData);
    state.qrResult = data;
  } catch (error) {
    state.qrResult = { error: error.message || 'QR inválido' };
    throw error;
  }
};

const createBnplFromQr = async (qrData) => {
  if (!state.session?.token) return;
  const data = await qrApi.createBnpl(qrData);
  await fetchBnpl();
  return data;
};

const hydrate = async () => {
  state.view = window.location.pathname === '/login' ? 'login' : 'landing';
  const token = localStorage.getItem('cmlayer_token');
  const userRaw = localStorage.getItem('cmlayer_user');
  if (token) {
    setToken(token);
    state.session = { token, user: userRaw ? JSON.parse(userRaw) : null };
    await fetchSessionData();
    state.view = 'dashboard';
    window.history.replaceState({}, '', '/');
  }
  render();
};

hydrate();

// Eventos globales para acciones MFA/Device binding y Protect
document.addEventListener('click', async (e) => {
  const action = e.target?.dataset?.action;
  if (!action) return;
  if (action === 'mfa') {
    try {
      await mfaApi.request();
      const code = prompt('Ingresa el código MFA (mock 6 dígitos)');
      if (code) {
        await mfaApi.verify(code);
        alert('MFA verificado');
      }
    } catch (error) {
      alert(error.message || 'Error MFA');
    }
  }
  if (action === 'bind-device') {
    try {
      const name = prompt('Nombre del dispositivo');
      await mfaApi.bindDevice(name || 'device');
      alert('Dispositivo vinculado (mock)');
    } catch (error) {
      alert(error.message || 'Error vinculando dispositivo');
    }
  }

  if (action === 'freeze-card') {
    const cardId = e.target.dataset.cardId;
    if (!cardId) return;
    try {
      await protectCardApi.freeze(cardId);
      await fetchCards();
      alert('Tarjeta congelada');
      render();
    } catch (error) {
      alert(error.message || 'No se pudo congelar la tarjeta');
    }
  }
  if (action === 'unfreeze-card') {
    const cardId = e.target.dataset.cardId;
    if (!cardId) return;
    try {
      await protectCardApi.unfreeze(cardId);
      await fetchCards();
      alert('Tarjeta activada');
      render();
    } catch (error) {
      alert(error.message || 'No se pudo activar la tarjeta');
    }
  }
});

// Eventos BNPL
document.addEventListener('submit', async (e) => {
  if (e.target?.id === 'bnpl-form') {
    e.preventDefault();
    const form = new FormData(e.target);
    const payload = {
      merchantId: form.get('merchantId') || undefined,
      amount: Number(form.get('amount') || 0),
      installments: form.get('installments'),
      description: form.get('description')
    };
    try {
      await bnplApi.createOrder(payload);
      await fetchBnpl();
      alert('BNPL creado');
      render();
    } catch (error) {
      alert(error.message || 'Error creando BNPL');
    }
  }
  if (e.target?.id === 'bnpl-qr-form') {
    e.preventDefault();
    const form = new FormData(e.target);
    const qrDataRaw = form.get('qrData');
    try {
      const qrParsed = JSON.parse(qrDataRaw);
      await scanQrPayload(qrParsed);
      await createBnplFromQr(qrParsed);
      alert('BNPL vía QR creado');
      render();
    } catch (error) {
      alert(error.message || 'Error con QR BNPL');
    }
  }
  if (e.target?.id === 'qr-scan-form') {
    e.preventDefault();
    const form = new FormData(e.target);
    const qrDataRaw = form.get('qrData');
    try {
      const qrParsed = JSON.parse(qrDataRaw);
      await scanQrPayload(qrParsed);
      alert('QR válido');
      render();
    } catch (error) {
      alert(error.message || 'QR inválido');
    }
  }
  if (e.target?.id === 'qr-create-bnpl-form') {
    e.preventDefault();
    const form = new FormData(e.target);
    const qrDataRaw = form.get('qrData');
    try {
      const qrParsed = JSON.parse(qrDataRaw);
      await createBnplFromQr(qrParsed);
      alert('BNPL creado desde QR');
      render();
    } catch (error) {
      alert(error.message || 'Error creando BNPL desde QR');
    }
  }
});
