/**
 * svgAnimator.js — 2D Organic Chemistry Mechanism Stage Engine
 * Zero-dependency ES module for smooth curved-arrow electron flow,
 * stereochemical bonds, CPK tactile atoms, step-to-step atom tweening,
 * and interactive click-atom checkpoints.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 760;
const VIEW_H = 400;
const TWEEN_MS = 600;
const ARROW_DRAW_MS = 520;
const ELECTRON_CYCLE_MS = 1650;

const ELEMENT_ZH = {
  C: '碳',
  H: '氢',
  O: '氧',
  N: '氮',
  Cl: '氯',
  Br: '溴',
  Fe: '铁',
  R: '烃基',
  F: '氟',
  I: '碘',
  S: '硫',
  P: '磷',
  Na: '钠',
  K: '钾',
  Mg: '镁',
  Al: '铝',
  B: '硼',
  X: '卤素',
};

const CPK_PALETTE = {
  C: { hi: '#64748B', base: '#334155', lo: '#1E293B', stroke: '#0F172A', text: '#F8FAFC' },
  H: { hi: '#FFFFFF', base: '#F1F5F9', lo: '#CBD5E1', stroke: '#64748B', text: '#1E293B' },
  O: { hi: '#F87171', base: '#DC2626', lo: '#991B1B', stroke: '#7F1D1D', text: '#FFFFFF' },
  N: { hi: '#60A5FA', base: '#2563EB', lo: '#1D4ED8', stroke: '#1E3A8A', text: '#FFFFFF' },
  Cl: { hi: '#4ADE80', base: '#16A34A', lo: '#15803D', stroke: '#14532D', text: '#FFFFFF' },
  Br: { hi: '#F59E0B', base: '#B45309', lo: '#78350F', stroke: '#451A03', text: '#FFFFFF' },
  Fe: { hi: '#A78BFA', base: '#7C3AED', lo: '#5B21B6', stroke: '#3B0764', text: '#FFFFFF' },
  R: { hi: '#818CF8', base: '#4F46E5', lo: '#3730A3', stroke: '#312E81', text: '#FFFFFF' },
  F: { hi: '#2DD4BF', base: '#0D9488', lo: '#115E59', stroke: '#134E4A', text: '#FFFFFF' },
  I: { hi: '#C084FC', base: '#9333EA', lo: '#6B21A8', stroke: '#581C87', text: '#FFFFFF' },
  S: { hi: '#FACC15', base: '#CA8A04', lo: '#854D0E', stroke: '#713F12', text: '#1E293B' },
  P: { hi: '#FB923C', base: '#EA580C', lo: '#9A3412', stroke: '#7C2D12', text: '#FFFFFF' },
  default: { hi: '#94A3B8', base: '#475569', lo: '#334155', stroke: '#1E293B', text: '#F8FAFC' },
};

const COMPASS_ANGLES = {
  right: 0,
  e: 0,
  br: Math.PI * 0.25,
  se: Math.PI * 0.25,
  'bottom-right': Math.PI * 0.25,
  bottom: Math.PI * 0.5,
  s: Math.PI * 0.5,
  bl: Math.PI * 0.75,
  sw: Math.PI * 0.75,
  'bottom-left': Math.PI * 0.75,
  left: Math.PI,
  w: Math.PI,
  tl: -Math.PI * 0.75,
  nw: -Math.PI * 0.75,
  'top-left': -Math.PI * 0.75,
  top: -Math.PI * 0.5,
  n: -Math.PI * 0.5,
  tr: -Math.PI * 0.25,
  ne: -Math.PI * 0.25,
  'top-right': -Math.PI * 0.25,
};

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  return el;
}

function getAtomRadius(atom) {
  if (typeof atom.r === 'number' && atom.r > 0) return atom.r;
  const label = String(atom.label || atom.el || '');
  if (atom.el === 'H' && label.length <= 1) return 17;
  if (label.length >= 4) return 24;
  if (label.length === 3) return 22;
  return 20;
}

function getCPK(el) {
  return CPK_PALETTE[el] || CPK_PALETTE.default;
}

function getBondEndpoints(bond) {
  return {
    from: bond.from ?? bond.a ?? bond.source,
    to: bond.to ?? bond.b ?? bond.target,
  };
}

function injectStageStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('mechanism-stage-styles')) return;
  const style = document.createElement('style');
  style.id = 'mechanism-stage-styles';
  style.textContent = `
    .ms-svg {
      width: 100%;
      height: auto;
      display: block;
      user-select: none;
      -webkit-user-select: none;
      touch-action: manipulation;
      overflow: visible;
    }
    .ms-atom-group {
      cursor: pointer;
      outline: none;
    }
    .ms-atom-inner {
      transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1);
      transform-box: fill-box;
      transform-origin: center;
    }
    .ms-atom-group:hover .ms-atom-inner,
    .ms-atom-group:focus-visible .ms-atom-inner {
      transform: scale(1.09);
    }
    .ms-atom-inner.ms-shake {
      animation: ms-wobble 420ms cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
    }
    @keyframes ms-wobble {
      0%, 100% { transform: translateX(0); }
      18% { transform: translateX(-6px) rotate(-4deg); }
      38% { transform: translateX(6px) rotate(4deg); }
      58% { transform: translateX(-4px) rotate(-2deg); }
      78% { transform: translateX(3px) rotate(2deg); }
    }
    .ms-partial-bond {
      animation: ms-dash-march 1.3s linear infinite;
    }
    @keyframes ms-dash-march {
      to { stroke-dashoffset: -24; }
    }
    .ms-radical-pulse {
      transform-box: fill-box;
      transform-origin: center;
      animation: ms-rad-beat 1.5s ease-in-out infinite;
    }
    @keyframes ms-rad-beat {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.26); opacity: 0.85; }
    }
    .ms-checkpoint-ring {
      opacity: 0;
      transition: opacity 180ms ease;
    }
    .ms-checkpoint-active .ms-atom-group .ms-checkpoint-ring {
      opacity: 0.35;
    }
    .ms-checkpoint-active .ms-atom-group:hover .ms-checkpoint-ring {
      opacity: 0.9;
    }
    .ms-hint-pulse {
      transform-box: fill-box;
      transform-origin: center;
      animation: ms-hint-ring 1.35s ease-out infinite;
    }
    @keyframes ms-hint-ring {
      0% { transform: scale(0.88); opacity: 0.95; }
      70% { transform: scale(1.38); opacity: 0.25; }
      100% { transform: scale(1.52); opacity: 0; }
    }
    .ms-beacon-bob {
      animation: ms-bob 1.1s ease-in-out infinite;
    }
    @keyframes ms-bob {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-6px); }
    }
    .ms-ripple-ok {
      transform-box: fill-box;
      transform-origin: center;
      animation: ms-ok-burst 680ms cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }
    @keyframes ms-ok-burst {
      0% { transform: scale(0.7); opacity: 0.95; stroke-width: 4; }
      100% { transform: scale(2.4); opacity: 0; stroke-width: 0.8; }
    }
    .ms-ripple-err {
      transform-box: fill-box;
      transform-origin: center;
      animation: ms-err-burst 420ms ease-out forwards;
    }
    @keyframes ms-err-burst {
      0% { transform: scale(0.85); opacity: 0.9; }
      100% { transform: scale(1.55); opacity: 0; }
    }
  `;
  document.head.appendChild(style);
}

function measurePillWidth(text, fontSize = 11.5) {
  let units = 0;
  for (const ch of String(text)) {
    units += ch.charCodeAt(0) > 255 ? 1.05 : 0.62;
  }
  return Math.max(32, units * fontSize + 18);
}

export class MechanismStage {
  constructor(containerEl, options = {}) {
    if (!containerEl) {
      throw new Error('MechanismStage requires a valid container element.');
    }
    this.container = containerEl;
    this.onAtomClick = typeof options.onAtomClick === 'function' ? options.onAtomClick : null;
    this.onCheckpointResult =
      typeof options.onCheckpointResult === 'function' ? options.onCheckpointResult : null;
    this.onCheckpointHint =
      typeof options.onCheckpointHint === 'function' ? options.onCheckpointHint : null;

    this.moduleData = null;
    this.currentStepIndex = -1;
    this.currentStep = null;
    this.mode = 'highschool';
    this.prevAtomPositions = new Map();
    this.liveAtomPositions = new Map();
    this.atomElements = new Map();
    this.bondElements = [];
    this.arrowAnimEntries = [];
    this.activeCheckpoint = null;
    this.hintLevel = 0;

    this._tweenRaf = null;
    this._electronRaf = null;
    this._electronStartTime = 0;
    this._arrowsShown = false;
    this._lastDark = this._isDark();
    this._destroyed = false;

    injectStageStyles();
    this._buildSVG();
    this._watchTheme();
  }

  _isDark() {
    if (typeof document === 'undefined') return false;
    const root = document.documentElement;
    if (root.dataset.theme === 'dark') return true;
    if (root.dataset.theme === 'light') return false;
    return root.classList.contains('dark');
  }

  _cssVar(name, lightFallback, darkFallback) {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
      if (val) return val;
    }
    return this._isDark() ? darkFallback : lightFallback;
  }

  _themePalette() {
    const dark = this._isDark();
    return {
      dark,
      stageBg: this._cssVar('--bg-stage', '#FFFFFF', '#0F172A'),
      gridDot: dark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(100, 116, 139, 0.13)',
      textPrimary: this._cssVar('--text-primary', '#0F172A', '#F1F5F9'),
      textSecondary: this._cssVar('--text-secondary', '#334155', '#CBD5E1'),
      bondStroke: this._cssVar('--bond-stroke', '#1E293B', '#CBD5E1'),
      bondWedge: this._cssVar('--bond-stroke', '#1E293B', '#E2E8F0'),
      bondHighlight: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      partialBond: this._cssVar('--accent-amber', '#D97706', '#FBBF24'),
      partialForming: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      partialBreaking: this._cssVar('--accent-amber', '#D97706', '#FBBF24'),
      arrowColor: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      fishhookColor: dark ? '#FB923C' : '#EA580C',
      brandPrimary: this._cssVar('--brand-primary', '#0F766E', '#14B8A6'),
      lonePairFill: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      lonePairStroke: dark ? '#0F172A' : '#FFFFFF',
      subPillBg: dark ? 'rgba(30, 41, 59, 0.94)' : 'rgba(255, 255, 255, 0.95)',
      subPillBorder: dark ? 'rgba(148, 163, 184, 0.35)' : 'rgba(100, 116, 139, 0.28)',
      subPillText: dark ? '#E2E8F0' : '#334155',
      arrowLabelBg: dark ? 'rgba(30, 41, 59, 0.92)' : 'rgba(255, 255, 255, 0.95)',
      arrowLabelBorder: dark ? 'rgba(251, 113, 133, 0.45)' : 'rgba(225, 29, 72, 0.32)',
      arrowLabelText: dark ? '#FDA4AF' : '#BE123C',
      fishhookLabelBg: dark ? 'rgba(67, 20, 7, 0.92)' : 'rgba(255, 247, 237, 0.96)',
      fishhookLabelBorder: dark ? 'rgba(251, 146, 60, 0.5)' : 'rgba(234, 88, 12, 0.35)',
      fishhookLabelText: dark ? '#FDBA74' : '#C2410C',
      partialPosBg: dark ? '#4C0519' : '#FFE4E6',
      partialPosBorder: dark ? '#FB7185' : '#FDA4AF',
      partialPosText: dark ? '#FDA4AF' : '#BE123C',
      partialNegBg: dark ? '#172554' : '#DBEAFE',
      partialNegBorder: dark ? '#60A5FA' : '#93C5FD',
      partialNegText: dark ? '#93C5FD' : '#1D4ED8',
      tones: {
        info: dark
          ? { bg: 'rgba(12, 74, 110, 0.9)', border: 'rgba(56, 189, 248, 0.45)', text: '#BAE6FD' }
          : { bg: 'rgba(240, 249, 255, 0.96)', border: 'rgba(2, 132, 199, 0.34)', text: '#0369A1' },
        warn: dark
          ? { bg: 'rgba(120, 53, 15, 0.9)', border: 'rgba(251, 191, 36, 0.5)', text: '#FDE68A' }
          : { bg: 'rgba(255, 251, 235, 0.96)', border: 'rgba(217, 119, 6, 0.42)', text: '#B45309' },
        success: dark
          ? { bg: 'rgba(6, 78, 59, 0.9)', border: 'rgba(52, 211, 153, 0.48)', text: '#A7F3D0' }
          : { bg: 'rgba(236, 253, 245, 0.96)', border: 'rgba(5, 150, 105, 0.38)', text: '#047857' },
        accent: dark
          ? { bg: 'rgba(17, 94, 89, 0.92)', border: 'rgba(45, 212, 191, 0.5)', text: '#CCFBF1' }
          : { bg: 'rgba(240, 253, 250, 0.96)', border: 'rgba(15, 118, 110, 0.36)', text: '#0F766E' },
      },
    };
  }

  _buildSVG() {
    this.container.innerHTML = '';
    const svg = svgEl('svg', {
      class: 'ms-svg',
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
      preserveAspectRatio: 'xMidYMid meet',
      role: 'img',
      'aria-label': '有机化学反应机理动画舞台',
    });
    this.svg = svg;

    const defs = svgEl('defs');
    this.defs = defs;
    svg.appendChild(defs);

    this._populateDefs();

    this.layers = {
      bg: svgEl('g', { class: 'ms-layer-bg' }),
      halos: svgEl('g', { class: 'ms-layer-halos' }),
      bonds: svgEl('g', { class: 'ms-layer-bonds' }),
      ghosts: svgEl('g', { class: 'ms-layer-ghosts' }),
      atoms: svgEl('g', { class: 'ms-layer-atoms' }),
      halolabels: svgEl('g', { class: 'ms-layer-halolabels', 'pointer-events': 'none' }),
      arrows: svgEl('g', { class: 'ms-layer-arrows' }),
      checkpoint: svgEl('g', { class: 'ms-layer-checkpoint' }),
      annotations: svgEl('g', { class: 'ms-layer-annotations' }),
    };

    Object.values(this.layers).forEach((g) => svg.appendChild(g));
    this._renderBackdrop();
    this.container.appendChild(svg);
  }

  _populateDefs() {
    const theme = this._themePalette();
    this.defs.innerHTML = '';

    // Subtle dot pattern for tactile lab-stage canvas
    const pattern = svgEl('pattern', {
      id: 'ms-dot-grid',
      width: 24,
      height: 24,
      patternUnits: 'userSpaceOnUse',
    });
    pattern.appendChild(
      svgEl('circle', {
        cx: 12,
        cy: 12,
        r: 1.05,
        fill: theme.gridDot,
      })
    );
    this.defs.appendChild(pattern);

    // Classic double-barbed electron-pair arrowhead (#arrow-full)
    const arrowFull = svgEl('marker', {
      id: 'arrow-full',
      viewBox: '0 0 12 12',
      refX: 9.8,
      refY: 6,
      markerWidth: 11,
      markerHeight: 11,
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });
    arrowFull.appendChild(
      svgEl('path', {
        d: 'M 1 1.3 L 11 6 L 1 10.7 L 3.4 6 Z',
        fill: theme.arrowColor,
      })
    );
    this.defs.appendChild(arrowFull);

    // Authentic single-barbed fishhook arrowhead for 1e- radical mechanisms (#arrow-fishhook)
    const arrowFishhook = svgEl('marker', {
      id: 'arrow-fishhook',
      viewBox: '0 0 13 13',
      refX: 10.6,
      refY: 6.5,
      markerWidth: 12,
      markerHeight: 12,
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });
    arrowFishhook.appendChild(
      svgEl('path', {
        d: 'M 1.2 1.2 L 12 6.6 L 2.2 6.6 L 4.4 4.2 Z',
        fill: theme.fishhookColor,
      })
    );
    this.defs.appendChild(arrowFishhook);

    // Subtle drop-shadow filter for tactile atom spheres (universal Safari/WeChat compatible)
    const atomShadow = svgEl('filter', {
      id: 'ms-atom-shadow',
      x: '-35%',
      y: '-35%',
      width: '170%',
      height: '170%',
    });
    atomShadow.appendChild(
      svgEl('feGaussianBlur', { in: 'SourceAlpha', stdDeviation: 2.2, result: 'blur' })
    );
    atomShadow.appendChild(
      svgEl('feOffset', { in: 'blur', dx: 0, dy: 2.2, result: 'offsetBlur' })
    );
    const shadowTransfer = svgEl('feComponentTransfer', { in: 'offsetBlur', result: 'softShadow' });
    shadowTransfer.appendChild(
      svgEl('feFuncA', { type: 'linear', slope: theme.dark ? 0.48 : 0.22 })
    );
    atomShadow.appendChild(shadowTransfer);
    const mergeShadow = svgEl('feMerge');
    mergeShadow.appendChild(svgEl('feMergeNode', { in: 'softShadow' }));
    mergeShadow.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    atomShadow.appendChild(mergeShadow);
    this.defs.appendChild(atomShadow);

    // Glow filter for flowing electron dots & radical pulses
    const electronGlow = svgEl('filter', {
      id: 'ms-electron-glow',
      filterUnits: 'userSpaceOnUse',
      x: -1000,
      y: -1000,
      width: 4000,
      height: 4000,
    });
    electronGlow.appendChild(
      svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 2.6, result: 'glow' })
    );
    const mergeGlow = svgEl('feMerge');
    mergeGlow.appendChild(svgEl('feMergeNode', { in: 'glow' }));
    mergeGlow.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    electronGlow.appendChild(mergeGlow);
    this.defs.appendChild(electronGlow);

    // CPK tactile 3D radial gradients for every element
    for (const [elKey, cpk] of Object.entries(CPK_PALETTE)) {
      const grad = svgEl('radialGradient', {
        id: `ms-cpk-${elKey}`,
        cx: '34%',
        cy: '28%',
        r: '72%',
      });
      grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': cpk.hi }));
      grad.appendChild(svgEl('stop', { offset: '52%', 'stop-color': cpk.base }));
      grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': cpk.lo }));
      this.defs.appendChild(grad);
    }
  }

  _renderBackdrop() {
    this.layers.bg.innerHTML = '';
    this.layers.bg.appendChild(
      svgEl('rect', {
        x: 0,
        y: 0,
        width: VIEW_W,
        height: VIEW_H,
        rx: 14,
        fill: 'var(--bg-stage, transparent)',
      })
    );
    this.layers.bg.appendChild(
      svgEl('rect', {
        x: 0,
        y: 0,
        width: VIEW_W,
        height: VIEW_H,
        rx: 14,
        fill: 'url(#ms-dot-grid)',
        'pointer-events': 'none',
      })
    );
  }

  _watchTheme() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    this._themeObserver = new MutationObserver(() => {
      if (this._destroyed) return;
      this._lastDark = this._isDark();
      this._populateDefs();
      if (this.currentStep) {
        this._renderStepImmediate(this.currentStep, false);
        if (this.activeCheckpoint) {
          this.svg.classList.add('ms-checkpoint-active');
          if (this.hintLevel >= 2) this.revealCheckpointHint(this.hintLevel);
        }
      }
    });
    this._themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
  }

  loadModule(moduleData) {
    this._stopAnimations();
    this.moduleData = moduleData || null;
    this.currentStepIndex = -1;
    this.currentStep = null;
    this.prevAtomPositions.clear();
    this.liveAtomPositions.clear();
    this.clearCheckpoint();
    if (this.moduleData && Array.isArray(this.moduleData.steps) && this.moduleData.steps.length > 0) {
      this.renderStep(0, { mode: this.mode, animate: false });
    } else {
      this._clearLayers();
    }
  }

  _clearLayers() {
    ['halos', 'halolabels', 'bonds', 'ghosts', 'atoms', 'arrows', 'checkpoint', 'annotations'].forEach((k) => {
      if (this.layers[k]) this.layers[k].innerHTML = '';
    });
    this.atomElements.clear();
    this.bondElements = [];
    this.arrowAnimEntries = [];
  }

  _normalizeStep(rawStep) {
    const st = rawStep.stage || rawStep;
    return {
      ...rawStep,
      atoms: Array.isArray(rawStep.atoms) ? rawStep.atoms : Array.isArray(st.atoms) ? st.atoms : [],
      bonds: Array.isArray(rawStep.bonds) ? rawStep.bonds : Array.isArray(st.bonds) ? st.bonds : [],
      arrows: Array.isArray(rawStep.arrows) ? rawStep.arrows : Array.isArray(st.arrows) ? st.arrows : [],
      halos: Array.isArray(rawStep.halos) ? rawStep.halos : Array.isArray(st.halos) ? st.halos : [],
      annotations: Array.isArray(rawStep.annotations)
        ? rawStep.annotations
        : Array.isArray(st.annotations)
        ? st.annotations
        : [],
    };
  }

  renderStep(stepIndex, { mode = this.mode, animate = true } = {}) {
    if (!this.moduleData || !Array.isArray(this.moduleData.steps)) return;
    const clampedIdx = clamp(stepIndex, 0, this.moduleData.steps.length - 1);
    const rawStep = this.moduleData.steps[clampedIdx];
    if (!rawStep) return;

    const nowDark = this._isDark();
    if (nowDark !== this._lastDark) {
      this._lastDark = nowDark;
      this._populateDefs();
    }

    const step = this._normalizeStep(rawStep);
    this.mode = mode || this.mode;
    const hadPrevious = this.liveAtomPositions.size > 0 && this.currentStepIndex !== -1;

    // Snapshot previous live atom coordinates before overwriting
    if (hadPrevious) {
      this.prevAtomPositions = new Map();
      for (const [id, entry] of this.liveAtomPositions.entries()) {
        this.prevAtomPositions.set(id, { ...entry });
      }
    }

    this.currentStepIndex = clampedIdx;
    this.currentStep = step;
    this._stopAnimations();

    if (animate && hadPrevious) {
      this._renderStepAnimated(step);
    } else {
      this._renderStepImmediate(step, animate);
    }

    // Re-apply active checkpoint visuals if checkpoint is set for this step
    if (this.activeCheckpoint) {
      this.svg.classList.add('ms-checkpoint-active');
      if (this.hintLevel >= 2) this.revealCheckpointHint(this.hintLevel);
    }
  }

  _renderStepImmediate(step, animateArrows = true) {
    this._clearLayers();
    this.liveAtomPositions.clear();

    const atoms = Array.isArray(step.atoms) ? step.atoms : [];
    for (const atom of atoms) {
      this.liveAtomPositions.set(atom.id, { x: atom.x, y: atom.y, atom });
    }

    this._renderHalos(step);
    this._buildBonds(step);
    this._updateBondGeometries();
    this._buildAtoms(step, 1);
    this._buildArrows(step, animateArrows);
    this._renderAnnotations(step);
    this._startElectronLoop();
  }

  _renderStepAnimated(step) {
    this._clearLayers();
    const newAtoms = Array.isArray(step.atoms) ? step.atoms : [];
    const newIds = new Set(newAtoms.map((a) => a.id));

    // Create departing ghost atoms for smooth fade-out
    const ghosts = [];
    for (const [oldId, oldEntry] of this.prevAtomPositions.entries()) {
      if (!newIds.has(oldId) && oldEntry.atom) {
        const g = this._createAtomGroup(oldEntry.atom, oldEntry.x, oldEntry.y);
        g.setAttribute('pointer-events', 'none');
        this.layers.ghosts.appendChild(g);
        ghosts.push(g);
      }
    }

    // Build start -> target tween entries for every atom in the new step
    const tweenAtoms = [];
    this.liveAtomPositions.clear();
    for (const atom of newAtoms) {
      const prev = this.prevAtomPositions.get(atom.id);
      const startX = prev ? prev.x : atom.x;
      const startY = prev ? prev.y : atom.y;
      const isEntering = !prev;
      this.liveAtomPositions.set(atom.id, { x: startX, y: startY, atom });
      tweenAtoms.push({
        atom,
        startX,
        startY,
        targetX: atom.x,
        targetY: atom.y,
        isEntering,
      });
    }

    this._renderHalos(step);
    this._buildBonds(step);
    this._updateBondGeometries();
    this._buildAtoms(step, 1);
    this._renderAnnotations(step);

    // Entering atoms start transparent
    for (const entry of tweenAtoms) {
      if (entry.isEntering) {
        const el = this.atomElements.get(entry.atom.id);
        if (el) el.setAttribute('opacity', '0');
      }
    }

    this._arrowsShown = false;
    const startTime = performance.now();

    const tick = (now) => {
      if (this._destroyed) return;
      const elapsed = now - startTime;
      const rawP = clamp(elapsed / TWEEN_MS, 0, 1);
      const eased = easeOutCubic(rawP);

      // Update atom positions and fade-in entering atoms
      for (const entry of tweenAtoms) {
        const cx = entry.startX + (entry.targetX - entry.startX) * eased;
        const cy = entry.startY + (entry.targetY - entry.startY) * eased;
        this.liveAtomPositions.set(entry.atom.id, { x: cx, y: cy, atom: entry.atom });

        const g = this.atomElements.get(entry.atom.id);
        if (g) {
          g.setAttribute('transform', `translate(${cx.toFixed(2)}, ${cy.toFixed(2)})`);
          if (entry.isEntering) {
            const fadeP = clamp(elapsed / 420, 0, 1);
            g.setAttribute('opacity', easeOutCubic(fadeP).toFixed(3));
          }
        }
      }

      // Fade out departing atoms
      if (ghosts.length > 0) {
        const ghostOp = clamp(1 - elapsed / 320, 0, 1);
        for (const g of ghosts) {
          g.setAttribute('opacity', ghostOp.toFixed(3));
        }
        if (ghostOp <= 0) {
          this.layers.ghosts.innerHTML = '';
          ghosts.length = 0;
        }
      }

      // Keep all bonds dynamically locked onto moving atoms
      this._updateBondGeometries();

      // Trigger arrow draw-in smoothly once atoms are ~55% settled
      if (!this._arrowsShown && rawP >= 0.55) {
        this._arrowsShown = true;
        this._buildArrows(step, true);
        this._startElectronLoop();
      }

      if (rawP < 1) {
        this._tweenRaf = requestAnimationFrame(tick);
      } else {
        this._tweenRaf = null;
        this.layers.ghosts.innerHTML = '';
        if (!this._arrowsShown) {
          this._arrowsShown = true;
          this._buildArrows(step, true);
          this._startElectronLoop();
        }
      }
    };

    this._tweenRaf = requestAnimationFrame(tick);
  }

  _renderHalos(step) {
    this.layers.halos.innerHTML = '';
    this.layers.halolabels.innerHTML = '';
    const halos = Array.isArray(step.halos) ? step.halos : [];
    const theme = this._themePalette();

    for (const halo of halos) {
      let cx = halo.x ?? halo.cx;
      let cy = halo.y ?? halo.cy;
      if ((cx === undefined || cy === undefined) && halo.atomId) {
        const pos = this.liveAtomPositions.get(halo.atomId);
        if (pos) {
          cx = pos.x;
          cy = pos.y;
        }
      }
      if (cx === undefined || cy === undefined) continue;

      const r = halo.r ?? 44;
      const rx = halo.rx ?? r;
      const ry = halo.ry ?? r;
      const color = halo.color || halo.fill || 'rgba(15, 118, 110, 0.14)';
      const hasAlpha = /^(rgba|hsla)\(/i.test(String(color).trim());
      const fillOpacity =
        halo.opacity !== undefined
          ? halo.opacity
          : hasAlpha
          ? 1
          : theme.dark
          ? 0.22
          : 0.14;
      const strokeOpacity = hasAlpha
        ? theme.dark
          ? 0.72
          : 0.52
        : Math.min(0.55, fillOpacity * 2.4);

      const g = svgEl('g', { class: 'ms-halo' });
      const shape =
        rx === ry
          ? svgEl('circle', {
              cx,
              cy,
              r,
              fill: color,
              'fill-opacity': fillOpacity,
              stroke: halo.stroke || color,
              'stroke-opacity': strokeOpacity,
              'stroke-width': halo.dashed ? 1.8 : 1.3,
              'stroke-dasharray': halo.dashed ? '6 4' : undefined,
            })
          : svgEl('ellipse', {
              cx,
              cy,
              rx,
              ry,
              fill: color,
              'fill-opacity': fillOpacity,
              stroke: halo.stroke || color,
              'stroke-opacity': strokeOpacity,
              'stroke-width': halo.dashed ? 1.8 : 1.3,
              'stroke-dasharray': halo.dashed ? '6 4' : undefined,
            });
      g.appendChild(shape);

      if (halo.label) {
        // Collision-aware label placement: try several spots (below / above /
        // beside the halo) and pick the first one that overlaps no atom.
        const halfW = Math.min(String(halo.label).length * 5.6 + 6, 190);
        const atomsNow = Array.isArray(step.atoms) ? step.atoms : [];
        const hits = (xx, yy) => {
          let n = 0;
          for (const a of atomsNow) {
            const pos = this.liveAtomPositions.get(a.id) || a;
            if (pos.x === undefined || pos.y === undefined) continue;
            if (Math.abs(pos.x - xx) < halfW + 22 && Math.abs(pos.y - (yy - 4)) < 26) n++;
          }
          return n;
        };
        const pref = ry >= 95 ? cy + ry - 12 : cy + ry + 15;
        const raw = [
          [cx, pref], [cx, cy + ry + 15], [cx, cy + ry + 34], [cx, cy - ry - 10],
          [cx, cy - ry + 14], [cx, cy + ry - 12], [cx, cy + ry + 52], [cx, cy - ry - 30],
          [cx - rx - halfW - 6, cy + ry * 0.6], [cx + rx + halfW + 6, cy + ry * 0.6],
          [cx - rx - halfW - 6, cy - ry * 0.6], [cx + rx + halfW + 6, cy - ry * 0.6],
        ].map(([xx, yy]) => [clamp(xx, halfW + 8, VIEW_W - halfW - 8), clamp(yy, 24, VIEW_H - 54)]);
        let [lx, ly] = raw[0];
        let best = Infinity;
        for (const [xx, yy] of raw) {
          const h = hits(xx, yy);
          if (h < best) { best = h; lx = xx; ly = yy; }
          if (h === 0) break;
        }
        const lbl = svgEl('text', {
          x: lx,
          y: ly,
          'text-anchor': 'middle',
          fill: theme.textSecondary,
          'font-size': 11,
          'font-weight': 600,
          'font-family': 'system-ui, -apple-system, \"PingFang SC\", sans-serif',
        });
        lbl.textContent = halo.label;
        // Drawn above atoms with a background-coloured outline so the text stays legible.
        lbl.setAttribute('stroke', theme.stageBg);
        lbl.setAttribute('stroke-width', '4');
        lbl.setAttribute('stroke-linejoin', 'round');
        lbl.setAttribute('paint-order', 'stroke');
        this.layers.halolabels.appendChild(lbl);
      }

      this.layers.halos.appendChild(g);
    }
  }

  _computeAromaticCentroid(step) {
    const bonds = Array.isArray(step.bonds) ? step.bonds : [];
    const aromaticAtomIds = new Set();
    for (const b of bonds) {
      if (b.order === 'aromatic' || b.style === 'aromatic') {
        const { from, to } = getBondEndpoints(b);
        if (from) aromaticAtomIds.add(from);
        if (to) aromaticAtomIds.add(to);
      }
    }
    if (aromaticAtomIds.size < 3) return null;
    let sx = 0;
    let sy = 0;
    let count = 0;
    for (const id of aromaticAtomIds) {
      const pos = this.liveAtomPositions.get(id);
      if (pos) {
        sx += pos.x;
        sy += pos.y;
        count++;
      }
    }
    return count > 0 ? { x: sx / count, y: sy / count } : null;
  }

  _buildBonds(step) {
    this.layers.bonds.innerHTML = '';
    this.bondElements = [];
    const bonds = Array.isArray(step.bonds) ? step.bonds : [];
    const aromaticCentroid = this._computeAromaticCentroid(step);

    for (const bond of bonds) {
      const { from, to } = getBondEndpoints(bond);
      if (!from || !to) continue;
      const g = svgEl('g', {
        class: 'ms-bond-group',
        'data-bond-id': bond.id || `${from}-${to}`,
      });
      this.layers.bonds.appendChild(g);
      this.bondElements.push({ bond, from, to, group: g, aromaticCentroid });
    }
  }

  _updateBondGeometries() {
    const theme = this._themePalette();

    for (const entry of this.bondElements) {
      const { bond, from, to, group, aromaticCentroid } = entry;
      const p1 = this.liveAtomPositions.get(from);
      const p2 = this.liveAtomPositions.get(to);
      group.innerHTML = '';
      if (!p1 || !p2) continue;

      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 4) continue;

      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;

      const r1 = getAtomRadius(p1.atom) + 2;
      const r2 = getAtomRadius(p2.atom) + 2;
      const pad1 = Math.min(r1, dist * 0.42);
      const pad2 = Math.min(r2, dist * 0.42);

      const x1 = p1.x + ux * pad1;
      const y1 = p1.y + uy * pad1;
      const x2 = p2.x - ux * pad2;
      const y2 = p2.y - uy * pad2;

      const order = bond.order ?? 1;
      const style = bond.style || 'solid';
      const baseColor = bond.color || theme.bondStroke;

      if (
        order === 'partial' ||
        style === 'partial' ||
        style === 'dashed' ||
        style === 'forming' ||
        style === 'breaking'
      ) {
        let pColor = bond.color || theme.partialBond;
        if (!bond.color) {
          if (style === 'forming') pColor = theme.partialForming;
          else if (style === 'breaking') pColor = theme.partialBreaking;
        }
        group.appendChild(
          svgEl('line', {
            x1,
            y1,
            x2,
            y2,
            stroke: pColor,
            'stroke-width': 3,
            'stroke-linecap': 'round',
            'stroke-dasharray': '6 6',
            class: 'ms-partial-bond',
          })
        );
      } else if (style === 'wedge') {
        const halfW = 6.2;
        const bx1 = x2 + nx * halfW;
        const by1 = y2 + ny * halfW;
        const bx2 = x2 - nx * halfW;
        const by2 = y2 - ny * halfW;
        const sx1 = x1 + nx * 1.1;
        const sy1 = y1 + ny * 1.1;
        const sx2 = x1 - nx * 1.1;
        const sy2 = y1 - ny * 1.1;
        group.appendChild(
          svgEl('polygon', {
            points: `${sx1.toFixed(1)},${sy1.toFixed(1)} ${bx1.toFixed(1)},${by1.toFixed(1)} ${bx2.toFixed(1)},${by2.toFixed(1)} ${sx2.toFixed(1)},${sy2.toFixed(1)}`,
            fill: bond.color || theme.bondWedge,
            'stroke-linejoin': 'round',
          })
        );
      } else if (style === 'dash' || style === 'hashed') {
        const segLen = Math.hypot(x2 - x1, y2 - y1);
        const steps = clamp(Math.round(segLen / 7.5), 4, 7);
        for (let i = 0; i < steps; i++) {
          const frac = (i + 0.5) / steps;
          const mx = x1 + (x2 - x1) * frac;
          const my = y1 + (y2 - y1) * frac;
          const hw = 1.6 + frac * 5.2;
          group.appendChild(
            svgEl('line', {
              x1: mx + nx * hw,
              y1: my + ny * hw,
              x2: mx - nx * hw,
              y2: my - ny * hw,
              stroke: bond.color || theme.bondWedge,
              'stroke-width': 2.2,
              'stroke-linecap': 'round',
            })
          );
        }
      } else if (order === 'aromatic' || style === 'aromatic') {
        group.appendChild(
          svgEl('line', {
            x1,
            y1,
            x2,
            y2,
            stroke: baseColor,
            'stroke-width': 3.1,
            'stroke-linecap': 'round',
          })
        );
        // Offset inner resonance line toward ring centroid
        let dirSign = 1;
        if (aromaticCentroid) {
          const midX = (x1 + x2) / 2;
          const midY = (y1 + y2) / 2;
          const toCenterDot =
            (aromaticCentroid.x - midX) * nx + (aromaticCentroid.y - midY) * ny;
          dirSign = toCenterDot >= 0 ? 1 : -1;
        }
        const off = 5.5 * dirSign;
        const inset = 5;
        const ix1 = x1 + ux * inset + nx * off;
        const iy1 = y1 + uy * inset + ny * off;
        const ix2 = x2 - ux * inset + nx * off;
        const iy2 = y2 - uy * inset + ny * off;
        group.appendChild(
          svgEl('line', {
            x1: ix1,
            y1: iy1,
            x2: ix2,
            y2: iy2,
            stroke: bond.highlight ? theme.bondHighlight : baseColor,
            'stroke-opacity': bond.highlight ? 0.92 : 0.62,
            'stroke-width': 2.2,
            'stroke-dasharray': '5 4',
            'stroke-linecap': 'round',
          })
        );
      } else if (order === 2) {
        const off = 4.5;
        const piColor =
          typeof bond.highlight === 'string'
            ? bond.highlight
            : bond.highlight
            ? theme.bondHighlight
            : baseColor;

        // Sigma bond line
        group.appendChild(
          svgEl('line', {
            x1: x1 - nx * off,
            y1: y1 - ny * off,
            x2: x2 - nx * off,
            y2: y2 - ny * off,
            stroke: baseColor,
            'stroke-width': 2.9,
            'stroke-linecap': 'round',
          })
        );
        // Pi bond line (highlighted when bond.highlight is truthy)
        group.appendChild(
          svgEl('line', {
            x1: x1 + nx * off,
            y1: y1 + ny * off,
            x2: x2 + nx * off,
            y2: y2 + ny * off,
            stroke: piColor,
            'stroke-width': bond.highlight ? 3.4 : 2.9,
            'stroke-linecap': 'round',
            filter: bond.highlight ? 'url(#ms-electron-glow)' : undefined,
          })
        );
      } else if (order === 3) {
        const offsets = [-6, 0, 6];
        offsets.forEach((off, idx) => {
          const isPi = idx !== 1;
          const color =
            isPi && bond.highlight
              ? typeof bond.highlight === 'string'
                ? bond.highlight
                : theme.bondHighlight
              : baseColor;
          group.appendChild(
            svgEl('line', {
              x1: x1 + nx * off,
              y1: y1 + ny * off,
              x2: x2 + nx * off,
              y2: y2 + ny * off,
              stroke: color,
              'stroke-width': idx === 1 ? 2.8 : 2.4,
              'stroke-linecap': 'round',
            })
          );
        });
      } else {
        // Order 1 solid bond
        group.appendChild(
          svgEl('line', {
            x1,
            y1,
            x2,
            y2,
            stroke: bond.highlight
              ? typeof bond.highlight === 'string'
                ? bond.highlight
                : theme.bondHighlight
              : baseColor,
            'stroke-width': bond.highlight ? 3.8 : 3.2,
            'stroke-linecap': 'round',
          })
        );
      }

      if (bond.label) {
        const lx = (x1 + x2) / 2 + nx * 13;
        const ly = (y1 + y2) / 2 + ny * 13;
        const lbl = svgEl('text', {
          x: lx,
          y: ly + 3.5,
          'text-anchor': 'middle',
          fill: theme.textSecondary,
          'font-size': 10.5,
          'font-weight': 600,
          'font-family': 'system-ui, -apple-system, "PingFang SC", sans-serif',
        });
        lbl.textContent = bond.label;
        group.appendChild(lbl);
      }
    }
  }

  _buildAtoms(step) {
    this.layers.atoms.innerHTML = '';
    this.atomElements.clear();
    const atoms = Array.isArray(step.atoms) ? step.atoms : [];

    for (const atom of atoms) {
      const pos = this.liveAtomPositions.get(atom.id) || { x: atom.x, y: atom.y };
      const g = this._createAtomGroup(atom, pos.x, pos.y);
      this.layers.atoms.appendChild(g);
      this.atomElements.set(atom.id, g);
    }
  }

  _createAtomGroup(atom, x, y) {
    const theme = this._themePalette();
    const elKey = CPK_PALETTE[atom.el] ? atom.el : 'default';
    const cpk = getCPK(atom.el);
    const r = getAtomRadius(atom);
    const labelText = String(atom.label || atom.el || '?');

    const outer = svgEl('g', {
      class: 'ms-atom-group',
      'data-atom-id': atom.id,
      transform: `translate(${x.toFixed(2)}, ${y.toFixed(2)})`,
      role: 'button',
      tabindex: '0',
      'aria-label': `${labelText} (${ELEMENT_ZH[atom.el] || atom.el || '原子'})`,
    });

    if (typeof atom.opacity === 'number') {
      outer.setAttribute('opacity', String(atom.opacity));
    }

    const inner = svgEl('g', { class: 'ms-atom-inner' });
    outer.appendChild(inner);

    // Inviting checkpoint interactive ring (shown when click-atom checkpoint is active)
    inner.appendChild(
      svgEl('circle', {
        class: 'ms-checkpoint-ring',
        cx: 0,
        cy: 0,
        r: r + 7,
        fill: 'none',
        stroke: '#6366F1',
        'stroke-width': 2.2,
        'stroke-dasharray': '5 4',
      })
    );

    // Optional soft highlight aura on highlighted atoms
    if (atom.highlight) {
      inner.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: r + 6,
          fill: typeof atom.highlight === 'string' ? atom.highlight : '#F59E0B',
          'fill-opacity': theme.dark ? 0.25 : 0.18,
          stroke: typeof atom.highlight === 'string' ? atom.highlight : '#F59E0B',
          'stroke-width': 1.5,
          'stroke-opacity': 0.7,
        })
      );
    }

    // Tactile CPK 3D badge circle
    inner.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r,
        fill: `url(#ms-cpk-${elKey})`,
        stroke: atom.el === 'H' ? '#64748B' : cpk.stroke,
        'stroke-width': atom.el === 'H' ? 1.8 : 1.4,
        filter: 'url(#ms-atom-shadow)',
      })
    );

    // Subtle specular crescent for glassy polish
    inner.appendChild(
      svgEl('ellipse', {
        cx: -r * 0.25,
        cy: -r * 0.34,
        rx: r * 0.42,
        ry: r * 0.22,
        fill: '#FFFFFF',
        'fill-opacity': atom.el === 'H' ? 0.55 : 0.22,
        'pointer-events': 'none',
      })
    );

    // Crisp element label
    const fontSize = labelText.length >= 4 ? 10.5 : labelText.length === 3 ? 11.8 : labelText.length === 2 ? 13.5 : 15;
    const textNode = svgEl('text', {
      x: 0,
      y: fontSize * 0.36,
      'text-anchor': 'middle',
      fill: cpk.text,
      'font-size': fontSize,
      'font-weight': 700,
      'font-family': 'ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif',
      'pointer-events': 'none',
    });
    textNode.textContent = labelText;
    inner.appendChild(textNode);

    // Lone pairs rendered around atom perimeter
    if (Array.isArray(atom.lonePairs) && atom.lonePairs.length > 0) {
      this._appendLonePairs(inner, atom.lonePairs, r, theme);
    }

    // Formal charge / radical dot badge at top-right
    if (atom.charge !== undefined && atom.charge !== null && atom.charge !== '' && atom.charge !== 0) {
      this._appendChargeBadge(inner, atom.charge, r);
    }

    // Partial charge pill (δ+ / δ-) offset cleanly at top-left
    if (atom.partial) {
      this._appendPartialPill(inner, atom.partial, r, theme);
    }

    // Beginner-mode Chinese sub-pill right below atom circle
    const zhName = atom.zhLabel || ELEMENT_ZH[atom.el];
    if (zhName) {
      const zhGroup = this._createBeginnerPill(zhName, r, theme);
      zhGroup.style.display = this.mode === 'beginner' ? '' : 'none';
      inner.appendChild(zhGroup);
    }

    // Click & keyboard interaction
    const handleActivate = (ev) => {
      ev.stopPropagation();
      this._handleAtomInteraction(atom, outer, inner);
    };
    outer.addEventListener('click', handleActivate);
    outer.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        handleActivate(ev);
      }
    });

    return outer;
  }

  _appendLonePairs(parent, lonePairs, r, theme) {
    const dist = r + 6.5;
    const spread = 3.4;

    for (const pos of lonePairs) {
      let angle;
      if (typeof pos === 'number') {
        angle = (pos * Math.PI) / 180;
      } else {
        angle = COMPASS_ANGLES[String(pos).toLowerCase()];
      }
      if (angle === undefined) continue;

      const cx = Math.cos(angle) * dist;
      const cy = Math.sin(angle) * dist;
      const tx = -Math.sin(angle) * spread;
      const ty = Math.cos(angle) * spread;

      const lpGroup = svgEl('g', { class: 'ms-lone-pair', 'pointer-events': 'none' });
      for (const sign of [-1, 1]) {
        lpGroup.appendChild(
          svgEl('circle', {
            cx: cx + tx * sign,
            cy: cy + ty * sign,
            r: 2.7,
            fill: theme.lonePairFill,
            stroke: theme.lonePairStroke,
            'stroke-width': 1.1,
            filter: 'url(#ms-electron-glow)',
          })
        );
      }
      parent.appendChild(lpGroup);
    }
  }

  _appendChargeBadge(parent, charge, r) {
    const raw = String(charge).trim();
    const bx = r * 0.78;
    const by = -r * 0.78;

    const isRadical =
      raw === '•' || raw === '.' || raw === '·' || raw.toLowerCase() === 'radical';
    const isPos = raw.includes('+') || charge === 1;
    const isNeg = raw.includes('-') || raw.includes('−') || charge === -1;

    if (isRadical) {
      const g = svgEl('g', {
        transform: `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`,
        'pointer-events': 'none',
      });
      const pulse = svgEl('g', { class: 'ms-radical-pulse' });
      pulse.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 7.5,
          fill: '#FB923C',
          'fill-opacity': 0.32,
        })
      );
      pulse.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: 4.3,
          fill: '#EA580C',
          stroke: '#FFFFFF',
          'stroke-width': 1.3,
          filter: 'url(#ms-electron-glow)',
        })
      );
      g.appendChild(pulse);
      parent.appendChild(g);
      return;
    }

    const bgColor = isPos ? '#DC2626' : isNeg ? '#2563EB' : '#475569';
    const symbol = raw === '1' ? '+' : raw === '-1' || raw === '-' ? '−' : raw;
    const badgeR = symbol.length > 1 ? 9.5 : 8.2;

    const g = svgEl('g', {
      transform: `translate(${bx.toFixed(1)}, ${by.toFixed(1)})`,
      'pointer-events': 'none',
    });
    g.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r: badgeR,
        fill: bgColor,
        stroke: '#FFFFFF',
        'stroke-width': 1.5,
      })
    );
    const txt = svgEl('text', {
      x: 0,
      y: symbol === '−' ? 4.2 : 4.1,
      'text-anchor': 'middle',
      fill: '#FFFFFF',
      'font-size': symbol.length > 1 ? 10 : 12.5,
      'font-weight': 800,
      'font-family': 'system-ui, -apple-system, sans-serif',
    });
    txt.textContent = symbol;
    g.appendChild(txt);
    parent.appendChild(g);
  }

  _appendPartialPill(parent, partial, r, theme) {
    const str = String(partial).trim();
    const isPos = str.includes('+');
    const bg = isPos ? theme.partialPosBg : theme.partialNegBg;
    const border = isPos ? theme.partialPosBorder : theme.partialNegBorder;
    const textCol = isPos ? theme.partialPosText : theme.partialNegText;
    const display = str.replace('-', '−');

    const px = -r * 0.92;
    const py = -r * 0.88;
    const w = Math.max(24, display.length * 8.5 + 8);
    const h = 16;

    const g = svgEl('g', {
      transform: `translate(${px.toFixed(1)}, ${py.toFixed(1)})`,
      'pointer-events': 'none',
    });
    g.appendChild(
      svgEl('rect', {
        x: -w / 2,
        y: -h / 2,
        width: w,
        height: h,
        rx: 8,
        fill: bg,
        stroke: border,
        'stroke-width': 1.1,
      })
    );
    const txt = svgEl('text', {
      x: 0,
      y: 3.6,
      'text-anchor': 'middle',
      fill: textCol,
      'font-size': 10.2,
      'font-weight': 700,
      'font-family': 'system-ui, -apple-system, sans-serif',
    });
    txt.textContent = display;
    g.appendChild(txt);
    parent.appendChild(g);
  }

  _createBeginnerPill(zhName, r, theme) {
    const g = svgEl('g', {
      class: 'ms-beginner-pill',
      transform: `translate(0, ${(r + 10.5).toFixed(1)})`,
      'pointer-events': 'none',
    });
    const w = Math.max(22, zhName.length * 10.5 + 10);
    const h = 15;
    g.appendChild(
      svgEl('rect', {
        x: -w / 2,
        y: -h / 2,
        width: w,
        height: h,
        rx: 7.5,
        fill: theme.subPillBg,
        stroke: theme.subPillBorder,
        'stroke-width': 1,
      })
    );
    const txt = svgEl('text', {
      x: 0,
      y: 3.4,
      'text-anchor': 'middle',
      fill: theme.subPillText,
      'font-size': 9.5,
      'font-weight': 600,
      'font-family': '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
    });
    txt.textContent = zhName;
    g.appendChild(txt);
    return g;
  }

  _resolveEndpoint(ep, step) {
    if (!ep) return null;
    const atoms = Array.isArray(step.atoms) ? step.atoms : [];
    const bonds = Array.isArray(step.bonds) ? step.bonds : [];
    const atomMap = new Map(atoms.map((a) => [a.id, a]));

    // Allow shorthand bare string atomId
    if (typeof ep === 'string') {
      const a = atomMap.get(ep);
      return a ? { x: a.x, y: a.y, atom: a, hasOffset: false } : null;
    }

    let ox = 0;
    let oy = 0;
    let hasOffset = false;
    if (Array.isArray(ep.offset)) {
      ox = Number(ep.offset[0]) || 0;
      oy = Number(ep.offset[1]) || 0;
      hasOffset = ox !== 0 || oy !== 0;
    } else if (typeof ep.offset === 'object' && ep.offset !== null) {
      ox = Number(ep.offset.x) || 0;
      oy = Number(ep.offset.y) || 0;
      hasOffset = ox !== 0 || oy !== 0;
    } else if (typeof ep.dx === 'number' || typeof ep.dy === 'number') {
      ox = Number(ep.dx) || 0;
      oy = Number(ep.dy) || 0;
      hasOffset = ox !== 0 || oy !== 0;
    }

    if (ep.atomId) {
      const a = atomMap.get(ep.atomId);
      if (!a) return null;
      return { x: a.x + ox, y: a.y + oy, atom: a, hasOffset };
    }

    if (ep.bondId) {
      const bond = bonds.find((b) => {
        const { from, to } = getBondEndpoints(b);
        return (
          b.id === ep.bondId ||
          `${from}-${to}` === ep.bondId ||
          `${to}-${from}` === ep.bondId
        );
      });
      if (!bond) return null;
      const { from, to } = getBondEndpoints(bond);
      const a1 = atomMap.get(from);
      const a2 = atomMap.get(to);
      if (!a1 || !a2) return null;
      return {
        x: (a1.x + a2.x) / 2 + ox,
        y: (a1.y + a2.y) / 2 + oy,
        atom: null,
        hasOffset,
      };
    }

    if (typeof ep.x === 'number' && typeof ep.y === 'number') {
      return { x: ep.x + ox, y: ep.y + oy, atom: null, hasOffset: true };
    }
    return null;
  }

  _buildArrows(step, animateDraw = true) {
    this.layers.arrows.innerHTML = '';
    this.arrowAnimEntries = [];
    const arrows = Array.isArray(step.arrows) ? step.arrows : [];
    if (arrows.length === 0) return;

    const theme = this._themePalette();

    arrows.forEach((arrow, idx) => {
      const start = this._resolveEndpoint(arrow.from, step);
      const end = this._resolveEndpoint(arrow.to, step);
      if (!start || !end) return;

      let x1 = start.x;
      let y1 = start.y;
      let x2 = end.x;
      let y2 = end.y;

      const rawDx = x2 - x1;
      const rawDy = y2 - y1;
      const rawLen = Math.hypot(rawDx, rawDy) || 1;
      const nx = -rawDy / rawLen;
      const ny = rawDx / rawLen;
      const bend = arrow.bend !== undefined && arrow.bend !== null ? Number(arrow.bend) : 44;

      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const cx = mx + nx * bend;
      const cy = my + ny * bend;

      // Trim start/end cleanly to atom circumference when no explicit offset was provided
      if (start.atom && !start.hasOffset) {
        const trim = getAtomRadius(start.atom) + 5;
        const tdx = cx - x1;
        const tdy = cy - y1;
        const tlen = Math.hypot(tdx, tdy) || 1;
        x1 += (tdx / tlen) * trim;
        y1 += (tdy / tlen) * trim;
      }
      if (end.atom && !end.hasOffset) {
        const trim = getAtomRadius(end.atom) + 7;
        const tdx = cx - x2;
        const tdy = cy - y2;
        const tlen = Math.hypot(tdx, tdy) || 1;
        x2 += (tdx / tlen) * trim;
        y2 += (tdy / tlen) * trim;
      }

      const isFishhook =
        arrow.type === 'fishhook' || arrow.type === 'half' || arrow.electrons === 1;
      const strokeColor =
        arrow.color || (isFishhook ? theme.fishhookColor : theme.arrowColor);
      const markerUrl = isFishhook ? 'url(#arrow-fishhook)' : 'url(#arrow-full)';
      const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;

      const arrowGroup = svgEl('g', { class: 'ms-arrow-group', 'pointer-events': 'none' });

      // Soft translucent under-glow path for legibility over dark bonds
      const glowPath = svgEl('path', {
        d,
        fill: 'none',
        stroke: strokeColor,
        'stroke-opacity': theme.dark ? 0.24 : 0.14,
        'stroke-width': 6.5,
        'stroke-linecap': 'round',
      });
      arrowGroup.appendChild(glowPath);

      const mainPath = svgEl('path', {
        d,
        fill: 'none',
        stroke: strokeColor,
        'stroke-width': 2.7,
        'stroke-linecap': 'round',
        'marker-end': markerUrl,
      });
      arrowGroup.appendChild(mainPath);

      this.layers.arrows.appendChild(arrowGroup);

      // Measure path length safely (in browsers with SVG layout)
      let totalLen = Math.hypot(x2 - x1, y2 - y1) * 1.15;
      try {
        if (typeof mainPath.getTotalLength === 'function') {
          const measured = mainPath.getTotalLength();
          if (Number.isFinite(measured) && measured > 0) totalLen = measured;
        }
      } catch {
        // Fallback estimated length
      }

      if (animateDraw) {
        mainPath.setAttribute('stroke-dasharray', `${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`);
        mainPath.setAttribute('stroke-dashoffset', totalLen.toFixed(1));
        glowPath.setAttribute('stroke-dasharray', `${totalLen.toFixed(1)} ${totalLen.toFixed(1)}`);
        glowPath.setAttribute('stroke-dashoffset', totalLen.toFixed(1));
      }

      // Create flowing glowing electron particle(s): 2 dots for electron pair, 1 orange dot for fishhook
      const particleCount = isFishhook ? 1 : 2;
      const particles = [];
      for (let p = 0; p < particleCount; p++) {
        const dot = svgEl('circle', {
          cx: x1,
          cy: y1,
          r: isFishhook ? 3.8 : 3.2,
          fill: isFishhook ? '#FDBA74' : '#FDA4AF',
          stroke: strokeColor,
          'stroke-width': 1.4,
          filter: 'url(#ms-electron-glow)',
          opacity: 0,
        });
        arrowGroup.appendChild(dot);
        particles.push(dot);
      }

      // Optional apex pill label
      let labelGroup = null;
      if (arrow.label) {
        const ax = 0.25 * x1 + 0.5 * cx + 0.25 * x2;
        const ay = 0.25 * y1 + 0.5 * cy + 0.25 * y2;
        const sign = bend >= 0 ? 1 : -1;
        const lx = clamp(ax + nx * sign * 19, 44, VIEW_W - 44);
        const ly = clamp(ay + ny * sign * 19, 18, VIEW_H - 18);
        const pw = measurePillWidth(arrow.label, 10.8);
        const ph = 20;

        labelGroup = svgEl('g', {
          transform: `translate(${lx.toFixed(1)}, ${ly.toFixed(1)})`,
          opacity: animateDraw ? 0 : 1,
        });
        labelGroup.appendChild(
          svgEl('rect', {
            x: -pw / 2,
            y: -ph / 2,
            width: pw,
            height: ph,
            rx: 10,
            fill: isFishhook ? theme.fishhookLabelBg : theme.arrowLabelBg,
            stroke: isFishhook ? theme.fishhookLabelBorder : theme.arrowLabelBorder,
            'stroke-width': 1.1,
          })
        );
        const txt = svgEl('text', {
          x: 0,
          y: 3.8,
          'text-anchor': 'middle',
          fill: isFishhook ? theme.fishhookLabelText : theme.arrowLabelText,
          'font-size': 10.8,
          'font-weight': 600,
          'font-family': '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
        });
        txt.textContent = arrow.label;
        labelGroup.appendChild(txt);
        arrowGroup.appendChild(labelGroup);
      }

      this.arrowAnimEntries.push({
        mainPath,
        glowPath,
        labelGroup,
        particles,
        totalLen,
        isFishhook,
        delay: typeof arrow.delay === 'number' ? arrow.delay : idx * 170,
        animateDraw,
        // Analytical Bézier fallback if getPointAtLength is unavailable
        p0: { x: x1, y: y1 },
        p1: { x: cx, y: cy },
        p2: { x: x2, y: y2 },
      });
    });

    this._electronStartTime = performance.now();
  }

  _samplePathPoint(entry, frac) {
    const f = clamp(frac, 0, 1);
    try {
      if (typeof entry.mainPath.getPointAtLength === 'function') {
        const pt = entry.mainPath.getPointAtLength(f * entry.totalLen);
        if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          return { x: pt.x, y: pt.y };
        }
      }
    } catch {
      // Fallback to exact quadratic Bézier formula
    }
    const inv = 1 - f;
    return {
      x: inv * inv * entry.p0.x + 2 * inv * f * entry.p1.x + f * f * entry.p2.x,
      y: inv * inv * entry.p0.y + 2 * inv * f * entry.p1.y + f * f * entry.p2.y,
    };
  }

  _startElectronLoop() {
    if (this._electronRaf) {
      cancelAnimationFrame(this._electronRaf);
      this._electronRaf = null;
    }
    if (this.arrowAnimEntries.length === 0) return;

    const tick = (now) => {
      if (this._destroyed) return;
      const elapsed = now - this._electronStartTime;

      for (const entry of this.arrowAnimEntries) {
        const localT = elapsed - entry.delay;

        // 1. Stroke draw-in animation
        if (entry.animateDraw) {
          if (localT <= 0) {
            entry.mainPath.setAttribute('stroke-dashoffset', entry.totalLen.toFixed(1));
            entry.glowPath.setAttribute('stroke-dashoffset', entry.totalLen.toFixed(1));
            if (entry.labelGroup) entry.labelGroup.setAttribute('opacity', '0');
            entry.particles.forEach((p) => p.setAttribute('opacity', '0'));
            continue;
          }
          const drawP = clamp(localT / ARROW_DRAW_MS, 0, 1);
          const eased = easeOutCubic(drawP);
          const dashOff = entry.totalLen * (1 - eased);
          entry.mainPath.setAttribute('stroke-dashoffset', dashOff.toFixed(1));
          entry.glowPath.setAttribute('stroke-dashoffset', dashOff.toFixed(1));
          if (entry.labelGroup) {
            entry.labelGroup.setAttribute('opacity', clamp((drawP - 0.35) / 0.65, 0, 1).toFixed(2));
          }
          if (drawP < 0.78) {
            entry.particles.forEach((p) => p.setAttribute('opacity', '0'));
            continue;
          }
        }

        // 2. Repeated glowing electron particle flow along the curved path
        const flowTime = Math.max(0, localT - (entry.animateDraw ? ARROW_DRAW_MS * 0.78 : 0));
        const baseCycle = (flowTime % ELECTRON_CYCLE_MS) / ELECTRON_CYCLE_MS;

        if (entry.isFishhook) {
          // Single radical electron traveling cleanly along the fishhook curve
          const frac = clamp(baseCycle * 1.08, 0, 0.94);
          const pt = this._samplePathPoint(entry, frac);
          const fadeIn = clamp(frac / 0.12, 0, 1);
          const fadeOut = clamp((0.94 - frac) / 0.16, 0, 1);
          const dot = entry.particles[0];
          dot.setAttribute('cx', pt.x.toFixed(1));
          dot.setAttribute('cy', pt.y.toFixed(1));
          dot.setAttribute('opacity', (Math.min(fadeIn, fadeOut) * 0.98).toFixed(2));
        } else {
          // Electron pair (2e-) traveling in tight tandem along the curved arrow
          const fracLead = clamp(baseCycle * 1.08, 0, 0.95);
          const pairSpacing = Math.min(0.085, 11 / Math.max(entry.totalLen, 40));
          const fracs = [fracLead, Math.max(0, fracLead - pairSpacing)];
          entry.particles.forEach((dot, idx) => {
            const f = fracs[idx];
            const pt = this._samplePathPoint(entry, f);
            const fadeIn = clamp(f / 0.12, 0, 1);
            const fadeOut = clamp((0.95 - f) / 0.16, 0, 1);
            dot.setAttribute('cx', pt.x.toFixed(1));
            dot.setAttribute('cy', pt.y.toFixed(1));
            dot.setAttribute('opacity', (Math.min(fadeIn, fadeOut) * 0.95).toFixed(2));
          });
        }
      }

      this._electronRaf = requestAnimationFrame(tick);
    };

    this._electronRaf = requestAnimationFrame(tick);
  }

  _renderAnnotations(step) {
    this.layers.annotations.innerHTML = '';
    const annotations = Array.isArray(step.annotations) ? step.annotations : [];
    const theme = this._themePalette();

    for (const ann of annotations) {
      if (!ann || !ann.text) continue;
      const toneStyle = theme.tones[ann.tone] || theme.tones.info;
      const lines = String(ann.text).split('\n');
      const fontSize = 11.5;
      const lineH = 16;
      const maxLineW = Math.max(...lines.map((l) => measurePillWidth(l, fontSize)));
      const pw = Math.min(maxLineW + 6, VIEW_W - 28);
      const ph = lines.length * lineH + 10;

      const x = clamp(ann.x ?? VIEW_W / 2, pw / 2 + 10, VIEW_W - pw / 2 - 10);
      const y = clamp(ann.y ?? 34, ph / 2 + 8, VIEW_H - ph / 2 - 8);

      const g = svgEl('g', {
        class: 'ms-annotation',
        transform: `translate(${x.toFixed(1)}, ${y.toFixed(1)})`,
        'pointer-events': 'none',
      });
      g.appendChild(
        svgEl('rect', {
          x: -pw / 2,
          y: -ph / 2,
          width: pw,
          height: ph,
          rx: ph / 2 > 14 ? 12 : ph / 2,
          fill: toneStyle.bg,
          stroke: toneStyle.border,
          'stroke-width': 1.2,
          filter: 'url(#ms-atom-shadow)',
        })
      );

      lines.forEach((line, i) => {
        const ly = -((lines.length - 1) * lineH) / 2 + i * lineH + 4;
        const txt = svgEl('text', {
          x: 0,
          y: ly,
          'text-anchor': 'middle',
          fill: toneStyle.text,
          'font-size': fontSize,
          'font-weight': 600,
          'font-family': '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
        });
        txt.textContent = line;
        g.appendChild(txt);
      });

      this.layers.annotations.appendChild(g);
    }
  }

  _handleAtomInteraction(atom, outerEl, innerEl) {
    if (this.activeCheckpoint && this.activeCheckpoint.type === 'click-atom') {
      const targets = Array.isArray(this.activeCheckpoint.targetAtomIds)
        ? this.activeCheckpoint.targetAtomIds
        : this.activeCheckpoint.targetAtomId
        ? [this.activeCheckpoint.targetAtomId]
        : [];
      const pos = this.liveAtomPositions.get(atom.id) || { x: atom.x, y: atom.y };

      if (targets.includes(atom.id)) {
        this._spawnRipple(pos.x, pos.y, true);
        this.clearCheckpoint();
        if (this.onCheckpointResult) {
          this.onCheckpointResult({ correct: true, atom });
        }
      } else {
        innerEl.classList.remove('ms-shake');
        // Force reflow so rapid repeated wrong clicks re-trigger wobble
        void innerEl.getBoundingClientRect();
        innerEl.classList.add('ms-shake');
        setTimeout(() => innerEl.classList.remove('ms-shake'), 460);
        this._spawnRipple(pos.x, pos.y, false);
        if (this.onCheckpointResult) {
          this.onCheckpointResult({ correct: false, atom });
        }
      }
      return;
    }

    if (this.onAtomClick) {
      const rect = outerEl.getBoundingClientRect();
      this.onAtomClick(atom, rect);
    }
  }

  _spawnRipple(x, y, isSuccess) {
    const ring = svgEl('circle', {
      cx: x,
      cy: y,
      r: 22,
      fill: 'none',
      stroke: isSuccess ? '#10B981' : '#EF4444',
      'stroke-width': 3.5,
      class: isSuccess ? 'ms-ripple-ok' : 'ms-ripple-err',
      'pointer-events': 'none',
    });
    this.layers.checkpoint.appendChild(ring);
    if (isSuccess) {
      const ring2 = svgEl('circle', {
        cx: x,
        cy: y,
        r: 14,
        fill: '#10B981',
        'fill-opacity': 0.22,
        stroke: '#34D399',
        'stroke-width': 2.5,
        class: 'ms-ripple-ok',
        'pointer-events': 'none',
      });
      this.layers.checkpoint.appendChild(ring2);
      setTimeout(() => {
        ring.remove();
        ring2.remove();
      }, 740);
    } else {
      setTimeout(() => ring.remove(), 460);
    }
  }

  setMode(mode) {
    this.mode = mode || 'highschool';
    const show = this.mode === 'beginner';
    const pills = this.layers.atoms.querySelectorAll('.ms-beginner-pill');
    pills.forEach((pill) => {
      pill.style.display = show ? '' : 'none';
    });
  }

  replayArrows() {
    if (!this.currentStep) return;
    this._buildArrows(this.currentStep, true);
    this._startElectronLoop();
  }

  activateCheckpoint(checkpoint) {
    this.clearCheckpoint();
    if (!checkpoint) return;
    this.activeCheckpoint = checkpoint;
    this.hintLevel = 0;
    if (checkpoint.type === 'click-atom') {
      this.svg.classList.add('ms-checkpoint-active');
    }
  }

  clearCheckpoint() {
    this.activeCheckpoint = null;
    this.hintLevel = 0;
    this.svg.classList.remove('ms-checkpoint-active');
    if (this.layers && this.layers.checkpoint) {
      // Remove persistent hint elements while allowing transient success ripples to finish
      const hints = this.layers.checkpoint.querySelectorAll('.ms-hint-el');
      hints.forEach((el) => el.remove());
    }
  }

  revealCheckpointHint(hintLevel) {
    if (!this.activeCheckpoint || this.activeCheckpoint.type !== 'click-atom') return;
    this.hintLevel = Number(hintLevel) || 0;

    // Clear previous hint overlays
    const oldHints = this.layers.checkpoint.querySelectorAll('.ms-hint-el');
    oldHints.forEach((el) => el.remove());

    if (this.hintLevel < 2) return;

    const targets = Array.isArray(this.activeCheckpoint.targetAtomIds)
      ? this.activeCheckpoint.targetAtomIds
      : this.activeCheckpoint.targetAtomId
      ? [this.activeCheckpoint.targetAtomId]
      : [];

    for (const targetId of targets) {
      const pos = this.liveAtomPositions.get(targetId);
      if (!pos) continue;
      const r = getAtomRadius(pos.atom);

      // Level 2+: bright pulsing highlight halo around target atom
      const haloGroup = svgEl('g', {
        class: 'ms-hint-el',
        transform: `translate(${pos.x.toFixed(1)}, ${pos.y.toFixed(1)})`,
        'pointer-events': 'none',
      });
      haloGroup.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: r + 10,
          fill: '#F59E0B',
          'fill-opacity': 0.16,
          stroke: '#F59E0B',
          'stroke-width': 2.6,
          class: 'ms-hint-pulse',
        })
      );
      haloGroup.appendChild(
        svgEl('circle', {
          cx: 0,
          cy: 0,
          r: r + 7,
          fill: 'none',
          stroke: '#10B981',
          'stroke-width': 2.4,
          'stroke-dasharray': '5 3',
        })
      );
      this.layers.checkpoint.appendChild(haloGroup);

      // Level 3+: add dashed guiding beacon pointing directly at the target atom
      if (this.hintLevel >= 3) {
        const placeAbove = pos.y > 105;
        const dirY = placeAbove ? -1 : 1;
        const startY = pos.y + dirY * (r + 54);
        const endY = pos.y + dirY * (r + 14);

        const beacon = svgEl('g', { class: 'ms-hint-el', 'pointer-events': 'none' });
        beacon.appendChild(
          svgEl('line', {
            x1: pos.x,
            y1: startY,
            x2: pos.x,
            y2: endY,
            stroke: '#10B981',
            'stroke-width': 2.6,
            'stroke-dasharray': '5 4',
            'stroke-linecap': 'round',
          })
        );

        const bob = svgEl('g', { class: 'ms-beacon-bob' });
        // Pointer chevron
        const tipY = endY + dirY * -3;
        const chevPts = placeAbove
          ? `${pos.x - 6},${endY - 5} ${pos.x},${tipY + 4} ${pos.x + 6},${endY - 5}`
          : `${pos.x - 6},${endY + 5} ${pos.x},${tipY - 4} ${pos.x + 6},${endY + 5}`;
        bob.appendChild(
          svgEl('polyline', {
            points: chevPts,
            fill: 'none',
            stroke: '#10B981',
            'stroke-width': 2.8,
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          })
        );

        // Beacon callout pill
        const pillY = startY + dirY * 12;
        bob.appendChild(
          svgEl('rect', {
            x: pos.x - 32,
            y: pillY - 11,
            width: 64,
            height: 22,
            rx: 11,
            fill: '#10B981',
            stroke: '#FFFFFF',
            'stroke-width': 1.5,
          })
        );
        const txt = svgEl('text', {
          x: pos.x,
          y: pillY + 4,
          'text-anchor': 'middle',
          fill: '#FFFFFF',
          'font-size': 11,
          'font-weight': 700,
          'font-family': '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
        });
        txt.textContent = '点击这里';
        bob.appendChild(txt);
        beacon.appendChild(bob);
        this.layers.checkpoint.appendChild(beacon);
      }
    }
  }

  _stopAnimations() {
    if (this._tweenRaf) {
      cancelAnimationFrame(this._tweenRaf);
      this._tweenRaf = null;
    }
    if (this._electronRaf) {
      cancelAnimationFrame(this._electronRaf);
      this._electronRaf = null;
    }
  }

  destroy() {
    this._destroyed = true;
    this._stopAnimations();
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
