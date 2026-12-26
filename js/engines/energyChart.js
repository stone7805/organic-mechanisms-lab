/**
 * energyChart.js — Reaction Coordinate Potential Energy Profile Engine
 * Zero-dependency ES module rendering responsive SVG energy diagrams with
 * Fritsch-Carlson monotone cubic Hermite splines, Ea activation barrier callouts,
 * TS‡ & intermediate markers, and smooth animated active-state tracking.
 */

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEW_W = 600;
const VIEW_H = 135;
const PLOT_X0 = 45;
const PLOT_X1 = 575;
const PLOT_Y_BOT = 112;
const PLOT_Y_TOP = 22;
const ANIM_MS = 480;

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v !== undefined && v !== null) el.setAttribute(k, String(v));
  }
  return el;
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function mapX(x) {
  return PLOT_X0 + (clamp(x, 0, 100) / 100) * (PLOT_X1 - PLOT_X0);
}

function mapY(y) {
  return PLOT_Y_BOT - (clamp(y, 0, 100) / 100) * (PLOT_Y_BOT - PLOT_Y_TOP);
}

/**
 * Compute Fritsch-Carlson monotone cubic Hermite tangents for (px, py) screen points.
 * Guarantees exact interpolation through every point, zero overshoot at peaks/valleys,
 * and physically accurate horizontal tangents at TS maxima and intermediate minima.
 */
function buildHermiteSegments(pts) {
  const n = pts.length;
  if (n < 2) return [];

  const dx = new Array(n - 1);
  const dy = new Array(n - 1);
  const secant = new Array(n - 1);

  for (let i = 0; i < n - 1; i++) {
    dx[i] = Math.max(0.001, pts[i + 1].px - pts[i].px);
    dy[i] = pts[i + 1].py - pts[i].py;
    secant[i] = dy[i] / dx[i];
  }

  const m = new Array(n).fill(0);
  m[0] = secant[0] * 0.55;
  m[n - 1] = secant[n - 2] * 0.55;

  for (let i = 1; i < n - 1; i++) {
    if (secant[i - 1] * secant[i] <= 0) {
      // Exact zero slope at local extrema (TS peaks & intermediate valleys)
      m[i] = 0;
    } else {
      const w1 = 2 * dx[i] + dx[i - 1];
      const w2 = dx[i] + 2 * dx[i - 1];
      m[i] = (w1 + w2) / (w1 / secant[i - 1] + w2 / secant[i]);
    }
  }

  // Clamp tangents to preserve monotonicity on steep segments
  for (let i = 0; i < n - 1; i++) {
    if (Math.abs(secant[i]) < 1e-6) {
      m[i] = 0;
      m[i + 1] = 0;
    } else {
      const a = m[i] / secant[i];
      const b = m[i + 1] / secant[i];
      const mag = Math.hypot(a, b);
      if (mag > 3) {
        const tau = 3 / mag;
        m[i] = tau * a * secant[i];
        m[i + 1] = tau * b * secant[i];
      }
    }
  }

  const segments = [];
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const h = p1.px - p0.px;
    segments.push({
      x0: p0.x,
      x1: p1.x,
      px0: p0.px,
      py0: p0.py,
      px1: p1.px,
      py1: p1.py,
      m0: m[i],
      m1: m[i + 1],
      cp1x: p0.px + h / 3,
      cp1y: p0.py + (m[i] * h) / 3,
      cp2x: p1.px - h / 3,
      cp2y: p1.py - (m[i + 1] * h) / 3,
    });
  }
  return segments;
}

