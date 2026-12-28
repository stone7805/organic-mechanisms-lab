/* ==========================================================================
   Zero-Foundation Scaffolding: Element Table, Inline Micro-Dictionary,
   Atom Probe Popover & Full Glossary Drawer
   ========================================================================== */

export const ELEMENTS = {
  C: {
    symbol: 'C',
    nameZh: '碳',
    nameEn: 'Carbon',
    hands: 4,
    color: '#334155',
    textColor: '#FFFFFF',
    electronegativity: '2.55（中等）',
    beginnerTip: '有机世界的“骨架主角”，通常伸出 4 只手去拉别的原子（4根共价键）。'
  },
  H: {
    symbol: 'H',
    nameZh: '氢',
    nameEn: 'Hydrogen',
    hands: 1,
    color: '#F1F5F9',
    textColor: '#0F172A',
    electronegativity: '2.20（偏弱）',
    beginnerTip: '个头最小的小个子，只有 1 只手。失去电子就变成带正电的质子 H⁺。'
  },
  O: {
    symbol: 'O',
    nameZh: '氧',
    nameEn: 'Oxygen',
    hands: 2,
    color: '#DC2626',
    textColor: '#FFFFFF',
    electronegativity: '3.44（很强，爱抢电子）',
    beginnerTip: '通常伸出 2 只手，身上还揣着 2 对“闲置孤对电子”，拉电子能力很强！'
  },
  N: {
    symbol: 'N',
    nameZh: '氮',
    nameEn: 'Nitrogen',
    hands: 3,
    color: '#2563EB',
    textColor: '#FFFFFF',
    electronegativity: '3.04（较强）',
    beginnerTip: '通常伸出 3 只手，自带 1 对孤对电子，经常作为亲核试剂或氰基(CN⁻)出场。'
  },
  Cl: {
    symbol: 'Cl',
    nameZh: '氯',
    nameEn: 'Chlorine',
    hands: 1,
    color: '#16A34A',
    textColor: '#FFFFFF',
    electronegativity: '3.16（较强）',
    beginnerTip: '只有 1 只手，很喜欢抢电子；光照下 Cl–Cl 容易断成两个非常活泼的氯自由基。'
  },
  Br: {
    symbol: 'Br',
    nameZh: '溴',
    nameEn: 'Bromine',
    hands: 1,
    color: '#B45309',
    textColor: '#FFFFFF',
    electronegativity: '2.96（较强）',
    beginnerTip: '个头较大的卤素原子，只有 1 只手。带着电子离开变成 Br⁻ 后很稳定，是优秀“离去基团”。'
  },
  Fe: {
    symbol: 'Fe',
    nameZh: '铁',
    nameEn: 'Iron',
    hands: 3,
    color: '#0D9488',
    textColor: '#FFFFFF',
    electronegativity: '1.83（金属催化中心）',
    beginnerTip: '在苯的溴代中以 FeBr₃ 形式做催化剂，像“磁力扳手”一样帮我们把 Br₂ 掰开制造强亲电体。'
  },
  R: {
    symbol: 'R',
    nameZh: '烃基',
    nameEn: 'Alkyl Group',
    hands: 1,
    color: '#4F46E5',
    textColor: '#FFFFFF',
    electronegativity: '供电子基团',
    beginnerTip: '代表一串碳氢积木（比如甲基 CH₃– 或乙基 C₂H₅–），常常能帮旁边的碳正离子分担缺电子压力。'
  }
};

