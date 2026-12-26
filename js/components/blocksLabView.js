/* ==========================================================================
   Zero-Foundation 3-Minute Interactive Blocks Lab (Embedded inside Module -1)
   Helps students with NO junior-high chemistry grasp atoms, bonds, polarity,
   and chemical formula shorthand through playful hands-on widgets.
   ========================================================================== */

import { ELEMENTS } from '../glossary.js';

export function mountBlocksLab(container, { audioEngine }) {
  let activeTab = 'elements';
  let selectedEl = 'C';
  let polarityShift = 72; // 50 = nonpolar, 85 = polar C-Br
  let decodeFormula = 'ch3br';

  const coreElements = ['C', 'H', 'O', 'N', 'Cl', 'Br'];

  function render() {
    container.innerHTML = `
      <section class="blocks-lab-card" aria-label="零基础3分钟积木互动台">
        <div class="section-heading" style="margin-bottom:10px;">
          <h2>🧱 零基础 3 分钟动手小实验台</h2>
          <span>点一点、滑一滑，彻底消除“看不懂化学符号”的恐惧</span>
        </div>

        <div class="blocks-lab-tabs" role="tablist">
          <button type="button" class="blocks-tab ${activeTab === 'elements' ? 'is-active' : ''}" data-tab="elements">1. 六大积木与手数</button>
          <button type="button" class="blocks-tab ${activeTab === 'bonds' ? 'is-active' : ''}" data-tab="bonds">2. 电子拔河（极性键）</button>
          <button type="button" class="blocks-tab ${activeTab === 'decoder' ? 'is-active' : ''}" data-tab="decoder">3. 看懂化学式简写</button>
        </div>

        <div id="blocks-lab-panel"></div>
      </section>
    `;

    const panel = container.querySelector('#blocks-lab-panel');
    if (activeTab === 'elements') renderElementsTab(panel);
    else if (activeTab === 'bonds') renderPolarityTab(panel);
    else renderDecoderTab(panel);

    container.querySelectorAll('.blocks-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render();
      });
    });
  }

  function renderElementsTab(panel) {
    const info = ELEMENTS[selectedEl];
    panel.innerHTML = `
      <div class="element-cards-grid">
        ${coreElements.map(sym => {
          const e = ELEMENTS[sym];
          return `
            <button type="button" class="element-block-card ${sym === selectedEl ? 'is-active' : ''}" data-el="${sym}">
              <div class="el-sphere" style="background:${e.color};color:${e.textColor};border:1.5px solid rgba(100,116,139,0.35);">${e.symbol}</div>
              <strong>${e.nameZh} · ${e.nameEn}</strong>
              <div class="hands-dots" aria-label="${e.hands}只手">${Array(e.hands).fill('<span class="hand-dot"></span>').join('')}</div>
              <small style="color:var(--text-muted);">固定伸出 ${e.hands} 只手</small>
            </button>
          `;
        }).join('')}
      </div>

      <div class="lab-detail-banner">
        <div>
          <strong>${info.symbol}（${info.nameZh}原子）— ${info.hands} 只手规则</strong>
          <p style="margin:4px 0 0;font-size:0.88rem;color:var(--text-secondary);">${info.beginnerTip} 抢电子能力（电负性）：${info.electronegativity}。</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-speak-el">🔊 语音介绍它</button>
      </div>
    `;

    panel.querySelectorAll('[data-el]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedEl = btn.dataset.el;
        renderElementsTab(panel);
      });
    });

    panel.querySelector('#btn-speak-el')?.addEventListener('click', () => {
      audioEngine?.speakFallback(`${info.nameZh}原子，符号是 ${info.symbol}，通常会伸出 ${info.hands} 只手和别人形成 ${info.hands} 根共价键。${info.beginnerTip}`);
    });
  }

  function renderPolarityTab(panel) {
    const isNonpolar = Math.abs(polarityShift - 50) <= 6;
    const leftCharge = polarityShift > 56 ? 'δ+（缺电子，偏正）' : polarityShift < 44 ? 'δ-（富电子，偏负）' : '电中性（拔河平手）';
    const rightCharge = polarityShift > 56 ? 'δ-（富电子，偏负）' : polarityShift < 44 ? 'δ+（缺电子，偏正）' : '电中性（拔河平手）';
    const electronX = 110 + (polarityShift / 100) * 180;

    panel.innerHTML = `
      <div style="background:var(--bg-surface-subtle);border-radius:var(--radius-md);padding:16px;">
        <p style="margin:0 0 12px;font-size:0.9rem;color:var(--text-secondary);">
          拖动下面滑块，模拟两个原子<strong>抢夺共用电子对（拔河比赛）</strong>，看看 <code>δ+</code> 和 <code>δ-</code> 是怎么诞生的：
        </p>
        <svg viewBox="0 0 400 120" style="width:100%;max-width:440px;display:block;margin:0 auto 12px;">
          <line x1="95" y1="60" x2="305" y2="60" stroke="var(--bond-stroke)" stroke-width="5" stroke-linecap="round"/>
          <!-- Electron pair cloud -->
          <ellipse cx="${electronX}" cy="60" rx="28" ry="18" fill="rgba(2,132,199,0.22)" stroke="var(--accent-sky)" stroke-width="1.5" stroke-dasharray="4 3"/>
          <circle cx="${electronX - 7}" cy="60" r="4.5" fill="var(--accent-sky)"/>
          <circle cx="${electronX + 7}" cy="60" r="4.5" fill="var(--accent-sky)"/>
          <!-- Left Atom -->
          <circle cx="85" cy="60" r="26" fill="var(--el-c)"/>
          <text x="85" y="65" text-anchor="middle" fill="#FFF" font-size="16" font-weight="700">C 碳</text>
          <text x="85" y="106" text-anchor="middle" fill="${polarityShift > 56 ? 'var(--arrow-color)' : 'var(--accent-sky)'}" font-size="12" font-weight="700">${isNonpolar ? '均匀共享' : polarityShift > 56 ? 'δ+ 缺电子' : 'δ- 富电子'}</text>
          <!-- Right Atom -->
          <circle cx="315" cy="60" r="26" fill="${isNonpolar ? 'var(--el-c)' : 'var(--el-br)'}"/>
          <text x="315" y="65" text-anchor="middle" fill="#FFF" font-size="16" font-weight="700">${isNonpolar ? 'C 碳' : 'Br 溴'}</text>
          <text x="315" y="106" text-anchor="middle" fill="${polarityShift > 56 ? 'var(--accent-sky)' : 'var(--arrow-color)'}" font-size="12" font-weight="700">${isNonpolar ? '均匀共享' : polarityShift > 56 ? 'δ- 富电子' : 'δ+ 缺电子'}</text>
        </svg>

        <div style="display:flex;align-items:center;gap:12px;max-width:440px;margin:0 auto;">
          <span style="font-size:0.8rem;color:var(--text-muted);">平手 (C–C)</span>
          <input type="range" min="50" max="88" value="${polarityShift}" id="polarity-slider" style="flex:1;accent-color:var(--brand-primary);">
          <span style="font-size:0.8rem;color:var(--text-muted);">强极性 (C–Br)</span>
        </div>

        <div class="lab-detail-banner" style="margin-top:12px;">
          <div style="font-size:0.86rem;">
            <strong>实时读数：</strong>左边碳原子 = <strong>${leftCharge}</strong>；右边原子 = <strong>${rightCharge}</strong>。
            ${!isNonpolar ? '带 <strong>δ+</strong> 的碳就像磁铁正极，马上会吸引带负电的亲核试剂冲过来！' : '两边力气一样大，电子居中，这就是非极性键，不容易被离子进攻。'}
          </div>
        </div>
      </div>
    `;

    panel.querySelector('#polarity-slider')?.addEventListener('input', e => {
      polarityShift = Number(e.target.value);
      renderPolarityTab(panel);
    });
  }

  function renderDecoderTab(panel) {
    const presets = {
      ch3br: {
        name: '溴甲烷 (CH₃Br)',
        short: 'CH₃Br',
        expanded: '1 个碳拉着 3 个氢 + 1 个溴（刚好 4 只手！）',
        svg: `
          <svg viewBox="0 0 220 130" style="width:100%;max-width:220px;margin:0 auto;display:block;">
            <line x1="100" y1="65" x2="100" y2="25" stroke="var(--bond-stroke)" stroke-width="3"/>
            <line x1="100" y1="65" x2="100" y2="105" stroke="var(--bond-stroke)" stroke-width="3"/>
            <line x1="100" y1="65" x2="55" y2="65" stroke="var(--bond-stroke)" stroke-width="3"/>
            <line x1="100" y1="65" x2="155" y2="65" stroke="var(--bond-stroke)" stroke-width="3"/>
            <circle cx="100" cy="65" r="18" fill="var(--el-c)"/><text x="100" y="70" text-anchor="middle" fill="#fff" font-size="13" font-weight="700">C</text>
            <circle cx="100" cy="22" r="13" fill="var(--el-h)" stroke="var(--el-h-stroke)"/><text x="100" y="26" text-anchor="middle" fill="#0F172A" font-size="11" font-weight="700">H</text>
            <circle cx="100" cy="108" r="13" fill="var(--el-h)" stroke="var(--el-h-stroke)"/><text x="100" y="112" text-anchor="middle" fill="#0F172A" font-size="11" font-weight="700">H</text>
            <circle cx="52" cy="65" r="13" fill="var(--el-h)" stroke="var(--el-h-stroke)"/><text x="52" y="69" text-anchor="middle" fill="#0F172A" font-size="11" font-weight="700">H</text>
            <circle cx="160" cy="65" r="18" fill="var(--el-br)"/><text x="160" y="70" text-anchor="middle" fill="#fff" font-size="12" font-weight="700">Br</text>
          </svg>`,
        tip: '下标数字“3”只管紧挨在它前面的 H，意思是 3 个氢都拉在这个碳上。'
      },
      benzene: {
        name: '苯环 (C₆H₆)',
        short: '⬡ (C₆H₆)',
        expanded: '六边形的 6 个拐角全都是碳原子 C，而且每个拐角外面都悄悄藏着 1 个氢原子 H！',
        svg: `
          <svg viewBox="0 0 220 130" style="width:100%;max-width:220px;margin:0 auto;display:block;">
            <polygon points="110,22 148,44 148,86 110,108 72,86 72,44" fill="none" stroke="var(--bond-stroke)" stroke-width="3"/>
            <circle cx="110" cy="65" r="24" fill="none" stroke="var(--arrow-color)" stroke-width="2.2" stroke-dasharray="5 4"/>
            ${[[110,22],[148,44],[148,86],[110,108],[72,86],[72,44]].map(([x,y]) => `
              <circle cx="${x}" cy="${y}" r="11" fill="var(--el-c)"/><text x="${x}" y="${y+4}" text-anchor="middle" fill="#fff" font-size="9.5" font-weight="700">C</text>
            `).join('')}
          </svg>`,
        tip: '化学家嫌每次画 6 个 C 和 6 个 H 太累，所以用“六边形+圆圈”表示苯环的超级稳定电子护盾。'
      }
    };
    const item = presets[decodeFormula];

    panel.innerHTML = `
      <div style="display:flex;gap:8px;margin-bottom:12px;">
        <button type="button" class="btn btn-sm ${decodeFormula === 'ch3br' ? 'btn-primary' : 'btn-secondary'}" data-dec="ch3br">解码 CH₃Br</button>
        <button type="button" class="btn btn-sm ${decodeFormula === 'benzene' ? 'btn-primary' : 'btn-secondary'}" data-dec="benzene">解码苯环六边形</button>
      </div>
      <div class="decoder-stage">
        <div class="decoder-card">
          <h4>课本简写式</h4>
          <div class="decoder-formula">${item.short}</div>
          <small style="color:var(--text-muted);">${item.name}</small>
        </div>
        <div class="decoder-card">
          <h4>展开积木结构</h4>
          ${item.svg}
        </div>
        <div class="decoder-card" style="text-align:left;">
          <h4>🌱 零基础翻译</h4>
          <p style="margin:0 0 8px;font-size:0.84rem;color:var(--text-primary);">${item.expanded}</p>
          <p style="margin:0;font-size:0.8rem;color:var(--text-muted);">${item.tip}</p>
        </div>
      </div>
    `;

    panel.querySelectorAll('[data-dec]').forEach(btn => {
      btn.addEventListener('click', () => {
        decodeFormula = btn.dataset.dec;
        renderDecoderTab(panel);
      });
    });
  }

  render();
}
