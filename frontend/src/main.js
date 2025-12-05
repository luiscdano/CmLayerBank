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
  const Page = ROUTES[state.view] || HomePage;
  const pageContent = Page();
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
};

render();