export const GLOSSARY_TERMS = {
  '共价键': {
    term: '共价键',
    en: 'Covalent Bond',
    analogy: '两个原子各伸出一只手、共享一对电子拉在一起。',
    chemistry: '两个非金属原子通过共用一对（或多对）电子形成的化学键，图中用短线 “—” 表示。'
  },
  '极性键': {
    term: '极性键',
    en: 'Polar Covalent Bond',
    analogy: '两个原子拉手拔河，力气大的一边把电子拽更近，导致一头偏负（δ-）、一头偏正（δ+）。',
    chemistry: '电负性不同的原子之间形成的共价键，电子云偏向电负性更大的一方，形成偶极。'
  },
  '孤对电子': {
    term: '孤对电子',
    en: 'Lone Pair',
    analogy: '原子口袋里没拿去拉手、随时可以拿出来主动进攻的“闲钱电子对”。',
    chemistry: '原子最外层未参与成键的成对电子（用两个小黑点“:”表示），常是亲核进攻的电子来源。'
  },
  '亲核试剂': {
    term: '亲核试剂',
    en: 'Nucleophile (Nu:⁻)',
    analogy: '富电子的“送电子快递员”，专门寻找缺电子（带正电/δ+）的目标碳原子。',
    chemistry: '带有负电荷、孤对电子或 π 电子，能够提供电子对与缺电子原子形成新共价键的物种（如 OH⁻、Br⁻、H₂O、CN⁻）。'
  },
  '亲电试剂': {
    term: '亲电试剂',
    en: 'Electrophile (E⁺)',
    analogy: '缺电子的“电子饥饿者”，身上带正电或 δ+，渴望抢一对电子来填满自己。',
    chemistry: '带正电荷或部分正电荷（δ+）、能够接受电子对形成新键的物种（如 H⁺、Br⁺、羰基碳、卤代烃 α-碳）。'
  },
  '弯箭头': {
    term: '弯箭头',
    en: 'Curved Arrow (2e⁻)',
    analogy: '一对电子搬家的导航路线图：箭尾=电子出发地，箭头=电子搬去的新家。',
    chemistry: '全箭头（双倒钩）严格表示**一对电子（2e⁻）**的转移方向；永远从富电子处画向缺电子处，绝不表示原子的移动。'
  },
  '鱼钩箭头': {
    term: '鱼钩箭头',
    en: 'Fishhook Arrow (1e⁻)',
    analogy: '只有半边倒钩的小弯箭头，专门用来追踪“单身电子（1颗电子）”的去向。',
    chemistry: '半箭头（单倒钩），在自由基反应中用来表示**单个电子（1e⁻）**的移动（如键的均裂）。'
  },
  '均裂': {
    term: '均裂',
    en: 'Homolysis',
    analogy: '拉着手的两个原子和平分手，共用的 2 颗电子一人拿回 1 颗，变成两个“单身自由基”。',
    chemistry: '共价键断裂时，成键电子对平均分配给两个原子，生成带未成对单电子的自由基。'
  },
  '异裂': {
    term: '异裂',
    en: 'Heterolysis',
    analogy: '分手时力气大的一方把 2 颗电子全部抢走（变成负离子），另一方两手空空（变成正离子）。',
    chemistry: '共价键断裂时，共用电子对完全转移给电负性较大的一个原子，生成正、负离子。'
  },
  '自由基': {
    term: '自由基',
    en: 'Free Radical',
    analogy: '手里孤零零拿着 1 颗单电子、急着找人配对的超级活泼“小旋风”。',
    chemistry: '含有未成对单电子（用“•”标注，如 Cl•、•CH₃）的原子或基团，能量高、反应活性极强。'
  },
  'π键': {
    term: 'π键',
    en: 'Pi (π) Bond',
    analogy: '双键里的“第二双手”，露在分子上下两侧，比单键更松、更容易先打开发生反应。',
    chemistry: 'p 轨道肩并肩重叠形成的共价键，电子云暴露在键轴上下，键能较 σ 键弱，容易接受亲电或亲核试剂进攻。'
  },
  '碳正离子': {
    term: '碳正离子',
    en: 'Carbocation (C⁺)',
    analogy: '本来该有 4 只手的碳，现在只剩 3 只手，少了一对电子、肚子饿得发慌，会摊平成三角形平面。',
    chemistry: '带正电荷、仅含 6 个价电子的 sp² 杂化平面三角形碳中间体；连接的烷基越多越稳定（叔 > 仲 > 伯 > 甲基）。'
  },
  '马氏规则': {
    term: '马氏规则',
    en: 'Markovnikov\'s Rule',
    analogy: '“富氢处得氢”——其实是因为氢加到人多的那头，留下的缺电子碳正离子能被更多邻居照顾，最稳定！',
    chemistry: '不对称烯烃与 HX 亲电加成时，H⁺ 优先加到含氢较多的双键碳上，从而生成取代基更多、更稳定的碳正离子中间体。'
  },
  '过渡态': {
    term: '过渡态',
    en: 'Transition State (‡)',
    analogy: '翻山越岭时站在山顶的那一瞬间——旧键还没完全断，新键刚搭上一半，没法停下来装瓶保存。',
    chemistry: '反应势能面上的最高能量状态（符号 ‡），键正在同步断裂与形成，寿命仅约 10⁻¹³ 秒，不能被分离。'
  },
  '中间体': {
    term: '中间体',
    en: 'Intermediate',
    analogy: '两座山峰之间的小山谷，反应可以在这里短暂喘一口气再翻下一座山。',
    chemistry: '多步反应中位于两个过渡态之间的局部能量极小值物种（如碳正离子、四面体中间体、σ-络合物），可短暂存在。'
  },
  '活化能': {
    term: '活化能',
    en: 'Activation Energy (Ea)',
    analogy: '推石头翻过山头所需的“起跳高度”；山越矮，反应越快；催化剂就是来挖山洞降山高的！',
    chemistry: '反应物到达过渡态所需克服的能量势垒（Ea）；Ea 越小，反应速率越快。'
  },
  '离去基团': {
    term: '离去基团',
    en: 'Leaving Group (LG)',
    analogy: '带着一对电子“体面辞职”的原子或基团——辞职后自己越稳（如 Br⁻、H₂O），就越容易走。',
    chemistry: '在取代或消去反应中携带成键电子对离去的原子或原子团；弱碱（共轭酸越强）通常是更好的离去基团。'
  },
  '空间位阻': {
    term: '空间位阻',
    en: 'Steric Hindrance',
    analogy: '门口挤满了三个胖胖的保镖（大基团），外面的人根本挤不进去偷袭！',
    chemistry: '分子中体积较大的取代基在空间上造成的排斥与阻挡效应，会显著抑制 SN2 背面进攻。'
  },
  '瓦尔登翻转': {
    term: '瓦尔登翻转',
    en: 'Walden Inversion',
    analogy: '刮大风时雨伞啪一下翻到另一侧！亲核试剂沿离去基团的 180° 背面进攻，会把中心碳上原有三个基团经近似共面过渡态翻向另一侧。',
    chemistry: 'SN2 反应中亲核试剂沿离去基团 180° 背面进攻，导致手性中心发生构型翻转（是否由 R 变为 S 需按 CIP 优先序规则重新判定）。'
  },
  '外消旋化': {
    term: '外消旋化',
    en: 'Racemization',
    analogy: '在理想自由平面碳正离子条件下，正反两面差不多一样好进，手性底物产物趋于左手套和右手套接近各半。',
    chemistry: 'SN1 经由自由平面 sp² 碳正离子中间体时，亲核试剂从两侧进攻概率相近，产物趋于 1:1 外消旋化（实际反应常因紧密离子对短暂遮蔽正面而呈不完全外消旋）。'
  },
  '反式共平面': {
    term: '反式共平面',
    en: 'Anti-periplanar (180°)',
    analogy: '要踢掉的溴和要抓走的氢必须一上一下成 180° 直线排好队，电子才能顺畅倒过来变成双键。',
    chemistry: 'E2 协同消去反应的立体电子要求：β-C–H 键与 α-C–LG 键处于同一平面且二面角为 180°，便于轨道重叠形成 π 键。'
  },
  '扎伊采夫规则': {
    term: '扎伊采夫规则',
    en: 'Zaitsev\'s Rule',
    analogy: '消去成双键时，优先挑“左右挂着更多碳伙伴”的双键，因为这样的双键最稳固。',
    chemistry: '消去反应生成烯烃时，优先脱去含氢较少的 β-碳上的氢，得到取代基更多、热力学更稳定的主要烯烃产物。'
  },
  '羰基': {
    term: '羰基',
    en: 'Carbonyl Group (C=O)',
    analogy: '碳和氧用两双手拉在一起，但氧太贪电子，把电子拉走一大半，留给碳一个大大的 δ+ 靶心。',
    chemistry: '由碳氧双键（C=O）构成的核心官能团，广泛存在于醛、酮、羧酸、酯中，具有强偶极性与平面 sp² 几何构型。'
  },
  '四面体中间体': {
    term: '四面体中间体',
    en: 'Tetrahedral Intermediate',
    analogy: '原本扁平的羰基碳又拉了一只新朋友的手，四个基团挤成一个立体金字塔，随后再踢走最容易离开的那一个。',
    chemistry: '亲核试剂进攻 sp² 羰基碳后形成的短暂 sp³ 四面体中间体，是羧酸衍生物加成-消除（亲核酰基取代）的关键桥梁。'
  },
  '质子': {
    term: '质子',
    en: 'Proton (H⁺)',
    analogy: '把唯一一颗电子交出去、光着身子带正电的氢原子，酸溶液里到处都是它！',
    chemistry: '失去电子的氢离子 H⁺；在酸催化反应中常先结合到氧原子上（质子化）以活化羰基或制造更好的离去基团。'
  },
  '芳香性': {
    term: '芳香性',
    en: 'Aromaticity',
    analogy: '苯环 6 个碳把 6 颗 π 电子合成一个首尾相连的超级护盾，能量极低、格外稳定，轻易不愿被破坏。',
    chemistry: '符合休克尔规则（4n+2 个离域 π 电子的平面共轭环）所带来的额外热力学稳定性，使苯环倾向于“易取代、难加成”。'
  },
  'σ-络合物': {
    term: 'σ-络合物',
    en: 'Sigma Complex (Arenium Ion)',
    analogy: '苯环护盾被强亲电体撞开缺口后的非芳香中间体：C1 变为四面体，剩余 5 个 sp² 碳共享 4 颗 π 电子，主要正电荷分布在 C2、C4、C6（共振同时离域，并非轮流切换）。',
    chemistry: '芳香亲电取代中亲电体进攻苯环后形成的非芳香性共振杂化体：C1 为 sp³ 中心，其余 5 个 sp² 碳组成 4π 电子共轭片段，三个主要共振极限式的形式正电荷位于进攻位点的两个邻位与一个对位。'
  }
};

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const SORTED_TERM_KEYS = Object.keys(GLOSSARY_TERMS).sort((a, b) => b.length - a.length);
const TERM_REGEX = new RegExp(
  SORTED_TERM_KEYS.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'),
  'g'
);