function evaluateSplineY(segments, dataX) {
  if (!segments || segments.length === 0) return PLOT_Y_BOT;
  const targetPx = mapX(dataX);
  if (targetPx <= segments[0].px0) return segments[0].py0;
  const last = segments[segments.length - 1];
  if (targetPx >= last.px1) return last.py1;

  for (const seg of segments) {
    if (targetPx >= seg.px0 && targetPx <= seg.px1) {
      const h = Math.max(0.001, seg.px1 - seg.px0);
      const t = clamp((targetPx - seg.px0) / h, 0, 1);
      const t2 = t * t;
      const t3 = t2 * t;
      const h00 = 2 * t3 - 3 * t2 + 1;
      const h10 = t3 - 2 * t2 + t;
      const h01 = -2 * t3 + 3 * t2;
      const h11 = t3 - t2;
      return h00 * seg.py0 + h10 * h * seg.m0 + h01 * seg.py1 + h11 * h * seg.m1;
    }
  }
  return last.py1;
}

function injectEnergyChartStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('energy-chart-styles')) return;
  const style = document.createElement('style');
  style.id = 'energy-chart-styles';
  style.textContent = `
    .ec-svg {
      width: 100%;
      height: auto;
      display: block;
      user-select: none;
      -webkit-user-select: none;
      overflow: visible;
    }
    .ec-active-halo {
      transform-box: fill-box;
      transform-origin: center;
      animation: ec-pulse 1.8s ease-in-out infinite;
    }
    @keyframes ec-pulse {
      0%, 100% { transform: scale(1); opacity: 0.45; }
      50% { transform: scale(1.55); opacity: 0.12; }
    }
  `;
  document.head.appendChild(style);
}

let chartInstanceCounter = 0;

