/**
 * QR Studio Modal & HD Teaching Card PNG Generator (900x1200).
 * Zero external dependencies — powered by ../lib/qrcode.js.
 */

import { drawQRToCanvas } from '../lib/qrcode.js';
import { showToast } from '../state.js';

export const CANONICAL_BASE_URL = 'https://stone7805.github.io/organic-mechanisms-lab/';

function isLocalEnvironment() {
  if (typeof window === 'undefined' || !window.location) return true;
  const { protocol, hostname } = window.location;
  if (protocol === 'file:') return true;
  if (
    !hostname ||
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    hostname === '0.0.0.0' ||
    hostname === '::1' ||
    hostname.endsWith('.local')
  ) {
    return true;
  }
  return false;
}

function getCurrentBaseUrl() {
  if (typeof window === 'undefined' || !window.location) return CANONICAL_BASE_URL;
  const { protocol, origin, pathname } = window.location;
  if (!/^https?:$/i.test(protocol)) return CANONICAL_BASE_URL;
  let cleanPath = pathname || '/';
  if (cleanPath.endsWith('/index.html')) {
    cleanPath = cleanPath.slice(0, -'index.html'.length);
  }
  if (!cleanPath.endsWith('/')) {
    cleanPath += '/';
  }
  return `${origin}${cleanPath}`;
}

/**
 * Builds a clean shareable URL for the homepage or a specific reaction module.
 * Defaults to CANONICAL_BASE_URL on localhost/file:// so teachers always get
 * valid public QR codes, or uses the hosted origin when toggled.
 *
 * @param {string|null} [moduleId=null]
 * @param {boolean} [useCanonical=true]
 * @returns {string}
 */
export function getShareUrl(moduleId = null, useCanonical = true) {
  const base = useCanonical || isLocalEnvironment() ? CANONICAL_BASE_URL : getCurrentBaseUrl();
  if (moduleId) {
    return `${base}#/module/${encodeURIComponent(moduleId)}`;
  }
  return base;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 3) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  const lines = [];
  let current = '';

  for (const ch of clean) {
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
      if (lines.length === maxLines) {
        // Append ellipsis to last line
        let last = lines[maxLines - 1];
        while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
          last = last.slice(0, -1);
        }
        lines[maxLines - 1] = `${last}…`;
        return lines;
      }
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