/**
 * Safely converts plain text into HTML with clickable micro-dictionary terms underlined.
 */
export function annotateGlossaryText(text) {
  const safe = escapeHtml(text);
  return safe.replace(TERM_REGEX, match => {
    return `<button type="button" class="glossary-term" data-term="${escapeHtml(match)}" title="点击查看「${escapeHtml(match)}」零基础解释">${match}</button>`;
  });
}

function closePopover() {
  const root = document.getElementById('popover-root');
  if (root) root.innerHTML = '';
}

function mountFloatingPopover(html, anchorRect) {
  const root = document.getElementById('popover-root');
  if (!root) return null;
  root.innerHTML = `
    <div class="popover-backdrop" id="active-popover-backdrop"></div>
    <div class="floating-popover" id="active-floating-popover" role="dialog" aria-modal="false">
      ${html}
    </div>
  `;
  const backdrop = document.getElementById('active-popover-backdrop');
  const pop = document.getElementById('active-floating-popover');
  backdrop.addEventListener('click', closePopover);
  const closeBtn = pop.querySelector('.popover-close');
  if (closeBtn) closeBtn.addEventListener('click', closePopover);

  // Position cleanly within viewport
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const rect = pop.getBoundingClientRect();
  let left = (vw - rect.width) / 2;
  let top = vh - rect.height - 20;

  if (anchorRect && vw > 640) {
    left = Math.min(Math.max(12, anchorRect.left + anchorRect.width / 2 - rect.width / 2), vw - rect.width - 12);
    if (anchorRect.bottom + rect.height + 16 < vh) {
      top = anchorRect.bottom + 10;
    } else if (anchorRect.top - rect.height - 16 > 64) {
      top = anchorRect.top - rect.height - 10;
    } else {
      top = Math.max(72, (vh - rect.height) / 2);
    }
  } else {
    top = Math.max(76, Math.min(vh - rect.height - 18, (vh - rect.height) / 2));
  }

  pop.style.left = `${Math.round(left)}px`;
  pop.style.top = `${Math.round(top)}px`;
  return pop;
}

