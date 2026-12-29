/**
 * Learning Progress Report Card Modal & HD Certificate PNG Exporter (1080x1480).
 * 100% client-side, zero login — reads & saves student profile strictly in localStorage.
 */

import { drawQRToCanvas } from '../lib/qrcode.js';
import { getShareUrl } from './qrStudio.js';
import { stateManager as defaultStateManager, MODE_META, showToast } from '../state.js';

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

function truncateText(ctx, text, maxWidth) {
  const clean = String(text ?? '').trim();
  if (ctx.measureText(clean).width <= maxWidth) return clean;
  let out = clean;
  while (out.length > 1 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function getTitleTier(stats) {
  const { overallPercent, completedModules, totalModules } = stats;
  const ratio = totalModules > 0 ? completedModules / totalModules : 0;
  if (overallPercent >= 85 || ratio >= 0.8) {
    return {
      title: '🏆 有机反应机理大师',
      bg: '#D1FAE5',
      border: '#6EE7B7',
      fg: '#047857',
      quote: '「已打通亲核取代、消除、加成与芳香取代核心脉络，电子流动尽在掌握！」',
    };
  }
  if (overallPercent >= 45 || ratio >= 0.4) {
    return {
      title: '⚡ 弯箭头熟练达人',
      bg: '#E0F2FE',
      border: '#7DD3FC',
      fg: '#0369A1',
      quote: '「每一根弯箭头都在讲述电子对的迁徙，继续攻克剩余机理成为满分大师！」',
    };
  }
  if (overallPercent > 0) {
    return {
      title: '🌱 有机机理启蒙探索者',
      bg: '#FEF3C7',
      border: '#FCD34D',
      fg: '#B45309',
      quote: '「迈出理解有机反应机理的第一步！坚持看懂电荷吸引与电子流向，化学越学越通。」',
    };
  }
  return {
    title: '🧪 有机化学见习研究员',
    bg: '#F1F5F9',
    border: '#CBD5E1',
    fg: '#475569',
    quote: '「欢迎进入有机化学反应机理实验室！从零基础积木馆或 SN2 反应开始你的探索吧。」',
  };
}

function formatDateCN(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}年${m}月${d}日`;
}

function formatDateCompact(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

function drawHexWatermark(ctx, cx, cy, radius, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    const x = cx + radius * Math.cos(a);
    const y = cy + radius * Math.sin(a);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.setLineDash([7, 6]);
  ctx.arc(cx, cy, radius * 0.56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Renders the 1080x1480 HD Learning Report Card onto the provided canvas.
 */
function renderReportCanvas(canvas, { modules, stateManager }) {
  const W = 1080;
  const H = 1480;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const FONT_SANS = '"PingFang SC", "Hiragino Sans GB", "Noto Sans CJK SC", "Microsoft YaHei", -apple-system, BlinkMacSystemFont, sans-serif';
  const FONT_MONO = 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';

  const state = stateManager.getState();
  const stats = stateManager.getOverallStats(modules);
  const tier = getTitleTier(stats);
  const modeInfo = MODE_META[state.mode] || MODE_META.highschool;

  const studentName = state.studentName || '未填写姓名';
  const studentClass = state.studentClass || '未填写班级';
  const dateText = formatDateCN();
  const quizAccuracy =
    stats.totalQuizPossible > 0
      ? Math.round((stats.totalQuizScore / stats.totalQuizPossible) * 100)
      : 0;

  // Background paper
  ctx.fillStyle = '#F1F5F9';
  ctx.fillRect(0, 0, W, H);

  // Main rounded certificate card
  const pad = 28;
  const cx = pad;
  const cy = pad;
  const cw = W - pad * 2;
  const ch = H - pad * 2;

  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.10)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  drawRoundedRect(ctx, cx, cy, cw, ch, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, cx, cy, cw, ch, 32);
  ctx.clip();

  // ---- 1. Header Banner ----
  const headerH = 208;
  const hGrad = ctx.createLinearGradient(cx, cy, cx + cw, cy + headerH);
  hGrad.addColorStop(0, '#0F766E');
  hGrad.addColorStop(0.6, '#0284C7');
  hGrad.addColorStop(1, '#1E40AF');
  ctx.fillStyle = hGrad;
  ctx.fillRect(cx, cy, cw, headerH);

  drawHexWatermark(ctx, cx + cw - 98, cy + 84, 62, 'rgba(255,255,255,0.16)');
  drawHexWatermark(ctx, cx + cw - 196, cy + 144, 38, 'rgba(255,255,255,0.11)');

  // Header eyebrow
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  drawRoundedRect(ctx, cx + 44, cy + 28, 368, 36, 18);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `700 18px ${FONT_SANS}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('ORGANIC MECHANISMS LAB · 学习打卡认证', cx + 62, cy + 46);

  // Main Header Title
  ctx.fillStyle = '#FFFFFF';
  ctx.font = `800 38px ${FONT_SANS}`;
  ctx.fillText('有机化学反应机理实验室 · 学习打卡成绩单', cx + 44, cy + 102);

  // Student Profile & Meta Chips
  const metaY = cy + 144;
  const drawHeaderChip = (x, label) => {
    ctx.font = `600 19px ${FONT_SANS}`;
    const w = ctx.measureText(label).width + 32;
    drawRoundedRect(ctx, x, metaY, w, 38, 19);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 16, metaY + 19);
    return x + w + 12;
  };

  let chipX = cx + 44;
  chipX = drawHeaderChip(chipX, `👤 姓名：${studentName}`);
  chipX = drawHeaderChip(chipX, `🏫 班级：${studentClass}`);
  chipX = drawHeaderChip(chipX, `📅 ${dateText}`);
  drawHeaderChip(chipX, `${modeInfo.icon} ${modeInfo.label}`);

  // ---- 2. Hero Mastery Summary Panel ----
  const sumX = cx + 40;
  const sumY = cy + headerH + 26;
  const sumW = cw - 80;
  const sumH = 204;

  drawRoundedRect(ctx, sumX, sumY, sumW, sumH, 22);
  ctx.fillStyle = '#F8FAFC';
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Circular Mastery Progress Ring
  const ringCX = sumX + 112;
  const ringCY = sumY + sumH / 2;
  const ringR = 66;

  ctx.beginPath();
  ctx.arc(ringCX, ringCY, ringR, 0, Math.PI * 2);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 14;
  ctx.stroke();

  if (stats.overallPercent > 0) {
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (Math.PI * 2 * Math.min(100, stats.overallPercent)) / 100;
    ctx.beginPath();
    ctx.arc(ringCX, ringCY, ringR, startAngle, endAngle);
    ctx.strokeStyle = stats.overallPercent >= 80 ? '#059669' : '#0F766E';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 34px ${FONT_SANS}`;
  ctx.fillText(`${stats.overallPercent}%`, ringCX, ringCY - 10);
  ctx.fillStyle = '#64748B';
  ctx.font = `600 16px ${FONT_SANS}`;
  ctx.fillText('总体掌握度', ringCX, ringCY + 24);

  // Earned Title Badge Pill
  const rightAreaX = sumX + 216;
  ctx.font = `800 24px ${FONT_SANS}`;
  const badgeW = Math.min(sumW - 246, ctx.measureText(tier.title).width + 44);
  drawRoundedRect(ctx, rightAreaX, sumY + 24, badgeW, 46, 23);
  ctx.fillStyle = tier.bg;
  ctx.fill();
  ctx.strokeStyle = tier.border;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = tier.fg;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(tier.title, rightAreaX + 22, sumY + 47);

  // 3 KPI Metric Cards inside summary panel
  const kpiY = sumY + 86;
  const kpiGap = 16;
  const kpiW = (sumW - 216 - 28 - kpiGap * 2) / 3;
  const kpiH = 94;
  const kpis = [
    {
      label: '已掌握专题',
      value: `${stats.masteredModules} / ${stats.totalModules}`,
      sub: `已浏览全部步骤 ${stats.browsedModules}/${stats.totalModules}`,
      accent: '#0F766E',
    },
    {
      label: '测验最佳 / 首次',
      value: `${stats.totalQuizScore} / ${stats.totalQuizPossible}`,
      sub: `首次 ${stats.totalQuizFirstScore} · 独立最佳 ${stats.totalQuizIndependentBest}`,
      accent: '#0284C7',
    },
    {
      label: '互动关卡突破',
      value: `${stats.checkpointsSolved}/${stats.checkpointsTotal || stats.checkpointsSolved}`,
      sub: `其中独立通关 ${stats.checkpointsIndependent} 关`,
      accent: '#D97706',
    },
  ];

  kpis.forEach((kpi, idx) => {
    const kx = rightAreaX + idx * (kpiW + kpiGap);
    drawRoundedRect(ctx, kx, kpiY, kpiW, kpiH, 14);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#64748B';
    ctx.font = `600 16px ${FONT_SANS}`;
    ctx.fillText(kpi.label, kx + 16, kpiY + 12);

    ctx.fillStyle = kpi.accent;
    ctx.font = `800 26px ${FONT_SANS}`;
    ctx.fillText(kpi.value, kx + 16, kpiY + 36);

    ctx.fillStyle = '#94A3B8';
    ctx.font = `500 13px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, kpi.sub, kpiW - 24), kx + 16, kpiY + 69);
  });

  // ---- 3. 2-Column Grid of All 10 Modules ----
  const gridTopY = sumY + sumH + 26;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#0F172A';
  ctx.font = `800 23px ${FONT_SANS}`;
  ctx.fillText(`🧪 专题学习与测验明细（共 ${modules.length} 个核心专题）`, sumX, gridTopY + 12);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#64748B';
  ctx.font = `500 15px ${FONT_SANS}`;
  ctx.fillText('✓ 已掌握（全步+关卡+测验≥75%）   ● 学习中   ○ 未开始', sumX + sumW, gridTopY + 12);

  const cardsStartY = gridTopY + 38;
  const cols = 2;
  const colGap = 18;
  const rowGap = 14;
  const tileW = (sumW - colGap) / cols;
  const rows = Math.max(1, Math.ceil(modules.length / cols));
  const footerStripH = 190;
  const availableGridH = cy + ch - footerStripH - 28 - cardsStartY;
  const tileH = Math.min(132, Math.floor((availableGridH - rowGap * (rows - 1)) / rows));

  modules.forEach((mod, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const tx = sumX + col * (tileW + colGap);
    const ty = cardsStartY + row * (tileH + rowGap);

    const prog = stateManager.getModuleProgress(mod);
    const totalSteps = mod.steps?.length || 1;
    const visitedCount = prog.visitedSteps?.length || 0;
    const quizTotal = mod.quiz?.length || prog.quizTotal || 0;
    const hasQuizScore = prog.quizBest !== null && prog.quizBest !== undefined;
    const isPerfectQuiz = hasQuizScore && quizTotal > 0 && prog.quizBest >= quizTotal;
    const quizPassed = Boolean(prog.quizPassed);

    // Tile Card
    drawRoundedRect(ctx, tx, ty, tileW, tileH, 16);
    ctx.fillStyle = prog.mastered ? '#F0FDF4' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = prog.mastered
      ? '#86EFAC'
      : visitedCount > 0 || hasQuizScore
      ? '#BAE6FD'
      : '#E2E8F0';
    ctx.lineWidth = 1.75;
    ctx.stroke();

    // Left Status Circle
    const iconCX = tx + 34;
    const iconCY = ty + 42;
    ctx.beginPath();
    ctx.arc(iconCX, iconCY, 18, 0, Math.PI * 2);
    if (prog.mastered) {
      ctx.fillStyle = '#059669';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 20px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', iconCX, iconCY + 1);
    } else if (visitedCount > 0 || hasQuizScore) {
      ctx.fillStyle = '#0284C7';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `700 13px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${prog.percent}%`, iconCX, iconCY + 1);
    } else {
      ctx.fillStyle = '#E2E8F0';
      ctx.fill();
      ctx.fillStyle = '#64748B';
      ctx.font = `700 15px ${FONT_SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${index + 1}`, iconCX, iconCY + 1);
    }

    // Badge & Title
    const textX = tx + 64;
    const maxTitleW = tileW - 80;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#0F766E';
    ctx.font = `700 14px ${FONT_SANS}`;
    ctx.fillText(`${mod.badge || `模块 ${index + 1}`} · ${mod.category || ''}`, textX, ty + 14);

    ctx.fillStyle = '#0F172A';
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.fillText(truncateText(ctx, mod.title, maxTitleW), textX, ty + 36);

    // Steps & Checkpoints Row
    const rowY = ty + Math.min(72, tileH - 48);
    ctx.fillStyle = '#475569';
    ctx.font = `600 14px ${FONT_SANS}`;
    const cpTxt = prog.checkpointsTotal > 0 ? ` · 关卡 ${prog.checkpointsDone}/${prog.checkpointsTotal}` : '';
    ctx.fillText(`步骤 ${visitedCount}/${totalSteps}${cpTxt}`, textX, rowY);

    // Quiz Pill on right (shows first vs best & pass/fail honestly)
    const firstTag =
      prog.quizFirst && prog.quizFirst.score !== prog.quizBest
        ? `(首${prog.quizFirst.score})`
        : '';
    const quizLabel = hasQuizScore
      ? `测验 ${prog.quizBest}/${quizTotal}${firstTag}${quizPassed ? (isPerfectQuiz ? ' ★' : ' ✓') : ' 未达标'}`
      : '测验待完成';
    ctx.font = `700 14px ${FONT_SANS}`;
    const qPillW = ctx.measureText(quizLabel).width + 20;
    const qPillX = tx + tileW - qPillW - 14;
    const qPillY = rowY - 4;
    drawRoundedRect(ctx, qPillX, qPillY, qPillW, 27, 13.5);
    if (quizPassed) {
      ctx.fillStyle = '#D1FAE5';
    } else if (hasQuizScore) {
      ctx.fillStyle = '#FEF3C7';
    } else {
      ctx.fillStyle = '#F1F5F9';
    }
    ctx.fill();

    ctx.fillStyle = quizPassed ? '#047857' : hasQuizScore ? '#B45309' : '#64748B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(quizLabel, qPillX + qPillW / 2, qPillY + 13.5);

    // Mini progress bar at bottom of tile
    const barX = tx + 16;
    const barY = ty + tileH - 16;
    const barW = tileW - 32;
    const barH = 6;
    drawRoundedRect(ctx, barX, barY, barW, barH, 3);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    if (prog.percent > 0) {
      const fillW = Math.max(8, (barW * Math.min(100, prog.percent)) / 100);
      drawRoundedRect(ctx, barX, barY, fillW, barH, 3);
      ctx.fillStyle = prog.mastered ? '#059669' : '#0284C7';
      ctx.fill();
    }
  });

  // ---- 4. Bottom QR & Motivational Footer Strip ----
  const footY = cy + ch - footerStripH;
  drawRoundedRect(ctx, sumX, footY, sumW, footerStripH - 22, 22);
  ctx.fillStyle = '#F0FDFA';
  ctx.fill();
  ctx.strokeStyle = '#99F6E4';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Live site QR code
  const qrBoxSize = 136;
  const qrBoxX = sumX + 20;
  const qrBoxY = footY + (footerStripH - 22 - qrBoxSize) / 2;
  drawRoundedRect(ctx, qrBoxX, qrBoxY, qrBoxSize, qrBoxSize, 14);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const qrOffscreen = document.createElement('canvas');
  const shareUrl = getShareUrl(null, true);
  drawQRToCanvas(qrOffscreen, shareUrl, {
    size: qrBoxSize - 12,
    margin: 3,
    dark: '#0F172A',
    light: '#FFFFFF',
  });
  ctx.drawImage(qrOffscreen, qrBoxX + 6, qrBoxY + 6, qrBoxSize - 12, qrBoxSize - 12);

  // Motivational message & site note
  const infoX = qrBoxX + qrBoxSize + 26;
  const infoMaxW = sumX + sumW - infoX - 24;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillStyle = '#0F766E';
  ctx.font = `800 22px ${FONT_SANS}`;
  ctx.fillText('📱 微信扫码进入 · 有机化学反应机理互动实验室', infoX, footY + 24);

  ctx.fillStyle = '#1E293B';
  ctx.font = `600 19px ${FONT_SANS}`;
  ctx.fillText(truncateText(ctx, tier.quote, infoMaxW), infoX, footY + 64);

  ctx.fillStyle = '#64748B';
  ctx.font = `500 16px ${FONT_SANS}`;
  ctx.fillText('本成绩单由本地浏览器实时生成，可保存图片提交课堂打卡或分享学习成果。', infoX, footY + 102);

  ctx.fillStyle = '#0F766E';
  ctx.font = `500 15px ${FONT_MONO}`;
  ctx.fillText(shareUrl, infoX, footY + 132);

  ctx.restore(); // End card clip

  // Outer crisp border
  drawRoundedRect(ctx, cx, cy, cw, ch, 32);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function buildTextSummary({ modules, stateManager }) {
  const state = stateManager.getState();
  const stats = stateManager.getOverallStats(modules);
  const tier = getTitleTier(stats);
  const name = state.studentName || '同学';
  const cls = state.studentClass ? `（${state.studentClass}）` : '';
  const lines = [
    `【有机化学反应机理实验室 · 学习打卡】`,
    `姓名：${name}${cls}`,
    `日期：${formatDateCN()}`,
    `综合掌握度：${stats.overallPercent}%｜称号：${tier.title}`,
    `已掌握专题：${stats.masteredModules}/${stats.totalModules}（已浏览 ${stats.browsedModules}/${stats.totalModules}）`,
    `测验最佳：${stats.totalQuizScore}/${stats.totalQuizPossible}（首次累计 ${stats.totalQuizFirstScore} · 独立最佳 ${stats.totalQuizIndependentBest}）`,
    `互动关卡：${stats.checkpointsSolved}/${stats.checkpointsTotal}（独立通关 ${stats.checkpointsIndependent} 关）`,
  ];
  const doneTitles = modules
    .filter((m) => stateManager.getModuleProgress(m).mastered)
    .map((m) => m.title);
  if (doneTitles.length > 0) {
    lines.push(`已掌握：${doneTitles.join('、')}`);
  }
  lines.push(`实验室地址：${getShareUrl(null, true)}`);
  return lines.join('\n');
}

