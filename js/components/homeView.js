/* ==========================================================================
   Home View: Hero, 30-Second Starter Path Selector, Category Filter & Catalog
   ========================================================================== */

import { stateManager, MODE_META } from '../state.js';

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const DIFFICULTY_LABELS = ['启蒙', '入门', '核心', '进阶'];

export function renderHomeView(container, { modules, onOpenModule, onOpenQR, onOpenReport }) {
  const state = stateManager.getState();
  const stats = stateManager.getOverallStats(modules);
  let activeCategory = '全部';

  const categories = ['全部', ...Array.from(new Set(modules.map(m => m.category)))];

  const radius = 29;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - stats.overallPercent / 100);

  container.innerHTML = `
    <section class="home-hero" aria-label="课程简介">
      <div>
        <div class="hero-eyebrow">高一及零基础友好 · 2D/3D 交互机理 + 谷歌配音</div>
        <h1 class="hero-title">看懂电子怎么流动，有机化学反应机理就全通了</h1>
        <p class="hero-subtitle">
          不用死记硬背方程式！哪怕<strong>还没学过初三化学</strong>，也可以从“原子积木入门馆”起步，跟着发光弯箭头、可旋转 3D 分子模型与同步配音讲解，一步步掌握 8 大核心有机反应机理。
        </p>
        <div class="hero-actions">
          <button type="button" class="btn btn-primary" id="hero-start-btn">
            ${stats.overallPercent > 0 ? '继续学习之旅 →' : '🌱 从零基础积木馆开始 →'}
          </button>
          <button type="button" class="btn btn-secondary" id="hero-sn2-btn">
            ✨ 直接体验 SN2 雨伞翻转
          </button>
          <button type="button" class="btn btn-secondary" id="hero-qr-btn">
            📱 获取课堂扫码二维码
          </button>
        </div>
      </div>

      <div class="hero-stats-card">
        <div class="hero-stats-top">
          <div class="progress-ring-wrap" aria-label="总体掌握进度 ${stats.overallPercent}%">
            <svg width="72" height="72" viewBox="0 0 72 72">
              <circle class="progress-ring-bg" cx="36" cy="36" r="${radius}"></circle>
              <circle class="progress-ring-fill" cx="36" cy="36" r="${radius}"
                stroke-dasharray="${circumference.toFixed(2)}"
                stroke-dashoffset="${dashOffset.toFixed(2)}"></circle>
            </svg>
            <div class="progress-ring-label">${stats.overallPercent}%</div>
          </div>
          <div class="hero-stats-meta">
            <h3>${state.studentName ? `${escapeHtml(state.studentName)} 的学习进度` : '我的本地学习进度'}</h3>
            <p>已掌握 <strong>${stats.masteredModules}/${stats.totalModules}</strong> 专题 · 已浏览 <strong>${stats.browsedModules}/${stats.totalModules}</strong> · 测验最佳 <strong>${stats.totalQuizScore}/${stats.totalQuizPossible}</strong></p>
            <p style="margin-top:3px;">当前讲解模式：<strong>${MODE_META[state.mode].icon} ${MODE_META[state.mode].label}</strong></p>
          </div>
        </div>
        <div class="hero-stats-footer">
          <button type="button" class="btn btn-secondary btn-sm" id="hero-report-btn">📄 成绩单与学习者切换</button>
          <button type="button" class="btn btn-ghost btn-sm" id="hero-glossary-btn">📖 零基础词典</button>
        </div>
      </div>
    </section>

    <!-- 30-Second Learning Scaffolding Entry -->
    <section class="starter-selector" aria-label="选择你的学习起点">
      <div class="section-heading">
        <h2>🧭 30 秒选起点：选最适合你的学习支架</h2>
        <span>随时可在页面顶部一键切换，零压力</span>
      </div>
      <div class="starter-grid" id="starter-grid">
        <button type="button" class="starter-card ${state.mode === 'beginner' ? 'is-selected' : ''}" data-path="zero" data-target="blocks">
          <div class="starter-card-head">
            <span>🌱 完全零基础 / 忘了初三化学</span>
            <span class="starter-tag">开启全支架</span>
          </div>
          <p>自动标注每个原子的中文名，先玩 3 分钟“原子积木入门馆”，用生活比喻轻松看懂化学键与电荷。</p>
        </button>

        <button type="button" class="starter-card ${state.mode === 'highschool' ? 'is-selected' : ''}" data-path="highschool" data-target="warmup">
          <div class="starter-card-head">
            <span>📘 有高一化学基础</span>
            <span class="starter-tag">推荐衔接</span>
          </div>
          <p>从“热身课”快速掌握 δ+/δ-、亲核/亲电和弯箭头规则，再顺畅打通 8 大经典反应机理。</p>
        </button>

        <button type="button" class="starter-card ${state.mode === 'pro' ? 'is-selected' : ''}" data-path="direct" data-target="sn2">
          <div class="starter-card-head">
            <span>🎓 已有有机基础 / 备考冲刺</span>
            <span class="starter-tag">专业术语</span>
          </div>
          <p>切换中英双语专业术语模式，直击 SN2/SN1、E2/E1、酸催化酯化与苯环 SEAr 立体构型与能量曲线。</p>
        </button>
      </div>
    </section>

    <!-- Module Catalog -->
    <section aria-label="课程目录">
      <div class="section-heading">
        <h2>🧪 互动机理课程地图（共 ${modules.length} 个专题）</h2>
        <span>点击任意专题进入动画实验室 · 右下角可单独生成该专题二维码</span>
      </div>
      <div class="filter-row" id="category-filter-row">
        ${categories.map(cat => `
          <button type="button" class="filter-chip ${cat === activeCategory ? 'is-active' : ''}" data-category="${escapeHtml(cat)}">${escapeHtml(cat)}</button>
        `).join('')}
      </div>
      <div class="module-grid" id="module-catalog-grid"></div>
    </section>
  `;

  const gridEl = container.querySelector('#module-catalog-grid');

  function renderGrid() {
    const mode = stateManager.getState().mode;
    const filtered = activeCategory === '全部'
      ? modules
      : modules.filter(m => m.category === activeCategory);

    gridEl.innerHTML = filtered.map(mod => {
      const prog = stateManager.getModuleProgress(mod);
      const isFoundation = mod.order <= 0;
      let statusHtml = '';
      if (prog.mastered) {
        statusHtml = `<span class="module-status-pill is-done">✓ 已掌握${prog.quizBest !== null ? ` · ${prog.quizBest}/${prog.quizTotal}` : ''}</span>`;
      } else if (prog.browseCompleted && !prog.quizPassed) {
        statusHtml = `<span class="module-status-pill is-progress">${prog.quizTaken ? `测验未达标 ${prog.quizBest}/${prog.quizTotal}` : '已浏览 · 待测验'}</span>`;
      } else if (prog.visitedSteps.length > 0 || prog.quizTaken) {
        statusHtml = `<span class="module-status-pill is-progress">学习中 ${prog.percent}%</span>`;
      } else {
        statusHtml = `<span class="module-badge">${DIFFICULTY_LABELS[mod.difficulty] || '核心'}</span>`;
      }

      const summaryText = mod.summary?.[mode] || mod.analogy;

      return `
        <article class="module-card ${isFoundation ? 'is-foundation' : ''}" data-module-id="${escapeHtml(mod.id)}">
          <div class="module-card-top">
            <span class="module-badge ${isFoundation ? 'is-starter' : ''}">${escapeHtml(mod.badge)} · ${escapeHtml(mod.category)}</span>
            ${statusHtml}
          </div>
          <h3 class="module-card-title">${escapeHtml(mod.title)}</h3>
          <div class="module-card-en">${escapeHtml(mod.titleEn)}</div>
          <div class="module-equation">${escapeHtml(mod.equation)}</div>
          <p class="module-analogy">${escapeHtml(summaryText)}</p>
          <div class="module-card-progress" aria-hidden="true">
            <span style="width: ${prog.percent}%;"></span>
          </div>
          <div class="module-card-footer">
            <span class="module-card-meta">${mod.steps.length} 步动画 · ${mod.quiz.length} 道测验 · ${escapeHtml(mod.duration || '4 分钟')}</span>
            <div class="module-card-actions">
              <button type="button" class="btn btn-ghost btn-sm" data-qr-id="${escapeHtml(mod.id)}" title="获取本专题独立二维码">QR</button>
              <button type="button" class="btn btn-primary btn-sm" data-open-id="${escapeHtml(mod.id)}">进入学习</button>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  renderGrid();

  // Event bindings
  container.querySelector('#hero-start-btn')?.addEventListener('click', () => {
    const firstIncomplete = modules.find(m => !stateManager.getModuleProgress(m).completed);
    onOpenModule((firstIncomplete || modules[0]).id);
  });

  container.querySelector('#hero-sn2-btn')?.addEventListener('click', () => onOpenModule('sn2'));
  container.querySelector('#hero-qr-btn')?.addEventListener('click', () => onOpenQR(null));
  container.querySelector('#hero-report-btn')?.addEventListener('click', () => onOpenReport());
  container.querySelector('#hero-glossary-btn')?.addEventListener('click', () => {
    document.getElementById('btn-glossary-drawer')?.click();
  });

  container.querySelector('#starter-grid')?.addEventListener('click', e => {
    const card = e.target.closest('[data-path]');
    if (!card) return;
    stateManager.setStarterPath(card.dataset.path);
    onOpenModule(card.dataset.target);
  });

  container.querySelector('#category-filter-row')?.addEventListener('click', e => {
    const btn = e.target.closest('[data-category]');
    if (!btn) return;
    activeCategory = btn.dataset.category;
    container.querySelectorAll('.filter-chip').forEach(c => {
      c.classList.toggle('is-active', c.dataset.category === activeCategory);
    });
    renderGrid();
  });

  gridEl?.addEventListener('click', e => {
    const qrBtn = e.target.closest('[data-qr-id]');
    if (qrBtn) {
      e.stopPropagation();
      onOpenQR(qrBtn.dataset.qrId);
      return;
    }
    const openBtn = e.target.closest('[data-open-id]');
    if (openBtn) {
      onOpenModule(openBtn.dataset.openId);
      return;
    }
    const card = e.target.closest('[data-module-id]');
    if (card) {
      onOpenModule(card.dataset.moduleId);
    }
  });
}