export class EnergyChart {
  constructor(containerEl) {
    if (!containerEl) {
      throw new Error('EnergyChart requires a valid container element.');
    }
    this.container = containerEl;
    this._uid = `ec${++chartInstanceCounter}`;
    this._profileKey = null;
    this._lastProfile = null;
    this._segments = [];
    this._currentX = 0;
    this._targetX = 0;
    this._animRaf = null;
    this._destroyed = false;

    this.svg = null;
    this._activeGroup = null;
    this._activeDropLine = null;

    injectEnergyChartStyles();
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

  _palette() {
    const dark = this._isDark();
    return {
      dark,
      axis: dark ? 'rgba(148, 163, 184, 0.48)' : 'rgba(100, 116, 139, 0.48)',
      grid: dark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(148, 163, 184, 0.18)',
      axisText: this._cssVar('--text-muted', '#64748B', '#94A3B8'),
      textPrimary: this._cssVar('--text-primary', '#0F172A', '#F1F5F9'),
      curveStroke: this._cssVar('--brand-primary', '#0F766E', '#14B8A6'),
      areaTop: dark ? 'rgba(20, 184, 166, 0.28)' : 'rgba(15, 118, 110, 0.16)',
      areaBottom: dark ? 'rgba(20, 184, 166, 0.01)' : 'rgba(15, 118, 110, 0.01)',
      tsColor: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      interColor: this._cssVar('--accent-amber', '#D97706', '#FBBF24'),
      endPointColor: dark ? '#94A3B8' : '#475569',
      refLine: dark ? 'rgba(148, 163, 184, 0.38)' : 'rgba(100, 116, 139, 0.38)',
      eaColor: dark ? '#FDA4AF' : '#BE123C',
      eaPillBg: dark ? 'rgba(19, 28, 49, 0.94)' : 'rgba(255, 255, 255, 0.95)',
      activeCore: this._cssVar('--arrow-color', '#E11D48', '#FB7185'),
      activeHalo: dark ? '#FB7185' : '#F43F5E',
      activeRing: dark ? '#0F172A' : '#FFFFFF',
    };
  }

  _watchTheme() {
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return;
    this._themeObserver = new MutationObserver(() => {
      if (this._destroyed || !this._lastProfile) return;
      this._profileKey = null;
      this.render(this._lastProfile, this._targetX);
    });
    this._themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'class'],
    });
  }

  render(energyProfile, currentEnergyX) {
    if (this._destroyed) return;
    this._lastProfile = energyProfile;

    const rawPts =
      energyProfile && Array.isArray(energyProfile.curvePoints)
        ? energyProfile.curvePoints
        : [];

    if (rawPts.length < 2) {
      this._renderEmpty();
      return;
    }

    const sortedPts = [...rawPts]
      .sort((a, b) => a.x - b.x)
      .map((pt) => ({
        ...pt,
        px: mapX(pt.x),
        py: mapY(pt.y),
      }));

    const minX = sortedPts[0].x;
    const maxX = sortedPts[sortedPts.length - 1].x;
    const nextX =
      typeof currentEnergyX === 'number' && Number.isFinite(currentEnergyX)
        ? clamp(currentEnergyX, minX, maxX)
        : minX;

    const key = JSON.stringify([
      this._isDark() ? 'd' : 'l',
      sortedPts.map((p) => [p.x, p.y, p.label || '', !!p.isTS, !!p.isIntermediate]),
    ]);

    // Same curve profile & theme -> smoothly glide the glowing active state marker along the curve
    if (key === this._profileKey && this.svg && this._activeGroup) {
      this._animateMarkerTo(nextX);
      return;
    }

    // Build fresh SVG chart
    this._cancelAnim();
    this._profileKey = key;
    this._segments = buildHermiteSegments(sortedPts);
    this._currentX = nextX;
    this._targetX = nextX;

    this._buildChartSVG(sortedPts, energyProfile, nextX);
  }

  _renderEmpty() {
    this._cancelAnim();
    this._profileKey = null;
    this._segments = [];
    this.container.innerHTML = '';
    const pal = this._palette();
    const svg = svgEl('svg', {
      class: 'ec-svg',
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
      preserveAspectRatio: 'xMidYMid meet',
    });
    svg.appendChild(
      svgEl('line', {
        x1: PLOT_X0,
        y1: PLOT_Y_BOT + 2,
        x2: PLOT_X1 + 8,
        y2: PLOT_Y_BOT + 2,
        stroke: pal.axis,
        'stroke-width': 1.4,
      })
    );
    const msg = svgEl('text', {
      x: (PLOT_X0 + PLOT_X1) / 2,
      y: 72,
      'text-anchor': 'middle',
      fill: pal.axisText,
      'font-size': 11.5,
      'font-family': '"PingFang SC", system-ui, sans-serif',
    });
    msg.textContent = '暂无反应能垒数据';
    svg.appendChild(msg);
    this.svg = svg;
    this.container.appendChild(svg);
  }

  _buildChartSVG(pts, energyProfile, activeX) {
    const pal = this._palette();
    this.container.innerHTML = '';

    const svg = svgEl('svg', {
      class: 'ec-svg',
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
      preserveAspectRatio: 'xMidYMid meet',
      role: 'img',
      'aria-label': '反应能量变化曲线图',
    });
    this.svg = svg;

    // Defs: vertical area fill gradient + active marker glow + tiny Ea arrowheads
    const defs = svgEl('defs');
    const areaGradId = `${this._uid}-area-grad`;
    const glowId = `${this._uid}-glow`;
    const axisArrowId = `${this._uid}-axis-arr`;
    const eaUpId = `${this._uid}-ea-up`;
    const eaDownId = `${this._uid}-ea-down`;

    const areaGrad = svgEl('linearGradient', {
      id: areaGradId,
      x1: '0%',
      y1: '0%',
      x2: '0%',
      y2: '100%',
    });
    areaGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': pal.areaTop }));
    areaGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': pal.areaBottom }));
    defs.appendChild(areaGrad);

    const glow = svgEl('filter', {
      id: glowId,
      x: '-80%',
      y: '-80%',
      width: '260%',
      height: '260%',
    });
    glow.appendChild(svgEl('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: 2.8, result: 'b' }));
    const m = svgEl('feMerge');
    m.appendChild(svgEl('feMergeNode', { in: 'b' }));
    m.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    glow.appendChild(m);
    defs.appendChild(glow);

    const axisArr = svgEl('marker', {
      id: axisArrowId,
      viewBox: '0 0 8 8',
      refX: 6.5,
      refY: 4,
      markerWidth: 6.5,
      markerHeight: 6.5,
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });
    axisArr.appendChild(svgEl('path', { d: 'M 1 1 L 7 4 L 1 7 L 2.5 4 Z', fill: pal.axis }));
    defs.appendChild(axisArr);

    const eaUp = svgEl('marker', {
      id: eaUpId,
      viewBox: '0 0 8 8',
      refX: 6.5,
      refY: 4,
      markerWidth: 6,
      markerHeight: 6,
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });
    eaUp.appendChild(svgEl('path', { d: 'M 1 1.2 L 7 4 L 1 6.8 Z', fill: pal.eaColor }));
    defs.appendChild(eaUp);

    const eaDown = svgEl('marker', {
      id: eaDownId,
      viewBox: '0 0 8 8',
      refX: 1.5,
      refY: 4,
      markerWidth: 6,
      markerHeight: 6,
      orient: 'auto',
      markerUnits: 'userSpaceOnUse',
    });
    eaDown.appendChild(svgEl('path', { d: 'M 7 1.2 L 1 4 L 7 6.8 Z', fill: pal.eaColor }));
    defs.appendChild(eaDown);

    svg.appendChild(defs);

    // Subtle horizontal reference gridlines
    for (const frac of [0.25, 0.5, 0.75]) {
      const gy = PLOT_Y_BOT - frac * (PLOT_Y_BOT - PLOT_Y_TOP);
      svg.appendChild(
        svgEl('line', {
          x1: PLOT_X0,
          y1: gy.toFixed(1),
          x2: PLOT_X1,
          y2: gy.toFixed(1),
          stroke: pal.grid,
          'stroke-width': 1,
        })
      );
    }

    // Axes
    const axisY = PLOT_Y_BOT + 3;
    svg.appendChild(
      svgEl('line', {
        x1: PLOT_X0,
        y1: axisY,
        x2: PLOT_X0,
        y2: 14,
        stroke: pal.axis,
        'stroke-width': 1.4,
        'marker-end': `url(#${axisArrowId})`,
      })
    );
    svg.appendChild(
      svgEl('line', {
        x1: PLOT_X0,
        y1: axisY,
        x2: PLOT_X1 + 12,
        y2: axisY,
        stroke: pal.axis,
        'stroke-width': 1.4,
        'marker-end': `url(#${axisArrowId})`,
      })
    );

    // Axis titles ("能量 Energy" on Y, "反应进程 Reaction Coordinate →" on X)
    const yLbl = svgEl('text', {
      x: 15,
      y: 67,
      'text-anchor': 'middle',
      transform: 'rotate(-90 15 67)',
      fill: pal.axisText,
      'font-size': 9.8,
      'font-weight': 600,
      'font-family': '"PingFang SC", system-ui, sans-serif',
    });
    yLbl.textContent = '能量 Energy';
    svg.appendChild(yLbl);

    const xLbl = svgEl('text', {
      x: (PLOT_X0 + PLOT_X1) / 2,
      y: 130,
      'text-anchor': 'middle',
      fill: pal.axisText,
      'font-size': 10,
      'font-weight': 600,
      'font-family': '"PingFang SC", system-ui, sans-serif',
    });
    xLbl.textContent = '反应进程 Reaction Coordinate →';
    svg.appendChild(xLbl);

    // Build exact cubic Bézier SVG path from monotone Hermite segments
    const first = pts[0];
    const last = pts[pts.length - 1];
    let dCurve = `M ${first.px.toFixed(2)} ${first.py.toFixed(2)}`;
    for (const seg of this._segments) {
      dCurve += ` C ${seg.cp1x.toFixed(2)} ${seg.cp1y.toFixed(2)}, ${seg.cp2x.toFixed(2)} ${seg.cp2y.toFixed(2)}, ${seg.px1.toFixed(2)} ${seg.py1.toFixed(2)}`;
    }
    const dArea = `${dCurve} L ${last.px.toFixed(2)} ${axisY} L ${first.px.toFixed(2)} ${axisY} Z`;

    // Area gradient fill under curve
    svg.appendChild(svgEl('path', { d: dArea, fill: `url(#${areaGradId})` }));

    // Reactant horizontal dashed baseline & vertical Ea indicator to highest TS peak
    const tsPoints = pts.filter((p) => p.isTS);
    const highestTS =
      tsPoints.length > 0
        ? tsPoints.reduce((best, p) => (p.y > best.y ? p : best), tsPoints[0])
        : pts.reduce((best, p) => (p.y > best.y ? p : best), pts[0]);

    const refEndX = Math.max(highestTS.px + 12, Math.min(PLOT_X1, first.px + 200));
    svg.appendChild(
      svgEl('line', {
        x1: first.px,
        y1: first.py,
        x2: refEndX,
        y2: first.py,
        stroke: pal.refLine,
        'stroke-width': 1.15,
        'stroke-dasharray': '4 3.5',
      })
    );

    if (highestTS && first.py - highestTS.py >= 16) {
      const eaX = highestTS.px;
      const topY = highestTS.py + 5;
      const botY = first.py - 2;
      svg.appendChild(
        svgEl('line', {
          x1: eaX,
          y1: botY,
          x2: eaX,
          y2: topY,
          stroke: pal.eaColor,
          'stroke-width': 1.25,
          'stroke-dasharray': '3 2.5',
          'marker-start': `url(#${eaDownId})`,
          'marker-end': `url(#${eaUpId})`,
        })
      );

      const midY = (topY + botY) / 2;
      const eaPillX = eaX + 16 < PLOT_X1 - 14 ? eaX + 16 : eaX - 16;
      svg.appendChild(
        svgEl('rect', {
          x: eaPillX - 12,
          y: midY - 8,
          width: 24,
          height: 16,
          rx: 6,
          fill: pal.eaPillBg,
          stroke: pal.eaColor,
          'stroke-opacity': 0.38,
          'stroke-width': 0.9,
        })
      );
      const eaTxt = svgEl('text', {
        x: eaPillX,
        y: midY + 3.4,
        'text-anchor': 'middle',
        fill: pal.eaColor,
        'font-size': 9.8,
        'font-weight': 700,
        'font-style': 'italic',
        'font-family': 'Georgia, "Times New Roman", serif',
      });
      eaTxt.textContent = 'Ea';
      svg.appendChild(eaTxt);
    }

    // Main smooth potential energy curve
    svg.appendChild(
      svgEl('path', {
        d: dCurve,
        fill: 'none',
        stroke: pal.curveStroke,
        'stroke-width': 2.6,
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
      })
    );

    // Key point markers & labels (TS peaks, intermediates, reactants, products)
    pts.forEach((pt, idx) => {
      const isFirst = idx === 0;
      const isLast = idx === pts.length - 1;
      const isTS = !!pt.isTS;
      const isInter = !!pt.isIntermediate;

      if (!isFirst && !isLast && !isTS && !isInter && !pt.label) return;

      const dotColor = isTS
        ? pal.tsColor
        : isInter
        ? pal.interColor
        : pal.endPointColor;

      svg.appendChild(
        svgEl('circle', {
          cx: pt.px,
          cy: pt.py,
          r: isTS || isInter ? 3.8 : 3.2,
          fill: dotColor,
          stroke: pal.activeRing,
          'stroke-width': 1.2,
        })
      );

      let labelStr = pt.label || (isFirst ? '反应物' : isLast ? '产物' : isTS ? 'TS‡' : isInter ? '中间体' : '');
      if (isTS && labelStr && !labelStr.includes('‡')) {
        labelStr = `${labelStr}‡`;
      }
      if (!labelStr) return;

      let ly;
      let lx = pt.px;
      let anchor = 'middle';

      if (isTS) {
        ly = Math.max(12, pt.py - 9);
      } else if (isInter) {
        ly = pt.py <= 89 ? pt.py + 15 : pt.py - 10;
      } else if (isFirst) {
        lx = Math.max(PLOT_X0 + 6, pt.px);
        anchor = pt.px <= PLOT_X0 + 28 ? 'start' : 'middle';
        ly = pt.py <= 88 ? pt.py + 15 : pt.py - 9;
      } else if (isLast) {
        lx = Math.min(PLOT_X1 - 4, pt.px);
        anchor = pt.px >= PLOT_X1 - 28 ? 'end' : 'middle';
        ly = pt.py <= 88 ? pt.py + 15 : pt.py - 9;
      } else {
        ly = Math.max(13, pt.py - 9);
      }

      lx = clamp(lx, PLOT_X0 + 4, PLOT_X1 - 4);
      ly = clamp(ly, 11.5, PLOT_Y_BOT - 2);

      const lbl = svgEl('text', {
        x: lx,
        y: ly,
        'text-anchor': anchor,
        fill: isTS ? pal.tsColor : isInter ? pal.interColor : pal.axisText,
        'font-size': isTS ? 10 : 9.4,
        'font-weight': isTS || isInter ? 700 : 600,
        'font-family': '"PingFang SC", "Microsoft YaHei", system-ui, sans-serif',
      });
      lbl.textContent = labelStr;
      svg.appendChild(lbl);
    });

    // Active state marker drop-hairline + glowing pulsing dot
    const activePx = mapX(activeX);
    const activePy = evaluateSplineY(this._segments, activeX);

    const dropLine = svgEl('line', {
      x1: activePx,
      y1: activePy,
      x2: activePx,
      y2: axisY,
      stroke: pal.activeCore,
      'stroke-opacity': 0.35,
      'stroke-width': 1.2,
      'stroke-dasharray': '3 3',
    });
    this._activeDropLine = dropLine;
    svg.appendChild(dropLine);

    const activeGroup = svgEl('g', {
      transform: `translate(${activePx.toFixed(2)}, ${activePy.toFixed(2)})`,
    });
    activeGroup.appendChild(
      svgEl('circle', {
        class: 'ec-active-halo',
        cx: 0,
        cy: 0,
        r: 9,
        fill: pal.activeHalo,
      })
    );
    activeGroup.appendChild(
      svgEl('circle', {
        cx: 0,
        cy: 0,
        r: 5.5,
        fill: pal.activeCore,
        stroke: pal.activeRing,
        'stroke-width': 2,
        filter: `url(#${glowId})`,
      })
    );
    this._activeGroup = activeGroup;
    svg.appendChild(activeGroup);

    this.container.appendChild(svg);
  }

  _animateMarkerTo(nextX) {
    this._cancelAnim();
    const startX = this._currentX;
    this._targetX = nextX;

    if (Math.abs(nextX - startX) < 0.05) {
      this._currentX = nextX;
      this._positionMarker(nextX);
      return;
    }

    const startTime = performance.now();
    const tick = (now) => {
      if (this._destroyed) return;
      const p = clamp((now - startTime) / ANIM_MS, 0, 1);
      const eased = easeOutCubic(p);
      const x = startX + (nextX - startX) * eased;
      this._currentX = x;
      this._positionMarker(x);
      if (p < 1) {
        this._animRaf = requestAnimationFrame(tick);
      } else {
        this._animRaf = null;
      }
    };
    this._animRaf = requestAnimationFrame(tick);
  }

  _positionMarker(dataX) {
    const px = mapX(dataX);
    const py = evaluateSplineY(this._segments, dataX);
    if (this._activeGroup) {
      this._activeGroup.setAttribute('transform', `translate(${px.toFixed(2)}, ${py.toFixed(2)})`);
    }
    if (this._activeDropLine) {
      this._activeDropLine.setAttribute('x1', px.toFixed(2));
      this._activeDropLine.setAttribute('y1', py.toFixed(2));
      this._activeDropLine.setAttribute('x2', px.toFixed(2));
    }
  }

  _cancelAnim() {
    if (this._animRaf) {
      cancelAnimationFrame(this._animRaf);
      this._animRaf = null;
    }
  }

  destroy() {
    this._destroyed = true;
    this._cancelAnim();
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