function drawHexagonWatermark(ctx, cx, cy, radius, strokeStyle) {
  ctx.save();
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = (Math.PI / 3) * i - Math.PI / 6;
    const px = cx + radius * Math.cos(angle);
    const py = cy + radius * Math.sin(angle);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.setLineDash([7, 6]);
  ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function buildHomeItem(moduleCount) {
  return {
    id: null,
    badge: '总入口',
    category: '完整课程地图',
    title: '有机化学反应机理互动实验室',
    titleEn: 'Organic Mechanisms Interactive Lab',
    equation: `零基础原子积木馆 + ${Math.max(1, moduleCount - 2)} 大核心有机反应机理`,
    analogy: '无需死记硬背方程式：跟着发光弯箭头、2D/3D 动画与谷歌语音讲解，从零基础轻松看懂电子如何流动。',
  };
}

/**
 * Generates and triggers download of a 900x1200 HD Teaching Card PNG.
 */
function downloadTeachingCardPNG(item, shareUrl) {
  const W = 900;
  const H = 1200;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif';
  const FONT_MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

  // Outer soft academic paper background
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 0, W, H);

  // Main elevated rounded white card
  const pad = 28;
  const cardX = pad;
  const cardY = pad;
  const cardW = W - pad * 2;
  const cardH = H - pad * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.10)';
  ctx.shadowBlur = 28;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Clip interior to rounded card
  ctx.save();
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.clip();

  // Top Teal -> Indigo academic header banner
  const headerH = 162;
  const grad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + headerH);
  grad.addColorStop(0, '#0F766E');
  grad.addColorStop(0.58, '#0284C7');
  grad.addColorStop(1, '#3730A3');
  ctx.fillStyle = grad;
  ctx.fillRect(cardX, cardY, cardW, headerH);

  // Subtle decorative benzene hexagon watermarks
  drawHexagonWatermark(ctx, cardX + cardW - 92, cardY + 76, 56, 'rgba(255, 255, 255, 0.16)');
  drawHexagonWatermark(ctx, cardX + cardW - 184, cardY + 122, 34, 'rgba(255, 255, 255, 0.11)');

  // Header brand subtitle pill
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  drawRoundedRect(ctx, cardX + 48, cardY + 34, 494, 40, 20);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 20px ${FONT_SANS}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText('🧪 有机化学反应机理互动实验室 · 扫码看动画听讲解', cardX + 68, cardY + 55);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
  ctx.font = `500 22px ${FONT_SANS}`;
  ctx.fillText('2D/3D 分子动画 · 零基础/高一/专业三档讲解 · 随堂小测', cardX + 52, cardY + 118);

  // Module badge pill
  let cursorY = cardY + headerH + 40;
  const badgeText = item.category ? `${item.badge} · ${item.category}` : item.badge;
  ctx.font = `700 22px ${FONT_SANS}`;
  const badgeW = Math.min(cardW - 96, ctx.measureText(badgeText).width + 40);
  drawRoundedRect(ctx, (W - badgeW) / 2, cursorY, badgeW, 42, 21);
  ctx.fillStyle = '#CCFBF1';
  ctx.fill();
  ctx.fillStyle = '#0F766E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, W / 2, cursorY + 21);
  cursorY += 66;

  // Chinese Title
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 42px ${FONT_SANS}`;
  const titleLines = wrapTextLines(ctx, item.title, cardW - 96, 2);
  for (const line of titleLines) {
    ctx.fillText(line, W / 2, cursorY + 22);
    cursorY += 52;
  }

  // English Subtitle
  if (item.titleEn) {
    ctx.fillStyle = '#64748B';
    ctx.font = `500 22px ${FONT_SANS}`;
    const enLines = wrapTextLines(ctx, item.titleEn, cardW - 100, 1);
    if (enLines[0]) {
      ctx.fillText(enLines[0], W / 2, cursorY + 12);
      cursorY += 36;
    }
  }

  // Reaction Equation Pill
  cursorY += 10;
  if (item.equation) {
    let eqFontSize = 23;
    ctx.font = `700 ${eqFontSize}px ${FONT_MONO}`;
    while (eqFontSize > 16 && ctx.measureText(item.equation).width > cardW - 148) {
      eqFontSize -= 1;
      ctx.font = `700 ${eqFontSize}px ${FONT_MONO}`;
    }
    const eqW = Math.min(cardW - 96, Math.max(360, ctx.measureText(item.equation).width + 52));
    const eqH = 54;
    drawRoundedRect(ctx, (W - eqW) / 2, cursorY, eqW, eqH, 14);
    ctx.fillStyle = '#F1F5F9';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const eqDisplay = wrapTextLines(ctx, item.equation, eqW - 36, 1)[0] || item.equation;
    ctx.fillText(eqDisplay, W / 2, cursorY + eqH / 2);
    cursorY += eqH + 30;
  }

  // Centered Crystal-Clear QR Code Frame
  const qrSize = 408;
  const frameSize = qrSize + 36;
  const frameX = (W - frameSize) / 2;
  const frameY = cursorY;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 6;
  drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 26);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  drawRoundedRect(ctx, frameX, frameY, frameSize, frameSize, 26);
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Subtle decorative teal corner brackets outside QR quiet zone
  const cornerLen = 28;
  const cornerInset = 10;
  ctx.save();
  ctx.strokeStyle = '#0F766E';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  const corners = [
    [frameX + cornerInset, frameY + cornerInset, 1, 1],
    [frameX + frameSize - cornerInset, frameY + cornerInset, -1, 1],
    [frameX + cornerInset, frameY + frameSize - cornerInset, 1, -1],
    [frameX + frameSize - cornerInset, frameY + frameSize - cornerInset, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }
  ctx.restore();

  // Render crisp QR on offscreen canvas and composite centered
  const qrCanvas = document.createElement('canvas');
  drawQRToCanvas(qrCanvas, shareUrl, {
    size: qrSize,
    margin: 4,
    dark: '#0F172A',
    light: '#FFFFFF',
  });
  ctx.drawImage(qrCanvas, frameX + 18, frameY + 18, qrSize, qrSize);

  cursorY = frameY + frameSize + 26;

  // Beginner Analogy Quote Box
  const analogyText = item.analogy || item.summary?.beginner || '';
  const boxX = cardX + 48;
  const boxW = cardW - 96;
  const footerH = 82;
  const availableH = cardY + cardH - footerH - 36 - cursorY;
  const boxH = Math.max(96, Math.min(126, availableH));

  drawRoundedRect(ctx, boxX, cursorY, boxW, boxH, 16);
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = '#FDE68A';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Warm left accent bar
  drawRoundedRect(ctx, boxX, cursorY, 8, boxH, 4);
  ctx.fillStyle = '#D97706';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#B45309';
  ctx.font = `700 20px ${FONT_SANS}`;
  ctx.fillText('💡 零基础一句话类比', boxX + 26, cursorY + 16);

  ctx.fillStyle = '#334155';
  ctx.font = `500 21px ${FONT_SANS}`;
  const quoteLines = wrapTextLines(ctx, analogyText, boxW - 48, 2);
  quoteLines.forEach((line, i) => {
    ctx.fillText(line, boxX + 26, cursorY + 48 + i * 30);
  });

  // Direct URL hint above footer
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#64748B';
  ctx.font = `500 16px ${FONT_MONO}`;
  const urlLine = wrapTextLines(ctx, shareUrl, cardW - 88, 1)[0] || shareUrl;
  ctx.fillText(urlLine, W / 2, cardY + cardH - footerH - 18);

  // Bottom Footer Strip
  const footerY = cardY + cardH - footerH;
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(cardX, footerY, cardW, footerH);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX, footerY);
  ctx.lineTo(cardX + cardW, footerY);
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.font = `700 23px ${FONT_SANS}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('📱 手机 / 微信扫一扫 · 电脑端同步适配', W / 2, footerY + 32);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 17px ${FONT_SANS}`;
  ctx.fillText('纯静态开源教学实验室 · 免安装免登录 · 即扫即学', W / 2, footerY + 60);

  ctx.restore(); // End card clip

  // Subtle crisp outer card stroke
  drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  const fileSlug = item.id ? item.id.replace(/[^a-zA-Z0-9_-]/g, '') : 'home';
  const fileName = `QR-${fileSlug}.png`;

  const triggerDownload = (href, revokeLater = false) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    if (revokeLater) {
      setTimeout(() => URL.revokeObjectURL(href), 2000);
    }
    showToast(`已下载高清教学卡片：${fileName}`);
  };

  if (typeof canvas.toBlob === 'function') {
    canvas.toBlob((blob) => {
      if (blob) {
        triggerDownload(URL.createObjectURL(blob), true);
      } else {
        triggerDownload(canvas.toDataURL('image/png'), false);
      }
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'), false);
  }
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      showToast('已复制直达链接到剪贴板！');
      return;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast('已复制直达链接到剪贴板！');
  } catch {
    showToast('请长按地址栏手动复制链接');
  }
}

/**
 * Opens the accessible QR Studio Modal for teachers & students.
 * @param {{ modules: Array<object>, currentModuleId?: string|null }} options
 */
export function openQRStudioModal({ modules = [], currentModuleId = null } = {}) {
  const modalRoot = document.getElementById('modal-root') || document.body;
  // Clear existing modal if hosted inside #modal-root
  if (modalRoot.id === 'modal-root') {
    modalRoot.innerHTML = '';
  }

  const homeItem = buildHomeItem(modules.length);
  const allItems = [homeItem, ...modules];

  let useCanonical = true;
  let selectedId = currentModuleId && modules.some((m) => m.id === currentModuleId)
    ? currentModuleId
    : null;

  const isLocal = isLocalEnvironment();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="qr-studio-title">
      <div class="modal-header">
        <div>
          <h2 id="qr-studio-title">📱 教学二维码工坊 · QR Studio</h2>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">
            纯前端标准二维码生成 · 支持一键下载 900×1200 高清课件/讲义卡片 PNG
          </div>
        </div>
        <button type="button" class="popover-close" id="qr-modal-close" aria-label="关闭二维码工坊">✕</button>
      </div>

      <div class="modal-body">
        <!-- Address Source Switcher -->
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px;padding:12px 14px;border-radius:var(--radius-md);background:var(--bg-surface-subtle);border:1px solid var(--border-subtle);">
          <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
            <span style="font-size:0.82rem;font-weight:700;color:var(--text-secondary);">二维码目标地址：</span>
            <div class="mode-switcher" role="group" aria-label="切换二维码地址来源">
              <button type="button" class="mode-btn is-active" data-url-mode="canonical">🌐 正式公网地址（GitHub Pages）</button>
              <button type="button" class="mode-btn" data-url-mode="current">🔗 当前访问地址</button>
            </div>
          </div>
          <span id="qr-local-hint" style="font-size:0.76rem;color:var(--text-muted);">
            ${isLocal ? '当前为本地预览，推荐使用正式公网地址以便学生手机扫码' : '已自动适配当前公网域名'}
          </span>
        </div>

        <!-- Featured Big QR Card -->
        <div class="qr-featured" id="qr-featured-box">
          <div class="qr-canvas-frame">
            <canvas id="qr-featured-canvas" width="220" height="220" aria-label="当前专题二维码"></canvas>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;min-width:0;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="module-badge is-starter" id="qr-featured-badge"></span>
              <span class="mini-pill">纠错等级 M · 微信/相机秒扫</span>
            </div>
            <h3 id="qr-featured-title" style="margin:0;font-size:1.18rem;line-height:1.3;"></h3>
            <div id="qr-featured-en" style="font-size:0.82rem;color:var(--text-muted);margin-top:-4px;"></div>
            <div class="module-equation" id="qr-featured-eq"></div>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:2px;">
              <code id="qr-featured-url" style="font-family:var(--font-mono);font-size:0.76rem;color:var(--text-secondary);background:var(--bg-surface);border:1px solid var(--border-subtle);padding:5px 9px;border-radius:6px;word-break:break-all;flex:1;min-width:180px;"></code>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;">
              <button type="button" class="btn btn-primary" id="qr-featured-download">📥 下载高清教学卡片 (PNG)</button>
              <button type="button" class="btn btn-secondary" id="qr-featured-copy">📋 复制直达链接</button>
            </div>
          </div>
        </div>

        <!-- All Modules Grid -->
        <div class="section-heading" style="margin-bottom:10px;">
          <h2 style="font-size:1rem;">全部专题二维码（含首页总入口，共 ${allItems.length} 张）</h2>
          <span>点击卡片切换大图预览，或直接一键下载教学 PNG</span>
        </div>
        <div class="qr-grid" id="qr-all-grid"></div>
      </div>
    </div>
  `;

  modalRoot.appendChild(backdrop);

  const featuredCanvas = backdrop.querySelector('#qr-featured-canvas');
  const featuredBadge = backdrop.querySelector('#qr-featured-badge');
  const featuredTitle = backdrop.querySelector('#qr-featured-title');
  const featuredEn = backdrop.querySelector('#qr-featured-en');
  const featuredEq = backdrop.querySelector('#qr-featured-eq');
  const featuredUrlEl = backdrop.querySelector('#qr-featured-url');
  const gridEl = backdrop.querySelector('#qr-all-grid');

  function getSelectedItem() {
    return allItems.find((item) => item.id === selectedId) || homeItem;
  }

  function renderFeatured() {
    const item = getSelectedItem();
    const url = getShareUrl(item.id, useCanonical);

    featuredBadge.textContent = item.category ? `${item.badge} · ${item.category}` : item.badge;
    featuredTitle.textContent = item.title;
    featuredEn.textContent = item.titleEn || '';
    featuredEq.textContent = item.equation || '';
    featuredEq.style.display = item.equation ? '' : 'none';
    featuredUrlEl.textContent = url;

    drawQRToCanvas(featuredCanvas, url, {
      size: 220,
      margin: 4,
      dark: '#0F172A',
      light: '#FFFFFF',
    });

    // Highlight active mini card
    gridEl.querySelectorAll('.qr-mini-card').forEach((card) => {
      const cardId = card.dataset.itemId === '__home__' ? null : card.dataset.itemId;
      const isSelected = cardId === selectedId;
      card.style.borderColor = isSelected ? 'var(--brand-primary)' : 'var(--border-subtle)';
      card.style.boxShadow = isSelected ? '0 0 0 2px var(--brand-primary-tint)' : 'none';
    });
  }

  function renderGrid() {
    gridEl.innerHTML = allItems
      .map((item) => {
        const key = item.id ?? '__home__';
        return `
          <div class="qr-mini-card" data-item-id="${escapeHtml(key)}" style="cursor:pointer;transition:border-color 150ms ease, box-shadow 150ms ease;">
            <span class="module-badge ${item.id === null ? 'is-starter' : ''}">${escapeHtml(item.badge)}</span>
            <div style="background:#FFFFFF;padding:8px;border-radius:10px;display:inline-flex;border:1px solid rgba(15,23,42,0.06);">
              <canvas class="qr-mini-canvas" data-canvas-id="${escapeHtml(key)}" width="132" height="132"></canvas>
            </div>
            <strong>${escapeHtml(item.title)}</strong>
            <div style="display:flex;gap:6px;width:100%;margin-top:auto;padding-top:4px;">
              <button type="button" class="btn btn-primary btn-sm" style="flex:1;" data-dl-id="${escapeHtml(key)}">下载 PNG</button>
              <button type="button" class="btn btn-secondary btn-sm" data-copy-id="${escapeHtml(key)}" title="复制链接">复制</button>
            </div>
          </div>
        `;
      })
      .join('');

    allItems.forEach((item) => {
      const key = item.id ?? '__home__';
      const canvas = gridEl.querySelector(`canvas[data-canvas-id="${CSS.escape(key)}"]`);
      if (canvas) {
        drawQRToCanvas(canvas, getShareUrl(item.id, useCanonical), {
          size: 132,
          margin: 3,
          dark: '#0F172A',
          light: '#FFFFFF',
        });
      }
    });

    renderFeatured();
  }

  function closeModal() {
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  }

  function onKeyDown(ev) {
    if (!backdrop.isConnected) {
      document.removeEventListener('keydown', onKeyDown);
      return;
    }
    if (ev.key === 'Escape') {
      closeModal();
    }
  }

  document.addEventListener('keydown', onKeyDown);

  backdrop.addEventListener('click', (ev) => {
    if (ev.target === backdrop) {
      closeModal();
    }
  });

  backdrop.querySelector('#qr-modal-close')?.addEventListener('click', closeModal);

  backdrop.querySelectorAll('[data-url-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.urlMode;
      useCanonical = mode === 'canonical';
      backdrop.querySelectorAll('[data-url-mode]').forEach((b) => {
        b.classList.toggle('is-active', b === btn);
      });
      if (!useCanonical && isLocal) {
        showToast('提示：localhost 地址仅本机可访问，公网扫码请选 GitHub Pages');
      }
      renderGrid();
    });
  });

  backdrop.querySelector('#qr-featured-download')?.addEventListener('click', () => {
    const item = getSelectedItem();
    downloadTeachingCardPNG(item, getShareUrl(item.id, useCanonical));
  });

  backdrop.querySelector('#qr-featured-copy')?.addEventListener('click', () => {
    const item = getSelectedItem();
    copyTextToClipboard(getShareUrl(item.id, useCanonical));
  });

  gridEl.addEventListener('click', (ev) => {
    const dlBtn = ev.target.closest('[data-dl-id]');
    if (dlBtn) {
      ev.stopPropagation();
      const targetId = dlBtn.dataset.dlId === '__home__' ? null : dlBtn.dataset.dlId;
      const item = allItems.find((m) => m.id === targetId) || homeItem;
      downloadTeachingCardPNG(item, getShareUrl(item.id, useCanonical));
      return;
    }

    const copyBtn = ev.target.closest('[data-copy-id]');
    if (copyBtn) {
      ev.stopPropagation();
      const targetId = copyBtn.dataset.copyId === '__home__' ? null : copyBtn.dataset.copyId;
      copyTextToClipboard(getShareUrl(targetId, useCanonical));
      return;
    }

    const card = ev.target.closest('.qr-mini-card');
    if (card) {
      selectedId = card.dataset.itemId === '__home__' ? null : card.dataset.itemId;
      renderFeatured();
      backdrop.querySelector('#qr-featured-box')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });

  renderGrid();
  backdrop.querySelector('#qr-modal-close')?.focus();
}
