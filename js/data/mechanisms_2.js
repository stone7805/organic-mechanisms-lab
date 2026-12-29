/* ==========================================================================
   Organic Chemistry Reaction Mechanisms Data — Part 2 (Modules 5–8)
   Module 5: E2 / E1 消去反应 (elimination)
   Module 6: 醛酮羰基亲核加成 (carbonyl)
   Module 7: 酸催化酯化 / 亲核酰基取代 (esterification)
   Module 8: 苯环亲电取代 SEAr (sear)
   ========================================================================== */

export const MECHANISMS_PART2 = [
  /* ========================================================================
     MODULE 5: E2 / E1 消去反应
     ======================================================================== */
  {
    id: 'elimination',
    order: 5,
    badge: '机理 05',
    category: '消去反应',
    difficulty: 2,
    title: 'E2 / E1 消去反应',
    titleEn: 'Elimination Reactions (E2 & E1)',
    equation: 'CH₃CH₂Br + OH⁻ —(醇/Δ)→ CH₂=CH₂ + H₂O + Br⁻',
    analogy: '强碱拉走邻居的氢，腾出两只手顺势踢掉离去基，中间拼出双键',
    duration: '5 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '就像两个手拉手的小伙伴，左边被强碱拉走一颗氢，顺势松开右边的溴，腾出的两只手立刻重新拉紧变成双键！',
      highschool: '卤代烃在强碱醇溶液加热下发生消去反应生成烯烃：对比一步协同的 E2 与先生成碳正离子的两步 E1，理解扎伊采夫规则。',
      pro: '对比双分子协同反式共平面消去（E2，单过渡态）与单分子碳正离子消去（E1，两步），解析立体电子效应与扎伊采夫热力学选择性。'
    },
    keyTakeaways: [
      'E2 是一步协同消去：强碱抓走 β-氢、电子倒向 C–C 成 π键、踢掉离去基团，三支弯箭头同步发生且无中间体。',
      '反式共平面是 E2 的关键立体要求：β-氢与离去基团需呈 180° 一上一下排布，轨道才能顺畅重叠生成双键。',
      '扎伊采夫规则决定主要产物（优先得取代基更多的稳定烯烃）；对比 E1 则分两步，先离去生成碳正离子中间体再失质子。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 38, label: 'CH₃CH₂Br + OH⁻', labelEn: 'Reactants' },
        { x: 52, y: 84, label: 'E2 过渡态 ‡', labelEn: 'E2 TS‡', isTS: true },
        { x: 94, y: 24, label: '乙烯 + H₂O + Br⁻', labelEn: 'Ethylene' }
      ],
      activationEnergyLabel: 'Ea (一步协同)',
      deltaHLabel: 'E2 情境：单峰一步协同（无中间体）'
    },
    scenarios: [
      { id: 'e2', label: '⚡ E2 一步协同（溴乙烷 → 乙烯）', stepIndex: 0 },
      { id: 'e1', label: '🧪 E1 两步对比（叔丁基溴 → 异丁烯）', stepIndex: 4 }
    ],
    scene3d: {
      id: 'elimination',
      title: 'E2 反式共平面 3D 立体视角（溴乙烷 → 乙烯）',
      caption: '拖动旋转，观察 β-H 与 Br 如何呈 180° 一上一下排布并坍塌成平面乙烯',
      stepProgressMap: [0.0, 0.3, 0.55, 1.0, 0.58]
    },
    steps: [
      {
        id: 'elim-s1',
        scenarioId: 'e2',
        scenarioLabel: 'E2 一步协同 · 溴乙烷 → 乙烯',
        title: '认识 α-碳、β-氢与 180° 反式共平面',
        titleEn: 'α-Carbon, β-Hydrogen & Anti-periplanar Alignment',
        energyX: 10,
        stage: {
          atoms: [
            { id: 'ho', el: 'H', x: 95, y: 136, label: 'H', charge: '', partial: '', lonePairs: [], role: '氢氧根上的氢', hint: '它紧紧拉着氧原子，共同组成强碱 OH⁻。', hands: 1, opacity: 1 },
            { id: 'o1', el: 'O', x: 156, y: 114, label: 'O', charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'], role: '强碱中心', hint: '带负电荷与 3 对孤对电子（完整八隅体），特别喜欢抓走带正电趋势的 β-氢。', hands: 1, opacity: 1 },
            { id: 'cb', el: 'C', x: 315, y: 208, label: 'C', zhLabel: 'β-碳', charge: '', partial: '', lonePairs: [], role: 'β-碳原子', hint: '紧挨着 α-碳的邻居碳，它身上连着可被消去的 β-氢。', hands: 4, opacity: 1 },
            { id: 'ca', el: 'C', x: 455, y: 208, label: 'C', zhLabel: 'α-碳', charge: '', partial: 'δ+', lonePairs: [], role: 'α-碳原子', hint: '直接连着离去基团溴（Br），因极性键拉扯而带部分正电 δ+。', hands: 4, opacity: 1 },
            { id: 'hb', el: 'H', x: 315, y: 114, label: 'H', zhLabel: 'β-氢', charge: '', partial: '', lonePairs: [], role: '反式共平面 β-氢', hint: '正朝上方，与正下方的 Br 恰好呈 180° 反式共平面，最容易被抓走！', hands: 1, opacity: 1, highlight: '#0284C7' },
            { id: 'h2', el: 'H', x: 232, y: 174, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢原子', hint: '连在 β-碳上，本步不参与断裂，最终留在乙烯双键上。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 232, y: 258, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢原子', hint: '连在 β-碳上，随着双键形成将逐渐摊平。', hands: 1, opacity: 1 },
            { id: 'h4', el: 'H', x: 538, y: 162, label: 'H', charge: '', partial: '', lonePairs: [], role: 'α-碳旁观氢', hint: '连在 α-碳上，反应前后保持共价键相连。', hands: 1, opacity: 1 },
            { id: 'h5', el: 'H', x: 538, y: 242, label: 'H', charge: '', partial: '', lonePairs: [], role: 'α-碳旁观氢', hint: '连在 α-碳上，稍后与另外三颗氢一起构成平面乙烯。', hands: 1, opacity: 1 },
            { id: 'br', el: 'Br', x: 455, y: 304, label: 'Br', charge: '', partial: 'δ-', lonePairs: ['left', 'bottom', 'right'], role: '离去基团', hint: '电负性较强使 C–Br 成极性键，中性成单键时带 3 对孤对电子，处于正下方准备带电子离开。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-ho-o1', from: 'ho', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-ca', from: 'cb', to: 'ca', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-hb', from: 'cb', to: 'hb', order: 1, style: 'solid', highlight: '#0284C7' },
            { id: 'b-cb-h2', from: 'cb', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-cb-h3', from: 'cb', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-ca-h4', from: 'ca', to: 'h4', order: 1, style: 'wedge', highlight: false },
            { id: 'b-ca-h5', from: 'ca', to: 'h5', order: 1, style: 'dash', highlight: false },
            { id: 'b-ca-br', from: 'ca', to: 'br', order: 1, style: 'solid', highlight: '#D97706' }
          ],
          annotations: [
            { x: 380, y: 28, text: 'β-H（朝上）与 Br（朝下）呈 180° 反式共平面，准备同步消去', tone: 'info' },
            { x: 145, y: 215, text: '强碱 OH⁻\n准备夺取 β-H', tone: 'accent' },
            { x: 615, y: 304, text: '离去基团 Br\n拉电子带 δ-', tone: 'warn' }
          ],
          arrows: [],
          halos: [
            { x: 385, y: 208, rx: 108, ry: 120, color: '#0F766E', opacity: 0.08, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '先认清两位主角：连着棕色溴原子的叫 α-碳，它隔壁的邻居叫 β-碳。想一步变出双键，邻居头上的氢必须和底下的溴一上一下对齐，就像跷跷板两头一样！',
          highschool: '在溴乙烷中，连接离去基团 Br 的是 α-碳，相邻的是 β-碳。E2 消去反应要求 β-氢与 Br 处于 180° 反式共平面位置，一上一下排好队等待强碱 OH⁻ 进攻。',
          pro: '溴乙烷中 C–Br 为极性键，α-碳带 δ+。E2 反应需满足反式共平面立体电子要求，使 β-C–H 的 σ 成键轨道与 α-C–Br 的 σ* 反键轨道呈 180° 共面平行。'
        },
        checkpoint: {
          id: 'cp-elim-1',
          type: 'click-atom',
          targetAtomIds: ['hb'],
          prompt: '请点击溴乙烷中与 Br 呈 180° 反式共平面、将被强碱 OH⁻ 抓走的那个 β-氢（H）！',
          hints: [
            '直接连着溴（Br）的是 α-碳，它左边的邻居是 β-碳，我们要找的氢长在 β-碳上。',
            '反式共平面意味着“一上一下”成 180°：Br 在正下方，所以目标 β-H 一定指向正上方！',
            '请直接点击左侧 β-碳正上方、带蓝色光圈标记的那颗 H 原子！'
          ],
          successText: '找得太准了！这颗正上方的 β-H 与正下方的 Br 恰好 180° 反式共平面，电子一倒就能顺畅拼出双键！'
        }
      },
      {
        id: 'elim-s2',
        scenarioId: 'e2',
        title: 'E2 一步协同进攻：三支弯箭头同步！',
        titleEn: 'Concerted E2 Attack: Three Simultaneous Arrows',
        energyX: 34,
        stage: {
          atoms: [
            { id: 'ho', el: 'H', x: 142, y: 134, label: 'H', charge: '', partial: '', lonePairs: [], role: '氢氧根上的氢', hint: '随着氧原子靠近 β-H，即将组成新的水分子。', hands: 1, opacity: 1 },
            { id: 'o1', el: 'O', x: 204, y: 114, label: 'O', charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'], role: '强碱进攻中心', hint: '伸出 3 对孤对电子中的一对，用全箭头去拉走 β-H（质子）。', hands: 1, opacity: 1 },
            { id: 'cb', el: 'C', x: 315, y: 208, label: 'C', zhLabel: 'β-碳', charge: '', partial: '', lonePairs: [], role: 'β-碳原子', hint: '把 C–H 键留下来的电子对立刻倒向 C–C 之间。', hands: 4, opacity: 1 },
            { id: 'ca', el: 'C', x: 455, y: 208, label: 'C', zhLabel: 'α-碳', charge: '', partial: 'δ+', lonePairs: [], role: 'α-碳原子', hint: '碳最多只能拉 4 只手，新 π 键一来就必须把 Br⁻ 推出去！', hands: 4, opacity: 1 },
            { id: 'hb', el: 'H', x: 315, y: 114, label: 'H', zhLabel: 'β-氢', charge: '', partial: '', lonePairs: [], role: '被夺取的质子', hint: '把自己的成键电子对留给碳骨架，自己作为质子 H⁺ 奔向 OH⁻。', hands: 1, opacity: 1 },
            { id: 'h2', el: 'H', x: 232, y: 174, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢原子', hint: '稳稳留在 β-碳上。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 232, y: 258, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢原子', hint: '稳稳留在 β-碳上。', hands: 1, opacity: 1 },
            { id: 'h4', el: 'H', x: 538, y: 162, label: 'H', charge: '', partial: '', lonePairs: [], role: 'α-碳旁观氢', hint: '稳稳留在 α-碳上。', hands: 1, opacity: 1 },
            { id: 'h5', el: 'H', x: 538, y: 242, label: 'H', charge: '', partial: '', lonePairs: [], role: 'α-碳旁观氢', hint: '稳稳留在 α-碳上。', hands: 1, opacity: 1 },
            { id: 'br', el: 'Br', x: 455, y: 304, label: 'Br', charge: '', partial: 'δ-', lonePairs: ['left', 'bottom', 'right'], role: '被推走的离去基团', hint: '连同 C–Br 键的一对电子异裂离去，由 3 对孤对电子变为带 4 对孤对电子的 Br⁻。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-ho-o1', from: 'ho', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-ca', from: 'cb', to: 'ca', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-hb', from: 'cb', to: 'hb', order: 1, style: 'solid', highlight: true },
            { id: 'b-cb-h2', from: 'cb', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-cb-h3', from: 'cb', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-ca-h4', from: 'ca', to: 'h4', order: 1, style: 'wedge', highlight: false },
            { id: 'b-ca-h5', from: 'ca', to: 'h5', order: 1, style: 'dash', highlight: false },
            { id: 'b-ca-br', from: 'ca', to: 'br', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 28, text: 'E2 协同进攻：抓氢、成双键、踢走溴——三支弯箭头一步同步发生！', tone: 'accent' }
          ],
          arrows: [
            { id: 'arr-e2-1', type: 'full', from: { atomId: 'o1', offset: [20, -6] }, to: { atomId: 'hb', offset: [-18, -4] }, bend: -34, label: '① 抓走 β-H', delay: 0 },
            { id: 'arr-e2-2', type: 'full', from: { bondId: 'b-cb-hb', offset: [4, 0] }, to: { bondId: 'b-cb-ca', offset: [-6, -6] }, bend: -34, label: '② 电子倒向成双键', delay: 140 },
            { id: 'arr-e2-3', type: 'full', from: { bondId: 'b-ca-br', offset: [-6, 0] }, to: { atomId: 'br', offset: [-18, -4] }, bend: 38, label: '③ 踢走离去基 Br⁻', delay: 280 }
          ],
          halos: []
        },
        narration: {
          beginner: '精彩的多米诺骨牌来啦！强碱伸手抓走氢，氢留下的那对电子立刻倒向两个碳之间变成双键，同时把底下的溴一脚踢飞，三件事一气呵成！',
          highschool: '看这三支同步发生的弯箭头：强碱 OH⁻ 用孤对电子夺取 β-氢，C–H 共价键电子顺势倒向碳碳之间形成 π键，同时将 α-碳上的离去基团 Br⁻ 推出去。',
          pro: 'E2 历程中三组电子重排高度协同：碱夺取 β-质子，C–H 键电子对流向 C–C 键轴形成 π键，同时 C–Br 键异裂，离去基团 Br⁻ 携成键电子对同步离去。'
        },
        checkpoint: null
      },
      {
        id: 'elim-s3',
        scenarioId: 'e2',
        title: 'E2 协同过渡态（无碳正离子中间体）',
        titleEn: 'Concerted E2 Transition State (No Carbocation)',
        energyX: 52,
        stage: {
          atoms: [
            { id: 'ho', el: 'H', x: 128, y: 136, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子预备氢', hint: '跟着氧原子一起拉扯 β-H。', hands: 1, opacity: 1 },
            { id: 'o1', el: 'O', x: 190, y: 114, label: 'O', charge: '', partial: 'δ-', lonePairs: ['top', 'bottom'], role: '半中和的氧', hint: '原本的 3 对孤对电子中有 1 对正与 β-H 形成部分键，余下 2 对留在氧上，此时带 δ-。', hands: 2, opacity: 1 },
            { id: 'cb', el: 'C', x: 318, y: 208, label: 'C', zhLabel: 'β-碳', charge: '', partial: '', lonePairs: [], role: '过渡态碳', hint: '正在从四面体向平面三角形过渡。', hands: 4, opacity: 1 },
            { id: 'ca', el: 'C', x: 448, y: 208, label: 'C', zhLabel: 'α-碳', charge: '', partial: '', lonePairs: [], role: '过渡态碳', hint: 'C=C 双键正在成形，周围氢原子逐渐展开成平面。', hands: 4, opacity: 1 },
            { id: 'hb', el: 'H', x: 274, y: 114, label: 'H', zhLabel: '转移中', charge: '', partial: '', lonePairs: [], role: '过渡态质子', hint: '夹在氧和 β-碳正中间：O···H 半成、C···H 半断。', hands: 1, opacity: 1 },
            { id: 'h2', el: 'H', x: 236, y: 178, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢', hint: '向平面构型展开。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 240, y: 260, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢', hint: '向平面构型展开。', hands: 1, opacity: 1 },
            { id: 'h4', el: 'H', x: 520, y: 166, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢', hint: '向平面构型展开。', hands: 1, opacity: 1 },
            { id: 'h5', el: 'H', x: 520, y: 254, label: 'H', charge: '', partial: '', lonePairs: [], role: '旁观氢', hint: '向平面构型展开。', hands: 1, opacity: 1 },
            { id: 'br', el: 'Br', x: 468, y: 314, label: 'Br', charge: '', partial: 'δ-', lonePairs: ['left', 'bottom', 'right'], role: '正在脱离的溴', hint: 'C···Br 键不断拉长，电子越来越偏向溴原子，即将彻底独立成带 4 对孤对电子的 Br⁻。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-ho-o1', from: 'ho', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-hb', from: 'o1', to: 'hb', order: 'partial', style: 'forming', highlight: false, label: '成键' },
            { id: 'b-cb-hb', from: 'cb', to: 'hb', order: 'partial', style: 'breaking', highlight: false, label: '断键' },
            { id: 'b-cb-ca', from: 'cb', to: 'ca', order: 2, style: 'solid', highlight: '#E11D48', label: '部分双键' },
            { id: 'b-cb-h2', from: 'cb', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-h3', from: 'cb', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-h4', from: 'ca', to: 'h4', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-h5', from: 'ca', to: 'h5', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-br', from: 'ca', to: 'br', order: 'partial', style: 'breaking', highlight: false, label: '离去中' }
          ],
          annotations: [
            { x: 380, y: 28, text: '过渡态 [ ‡ ]：旧键半断、新键半成，绝不经过碳正离子中间体', tone: 'warn' },
            { x: 632, y: 120, text: '速率 = k[底物][碱]\n双分子协同（E2）', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 365, y: 205, rx: 195, ry: 125, color: '#D97706', opacity: 0.08, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '现在正好翻到了能量山顶！你看图上的虚线：氧正拉住氢，碳碳之间长出双键，溴快要松手掉下去，一切在刹那间同时完成，不会在半路停下来。',
          highschool: '这就是能量曲线最高点的协同过渡态：O···H 正在形成，C···H 与 C···Br 正在断裂，中间出现部分碳碳双键，全程没有任何碳正离子中间体。',
          pro: '反应经由单一协同过渡态 ‡，O···H 成键、C═C π键形成与 C···Br 断键同步演化，动力学服从二级速率方程 v = k[RBr][OH⁻]，属双分子消去机理。'
        },
        checkpoint: null
      },
      {
        id: 'elim-s4',
        scenarioId: 'e2',
        title: '产物乙烯生成与扎伊采夫规则',
        titleEn: 'Alkene Product & Zaitsev\'s Rule',
        energyX: 84,
        stage: {
          atoms: [
            { id: 'ho', el: 'H', x: 92, y: 168, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子成员', hint: '与 O、β-H 一起组成了稳定的水分子 H₂O。', hands: 1, opacity: 1 },
            { id: 'o1', el: 'O', x: 142, y: 126, label: 'O', charge: '', partial: '', lonePairs: ['top-left', 'top-right'], role: '水分子氧', hint: '成功抓到质子后变成电中性的水分子（2 键 + 2 对孤对电子）离开！', hands: 2, opacity: 1 },
            { id: 'hb', el: 'H', x: 192, y: 168, label: 'H', zhLabel: '原 β-氢', charge: '', partial: '', lonePairs: [], role: '并入水分子的氢', hint: '原本的 β-H 已经和新朋友氧拉稳手，变成了水的一部分。', hands: 1, opacity: 1 },
            { id: 'cb', el: 'C', x: 338, y: 208, label: 'C', charge: '', partial: '', lonePairs: [], role: '烯烃双键碳', hint: '现在是 sp² 杂化平面构型，与邻居稳稳双键相连。', hands: 4, opacity: 1 },
            { id: 'ca', el: 'C', x: 458, y: 208, label: 'C', charge: '', partial: '', lonePairs: [], role: '烯烃双键碳', hint: '双键（1 根 σ 键 + 1 根 π 键）把两个碳拉得更紧更短。', hands: 4, opacity: 1 },
            { id: 'h2', el: 'H', x: 284, y: 148, label: 'H', charge: '', partial: '', lonePairs: [], role: '乙烯氢', hint: '与所有 6 个原子共处同一平面。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 284, y: 268, label: 'H', charge: '', partial: '', lonePairs: [], role: '乙烯氢', hint: '键角舒展为约 120°。', hands: 1, opacity: 1 },
            { id: 'h4', el: 'H', x: 512, y: 148, label: 'H', charge: '', partial: '', lonePairs: [], role: '乙烯氢', hint: '与所有 6 个原子共处同一平面。', hands: 1, opacity: 1 },
            { id: 'h5', el: 'H', x: 512, y: 268, label: 'H', charge: '', partial: '', lonePairs: [], role: '乙烯氢', hint: '键角舒展为约 120°。', hands: 1, opacity: 1 },
            { id: 'br', el: 'Br', x: 628, y: 294, label: 'Br', charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'], role: '溴负离子', hint: '带着 4 对孤对电子（完整八隅体，形式电荷 -1）满载而归，成为稳定的弱碱离子 Br⁻。', hands: 0, opacity: 1 }
          ],
          bonds: [
            { id: 'b-ho-o1', from: 'ho', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-hb', from: 'o1', to: 'hb', order: 1, style: 'solid', highlight: '#0284C7' },
            { id: 'b-cb-ca', from: 'cb', to: 'ca', order: 2, style: 'solid', highlight: '#059669' },
            { id: 'b-cb-h2', from: 'cb', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-h3', from: 'cb', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-h4', from: 'ca', to: 'h4', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-h5', from: 'ca', to: 'h5', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '产物生成：乙烯 CH₂=CH₂（平面结构） + H₂O + Br⁻', tone: 'success' },
            { x: 142, y: 228, text: 'H₂O 离开', tone: 'info' },
            { x: 398, y: 364, text: '扎伊采夫规则：若有多种 β-H，优先生成双键连着更多烷基的稳定烯烃！', tone: 'warn' }
          ],
          arrows: [],
          halos: [
            { x: 398, y: 208, rx: 95, ry: 48, color: '#059669', opacity: 0.1, dashed: false, label: '' }
          ]
        },
        narration: {
          beginner: '翻过山顶大功告成！中间拼出了平平整整的乙烯双键，水分子和溴离子各奔东西。记住小秘诀：如果有多组邻居氢，反应最爱生成“左右挂着更多碳伙伴”的稳定双键！',
          highschool: '产物乙烯 CH₂=CH₂、水与溴负离子生成，全部 6 个原子处于同一平面。若底物存在多种 β-氢（如 2-溴丁烷），依据扎伊采夫规则，主产物为取代基更多的稳定烯烃。',
          pro: '协同消去生成平面 sp² 乙烯、H₂O 与 Br⁻。对不对称底物（非大位阻碱），过渡态具有显著烯烃特征，遵循扎伊采夫规则，超共轭效应稳定高度取代的烯烃主产物。'
        },
        checkpoint: null
      },
      {
        id: 'elim-s5',
        scenarioId: 'e1',
        scenarioLabel: 'E1 两步消去 · 叔丁基溴 → 异丁烯',
        title: '对比 E1 两步消去：先得碳正离子，再失质子',
        titleEn: 'Contrast with E1: Carbocation Intermediate First',
        energyX: 60,
        energyProfile: {
          curvePoints: [
            { x: 6, y: 38, label: '(CH₃)₃CBr', labelEn: 't-BuBr' },
            { x: 34, y: 88, label: 'TS1 ‡ (离去)', labelEn: 'TS1 (RDS)', isTS: true },
            { x: 58, y: 56, label: '叔碳正离子', labelEn: '3° C⁺ Int.', isIntermediate: true },
            { x: 78, y: 70, label: 'TS2 ‡ (失H⁺)', labelEn: 'TS2', isTS: true },
            { x: 94, y: 34, label: '异丁烯 + H₃O⁺', labelEn: 'Isobutylene' }
          ],
          activationEnergyLabel: 'Ea1 (C–Br 断键)',
          deltaHLabel: 'E1 情境：两步双峰（含叔碳正离子中间体谷）'
        },
        scene3d: {
          id: 'e1',
          progress: 0.58,
          title: 'E1 两步消去 3D（4 碳叔丁基溴 → 平面叔碳正离子 → 异丁烯）',
          caption: '拖动进度条或旋转模型：看 4 碳叔丁基溴先失 Br⁻ 成平面叔碳正离子，再由弱碱 H₂O 拔 β-H 生成异丁烯 (CH₃)₂C=CH₂'
        },
        stage: {
          atoms: [
            { id: 'hw', el: 'H', x: 112, y: 82, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子氢', hint: '弱碱水分子的一员。', hands: 1, opacity: 1 },
            { id: 'ho', el: 'H', x: 112, y: 146, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子氢', hint: '弱碱水分子的一员。', hands: 1, opacity: 1 },
            { id: 'o1', el: 'O', x: 172, y: 114, label: 'O', charge: '', partial: '', lonePairs: ['top', 'right'], role: '弱碱水分子', hint: '不需要强碱！碳正离子形成后，连弱碱 H₂O 也能轻松拔走 β-氢。', hands: 2, opacity: 1 },
            { id: 'cb', el: 'C', x: 312, y: 210, label: 'C', zhLabel: 'β-碳', charge: '', partial: '', lonePairs: [], role: 'β-碳', hint: '准备把 β-C–H 键的电子对倒给旁边缺电子的碳正离子。', hands: 4, opacity: 1 },
            { id: 'hb', el: 'H', x: 312, y: 116, label: 'H', zhLabel: 'β-氢', charge: '', partial: '', lonePairs: [], role: '将被脱去的质子', hint: '碳正离子吸引电子极强，使相邻 β-H 酸性大增，极易离去。', hands: 1, opacity: 1 },
            { id: 'h2', el: 'H', x: 232, y: 180, label: 'H', charge: '', partial: '', lonePairs: [], role: '甲基氢', hint: '最终留在异丁烯的 =CH₂ 端。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 232, y: 256, label: 'H', charge: '', partial: '', lonePairs: [], role: '甲基氢', hint: '最终留在异丁烯的 =CH₂ 端。', hands: 1, opacity: 1 },
            { id: 'ca', el: 'C', x: 442, y: 210, label: 'C', zhLabel: '碳正离子', charge: '+', partial: '', lonePairs: [], role: '叔碳正离子中间体', hint: '第1步 Br⁻ 已先离开！两个 CH₃ 和一个 CH₂ 帮它分担正电，呈平面三角形。', hands: 3, opacity: 1 },
            { id: 'me1', el: 'R', x: 516, y: 142, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '供电子甲基', hint: '甲基推电子稳定了叔碳正离子，这也是叔丁基溴易走 E1 的原因！', hands: 1, opacity: 1 },
            { id: 'me2', el: 'R', x: 516, y: 278, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '供电子甲基', hint: '两个甲基共同稳住中心碳正离子。', hands: 1, opacity: 1 },
            { id: 'br', el: 'Br', x: 642, y: 294, label: 'Br', charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'], role: '第1步已离去的 Br⁻', hint: '在 E1 中，Br⁻ 不等碱来推，第 1 步自己就带着 4 对孤对电子先离开了！', hands: 0, opacity: 0.9 }
          ],
          bonds: [
            { id: 'b-hw-o1', from: 'hw', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-ho-o1', from: 'ho', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-ca', from: 'cb', to: 'ca', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-hb', from: 'cb', to: 'hb', order: 1, style: 'solid', highlight: true },
            { id: 'b-cb-h2', from: 'cb', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-cb-h3', from: 'cb', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-me1', from: 'ca', to: 'me1', order: 1, style: 'solid', highlight: false },
            { id: 'b-ca-me2', from: 'ca', to: 'me2', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '对比 E1 两步消去：第1步 Br⁻ 先走得平面碳正离子 → 第2步失 H⁺ 成烯烃', tone: 'info' },
            { x: 642, y: 230, text: 'Br⁻ 已在\n第1步先离去', tone: 'warn' },
            { x: 380, y: 368, text: '口诀：强碱常走一步 E2；弱碱/醇酸催化叔底物常走两步 E1！', tone: 'success' }
          ],
          arrows: [
            { id: 'arr-e1-1', type: 'full', from: { atomId: 'o1', offset: [20, -4] }, to: { atomId: 'hb', offset: [-18, -4] }, bend: -34, label: '第2步：弱碱拔 β-H', delay: 0 },
            { id: 'arr-e1-2', type: 'full', from: { bondId: 'b-cb-hb', offset: [6, 0] }, to: { bondId: 'b-cb-ca', offset: [-4, -6] }, bend: -32, label: '填补空轨道成双键', delay: 180 }
          ],
          halos: [
            { atomId: 'ca', r: 36, color: '#D97706', opacity: 0.18, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '那 E1 又是什么呢？像叔丁基溴或醇酸催化脱水时，离去基自己先一步离开，留下一颗扁平的碳正离子，接着连温柔的水分子顺手摘掉一颗氢，照样拼出双键！',
          highschool: '对比 E1 两步消去：叔丁基溴先自行离去 Br⁻ 生成稳定的平面碳正离子中间体，第二步弱碱水分子拔走 β-质子，电子回流填满空轨道形成异丁烯双键。',
          pro: 'E1 属单分子两步消去（v = k[RX]）：决速步离去基异裂生成平面 sp² 叔碳正离子中间体，随后弱碱（如 H₂O 或醇）快速去质子化生成热力学更稳的扎伊采夫烯烃。'
        },
        checkpoint: {
          id: 'cp-elim-2',
          type: 'choice',
          prompt: 'E2 与 E1 消去反应在机理上的最核心区别是什么？',
          choices: [
            { id: 'a', text: 'E2 一步协同完成且无中间体；E1 分两步进行，先产生碳正离子中间体' },
            { id: 'b', text: 'E2 必须产生自由基中间体；E1 必须用紫外光照引发' },
            { id: 'c', text: 'E2 只能生成单键产物；E1 只能生成三键产物' },
            { id: 'd', text: 'E2 必须使用弱碱；E1 必须使用强碱且要求 180° 同步进攻' }
          ],
          correctChoiceId: 'a',
          hints: [
            '记住名字里的数字：E2 的“2”代表底物和强碱双分子一步协同，E1 的“1”代表底物先单分子离去。',
            '回顾动画第 3 步和第 5 步：E2 只有单个过渡态山峰，而 E1 中间出现了带“+”号的平面碳正离子。',
            '两者的核心分水岭在于是否经过碳正离子中间体：E2 一步协同无中间体，E1 分两步先生成碳正离子。'
          ],
          successText: '完全正确！E2 像一步同步起跳（无中间体），E1 像两段跳（先走离去基得碳正离子，再失 β-H 成双键）！'
        }
      }
    ],
    quiz: [
      {
        id: 'q-elim-1',
        question: '溴乙烷与强碱 OH⁻ 发生 E2 消去反应时，下列关于其机理的描述正确的是？',
        options: [
          '先生成乙基碳正离子，再由 OH⁻ 夺取 β-H',
          'OH⁻ 夺取 β-H、形成 C=C π键与 Br⁻ 离去一步协同完成，无碳正离子中间体',
          'Br₂ 均裂产生自由基引发链式反应',
          'OH⁻ 进攻 α-碳把 β-H 直接挤出去'
        ],
        correctIndex: 1,
        hints: [
          '回忆动画第 2 步：一共有几支弯箭头同时发生？',
          'E2 的能量曲线只有一座山峰，中间没有碳正离子山谷！'
        ],
        explanation: 'E2 是典型的双分子一步协同消去反应：强碱夺取 β-质子、C–H 键电子形成 C=C π键、离去基团 Br⁻ 离去在同一过渡态中同步发生，不经过碳正离子中间体。'
      },
      {
        id: 'q-elim-2',
        question: '为什么 E2 消去反应要求 β-氢与离去基团（如 Br）呈 180° 反式共平面？',
        options: [
          '因为强碱 OH⁻ 只能从分子正下方进攻',
          '因为氢原子和溴原子会互相吸引形成 HBr 沉淀',
          '因为碳原子在 180° 时会变成直线形 sp 杂化',
          '因为只有 180° 排布时，正在断裂的 C–H 键电子才能顺畅倒向 C–C 轨道并推走离去基团'
        ],
        correctIndex: 3,
        hints: [
          '想想跷跷板和轨道方向：一上一下对齐后，两个 p 轨道正好平行。',
          '当 β-H 与 Br 呈 180° 时，C–H 成键轨道与 C–Br 反键轨道完美对齐，最容易形成新 π键。'
        ],
        explanation: '反式共平面（180°）排布让断裂中的 C–H 键与离去中的 C–Br 键处于同一平面且电子排斥最小，有利于轨道最大程度重叠，同步形成碳碳 π键。'
      },
      {
        id: 'q-elim-3',
        question: '2-溴丁烷（CH₃CHBrCH₂CH₃）在氢氧化钠醇溶液加热下发生消去，根据扎伊采夫规则，主要产物是？',
        options: [
          '2-丁烯（CH₃CH=CHCH₃，双键连有 2 个甲基更稳定）',
          '丁烷（CH₃CH₂CH₂CH₃）',
          '1-丁烯（CH₂=CHCH₂CH₃，双键只连 1 个烷基）',
          '2-丁醇（CH₃CH(OH)CH₂CH₃）'
        ],
        correctIndex: 0,
        hints: [
          '2-溴丁烷有两组 β-氢：脱 C1 上的氢得 1-丁烯，脱 C3 上的氢得 2-丁烯。',
          '扎伊采夫规则口诀：“氢少处脱氢”，优先生成双键上挂着更多烷基的稳定烯烃！'
        ],
        explanation: '根据扎伊采夫规则，消去反应优先脱去含氢较少的 β-碳（C3）上的氢，得到双键取代基更多、热力学更稳定的 2-丁烯作为主要产物。'
      },
      {
        id: 'q-elim-4',
        question: '实验室用浓硫酸与叔丁醇共热脱水制备异丁烯（属于 E1 消去），其速率取决于哪一步？',
        options: [
          '水分子夺取 β-H 的那一步',
          '异丁烯挥发离开烧瓶的速度',
          '质子化后的离去基团 H₂O 离去、生成叔丁基碳正离子中间体的那一步',
          '反应容器搅拌的快慢'
        ],
        correctIndex: 2,
        hints: [
          'E1 意为“单分子消去”，决速步只涉及底物自身断键。',
          '生成高能量的碳正离子中间体需要翻越最高的活化能山峰！'
        ],
        explanation: '在 E1 两步消去中，第一步离去基团脱离生成碳正离子中间体需要克服最高活化能，是整个反应的决速步；第二步去质子生成双键非常迅速。'
      }
    ]
  },

  /* ========================================================================
     MODULE 6: 醛酮羰基亲核加成
     ======================================================================== */
  {
    id: 'carbonyl',
    order: 6,
    badge: '机理 06',
    category: '羰基与酰基',
    difficulty: 2,
    title: '醛酮羰基亲核加成',
    titleEn: 'Nucleophilic Addition to Carbonyls',
    equation: 'CH₃CHO + HCN → CH₃CH(OH)CN',
    analogy: '氧原子把双键电子拽向自己，让羰基碳成了光秃秃的缺电子靶心',
    duration: '4 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '双键上的氧原子特别贪电子，把电子拉向自己后，碳原子变成了一个缺电子的平底大靶心，亲核试剂精准一撞就拼出立体四面体！',
      highschool: '以乙醛与 HCN 加成为例，看懂羰基 C=O 强极性、亲核进攻打开 π键生成四面体醇盐中间体，以及质子化与催化循环。',
      pro: '解析醛酮亲核加成的两步历程：亲核试剂沿 Bürgi–Dunitz 轨线进攻 sp² 羰基碳形成 sp³ 四面体醇盐中间体，随后质子化得氰醇并再生 CN⁻。'
    },
    keyTakeaways: [
      '羰基（C=O）因氧的强电负性高度极化，碳带 δ+ 且为敞开的平面三角形，是天然的亲电靶心。',
      '亲核加成核心两步：亲核试剂用弯箭头进攻羰基碳并打开 π键成四面体醇盐（决速步），再由 O⁻ 抓取质子收尾。',
      '碳原子杂化态从平面 sp² 转变为立体四面体 sp³；空间位阻更小、δ+ 更强的醛通常比酮更活泼。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 40, label: '反应物', labelEn: 'Reactants' },
        { x: 34, y: 84, label: 'TS1 ‡ (决速步)', labelEn: 'TS1 (RDS)', isTS: true },
        { x: 60, y: 46, label: '四面体醇盐', labelEn: 'Alkoxide Int.', isIntermediate: true },
        { x: 78, y: 58, label: 'TS2 ‡', labelEn: 'TS2', isTS: true },
        { x: 94, y: 20, label: 'α-羟基腈', labelEn: 'Cyanohydrin' }
      ],
      activationEnergyLabel: 'Ea1 (亲核进攻)',
      deltaHLabel: '两步亲核加成（放热）'
    },
    scene3d: {
      id: 'carbonyl',
      title: '羰基平面 sp² → 四面体 sp³ 氰醇 3D 转变',
      caption: '旋转模型：看 CN⁻ 沿与 C=O 键轴成约 107° 的轨迹进攻羰基碳，撑开成四面体并经质子化生成中性氰醇 CH₃CH(OH)CN',
      stepProgressMap: [0.0, 0.32, 0.65, 1.0]
    },
    steps: [
      {
        id: 'carb-s1',
        title: '认识羰基 C=O 强极性与敞开靶心',
        titleEn: 'Carbonyl Polarity & Open Planar Target',
        energyX: 8,
        stage: {
          atoms: [
            { id: 'cn_n', el: 'N', x: 106, y: 212, label: 'N', charge: '', partial: '', lonePairs: ['left'], role: '氰基氮原子', hint: '与碳以三键相连，电负性稳定着整个氰负离子。', hands: 3, opacity: 1 },
            { id: 'cn_c', el: 'C', x: 196, y: 212, label: 'C', zhLabel: '氰负碳', charge: '-', partial: '', lonePairs: ['right'], role: '强亲核试剂中心', hint: '带有完整负电荷与一对活泼孤对电子，随时准备进攻缺电子碳！', hands: 3, opacity: 1 },
            { id: 'c1', el: 'C', x: 426, y: 206, label: 'C', zhLabel: '羰基碳', charge: '', partial: 'δ+', lonePairs: [], role: '亲电靶心', hint: '氧把 C=O 电子拉走，使这颗碳带强 δ+，且平面结构敞开极易靠近！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 426, y: 108, label: 'O', zhLabel: '羰基氧', charge: '', partial: 'δ-', lonePairs: ['top', 'right'], role: '吸电子氧原子', hint: '电负性远高于碳，把双键电子云狠狠拽向自己，带 δ-。', hands: 2, opacity: 1 },
            { id: 'me', el: 'R', x: 338, y: 272, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙醛甲基', hint: '乙醛左侧的甲基，体积比酮里的第二个大基团小，位阻不大。', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 514, y: 272, label: 'H', zhLabel: '醛氢', charge: '', partial: '', lonePairs: [], role: '醛基氢', hint: '个头极小几乎没有空间位阻，这是醛比酮更活泼的重要原因！', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-cn', from: 'cn_n', to: 'cn_c', order: 3, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 2, style: 'solid', highlight: true },
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '氧比碳爱抢电子：C=O 键高度极化，平面羰基碳带 δ+ 像敞开的靶心', tone: 'info' },
            { x: 152, y: 150, text: '强亲核试剂 CN⁻\n带孤对电子与负电', tone: 'accent' },
            { x: 590, y: 148, text: 'sp² 平面三角形\n空间位阻小，易进攻', tone: 'warn' }
          ],
          arrows: [],
          halos: [
            { atomId: 'c1', r: 34, color: '#E11D48', opacity: 0.14, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '看乙醛顶上的碳氧双键：红色的氧原子力气很大，把电子拉向自己，搞得中间的碳原子缺电子带正电。更妙的是它摊平着毫无遮挡，简直是个敞开的大靶心！',
          highschool: '在乙醛的羰基 C=O 中，氧的电负性远大于碳，双键电子严重偏向氧，使羰基碳带强 δ+、氧带 δ-。同时平面构型空间位阻小，极易吸引亲核试剂 CN⁻ 靠近。',
          pro: '羰基 C=O 具有显著偶极矩与低能 π* 反键轨道；sp² 杂化的乙醛分子呈平面三角形，醛氢几乎无空间位阻，使羰基碳成为高度亲电的开放靶点。'
        },
        checkpoint: {
          id: 'cp-carb-1',
          type: 'click-atom',
          targetAtomIds: ['c1'],
          prompt: '请点击乙醛（CH₃CHO）分子中最缺电子（带 δ+）、最容易被亲核试剂 CN⁻ 进攻的靶心原子！',
          hints: [
            '亲核试剂 CN⁻ 带负电荷且富电子，它会主动寻找带正电趋势（δ+）的亲电中心。',
            '氧的电负性比碳强得多，所以 C=O 双键中氧带 δ-，而连着它的那颗碳带 δ+。',
            '请直接点击红色双键下方、标着 δ+ 的中心碳原子（C）！'
          ],
          successText: '精准命中！羰基碳既缺电子（δ+）又敞开在平面中央，是所有醛酮亲核加成的第一入口！'
        }
      },
      {
        id: 'carb-s2',
        title: '亲核进攻与 π键打开（决速步）',
        titleEn: 'Nucleophilic Attack & π-Bond Cleavage (RDS)',
        energyX: 34,
        stage: {
          atoms: [
            { id: 'cn_n', el: 'N', x: 178, y: 240, label: 'N', charge: '', partial: '', lonePairs: ['left'], role: '氰基氮', hint: '随氰负离子一起冲向乙醛。', hands: 3, opacity: 1 },
            { id: 'cn_c', el: 'C', x: 266, y: 224, label: 'C', zhLabel: '亲核进攻', charge: '-', partial: '', lonePairs: ['right'], role: '亲核试剂 CN⁻', hint: '用碳上的孤对电子进攻羰基碳，即将形成牢固的新 C–C 共价键！', hands: 3, opacity: 1 },
            { id: 'c1', el: 'C', x: 426, y: 206, label: 'C', zhLabel: '羰基碳', charge: '', partial: 'δ+', lonePairs: [], role: '受攻羰基碳', hint: '接纳新 C–C 键的同时，必须打开较弱的 π键，保证自己只有 4 只手！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 426, y: 108, label: 'O', zhLabel: '羰基氧', charge: '', partial: 'δ-', lonePairs: ['top', 'right'], role: '电子接收池', hint: '乐于接纳退回来的 π键电子对，准备变成带负电的 O⁻。', hands: 2, opacity: 1 },
            { id: 'me', el: 'R', x: 360, y: 294, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙醛甲基', hint: '随着新键形成，正被缓缓向下推开。', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 518, y: 266, label: 'H', zhLabel: '醛氢', charge: '', partial: '', lonePairs: [], role: '醛氢', hint: '随中心碳构型重排向右下偏转。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-cn', from: 'cn_n', to: 'cn_c', order: 3, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 2, style: 'solid', highlight: true },
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '决速步：CN⁻ 进攻羰基碳形成新 C–C 键，同时 π键打开把电子推给氧', tone: 'accent' },
            { x: 208, y: 320, text: '沿与 C=O 键轴成约 107° 的\nBürgi–Dunitz 轨迹进攻', tone: 'info' }
          ],
          arrows: [
            { id: 'arr-carb-1', type: 'full', from: { atomId: 'cn_c', offset: [22, -4] }, to: { atomId: 'c1', offset: [-22, -4] }, bend: -40, label: '① 亲核进攻羰基碳', delay: 0 },
            { id: 'arr-carb-2', type: 'full', from: { bondId: 'b-c1-o1', offset: [8, 0] }, to: { atomId: 'o1', offset: [22, 4] }, bend: 34, label: '② π键电子退回氧', delay: 180 }
          ],
          halos: []
        },
        narration: {
          beginner: '带着负电的氰负离子看准靶心冲上去，把自己的闲置电子对送给碳原子拉起新牵手。为了不超出 4 只手，碳原子立刻把双键里较松的那只手松开，把电子还给氧！',
          highschool: '这是整个反应的决速步：亲核试剂 CN⁻ 用全箭头进攻带 δ+ 的羰基碳形成新 C–C 共价键，同时 C=O 的 π键打开，电子对完全转移给氧原子。',
          pro: '决速步中，CN⁻ 沿与 C=O 键轴呈约 107° 夹角的 Bürgi–Dunitz 轨迹向羰基 π* 轨道供电子，同步驱动 C=O π键异裂并将成键电子对定域至电负性更强的氧原子上。'
        },
        checkpoint: null
      },
      {
        id: 'carb-s3',
        title: '四面体醇盐中间体与夺取质子',
        titleEn: 'Tetrahedral Alkoxide Intermediate & Protonation',
        energyX: 60,
        stage: {
          atoms: [
            { id: 'cn_n', el: 'N', x: 124, y: 218, label: 'N', charge: '', partial: '', lonePairs: ['left'], role: '氰基氮', hint: '已经牢固成为分子骨架的一部分。', hands: 3, opacity: 1 },
            { id: 'cn_c', el: 'C', x: 212, y: 218, label: 'C', zhLabel: '新连氰基', charge: '', partial: '', lonePairs: [], role: '新成键碳', hint: '成功增长了一条碳链，形成全新的碳碳单键！', hands: 4, opacity: 1 },
            { id: 'c1', el: 'C', x: 322, y: 218, label: 'C', zhLabel: '四面体碳', charge: '', partial: '', lonePairs: [], role: 'sp³ 四面体中心', hint: '已从平面三角形撑开成立体四面体，拉满 4 根单键。', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 322, y: 118, label: 'O', zhLabel: '醇盐氧', charge: '-', partial: '', lonePairs: ['top-left', 'left', 'right'], role: '带负电醇盐氧', hint: '接过 π键电子后带上完整负电荷 O⁻，马上向 H–CN 抓一颗质子！', hands: 1, opacity: 1 },
            { id: 'me', el: 'R', x: 280, y: 306, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '四面体取代基', hint: '楔形实键朝向读者前方伸出。', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 406, y: 290, label: 'H', zhLabel: '原醛氢', charge: '', partial: '', lonePairs: [], role: '四面体取代基', hint: '虚楔键朝向屏幕后方伸展。', hands: 1, opacity: 1 },
            { id: 'h2', el: 'H', x: 486, y: 118, label: 'H', zhLabel: '酸性质子', charge: '', partial: 'δ+', lonePairs: [], role: '质子提供者', hint: 'H–CN 中的氢带 δ+，正好被带负电的 O⁻ 夺走！', hands: 1, opacity: 1 },
            { id: 'c2', el: 'C', x: 578, y: 118, label: 'C', charge: '', partial: 'δ-', lonePairs: [], role: '待再生 CN⁻', hint: '氢离开后，它将重新变回带负电的 CN⁻ 继续催化下一轮。', hands: 4, opacity: 1 },
            { id: 'n2', el: 'N', x: 664, y: 118, label: 'N', charge: '', partial: '', lonePairs: ['right'], role: 'HCN 氮原子', hint: '与碳构成氰化氢分子。', hands: 3, opacity: 1 }
          ],
          bonds: [
            { id: 'b-cn', from: 'cn_n', to: 'cn_c', order: 3, style: 'solid', highlight: false },
            { id: 'b-c1-cn', from: 'c1', to: 'cn_c', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'wedge', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'dash', highlight: false },
            { id: 'b-h2-c2', from: 'h2', to: 'c2', order: 1, style: 'solid', highlight: true },
            { id: 'b-c2-n2', from: 'c2', to: 'n2', order: 3, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '四面体醇盐中间体：碳从平面 sp² 变立体 sp³，带负电的 O⁻ 立刻抓质子', tone: 'warn' }
          ],
          arrows: [
            { id: 'arr-carb-3', type: 'full', from: { atomId: 'o1', offset: [22, -4] }, to: { atomId: 'h2', offset: [-18, -4] }, bend: -34, label: '① O⁻ 夺取质子 H⁺', delay: 0 },
            { id: 'arr-carb-4', type: 'full', from: { bondId: 'b-h2-c2', offset: [0, 6] }, to: { atomId: 'c2', offset: [-8, 22] }, bend: 34, label: '② 再生 CN⁻', delay: 180 }
          ],
          halos: [
            { atomId: 'c1', r: 44, color: '#0284C7', opacity: 0.12, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '看中间的碳原子，原本扁扁的它现在撑成了一个立体金字塔！头顶的氧原子拿回电子后带着负电，立刻向旁边的 H–CN 伸手抢走一颗氢来中和自己。',
          highschool: '反应到达能量谷底的四面体醇盐中间体：中心碳变为立体四面体，氧带完整负电荷 O⁻。紧接着 O⁻ 用孤对电子夺取 H–CN 上的质子 H⁺，并释放新的 CN⁻。',
          pro: '形成的 sp³ 四面体醇盐中间体具有较强碱性，迅速与弱酸 HCN 发生低活化能的质子转移，质子化氧原子的同时释放催化物种 CN⁻。'
        },
        checkpoint: {
          id: 'cp-carb-2',
          type: 'choice',
          prompt: 'CN⁻ 进攻乙醛的羰基碳后，中心碳原子的空间构型发生了什么变化？',
          choices: [
            { id: 'a', text: '从平面三角形（sp²）变成了立体四面体（sp³）' },
            { id: 'b', text: '从四面体（sp³）变成了直线形（sp）' },
            { id: 'c', text: '始终保持平面三角形完全不变' },
            { id: 'd', text: '变成了六元环平面结构' }
          ],
          correctChoiceId: 'a',
          hints: [
            '数一数中心碳拉着几个邻居：加成前有 3 个（O、CH₃、H），加成后又多拉了一个 CN！',
            '拉着 3 个邻居的双键碳是平面三角形（sp²）；拉满 4 个单键邻居后就会撑开成立体金字塔。',
            '四个单键在三维空间中最舒展的几何构型是从平面三角形（sp²）撑开为立体四面体（sp³）。'
          ],
          successText: '太棒了！平面变立体四面体是所有羰基亲核加成的标志性变形，记住它就能打通醛酮与酯化！'
        }
      },
      {
        id: 'carb-s4',
        title: '质子化完成：生成 α-羟基腈与催化循环',
        titleEn: 'Cyanohydrin Product & Catalytic Cycle',
        energyX: 94,
        stage: {
          atoms: [
            { id: 'cn_n', el: 'N', x: 116, y: 220, label: 'N', charge: '', partial: '', lonePairs: ['left'], role: '腈基氮', hint: '产物中的氰基（–CN）可以进一步水解变成羧基 –COOH，超实用！', hands: 3, opacity: 1 },
            { id: 'cn_c', el: 'C', x: 204, y: 220, label: 'C', charge: '', partial: '', lonePairs: [], role: '腈基碳', hint: '新接入的碳原子让碳链多了一节。', hands: 4, opacity: 1 },
            { id: 'c1', el: 'C', x: 314, y: 220, label: 'C', zhLabel: '手性碳', charge: '', partial: '', lonePairs: [], role: '产物中心碳', hint: '连着 4 个不同基团（OH、CN、CH₃、H），成了一颗手性碳！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 314, y: 122, label: 'O', zhLabel: '羟基氧', charge: '', partial: '', lonePairs: ['top', 'left'], role: '羟基氧', hint: '中和负电后变为稳定的电中性羟基 –OH。', hands: 2, opacity: 1 },
            { id: 'h2', el: 'H', x: 404, y: 122, label: 'H', zhLabel: '羟基氢', charge: '', partial: '', lonePairs: [], role: '新连质子', hint: '来自 H–CN 的质子已经与氧稳稳牵手。', hands: 1, opacity: 1 },
            { id: 'me', el: 'R', x: 270, y: 308, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '甲基', hint: '稳稳留在产物骨架上。', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 398, y: 292, label: 'H', charge: '', partial: '', lonePairs: [], role: '原醛氢', hint: '稳稳留在产物骨架上。', hands: 1, opacity: 1 },
            { id: 'c2', el: 'C', x: 552, y: 165, label: 'C', zhLabel: '再生 CN⁻', charge: '-', partial: '', lonePairs: ['left'], role: '再生的催化剂', hint: '完好再生！只要极少量碱产生一点 CN⁻，就能推动整瓶 HCN 反应到底。', hands: 3, opacity: 1 },
            { id: 'n2', el: 'N', x: 644, y: 165, label: 'N', charge: '', partial: '', lonePairs: ['right'], role: '再生 CN⁻ 氮', hint: '准备投入下一轮循环！', hands: 3, opacity: 1 }
          ],
          bonds: [
            { id: 'b-cn', from: 'cn_n', to: 'cn_c', order: 3, style: 'solid', highlight: false },
            { id: 'b-c1-cn', from: 'c1', to: 'cn_c', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-h2', from: 'o1', to: 'h2', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'wedge', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'dash', highlight: false },
            { id: 'b-c2-n2', from: 'c2', to: 'n2', order: 3, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '加成完成：生成稳定 α-羟基腈 CH₃CH(OH)CN，且 CN⁻ 再生循环催化！', tone: 'success' },
            { x: 598, y: 232, text: '催化循环：再生 CN⁻\n去进攻下一分子乙醛', tone: 'info' },
            { x: 380, y: 368, text: '规律速记：醛比酮更活泼（位阻更小、δ+ 更强），常用于增长碳链', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 278, y: 210, rx: 185, ry: 120, color: '#059669', opacity: 0.08, dashed: false, label: '' }
          ]
        },
        narration: {
          beginner: '大功告成！氧原子拿到了氢变成稳定的羟基，我们得到了 α-羟基腈，同时又生出一颗新的氰负离子去帮下一位乙醛分子完成任务，像接力赛一样循环不断！',
          highschool: '质子化完成，得到稳定产物 α-羟基腈 CH₃CH(OH)CN，同时再生的 CN⁻ 继续催化下一轮亲核加成。这套“先加碳、再加氢”逻辑适用于绝大多数醛酮加成。',
          pro: '产物 α-羟基腈（氰醇）形成并再生催化量 CN⁻。由于乙醛两侧平面对称，亲核试剂等概率由 Re/Si 两面进攻，最终得到一对等量对映异构体的外消旋混合物。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-carb-1',
        question: '在乙醛（CH₃CHO）与 HCN 的亲核加成中，第一步最先发生的是什么？',
        options: [
          '质子 H⁺ 先进攻带正电的羰基碳',
          '氧原子直接脱离生成乙烯',
          '乙醛的甲基先断裂变成自由基',
          '亲核试剂 CN⁻ 进攻带 δ+ 的羰基碳，同时 C=O 的 π键打开转移给氧'
        ],
        correctIndex: 3,
        hints: [
          '看看谁富电子、谁缺电子：CN⁻ 带负电，羰基碳带 δ+。',
          '全弯箭头从 CN⁻ 指向羰基碳，π键退回氧原子变成 O⁻。'
        ],
        explanation: '因为羰基氧电负性强使羰基碳带强 δ+，强亲核试剂 CN⁻ 率先进攻羰基碳并打开 C=O π键，形成四面体醇盐中间体，随后氧负离子再质子化。'
      },
      {
        id: 'q-carb-2',
        question: '为什么实验室做醛与 HCN 加成时，常加入极少量碱（如 NaOH）或 NaCN 反而能让反应大大加快？',
        options: [
          '因为碱会把乙醛煮沸蒸发',
          '因为纯 HCN 电离度极小，少量碱能产生更多强亲核试剂 CN⁻ 加速决速步',
          '因为碱会破坏 C=O 双键变成单键',
          '因为 NaCN 会把 H⁺ 全部吸收阻止质子化'
        ],
        correctIndex: 1,
        hints: [
          '决速步的速率和谁的浓度直接有关？',
          'HCN 是极弱的酸，本身几乎不解离出 CN⁻；加少量碱把少量 HCN 变成强亲核的 CN⁻！'
        ],
        explanation: 'HCN 是极弱酸，自身提供的 CN⁻ 极少；加入催化量碱后可生成更多强亲核试剂 CN⁻，显著加快决速步的亲核进攻，且 CN⁻ 在第二步会不断再生。'
      },
      {
        id: 'q-carb-3',
        question: '比较乙醛（CH₃CHO）和丙酮（CH₃COCH₃）发生亲核加成的反应活性，谁更快？为什么？',
        options: [
          '丙酮更快，因为两个甲基拉电子',
          '一样快，因为都有 C=O 双键',
          '乙醛更快，因为醛基氢空间位阻小，且只连 1 个供电子甲基，羰基碳 δ+ 更强',
          '丙酮更快，因为丙酮是平面结构而乙醛不是'
        ],
        correctIndex: 2,
        hints: [
          '比较两个因素：门口挤不挤（空间位阻）？靶心缺不缺电子（δ+ 大小）？',
          '甲基体积比氢大且会向碳供电子，减弱碳的正电性并增加位阻。'
        ],
        explanation: '乙醛的羰基一侧是小个子氢原子，空间位阻远小于丙酮的两个甲基；且烷基具有供电子效应，丙酮的两个甲基会中和部分 δ+，因此醛的亲核加成活性普遍高于酮。'
      },
      {
        id: 'q-carb-4',
        question: '乙醛与 HCN 加成生成的 α-羟基腈（CH₃CH(OH)CN）分子中，碳链长度发生了什么变化？',
        options: [
          '增加了一个碳原子（从 2 碳变 3 碳），是有机合成中增长碳链的经典方法',
          '保持 2 个碳原子不变',
          '减少了一个碳原子',
          '碳链翻倍变成 4 个碳'
        ],
        correctIndex: 0,
        hints: [
          '数一数 CH₃CHO 里有几个碳，再数数 CH₃CH(OH)CN 里有几个碳！',
          '亲核试剂 CN⁻ 自己就带了一颗碳原子，新生成了一根 C–C 键。'
        ],
        explanation: 'CN⁻ 通过碳原子与羰基碳成键，使分子净增加一个碳原子（2 碳变 3 碳）；所得氰基后续还可水解为羧基或还原为氨基，是极重要的碳链增长手段。'
      }
    ]
  },

  /* ========================================================================
     MODULE 7: 酸催化酯化（亲核酰基取代）
     ======================================================================== */
  {
    id: 'esterification',
    order: 7,
    badge: '机理 07',
    category: '羰基与酰基',
    difficulty: 3,
    title: '酸催化酯化（亲核酰基取代）',
    titleEn: 'Fischer Esterification (Acyl Substitution)',
    equation: 'CH₃COOH + C₂H₅OH ⇌(H⁺) CH₃COOC₂H₅ + H₂O',
    analogy: '先牵手挤成四面体，再把变成“水分子”的羟基推下车——彻底懂“酸脱羟基醇脱氢”',
    duration: '6 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '高中最常死背的“酸脱羟基、醇脱氢”，其实根本不用背！看动画里它们先挤成一个大四面体，再把乙酸的羟基伪装成水分子推下车，一眼就懂！',
      highschool: '用 5 步严谨动画揭开费歇尔酯化真相：酸催化活化羰基→乙醇进攻成四面体中间体→质子转移→消除脱水→催化剂再生，彻底看透“酸脱羟基醇脱氢”。',
      pro: '完整呈现酸催化亲核酰基取代（加成-消除机理）：羰基质子化活化、醇亲核加成、质子穿梭转化 –OH 为优良离去基 –OH₂⁺、四面体坍塌脱水及可逆平衡控制。'
    },
    keyTakeaways: [
      '在本例乙酸与乙醇的酸催化酯化中，酸催化剂（如浓硫酸）提供的 H⁺ 先质子化羰基氧，增强羰基碳 δ+ 亲电性，让弱亲核的乙醇顺利进攻成四面体中间体。',
      '质子转移（“换帽子”）先将难离去的 –OH 质子化为带正电的 –OH₂⁺，随后 C=O 双键重建使 C–O 键断裂，以中性水分子 H₂O 形式离去。',
      '脱掉的 H₂O 中氧原子来自乙酸的羟基（酸脱羟基），质子来自乙醇（醇脱氢），且全过程每一步都可逆！'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 36, label: '酸 + 醇', labelEn: 'Acid + Alcohol' },
        { x: 32, y: 78, label: 'TS1 ‡ (加成)', labelEn: 'TS1 (Add)', isTS: true },
        { x: 52, y: 46, label: '四面体中间体', labelEn: 'Tetrahedral Int.', isIntermediate: true },
        { x: 72, y: 80, label: 'TS2 ‡ (脱水)', labelEn: 'TS2 (Elim)', isTS: true },
        { x: 94, y: 34, label: '酯 + 水', labelEn: 'Ester + H₂O' }
      ],
      activationEnergyLabel: 'Ea (H⁺ 显著降垒)',
      deltaHLabel: '能量相近 → 典型可逆反应 ⇌'
    },
    scene3d: {
      id: 'esterification',
      title: '亲核酰基取代：平面 → 四面体 → 平面 3D 演示',
      caption: '旋转观察乙酸羰基先被醇进攻膨成四面体，再挤出水分子坍塌回平面酯基',
      stepProgressMap: [0.0, 0.25, 0.52, 0.78, 1.0]
    },
    steps: [
      {
        id: 'est-s1',
        title: '酸催化活化：给羰基氧戴上 H⁺“增压帽”',
        titleEn: 'Acid Activation: Protonating the Carbonyl Oxygen',
        energyX: 12,
        stage: {
          atoms: [
            { id: 'me', el: 'R', x: 236, y: 212, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙酸甲基', hint: '乙酸的骨架尾巴，反应全程稳稳不动。', hands: 1, opacity: 1 },
            { id: 'c1', el: 'C', x: 356, y: 212, label: 'C', zhLabel: '羰基碳', charge: '', partial: 'δ+', lonePairs: [], role: '待活化羰基碳', hint: '还没活化时对弱亲核的乙醇吸引力不够，需要酸催化来给它“加压”！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 356, y: 114, label: 'O', zhLabel: '羰基氧', charge: '', partial: 'δ-', lonePairs: ['top-left', 'top-right'], role: '羰基氧', hint: '用 2 对孤对电子之一抓取酸催化剂提供的质子 H⁺，开启催化第一步。', hands: 2, opacity: 1 },
            { id: 'hc', el: 'H', x: 266, y: 98, label: 'H', zhLabel: '催化质子', charge: '+', partial: '', lonePairs: [], role: '酸催化剂 H⁺', hint: '由本例酸催化剂（如浓硫酸）提供的质子，最后还会完好归还！', hands: 0, opacity: 1 },
            { id: 'o2', el: 'O', x: 422, y: 294, label: 'O', zhLabel: '酸羟基氧', charge: '', partial: '', lonePairs: ['bottom-left', 'top-right'], role: '乙酸羟基氧（主角！）', hint: '请牢牢盯住这颗带琥珀光环的氧！它来自乙酸羟基，最后会变成水离开！', hands: 2, opacity: 1, highlight: '#D97706' },
            { id: 'h2', el: 'H', x: 500, y: 318, label: 'H', zhLabel: '酸羟基氢', charge: '', partial: '', lonePairs: [], role: '乙酸羟基氢', hint: '连在乙酸羟基氧上，稍后跟着一起组成水分子。', hands: 1, opacity: 1 },
            { id: 'o3', el: 'O', x: 564, y: 182, label: 'O', zhLabel: '醇氧', charge: '', partial: '', lonePairs: ['top', 'left'], role: '等待进攻的乙醇氧', hint: '乙醇是电中性的弱亲核试剂（带 2 对孤对电子），正等乙酸被酸活化后立刻出手。', hands: 2, opacity: 0.78 },
            { id: 'et', el: 'R', x: 646, y: 138, label: 'C₂H₅', zhLabel: '乙基', charge: '', partial: '', lonePairs: [], role: '乙醇乙基', hint: '乙醇的乙基尾巴，最后会成为乙酸乙酯的一部分。', hands: 1, opacity: 0.78 },
            { id: 'h3', el: 'H', x: 572, y: 248, label: 'H', zhLabel: '醇氢', charge: '', partial: '', lonePairs: [], role: '乙醇羟基氢', hint: '这就是口诀“醇脱氢”里要脱掉的那颗氢！', hands: 1, opacity: 0.78 }
          ],
          bonds: [
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 2, style: 'solid', highlight: false },
            { id: 'b-c1-o2', from: 'c1', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-o2-h2', from: 'o2', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-et-o3', from: 'et', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-o3-h3', from: 'o3', to: 'h3', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '第1步 酸催化活化：酸催化剂（本例用浓硫酸）提供 H⁺ 结合羰基氧，使羰基碳 δ+ 剧增！', tone: 'info' },
            { x: 168, y: 288, text: '盯紧下方琥珀光环 O：\n它来自乙酸的 –OH！', tone: 'warn' },
            { x: 632, y: 318, text: '乙醇（弱亲核试剂）\n等待羰基活化', tone: 'info' }
          ],
          arrows: [
            { id: 'arr-est-1', type: 'full', from: { atomId: 'o1', offset: [-22, -4] }, to: { atomId: 'hc', offset: [18, -2] }, bend: 46, label: '① 抓催化 H⁺', delay: 0 }
          ],
          halos: []
        },
        narration: {
          beginner: '本例乙酸与乙醇的酸催化酯化，为什么要加入酸催化剂，例如浓硫酸？因为乙醇脾气温柔、冲劲不够。酸催化剂送来一颗带正电的小氢离子戴在乙酸头顶，让碳原子瞬间变得超级缺电子，游戏正式开局！',
          highschool: '第一步是酸催化活化：本例乙酸与乙醇的费歇尔酯化中，酸催化剂（如浓硫酸）提供的质子 H⁺ 结合到乙酸的羰基氧上，形成 C=O⁺H，极大增强了羰基碳的 δ+ 亲电性，从而大幅降低反应活化能。',
          pro: '乙醇为弱亲核试剂，难以直接进攻未活化羧酸。催化质子（可由浓硫酸或其他酸催化剂提供）先质子化羰基氧（而非羟基氧），形成共轭酸 C=O⁺H，显著降低羰基 π* 轨道能量并放大碳的亲电性。'
        },
        checkpoint: null
      },
      {
        id: 'est-s2',
        title: '乙醇亲核加成，冲击活化羰基',
        titleEn: 'Nucleophilic Attack by Ethanol',
        energyX: 32,
        stage: {
          atoms: [
            { id: 'me', el: 'R', x: 236, y: 212, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙酸甲基', hint: '保持相连。', hands: 1, opacity: 1 },
            { id: 'c1', el: 'C', x: 356, y: 212, label: 'C', zhLabel: '活化羰基碳', charge: '', partial: 'δ+', lonePairs: [], role: '超强亲电中心', hint: '头顶的 O⁺ 拼命拉电子，使这颗碳像磁铁一样吸住乙醇的氧原子！', hands: 4, opacity: 1, highlight: '#E11D48' },
            { id: 'o1', el: 'O', x: 356, y: 114, label: 'O', zhLabel: '质子化氧', charge: '+', partial: '', lonePairs: ['right'], role: '带正电羰基氧', hint: '带上正电（3 键 + 1 对孤对电子）后拼命把 C=O 双键电子拉向自己，准备接收 π键电子中和正电。', hands: 3, opacity: 1 },
            { id: 'hc', el: 'H', x: 274, y: 98, label: 'H', zhLabel: '催化质子', charge: '', partial: '', lonePairs: [], role: '已结合的催化氢', hint: '乖乖待在羰基氧上当“增压帽”。', hands: 1, opacity: 1 },
            { id: 'o2', el: 'O', x: 422, y: 294, label: 'O', zhLabel: '酸羟基氧', charge: '', partial: '', lonePairs: ['bottom-left', 'top-right'], role: '乙酸羟基氧', hint: '来自乙酸的 –OH，仍在下方静待下一步变身。', hands: 2, opacity: 1, highlight: '#D97706' },
            { id: 'h2', el: 'H', x: 500, y: 318, label: 'H', zhLabel: '酸羟基氢', charge: '', partial: '', lonePairs: [], role: '乙酸羟基氢', hint: '随酸羟基氧相连。', hands: 1, opacity: 1 },
            { id: 'o3', el: 'O', x: 506, y: 184, label: 'O', zhLabel: '进攻醇氧', charge: '', partial: '', lonePairs: ['left', 'top'], role: '亲核试剂乙醇氧', hint: '伸出孤对电子全箭头进攻活化羰基碳，把整个乙醇挂上去！', hands: 2, opacity: 1 },
            { id: 'et', el: 'R', x: 598, y: 146, label: 'C₂H₅', zhLabel: '乙基', charge: '', partial: '', lonePairs: [], role: '乙醇乙基', hint: '随着乙醇氧一起靠近乙酸。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 526, y: 250, label: 'H', zhLabel: '醇氢', charge: '', partial: '', lonePairs: [], role: '乙醇羟基氢', hint: '马上就会被转交给下方的酸羟基氧！', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 2, style: 'solid', highlight: true },
            { id: 'b-o1-hc', from: 'o1', to: 'hc', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o2', from: 'c1', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-o2-h2', from: 'o2', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-et-o3', from: 'et', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-o3-h3', from: 'o3', to: 'h3', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '第2步 亲核加成：活化后的羰基碳吸住乙醇氧的孤对电子，π键顺势打开', tone: 'accent' }
          ],
          arrows: [
            { id: 'arr-est-2', type: 'full', from: { atomId: 'o3', offset: [-22, -2] }, to: { atomId: 'c1', offset: [22, -6] }, bend: 38, label: '① 乙醇氧亲核进攻', delay: 0 },
            { id: 'arr-est-3', type: 'full', from: { bondId: 'b-c1-o1', offset: [-8, 0] }, to: { atomId: 'o1', offset: [-16, 14] }, bend: -36, label: '② π键打开中和 O⁺', delay: 180 }
          ],
          halos: []
        },
        narration: {
          beginner: '乙酸羰基被活化后吸引力爆棚！右边的乙醇立刻用自己的红氧原子伸手牵住碳原子，同时头顶的双键顺势打开，两个分子成功合体啦！',
          highschool: '第二步亲核加成：乙醇的氧原子用孤对电子全箭头进攻高度缺电子的羰基碳，同时 C=O π键打开归还给质子化氧原子，中和其正电荷。',
          pro: '乙醇氧原子的孤对电子亲核进攻活化羰基碳（TS1 决速步之一），伴随 C=O π键断裂，使中心碳由 sp² 平面向 sp³ 四面体中间体演化。'
        },
        checkpoint: {
          id: 'cp-est-1',
          type: 'click-atom',
          targetAtomIds: ['o3'],
          prompt: '请点击乙醇（C₂H₅OH）分子中用孤对电子向乙酸羰基碳发起亲核进攻的那颗原子！',
          hints: [
            '亲核进攻需要“孤对电子”做武器——乙基（C₂H₅）和氢（H）都没有闲置孤对电子。',
            '看向右侧的乙醇分子（C₂H₅–O–H），红色的氧原子身上正揣着孤对电子！',
            '请直接点击右侧乙醇分子里那颗红色的氧原子（O）！'
          ],
          successText: '完全正确！正是乙醇的氧原子直接连上了乙酸羰基碳，所以这颗醇氧最后会稳稳留在乙酸乙酯里！'
        }
      },
      {
        id: 'est-s3',
        title: '四面体中间体与质子转移（“换帽子”）',
        titleEn: 'Tetrahedral Intermediate & Proton Transfer',
        energyX: 52,
        stage: {
          atoms: [
            { id: 'me', el: 'R', x: 240, y: 214, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙酸甲基', hint: '此时中心碳连着四个单键，挤成了立体四面体！', hands: 1, opacity: 1 },
            { id: 'c1', el: 'C', x: 356, y: 214, label: 'C', zhLabel: '四面体碳', charge: '', partial: '', lonePairs: [], role: '四面体中间体中心', hint: '四个单键满满当当，必须挑一个最容易离开的基团推下车！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 356, y: 116, label: 'O', zhLabel: '羟基氧', charge: '', partial: '', lonePairs: ['right', 'top'], role: '电中性羟基氧', hint: '已经变成中性 –OH（2 键 + 2 对孤对电子），下一步它将用孤对电子帮我们重建 C=O 双键！', hands: 2, opacity: 1 },
            { id: 'hc', el: 'H', x: 274, y: 98, label: 'H', zhLabel: '催化质子', charge: '', partial: '', lonePairs: [], role: '催化氢', hint: '暂时留在上方氧原子上。', hands: 1, opacity: 1 },
            { id: 'o2', el: 'O', x: 424, y: 294, label: 'O', zhLabel: '酸羟基氧', charge: '', partial: '', lonePairs: ['top-right', 'right'], role: '即将质子化的羟基氧', hint: '普通 –OH 很难离去；接过 H⁺ 变成带正电的 –OH₂⁺ 后，断 C–O 键时就能以中性水分子 H₂O 顺利离开！', hands: 2, opacity: 1, highlight: '#D97706' },
            { id: 'h2', el: 'H', x: 360, y: 334, label: 'H', zhLabel: '酸羟基氢', charge: '', partial: '', lonePairs: [], role: '乙酸羟基氢', hint: '即将和转过来的醇氢会合组成 –OH₂⁺ 并最终以 H₂O 离去！', hands: 1, opacity: 1 },
            { id: 'o3', el: 'O', x: 474, y: 186, label: 'O', zhLabel: '带正电醇氧', charge: '+', partial: '', lonePairs: ['top'], role: '质子化醇氧', hint: '刚伸出孤对电子成键而形成 3 键 + 1 对孤对电子（形式电荷 +1），正想把多余的 H⁺ 转手送出去。', hands: 3, opacity: 1 },
            { id: 'et', el: 'R', x: 598, y: 132, label: 'C₂H₅', zhLabel: '乙基', charge: '', partial: '', lonePairs: [], role: '乙基', hint: '已经稳稳接在酯的雏形上。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 522, y: 248, label: 'H', zhLabel: '醇脱的氢', charge: '', partial: '', lonePairs: [], role: '被转移的质子', hint: '这颗来自乙醇的氢正被“换帽子”转移给乙酸羟基氧！', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'wedge', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-hc', from: 'o1', to: 'hc', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o2', from: 'c1', to: 'o2', order: 1, style: 'dash', highlight: false },
            { id: 'b-o2-h2', from: 'o2', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o3', from: 'c1', to: 'o3', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-et-o3', from: 'et', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-o3-h3', from: 'o3', to: 'h3', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 28, text: '第3步 质子转移（“换帽子”）：先将 –OH 质子化为带正电的 –OH₂⁺，为断键离去 H₂O 铺路', tone: 'warn' },
            { x: 162, y: 316, text: '拥挤的四面体中间体\n（溶液中经溶剂分子传递 H⁺）', tone: 'info' }
          ],
          arrows: [
            { id: 'arr-est-4', type: 'full', from: { atomId: 'o2', offset: [22, 6] }, to: { atomId: 'h3', offset: [-12, 14] }, bend: 50, label: '① 酸羟基氧接质子', delay: 0 },
            { id: 'arr-est-5', type: 'full', from: { bondId: 'b-o3-h3', offset: [10, -4] }, to: { atomId: 'o3', offset: [22, 4] }, bend: 64, label: '② 醇氧归中性', delay: 180 }
          ],
          halos: [
            { atomId: 'c1', r: 46, color: '#0284C7', opacity: 0.12, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '现在四个基团挤成了一个拥挤的四面体！直接推走羟基太费劲了，于是发生神奇的“换帽子”：把乙醇氧多余的氢转给乙酸原本的羟基，先让它变成带正电的 –OH₂⁺，下一步断键时就能变成中性的水分子轻松下车！',
          highschool: '第三步质子转移：四面体中间体里，质子从带正电的乙醇氧转移到乙酸原本的 –OH 上，先把极差离去基团 –OH 质子化为带正电的 –OH₂⁺，使下一步 C–O 键断裂后能以中性水分子 H₂O 顺利离去。',
          pro: '在质子性溶剂介导下，四面体中间体发生快速分子间质子穿梭：先将热力学难离去的 –OH 质子化为带正电的优良离去基团 –OH₂⁺，使其随后在 C–O 键断裂时以中性 H₂O 分子离去。'
        },
        checkpoint: null
      },
      {
        id: 'est-s4',
        title: '消除脱水（四面体坍塌！真相揭晓）',
        titleEn: 'Tetrahedral Collapse & Water Elimination',
        energyX: 72,
        stage: {
          atoms: [
            { id: 'me', el: 'R', x: 240, y: 214, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '乙酸甲基', hint: '准备恢复平面构型。', hands: 1, opacity: 1 },
            { id: 'c1', el: 'C', x: 356, y: 214, label: 'C', zhLabel: '酰基碳', charge: '', partial: '', lonePairs: [], role: '正在坍塌的中心碳', hint: '上方双键重新压下来，顺势使 C–O 键断裂，将 –OH₂⁺ 以中性水分子 H₂O 推出！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 356, y: 116, label: 'O', zhLabel: '回流氧', charge: '', partial: '', lonePairs: ['left', 'top-right'], role: '重建双键的氧', hint: '中性羟基氧带 2 对孤对电子，其中 1 对往下回流强力重建稳固的 C=O 双键！', hands: 2, opacity: 1 },
            { id: 'hc', el: 'H', x: 274, y: 98, label: 'H', zhLabel: '催化质子', charge: '', partial: '', lonePairs: [], role: '待归还催化剂', hint: 'C=O 重建后，这颗催化质子将立刻脱离回归溶液。', hands: 1, opacity: 1 },
            { id: 'o2', el: 'O', x: 436, y: 298, label: 'O', zhLabel: '质子化羟基氧', charge: '+', partial: '', lonePairs: ['bottom-left'], role: '带正电优良离去基团 –OH₂⁺', hint: '看清楚！它尚连在碳上时为带 +1 电荷的 –OH₂⁺（3 键 + 1 对孤对电子）；C–O 键断裂获得电子对后，即以中性 H₂O 离去，这颗氧原本就是乙酸的羟基氧！', hands: 3, opacity: 1, highlight: '#D97706' },
            { id: 'h2', el: 'H', x: 512, y: 326, label: 'H', zhLabel: '原酸氢', charge: '', partial: '', lonePairs: [], role: '水分子氢1', hint: '来自乙酸羟基的氢。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 522, y: 262, label: 'H', zhLabel: '原醇氢', charge: '', partial: '', lonePairs: [], role: '水分子氢2', hint: '来自乙醇羟基的氢！', hands: 1, opacity: 1 },
            { id: 'o3', el: 'O', x: 478, y: 178, label: 'O', zhLabel: '酯氧(醇来)', charge: '', partial: '', lonePairs: ['top-left', 'top-right'], role: '留在酯里的乙醇氧', hint: '已经变成电中性 –OC₂H₅（2 键 + 2 对孤对电子），安稳留在乙酸乙酯分子中！', hands: 2, opacity: 1 },
            { id: 'et', el: 'R', x: 584, y: 150, label: 'C₂H₅', zhLabel: '乙基', charge: '', partial: '', lonePairs: [], role: '酯的乙基', hint: '与乙醇氧一起留在乙酸乙酯里。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-hc', from: 'o1', to: 'hc', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o2', from: 'c1', to: 'o2', order: 1, style: 'solid', highlight: true },
            { id: 'b-o2-h2', from: 'o2', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-o2-h3', from: 'o2', to: 'h3', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o3', from: 'c1', to: 'o3', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-et-o3', from: 'et', to: 'o3', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '第4步 消除脱水：C–O 断裂后 –OH₂⁺ 以中性 H₂O 离去（氧来自乙酸，氢来自乙醇）！', tone: 'accent' },
            { x: 158, y: 342, text: '“酸脱羟基，醇脱氢”\n用 ¹⁸O 同位素示踪已完全证实！', tone: 'warn' }
          ],
          arrows: [
            { id: 'arr-est-6', type: 'full', from: { atomId: 'o1', offset: [-20, 8] }, to: { bondId: 'b-c1-o1', offset: [-8, 0] }, bend: 46, label: '① 回流重建 C=O', delay: 0 },
            { id: 'arr-est-7', type: 'full', from: { bondId: 'b-c1-o2', offset: [-8, 4] }, to: { atomId: 'o2', offset: [-22, -2] }, bend: 58, label: '② 断键离去 H₂O', delay: 180 }
          ],
          halos: []
        },
        narration: {
          beginner: '最激动人心的瞬间到了！头顶氧原子把电子倒回来重新拼出双键，碳氧键一断，下面带正电的 –OH₂⁺ 拿到电子对后，立刻以中性水分子的身份一脚下车！你看那颗带光环的氧本来就是乙酸的，彻底明白酸脱羟基醇脱氢了吧！',
          highschool: '第四步四面体坍塌脱水：上方羟基氧的孤对电子回流重建 C=O 双键，使 C–O 键异裂，带正电的 –OH₂⁺ 带着成键电子对以中性 H₂O 分子离去。清晰可见，脱去的水中氧原子来自乙酸羟基，乙醇只脱去了氢！',
          pro: '四面体中间体坍塌（消除步）：羟基孤对电子回流重构强 C=O π键，驱动 C–O 键异裂，使带正电的质子化羟基 –OH₂⁺ 以中性 H₂O 分子离去。这从机理上严谨阐明了 ¹⁸O 同位素标记所证实的“酰氧键断裂（酸脱羟基）”。'
        },
        checkpoint: {
          id: 'cp-est-2',
          type: 'choice',
          prompt: '在乙酸（CH₃COOH）与乙醇（C₂H₅OH）的酸催化酯化反应中，生成的水分子 H₂O 里的氧原子究竟来自哪里？',
          choices: [
            { id: 'a', text: '来自乙醇的羟基 –OH（醇脱羟基，酸脱氢）' },
            { id: 'b', text: '来自乙酸的羟基 –OH（酸脱羟基，醇脱氢）' },
            { id: 'c', text: '来自浓硫酸催化剂里的硫酸根' },
            { id: 'd', text: '来自空气中的氧气分子' }
          ],
          correctChoiceId: 'b',
          hints: [
            '盯紧动画里那颗带着琥珀光环、在第 4 步变成水分子被踢下车的氧原子！',
            '回顾第 1 步和第 2 步：乙醇用自己的氧牵住了乙酸碳并留在了酯里，而乙酸原来的 –OH 接过质子变成了 –OH₂⁺，断键后以中性 H₂O 离去。',
            '水里的氧来自乙酸的羟基，乙醇只贡献了质子 H⁺，即“酸脱羟基、醇脱氢”。'
          ],
          successText: '彻底通透！再也不用死背“酸脱羟基醇脱氢”啦——你亲眼看到了乙酸羟基如何先质子化为 –OH₂⁺、再以中性 H₂O 离去！'
        }
      },
      {
        id: 'est-s5',
        title: '脱去催化 H⁺，生成水果香乙酸乙酯',
        titleEn: 'Deprotonation to Ethyl Acetate & Catalyst Regeneration',
        energyX: 93,
        stage: {
          atoms: [
            { id: 'hc', el: 'H', x: 176, y: 102, label: 'H', zhLabel: '再生 H⁺', charge: '+', partial: '', lonePairs: [], role: '归还的酸催化剂', hint: '功成身退！脱去这颗 H⁺ 归还催化剂，立刻继续催化下一对酸和醇。', hands: 0, opacity: 1 },
            { id: 'me', el: 'R', x: 170, y: 218, label: 'CH₃', zhLabel: '甲基', charge: '', partial: '', lonePairs: [], role: '酯的甲基端', hint: '乙酸乙酯左侧的甲基。', hands: 1, opacity: 1 },
            { id: 'c1', el: 'C', x: 284, y: 218, label: 'C', zhLabel: '酯羰基碳', charge: '', partial: '', lonePairs: [], role: '酯基中心碳', hint: '重新变回清爽的 sp² 平面三角形构型！', hands: 4, opacity: 1 },
            { id: 'o1', el: 'O', x: 284, y: 118, label: 'O', zhLabel: '羰基氧', charge: '', partial: '', lonePairs: ['top-left', 'top-right'], role: '酯羰基氧', hint: '稳固的 C=O 双键已经重建完成。', hands: 2, opacity: 1 },
            { id: 'o3', el: 'O', x: 398, y: 218, label: 'O', zhLabel: '来自乙醇的 O', charge: '', partial: '', lonePairs: ['top', 'bottom'], role: '酯烷氧基氧', hint: '这颗来自乙醇的氧稳稳留在乙酸乙酯分子中（若用 ¹⁸O 标记乙醇，¹⁸O 全在这里！）。', hands: 2, opacity: 1 },
            { id: 'et', el: 'R', x: 508, y: 218, label: 'C₂H₅', zhLabel: '乙基', charge: '', partial: '', lonePairs: [], role: '酯乙基端', hint: '共同构成带着水果清香的乙酸乙酯 CH₃COOC₂H₅！', hands: 1, opacity: 1 },
            { id: 'o2', el: 'O', x: 604, y: 290, label: 'O', zhLabel: '来自乙酸的 O', charge: '', partial: '', lonePairs: ['top-left', 'top-right'], role: '产物水分子氧', hint: '来自乙酸羟基的氧，带着两颗氢作为中性水分子 H₂O 离开！', hands: 2, opacity: 1, highlight: '#D97706' },
            { id: 'h2', el: 'H', x: 552, y: 326, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子氢', hint: '原乙酸羟基上的氢。', hands: 1, opacity: 1 },
            { id: 'h3', el: 'H', x: 656, y: 326, label: 'H', charge: '', partial: '', lonePairs: [], role: '水分子氢', hint: '原乙醇羟基上的氢。', hands: 1, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-me', from: 'c1', to: 'me', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-o1', from: 'c1', to: 'o1', order: 2, style: 'solid', highlight: '#059669' },
            { id: 'b-c1-o3', from: 'c1', to: 'o3', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-et-o3', from: 'et', to: 'o3', order: 1, style: 'solid', highlight: false },
            { id: 'b-o2-h2', from: 'o2', to: 'h2', order: 1, style: 'solid', highlight: false },
            { id: 'b-o2-h3', from: 'o2', to: 'h3', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '酯化完成：得到水果香乙酸乙酯 CH₃COOC₂H₅ + H₂O，催化 H⁺ 归还！', tone: 'success' },
            { x: 604, y: 230, text: '产物 H₂O\n(O 来自乙酸)', tone: 'warn' },
            { x: 340, y: 368, text: '每一步皆可逆：本例用浓硫酸还可吸水，拉动化学平衡向生成酯移动！', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 340, y: 196, rx: 205, ry: 95, color: '#059669', opacity: 0.08, dashed: false, label: '' }
          ]
        },
        narration: {
          beginner: '最后摘掉头顶借来的催化小氢离子，充满水果清香的乙酸乙酯和清水就诞生啦！因为每一步都能倒着走，实验室里用浓硫酸还能顺手吸走水分，帮我们多产一些酯！',
          highschool: '第五步脱去催化质子 H⁺ 归还酸催化剂，得到带有水果香味的乙酸乙酯与水。因为反应物与产物能量相近，酯化是典型可逆反应，吸水或加过量醇可提高产率。',
          pro: '质子化酯脱质子再生 H⁺ 催化剂，完成亲核酰基取代循环。由于 ΔG° ≈ 0，费歇尔酯化呈高度可逆性，工业与实验常借分水器移去 H₂O 或过量醇依勒夏特列原理驱动正向移动。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-est-1',
        question: '若用同位素 ¹⁸O 标记乙醇（C₂H₅¹⁸OH）与普通乙酸（CH₃COOH）在酸催化下发生酯化反应，¹⁸O 会出现在哪里？',
        options: [
          '全部出现在产物水（H₂¹⁸O）中',
          '一半在水里，一半在乙酸乙酯里',
          '全部出现在产物乙酸乙酯（CH₃CO¹⁸OC₂H₅）中',
          '全部进入催化剂里'
        ],
        correctIndex: 2,
        hints: [
          '回忆动画第 2 步和第 4 步：乙醇用哪颗原子去连乙酸羰基碳？',
          '“酸脱羟基，醇脱氢”：被踢成水分子的氧来自乙酸，乙醇的氧一直留在酯里！'
        ],
        explanation: '乙醇的氧原子直接亲核进攻乙酸羰基碳并留在酯分子中，脱去的 H₂O 的氧则来自乙酸的羟基，因此 ¹⁸O 全部进入产物乙酸乙酯 CH₃CO¹⁸OC₂H₅ 中。'
      },
      {
        id: 'q-est-2',
        question: '在费歇尔酯化机理中，第三步“质子转移（换帽子）”的核心作用是什么？',
        options: [
          '先将难离去的 –OH 质子化为带正电的 –OH₂⁺，使其在 C–O 键断裂后以中性 H₂O 分子离去',
          '把碳碳单键变成碳碳三键',
          '中和酸催化剂让反应立刻停止',
          '把乙酸乙酯重新分解成甲烷'
        ],
        correctIndex: 0,
        hints: [
          'OH⁻ 是强碱，很难直接带电子离开；但 C–O 键断裂后离去的中性水分子 H₂O 非常稳定！',
          '给乙酸原本的 –OH 戴上一颗质子变成带正电的 –OH₂⁺，断键后就能以中性 H₂O 离去。'
        ],
        explanation: '氢氧根（OH⁻）是极差的离去基团；通过质子转移先将 –OH 质子化为带正电的 –OH₂⁺，随后 C–O 键断裂时电子对归氧原子，即可作为稳定的中性水分子 H₂O 顺利离去。'
      },
      {
        id: 'q-est-3',
        question: '实验室制取乙酸乙酯时，浓硫酸在反应中同时扮演哪两种关键角色？',
        options: [
          '氧化剂和还原剂',
          '提供反应所需的碳原子骨架',
          '染色剂和冷却剂',
          '催化剂（提供 H⁺ 活化羰基降活化能）与吸水剂（移走 H₂O 促使平衡正向移动）'
        ],
        correctIndex: 3,
        hints: [
          '第 1 步是谁帮乙酸羰基氧戴上了 H⁺“增压帽”？',
          '第 5 步提到酯化是可逆反应，把产物里的水吸走会让平衡往哪边移？'
        ],
        explanation: '浓硫酸一方面提供催化质子 H⁺ 活化羰基、显著降低反应活化能；另一方面利用强吸水性移去产物水，依据勒夏特列原理推动可逆平衡向生成乙酸乙酯方向移动。'
      },
      {
        id: 'q-est-4',
        question: '对比“醛酮亲核加成”与“羧酸亲核酰基取代（酯化）”，为什么酯化最后能重新恢复 C=O 双键，而乙醛加 HCN 却停留在四面体醇？',
        options: [
          '因为乙醛分子里没有氧原子',
          '因为乙醛的四面体中间体上只有 H⁻ 和 CH₃⁻（极难离去），而羧酸的四面体中间体上有可转化为 H₂O 的优良离去基团',
          '因为酯化反应温度比零度还低',
          '因为 HCN 不会形成四面体中间体'
        ],
        correctIndex: 1,
        hints: [
          '对比两者四面体中间体上连着的基团：乙醛连的是 –H 和 –CH₃，乙酸连的是 –OH（可变成 –OH₂⁺）。',
          '谁能“体面辞职”离开，双键才能压下来把谁推下车！'
        ],
        explanation: '醛酮四面体中间体相连的 H⁻ 与烷基负离子（R⁻）碱性极强，完全无法作为离去基团离开，只能质子化停在加成产物；而羧酸衍生物含有可离去的杂原子基团（如 –OH₂⁺），因而走“加成-消除”重建 C=O 双键。'
      }
    ]
  },

  /* ========================================================================
     MODULE 8: 苯环亲电取代（SEAr）
     ======================================================================== */
  {
    id: 'sear',
    order: 8,
    badge: '机理 08',
    category: '芳香取代',
    difficulty: 3,
    title: '苯环亲电取代（SEAr）',
    titleEn: 'Electrophilic Aromatic Substitution',
    equation: 'C₆H₆ + Br₂ —(FeBr₃)→ C₆H₅Br + HBr',
    analogy: '苯环像护盾极稳的城堡，被强敌撞破一角后，宁愿扔掉一个 H⁺ 也要立刻恢复护盾',
    duration: '5 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '苯环像一座拥有环形超级护盾的稳固城堡！用催化剂 FeBr₃ 极化活化溴分子，造出强亲电物种撞破一角后，城堡宁可扔掉一颗小氢离子，也要火速把护盾修好！',
      highschool: '以苯与液溴的铁催化溴代为例，分 5 步看懂 Br₂ 极化活化（图中简写为强亲电体 Br⁺）、σ-络合物 5 碳共轭与 C2/C4/C6 正电荷分布、去质子恢复芳香护盾及苯环“易取代、难加成”的原因。',
      pro: '深度剖析芳香亲电取代（SEAr）：路易斯酸 FeBr₃ 极化活化 Br₂、决速步打破芳香性形成 5 碳 4π 共轭的 Wheland 芳鎓 σ-络合物、快速去质子恢复 6π 芳香性与催化剂再生。'
    },
    keyTakeaways: [
      '苯环的 6π 芳香性极其稳定，普通 Br₂ 攻不动；需由路易斯酸 FeBr₃ 使 Br₂ 极化形成强亲电物种（教学图中简写为 Br⁺）才能突破护盾。',
      '亲电进攻（决速步）使 C1 转为 sp³ 中心，其余 5 个 sp² 碳构成含 4 个 π 电子的共轭片段；三个主要共振极限式的形式正电荷分别在 C2、C4、C6（共振同时离域，并非轮流切换）。',
      '第二步去质子化让 C–H 键电子倒回苯环，瞬间重建高稳定性芳香护盾——这正是苯环“易取代、难加成”的终极秘密！'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 36, label: '苯 + Br₂', labelEn: 'Benzene + Br₂' },
        { x: 34, y: 88, label: 'TS1 ‡ (决速步)', labelEn: 'TS1 (RDS)', isTS: true },
        { x: 56, y: 60, label: 'σ-络合物', labelEn: 'σ-Complex', isIntermediate: true },
        { x: 76, y: 70, label: 'TS2 ‡ (去质子)', labelEn: 'TS2', isTS: true },
        { x: 94, y: 22, label: '溴苯 + HBr', labelEn: 'C₆H₅Br + HBr' }
      ],
      activationEnergyLabel: 'Ea1 (打破芳香性)',
      deltaHLabel: '恢复芳香性 → 显著放热'
    },
    scene3d: {
      id: 'sear',
      title: '苯环平面 → σ-络合物四面体凸起 → 恢复平面 3D 演示',
      caption: '拖动旋转，看亲电物种（简写为 Br⁺）进攻使 C1 凸出成 sp³，其余 5 个 sp² 碳维持 4π 共轭，去质子后弹回完美平面',
      stepProgressMap: [0.0, 0.25, 0.55, 0.8, 1.0]
    },
    steps: [
      {
        id: 'sear-s1',
        title: '催化剂 FeBr₃ 极化活化 Br₂（简写为强亲电体 Br⁺）',
        titleEn: 'Lewis Acid Catalyst Polarizes Br₂ (Active Electrophile)',
        energyX: 10,
        stage: {
          atoms: [
            { id: 'c1', el: 'C', x: 334, y: 214, label: 'C', zhLabel: 'C1 碳', charge: '', partial: '', lonePairs: [], role: '苯环进攻位点', hint: '苯环 6 个碳完全等价，我们特别画出 C1 上这颗即将被取代的氢。', hands: 4, opacity: 1 },
            { id: 'c2', el: 'C', x: 296, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '与全环共享 6 颗离域 π 电子，拥有极稳的芳香性。', hands: 4, opacity: 1 },
            { id: 'c3', el: 'C', x: 220, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '共轭大 π 键成员。', hands: 4, opacity: 1 },
            { id: 'c4', el: 'C', x: 182, y: 214, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '共轭大 π 键成员。', hands: 4, opacity: 1 },
            { id: 'c5', el: 'C', x: 220, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '共轭大 π 键成员。', hands: 4, opacity: 1 },
            { id: 'c6', el: 'C', x: 296, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '共轭大 π 键成员。', hands: 4, opacity: 1 },
            { id: 'h1', el: 'H', x: 404, y: 214, label: 'H', zhLabel: '环上氢', charge: '', partial: '', lonePairs: [], role: '待取代氢原子', hint: '连在苯环 C1 上，其余 5 颗等价氢为画面清爽已省略。', hands: 1, opacity: 1 },
            { id: 'br1', el: 'Br', x: 482, y: 152, label: 'Br', zhLabel: '极化溴', charge: '', partial: 'δ+', lonePairs: ['top', 'left', 'bottom'], role: '强亲电端（简写为 Br⁺）', hint: '成单键中性溴带 3 对孤对电子；右侧溴与 FeBr₃ 配位拉电子后，这颗左侧溴变得极度缺电子！', hands: 1, opacity: 1 },
            { id: 'br2', el: 'Br', x: 566, y: 152, label: 'Br', charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'], role: '配位极化溴', hint: '成单键带 3 对孤对电子，伸出一对孤对电子与缺电子的 FeBr₃ 配位，使 Br–Br 键高度极化。', hands: 1, opacity: 1 },
            { id: 'fe', el: 'Fe', x: 614, y: 256, label: 'FeBr₃', zhLabel: '催化剂', charge: '', partial: '', lonePairs: [], role: '路易斯酸催化剂', hint: '像一把强力磁铁扳手，与 Br₂ 配位极化形成强亲电物种（图中简写为 Br⁺）！', hands: 3, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-c2', from: 'c1', to: 'c2', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c2-c3', from: 'c2', to: 'c3', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c3-c4', from: 'c3', to: 'c4', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c4-c5', from: 'c4', to: 'c5', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c5-c6', from: 'c5', to: 'c6', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c6-c1', from: 'c6', to: 'c1', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-br1-br2', from: 'br1', to: 'br2', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 28, text: '第1步 活化溴分子：FeBr₃ 使 Br₂ 极化形成强亲电物种（教学图中简写为 Br⁺）', tone: 'info' },
            { x: 258, y: 376, text: '芳香大 π键护盾\n极其稳定，普通 Br₂ 攻不动', tone: 'success' }
          ],
          arrows: [
            { id: 'arr-sear-1', type: 'full', from: { atomId: 'br2', offset: [18, 12] }, to: { atomId: 'fe', offset: [4, -24] }, bend: -28, label: '① 催化剂配位极化', delay: 0 },
            { id: 'arr-sear-2', type: 'full', from: { bondId: 'b-br1-br2', offset: [0, -6] }, to: { atomId: 'br2', offset: [-10, -20] }, bend: -34, label: '② 极化活化（简写 Br⁺）', delay: 180 }
          ],
          halos: [
            { x: 258, y: 214, r: 50, color: '#0F766E', opacity: 0.14, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '左边的苯环像一座套着环形超级护盾的城堡，普通的溴分子根本敲不动它！于是请来三溴化铁当帮手，把溴分子拉得极度不平衡，形成超级缺电子的强亲电物种，在教学图里我们把它简写成带正电的溴正离子！',
          highschool: '第一步活化溴分子：因为苯环芳香性极稳，普通 Br₂ 无法进攻。催化剂 FeBr₃ 使 Br₂ 高度极化，形成更强的亲电物种（图中简写为 Br⁺，伴随配离子 FeBr₄⁻）。',
          pro: '苯环具有约 150 kJ/mol 的芳香稳定化能，非极性 Br₂ 亲电性不足。路易斯酸 FeBr₃ 配位极化 Br–Br 键，形成高活性强极化络合物 Brδ⁺–Br–FeBr₃δ⁻（机理示意中常简写为活性亲电体 Br⁺，而非溶液中存在大量游离 Br⁺）。'
        },
        checkpoint: null
      },
      {
        id: 'sear-s2',
        title: '苯环 π 电子进攻活化溴（简写 Br⁺，决速步）',
        titleEn: 'Electrophilic Attack on Benzene Ring (RDS)',
        energyX: 34,
        stage: {
          atoms: [
            { id: 'c1', el: 'C', x: 334, y: 214, label: 'C', zhLabel: 'C1 碳', charge: '', partial: '', lonePairs: [], role: '成键位点', hint: 'C1=C2 处的 π键正把电子对送向活化亲电体，即将在 C1 上形成 C–Br 新键。', hands: 4, opacity: 1 },
            { id: 'c2', el: 'C', x: 296, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '相邻碳', hint: 'π键电子送给 C1–Br 后，剩余 5 个 sp² 碳组成 4π 共轭片段，主要正电荷分布在 C2、C4、C6。', hands: 4, opacity: 1 },
            { id: 'c3', el: 'C', x: 220, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '用凯库勒交替双键清晰展示 π 电子流动。', hands: 4, opacity: 1 },
            { id: 'c4', el: 'C', x: 182, y: 214, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '稍后在共振杂化体中承担主要正电荷位点之一（对位 C4）。', hands: 4, opacity: 1 },
            { id: 'c5', el: 'C', x: 220, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '参与 5 碳 4π 共轭片段。', hands: 4, opacity: 1 },
            { id: 'c6', el: 'C', x: 296, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '稍后在共振杂化体中承担主要正电荷位点之一（邻位 C6）。', hands: 4, opacity: 1 },
            { id: 'h1', el: 'H', x: 406, y: 236, label: 'H', zhLabel: '环上氢', charge: '', partial: '', lonePairs: [], role: '暂时让位的氢', hint: '随着亲电溴扑来，这颗氢被缓缓挤向下方。', hands: 1, opacity: 1 },
            { id: 'br1', el: 'Br', x: 438, y: 140, label: 'Br', zhLabel: '简写 Br⁺', charge: '+', partial: '', lonePairs: ['top-left', 'right', 'bottom'], role: '强亲电物种（简写为 Br⁺）', hint: '教学中将强极化溴简写为带 3 对孤对电子与空轨道的 Br⁺（6 价电子，形式电荷 +1），迫使苯环交出一对 π 电子！', hands: 0, opacity: 1 },
            { id: 'br2', el: 'Br', x: 548, y: 266, label: 'Br', charge: '', partial: '', lonePairs: ['top', 'left', 'bottom'], role: '配离子溴', hint: '带 3 对孤对电子与 1 根 Br–Fe 键，与 FeBr₃ 构成 [FeBr₄]⁻（图中 FeBr₃ 简写其余 3 颗溴配体），稍后负责拔走 H⁺。', hands: 1, opacity: 1 },
            { id: 'fe', el: 'Fe', x: 634, y: 266, label: 'FeBr₃', zhLabel: 'FeBr₄⁻', charge: '-', partial: '', lonePairs: [], role: '负电配离子中心', hint: '暂时托管着那颗带负电的溴离子，等待收尾。', hands: 4, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-c2', from: 'c1', to: 'c2', order: 2, style: 'solid', highlight: true },
            { id: 'b-c2-c3', from: 'c2', to: 'c3', order: 1, style: 'solid', highlight: false },
            { id: 'b-c3-c4', from: 'c3', to: 'c4', order: 2, style: 'solid', highlight: false },
            { id: 'b-c4-c5', from: 'c4', to: 'c5', order: 1, style: 'solid', highlight: false },
            { id: 'b-c5-c6', from: 'c5', to: 'c6', order: 2, style: 'solid', highlight: false },
            { id: 'b-c6-c1', from: 'c6', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-br2-fe', from: 'br2', to: 'fe', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '第2步 亲电进攻（决速步）：苯环交出一对 π 电子连接活化溴（简写 Br⁺），护盾暂时破损', tone: 'accent' },
            { x: 590, y: 332, text: '生成配离子 [FeBr₄]⁻\n在一旁等待收尾', tone: 'info' }
          ],
          arrows: [
            { id: 'arr-sear-3', type: 'full', from: { bondId: 'b-c1-c2', offset: [8, -4] }, to: { atomId: 'br1', offset: [-20, -4] }, bend: -64, label: 'π 电子进攻 Br⁺', delay: 0 }
          ],
          halos: []
        },
        narration: {
          beginner: '极度缺电子的亲电溴逼近城堡！苯环不得不从护盾里抽出一对电子去跟它拉手。这一步打破了最舒服的环形护盾，需要翻越全过程最高的一座能量大山！',
          highschool: '第二步亲电进攻是整个反应的决速步：苯环的 π 电子对用弯箭头进攻活化后的亲电溴（图中简写为 Br⁺），在 C1 上形成新 C–Br 共价键，此时 C1 变为 sp³，芳香性暂时被破坏。',
          pro: '决速步中，苯环的离域 π 电子云亲核进攻强极化亲电溴（简写为 Br⁺），破坏闭壳层 6π 芳香体系并生成新的 C–Br σ 键，活化能最高，直接决定整体取代反应速率。'
        },
        checkpoint: {
          id: 'cp-sear-1',
          type: 'choice',
          prompt: '乙烯在室温下就能迅速使溴水褪色，为什么苯与液溴反应却必须加入 FeBr₃ 催化剂？',
          choices: [
            { id: 'a', text: '苯环具有极稳的芳香性，普通 Br₂ 亲电性不够，需 FeBr₃ 使 Br₂ 极化形成强亲电物种（简写为 Br⁺）才能突破护盾' },
            { id: 'b', text: '苯环里根本没有 π 电子，必须由 FeBr₃ 送电子给苯环' },
            { id: 'c', text: 'FeBr₃ 能把苯环彻底剪开变成链状己烷' },
            { id: 'd', text: '液溴在室温下是固体，加 FeBr₃ 只是为了助熔' }
          ],
          correctChoiceId: 'a',
          hints: [
            '想想苯环的外号“超级护盾城堡”：它比普通烯烃双键稳定得多，活化能极高。',
            '回顾第 1 步动画：催化剂 FeBr₃ 与中性的 Br–Br 配位极化，造出了什么更强的亲电物种？',
            '必须先用 FeBr₃ 极化 Br₂ 形成强亲电物种（图中简写为 Br⁺）才能打破苯环的芳香护盾！'
          ],
          successText: '完全掌握！芳香稳定性让苯环很“高冷”，必须靠 FeBr₃ 极化活化 Br₂（教学简写为 Br⁺）才能开工！'
        }
      },
      {
        id: 'sear-s3',
        title: 'σ-络合物：5 碳 4π 共轭片段与 C2/C4/C6 正电荷分布',
        titleEn: 'σ-Complex: 5-Carbon 4π Conjugation & C2/C4/C6 Positive Charge',
        energyX: 56,
        stage: {
          atoms: [
            { id: 'c1', el: 'C', x: 334, y: 214, label: 'C', zhLabel: 'sp³ 缺口碳', charge: '', partial: '', lonePairs: [], role: '四面体缺口碳', hint: '同时连着 Br 和 H 成为 sp³ 四面体，把 6π 闭合芳香环硬生生撞开了一个缺口！', hands: 4, opacity: 1 },
            { id: 'c2', el: 'C', x: 296, y: 148, label: 'C', zhLabel: 'C2 邻位 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体邻位正电中心', hint: '5 个 sp² 碳组成含 4 个 π 电子的共轭片段；三个主要共振极限式把形式正电荷分别写在 C2、C4、C6，本图以共振杂化体统一用 δ+ 表示。', hands: 4, opacity: 1 },
            { id: 'c3', el: 'C', x: 220, y: 148, label: 'C', zhLabel: 'C3 共轭碳', charge: '', partial: '', lonePairs: [], role: '5 碳 4π 共轭碳', hint: '参与剩余 5 个 sp² 碳的 4π 电子共轭片段，但三个主要共振极限式的形式正电荷不在 C3（间位）上。', hands: 4, opacity: 1 },
            { id: 'c4', el: 'C', x: 182, y: 214, label: 'C', zhLabel: 'C4 对位 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体对位正电中心', hint: '三个主要共振极限式之一将形式正电荷写在对位 C4；真实分子是同时离域的共振杂化体，而非按时间轮流切换。', hands: 4, opacity: 1 },
            { id: 'c5', el: 'C', x: 220, y: 280, label: 'C', zhLabel: 'C5 共轭碳', charge: '', partial: '', lonePairs: [], role: '5 碳 4π 共轭碳', hint: '参与剩余 5 个 sp² 碳的 4π 电子共轭片段，主要共振极限式的形式正电荷不在 C5（间位）上。', hands: 4, opacity: 1 },
            { id: 'c6', el: 'C', x: 296, y: 280, label: 'C', zhLabel: 'C6 邻位 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体邻位正电中心', hint: '三个主要共振极限式之一将形式正电荷写在邻位 C6，与 C2、C4 共同承载主要正电荷。', hands: 4, opacity: 1 },
            { id: 'br1', el: 'Br', x: 414, y: 144, label: 'Br', zhLabel: '新连溴', charge: '', partial: '', lonePairs: ['top', 'right', 'bottom-right'], role: '已接入环上的溴', hint: '以楔形实键连在 C1 上，带 3 对孤对电子（电中性），已成功上车！', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 414, y: 282, label: 'H', zhLabel: '待离氢', charge: '', partial: '', lonePairs: [], role: '即将被拔走的质子', hint: '为了修复苯环护盾，C1 上必须有人下车——这颗轻巧的 H⁺ 是最佳人选！', hands: 1, opacity: 1 },
            { id: 'br2', el: 'Br', x: 548, y: 278, label: 'Br', charge: '', partial: '', lonePairs: ['top', 'left', 'bottom'], role: '配离子溴', hint: '带 3 对孤对电子，正准备靠近 H 来收尾。', hands: 1, opacity: 1 },
            { id: 'fe', el: 'Fe', x: 634, y: 278, label: 'FeBr₃', zhLabel: 'FeBr₄⁻', charge: '-', partial: '', lonePairs: [], role: '负电配离子', hint: '即将把 Br⁻ 送给 H⁺ 并释放自己。', hands: 4, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-c2', from: 'c1', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c3', from: 'c2', to: 'c3', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c3-c4', from: 'c3', to: 'c4', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c4-c5', from: 'c4', to: 'c5', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c5-c6', from: 'c5', to: 'c6', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c6-c1', from: 'c6', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'wedge', highlight: '#059669' },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'dash', highlight: false },
            { id: 'b-br2-fe', from: 'br2', to: 'fe', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 28, text: '第3步 σ-络合物（共振杂化体）：C1 为 sp³，其余 5 个 sp² 碳构成 4π 共轭片段', tone: 'warn' },
            { x: 254, y: 344, text: '三个主要共振式的形式正电荷在 C2、C4、C6\n（同时离域的共振杂化体，并非轮流切换）', tone: 'warn' }
          ],
          arrows: [],
          halos: [
            { x: 244, y: 214, rx: 46, ry: 48, color: '#D97706', opacity: 0.16, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '城堡的护盾破了一角！现在这个带正电的临时状态叫 σ-络合物：C1 已经拉满四根单键，剩下的五个碳连成一片含 4 颗 π 电子的共轭区，主要正电荷同时分散在 C2、C4、C6 三个位置，并不是按时间轮流切换。但失去完整护盾后能量仍偏高，大家只想立刻修好它！',
          highschool: '第三步形成 σ-络合物中间体：C1 形成 sp³ 四面体中心，剩余 5 个 sp² 碳构成含 4 个 π 电子的共轭片段。三个主要共振极限式的形式正电荷分别位于邻位 C2、对位 C4 和邻位 C6，真实结构是同时离域的共振杂化体，并非按时间轮流切换。',
          pro: '所得非芳香性中间体称为 σ-络合物（Wheland 芳鎓离子）：C1 转为 sp³ 中心，其余 5 个 sp² 碳构成含 4 个 π 电子的开放共轭片段；三个主要共振极限式的形式正电荷分别位于进攻位点的两个邻位（C2、C6）与一个对位（C4），真实分子为静态共振杂化体而非结构互变。'
        },
        checkpoint: null
      },
      {
        id: 'sear-s4',
        title: '去质子化，瞬间恢复芳香护盾！',
        titleEn: 'Deprotonation Restores Aromaticity',
        energyX: 76,
        stage: {
          atoms: [
            { id: 'c1', el: 'C', x: 334, y: 214, label: 'C', zhLabel: 'C1 碳', charge: '', partial: '', lonePairs: [], role: '即将恢复平面', hint: 'H⁺ 离开后把电子还给环内，C1 立刻弹回 sp² 平面！', hands: 4, opacity: 1 },
            { id: 'c2', el: 'C', x: 296, y: 148, label: 'C', zhLabel: 'C2 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体邻位碳', hint: 'C–H 键的电子对回流进环，瞬间消除 C2、C4、C6 的正电荷并重建 6π 闭合芳香环！', hands: 4, opacity: 1 },
            { id: 'c3', el: 'C', x: 220, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '共轭碳', hint: '准备重新并入 6π 大护盾。', hands: 4, opacity: 1 },
            { id: 'c4', el: 'C', x: 182, y: 214, label: 'C', zhLabel: 'C4 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体对位碳', hint: '正电压力即将彻底消除。', hands: 4, opacity: 1 },
            { id: 'c5', el: 'C', x: 220, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '共轭碳', hint: '准备重新并入 6π 大护盾。', hands: 4, opacity: 1 },
            { id: 'c6', el: 'C', x: 296, y: 280, label: 'C', zhLabel: 'C6 δ+', charge: '', partial: 'δ+', lonePairs: [], role: '共振杂化体邻位碳', hint: '正电压力即将彻底消除。', hands: 4, opacity: 1 },
            { id: 'br1', el: 'Br', x: 414, y: 142, label: 'Br', zhLabel: '保留溴', charge: '', partial: '', lonePairs: ['top', 'right', 'bottom-right'], role: '取代上去的溴', hint: '带 3 对孤对电子，稳稳留在苯环上，取代了原来 H 的位置。', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 414, y: 284, label: 'H', zhLabel: '离去质子', charge: '', partial: '', lonePairs: [], role: '被拔走的质子 H⁺', hint: '牺牲自己作为 H⁺ 离开，把 C–H 键的 2 颗电子留给苯环修复大 π键！', hands: 1, opacity: 1, highlight: '#E11D48' },
            { id: 'br2', el: 'Br', x: 506, y: 286, label: 'Br', charge: '', partial: '', lonePairs: ['top', 'left', 'bottom'], role: '夺取质子的溴', hint: '带 3 对孤对电子，携带着 Br–Fe 键电子去抓走 H⁺，组成 HBr。', hands: 1, opacity: 1 },
            { id: 'fe', el: 'Fe', x: 606, y: 286, label: 'FeBr₃', zhLabel: 'FeBr₄⁻', charge: '-', partial: '', lonePairs: [], role: '即将再生的催化剂', hint: '送走 Br⁻ 后自己立刻恢复中性的 FeBr₃！', hands: 4, opacity: 1 }
          ],
          bonds: [
            { id: 'b-c1-c2', from: 'c1', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c3', from: 'c2', to: 'c3', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c3-c4', from: 'c3', to: 'c4', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c4-c5', from: 'c4', to: 'c5', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c5-c6', from: 'c5', to: 'c6', order: 'aromatic', style: 'aromatic', highlight: false },
            { id: 'b-c6-c1', from: 'c6', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'wedge', highlight: false },
            { id: 'b-c1-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: true },
            { id: 'b-br2-fe', from: 'br2', to: 'fe', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 28, text: '第4步 恢复护盾：扔掉 H⁺ 把电子还给苯环，比继续加成稳定得多！', tone: 'accent' },
            { x: 256, y: 348, text: '这就是苯环“易取代、难加成”的终极密码！', tone: 'success' }
          ],
          arrows: [
            { id: 'arr-sear-4', type: 'full', from: { bondId: 'b-br2-fe', offset: [0, -6] }, to: { atomId: 'h1', offset: [18, 0] }, bend: 42, label: '① [FeBr₄]⁻ 拔走质子', delay: 0 },
            { id: 'arr-sear-5', type: 'full', from: { bondId: 'b-c1-h1', offset: [-4, 4] }, to: { bondId: 'b-c1-c2', offset: [8, 4] }, bend: 88, label: '② 重建 π键', delay: 180 }
          ],
          halos: [
            { x: 244, y: 214, rx: 46, ry: 48, color: '#D97706', opacity: 0.12, dashed: true, label: '' }
          ]
        },
        narration: {
          beginner: '如果再拉一个溴加成进来，护盾就永远碎了！所以苯环特别聪明：让旁边的配离子拔走那颗小氢，把氢留下的电子立刻倒回环里，超级护盾瞬间满血复活！',
          highschool: '第四步快速去质子化：FeBr₄⁻ 拔走 C1 上的质子 H⁺，C–H 共价键电子对全箭头倒回苯环，瞬间重建完整的芳香大 π键！这完美解释了为何苯环“易取代、难加成”。',
          pro: 'FeBr₄⁻ 经低能垒 TS2 夺取 C1 质子，C–H σ 键电子回流重构闭合 6π 芳香共轭体系，释放巨大芳香稳定化能；相较之下，亲核加成会永久丧失芳香性而热力学不利。'
        },
        checkpoint: {
          id: 'cp-sear-2',
          type: 'click-atom',
          targetAtomIds: ['h1'],
          prompt: 'σ-络合物急切想要恢复稳定的芳香护盾！请点击 C1 上必须作为质子（H⁺）离开、把键电子还给苯环的原子！',
          hints: [
            'C1 上连着刚接进来的 Br 和原本的 H；如果把 Br 扔掉就等于退回原点了！',
            '右边的 [FeBr₄]⁻ 正伸出箭头准备把这颗轻巧的小原子抓走生成 HBr。',
            '请直接点击 C1 右下方、带红色光圈标记的那颗白色氢原子（H）！'
          ],
          successText: '满分洞察！扔掉这颗 H⁺，C–H 键的 2 颗电子瞬间倒回苯环，芳香性大 π键护盾满血复活！'
        }
      },
      {
        id: 'sear-s5',
        title: '产物溴苯生成与催化剂 FeBr₃ 再生',
        titleEn: 'Bromobenzene Product & Catalyst Regeneration',
        energyX: 94,
        stage: {
          atoms: [
            { id: 'c1', el: 'C', x: 334, y: 214, label: 'C', zhLabel: '取代碳', charge: '', partial: '', lonePairs: [], role: '溴苯 C1', hint: '重新恢复平面 sp² 杂化，连上了溴原子！', hands: 4, opacity: 1 },
            { id: 'c2', el: 'C', x: 296, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '完整的 6π 芳香护盾已经恢复！', hands: 4, opacity: 1 },
            { id: 'c3', el: 'C', x: 220, y: 148, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '6 个碳重新回到能量极低的芳香稳态。', hands: 4, opacity: 1 },
            { id: 'c4', el: 'C', x: 182, y: 214, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '完整平面正六边形。', hands: 4, opacity: 1 },
            { id: 'c5', el: 'C', x: 220, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '完整平面正六边形。', hands: 4, opacity: 1 },
            { id: 'c6', el: 'C', x: 296, y: 280, label: 'C', charge: '', partial: '', lonePairs: [], role: '苯环碳', hint: '完整平面正六边形。', hands: 4, opacity: 1 },
            { id: 'br1', el: 'Br', x: 418, y: 214, label: 'Br', zhLabel: '溴苯溴', charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'], role: '取代基溴', hint: '带 3 对孤对电子，稳稳平躺在苯环平面内，构成产物溴苯 C₆H₅Br！', hands: 1, opacity: 1 },
            { id: 'h1', el: 'H', x: 536, y: 146, label: 'H', charge: '', partial: '', lonePairs: [], role: 'HBr 氢', hint: '脱离苯环后与 Br⁻ 组成溴化氢气体。', hands: 1, opacity: 1 },
            { id: 'br2', el: 'Br', x: 624, y: 146, label: 'Br', charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'], role: 'HBr 溴', hint: '带 3 对孤对电子，实验时在导管口能看到 HBr 遇水汽生成的白雾！', hands: 1, opacity: 1 },
            { id: 'fe', el: 'Fe', x: 586, y: 276, label: 'FeBr₃', zhLabel: '再生催化剂', charge: '', partial: '', lonePairs: [], role: '完好再生的催化剂', hint: '丝毫没有消耗！立刻再去极化下一分子 Br₂，周而复始！', hands: 3, opacity: 1, highlight: '#0D9488' }
          ],
          bonds: [
            { id: 'b-c1-c2', from: 'c1', to: 'c2', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c2-c3', from: 'c2', to: 'c3', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c3-c4', from: 'c3', to: 'c4', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c4-c5', from: 'c4', to: 'c5', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c5-c6', from: 'c5', to: 'c6', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c6-c1', from: 'c6', to: 'c1', order: 'aromatic', style: 'aromatic', highlight: '#059669' },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: '#059669' },
            { id: 'b-h1-br2', from: 'h1', to: 'br2', order: 1, style: 'solid', highlight: '#0284C7' }
          ],
          annotations: [
            { x: 380, y: 28, text: '反应完成：生成稳定溴苯 C₆H₅Br + HBr，催化剂 FeBr₃ 完好无损回归！', tone: 'success' },
            { x: 580, y: 92, text: '副产物 HBr 气体', tone: 'info' },
            { x: 586, y: 334, text: '催化剂 FeBr₃ 再生\n开启下一轮催化循环', tone: 'success' }
          ],
          arrows: [],
          halos: [
            { x: 258, y: 214, r: 50, color: '#059669', opacity: 0.16, dashed: false, label: '' }
          ]
        },
        narration: {
          beginner: '任务圆满完成！苯环戴着完好的护盾换上了新的溴原子，副产物溴化氢飘走，而三溴化铁催化剂毫发无损地站在一旁，准备开启下一轮工作！',
          highschool: '最终生成稳定的溴苯 C₆H₅Br 和溴化氢 HBr，催化剂 FeBr₃ 完好无损再生。同样的 SEAr 机理也完全适用于苯的硝化、磺化和傅克烷基化反应！',
          pro: '反应净结果为亲电取代生成溴苯与 HBr，路易斯酸催化剂 FeBr₃ 完全再生。这一两步“亲电进攻—去质子恢复芳香性”范式统领硝化、磺化及 Friedel–Crafts 等全部 SEAr 反应。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-sear-1',
        question: '苯与液溴在 FeBr₃ 催化下发生反应，为什么得到的是取代产物溴苯，而不是加成产物二溴环己二烯？',
        options: [
          '因为去质子发生取代能立刻恢复极稳定的芳香大 π键，而加成会永久破坏芳香性',
          '因为溴原子体积太大，苯环装不下两个溴',
          '因为 FeBr₃ 会把多余的溴离子全部吞掉',
          '因为苯环上没有任何 π 电子可以加成'
        ],
        correctIndex: 0,
        hints: [
          '比较两条出路谁的能量更低、更稳定：恢复苯环护盾 vs 永久拆掉护盾。',
          '芳香性带来巨大的热力学稳定化能，因此体系强烈倾向于脱质子恢复苯环！'
        ],
        explanation: 'σ-络合物若接受亲核试剂加成，将永久丧失苯环巨大的芳香稳定化能；而脱去一个质子 H⁺ 即可瞬间重建完整的 6π 芳香环，因此在热力学与动力学上都压倒性地走取代路线。'
      },
      {
        id: 'q-sear-2',
        question: '在苯的 FeBr₃ 催化溴代机理中，真正向苯环发起进攻的活性亲电物种是如何产生的？',
        options: [
          '溴负离子 Br⁻ 直接进攻苯环',
          '苯环上的氢原子 H 主动进攻 Br₂',
          'FeBr₃ 使 Br₂ 高度极化形成强亲电物种（教学图中常简写为 Br⁺）',
          '铁单质 Fe 与苯环直接成键'
        ],
        correctIndex: 2,
        hints: [
          '苯环富含 π 电子，需要极度缺电子的强亲电物种才能打破芳香护盾。',
          '回顾第 1 步：路易斯酸 FeBr₃ 与 Br₂ 配位极化，产生了怎样的强亲电物种？'
        ],
        explanation: '苯环电子云富集但极其稳定，普通 Br₂ 亲电性不足；路易斯酸 FeBr₃ 配位极化 Br₂ 形成强亲电物种（教学示意中常简写为 Br⁺），才能有效接受苯环 π 电子的进攻。'
      },
      {
        id: 'q-sear-3',
        question: '在 SEAr 反应能量曲线上，哪一步对应最高的能量山峰（决速步）？',
        options: [
          'HBr 气体逸出的那一步',
          'σ-络合物脱去 H⁺ 恢复芳香性的那一步',
          '溴苯从溶液中沉降的那一步',
          '苯环 π 电子进攻活化溴（简写 Br⁺）、破坏芳香性形成 σ-络合物的那一步'
        ],
        correctIndex: 3,
        hints: [
          '拆掉一座坚固的城堡护盾难，还是把缺口补回去让护盾瞬间弹回难？',
          '打破芳香性需要吸收大量能量，因此 TS1 远高于 TS2！'
        ],
        explanation: '第一步亲电进攻必须打破极稳定的 6π 芳香体系，活化能 Ea1 最高，是整个反应的决速步；第二步去质子化顺应恢复芳香性的巨大驱动力，能垒很低、速率极快。'
      },
      {
        id: 'q-sear-4',
        question: '当亲电溴连接到苯环 C1 上形成 σ-络合物中间体时，三个主要共振极限式的形式正电荷分别位于哪些碳原子上？',
        options: [
          '只固定在 C1 碳上不能移动',
          '位于进攻位点 C1 的两个邻位（C2、C6）以及对位（C4）',
          '均匀分布在全部 6 个碳上并按时间轮流切换',
          '全部分布在溴原子 Br 上'
        ],
        correctIndex: 1,
        hints: [
          'C1 形成 sp³ 中心，其余 5 个 sp² 碳构成含 4 个 π 电子的共轭片段；共振不是时间上的轮流切换。',
          '回忆第 3 步共振杂化体里标着 δ+ 的三个主要正电荷位置：C2、C4、C6！'
        ],
        explanation: '在 σ-络合物中，C1 为 sp³ 中心，剩余 5 个 sp² 碳共享 4 个 π 电子形成共轭片段；三个主要共振极限式的形式正电荷分别位于进攻位点 C1 的两个邻位（C2、C6）与对位（C4），真实分子是同时离域的共振杂化体。'
      }
    ]
  }
];
