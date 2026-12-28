/**
 * Organic Chemistry Reaction Mechanisms Interactive Lab
 * Foundation Modules:
 *  - Module -1 (blocks): 零基础原子积木入门馆
 *  - Module  0 (warmup): 有机机理的通用语言
 */

export const FOUNDATION_MODULES = [
  {
    id: 'blocks',
    order: -1,
    badge: '启蒙馆',
    category: '零基础启蒙',
    difficulty: 0,
    title: '零基础原子积木入门馆',
    titleEn: 'Atom Building Blocks (Zero-Basis)',
    equation: 'C(4手) · N(3手) · O(2手) · H/Cl/Br(1手)',
    analogy: '把原子当成自带几只手的积木小人，手拉手就是化学键',
    duration: '3 分钟',
    hasBlocksLab: true,
    summary: {
      beginner: '就算从没上过化学课也没关系！把每个原子想象成自带固定只数手臂的积木小人，拉起手就能拼出千变万化的分子。',
      highschool: '掌握有机分子最底层的构筑法则：常见主族元素的成键数、单键与双键的电子共享、极性键的电荷偏向，以及结构展开式与简写式的转换。',
      pro: '基于八隅体规则与电负性差异，建立中性有机原子的价键数、孤对电子分布、键偶极矩（δ+/δ-）以及简写结构式向电子推动语言过渡的基础框架。'
    },
    keyTakeaways: [
      '记住口诀“碳四、氮三、氧二、氢氯溴一”：中性原子的“手数”就是它形成的共价键条数。',
      '两个原子拉起一双手是单键（共享 1 对电子），拉起两双手是双键（共享 2 对电子，含较活泼的 π键）。',
      '原子间拉手也会“拔河”：吸电子能力强的一端带微弱负电（δ-），另一端带微弱正电（δ+）。',
      '简写式（如 CH₃Br）只是把氢原子折叠收纳，展开后碳依然牢牢伸出 4 只手；弯箭头则是电子搬家的路标。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 8, y: 76, label: '孤立原子', labelEn: 'Free Atoms' },
        { x: 48, y: 44, label: '靠近拉手', labelEn: 'Bond Forming' },
        { x: 92, y: 20, label: '稳定分子', labelEn: 'Stable Molecule' }
      ],
      activationEnergyLabel: '成键释能',
      deltaHLabel: '成键后能量更低更稳定'
    },
    scene3d: {
      id: 'blocks',
      title: '3D 原子积木与立体骨架',
      caption: '拖动旋转 3D 模型，看看甲烷（CH₄）正四面体与乙烯平面结构：纸面上的线条在真实世界里是有立体角度的！',
      stepProgressMap: [0.0, 0.35, 0.7, 1.0]
    },
    steps: [
      {
        id: 'blocks-s1',
        title: '6 大主角原子与“手数”规律',
        titleEn: 'Six Core Organic Atoms & Their Hands',
        energyX: 12,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 155, y: 148, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '万能骨架核心（4 只手）',
              hint: '碳原子天生自带 4 只手，能向上下左右同时连接 4 个伙伴，是搭建所有有机分子大骨架的“总工程师”。',
              hands: 4, opacity: 1
            },
            {
              id: 'n1', el: 'N', x: 380, y: 148, label: 'N',
              charge: '', partial: '', lonePairs: ['top'],
              role: '三手连接件（3 只手 + 1 对孤对电子）',
              hint: '氮原子通常伸出 3 只手与别人连接，头顶还藏着 1 对属于自己的孤对电子，像揣着一对备用电子。',
              hands: 3, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 605, y: 148, label: 'O',
              charge: '', partial: '', lonePairs: ['top', 'bottom'],
              role: '桥梁原子（2 只手 + 2 对孤对电子）',
              hint: '氧原子有 2 只手（比如水分子 H–O–H），身边还自带 2 对孤对电子，拉电子的力气很大。',
              hands: 2, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 155, y: 278, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '轻巧端帽（1 只手）',
              hint: '氢原子个头最小，只有 1 只手，像乐高积木最外侧的小圆帽，用来把碳多余的手牵满。',
              hands: 1, opacity: 1
            },
            {
              id: 'cl1', el: 'Cl', x: 380, y: 278, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '卤素封口（1 只手 + 3 对孤对电子）',
              hint: '氯原子只伸出 1 只手成键，身边围着 3 对孤对电子，抢电子的能力很强。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 605, y: 278, label: 'Br',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '易离开的卤素（1 只手 + 3 对孤对电子）',
              hint: '溴原子和氯一样只有 1 只手、3 对孤对电子，但体型更大，反应时常作为爽快的离去基团离开。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [],
          annotations: [
            { x: 380, y: 40, text: '有机化学 6 大主角：记住每位原子的“手数” = 正常成键数', tone: 'info' },
            { x: 380, y: 368, text: '口诀：碳 4 · 氮 3 · 氧 2 · 氢 / 氯 / 溴 都是 1（点一点任意原子查看探针！）', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 155, y: 148, r: 44, color: 'rgba(71,85,105,0.13)', label: '碳 C · 4只手' },
            { x: 380, y: 148, r: 44, color: 'rgba(59,130,246,0.12)', label: '氮 N · 3只手' },
            { x: 605, y: 148, r: 44, color: 'rgba(239,68,68,0.12)', label: '氧 O · 2只手' },
            { x: 155, y: 278, r: 40, color: 'rgba(148,163,184,0.14)', label: '氢 H · 1只手' },
            { x: 380, y: 278, r: 44, color: 'rgba(34,197,94,0.12)', label: '氯 Cl · 1只手' },
            { x: 605, y: 278, r: 44, color: 'rgba(180,83,9,0.13)', label: '溴 Br · 1只手' }
          ]
        },
        narration: {
          beginner: '欢迎来到原子积木馆！你不需要背整张元素周期表，只要认识这六位主角和它们的天生手数：碳有四只手，氮有三只手，氧有两只手，氢、氯、溴都只有一只手。',
          highschool: '有机化合物看似种类繁多，核心骨架其实主要由碳、氮、氧、氢和卤素构成。中性状态下它们满足固定的共价键数规律：碳四键、氮三键、氧二键，氢和氯溴各一价。',
          pro: '有机反应的主角集中在第二周期与卤素主族元素。遵循八隅体规则，中性态成键数与孤对电子数互补：碳四键零孤对，氮三键一孤对，氧二键两孤对，卤素一键三孤对。'
        },
        checkpoint: {
          id: 'cp-blocks-1',
          type: 'click-atom',
          prompt: '小试身手：在这 6 个原子积木里，哪一个是天生拥有“4 只手”、最擅长搭建有机大骨架的主角？请直接点击画布上的它！',
          targetAtomIds: ['c1'],
          hints: [
            '想想口诀里的第一个字：“碳四、氮三、氧二、氢氯溴一”。',
            '看看左上角那位没有孤对电子、需要靠 4 只手连接四面八方的深灰色原子。',
            '点击左上角标着 C 的碳原子积木即可！'
          ],
          successText: '太棒了！碳原子（C）天生拥有 4 只手，正是有机化学千变万化的超级乐高核心！'
        }
      },
      {
        id: 'blocks-s2',
        title: '单键是一双手，双键是两双手',
        titleEn: 'Single Bonds vs. Double Bonds',
        energyX: 38,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 200, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷中心碳（4 根单键）',
              hint: '这个碳伸出 4 只手，分别和 4 个氢原子各拉起一双手，一共 4 根单键。',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 200, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '上方氢原子',
              hint: '和碳拉起一双手（共享 1 对电子），自己的 1 只手已经牵满。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 200, y: 302, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '下方氢原子',
              hint: '每根短横线就是一条单键，代表双方共用 1 对电子。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 108, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '左侧氢原子',
              hint: '氢原子只有 1 只手，所以永远只连一根单键。',
              hands: 1, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 292, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '右侧氢原子',
              hint: '四个氢把碳的 4 只手全牵满，组成最简单的有机物——甲烷（天然气主要成分）。',
              hands: 1, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 475, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯左侧双键碳',
              hint: '数数它的手：右边和另一个碳拉了 2 只手（双键），左边和 2 个氢各拉 1 只手，总共依然是 2 + 1 + 1 = 4 只手！',
              hands: 4, opacity: 1
            },
            {
              id: 'c3', el: 'C', x: 585, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯右侧双键碳',
              hint: '同样是 4 只手！双键里多出来的那双手叫 π键，比较容易打开去抓新伙伴。',
              hands: 4, opacity: 1
            },
            {
              id: 'h5', el: 'H', x: 410, y: 132, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯氢原子',
              hint: '通过一根单键连在左侧碳上，手数刚好为 1。',
              hands: 1, opacity: 1
            },
            {
              id: 'h6', el: 'H', x: 410, y: 288, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯氢原子',
              hint: '乙烯分子一共 2 个碳、4 个氢，写作 C₂H₄。',
              hands: 1, opacity: 1
            },
            {
              id: 'h7', el: 'H', x: 650, y: 132, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯氢原子',
              hint: '水果催熟剂就是乙烯！它的双键非常活泼。',
              hands: 1, opacity: 1
            },
            {
              id: 'h8', el: 'H', x: 650, y: 288, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '乙烯氢原子',
              hint: '虽然连着双键碳，但氢自己还是只伸出 1 只手。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-m-1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-m-2', from: 'c1', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-m-3', from: 'c1', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-m-4', from: 'c1', to: 'h4', order: 1, style: 'solid', highlight: false },
            { id: 'b-e-cc', from: 'c2', to: 'c3', order: 2, style: 'solid', highlight: true },
            { id: 'b-e-1', from: 'c2', to: 'h5', order: 1, style: 'solid', highlight: false },
            { id: 'b-e-2', from: 'c2', to: 'h6', order: 1, style: 'solid', highlight: false },
            { id: 'b-e-3', from: 'c3', to: 'h7', order: 1, style: 'solid', highlight: false },
            { id: 'b-e-4', from: 'c3', to: 'h8', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '每根共价键 = 双方各出 1 颗电子凑成 1 对电子（拉起一双手）', tone: 'info' },
            { x: 380, y: 368, text: '双键（C=C）拉起两双手（4 颗电子），但数一数每个碳总计依然严格是 4 只手！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 200, y: 210, r: 108, color: 'rgba(16,185,129,0.09)', label: '甲烷 CH₄（4根单键）' },
            { x: 530, y: 210, r: 112, color: 'rgba(99,102,241,0.10)', label: '乙烯 C₂H₄（双键=两双手）' }
          ]
        },
        narration: {
          beginner: '两个原子各伸出一只手紧紧握住，就是一根单键，就像左边的甲烷，碳用四只手拉着四个氢。如果两个碳一下拉起两双手，就是右边的双键，虽然变成双线，每个碳总共依然是四只手。',
          highschool: '两个原子通过共用一对电子形成一根共价键，称为单键。右边的乙烯分子中，两个碳原子共用两对电子形成碳碳双键，其中多出的一根是 π键，电子云更暴露，更容易发生反应。',
          pro: '甲烷中的四根单键均为 σ 键，键电子定域于核间连线；而乙烯中的碳碳双键由一根 σ 键和一根 π键组成。π 轨道重叠程度较小、能量较高，是烯烃加成反应的主要电子源。'
        },
        checkpoint: null
      },
      {
        id: 'blocks-s3',
        title: '正负相吸的磁铁法则（δ+ 与 δ-）',
        titleEn: 'Magnetic Attraction: Partial Charges δ+ and δ-',
        energyX: 68,
        stage: {
          atoms: [
            {
              id: 'h4', el: 'H', x: 115, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '氢氧根上的氢',
              hint: '和氧原子一起组成带负电的氢氧根（OH⁻）。',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 200, y: 210, label: 'O',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '富电子的负电磁铁（OH⁻）',
              hint: '氧原子带着明显的负电荷和 3 对孤对电子，像一块富电子磁铁，天然被带正电的原子吸引！',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 420, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '微弱正电中心（δ+）',
              hint: '因为右边的溴把共用电子拉走了不少，这个碳变得有点“缺电子”，带上微弱正电 δ+！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 420, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基氢原子',
              hint: '碳和氢抢电子的力气差不多，C–H 键几乎没有偏斜。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 345, y: 278, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基氢原子',
              hint: '和碳连成普通单键，稳稳站在一旁。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 468, y: 292, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基氢原子',
              hint: '三个氢连在碳上，构成了常见的甲基（CH₃–）。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 560, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '爱抢电子的大力士（δ-）',
              hint: '溴吸引电子的本领比碳强，拔河把电子云拉向自己，因此带上微弱负电 δ-。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-oh', from: 'h4', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-c-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c-br', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '电子拔河：溴把电子拉向自己带 δ-（微负），碳电子变少带 δ+（微正）', tone: 'warn' },
            { x: 380, y: 368, text: '正负相吸的磁铁法则：带负电的富电子伙伴（OH⁻），天然会被带 δ+ 的碳吸引！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 200, y: 210, r: 44, color: 'rgba(59,130,246,0.16)', label: '富电子 (-)' },
            { x: 420, y: 210, r: 42, color: 'rgba(239,68,68,0.14)', label: '缺电子 (δ+)' },
            { x: 560, y: 210, r: 46, color: 'rgba(59,130,246,0.14)', label: '电子偏密 (δ-)' }
          ]
        },
        narration: {
          beginner: '不同的原子拉手时，其实也在悄悄拔河！右边的溴力气大，把电子拉向自己，让自己带上一点点负电，旁边的碳就带上一点点正电。就像磁铁正负相吸，左边带负电的氢氧根一眼就会盯上带正电的碳！',
          highschool: '当两个不同原子成键时，电负性更强的溴会把共用电子对拉向自己，形成极性键。溴端显部分负电荷 δ-，碳端显部分正电荷 δ+。异性电荷相吸，正是极性有机反应发生的原动力。',
          pro: 'C–Br 极性键的偶极诱导效应使碳中心呈现部分正电性（δ+），降低了 C–Br 反键轨道能量；富电子的 OH⁻ 因此通过静电引力与轨道相互作用，被精准定向到碳亲电中心。'
        },
        checkpoint: {
          id: 'cp-blocks-2',
          type: 'click-atom',
          prompt: '磁铁法则实战：溴把共用电子拉走了，导致 CH₃Br 中哪个原子变得“缺电子”而带上 δ+，最容易吸引左边带负电的 OH⁻？请直接点击它！',
          targetAtomIds: ['c1'],
          hints: [
            '记住“同性相斥、异性相吸”：负电（-）会去寻找带正电（δ+）的原子。',
            '在右边分子里，溴带 δ-，和溴拔河输掉电子的那位邻居带 δ+。',
            '点击中间标着 δ+ 的碳原子（C）！'
          ],
          successText: '找得太准了！带 δ+ 的碳原子就是整个分子的“缺电子靶心”，后面很多反应都会围着它转！'
        }
      },
      {
        id: 'blocks-s4',
        title: '展开式 vs 简写式（CH₃Br）与弯箭头路标',
        titleEn: 'Expanded vs. Condensed Formulas & Curved Arrow',
        energyX: 92,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 195, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '展开式中的碳（4 只手全可见）',
              hint: '把 3 个氢和 1 个溴全部展开画出来，一眼数清碳的 4 只手。',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 195, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '展开的氢',
              hint: '和右边简写式 CH₃ 里的 3 个氢是完全一样的原子。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 105, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '展开的氢',
              hint: '化学家为了省纸省时间，常把连在同一个碳上的氢合起来写。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 195, y: 302, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '展开的氢',
              hint: '三个氢折叠收纳后，就写作 CH₃。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 308, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '展开式中的溴',
              hint: '左图和右图代表的是同一个溴甲烷分子！',
              hands: 1, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 495, y: 210, label: 'CH₃',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '简写甲基（折叠了 3 个 H）',
              hint: 'CH₃ 表示 1 个碳拉着 3 个氢，再加上右边这根连着溴的手，一共还是 3 + 1 = 4 只手！',
              hands: 4, opacity: 1
            },
            {
              id: 'br2', el: 'Br', x: 625, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '准备接走电子的溴',
              hint: '这根弯箭头预告了下一课的主角：它标出化学键里的电子往溴原子方向搬家！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-exp-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-exp-h2', from: 'c1', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-exp-h3', from: 'c1', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-exp-br', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: false },
            { id: 'b-cond-br', from: 'c2', to: 'br2', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '展开式（左）与简写式 CH₃–Br（右）完全等价：只是把 3 个氢折叠进 CH₃', tone: 'success' },
            { x: 380, y: 368, text: '路标预告：红色的弯箭头表示“电子搬家的方向”，下一课我们将彻底掌握它！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-blocks-preview',
              type: 'full',
              from: { bondId: 'b-cond-br', offset: [0, -6] },
              to: { atomId: 'br2', offset: [-14, -22] },
              bend: -50,
              label: '弯箭头 = 电子搬家路线'
            }
          ],
          halos: [
            { x: 205, y: 210, r: 118, color: 'rgba(16,185,129,0.08)', label: '展开式：4只手全画出来' },
            { x: 560, y: 210, r: 105, color: 'rgba(244,63,94,0.08)', label: '简写式 CH₃–Br + 弯箭头' }
          ]
        },
        narration: {
          beginner: '如果每次都把所有氢原子一只手一只手画出来，画板很快就会挤满。所以科学家发明了折叠简写法：把连在碳上的三个氢打包写成 CH₃。右边那道红色弯箭头，就是用来指路“电子往哪儿搬家”的导航标！',
          highschool: '左边的结构展开式和右边的结构简式 CH₃Br 表示的是同一个分子。习惯简写后，我们就能把注意力集中在真正断裂和生成的化学键上，并用弯箭头清晰追踪电子的去向。',
          pro: '结构简式通过折叠非反应性 C–H 键突出官能团与反应位点。配合表示电子对迁移的弯箭头，即可将复杂的分子转化精准浓缩为电子重排过程，为后续机理推导做好准备。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-blocks-1',
        question: '记住“原子积木手数”口诀：在正常的电中性有机分子里，碳（C）、氮（N）、氧（O）、氢（H）各自有几只手（共价键）？',
        options: [
          'C: 4 只手，N: 3 只手，O: 2 只手，H: 1 只手',
          'C: 2 只手，N: 3 只手，O: 4 只手，H: 1 只手',
          'C: 4 只手，N: 4 只手，O: 2 只手，H: 2 只手',
          '所有原子都一样，统一只有 2 只手'
        ],
        correctIndex: 0,
        hints: [
          '回忆一下启蒙馆的顺口溜：“碳四、氮三、氧二、氢氯溴一”。',
          '水是 H–O–H，说明氧有 2 只手；甲烷是 CH₄，说明碳有 4 只手。'
        ],
        explanation: '碳（4）、氮（3）、氧（2）、氢与卤素（1）是有机化学最核心的成键数规律，几乎能帮你一眼检查出任何分子画得对不对！'
      },
      {
        id: 'q-blocks-2',
        question: '在乙烯（CH₂=CH₂）分子中，两个碳原子之间连着一根双键，那么每个碳原子总共伸出了几只手？双键里共享了几颗电子？',
        options: [
          '每个碳总共 4 只手；双键共享 4 颗电子（2 对电子）',
          '每个碳总共 3 只手；双键共享 2 颗电子（1 对电子）',
          '每个碳总共 5 只手；双键共享 4 颗电子（2 对电子）',
          '每个碳总共 2 只手；双键共享 1 颗电子'
        ],
        correctIndex: 0,
        hints: [
          '一根单键代表 1 只手和 1 对电子（2 颗电子），双键就是两双手。',
          '双键占了 2 只手，再加上连着 2 个氢的 2 只手，加起来还是 4 只手！'
        ],
        explanation: '双键相当于两个碳拉起两双手（共 2 对、4 颗电子），再加上各自牵着 2 个氢，每个碳的总手数依然严格遵守 4 键规则。'
      },
      {
        id: 'q-blocks-3',
        question: '在溴甲烷（CH₃–Br）中，由于溴（Br）吸引电子的力气比碳（C）大，这根极性键两端的电荷分布是怎样的？',
        options: [
          '碳带微弱正电（δ+），溴带微弱负电（δ-）',
          '碳带微弱负电（δ-），溴带微弱正电（δ+）',
          '碳和溴都带正电（δ+）',
          '电子完全均匀分布，两端没有任何电性差异'
        ],
        correctIndex: 0,
        hints: [
          '电子本身带负电！谁把电子拉得离自己更近，谁就更偏负电（δ-）。',
          '溴拔河力气大把电子拉向自己，所以溴带 δ-，被拉走电子的碳自然带 δ+。'
        ],
        explanation: '电子带负电。溴的电负性大于碳，把成键电子云拉向溴一侧，使溴呈 δ-，而碳因电子偏稀呈 δ+，成为吸引富电子伙伴的靶心。'
      },
      {
        id: 'q-blocks-4',
        question: '看到简写式 CH₃–OH（甲醇）时，把氢全部展开，里面的碳原子和氧原子各自连着几根键？',
        options: [
          '碳连着 4 根键（3 个 H + 1 个 O），氧连着 2 根键（1 个 C + 1 个 H）',
          '碳连着 1 根键，氧连着 1 根键',
          '碳连着 3 根键，氧连着 3 根键',
          '碳连着 4 根键，氧连着 4 根键'
        ],
        correctIndex: 0,
        hints: [
          'CH₃ 表示这个碳藏着 3 个氢，右边还连着 1 个氧。',
          'OH 表示氧左边连着碳，右边还连着 1 个氢。'
        ],
        explanation: '简写式只是折叠了氢原子：CH₃–OH 展开后碳连 3 个 H 和 1 个 O 共 4 键，氧连 1 个 C 和 1 个 H 共 2 键，完全符合“碳四氧二”！'
      }
    ]
  },
  {
    id: 'warmup',
    order: 0,
    badge: '热身课',
    category: '高一衔接',
    difficulty: 1,
    title: '有机机理的通用语言',
    titleEn: 'Curved Arrows, Polarity & Reagents',
    equation: 'Nu:⁻ (富电子) → E⁺ (缺电子)',
    analogy: '富电子找穷电子：弯箭头就是电子搬家的导航路线',
    duration: '4 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '所有有机反应其实都在讲同一个故事：电子从多的地方搬家到少的地方。学会辨认全箭头、鱼钩箭头和亲核/亲电阵营，你就拿到了通关密码。',
      highschool: '系统区分共价键的异裂与均裂、双电子全箭头与单电子鱼钩箭头、亲核试剂与亲电试剂，并用 H₂O + H⁺ → H₃O⁺ 完成首次规范电子推动演练。',
      pro: '构建极性反应与自由基反应的统一电子推动语法：明确键偶极与断键模式（异裂 2e⁻ vs 均裂 1e⁻），规范从孤对电子/成键轨道向空轨道/反键轨道绘制弯箭头。'
    },
    keyTakeaways: [
      '极性键（如 C(δ+)–Br(δ-)）因电负性差产生局部正负电中心，指明了反应发生的位置。',
      '异裂（强者拿走整对电子，生成离子）画双钩全箭头（2e⁻）；均裂（各拿一颗单电子，生成自由基）画单钩鱼钩箭头（1e⁻）。',
      '亲核试剂（Nu:）富电子（带负电、孤对电子或 π键），主动进攻缺电子的亲电试剂（E⁺）。',
      '弯箭头铁律：箭尾必须从电子源（孤对电子或化学键）出发，指向电子目的地，并始终保持原子与电荷守恒。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 8, y: 58, label: 'H₂O + H⁺', labelEn: 'Reactants' },
        { x: 48, y: 68, label: '质子转移 ‡', labelEn: 'Proton Transfer TS', isTS: true },
        { x: 92, y: 22, label: 'H₃O⁺', labelEn: 'Hydronium' }
      ],
      activationEnergyLabel: '极低活化能 Ea',
      deltaHLabel: '放热（瞬间完成）'
    },
    scene3d: {
      id: 'warmup',
      title: '3D 极性电子云与水合质子化',
      caption: '旋转观察极性键偶极方向，以及水分子（H₂O）用孤对电子抓取 H⁺ 生成三角锥形 H₃O⁺ 的空间过程。',
      stepProgressMap: [0.0, 0.35, 0.7, 1.0]
    },
    steps: [
      {
        id: 'warmup-s1',
        title: '极性键 C–Br 中的电子拔河（δ+ / δ-）',
        titleEn: 'Electron Tug-of-War in Polar C–Br Bond',
        energyX: 12,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 315, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '缺电子靶心（亲电碳）',
              hint: '溴把成键电子云拉偏后，碳原子暴露出微弱正电 δ+，成了富电子试剂的理想攻击靶心。',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 315, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '面内氢原子',
              hint: '普通实线表示这根 C–H 键位于屏幕平面内。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 232, y: 265, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '朝向你的氢（楔形键）',
              hint: '粗黑楔形键表示这个氢原子正从屏幕里朝你伸出来！',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 232, y: 155, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '背离你的氢（虚线键）',
              hint: '虚线键表示这个氢原子朝屏幕背面伸进去。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 475, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '高电负性端（δ-）',
              hint: '溴的电负性（2.96）大于碳（2.55），因此成键电子云偏向溴一侧。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-w1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-w1-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-w1-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-w1-cbr', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '极性键 C–Br：溴电负性更强（2.96 > 2.55），电子云明显偏向 Br', tone: 'info' },
            { x: 380, y: 368, text: '读懂机理第一步：先找分子里的极性键，标出 δ+（缺电子）与 δ-（富电子）！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 315, y: 210, r: 44, color: 'rgba(239,68,68,0.14)', label: '缺电子靶心 δ+' },
            { x: 475, y: 210, r: 54, color: 'rgba(59,130,246,0.15)', label: '富电子端 δ-' }
          ]
        },
        narration: {
          beginner: '拿到一个新分子，高手的第一步永远不是死记硬背，而是先找电子拔河最激烈的地方。看这根碳溴键，溴把电子拉了过去，让碳露出缺电子的正电缺口，这就是反应最爱发生的突破口。',
          highschool: '分析有机机理首先要定位极性键。在溴甲烷中，溴的电负性显著高于碳，使碳溴共价键发生极化：溴带部分负电 δ-，碳带部分正电 δ+，从而决定了后续断键和受攻的位点。',
          pro: '键极性是预测极性反应选择性的起点。碳溴极性键不仅产生永久偶极，且较大的碳溴键长与较低的 σ* 反键轨道能级共同赋予该碳原子优异的亲电反应活性。'
        },
        checkpoint: null
      },
      {
        id: 'warmup-s2',
        title: '异裂（全箭头 2e⁻）vs 均裂（鱼钩箭头 1e⁻）',
        titleEn: 'Heterolysis (Full Arrow) vs. Homolysis (Fishhook)',
        energyX: 38,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 150, y: 215, label: 'CH₃',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '异裂失电子端',
              hint: '一旦溴把整对电子全部拿走，CH₃ 会变成缺少电子、带正电的碳正离子（CH₃⁺）。',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 285, y: 215, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '异裂赢家（拿走 2 颗电子）',
              hint: '异裂就像“强者通吃”，溴把键里的 2 颗电子整对打包带走，变成 Br⁻ 离子。',
              hands: 1, opacity: 1
            },
            {
              id: 'cl1', el: 'Cl', x: 475, y: 215, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'left', 'bottom'],
              role: '均裂左侧氯（拿走 1 颗电子）',
              hint: '两个氯力气完全相等！遇紫外光断键时一人拿回 1 颗单电子，形成氯自由基（Cl•）。',
              hands: 1, opacity: 1
            },
            {
              id: 'cl2', el: 'Cl', x: 610, y: 215, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '均裂右侧氯（拿走 1 颗电子）',
              hint: '只搬运 1 颗单电子时，必须用单边倒钩的“鱼钩箭头”！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-het', from: 'c1', to: 'br1', order: 1, style: 'partial', highlight: true },
            { id: 'b-hom', from: 'cl1', to: 'cl2', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '双钩“弯箭头” = 搬走 1 对电子（2e⁻）；单钩“鱼钩箭头” = 搬走 1 颗电子（1e⁻）', tone: 'warn' },
            { x: 380, y: 368, text: '异裂（左）生成正负离子，主导极性反应；均裂（右）生成自由基，主导光照自由基反应', tone: 'info' }
          ],
          arrows: [
            {
              id: 'arr-w2-het',
              type: 'full',
              from: { bondId: 'b-het', offset: [0, -6] },
              to: { atomId: 'br1', offset: [-14, -22] },
              bend: -48,
              label: '异裂：整对 2e⁻ 给 Br'
            },
            {
              id: 'arr-w2-hom-l',
              type: 'fishhook',
              from: { bondId: 'b-hom', offset: [-4, -6] },
              to: { atomId: 'cl1', offset: [12, -22] },
              bend: 48,
              label: '均裂 1e⁻'
            },
            {
              id: 'arr-w2-hom-r',
              type: 'fishhook',
              from: { bondId: 'b-hom', offset: [4, -6] },
              to: { atomId: 'cl2', offset: [-12, -22] },
              bend: -48,
              label: '均裂 1e⁻'
            }
          ],
          halos: [
            { x: 218, y: 215, r: 108, color: 'rgba(244,63,94,0.08)', label: '异裂 → 生成离子' },
            { x: 542, y: 215, r: 108, color: 'rgba(245,158,11,0.10)', label: '均裂 → 生成自由基 •' }
          ]
        },
        narration: {
          beginner: '化学键断开只有两种分家方式！左边叫异裂，力气大的溴把一对电子全部拿走，我们用标准双钩弯箭头；右边叫均裂，两个一样强的氯各拿回一颗单电子，必须用单边倒钩的鱼钩箭头！',
          highschool: '共价键断裂分为异裂和均裂。极性键常发生异裂，成键电子对归电负性更大的一方，生成正负离子，用双钩全箭头表示；非极性键遇光热易均裂，电子平分生成自由基，用单钩鱼钩箭头表示。',
          pro: '异裂与均裂分别对应有机化学的两大反应世界：异裂受键极性与溶剂化稳定离子驱动，采用双电子全弯箭头；均裂取决于键解离能，生成含未成对电子的自由基，必须严格使用单电子鱼钩箭头。'
        },
        checkpoint: {
          id: 'cp-warmup-1',
          type: 'choice',
          prompt: '箭头辨认考验：当氯气分子（Cl–Cl）受紫外光照射、两个氯原子平分电子各带走 1 颗单电子时，应该画哪种箭头？',
          choices: [
            { id: 'a', text: '一对单钩的“鱼钩箭头”，从化学键中点分别指向两个氯原子' },
            { id: 'b', text: '一根双钩全箭头，从左边的氯指向右边的氯' },
            { id: 'c', text: '不用画箭头，直接标上正负号即可' }
          ],
          correctChoiceId: 'a',
          hints: [
            '数一数每个氯原子带走了几颗电子：1 颗还是 2 颗？',
            '两颗电子用双钩全箭头，一颗单电子用单钩鱼钩箭头！',
            '选项 A 描述的正是均裂专用的成对鱼钩箭头。'
          ],
          successText: '完全正确！一根单钩鱼钩箭头正好代表 1 颗单电子，一对鱼钩箭头从键中点分飞，就是均裂的经典标志！'
        }
      },
      {
        id: 'warmup-s3',
        title: '两大阵营：亲核试剂 vs 亲电试剂',
        titleEn: 'Nucleophiles (Electron-Rich) vs. Electrophiles (Electron-Poor)',
        energyX: 66,
        stage: {
          atoms: [
            {
              id: 'h1', el: 'H', x: 125, y: 145, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: 'OH⁻ 中的氢',
              hint: '和氧共同组成带负电荷的强亲核试剂 OH⁻。',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 210, y: 145, label: 'O',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '强亲核试剂（带负电）',
              hint: '氢氧根既有负电荷又有 3 对孤对电子，电子极其充裕，迫不及待想把电子借给缺电子伙伴。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 128, y: 245, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子中的氢',
              hint: '虽然水分子整体电中性，但氧原子上有孤对电子！',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 128, y: 330, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子中的氢',
              hint: '有孤对电子的中性分子（如 H₂O、NH₃）同样可以充当亲核试剂。',
              hands: 1, opacity: 1
            },
            {
              id: 'o2', el: 'O', x: 210, y: 288, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '中性亲核试剂（有孤对电子）',
              hint: '别看水分子不带负电，它的氧原子口袋里揣着 2 对孤对电子，一样是合格的亲核试剂！',
              hands: 2, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 540, y: 145, label: 'H',
              charge: '+', partial: '', lonePairs: [],
              role: '典型亲电试剂（H⁺ 质子）',
              hint: '氢离子失去了唯一的电子，手里空空如也（0 电子），是最饥渴的亲电试剂之一！',
              hands: 0, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 510, y: 288, label: 'CH₃',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '亲电碳中心（δ+）',
              hint: '虽然整体不带正电荷，但极性键让碳原子显 δ+，同样属于亲电位点！',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 625, y: 288, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '吸电子卤素',
              hint: '溴拉走电子，把旁边的碳推上了“亲电靶心”的位置。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-w3-oh', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-w3-h2o1', from: 'h2', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-w3-h2o2', from: 'h3', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-w3-cbr', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '“亲核” = 爱找正电荷（自身富电子）；“亲电” = 渴望电子（自身缺电子）', tone: 'info' },
            { x: 380, y: 368, text: '所有极性有机机理的黄金定律：弯箭头永远从亲核试剂（左）指向亲电试剂（右）！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-w3-1',
              type: 'full',
              from: { atomId: 'o1', offset: [24, -8] },
              to: { atomId: 'h4', offset: [-26, -8] },
              bend: -34,
              label: '富电子 → 缺电子 (2e⁻)'
            },
            {
              id: 'arr-w3-2',
              type: 'full',
              from: { atomId: 'o2', offset: [24, 6] },
              to: { atomId: 'c1', offset: [-28, 6] },
              bend: 34,
              label: '孤对电子进攻 δ+ 碳'
            }
          ],
          halos: [
            { x: 180, y: 220, r: 112, color: 'rgba(59,130,246,0.10)', label: '亲核试剂 Nu: (富电子)' },
            { x: 552, y: 220, r: 112, color: 'rgba(239,68,68,0.10)', label: '亲电试剂 E⁺ (缺电子)' }
          ]
        },
        narration: {
          beginner: '有机反应里只有两大阵营！左边口袋鼓鼓、电子富裕的叫亲核试剂，比如氢氧根和水分子；右边缺电子、渴望牵手的叫亲电试剂，比如氢离子和带正电的碳。电子永远从富有的流向贫穷的！',
          highschool: '亲核试剂是指能提供电子对形成新共价键的富电子物种，如带负电的 OH⁻ 或含孤对电子的 H₂O；亲电试剂则是能接受电子对的缺电子物种，如 H⁺ 或极性键中带 δ+ 的碳原子。',
          pro: '在广义路易斯酸碱框架下，亲核试剂相当于提供最高占据轨道电子的路易斯碱，亲电试剂相当于以空轨道或低能反键轨道接受电子的路易斯酸；所有极性步骤均遵循亲核进攻亲电的方向。'
        },
        checkpoint: null
      },
      {
        id: 'warmup-s4',
        title: '完整演练：H₂O 进攻 H⁺ 生成 H₃O⁺',
        titleEn: 'Worked Example: Water Protonation to H₃O⁺',
        energyX: 92,
        stage: {
          atoms: [
            {
              id: 'h2', el: 'H', x: 135, y: 150, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子原有氢',
              hint: '这个氢在反应前后保持不变，静静当观众。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 135, y: 270, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子原有氢',
              hint: '水分子原本只连了 2 个氢，电中性。',
              hands: 1, opacity: 1
            },
            {
              id: 'o2', el: 'O', x: 215, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '电子提供者（亲核氧）',
              hint: '弯箭头的箭尾必须点在它的孤对电子上！它慷慨借出 1 对孤对电子去拉住 H⁺。',
              hands: 2, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 345, y: 210, label: 'H',
              charge: '+', partial: '', lonePairs: [],
              role: '电子接收者（亲电 H⁺）',
              hint: '氢离子没有电子，接受氧借来的一对电子后，刚好凑齐 1 根共价键（2 颗电子）！',
              hands: 0, opacity: 1
            },
            {
              id: 'h5', el: 'H', x: 478, y: 152, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '产物 H₃O⁺ 中的氢',
              hint: '三个氢在 H₃O⁺ 中完全等价。',
              hands: 1, opacity: 1
            },
            {
              id: 'h6', el: 'H', x: 478, y: 268, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '产物 H₃O⁺ 中的氢',
              hint: '总原子数：反应前 1 氧 3 氢，反应后依然 1 氧 3 氢！',
              hands: 1, opacity: 1
            },
            {
              id: 'o3', el: 'O', x: 555, y: 210, label: 'O',
              charge: '+', partial: '', lonePairs: ['top'],
              role: '带正电的氧（3 只手 + 1 孤对）',
              hint: '氧把原本独享的 1 对电子拿出来和氢共享，相当于少了一半控制权，所以正式带上 +1 电荷！',
              hands: 3, opacity: 1
            },
            {
              id: 'h7', el: 'H', x: 648, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '新牵上手的氢',
              hint: '这根高亮的新 O–H 键，就是由氧原子原来的那对孤对电子变出来的！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-w4-1', from: 'h2', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-w4-2', from: 'h3', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-w4-3', from: 'h5', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-w4-4', from: 'h6', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-w4-new', from: 'o3', to: 'h7', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '实战演练：水（亲核试剂）用 1 对孤对电子捕获 H⁺（亲电试剂），生成 H₃O⁺', tone: 'success' },
            { x: 380, y: 368, text: '核对守恒：左边总电荷 0 + (+1) = +1，右边氧带 +1 电荷，原子与电荷完美守恒！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-w4-prot',
              type: 'full',
              from: { atomId: 'o2', offset: [24, -12] },
              to: { atomId: 'h4', offset: [-20, -12] },
              bend: -50,
              label: '孤对电子成键 (2e⁻)'
            }
          ],
          halos: [
            { x: 245, y: 210, r: 122, color: 'rgba(59,130,246,0.08)', label: '进攻：H₂O + H⁺' },
            { x: 560, y: 210, r: 112, color: 'rgba(16,185,129,0.10)', label: '产物 H₃O⁺（电荷 +1）' }
          ]
        },
        narration: {
          beginner: '来实战演练一次！水分子的氧拿出自己的一对孤对电子，画一道弯箭头去拉住孤单的氢离子。结果左边少了孤对电子、右边多出一根新键，氧变成三只手并带上正电荷，完美生成水合氢离子！',
          highschool: '这是最基础的质子化机理。弯箭头从水分子氧原子的孤对电子出发，指向缺电子的 H⁺，形成新的氧氢共价键。生成的水合氢离子 H₃O⁺ 中氧形成三根键、余一对孤对电子，形式电荷变为正一。',
          pro: '水对质子的亲核捕获展示了规范的电子推动与形式电荷追踪：氧提供一对非键电子填充 H⁺ 的空 1s 轨道，成键后氧的价层仍满足八隅体，但形式电荷由 0 升至 +1，反应前后总电荷严格守恒。'
        },
        checkpoint: {
          id: 'cp-warmup-2',
          type: 'click-atom',
          prompt: '画弯箭头铁律实战：在左侧的 H₂O + H⁺ 反应里，弯箭头的出发点（箭尾）必须放在哪个提供电子的原子上？请点击左侧反应物中的那个原子！',
          targetAtomIds: ['o2'],
          hints: [
            '记住：弯箭头画的是“电子”的路线，绝不能从没电子的 H⁺ 出发！',
            '看看左侧反应物里，谁身上画着两对小黑点（孤对电子）？',
            '点击左侧水分子中间那个红色的氧原子（O）！'
          ],
          successText: '漂亮！你已经真正掌握了弯箭头的灵魂：永远从富电子（氧的孤对电子）出发，奔向缺电子（H⁺）！'
        }
      }
    ],
    quiz: [
      {
        id: 'q-warmup-1',
        question: '关于有机机理中的弯箭头（Curved Arrow），以下哪条规则是绝对不可违背的“铁律”？',
        options: [
          '箭尾必须从电子源（孤对电子或化学键）出发，箭头指向缺电子的目的地',
          '箭尾必须从正电荷（+）出发，箭头指向负电荷（-）',
          '弯箭头用来表示原子核飞行的物理轨迹，而不是电子移动',
          '全箭头和鱼钩箭头可以随意混用，没有任何区别'
        ],
        correctIndex: 0,
        hints: [
          '弯箭头追踪的是电子的搬家路线，不是正电荷的路线。',
          '带正电的地方本身缺电子，不可能作为电子的出发点。'
        ],
        explanation: '弯箭头只代表电子流动：全箭头表示 2 颗电子（1 对），鱼钩箭头表示 1 颗单电子，箭尾永远出发自电子富集处（孤对电子或共价键）。'
      },
      {
        id: 'q-warmup-2',
        question: '以下哪种微粒最适合充当“亲核试剂”（Nucleophile，富电子进攻者）？',
        options: [
          'OH⁻（带负电荷，氧上有 3 对孤对电子）',
          'H⁺（没有电子的裸露质子）',
          'CH₃⁺（缺电子的碳正离子）',
          '没有任何电子的真空空间'
        ],
        correctIndex: 0,
        hints: [
          '“亲核”意思是喜欢带正电的原子核，说明它自己电子很富裕。',
          '寻找带负电荷或拥有孤对电子的物种。'
        ],
        explanation: 'OH⁻ 带负电荷且拥有丰富的孤对电子，是典型的强亲核试剂；而 H⁺ 和 CH₃⁺ 都极度缺电子，属于亲电试剂。'
      },
      {
        id: 'q-warmup-3',
        question: '比较共价键的“异裂”和“均裂”，下列说法正确的是？',
        options: [
          '异裂由一方拿走整对电子生成离子（全箭头）；均裂双方各拿 1 颗电子生成自由基（鱼钩箭头）',
          '异裂生成两个自由基；均裂生成一对正负离子',
          '异裂和均裂都只转移 1 颗电子',
          '只有碳碳双键才能发生异裂，单键不能异裂'
        ],
        correctIndex: 0,
        hints: [
          '“均”字就是“平均分配”的意思：一对电子（2 颗）平分，每人 1 颗。',
          '“异”字是不均匀分配，强者通吃整对电子（2 颗），一正一负成离子。'
        ],
        explanation: '均裂平分成键电子产生单电子自由基（用鱼钩箭头）；异裂由电负性更强一方独得电子对产生离子（用双钩全箭头）。'
      },
      {
        id: 'q-warmup-4',
        question: '中性水分子（H₂O）用 1 对孤对电子与 H⁺ 结合生成 H₃O⁺ 后，为什么正电荷会标在氧原子（O）上？',
        options: [
          '氧原本独享的那对电子变成了与氢共享的共价键，氧的形式电荷从 0 变为 +1，且总电荷守恒',
          '因为氢原子把正电荷传染给了氧，氧其实失去了所有电子',
          '因为氧原子此时只剩下 1 只手了',
          '只是随便标在中间好看，没有化学含义'
        ],
        correctIndex: 0,
        hints: [
          '数一数反应前后左右两边的总电荷：0 + (+1) 必须等于 +1。',
          '氧在 H₃O⁺ 中有 3 根键和 1 对孤对电子，归属它的价电子数为 3 + 2 = 5，比中性氧的 6 少了 1，因此带 +1 电荷。'
        ],
        explanation: '形式电荷公式：氧原有 6 颗价电子，在 H₃O⁺ 中连 3 键（各分得 1 颗）加 1 对孤对电子（2 颗）共 5 颗，6 - 5 = +1，与总电荷守恒完全一致！'
      }
    ]
  }
];
