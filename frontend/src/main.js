import { appLayout } from './components/Layout.js';
import { Nav } from './components/Nav.js';
import { HomePage } from './pages/home.js';
import { DashboardPage } from './pages/dashboard.js';
import { BnplPage } from './pages/bnpl.js';
import { QrPage } from './pages/qr.js';
import { KidsPage } from './pages/kids.js';
import { CardsPage } from './pages/cards.js';
import { palette } from './ui/theme.js';

const app = document.getElementById('app');

const ROUTES = {
  home: HomePage,
  login: () => import('./pages/login.js').then((m) => m.LoginPage()),
  dashboard: DashboardPage,
  bnpl: BnplPage,
  qr: QrPage,
  kids: KidsPage,
  cards: CardsPage
};

const state = {
  view: 'home'
};

const render = () => {
  if (!app) return;
  const nav = Nav({ current: state.view, views: Object.keys(ROUTES) });
  const renderPage = async () => {
    const pageFactory = ROUTES[state.view] || HomePage;
    const pageContent =
      typeof pageFactory === 'function' && pageFactory.constructor.name === 'AsyncFunction'
        ? await pageFactory()
        : typeof pageFactory === 'function'
        ? pageFactory()
        : HomePage();

    app.innerHTML = appLayout({
      nav,
      content: pageContent,
      palette
    });

    document.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.view = btn.dataset.view;
        render();
      });
    });

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Modo visual: la lógica de login se habilitará en fases posteriores.');
      });
    }
  };

  renderPage();
};

render();