export function showGlossaryPopover(termKey, anchorEl, audioEngine) {
  const item = GLOSSARY_TERMS[termKey];
  if (!item) return;
  const anchorRect = anchorEl ? anchorEl.getBoundingClientRect() : null;
  const html = `
    <div class="popover-head">
      <div>
        <div class="popover-title">${escapeHtml(item.term)}</div>
        <div class="popover-en">${escapeHtml(item.en)}</div>
      </div>
      <button type="button" class="popover-close" aria-label="关闭">✕</button>
    </div>
    <div class="popover-section">
      <strong>🌱 零基础比喻：</strong>${escapeHtml(item.analogy)}
    </div>
    <div class="popover-section">
      <strong>📘 化学含义：</strong>${escapeHtml(item.chemistry)}
    </div>
    <div style="margin-top: 10px; display:flex; justify-content:flex-end;">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-pop-speak">🔊 朗读解释</button>
    </div>
  `;
  const pop = mountFloatingPopover(html, anchorRect);
  if (pop && audioEngine) {
    pop.querySelector('#btn-pop-speak')?.addEventListener('click', () => {
      audioEngine.speakFallback(`${item.term}。${item.analogy} ${item.chemistry}`);
    });
  }
}

export function showAtomPopover(atom, anchorRect, mode, audioEngine) {
  const elInfo = ELEMENTS[atom.el] || {
    symbol: atom.el,
    nameZh: atom.label || atom.el,
    nameEn: atom.el,
    hands: atom.hands ?? '?',
    color: '#475569',
    textColor: '#FFFFFF',
    electronegativity: '—',
    beginnerTip: '参与本次反应的关键原子。'
  };

  let chargeStatus = '电中性（收支平衡）';
  if (atom.charge === '+') chargeStatus = '带正电荷 (+) · 极度缺电子';
  else if (atom.charge === '-') chargeStatus = '带负电荷 (-) · 富电子';
  else if (atom.charge === '•') chargeStatus = '含单电子 (•) · 活泼自由基';
  else if (atom.partial === 'δ+') chargeStatus = '部分正电 (δ+) · 电子被拉走，缺电子';
  else if (atom.partial === 'δ-') chargeStatus = '部分负电 (δ-) · 电子更偏近它，富电子';

  const currentHands = atom.hands !== undefined ? atom.hands : elInfo.hands;
  const html = `
    <div class="popover-head">
      <div class="popover-title">
        <span style="width:28px;height:28px;border-radius:50%;display:inline-grid;place-items:center;background:${elInfo.color};color:${elInfo.textColor};border:1.5px solid rgba(100,116,139,0.4);font-size:0.85rem;">${escapeHtml(atom.label || atom.el)}</span>
        <span>${escapeHtml(elInfo.nameZh)}原子</span>
        <span class="popover-en">${escapeHtml(elInfo.nameEn)}</span>
      </div>
      <button type="button" class="popover-close" aria-label="关闭">✕</button>
    </div>
    <div class="popover-pill-row">
      <span class="mini-pill">通常 ${elInfo.hands} 只手 · 当前 ${currentHands} 键</span>
      <span class="mini-pill">${escapeHtml(chargeStatus)}</span>
    </div>
    ${atom.role ? `<div class="popover-section"><strong>🎯 本步角色：</strong>${escapeHtml(atom.role)}</div>` : ''}
    <div class="popover-section">
      <strong>💡 一句话读懂：</strong>${escapeHtml(atom.hint || elInfo.beginnerTip)}
    </div>
    ${mode === 'beginner' ? `<div class="popover-section" style="color:var(--text-muted);font-size:0.8rem;">🌱 零基础档案：${escapeHtml(elInfo.beginnerTip)}</div>` : ''}
    <div style="margin-top: 10px; display:flex; justify-content:flex-end;">
      <button type="button" class="btn btn-secondary btn-sm" id="btn-atom-speak">🔊 语音听解</button>
    </div>
  `;
  const pop = mountFloatingPopover(html, anchorRect);
  if (pop && audioEngine) {
    pop.querySelector('#btn-atom-speak')?.addEventListener('click', () => {
      audioEngine.speakFallback(`${elInfo.nameZh}原子，${chargeStatus}。${atom.role ? '在这一步它扮演' + atom.role + '。' : ''}${atom.hint || elInfo.beginnerTip}`);
    });
  }
}

