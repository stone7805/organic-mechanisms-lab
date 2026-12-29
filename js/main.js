/* ==========================================================================
   Application Entry & Hash Router
   ========================================================================== */

import { ALL_MODULES, getModuleById, getAdjacentModules } from './data/index.js';
import { stateManager } from './state.js';
import { openGlossaryDrawerModal } from './glossary.js';
import { AudioEngine } from './engines/audioEngine.js';
import { renderHomeView } from './components/homeView.js';
import { renderModuleView } from './components/moduleView.js';
import { openQRStudioModal } from './components/qrStudio.js';
import { openReportCardModal } from './components/reportCard.js';

const audioEngine = new AudioEngine();
let activeCleanup = null;
let currentModuleId = null;

function syncModeButtons() {
  const mode = stateManager.getState().mode;
  document.querySelectorAll('#global-mode-switcher .mode-btn').forEach(btn => {
    const active = btn.dataset.mode === mode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function parseHashRoute() {
  const raw = window.location.hash || '#/';
  const match = raw.match(/^#\/module\/([a-z0-9_-]+)/i);
  if (match) {
    return { view: 'module', moduleId: match[1].toLowerCase() };
  }
  return { view: 'home', moduleId: null };
}

function navigateTo(hash) {
  if (window.location.hash === hash) {
    renderRoute();
  } else {
    window.location.hash = hash;
  }
}

function renderRoute() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
  // Close any open popovers on navigation
  const popRoot = document.getElementById('popover-root');
  if (popRoot) popRoot.innerHTML = '';

  const mainEl = document.getElementById('main-content');
  const route = parseHashRoute();

  if (route.view === 'module') {
    const mod = getModuleById(route.moduleId);
    if (mod) {
      currentModuleId = mod.id;
      document.title = `${mod.title} · 有机化学反应机理互动实验室`;
      activeCleanup = renderModuleView(mainEl, {
        moduleData: mod,
        adjacent: getAdjacentModules(mod.id),
        audioEngine,
        onBackHome: () => navigateTo('#/'),
        onOpenModule: id => navigateTo(`#/module/${id}`),
        onOpenQR: id => openQRStudioModal({ modules: ALL_MODULES, currentModuleId: id }),
        onOpenReport: () => openReportCardModal({ modules: ALL_MODULES, stateManager })
      });
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
  }

  currentModuleId = null;
  document.title = '有机化学反应机理互动实验室 · Organic Mechanisms Lab';
  renderHomeView(mainEl, {
    modules: ALL_MODULES,
    onOpenModule: id => navigateTo(`#/module/${id}`),
    onOpenQR: id => openQRStudioModal({ modules: ALL_MODULES, currentModuleId: id }),
    onOpenReport: () => openReportCardModal({ modules: ALL_MODULES, stateManager })
  });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function initHeaderControls() {
  syncModeButtons();

  document.getElementById('global-mode-switcher')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    stateManager.setMode(btn.dataset.mode);
  });

  document.getElementById('btn-theme-toggle')?.addEventListener('click', () => {
    stateManager.toggleTheme();
  });

  document.getElementById('btn-glossary-drawer')?.addEventListener('click', () => {
    audioEngine.unlock();
    openGlossaryDrawerModal(audioEngine);
  });

  document.getElementById('btn-qr-studio')?.addEventListener('click', () => {
    openQRStudioModal({ modules: ALL_MODULES, currentModuleId });
  });

  document.getElementById('btn-report-card')?.addEventListener('click', () => {
    openReportCardModal({ modules: ALL_MODULES, stateManager });
  });

  stateManager.subscribe((st, changeType) => {
    if (changeType === 'mode') {
      syncModeButtons();
      if (!currentModuleId) {
        renderRoute(); // Re-render home cards with new mode summaries
      }
    } else if (changeType === 'profile') {
      // Keep home progress cards in sync when switching learners inside modal
      if (!currentModuleId) {
        renderRoute();
      }
    }
  });

  // Global ESC closes modals/popovers
  window.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      const pop = document.getElementById('popover-root');
      if (pop && pop.innerHTML) {
        pop.innerHTML = '';
        return;
      }
      const mod = document.getElementById('modal-root');
      if (mod && mod.innerHTML) {
        mod.innerHTML = '';
      }
    }
  });
}

function bootstrap() {
  initHeaderControls();
  window.addEventListener('hashchange', renderRoute);
  // Render text, 2D/3D stage, and navigation immediately without blocking on audio manifest (F14)
  renderRoute();
  // Manifest loads asynchronously in the background with timeout protection
  audioEngine.ready().catch(() => {});
}

bootstrap();