/**
 * Opens the accessible Learning Report Card Modal with isolated multi-learner management.
 * @param {{ modules: Array<object>, stateManager?: object }} options
 */
export function openReportCardModal({ modules = [], stateManager = defaultStateManager } = {}) {
  const modalRoot = document.getElementById('modal-root') || document.body;
  if (modalRoot.id === 'modal-root') {
    modalRoot.innerHTML = '';
  }

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="report-card-title">
      <div class="modal-header">
        <div>
          <h2 id="report-card-title">🎓 学习打卡成绩单与学习者档案 · Report Card</h2>
          <div style="font-size:0.8rem;color:var(--text-muted);margin-top:2px;">
            按学习者 ID 独立隔离成绩：更换同学请点「新建学习者」，更正错别字点「更正当前信息」
          </div>
        </div>
        <button type="button" class="popover-close" id="report-modal-close" aria-label="关闭成绩单弹窗">✕</button>
      </div>

      <div class="modal-body">
        <div class="report-grid">
          <!-- Left Form & Multi-Learner Actions -->
          <div style="display:flex;flex-direction:column;gap:12px;">
            <div style="padding:14px 16px;border-radius:var(--radius-md);background:var(--bg-surface-subtle);border:1px solid var(--border-subtle);">
              <div class="form-field" style="margin-bottom:10px;">
                <label for="rc-learner-select">👥 当前学习者档案（切换可恢复原记录）</label>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  <select id="rc-learner-select" class="text-input" style="flex:1;min-width:140px;"></select>
                  <button type="button" class="btn btn-secondary btn-sm" id="rc-new-learner-btn" title="为新同学创建空白进度档案，保留原有档案">➕ 新建学习者</button>
                </div>
              </div>

              <div class="form-field">
                <label for="rc-student-name">当前学习者姓名</label>
                <input type="text" id="rc-student-name" class="text-input" maxlength="24" placeholder="例如：林同学">
              </div>
              <div class="form-field" style="margin-bottom:10px;">
                <label for="rc-student-class">所在班级 / 学校</label>
                <input type="text" id="rc-student-class" class="text-input" maxlength="28" placeholder="例如：高一(3)班">
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                <button type="button" class="btn btn-secondary btn-sm" id="rc-rename-learner-btn" style="flex:1;">✏️ 更正当前姓名/班级</button>
                <button type="button" class="btn btn-primary btn-sm" id="rc-switch-create-btn" style="flex:1;">👤 以此信息建新档案</button>
              </div>
              <div style="font-size:0.75rem;color:var(--text-muted);line-height:1.5;">
                🔒 仅保存在本机浏览器本地（localStorage）。共用教室电脑时请点击「新建学习者」或「以此信息建新档案」，不会沿用上一位同学的成绩。
              </div>
            </div>

            <div id="rc-summary-box" style="padding:14px 16px;border-radius:var(--radius-md);background:var(--brand-primary-tint);border:1px solid var(--border-subtle);"></div>

            <button type="button" class="btn btn-primary" id="rc-download-png" style="width:100%;">
              📥 下载高清成绩单图片 (PNG)
            </button>
            <button type="button" class="btn btn-secondary" id="rc-copy-text" style="width:100%;">
              📋 复制文字版打卡汇总
            </button>
          </div>

          <!-- Right Live Canvas Preview -->
          <div class="report-canvas-wrap">
            <canvas id="rc-preview-canvas" width="1080" height="1480" aria-label="学习打卡成绩单高清预览"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  modalRoot.appendChild(backdrop);

  const canvas = backdrop.querySelector('#rc-preview-canvas');
  const learnerSelect = backdrop.querySelector('#rc-learner-select');
  const nameInput = backdrop.querySelector('#rc-student-name');
  const classInput = backdrop.querySelector('#rc-student-class');
  const summaryBox = backdrop.querySelector('#rc-summary-box');

  const syncFormAndPreview = () => {
    const state = stateManager.getState();
    const stats = stateManager.getOverallStats(modules);
    const tier = getTitleTier(stats);
    const learners = stateManager.listLearners();

    learnerSelect.innerHTML = learners.map((l, idx) => {
      const labelName = l.name || `未命名学习者 ${idx + 1}`;
      const labelCls = l.className ? ` · ${l.className}` : '';
      const tag = l.hasProgress ? '' : '（空白）';
      return `<option value="${escapeHtml(l.id)}" ${l.isActive ? 'selected' : ''}>${escapeHtml(labelName + labelCls + tag)}</option>`;
    }).join('');

    nameInput.value = state.studentName || '';
    classInput.value = state.studentClass || '';

    summaryBox.innerHTML = `
      <div style="font-size:0.78rem;color:var(--text-muted);margin-bottom:4px;">当前学习者称号</div>
      <div style="font-size:1.02rem;font-weight:800;color:var(--text-primary);">${escapeHtml(tier.title)}</div>
      <div style="font-size:0.82rem;color:var(--text-secondary);margin-top:6px;line-height:1.55;">
        综合掌握 <strong>${stats.overallPercent}%</strong> · 已掌握 <strong>${stats.masteredModules}/${stats.totalModules}</strong> 专题（已浏览 ${stats.browsedModules}/${stats.totalModules}）<br>
        测验最佳 <strong>${stats.totalQuizScore}/${stats.totalQuizPossible}</strong>（首次 ${stats.totalQuizFirstScore} · 独立最佳 ${stats.totalQuizIndependentBest}）· 关卡 ${stats.checkpointsSolved}/${stats.checkpointsTotal}（独立 ${stats.checkpointsIndependent}）
      </div>
    `;

    renderReportCanvas(canvas, { modules, stateManager });
  };

  syncFormAndPreview();

  learnerSelect.addEventListener('change', () => {
    const targetId = learnerSelect.value;
    stateManager.switchLearner(targetId);
    syncFormAndPreview();
    showToast(`已切换学习者：${stateManager.getState().studentName || '未命名学习者'}`);
  });

  backdrop.querySelector('#rc-new-learner-btn')?.addEventListener('click', () => {
    stateManager.createLearner('', '');
    syncFormAndPreview();
    nameInput.focus();
    showToast('已新建空白学习者档案，原有记录已安全保留！');
  });

  backdrop.querySelector('#rc-rename-learner-btn')?.addEventListener('click', () => {
    stateManager.updateCurrentLearnerProfile(nameInput.value, classInput.value);
    syncFormAndPreview();
    showToast('已更正当前学习者姓名/班级（保留当前成绩）');
  });

  backdrop.querySelector('#rc-switch-create-btn')?.addEventListener('click', () => {
    const n = nameInput.value.trim();
    const c = classInput.value.trim();
    if (!n) {
      showToast('请先输入新学习者姓名');
      nameInput.focus();
      return;
    }
    stateManager.createLearner(n, c);
    syncFormAndPreview();
    showToast(`已为「${n}」创建独立空白档案，原有记录已保留`);
  });

  backdrop.querySelector('#rc-download-png')?.addEventListener('click', () => {
    // Only auto-name if active learner is still unnamed (first-time learner filling their name)
    const cur = stateManager.getActiveLearner();
    if (!cur.name && (nameInput.value.trim() || classInput.value.trim())) {
      stateManager.updateCurrentLearnerProfile(nameInput.value, classInput.value);
    }
    syncFormAndPreview();
    const cleanName = (stateManager.getState().studentName || '同学')
      .replace(/[\\/:*?"<>|\s]+/g, '')
      .slice(0, 16) || '同学';
    const fileName = `有机机理成绩单-${cleanName}-${formatDateCompact()}.png`;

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
      showToast(`已保存成绩单图片：${fileName}`);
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
  });

  backdrop.querySelector('#rc-copy-text')?.addEventListener('click', async () => {
    const summary = buildTextSummary({ modules, stateManager });
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summary);
        showToast('已复制文字版学习打卡汇总！');
        return;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = summary;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
      showToast('已复制文字版学习打卡汇总！');
    } catch {
      showToast('复制失败，请直接下载图片成绩单');
    }
  });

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
    if (ev.target === backdrop) closeModal();
  });
  backdrop.querySelector('#report-modal-close')?.addEventListener('click', closeModal);
  nameInput.focus();
}