export function openGlossaryDrawerModal(audioEngine) {
  const modalRoot = document.getElementById('modal-root');
  if (!modalRoot) return;

  const renderTerms = (query = '') => {
    const q = query.trim().toLowerCase();
    const entries = Object.values(GLOSSARY_TERMS).filter(t =>
      !q ||
      t.term.toLowerCase().includes(q) ||
      t.en.toLowerCase().includes(q) ||
      t.analogy.toLowerCase().includes(q)
    );
    return entries.map(t => `
      <div class="glossary-card">
        <div class="glossary-card-head">
          <strong>${escapeHtml(t.term)} <small style="color:var(--text-muted);font-weight:500;">${escapeHtml(t.en)}</small></strong>
          <button type="button" class="btn btn-ghost btn-sm" data-speak-term="${escapeHtml(t.term)}" title="朗读">🔊</button>
        </div>
        <p><strong>🌱 通俗：</strong>${escapeHtml(t.analogy)}</p>
        <p><strong>📘 化学：</strong>${escapeHtml(t.chemistry)}</p>
      </div>
    `).join('') || '<p style="color:var(--text-muted);">未找到匹配词条，试试搜索“电子”“碳正离子”或“弯箭头”。</p>';
  };

  modalRoot.innerHTML = `
    <div class="modal-backdrop" id="glossary-modal-backdrop">
      <div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="glossary-modal-title">
        <div class="modal-header">
          <div>
            <h2 id="glossary-modal-title">📖 零基础有机化学词典 & 元素速查</h2>
            <small style="color:var(--text-muted);">不懂就查，点击任意词条即可听语音解释</small>
          </div>
          <button type="button" class="icon-btn icon-only" id="glossary-modal-close" aria-label="关闭">✕</button>
        </div>
        <div class="modal-body">
          <div style="margin-bottom:16px;">
            <h3 style="margin:0 0 10px;font-size:0.95rem;">🧱 6 大高频主角原子“手数”速记</h3>
            <div class="element-cards-grid">
              ${['C', 'H', 'O', 'N', 'Cl', 'Br'].map(sym => {
                const e = ELEMENTS[sym];
                return `
                  <div class="element-block-card" style="cursor:default;">
                    <div class="el-sphere" style="background:${e.color};color:${e.textColor};border:1.5px solid rgba(100,116,139,0.35);">${e.symbol}</div>
                    <strong>${e.nameZh} (${e.nameEn})</strong>
                    <div class="hands-dots">${Array(e.hands).fill('<span class="hand-dot"></span>').join('')}</div>
                    <small style="color:var(--text-muted);">${e.hands} 只手（${e.hands} 根键）</small>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <h3 style="margin:14px 0 8px;font-size:0.95rem;">🔍 机理高频术语（共 ${Object.keys(GLOSSARY_TERMS).length} 条）</h3>
          <input type="search" class="text-input glossary-search" id="glossary-search-input" placeholder="输入关键词搜索，例如：亲核、自由基、马氏规则、雨伞…">
          <div class="glossary-grid" id="glossary-grid-list">
            ${renderTerms('')}
          </div>
        </div>
      </div>
    </div>
  `;

  const close = () => { modalRoot.innerHTML = ''; };
  document.getElementById('glossary-modal-close')?.addEventListener('click', close);
  document.getElementById('glossary-modal-backdrop')?.addEventListener('click', e => {
    if (e.target.id === 'glossary-modal-backdrop') close();
  });

  const searchInput = document.getElementById('glossary-search-input');
  const grid = document.getElementById('glossary-grid-list');
  searchInput?.addEventListener('input', () => {
    grid.innerHTML = renderTerms(searchInput.value);
  });

  grid?.addEventListener('click', e => {
    const btn = e.target.closest('[data-speak-term]');
    if (!btn || !audioEngine) return;
    const item = GLOSSARY_TERMS[btn.dataset.speakTerm];
    if (item) audioEngine.speakFallback(`${item.term}。${item.analogy}`);
  });
}
