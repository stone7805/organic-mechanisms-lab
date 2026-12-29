/**
 * Organic Chemistry Reaction Mechanisms Interactive Lab
 * Core Mechanisms Part 1:
 *  - Module 1 (radical):  烷烃自由基取代 (Free Radical Substitution)
 *  - Module 2 (addition): 烯烃亲电加成   (Electrophilic Addition to Alkenes)
 *  - Module 3 (sn2):      SN2 双分子亲核取代
 *  - Module 4 (sn1):      SN1 单分子亲核取代
 */

export const MECHANISMS_PART1 = [
  /* ========================================================================
   * MODULE 1: FREE RADICAL SUBSTITUTION (CH4 + Cl2 -> CH3Cl + HCl)
   * ====================================================================== */
  {
    id: 'radical',
    order: 1,
    badge: '机理 01',
    category: '自由基反应',
    difficulty: 1,
    title: '烷烃自由基取代',
    titleEn: 'Free Radical Substitution',
    equation: 'CH₄ + Cl₂ —(光照)→ CH₃Cl + HCl',
    analogy: '多米诺骨牌链式接力：光照拆散氯气，一环扣一环替换氢',
    duration: '5 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '甲烷平时稳如泰山，但只要一道紫外光照过来把氯气劈成两半，脾气暴躁的单电子氯就会像推倒多米诺骨牌一样，接力把甲烷里的氢换成氯！',
      highschool: '烷烃在光照下与卤素发生自由基取代反应，经历链引发（Cl–Cl 均裂）、链增长（两步循环接力生成 CH₃Cl 与 HCl）和链终止三个经典阶段。',
      pro: '自由基链式卤代机理遵循单电子转移（鱼钩箭头）：紫外光引发低键能 Cl–Cl 均裂，随后由两步链增长（热力学决定速率与选择性）维持高量子产率循环，直至自由基偶联终止。'
    },
    keyTakeaways: [
      '自由基（带“•”）是含未成对单电子的高活性中间体，极度渴望再凑一颗电子配成共价键。',
      '全过程涉及单电子均裂与配对，必须严格使用单钩“鱼钩箭头”（1e⁻），不能画双钩全箭头！',
      '链增长是最核心的发动机：消耗 1 个 Cl• 会生成 1 个 •CH₃，而 •CH₃ 反应后又再生出 1 个 Cl•，循环不止。',
      '任意两个自由基碰撞配对即发生链终止；若氯气过量，CH₃Cl 还会继续被取代生成多氯甲烷。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 44, label: 'CH₄ + Cl₂', labelEn: 'Reactants' },
        { x: 26, y: 84, label: '光照引发 ‡', labelEn: 'Initiation', isTS: true },
        { x: 46, y: 56, label: '•CH₃ 中间体', labelEn: 'Methyl Radical', isIntermediate: true },
        { x: 68, y: 68, label: '增长过渡态 ‡', labelEn: 'Prop. TS', isTS: true },
        { x: 94, y: 20, label: 'CH₃Cl + HCl', labelEn: 'Products' }
      ],
      activationEnergyLabel: '光照供能 hν',
      deltaHLabel: '放热反应（ΔH < 0）'
    },
    scene3d: {
      id: 'radical',
      title: '3D 自由基链式反应空间演变',
      caption: '观察正四面体甲烷（CH₄）被夺氢后展平为近平面甲基自由基（•CH₃），再捕获氯原子恢复四面体构型。',
      stepProgressMap: [0.0, 0.25, 0.5, 0.78, 1.0]
    },
    steps: [
      {
        id: 'radical-s1',
        title: '准备出发：稳定的甲烷与安静的氯气',
        titleEn: 'Starting State: Methane & Chlorine in the Dark',
        energyX: 8,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 215, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷中心碳',
              hint: '甲烷（CH₄）的 4 根 C–H 共价键非常牢固（键能 439 kJ/mol），而且几乎没有极性，平时非常“高冷”。',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 215, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷氢原子',
              hint: '四根 C–H 键完全对称等价，任意一个氢都有可能被替换。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 132, y: 260, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '朝前的氢（楔形键）',
              hint: '甲烷在三维空间中呈标准的正四面体结构，键角 109.5°。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 215, y: 302, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '朝后的氢（虚线键）',
              hint: '在没有光照的黑暗房间里，甲烷和氯气混合放很久也不会发生反应。',
              hands: 1, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 308, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '即将被夺走的氢',
              hint: '紧盯这颗朝向右边的氢原子——马上它就会被氯自由基拉走！',
              hands: 1, opacity: 1
            },
            {
              id: 'cl1', el: 'Cl', x: 495, y: 210, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'left', 'bottom'],
              role: '氯气左原子',
              hint: '两个完全相同的氯原子靠 1 根较弱的 Cl–Cl 单键（243 kJ/mol）牵手，是整个体系最薄弱的突破口！',
              hands: 1, opacity: 1
            },
            {
              id: 'cl2', el: 'Cl', x: 615, y: 210, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '氯气右原子',
              hint: 'Cl–Cl 是非极性共价键，两头力气一模一样，一旦受紫外光激发就会平分电子发生均裂。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-r-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-r-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-r-h4', from: 'c1', to: 'h4', order: 1, style: 'solid', highlight: false },
            { id: 'b-cl1-cl2', from: 'cl1', to: 'cl2', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '键能对比：C–H 键（439 kJ/mol）很结实，Cl–Cl 键（243 kJ/mol）相对脆弱', tone: 'info' },
            { x: 380, y: 368, text: '黑暗中两者相安无事，只需一束紫外光（hν）就能推倒第一张多米诺骨牌！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 215, y: 210, r: 108, color: 'rgba(100,116,139,0.08)', label: '甲烷 CH₄（稳定非极性）' },
            { x: 555, y: 210, r: 95, color: 'rgba(34,197,94,0.10)', label: '氯气 Cl₂（突破口！）' }
          ]
        },
        narration: {
          beginner: '先看看两位出场选手：左边是四只手都牵满氢的甲烷，结实得很；右边是两个氯原子手拉手组成的氯气。黑暗里它们各过各的，但氯气中间这根键其实有点脆弱，只要光照进来就会出大事！',
          highschool: '甲烷分子中的碳氢共价键键能高、极性极弱，室温避光条件下与氯气几乎不反应。相比之下，氯气分子的氯氯单键键能仅为二百四十三千焦每摩尔，是紫外光最容易打断的薄弱环节。',
          pro: '烷烃既无高能 π键又无明显极性键，对普通离子型试剂呈化学惰性。但在紫外光照射下，光子能量恰好足以克服较低的 Cl–Cl 键解离能，从而启动自由基链式取代路径。'
        },
        checkpoint: null
      },
      {
        id: 'radical-s2',
        title: '链引发（Initiation）：紫外光均裂 Cl–Cl 生成 Cl•',
        titleEn: 'Chain Initiation: UV Homolysis of Cl–Cl',
        energyX: 26,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 185, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '等待反应的甲烷碳',
              hint: '甲烷暂时还在旁边观望，等氯自由基诞生后再正式交锋。',
              hands: 4, opacity: 0.45
            },
            {
              id: 'h1', el: 'H', x: 185, y: 120, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷氢',
              hint: 'C–H 键太牢固，紫外光打不断它。',
              hands: 1, opacity: 0.45
            },
            {
              id: 'h2', el: 'H', x: 105, y: 258, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷氢',
              hint: '保持静止，等待下一步链增长。',
              hands: 1, opacity: 0.45
            },
            {
              id: 'h3', el: 'H', x: 185, y: 300, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷氢',
              hint: '保持静止，等待下一步链增长。',
              hands: 1, opacity: 0.45
            },
            {
              id: 'h4', el: 'H', x: 275, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲烷氢',
              hint: '马上会被新诞生的氯自由基盯上！',
              hands: 1, opacity: 0.45
            },
            {
              id: 'cl1', el: 'Cl', x: 465, y: 210, label: 'Cl',
              charge: '•', partial: '', lonePairs: ['top', 'left', 'bottom'],
              role: '新生的氯自由基 Cl•',
              hint: '带回 1 颗未成对单电子（小黑点 •）后变成极活泼的自由基，虽然电中性，但急需再抢 1 颗电子凑成稳定对！',
              hands: 0, opacity: 1
            },
            {
              id: 'cl2', el: 'Cl', x: 615, y: 210, label: 'Cl',
              charge: '•', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '新生的氯自由基 Cl•',
              hint: '一分子氯气均裂会产生 2 个一模一样的 Cl• 自由基，各自都能开启一条多米诺长链！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-r-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-r-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-r-h4', from: 'c1', to: 'h4', order: 1, style: 'solid', highlight: false },
            { id: 'b-cl1-cl2', from: 'cl1', to: 'cl2', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '链引发：紫外光（hν）打断 Cl–Cl 键发生均裂，生成 2 个氯自由基（Cl•）', tone: 'warn' },
            { x: 380, y: 368, text: '注意看单钩鱼钩箭头：从键中点分飞，每根鱼钩只搬运 1 颗单电子！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-rad-init1',
              type: 'fishhook',
              from: { bondId: 'b-cl1-cl2', offset: [-4, -4] },
              to: { atomId: 'cl1', offset: [14, -22] },
              bend: 52,
              label: '1e⁻ 均裂'
            },
            {
              id: 'arr-rad-init2',
              type: 'fishhook',
              from: { bondId: 'b-cl1-cl2', offset: [4, -4] },
              to: { atomId: 'cl2', offset: [-14, -22] },
              bend: -52,
              label: '1e⁻ 均裂'
            }
          ],
          halos: [
            { x: 540, y: 210, r: 100, color: 'rgba(245,158,11,0.16)', label: '紫外光 hν 劈开 Cl–Cl！' }
          ]
        },
        narration: {
          beginner: '紫外光照进来了！咔嚓一声，两个氯原子被能量硬生生劈开，每人各拿回一颗孤零零的单电子，变成了暴躁的氯自由基。因为只有一颗电子在移动，我们画出一对漂亮的鱼钩箭头！',
          highschool: '这是第一步链引发。氯气吸收紫外光能量后，氯氯共价键发生均裂，成键的两个电子被平均分配给两个氯原子，用一对单钩鱼钩箭头表示，生成两个高活性的电中性氯自由基。',
          pro: '链引发阶段将无自由基的稳定分子转化为自由基物种：Cl–Cl 吸收近紫外光激发至反键态并发生均裂，产生一对含未成对 3p 电子的 Cl• 自由基，此步为吸热过程，是整条链式反应的起点。'
        },
        checkpoint: {
          id: 'cp-radical-1',
          type: 'choice',
          prompt: '链引发小思考：紫外光同时照在甲烷和氯气上，为什么优先被劈开的是 Cl–Cl 键，而不是甲烷的 C–H 键？',
          choices: [
            { id: 'a', text: '因为 Cl–Cl 键能（243 kJ/mol）远低于 C–H 键能（439 kJ/mol），更容易被紫外光均裂' },
            { id: 'b', text: '因为甲烷透明不吸热，而氯气是带正电的离子' },
            { id: 'c', text: '因为碳原子有 4 只手，所以永远不可能断键' }
          ],
          correctChoiceId: 'a',
          hints: [
            '回头看看第一步提示里的两个键能数字：439 vs 243。',
            '键能越低，说明两个原子拉得越松，只需要较少的光能就能拆散。',
            '对比键能：Cl–Cl 键（243 kJ/mol）远弱于 C–H 键（439 kJ/mol），因此紫外光能量优先打断最脆弱的 Cl–Cl 键来启动链反应！'
          ],
          successText: '思路太清晰了！软柿子先捏——Cl–Cl 键比 C–H 键脆弱得多，所以总是氯气最先均裂当“点火器”！'
        }
      },
      {
        id: 'radical-s3',
        title: '链增长 ①：Cl• 夺氢生成 HCl 与甲基自由基 •CH₃',
        titleEn: 'Propagation 1: H-Abstraction by Cl•',
        energyX: 46,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 215, y: 215, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '即将变为甲基自由基的碳',
              hint: 'C–H 键被拉断时，留下的 1 颗单电子回到碳上，使它变成高活性的甲基自由基 •CH₃！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 215, y: 122, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '留守的氢',
              hint: '仍牢牢连在碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 132, y: 265, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '留守的氢',
              hint: '仍牢牢连在碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 215, y: 308, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '留守的氢',
              hint: '仍牢牢连在碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 332, y: 215, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '被夺走的氢原子',
              hint: '这颗氢带着自己的 1 颗电子，与 Cl• 的单电子牵手形成稳定的 H–Cl 键！',
              hands: 1, opacity: 1
            },
            {
              id: 'cl1', el: 'Cl', x: 465, y: 215, label: 'Cl',
              charge: '•', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '进攻的氯自由基 Cl•',
              hint: 'Cl• 极其渴望找 1 颗电子配对！它撞向甲烷外围的 H，夺走氢原子变成 HCl。',
              hands: 0, opacity: 1
            },
            {
              id: 'cl2', el: 'Cl', x: 645, y: 115, label: 'Cl',
              charge: '•', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '另一个氯自由基（旁观）',
              hint: '另一半氯自由基也在溶液其他地方同步引发自己的反应链。',
              hands: 0, opacity: 0.4
            }
          ],
          bonds: [
            { id: 'b-r-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-r-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-r-h4', from: 'c1', to: 'h4', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '链增长 ①：Cl• 夺走甲烷的 H 生成 HCl，同时把“单电子接力棒”传给 •CH₃', tone: 'info' },
            { x: 380, y: 368, text: '细看 3 根鱼钩箭头：2 根迎面相遇配对成 H–Cl 键，1 根回到碳上生成甲基自由基！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-rad-p1a',
              type: 'fishhook',
              from: { bondId: 'b-r-h4', offset: [-4, -4] },
              to: { atomId: 'c1', offset: [16, -20] },
              bend: 48,
              label: '1e⁻ 留给 C'
            },
            {
              id: 'arr-rad-p1b',
              type: 'fishhook',
              from: { bondId: 'b-r-h4', offset: [4, -4] },
              to: { x: 394, y: 180 },
              bend: -34,
              label: '1e⁻'
            },
            {
              id: 'arr-rad-p1c',
              type: 'fishhook',
              from: { atomId: 'cl1', offset: [-20, -14] },
              to: { x: 402, y: 180 },
              bend: 34,
              label: '配对成 H–Cl'
            }
          ],
          halos: [
            { x: 398, y: 215, r: 62, color: 'rgba(244,63,94,0.10)', label: '氢原子被抢走！' }
          ]
        },
        narration: {
          beginner: '孤单的氯自由基一头撞上甲烷，一把抢走了最外面的氢原子，俩人凑成一对安稳的氯化氢。可怜的甲烷少了一个氢，碳原子手里多出一颗单电子，瞬间接过了自由基的接力棒！',
          highschool: '进入链增长第一步：高活性的氯自由基进攻甲烷的一个氢原子，碳氢键均裂，氢带一颗电子与氯自由基配对生成氯化氢，另一颗单电子留在碳上，产生甲基自由基中间体。',
          pro: '链增长第一步为自由基夺氢（H-abstraction）：三根鱼钩箭头精确刻画 C–H 键均裂与 H–Cl 键同步形成。此步微吸热（约 +4 kJ/mol），是甲烷氯代链循环的决速步骤，生成近平面 sp² 化的 •CH₃ 中间体。'
        },
        checkpoint: null
      },
      {
        id: 'radical-s4',
        title: '链增长 ②：•CH₃ 进攻新 Cl₂ 生成 CH₃Cl 并再生 Cl•',
        titleEn: 'Propagation 2: Methyl Radical Attacks Cl₂ & Regenerates Cl•',
        energyX: 68,
        stage: {
          atoms: [
            {
              id: 'h4', el: 'H', x: 92, y: 102, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '已生成的副产物 HCl',
              hint: '刚才生成的氯化氢已经功成身退，安静待在角落里。',
              hands: 1, opacity: 0.45
            },
            {
              id: 'cl1', el: 'Cl', x: 180, y: 102, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '已生成的副产物 HCl',
              hint: 'HCl 是非常稳定的共价分子。',
              hands: 1, opacity: 0.45
            },
            {
              id: 'c1', el: 'C', x: 268, y: 235, label: 'C',
              charge: '•', partial: '', lonePairs: [],
              role: '活泼的甲基自由基 •CH₃',
              hint: '现在轮到 •CH₃ 缺伙伴了！它拿着手里的单电子，迎面撞向一分子崭新的氯气（Cl₂）！',
              hands: 3, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 268, y: 145, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基自由基上的氢',
              hint: '甲基自由基只有 3 只手，3 个氢呈近平面排布。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 184, y: 275, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基自由基上的氢',
              hint: '很快碳就会重新凑满 4 只手！',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 268, y: 325, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲基自由基上的氢',
              hint: '三个氢和中心碳共同构成 •CH₃。',
              hands: 1, opacity: 1
            },
            {
              id: 'cl3', el: 'Cl', x: 428, y: 235, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'bottom', 'bl'],
              role: '被抢走的氯原子',
              hint: '它带着 1 颗单电子与甲基自由基结合，生成目标产物一氯甲烷（CH₃Cl）！',
              hands: 1, opacity: 1
            },
            {
              id: 'cl4', el: 'Cl', x: 572, y: 235, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '即将再生的新氯自由基！',
              hint: '接力棒回来了！右边的氯拿回 1 颗单电子变成崭新的 Cl•，立刻回去攻击下一个甲烷！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-r-hcl', from: 'h4', to: 'cl1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-r-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-cl3-cl4', from: 'cl3', to: 'cl4', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '链增长 ②：•CH₃ 抢走新 Cl₂ 中的左氯生成 CH₃Cl，并把右氯释放成新的 Cl•！', tone: 'success' },
            { x: 380, y: 368, text: '循环秘密：新生的 Cl• 立刻返回上一步继续夺氢，1 个光子可引发上千次接力！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-rad-p2a',
              type: 'fishhook',
              from: { atomId: 'c1', offset: [20, -14] },
              to: { x: 344, y: 198 },
              bend: -34,
              label: '1e⁻ 配对'
            },
            {
              id: 'arr-rad-p2b',
              type: 'fishhook',
              from: { bondId: 'b-cl3-cl4', offset: [-4, -4] },
              to: { x: 354, y: 198 },
              bend: 74,
              label: '成 C–Cl 键'
            },
            {
              id: 'arr-rad-p2c',
              type: 'fishhook',
              from: { bondId: 'b-cl3-cl4', offset: [4, -4] },
              to: { atomId: 'cl4', offset: [-14, -22] },
              bend: -48,
              label: '再生 Cl• (1e⁻)'
            }
          ],
          halos: [
            { x: 572, y: 235, r: 46, color: 'rgba(245,158,11,0.16)', label: '新的 Cl• 接力！' }
          ]
        },
        narration: {
          beginner: '接过接力棒的甲基自由基同样急着找伴，于是它冲向一分子新的氯气，抢走左边的氯组成了一氯甲烷！而落单的右边氯原子又变成了新的氯自由基，马上回头去找下一个甲烷，多米诺骨牌根本停不下来！',
          highschool: '链增长第二步是反应得以持续循环的关键：甲基自由基进攻另一分子氯气，发生均裂并形成目标产物一氯甲烷，同时重新释放出一个新的氯自由基，继续重复第一步夺氢反应。',
          pro: '第二步链增长（•CH₃ + Cl₂ → CH₃Cl + Cl•）强放热（约 -109 kJ/mol），不仅驱动整体取代热力学有利，更实现链载体 Cl• 的闭环再生，使极少量引发光子即可催化成千上万次分子转化。'
        },
        checkpoint: {
          id: 'cp-radical-2',
          type: 'click-atom',
          prompt: '寻找接力棒：这一步反应完成后，哪一个原子会带着孤单的单电子被释放出来，转身去开启下一轮多米诺循环？请点击画布上的那个原子！',
          targetAtomIds: ['cl4'],
          hints: [
            '左边的氯（Cl）将和碳牵手变成稳定的 CH₃Cl，谁被孤零零地留下了？',
            '顺着最右边那根写着“再生 Cl•”的鱼钩箭头往终点看！',
            '点击最右侧被黄色光环圈住的氯原子（Cl）！'
          ],
          successText: '抓到了！就是最右边的氯原子——它重获单电子变成新的 Cl•，像永动机一样回头继续推倒下一张甲烷骨牌！'
        }
      },
      {
        id: 'radical-s5',
        title: '链终止（Termination）：自由基两两配对，链条停下',
        titleEn: 'Chain Termination: Radical Recombination',
        energyX: 92,
        stage: {
          atoms: [
            {
              id: 'c1', el: 'C', x: 185, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '主产物一氯甲烷（CH₃Cl）',
              hint: '碳重新牵满 4 只手（3 个氢 + 1 个氯），恢复电中性稳定状态！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 185, y: 118, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '产物中的氢',
              hint: '稳定连在碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 105, y: 260, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '产物中的氢',
              hint: '甲烷中的 1 个氢已经成功被氯替换，所以叫“取代反应”！',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 185, y: 302, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '产物中的氢',
              hint: '结构恢复为标准四面体。',
              hands: 1, opacity: 1
            },
            {
              id: 'cl3', el: 'Cl', x: 298, y: 210, label: 'Cl',
              charge: '', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '成功取代上去的氯',
              hint: '这根高亮的 C–Cl 键标志着一氯甲烷正式诞生！',
              hands: 1, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 485, y: 210, label: 'CH₃',
              charge: '•', partial: '', lonePairs: [],
              role: '相遇的甲基自由基',
              hint: '当两个自由基迎面相撞时，两颗单电子直接配对成键，不再产生新自由基！',
              hands: 3, opacity: 1
            },
            {
              id: 'cl4', el: 'Cl', x: 625, y: 210, label: 'Cl',
              charge: '•', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '相遇的氯自由基',
              hint: '•CH₃ + Cl• → CH₃Cl（或 Cl• + Cl• → Cl₂、•CH₃ + •CH₃ → C₂H₆），自由基数量净减少 2 个！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-r-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-r-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-r-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-r-ccl', from: 'c1', to: 'cl3', order: 1, style: 'solid', highlight: true },
            { id: 'b-r-term', from: 'c2', to: 'cl4', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '链终止：两个自由基正面偶联配对（如 •CH₃ + Cl• → CH₃Cl），接力链条戛然而止', tone: 'success' },
            { x: 380, y: 368, text: '思考延伸：若两个 •CH₃ 相撞会生成微量乙烷（C₂H₆）；氯气过量则继续取代成二/三/四氯甲烷', tone: 'info' }
          ],
          arrows: [
            {
              id: 'arr-rad-t1',
              type: 'fishhook',
              from: { atomId: 'c2', offset: [22, -14] },
              to: { x: 551, y: 176 },
              bend: -34,
              label: '1e⁻'
            },
            {
              id: 'arr-rad-t2',
              type: 'fishhook',
              from: { atomId: 'cl4', offset: [-20, -14] },
              to: { x: 559, y: 176 },
              bend: 34,
              label: '配对终止'
            }
          ],
          halos: [
            { x: 205, y: 210, r: 112, color: 'rgba(16,185,129,0.10)', label: '产物：一氯甲烷 CH₃Cl' },
            { x: 555, y: 210, r: 105, color: 'rgba(139,92,246,0.10)', label: '链终止：自由基抵消' }
          ]
        },
        narration: {
          beginner: '链式反应什么时候会停下来呢？当任意两个孤单的自由基正好撞了个满怀，各自伸出单电子牵手变成稳定分子，就没有新的自由基继续捣乱，多米诺骨牌就彻底停下，留下满满的一氯甲烷产物！',
          highschool: '最后是链终止阶段。任意两个自由基彼此碰撞结合形成共价键，例如甲基自由基与氯自由基直接结合生成一氯甲烷，或者两个甲基自由基偶联生成微量乙烷，自由基被消耗殆尽，链反应终止。',
          pro: '链终止由自由基偶联重组完成，活化能近乎为零且强放热；由于稳态下自由基瞬时浓度极低，碰撞概率远小于链增长，因此绝大多数产物来自链增长循环，而微量乙烷的存在正是甲基自由基中间体的经典实验证据。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-radical-1',
        question: '甲烷与氯气在紫外光下发生自由基取代时，下面哪一步能“用 1 个自由基不断制造新自由基”，充当整个反应的接力发动机？',
        options: [
          '极性异裂：氯气自动分裂成 Cl⁺ 和 Cl⁻ 离子',
          '链引发（Initiation）：仅靠紫外光把所有甲烷的 C–H 键全部打断',
          '链终止（Termination）：两个自由基相撞配对变成稳定分子',
          '链增长（Propagation）：Cl• 夺氢生成 •CH₃，•CH₃ 再进攻 Cl₂ 再生出 Cl•'
        ],
        correctIndex: 3,
        hints: [
          '回忆多米诺骨牌的比喻：哪一个阶段在“消耗旧自由基的同时又造出新自由基”？',
          '引发只点火，终止会让反应停下，真正循环产出 CH₃Cl 的是中间那两步。'
        ],
        explanation: '链增长由两步循环组成：Cl• 变成 •CH₃，随后 •CH₃ 又再生出 Cl•，因此只需要很少的光子就能持续生成大量 CH₃Cl 和 HCl。'
      },
      {
        id: 'q-radical-2',
        question: '在甲烷自由基氯代机理中，为什么所有电子流向都必须画成“单钩鱼钩箭头”而不是双钩全箭头？',
        options: [
          '因为氯原子太小，画不下双钩箭头',
          '因为自由基反应通过均裂和单电子配对进行，每根鱼钩箭头精确表示 1 颗单电子的移动',
          '因为自由基反应转移的是质子而不是电子',
          '其实全箭头和鱼钩箭头完全等价，只是画图习惯不同'
        ],
        correctIndex: 1,
        hints: [
          '回想热身课的对比：均裂时每个原子带走几颗电子？',
          '双钩全箭头 = 2 颗电子（1 对）；单钩鱼钩箭头 = 1 颗单电子。'
        ],
        explanation: '鱼钩箭头（单倒钩）是有机化学专用于单电子（1e⁻）迁移的严格符号，均裂、夺氢和自由基偶联每条路径都只搬运 1 颗电子。'
      },
      {
        id: 'q-radical-3',
        question: '实验检测甲烷与氯气光照后的产物时，除了主要产物 CH₃Cl 和 HCl 外，还能检测到极微量的乙烷（CH₃–CH₃）。这最能证明什么？',
        options: [
          '氯气把甲烷里的碳原子复制了一份',
          '实验用的甲烷一定混进了杂质乙烷',
          '反应过程中确实产生了甲基自由基（•CH₃），其中少量在链终止时两两偶联成了乙烷',
          '光照让碳原子获得了 5 只手'
        ],
        correctIndex: 2,
        hints: [
          '把乙烷 CH₃–CH₃ 从中间切开，刚好是哪两个一模一样的碎片？',
          '在链终止阶段，如果两个 •CH₃ 迎面相撞会发生什么？'
        ],
        explanation: '•CH₃ + •CH₃ → CH₃–CH₃！微量乙烷的检出正是甲烷氯代经由甲基自由基中间体的铁证之一。'
      },
      {
        id: 'q-radical-4',
        question: '关于氯自由基（Cl•）所带的电荷与结构，以下哪项描述是正确的？',
        options: [
          '整体电中性（不带正负电荷），最外层有 7 颗价电子（3 对孤对电子 + 1 颗未成对单电子）',
          '带 -1 负电荷，和氯离子 Cl⁻ 完全一样',
          '带 +1 正电荷，因为失去了一对电子',
          '最外层已经达到 8 电子稳定结构，非常不活泼'
        ],
        correctIndex: 0,
        hints: [
          'Cl–Cl 原本是电中性的，平均分家（均裂）后，两半各自带电吗？',
          '氯原有 7 颗价电子，均裂带回自己原本贡献的那 1 颗电子，所以仍是 7 颗（电中性，但缺 1 颗凑满 8 电子）。'
        ],
        explanation: '自由基是电中性的（总质子数 = 总电子数），但因为含有 1 颗未成对单电子（7 价电子未满八隅体），因此化学活性极高！'
      }
    ]
  },

  /* ========================================================================
   * MODULE 2: ELECTROPHILIC ADDITION TO ALKENES (Propene + HBr -> 2-Bromopropane)
   * ====================================================================== */
  {
    id: 'addition',
    order: 2,
    badge: '机理 02',
    category: '加成反应',
    difficulty: 1,
    title: '烯烃亲电加成',
    titleEn: 'Electrophilic Addition to Alkenes',
    equation: 'CH₃CH=CH₂ + HBr → CH₃CHBrCH₃',
    analogy: '双键多出的一双手（π电子）像暴露在外的电子云，主动去拉带正电的 H⁺',
    duration: '5 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '丙烯的双键多出一双容易松开的“电子手”，看到带正电的氢离子立刻主动伸手把它拉过来，最后溴离子补上缺口，双键变单键！',
      highschool: '烯烃的富电子 π键首先亲核进攻 HBr 中的 H(δ+) 生成更稳定的仲碳正离子中间体（遵循马氏规则“富氢处得氢”），随后 Br⁻ 快速亲核捕获，生成主产物 2-溴丙烷。',
      pro: '不对称烯烃与卤化氢的亲电加成经历两步离子机理：决速步为 π 电子质子化形成碳正离子，过渡态受超共轭与诱导效应稳定而优先生成仲碳正离子（Hammond 假说解释马氏选择性），继而由 Br⁻ 捕获。'
    },
    keyTakeaways: [
      '碳碳双键包含 1 根牢固 σ 键和 1 根暴露在外的富电子 π键，π 电子主动充当亲核电子源进攻亲电试剂 H⁺。',
      '整个反应分两步：慢步（决速步）生成碳正离子中间体；快步由 Br⁻ 迅速进攻 C⁺ 成键。',
      '马氏规则（“富氢处得氢”）的本质不是巧合，而是为了把正电荷留在更稳定的仲碳正离子（取代基更多、有邻居帮忙分担缺电）上！',
      '碳正离子稳定性排序：叔（3°）> 仲（2°）> 伯（1°）> 甲基。'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 42, label: '丙烯 + HBr', labelEn: 'Reactants' },
        { x: 34, y: 86, label: 'TS₁ (决速步)', labelEn: 'TS1 (RDS)', isTS: true },
        { x: 54, y: 56, label: '仲碳正离子', labelEn: '2° Carbocation', isIntermediate: true },
        { x: 74, y: 68, label: 'TS₂ (快步)', labelEn: 'TS2 (Fast)', isTS: true },
        { x: 94, y: 20, label: '2-溴丙烷', labelEn: 'Products' }
      ],
      activationEnergyLabel: 'Ea₁ (决速步)',
      deltaHLabel: '放热反应（π键换σ键）'
    },
    scene3d: {
      id: 'addition',
      title: '3D 烯烃 π 电子云与马氏规则',
      caption: '旋转观察平面双键如何通过质子化形成平面三角形仲碳正离子，最终由 Br⁻ 捕获生成四面体 2-溴丙烷。',
      stepProgressMap: [0.0, 0.25, 0.52, 0.78, 1.0]
    },
    steps: [
      {
        id: 'addition-s1',
        title: '认识丙烯双键与极性试剂 HBr',
        titleEn: 'Electron-Rich Alkene π Bond & Polar HBr',
        energyX: 8,
        stage: {
          atoms: [
            {
              id: 'c3', el: 'C', x: 125, y: 275, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左侧甲基（给电子帮手）',
              hint: '这个 CH₃ 折叠了 3 个氢，共 4 只手；它就像慷慨的邻居，一会儿能帮旁边的碳分担正电荷！',
              hands: 4, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 240, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '中间双键碳（只连 1 个 H）',
              hint: '数一数：中间这个碳只连了 1 个氢，左边还靠着一个大甲基邻居。',
              hands: 4, opacity: 1
            },
            {
              id: 'h_c2', el: 'H', x: 225, y: 335, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '中间碳上的氢',
              hint: '中间碳原本只有这 1 个氢原子。',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 370, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '右端双键碳（连着 2 个 H！）',
              hint: '注意看：右端这个碳已经连着 2 个氢，是双键里的“富氢端”！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_c1a', el: 'H', x: 470, y: 225, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢 ①',
              hint: '右端碳上的两个氢之一。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1b', el: 'H', x: 435, y: 328, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢 ②',
              hint: '因为端碳氢更多（2 > 1），新来的氢也会优先找它！',
              hands: 1, opacity: 1
            },
            {
              id: 'h_br', el: 'H', x: 335, y: 118, label: 'H',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '亲电氢原子（HBr）',
              hint: '溴把电子猛拉过去后，这颗氢带着强烈 δ+，像一块高能正电磁铁，吸引着下方富电子的 π 键！',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 480, y: 118, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: 'HBr 中的溴（δ-）',
              hint: 'HBr 是强酸极性分子，H–Br 键随时准备把整对电子交给溴而异裂。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-c3-c2', from: 'c3', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-h', from: 'c2', to: 'h_c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c1', from: 'c2', to: 'c1', order: 2, style: 'solid', highlight: true },
            { id: 'b-c1-ha', from: 'c1', to: 'h_c1a', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hb', from: 'c1', to: 'h_c1b', order: 1, style: 'solid', highlight: false },
            { id: 'b-hbr', from: 'h_br', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '主角登场：丙烯的双键含富电子 π键，正上方的 HBr 是强极性键（H 带 δ+）', tone: 'info' },
            { x: 380, y: 368, text: '注意丙烯两边不对称：中间碳只有 1 个氢，右端碳有 2 个氢！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 305, y: 245, r: 58, color: 'rgba(99,102,241,0.14)', label: '富电子 π 键' },
            { x: 335, y: 118, r: 34, color: 'rgba(239,68,68,0.14)', label: '亲电 H(δ+)' }
          ]
        },
        narration: {
          beginner: '来看丙烯和溴化氢的相遇！下面两个碳之间拉着两双手，多出来的那双手电子云鼓鼓囊囊的；上面溴化氢里，带微弱正电的氢原子像一块磁铁，马上就会把下面活跃的双键电子吸过来！',
          highschool: '丙烯分子的碳碳双键中有一根能量较高、暴露在外的 π键，富含电子，具备亲核性；而上方的 HBr 极性很强，氢端显 δ+，是典型的亲电试剂。一场亲电加成即将开始。',
          pro: '不对称烯烃丙烯的 π 轨道（HOMO）电子密度高且空间暴露，而强酸 HBr 具有极低的 H–Br 反键轨道能量；分子两侧取代度不同（1-位两个氢、2-位一个甲基），埋下了区域选择性的伏笔。'
        },
        checkpoint: null
      },
      {
        id: 'addition-s2',
        title: '第一步亲电进攻：π 电子主动拉走 H⁺',
        titleEn: 'Step 1 (RDS): π Bond Attacks H⁺ & H–Br Cleaves',
        energyX: 34,
        stage: {
          atoms: [
            {
              id: 'c3', el: 'C', x: 125, y: 275, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左侧甲基',
              hint: '稳稳连在中间碳上，随时准备帮中间碳稳定正电荷。',
              hands: 4, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 240, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '中间碳（即将变为 C⁺）',
              hint: '当双键的 π 电子对拿去把氢绑到右端碳上后，中间碳就会少一只手而带上正电荷！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_c2', el: 'H', x: 225, y: 335, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '中间碳上的氢',
              hint: '保持不动。',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 370, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '右端碳（用 π 电子牵住新 H）',
              hint: 'π 电子对留在右端碳与新氢之间形成一根新的 C–H 单键！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_c1a', el: 'H', x: 470, y: 225, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳原有氢',
              hint: '右端碳即将从 CH₂ 升级为 CH₃！',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1b', el: 'H', x: 435, y: 328, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳原有氢',
              hint: '右端碳即将从 CH₂ 升级为 CH₃！',
              hands: 1, opacity: 1
            },
            {
              id: 'h_br', el: 'H', x: 335, y: 118, label: 'H',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '被 π 电子捕获的 H⁺',
              hint: '记住氢只有 1 只手！既然下方 π 电子过来牵它，它右边连着溴的那根键必须立刻松手！',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 480, y: 118, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '拿走电子对离去的 Br⁻',
              hint: 'H–Br 键异裂，溴把整对电子收进口袋，变成带负电的溴离子（Br⁻）暂时离开。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-c3-c2', from: 'c3', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-h', from: 'c2', to: 'h_c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c1', from: 'c2', to: 'c1', order: 2, style: 'solid', highlight: true },
            { id: 'b-c1-ha', from: 'c1', to: 'h_c1a', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hb', from: 'c1', to: 'h_c1b', order: 1, style: 'solid', highlight: false },
            { id: 'b-hbr', from: 'h_br', to: 'br1', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '决速步（慢步）：π 电子对用全箭头进攻 H(δ+)，同时 H–Br 键异裂电子归 Br', tone: 'warn' },
            { x: 380, y: 368, text: '弯箭头方向切记：是电子丰富的双键去“拉”H⁺，而不是 H⁺ 画箭头去撞双键！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-add-1',
              type: 'full',
              from: { bondId: 'b-c2-c1', offset: [0, -10] },
              to: { atomId: 'h_br', offset: [-14, 16] },
              bend: -45,
              label: 'π 电子进攻 H⁺ (2e⁻)'
            },
            {
              id: 'arr-add-2',
              type: 'full',
              from: { bondId: 'b-hbr', offset: [0, -4] },
              to: { atomId: 'br1', offset: [-14, -20] },
              bend: -38,
              label: '异裂成 Br⁻ (2e⁻)'
            }
          ],
          halos: [
            { x: 305, y: 245, r: 54, color: 'rgba(99,102,241,0.14)', label: 'π 键松开主动进攻' }
          ]
        },
        narration: {
          beginner: '进攻开始了！丙烯双键松开多出来的那双手，用一根全弯箭头主动伸上去拉住氢原子。因为氢只有一只手，拉住新朋友的同时，原本连着溴的那根键立刻断开，把一对电子全给了溴！',
          highschool: '这是整场加成的决速步，活化能最高。弯箭头从富电子的双键 π键出发，指向带 δ+ 的氢原子；同时 H–Br 极性键发生异裂，成键电子对全部转移给溴原子，释放出溴离子。',
          pro: '决速步为烯烃的质子化：π 键作为亲核电子源进攻 HBr 的 σ* 轨道，伴随 H–Br 键异裂离去 Br⁻。这一步破坏了 π 键并产生高能正电荷，因此对应势能面上的最高过渡态能垒。'
        },
        checkpoint: null
      },
      {
        id: 'addition-s3',
        title: '关键十字路口：马氏规则与仲碳正离子',
        titleEn: 'Markovnikov Crossroads: Stable 2° Carbocation',
        energyX: 54,
        stage: {
          atoms: [
            {
              id: 'c3', el: 'C', x: 125, y: 255, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左侧烷基帮手',
              hint: '它把自己的电子云稍微推向中间的 C⁺，帮它大幅减轻缺电子的痛苦！',
              hands: 4, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 245, y: 245, label: 'C',
              charge: '+', partial: '', lonePairs: [],
              role: '仲碳正离子（2° C⁺ 中间体）',
              hint: '左右两边都有碳原子帮忙分担缺电压力！它比端位只有 1 个碳帮手的“伯碳正离子”稳定得多！',
              hands: 3, opacity: 1
            },
            {
              id: 'h_c2', el: 'H', x: 245, y: 338, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '中间碳上的氢',
              hint: '碳正离子只有 3 只手，呈 120° 平面三角形！',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 375, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '富氢端碳（已成 CH₃）',
              hint: '原来就有 2 个氢，现在又喜提第 3 个氢——这就是大名鼎鼎的“马氏规则：富氢处得氢”！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_br', el: 'H', x: 375, y: 148, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '新加到端碳上的氢',
              hint: 'H⁺ 加在了右端（1号碳），从而让正电荷稳稳落在更安逸的中间（2号碳）！',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1a', el: 'H', x: 475, y: 225, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢',
              hint: '右端碳已经牵满 4 只手，变成稳定的甲基。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1b', el: 'H', x: 442, y: 328, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢',
              hint: '右端碳不再缺电子，电荷完全集中在中间碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 595, y: 130, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '蓄势待发的溴离子（Br⁻）',
              hint: '带着完整 4 对孤对电子和负电荷，马上就要扑向带正电的仲碳正离子！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-c3-c2', from: 'c3', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-h', from: 'c2', to: 'h_c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c1', from: 'c2', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hnew', from: 'c1', to: 'h_br', order: 1, style: 'solid', highlight: true },
            { id: 'b-c1-ha', from: 'c1', to: 'h_c1a', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hb', from: 'c1', to: 'h_c1b', order: 1, style: 'solid', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '马氏规则（富氢处得氢）：H 加在氢更多的右端碳，把正电荷留在更稳的中间碳！', tone: 'warn' },
            { x: 380, y: 368, text: '仲碳正离子（两侧都有碳邻居支援电子）远比端位伯碳正离子稳定，能量壁垒更低！', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 245, y: 245, r: 46, color: 'rgba(239,68,68,0.16)', label: '仲碳正离子（2° C⁺ 更稳！）' },
            { x: 375, y: 148, r: 30, color: 'rgba(16,185,129,0.14)', label: 'H 加在富氢端' }
          ]
        },
        narration: {
          beginner: '最关键的十字路口来了！新氢原子为什么不加在中间，偏偏加到右边本来氢就多的碳上呢？因为这样就能把缺电子的正号留在中间，左右两个碳邻居都能帮它分担压力，比孤单单挂在边上舒服多了！',
          highschool: '这正是马氏规则“氢加在含氢较多的双键碳上”的机理本质：质子加在端碳后形成仲碳正离子中间体，两侧的甲基通过给电子效应分散正电荷，其稳定性远高于伯碳正离子，生成速率快得多。',
          pro: '马氏区域选择性受碳正离子中间体稳定性主导：2-丙基仲碳正离子拥有 6 个相邻 C–H 键提供的超共轭稳定及双侧烷基诱导给电子作用，依据 Hammond 假说，其生成过渡态能量显著低于伯碳正离子路径。'
        },
        checkpoint: {
          id: 'cp-addition-1',
          type: 'choice',
          prompt: '马氏规则深度理解：为什么 H⁺ 偏偏加在已有 2 个氢的右端碳上，而不是加在只有 1 个氢的中间碳上？',
          choices: [
            { id: 'a', text: '这样可以把正电荷留在中间，生成更稳定的仲碳正离子（左右有两个碳邻居分担缺电），活化能更低' },
            { id: 'b', text: '因为氢原子之间喜欢互相拉手变成氢气' },
            { id: 'c', text: '因为右端碳原子带负电荷，中间碳带正电荷' }
          ],
          correctChoiceId: 'a',
          hints: [
            '对比两种命运：如果 H 加在中间，正电荷就只能孤零零待在最边上的端碳（伯碳正离子）。',
            '中间碳两边各连着一个碳（仲碳正离子），就像两边都有朋友帮你扛重担，能量更低！',
            '选择 A：一切都源于仲碳正离子比伯碳正离子稳定得多！'
          ],
          successText: '一针见血！背口诀“富氢处得氢”只是表象，真正驱动自然界做出选择的是“走更稳定的碳正离子高速路”！'
        }
      },
      {
        id: 'addition-s4',
        title: '第二步亲核捕获：Br⁻ 快速进攻仲碳正离子',
        titleEn: 'Step 2 (Fast): Br⁻ Captures the 2° Carbocation',
        energyX: 74,
        stage: {
          atoms: [
            {
              id: 'c3', el: 'C', x: 125, y: 255, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左侧甲基',
              hint: '很快整个分子就会恢复电中性。',
              hands: 4, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 245, y: 245, label: 'C',
              charge: '+', partial: '', lonePairs: [],
              role: '渴望电子的仲碳正离子',
              hint: '它只有 3 只手、带 +1 正电荷，简直是一块超强亲电靶心！',
              hands: 3, opacity: 1
            },
            {
              id: 'h_c2', el: 'H', x: 245, y: 338, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '中间碳上的氢',
              hint: '即将和溴一起成为 2 号碳上的四个立体基团之一。',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 375, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '右侧甲基碳',
              hint: '已经稳稳连着 3 个氢。',
              hands: 4, opacity: 1
            },
            {
              id: 'h_br', el: 'H', x: 405, y: 152, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '第一步加上的氢',
              hint: '给正上方扑过来的 Br⁻ 留出充足空间。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1a', el: 'H', x: 475, y: 228, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢',
              hint: '连在 1 号碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1b', el: 'H', x: 440, y: 328, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '端碳上的氢',
              hint: '连在 1 号碳上。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 295, y: 118, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '亲核进攻者 Br⁻',
              hint: '带着满满孤对电子和负电荷，用一对电子闪电般填补仲碳正离子的空缺！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-c3-c2', from: 'c3', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-h', from: 'c2', to: 'h_c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c1', from: 'c2', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hnew', from: 'c1', to: 'h_br', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-ha', from: 'c1', to: 'h_c1a', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hb', from: 'c1', to: 'h_c1b', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-br1', from: 'c2', to: 'br1', order: 'partial', style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '第二步（快步）：带负电的 Br⁻ 孤对电子用全箭头快速进攻仲碳正离子 C⁺', tone: 'info' },
            { x: 380, y: 368, text: '正负相吸几乎没有阻力，活化能极低，瞬间形成全新的 C–Br 共价键！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-add-3',
              type: 'full',
              from: { atomId: 'br1', offset: [-22, 12] },
              to: { atomId: 'c2', offset: [-12, -24] },
              bend: 44,
              label: '亲核捕获 C⁺ (2e⁻)'
            }
          ],
          halos: [
            { x: 245, y: 245, r: 44, color: 'rgba(239,68,68,0.14)', label: '靶心 C⁺' }
          ]
        },
        narration: {
          beginner: '现在一正一负两块强力磁铁见面了！刚才拿到电子变成负离子的溴，看到中间缺了一只手、带正电的碳，毫不犹豫地递出一对电子紧紧握住，这一步快得像闪电一样！',
          highschool: '进入第二步亲核捕获：带负电荷的溴离子作为亲核试剂，将一对孤对电子通过全弯箭头进攻带正电的仲碳正离子。由于静电引力强烈、能垒极低，碳溴新键瞬间生成。',
          pro: '第二步为低活化能的亲核捕获：Br⁻ 的孤对电子沿平面 sp² 碳正离子空 2p 轨道轴向进攻（上下两面等概率），迅速形成新的 C–Br σ 键，使中间体跨过极小的第二过渡态跌入产物势阱。'
        },
        checkpoint: {
          id: 'cp-addition-2',
          type: 'click-atom',
          prompt: '临门一脚！带负电的溴离子（Br⁻）现在会立刻进攻分子里的哪一个碳原子？请直接点击画布上的目标碳原子！',
          targetAtomIds: ['c2'],
          hints: [
            '正负相吸：带负电的 Br⁻ 要去找带正电（+）且只有 3 只手的碳！',
            '看看画面中标着明显正电荷（+）的那个碳原子在哪里？',
            '点击中间那个标着红色“+”号的仲碳正离子（C）！'
          ],
          successText: '精准命中！Br⁻ 牢牢锁死 2 号仲碳正离子，所以溴原子最终连在中间碳上，得到 2-溴丙烷！'
        }
      },
      {
        id: 'addition-s5',
        title: '加成完成：主产物 2-溴丙烷（CH₃CHBrCH₃）',
        titleEn: 'Major Product: 2-Bromopropane',
        energyX: 93,
        stage: {
          atoms: [
            {
              id: 'c3', el: 'C', x: 128, y: 255, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左侧甲基',
              hint: '和右侧的 CH₃ 对称呼应！',
              hands: 4, opacity: 1
            },
            {
              id: 'c2', el: 'C', x: 245, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '2 号碳（重回 4 只手）',
              hint: '2 号碳现在连着 2 个甲基、1 个氢和 1 个溴，4 只手全部牵满，电中性！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_c2', el: 'H', x: 245, y: 338, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '2 号碳上的氢',
              hint: '保持电中性。',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 375, y: 245, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '1 号碳（已成 CH₃）',
              hint: '原来的双键已经完全变成一根牢固的碳碳单键！',
              hands: 4, opacity: 1
            },
            {
              id: 'h_br', el: 'H', x: 405, y: 152, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '加成的氢原子',
              hint: 'H 加在 1 号端碳，Br 加在 2 号中间碳。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1a', el: 'H', x: 475, y: 232, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '1 号碳上的氢',
              hint: '构型已由平面双键变为饱和四面体。',
              hands: 1, opacity: 1
            },
            {
              id: 'h_c1b', el: 'H', x: 438, y: 328, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '1 号碳上的氢',
              hint: '构型已由平面双键变为饱和四面体。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 245, y: 130, label: 'Br',
              charge: '', partial: '', lonePairs: ['top', 'left', 'right'],
              role: '连在 2 号碳上的溴',
              hint: '溴由带负电的 Br⁻ 恢复为中性 1 键、3 孤对电子的卤素原子！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-c3-c2', from: 'c3', to: 'c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-h', from: 'c2', to: 'h_c2', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-c1', from: 'c2', to: 'c1', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hnew', from: 'c1', to: 'h_br', order: 1, style: 'solid', highlight: true },
            { id: 'b-c1-ha', from: 'c1', to: 'h_c1a', order: 1, style: 'solid', highlight: false },
            { id: 'b-c1-hb', from: 'c1', to: 'h_c1b', order: 1, style: 'solid', highlight: false },
            { id: 'b-c2-br1', from: 'c2', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '加成圆满完成：主产物 2-溴丙烷（CH₃CHBrCH₃），原子利用率 100%！', tone: 'success' },
            { x: 380, y: 368, text: '能量复盘：拆掉 1 根较弱的 π键 + 1 根 H–Br，换来 2 根更稳固的 σ 单键，整体放热！', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 310, y: 225, r: 126, color: 'rgba(16,185,129,0.09)', label: '2-溴丙烷 CH₃CHBrCH₃' }
          ]
        },
        narration: {
          beginner: '大功告成！原来的双键彻底变成单键，氢和溴一左一右加进了分子里，一个原子都没浪费，变成了稳定又对称的 2-溴丙烷（溴连在 2 号碳上）！这就是“加成反应”的魅力：两分子合体成更结实的一分子。',
          highschool: '反应生成主产物 2-溴丙烷（溴连在 2 号碳上）。从化学键变化看，消耗了一根较弱的碳碳 π键和一根氢溴单键，换来了两根更牢固的碳氢和碳溴单键，因此整体放热且原子利用率达到百分之百。',
          pro: '最终产物为马氏加成主产物 2-溴丙烷（溴连在 2 号碳上），两双键碳均由 sp² 杂化转为饱和 sp³ 杂化。热力学上，两根新建 σ 键（C–H 与 C–Br）的键能之和大于断裂的 π 键与 H–Br 键之和，使反应高度自发。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-addition-1',
        question: '丙烯（CH₃CH=CH₂）与 HBr 发生亲电加成时，第一步弯箭头的正确画法是？',
        options: [
          '全弯箭头从 H(δ+) 出发指向双键碳原子',
          '全弯箭头从碳碳双键（π键）出发，指向 HBr 中带 δ+ 的 H，同时 H–Br 键电子画箭头指向 Br',
          '用单钩鱼钩箭头把双键劈成两个碳自由基',
          'Br⁻ 先直接进攻双键，再把 H⁺ 赶走'
        ],
        correctIndex: 1,
        hints: [
          '弯箭头永远从电子多的地方画向电子少的地方！',
          '双键里的 π 电子是富电子源，而 H(δ+) 是缺电子目标。'
        ],
        explanation: '富电子的 π键主动进攻亲电的 H(δ+)，同时 H–Br 发生异裂将电子对交给溴，全部属于 2e⁻ 移动，使用双钩全箭头。'
      },
      {
        id: 'q-addition-2',
        question: '为什么碳正离子的稳定性顺序是 叔（3°）> 仲（2°）> 伯（1°）> 甲基？',
        options: [
          '因为氢原子会吸收正电荷让碳正离子爆炸',
          '因为碳原子越多，分子越重，跑得越慢',
          '周围连接的烷基越多，越多邻居通过给电子效应和超共轭帮 C⁺ 分担缺电子压力',
          '因为伯碳正离子连着 4 个氢原子，空间太挤'
        ],
        correctIndex: 2,
        hints: [
          '碳正离子最痛苦的是什么？缺电子！',
          '相邻的烷基（如 –CH₃）就像热心邻居，能向缺电子中心提供电子云支持。'
        ],
        explanation: '相邻烷基的诱导给电子效应与 C–H σ 键对空 p 轨道的超共轭作用，能显著分散中心正电荷，因此取代基越多的碳正离子越稳定。'
      },
      {
        id: 'q-addition-3',
        question: '按照马氏规则预测：异丁烯 (CH₃)₂C=CH₂ 与 HCl 发生亲电加成时，主要产物是什么？',
        options: [
          '(CH₃)₃C–Cl（叔丁基氯，H 加在 =CH₂ 端碳，Cl 加在中间叔碳）',
          '(CH₃)₂CH–CH₂Cl（H 加在中间碳，Cl 加在端碳）',
          '只会发生取代反应，双键保持不变',
          '生成完全 50:50 的两种异构体混合物'
        ],
        correctIndex: 0,
        hints: [
          '比一比双键两端的氢数量：左边 (CH₃)₂C= 有 0 个氢，右边 =CH₂ 有 2 个氢。',
          'H 加在含氢更多的右端碳后，左边会形成极其稳定的叔碳正离子 (CH₃)₃C⁺！'
        ],
        explanation: '质子加到 =CH₂ 上可形成超稳定的叔碳正离子 (CH₃)₃C⁺，随后被 Cl⁻ 迅速捕获生成叔丁基氯，完美印证马氏规则！'
      },
      {
        id: 'q-addition-4',
        question: '观察烯烃亲电加成的能量曲线（双峰一谷），请问能量图中间那个“山谷”代表什么？',
        options: [
          '已经反应完毕的 2-溴丙烷',
          '反应物丙烯和 HBr 的混合物',
          '永远无法存在的过渡态',
          '碳正离子中间体（能短暂存在，介于第一步和第二步过渡态之间）'
        ],
        correctIndex: 3,
        hints: [
          '能量图里，山峰是过渡态（TS），而两个山峰之间凹下去的局部低谷代表什么物种？',
          '两步反应里，第一步结束后先生成的正是可以短暂存留的中间体。'
        ],
        explanation: '双峰能量曲线对应两步反应：第一个峰是质子化过渡态（决速步），峰间低谷是仲碳正离子中间体，第二个低峰是 Br⁻ 捕获的过渡态。'
      }
    ]
  },

  /* ========================================================================
   * MODULE 3: SN2 BIMOLECULAR NUCLEOPHILIC SUBSTITUTION (CH3Br + OH- -> CH3OH + Br-)
   * ====================================================================== */
  {
    id: 'sn2',
    order: 3,
    badge: '机理 03',
    category: '亲核取代',
    difficulty: 2,
    title: 'SN2 双分子亲核取代',
    titleEn: 'Bimolecular Nucleophilic Substitution (SN2)',
    equation: 'CH₃Br + OH⁻ → CH₃OH + Br⁻',
    analogy: '大风吹翻雨伞：背面 180° 偷袭，成键断键一步到位',
    duration: '4 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '氢氧根不想跟带负电的溴正面硬碰硬，于是机智地绕到碳的 180° 背面偷偷一推，顺手把溴踢飞，碳上三个氢就像被大风吹翻的雨伞一样啪地翻到对面！',
      highschool: 'SN2 是一步协同完成的双分子亲核取代（v = k[CH₃Br][OH⁻]）：强亲核试剂 OH⁻ 从离去基团 Br 的 180° 背面进攻，经五配位过渡态直接引发构型翻转（瓦尔登翻转）。',
      pro: '单步协同双分子亲核取代机理：亲核体 HOMO 沿 C–Br 键背面 180° 进攻 σ* 反键轨道，经三角双锥五配位过渡态（无中间体）实现立体专一的瓦尔登翻转，对底物空间位阻极其敏感。'
    },
    keyTakeaways: [
      '“SN2”中 S=取代、N=亲核、2=双分子：决速步只有一步，底物和亲核试剂同时撞在一起（速率 v = k[RX][Nu⁻]）。',
      '正面被带 δ- 的溴原子既挡路又排斥，因此 OH⁻ 必须从 180° 背面发起协同进攻！',
      '能量最高点是寿命极短的五配位过渡态 [HO···CH₃···Br]‡，没有碳正离子中间体。',
      '背面进攻必然导致像雨伞被吹翻一样的“瓦尔登翻转”；底物背面越空旷（甲基 > 伯 > 仲 >> 叔），SN2 越快！'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 40, label: 'CH₃Br + OH⁻', labelEn: 'Reactants' },
        { x: 50, y: 86, label: '五配位过渡态 ‡', labelEn: 'Pentacoordinate TS', isTS: true },
        { x: 94, y: 22, label: 'CH₃OH + Br⁻', labelEn: 'Products' }
      ],
      activationEnergyLabel: 'Ea (一步越峰)',
      deltaHLabel: '放热反应（单峰无谷）'
    },
    scene3d: {
      id: 'sn2',
      title: '3D 瓦尔登翻转（雨伞翻面全过程）',
      caption: '拖动进度条或旋转 3D 分子：亲核试剂从离去基 Br 的 180° 背面进攻，三个原有取代基经近似共面过渡态翻向另一侧（注：本例 CH₃Br 无手性中心，手性底物才讨论对映构型反转）！',
      stepProgressMap: [0.0, 0.25, 0.5, 0.78, 1.0]
    },
    steps: [
      {
        id: 'sn2-s1',
        title: '识别靶心：极性 C–Br 键与 180° 背面通道',
        titleEn: 'Identifying the Electrophilic Carbon & Backside Approach',
        energyX: 8,
        stage: {
          atoms: [
            {
              id: 'h_oh', el: 'H', x: 95, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '氢氧根上的氢',
              hint: '随着氧原子一同从左侧（180° 背面）向碳原子靠近。',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 178, y: 210, label: 'O',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '强亲核试剂 OH⁻',
              hint: '带着负电荷和 3 对孤对电子，但不敢从右边凑近（同带负电的 Br 会排斥并挡路），所以选了最畅通的 180° 背面！',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 395, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '亲电靶心碳（δ+）',
              hint: '溴把电子拉偏后，这个碳带上了微弱正电 δ+，成了 OH⁻ 梦寐以求的攻击靶心！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 352, y: 115, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '上方伞骨氢（面内）',
              hint: '看看三个氢现在的朝向：像一把朝左边张开的雨伞！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 308, y: 255, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '前方伞骨氢（楔形键）',
              hint: '楔形键表示伸出屏幕朝向你。氢原子体积很小，给 OH⁻ 留出了宽敞的背面通道。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 372, y: 308, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '后方伞骨氢（虚线键）',
              hint: '虚线键表示伸向屏幕里面。三根伞骨共同构成四面体构型。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 520, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '优良离去基团 Br',
              hint: '溴不仅制造了碳的 δ+，自己还是个爽快的离去基团——一旦拿到电子就能安心变成稳定的 Br⁻ 离开！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn2-oh', from: 'h_oh', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn2-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '瞄准靶心：CH₃Br 中碳带 δ+、溴带 δ-，强亲核试剂 OH⁻ 绕到 180° 背面准备偷袭', tone: 'info' },
            { x: 380, y: 368, text: '为何选背面？正面不仅有大块头 Br 挡路，还存在负负电荷排斥！', tone: 'accent' }
          ],
          arrows: [],
          halos: [
            { x: 178, y: 210, r: 42, color: 'rgba(59,130,246,0.14)', label: '亲核试剂 OH⁻' },
            { x: 395, y: 210, r: 40, color: 'rgba(239,68,68,0.14)', label: '靶心 δ+' }
          ]
        },
        narration: {
          beginner: '氢氧根想把溴从碳身边挤走，但溴又大又带负电，从正面硬闯肯定被弹开。聪明的氢氧根绕到正后方一百八十度的位置，瞄准带微弱正电的碳原子，三个小小的氢原子完全挡不住它的去路！',
          highschool: '在溴甲烷中，碳溴极性键使碳中心显 δ+ 亲电性。由于离去基团溴原子体积庞大且带 δ- 负电排斥，强亲核试剂氢氧根必须沿着碳溴键延长线，从一百八十度背面靠近中心碳原子。',
          pro: '前线分子轨道理论完美解释了背面进攻：C–Br 键的 σ* 反键轨道最大瓣位于碳原子背离溴的 180° 方向。OH⁻ 的孤对电子（HOMO）唯有沿此轴线接近，才能实现最大有效成键重叠并规避与富电子溴的静电排斥。'
        },
        checkpoint: {
          id: 'cp-sn2-1',
          type: 'click-atom',
          prompt: '动手锁定靶心：带负电的 OH⁻ 正准备从 180° 背面发起突袭，它要进攻画布上的哪一个原子？请直接点击它！',
          targetAtomIds: ['c1'],
          hints: [
            '记住“富电子找缺电子”：谁被溴拉走了电子、身上挂着 δ+ 标志？',
            '别点带 δ- 的溴，也别点外围电中性的氢！',
            '点击位于分子正中间、标着 δ+ 的碳原子（C）！'
          ],
          successText: '百发百中！碳原子既是极性键的缺电子中心，背后又只有三个小巧的氢原子，是完美的 SN2 背面靶心！'
        }
      },
      {
        id: 'sn2-s2',
        title: '背面协同进攻：成键与断键同步进行',
        titleEn: 'Concerted Backside Attack: Bond Making & Breaking Together',
        energyX: 30,
        stage: {
          atoms: [
            {
              id: 'h_oh', el: 'H', x: 128, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '随氧推进的氢',
              hint: '整个 OH⁻ 直线推进，保持 180° 精准夹角。',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 212, y: 210, label: 'O',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom'],
              role: '发起进攻的 OH⁻',
              hint: '氧用 1 对孤对电子从左侧伸向碳原子，准备形成全新的 O–C 键！',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 385, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '被协同推挤的中心碳',
              hint: '碳严格遵守 4 只手铁律！左边来了一只新手，右边那根 C–Br 键就必须同步松开！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 358, y: 112, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '开始竖起的伞骨氢',
              hint: '注意到没？随着 OH⁻ 逼近，三根伞骨已经开始被风吹得向右挺直！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 312, y: 266, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '开始竖起的伞骨氢',
              hint: '正在从左倾转向竖直平面。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 386, y: 310, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '开始竖起的伞骨氢',
              hint: '正在从左倾转向竖直平面。',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 518, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '同步退场的溴',
              hint: 'C–Br 键的 2 颗电子沿着第二根全弯箭头涌向溴，溴准备带着负电荷爽快离去。',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn2-oh', from: 'h_oh', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn2-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '一步协同：OH⁻ 孤对电子进攻碳，同时 C–Br 键电子流向溴，绝不让碳超载变 5 键！', tone: 'warn' },
            { x: 380, y: 368, text: '两根全弯箭头同时发生，这就是“协同机理”的经典双箭头画面', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-sn2-1',
              type: 'full',
              from: { atomId: 'o1', offset: [22, -16] },
              to: { atomId: 'c1', offset: [-22, -14] },
              bend: -58,
              label: '背面进攻 (2e⁻)'
            },
            {
              id: 'arr-sn2-2',
              type: 'full',
              from: { bondId: 'b-c1-br1', offset: [0, -6] },
              to: { atomId: 'br1', offset: [-14, -22] },
              bend: -48,
              label: '离去异裂 (2e⁻)'
            }
          ],
          halos: []
        },
        narration: {
          beginner: '进攻发令枪响了！左边氢氧根伸出一对孤对电子拉向碳原子，碳可是只有四只手，绝对不能一下拉五个伙伴，所以右边碳溴键同时把一对电子推给溴，新键生成和旧键断裂一步到位！',
          highschool: 'SN2 是典型的协同反应。第一根弯箭头从氢氧根的孤对电子指向碳原子，表示碳氧键正在形成；与此同时，第二根弯箭头从碳溴键指向溴原子，表示离去基团同步带着电子对异裂离开。',
          pro: '电子推入 C–Br 反键轨道直接削弱碳溴键级，使成键与断键在同一基元步骤中高度协同进行。因两反应分子必须同时参与活化络合物碰撞，反应呈现严格的二级动力学特征。'
        },
        checkpoint: null
      },
      {
        id: 'sn2-s3',
        title: '五配位过渡态（[HO···CH₃···Br]‡）：被风吹平的雨伞',
        titleEn: 'Pentacoordinate Transition State: Flattened Umbrella',
        energyX: 50,
        stage: {
          atoms: [
            {
              id: 'h_oh', el: 'H', x: 160, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '过渡态左侧氢',
              hint: 'O···C···Br 三点精准连成 180° 直线！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 245, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'bottom'],
              role: '半成键的氧（分担约一半负电）',
              hint: '原来集中的 -1 负电荷现在由氧和溴共同分担（各自带部分负电 δ-）！',
              hands: 2, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 380, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '过渡态五配位中心碳',
              hint: '它并非真的拥有 5 根满键，而是 3 根满 C–H 键加上左右各半根虚线部分键，处于能量山顶！',
              hands: 5, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 380, y: 106, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '竖直共面伞骨 ①',
              hint: '看！三个氢此刻刚好竖直共面（夹角 120°），像大风中正要翻面的那一瞬间的雨伞！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 336, y: 288, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '竖直共面伞骨 ②（朝前）',
              hint: '位于垂直于 O···C···Br 连线的赤道平面上。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 424, y: 288, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '竖直共面伞骨 ③（朝后）',
              hint: '位于赤道平面上，即将彻底倒向右侧！',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 515, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '半断键的溴（分担约一半负电）',
              hint: 'C···Br 键已经拉得很长很脆弱，下一飞秒就会彻底断开！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn2-oh', from: 'h_oh', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-c1', from: 'o1', to: 'c1', order: 'partial', style: 'partial', highlight: true },
            { id: 'b-sn2-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn2-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 'partial', style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '能量最高点：五配位过渡态 [HO···CH₃···Br]‡，3 个氢竖直共面如吹平的伞骨', tone: 'warn' },
            { x: 380, y: 368, text: '虚线表示 O···C 正在半成键、C···Br 正在半断键；寿命仅飞秒级，无法分离！', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 380, y: 210, r: 58, color: 'rgba(245,158,11,0.17)', label: '过渡态 ‡（能量山顶）' }
          ]
        },
        narration: {
          beginner: '定格这一瞬间！现在我们来到了能量山峰的最高点，叫做过渡态。左边氧和碳刚拉上半只手，右边溴刚松开半只手，中间三个氢被推得完全竖直，就像狂风里刚好吹平的那一秒雨伞！',
          highschool: '此时体系达到能量最高点——五配位过渡态。中心碳与三个氢原子排布在同一竖直平面上，氧碳虚线键半形成、碳溴虚线键半断裂，负电荷由氧和溴共同分担。过渡态极其短暂，绝不是可以分离的中间体。',
          pro: '单峰势能面顶峰为三角双锥构型过渡态：中心碳近似呈 sp² 杂化，三个赤道面 C–H 键共面互成 120°，轴向未杂化 p 轨道同时与进入的 OH⁻ 及离去的 Br⁻ 形成三中心四电子部分成键作用。'
        },
        checkpoint: {
          id: 'cp-sn2-2',
          type: 'choice',
          prompt: '概念防踩坑：能量峰顶的五配位过渡态 [HO···CH₃···Br]‡，能否像反应中间体那样装进瓶子里低温保存？',
          choices: [
            { id: 'a', text: '绝不能！过渡态处在能量最高峰顶，寿命仅约飞秒级（10⁻¹⁵ 秒），会瞬间滑向产物或退回反应物' },
            { id: 'b', text: '可以！只要降到零下 80 度就能提纯出五键碳化合物' },
            { id: 'c', text: '可以，过渡态和碳正离子中间体只是不同叫法' }
          ],
          correctChoiceId: 'a',
          hints: [
            '把小球放在尖尖的山顶（过渡态） vs 凹下去的山谷（中间体），哪个能短暂停住？',
            '山顶没有任何势阱兜底，瞬间就会滚落下来！',
            '过渡态位于能量最高点，寿命仅飞秒级，属于“越过山顶的一瞬间”，永远无法被装瓶分离。'
          ],
          successText: '概念无懈可击！分清“峰顶的过渡态（不能分离）”与“峰谷的中间体（可短暂存在）”，你就超越了绝大多数初学者！'
        }
      },
      {
        id: 'sn2-s4',
        title: '构型翻转（瓦尔登翻转）：雨伞啪地翻向右侧！',
        titleEn: 'Walden Inversion: Complete Umbrella Flip',
        energyX: 74,
        stage: {
          atoms: [
            {
              id: 'h_oh', el: 'H', x: 185, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '羟基上的氢',
              hint: '已经牢牢成为甲醇（CH₃OH）分子的一部分！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 270, y: 210, label: 'O',
              charge: '', partial: '', lonePairs: ['top', 'bottom'],
              role: '已成键的氧原子（电中性）',
              hint: '氧把多出的那对电子变成共价键后，重新恢复 2 只手 + 2 对孤对电子的中性状态！',
              hands: 2, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 380, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '完成翻转的中心碳',
              hint: '重新稳稳拥有 4 根单键，但空间排布已经彻底反转！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 422, y: 115, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻向右侧的伞骨 ①',
              hint: '和第一步对比看看！它原本歪向左边，现在彻底倒向了右边！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 468, y: 255, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻向右侧的伞骨 ②（朝前）',
              hint: '像大风把雨伞从左吹翻到右，这就是著名的“瓦尔登翻转”！',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 404, y: 308, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻向右侧的伞骨 ③（朝后）',
              hint: '如果碳连着 4 个不同基团（手性碳），这次翻转会让左手分子 100% 变成右手分子！',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 615, y: 210, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '彻底离去的溴离子（Br⁻）',
              hint: '带着从碳溴键拿走的整对电子，心满意足地飘远成为溶剂中的 Br⁻！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn2-oh', from: 'h_oh', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-c1', from: 'o1', to: 'c1', order: 1, style: 'solid', highlight: true },
            { id: 'b-sn2-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn2-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '瓦尔登翻转：Br⁻ 彻底离去，C–O 键牢固建成，3 个氢像雨伞一样啪地翻向右侧！', tone: 'accent' },
            { x: 380, y: 368, text: '立体专一性：本例 CH₃Br 无手性中心；手性底物发生 SN2 会构型翻转（R/S 需按优先序重新判定）', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 425, y: 210, r: 96, color: 'rgba(139,92,246,0.11)', label: '瓦尔登翻转（雨伞翻面！）' }
          ]
        },
        narration: {
          beginner: '啪的一声，雨伞彻底翻面了！溴离子带着负电荷彻底离开，氢氧根和碳牢牢拉紧新键，原本倒向左边的三个氢全都整齐翻到了右边。化学家给这个像雨伞翻面一样的过程起了个名字，叫瓦尔登翻转！',
          highschool: '越过过渡态后，碳溴键完全断裂，溴离子离去，碳氧新键彻底建成。碳上的三个原有取代基经近似共面过渡态翻向另一侧，完成了瓦尔登翻转；若换成手性底物，立体构型就会发生翻转。',
          pro: '随着离去基团 Br⁻ 彻底脱离，中心碳重新回归 sp³ 四面体杂化，三个原有取代基相对离去基团方向发生瓦尔登翻转。本例 CH₃Br 无手性中心；对光学活性手性底物，SN2 具有立体专一的构型翻转（具体 R/S 标号需按 CIP 优先序重新判定）。'
        },
        checkpoint: null
      },
      {
        id: 'sn2-s5',
        title: '反应完成：甲醇 CH₃OH + Br⁻ 与空间位阻规律',
        titleEn: 'Products & Why Steric Hindrance Controls SN2 Rate',
        energyX: 93,
        stage: {
          atoms: [
            {
              id: 'h_oh', el: 'H', x: 155, y: 210, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '甲醇羟基氢',
              hint: 'CH₃OH 就是常见的甲醇分子！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 240, y: 210, label: 'O',
              charge: '', partial: '', lonePairs: ['top', 'bottom'],
              role: '甲醇羟基氧',
              hint: '2 只手 + 2 对孤对电子，电中性完美稳定。',
              hands: 2, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 350, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '甲醇中心碳',
              hint: '因为甲烷衍生出的甲基背面最空旷（3 个小氢），它的 SN2 反应速度最快！',
              hands: 4, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 392, y: 115, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻转后的氢',
              hint: '如果把这 3 个小氢换成 3 个胖胖的 CH₃，背面就会被堵死，SN2 就彻底走不通了！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 438, y: 255, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻转后的氢',
              hint: 'SN2 速率口诀：甲基 > 伯（1°）> 仲（2°）>> 叔（3°，几乎不发生）。',
              hands: 1, opacity: 1
            },
            {
              id: 'h3', el: 'H', x: 374, y: 308, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '翻转后的氢',
              hint: '下一课 SN1 我们就要看看“背面被堵死时该怎么办”！',
              hands: 1, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 615, y: 210, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '稳定的溴离子',
              hint: '核对守恒：反应前总电荷 -1（OH⁻），反应后总电荷 -1（Br⁻），完美守恒！',
              hands: 0, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn2-oh', from: 'h_oh', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-c1', from: 'o1', to: 'c1', order: 1, style: 'solid', highlight: true },
            { id: 'b-sn2-h1', from: 'c1', to: 'h1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn2-h2', from: 'c1', to: 'h2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn2-h3', from: 'c1', to: 'h3', order: 1, style: 'dash', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '产物落定：CH₃OH + Br⁻（电荷守恒 -1 = -1，强亲核试剂置换出弱碱离去基团）', tone: 'success' },
            { x: 380, y: 368, text: '空间位阻规律：背面越空旷，SN2 越快！甲基 > 伯 > 仲 >> 叔（背面堵死走不通）', tone: 'warn' }
          ],
          arrows: [],
          halos: [
            { x: 305, y: 210, r: 130, color: 'rgba(16,185,129,0.09)', label: '产物：甲醇 CH₃OH' }
          ]
        },
        narration: {
          beginner: '反应完美收官，我们得到了甲醇和溴离子！想想看，刚才氢氧根能轻松从背面钻进去，全靠碳后面只有三个瘦小的氢原子。要是换成三个胖乎乎的大甲基堵住门，这招背面偷袭可就失灵啦！',
          highschool: '最终生成甲醇和溴离子。总结 SN2 的核心规律：因为亲核试剂必须挤进背面通道，底物的空间位阻越小反应越快，所以速率排序为甲基大于伯卤代烃大于仲卤代烃，而叔卤代烃几乎不走 SN2。',
          pro: 'SN2 反应速率高度受控于过渡态的立体拥挤度：底物 α-碳每增加一个烷基取代基，背面通道空间位阻急剧增大、活化能飙升，因此甲基与伯卤代烷极易发生 SN2，而叔卤代烷只能转向下一课的单分子 SN1 路径。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-sn2-1',
        question: '在 SN2 反应（CH₃Br + OH⁻ → CH₃OH + Br⁻）中，如果把 CH₃Br 和 OH⁻ 的浓度同时都加倍，反应速率会变成原来的几倍？',
        options: [
          '不变（只和温度有关）',
          '2 倍（只和 CH₃Br 浓度有关）',
          '4 倍（因为速率方程 v = k[CH₃Br][OH⁻]，两者同时参与决速步）',
          '减半（因为分子太挤反而变慢）'
        ],
        correctIndex: 2,
        hints: [
          'SN2 里的数字“2”代表双分子：决速步同时需要 1 个 CH₃Br 和 1 个 OH⁻ 碰撞。',
          '2 × 2 = 4 倍！'
        ],
        explanation: 'SN2 是双分子一步协同反应，速率方程为 v = k[底物][亲核试剂]，两个浓度同时翻倍会使碰撞频率增至 2 × 2 = 4 倍！'
      },
      {
        id: 'q-sn2-2',
        question: '以下四种溴代烷与 NaOH 发生 SN2 亲核取代时，哪一个反应速率最快？',
        options: [
          '(CH₃)₃CBr（叔溴代烷，背面被 3 个大甲基堵死）',
          'CH₃CH₂Br（伯溴代烷）',
          '(CH₃)₂CHBr（仲溴代烷）',
          'CH₃Br（溴甲烷，背面只有 3 个小巧的氢，空间位阻最小）'
        ],
        correctIndex: 3,
        hints: [
          'SN2 需要亲核试剂从 180° 背面钻进去进攻中心碳。',
          '找背面最空旷、空间位阻最小的分子！'
        ],
        explanation: '空间位阻越小，背面进攻的活化能越低，因此 SN2 速率顺序为：甲基（CH₃Br）> 伯 > 仲 >> 叔（几乎不发生）。'
      },
      {
        id: 'q-sn2-3',
        question: '如果一个手性溴代烷（连有 4 个不同基团）通过纯 SN2 机理被 OH⁻ 取代，产物的立体构型会怎样变化？',
        options: [
          '立体构型保持完全不变',
          '发生 100% 瓦尔登翻转（像雨伞被吹翻一样完全反过来）',
          '变成 50:50 的外消旋混合物',
          '变成平面三角形分子'
        ],
        correctIndex: 1,
        hints: [
          '回忆 SN2 的形象比喻：“大风吹翻雨伞”。',
          'OH⁻ 只能从 180° 背面单向进攻，不可能从正面进攻。'
        ],
        explanation: '亲核试剂沿离去基团 180° 背面进攻使 SN2 具有立体专一性，导致手性中心发生瓦尔登构型翻转（注：R/S 构型标记需按新取代基的 CIP 优先序重新判定，不可机械等同于必然 R↔S）。'
      },
      {
        id: 'q-sn2-4',
        question: '在 SN2 的能量-反应进程曲线上，有几个能峰（过渡态）？有几个能量低谷（中间体）？',
        options: [
          '1 个能峰（五配位过渡态），0 个中间体低谷',
          '2 个能峰，1 个碳正离子中间体低谷',
          '3 个能峰，2 个自由基低谷',
          '完全是一条直线，没有能峰'
        ],
        correctIndex: 0,
        hints: [
          'SN2 是“成键断键一步到位”的协同反应。',
          '一步反应只需要跨过一座山峰，中途不停靠山谷！'
        ],
        explanation: 'SN2 为单步协同反应，势能曲线呈现经典的单峰无谷形状：唯一峰顶为五配位过渡态 [HO···CH₃···Br]‡，不存在中间体。'
      }
    ]
  },

  /* ========================================================================
   * MODULE 4: SN1 UNIMOLECULAR NUCLEOPHILIC SUBSTITUTION ((CH3)3CBr + H2O -> (CH3)3COH + HBr)
   * ====================================================================== */
  {
    id: 'sn1',
    order: 4,
    badge: '机理 04',
    category: '亲核取代',
    difficulty: 2,
    title: 'SN1 单分子亲核取代',
    titleEn: 'Unimolecular Nucleophilic Substitution (SN1)',
    equation: '(CH₃)₃CBr + H₂O → (CH₃)₃COH + HBr',
    analogy: '房间太挤挤不进，等前任先搬走把房间变平摊，新租客正反两面都能进',
    duration: '5 分钟',
    hasBlocksLab: false,
    summary: {
      beginner: '叔丁基溴背面塞满了三个胖甲基，水分子实在挤不进去！于是只好耐心等溴自己先搬走，碳原子摊平打开双面大门后，水分子立刻冲进去安家！',
      highschool: 'SN1 是分步进行的单分子亲核取代（v = k[(CH₃)₃CBr]）：决速步为 C–Br 自行异裂生成稳定的平面叔碳正离子中间体，随后亲核试剂 H₂O 从正反两面快速进攻并去质子化得到醇。',
      pro: '单分子亲核取代经由平面 sp² 碳正离子中间体分步进行：一级动力学仅取决于底物离解步；高取代底物兼具大空间位阻（抑制 SN2）与强超共轭稳定效应（加速 SN1），手性底物趋向发生外消旋化。'
    },
    keyTakeaways: [
      '“SN1”中 1=单分子：最慢的决速步只有 (CH₃)₃CBr 自己异裂断键，所以反应速率 v = k[(CH₃)₃CBr]，与水（亲核试剂）浓度无关！',
      '为什么叔卤代烷爱走 SN1？一是因为背面空间位阻太大走不了 SN2，二是因为生成的叔碳正离子（3° C⁺）超级稳定！',
      '平面三角形的碳正离子正反两面完全敞开：若原碳为手性中心，亲核试剂双面等概率进攻会导致外消旋化。',
      '中性水分子进攻后先生成带正电的氧鎓离子 (CH₃)₃C–OH₂⁺，最后由另一个水分子顺手夺走多余 H⁺，完成去质子化！'
    ],
    energyProfile: {
      curvePoints: [
        { x: 6, y: 40, label: '叔丁基溴 + H₂O', labelEn: 'Reactants' },
        { x: 30, y: 88, label: 'TS₁ (离去·慢步)', labelEn: 'TS1 (RDS)', isTS: true },
        { x: 52, y: 58, label: '叔碳正离子', labelEn: '3° Carbocation', isIntermediate: true },
        { x: 74, y: 70, label: 'TS₂ (进攻·快步)', labelEn: 'TS2 (Fast)', isTS: true },
        { x: 94, y: 26, label: '叔丁醇 + HBr', labelEn: 'Products' }
      ],
      activationEnergyLabel: 'Ea₁ (仅底物离解)',
      deltaHLabel: '放热（双峰有谷）'
    },
    scene3d: {
      id: 'sn1',
      title: '3D 空间位阻与平面碳正离子中间体',
      caption: '旋转 3D 模型看清 3 个庞大甲基如何封死背面通道，以及 Br⁻ 离去后叔碳正离子展平为 120° 平面三角形！',
      stepProgressMap: [0.0, 0.25, 0.52, 0.78, 1.0]
    },
    steps: [
      {
        id: 'sn1-s1',
        title: '空间太拥挤：3 个大甲基彻底堵死背面通道',
        titleEn: 'Steric Hindrance Blocks Backside SN2 Attack',
        energyX: 8,
        stage: {
          atoms: [
            {
              id: 'h1', el: 'H', x: 92, y: 148, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子上的氢',
              hint: '水分子既不是强负离子，又面对一堵厚厚的“甲基墙”，根本挤不进去！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 92, y: 272, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '水分子上的氢',
              hint: '这颗氢一会儿在最后一步还会被夺走以恢复电中性！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 155, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '弱亲核试剂 H₂O（被挡在门外）',
              hint: '水分子想走 SN2 背面偷袭？往右边一看，3 个胖乎乎的 CH₃ 把中心碳护得水泄不通！',
              hands: 2, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 410, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '被团团围住的叔碳中心',
              hint: '连接了 3 个碳邻居的碳称为“叔碳（3°）”。它被严密包裹，空间位阻极大！',
              hands: 4, opacity: 1
            },
            {
              id: 'me1', el: 'C', x: 355, y: 108, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '上方挡路甲基 ①',
              hint: '每个 CH₃ 都自带 3 个氢撑开一大片电子云，把背面通道封得严严实实！',
              hands: 4, opacity: 1
            },
            {
              id: 'me2', el: 'C', x: 308, y: 232, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '前方挡路甲基 ②（楔形键）',
              hint: '三个大甲基既是 SN2 的“拦路虎”，也是马上稳定叔碳正离子的“大功臣”！',
              hands: 4, opacity: 1
            },
            {
              id: 'me3', el: 'C', x: 378, y: 316, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '后方挡路甲基 ③（虚线键）',
              hint: '背面完全塞满，水分子根本碰不到中心碳原子。',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 545, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '优良离去基团 Br',
              hint: '既然新租客挤不进来，只能等这位“前任房客”Br 自己先拎包搬走！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn1-w1', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-w2', from: 'h2', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m1', from: 'c1', to: 'me1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m2', from: 'c1', to: 'me2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn1-m3', from: 'c1', to: 'me3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '叔丁基溴 (CH₃)₃CBr 背面被 3 个庞大甲基堵死（空间位阻），SN2 路线彻底行不通！', tone: 'warn' },
            { x: 380, y: 368, text: '怎么办？水分子只好在门外耐心等待，让离去基团 Br⁻ 自己先搬走腾地方！', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 342, y: 215, r: 96, color: 'rgba(239,68,68,0.12)', label: '3 个大甲基堵死背面（空间位阻）' }
          ]
        },
        narration: {
          beginner: '这回换了个大块头主角——叔丁基溴！你看它背面挤着三个胖乎乎的大甲基，把中间的碳堵得水泄不通。水分子想用上一课的背面偷袭，结果门都挤不进去，只好在旁边等着溴自己先搬走！',
          highschool: '叔丁基溴的中心碳连接了三个体积庞大的甲基，造成严重的空间位阻，彻底封死了亲核试剂从背面进攻的 SN2 通道。此时，反应必须改走先离去、再进攻的分步单分子路线——SN1。',
          pro: '叔卤代烷 α-碳周围的三个甲基带来极高的立体位阻，使 SN2 五配位过渡态能垒不可逾越；与此同时，极性质子溶剂水能强力溶剂化离子，为碳溴键的自发异裂创造了理想条件。'
        },
        checkpoint: null
      },
      {
        id: 'sn1-s2',
        title: '决速步（慢步）：C–Br 键自行异裂，Br⁻ 先搬走',
        titleEn: 'Rate-Determining Step: Unimolecular C–Br Heterolysis',
        energyX: 30,
        stage: {
          atoms: [
            {
              id: 'h1', el: 'H', x: 88, y: 148, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '在门外排队的水分子',
              hint: '注意它此刻完全没参与断键——所以水浓度高低根本影响不了这一步的速度！',
              hands: 1, opacity: 0.5
            },
            {
              id: 'h2', el: 'H', x: 88, y: 272, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '在门外排队的水分子',
              hint: '安静等待叔碳正离子诞生。',
              hands: 1, opacity: 0.5
            },
            {
              id: 'o1', el: 'O', x: 148, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '暂未登场的亲核试剂 H₂O',
              hint: 'SN1 的“1”就来自这一步：最慢的瓶颈步骤只有底物自己一个分子在演独角戏！',
              hands: 2, opacity: 0.5
            },
            {
              id: 'c1', el: 'C', x: 400, y: 210, label: 'C',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '正在失去溴的中心碳',
              hint: 'C–Br 键在热运动与极性水分子拉扯下逐渐拉长，很快变成稳定叔碳正离子！',
              hands: 4, opacity: 1
            },
            {
              id: 'me1', el: 'C', x: 352, y: 108, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '上方甲基',
              hint: '正通过给电子效应降低 C–Br 断键所需的活化能！',
              hands: 4, opacity: 1
            },
            {
              id: 'me2', el: 'C', x: 305, y: 235, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '前方甲基',
              hint: '随着溴离开，三个甲基准备向外展开变平！',
              hands: 4, opacity: 1
            },
            {
              id: 'me3', el: 'C', x: 375, y: 316, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '后方甲基',
              hint: '三个甲基联手托底，让溴离去变得容易得多。',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 552, y: 210, label: 'Br',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right', 'bottom'],
              role: '独自带走电子对的离去基团',
              hint: '整对成键电子沿着全弯箭头全部归溴，溴成为自由自在的 Br⁻ 离去！',
              hands: 1, opacity: 1
            }
          ],
          bonds: [
            { id: 'b-sn1-w1', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-w2', from: 'h2', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m1', from: 'c1', to: 'me1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m2', from: 'c1', to: 'me2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn1-m3', from: 'c1', to: 'me3', order: 1, style: 'dash', highlight: false },
            { id: 'b-c1-br1', from: 'c1', to: 'br1', order: 1, style: 'partial', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '决速步（慢步）：(CH₃)₃CBr 自行发生 C–Br 键异裂，仅此 1 个分子参与瓶颈！', tone: 'warn' },
            { x: 380, y: 368, text: '动力学密码：因为水分子此刻还没动手，所以总速率 v = k[(CH₃)₃CBr]（单分子！）', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-sn1-1',
              type: 'full',
              from: { bondId: 'b-c1-br1', offset: [0, -6] },
              to: { atomId: 'br1', offset: [-14, -22] },
              bend: -52,
              label: '决速步：C–Br 异裂 (2e⁻)'
            }
          ],
          halos: []
        },
        narration: {
          beginner: '等了一会儿，碳溴键终于撑不住，自己咔嚓一下发生异裂，溴把一对电子全打包带走搬家了！这一步最耗时、最费力，而且全程只有叔丁基溴自己在忙活，水分子连手都还没伸呢！',
          highschool: '第一步是整个反应的决速步，活化能最高：碳溴极性键自行异裂，成键电子对用全弯箭头画向溴原子，离去基团溴离子先行脱离。因为这一慢步只涉及底物一个分子，故称为单分子亲核取代。',
          pro: '第一步单分子电离（C–Br 异裂）决定全反应速率，动力学方程表现为一级速率定律 v = k[(CH₃)₃CBr]。极性质子溶剂通过氢键稳定正在生成的 Br⁻，显著降低第一过渡态能垒。'
        },
        checkpoint: {
          id: 'cp-sn1-1',
          type: 'choice',
          prompt: '动力学思考题：SN1 的“1”代表单分子。如果把亲核试剂水的浓度增加到 5 倍，(CH₃)₃CBr 的 SN1 反应速率会怎么变？',
          choices: [
            { id: 'a', text: '几乎保持不变！因为最慢的决速步只有 (CH₃)₃CBr 自己异裂，水分子还没参与' },
            { id: 'b', text: '立刻加快 5 倍，因为水越多撞得越勤' },
            { id: 'c', text: '直接降为 0，因为水把反应稀释停了' }
          ],
          correctChoiceId: 'a',
          hints: [
            '想象一条收费站：最慢的卡口是“前任自己搬家”，门外排再多新租客，能加快前任打包的速度吗？',
            '速率方程只看最慢的那一步（决速步）里有几个分子参与！',
            '决速步只涉及底物自身断键、没有亲核试剂参与，因此速率方程仅取决于底物浓度！'
          ],
          successText: '彻底悟透了！抓住“谁在最慢的决速步里”，你就一眼分清了 SN1（单分子）和 SN2（双分子）！'
        }
      },
      {
        id: 'sn1-s3',
        title: '关键中间体：平面三角形叔碳正离子 (CH₃)₃C⁺',
        titleEn: 'Planar Trigonal 3° Carbocation Intermediate',
        energyX: 52,
        stage: {
          atoms: [
            {
              id: 'h1', el: 'H', x: 88, y: 148, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '准备出击的水分子',
              hint: '大门彻底敞开了！水分子立刻准备进攻！',
              hands: 1, opacity: 0.75
            },
            {
              id: 'h2', el: 'H', x: 88, y: 272, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '准备出击的水分子',
              hint: '左侧和右侧两扇大门同样宽敞！',
              hands: 1, opacity: 0.75
            },
            {
              id: 'o1', el: 'O', x: 148, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '随时进攻的亲核试剂 H₂O',
              hint: '无论是从正面还是背面进攻这个平面碳正离子，机会完全均等！',
              hands: 2, opacity: 0.75
            },
            {
              id: 'c1', el: 'C', x: 380, y: 210, label: 'C',
              charge: '+', partial: '', lonePairs: [],
              role: '稳定的平面叔碳正离子（3° C⁺）',
              hint: '3 个甲基像风车一样呈 120° 展平，同时向中间推电子稳住正电荷！它的能量落在曲线中段的“山谷”里！',
              hands: 3, opacity: 1
            },
            {
              id: 'me1', el: 'C', x: 380, y: 102, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '平面风车甲基 ①',
              hint: '三个甲基互成 120° 平面三角形（sp² 杂化），不再阻挡进攻路线！',
              hands: 4, opacity: 1
            },
            {
              id: 'me2', el: 'C', x: 286, y: 264, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '平面风车甲基 ②',
              hint: '三个甲基共有 9 根相邻 C–H 键帮中心碳正离子分散正电荷，稳如磐石！',
              hands: 4, opacity: 1
            },
            {
              id: 'me3', el: 'C', x: 474, y: 264, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '平面风车甲基 ③',
              hint: '因为展平对称，亲核试剂从纸面正面和背面进攻的概率各占 50%！',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 632, y: 128, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '已离去的溴离子（Br⁻）',
              hint: '溴已经退场，在溶液中自由漂浮。',
              hands: 0, opacity: 0.65
            }
          ],
          bonds: [
            { id: 'b-sn1-w1', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-w2', from: 'h2', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m1', from: 'c1', to: 'me1', order: 1, style: 'solid', highlight: true },
            { id: 'b-sn1-m2', from: 'c1', to: 'me2', order: 1, style: 'solid', highlight: true },
            { id: 'b-sn1-m3', from: 'c1', to: 'me3', order: 1, style: 'solid', highlight: true }
          ],
          annotations: [
            { x: 380, y: 40, text: '关键中间体：(CH₃)₃C⁺ 展平为 120° 平面三角形，3 个甲基帮它稳定正电荷，前后全敞开！', tone: 'accent' },
            { x: 380, y: 368, text: '立体化学提示：本例 (CH₃)₃CBr 无手性；若手性底物经自由平面碳正离子，产物趋于外消旋化', tone: 'info' }
          ],
          arrows: [],
          halos: [
            { x: 380, y: 210, r: 52, color: 'rgba(239,68,68,0.16)', label: '平面叔碳正离子中间体' }
          ]
        },
        narration: {
          beginner: '溴一搬走，神奇的事情发生了！原来挤成一团的三个大甲基啪地一声摊平，变成一张一百二十度的平面三角形风车。房间瞬间变得超级宽敞，正反两面大门同时敞开，而且三个甲基都在帮中间的正电荷撑腰！',
          highschool: '离去基团离开后，生成能量相对低谷的叔碳正离子中间体。它采用平面三角形构型，空轨道垂直于分子平面，正面和背面都敞开。本例叔丁基溴本身没有手性中心；若换成手性底物且生成自由平面碳正离子，正反两面进攻机会相近，产物趋于外消旋化。',
          pro: '叔丁基碳正离子中间体呈 sp² 平面三角形构型，9 根相邻 C–H 键的超共轭与三侧诱导效应赋予其极高稳定性。本例底物非手性；对手性底物，在自由碳正离子两面等效的理想条件下产物可接近 1:1 外消旋化，而实际反应常因紧密离子对短暂遮蔽离去侧而呈现不完全外消旋（翻转略占优）。'
        },
        checkpoint: null
      },
      {
        id: 'sn1-s4',
        title: '快速亲核进攻：H₂O 捕获 C⁺ 生成质子化醇',
        titleEn: 'Fast Step: Nucleophilic Attack by H₂O on 3° Carbocation',
        energyX: 74,
        stage: {
          atoms: [
            {
              id: 'h1', el: 'H', x: 135, y: 128, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '进攻水分子上的氢',
              hint: '随着氧原子快速扑向带正电的碳原子！',
              hands: 1, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 135, y: 212, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '进攻水分子上的氢',
              hint: '氧成键后就会变成带 +1 电荷的 (CH₃)₃C–OH₂⁺，这颗氢一会儿要被摘掉！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 215, y: 165, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '发起快步进攻的亲核氧',
              hint: '就算水分子只是温和的中性亲核试剂，遇到饥渴的叔碳正离子也能瞬间用孤对电子成键！',
              hands: 2, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 385, y: 210, label: 'C',
              charge: '+', partial: '', lonePairs: [],
              role: '被快速捕获的叔碳正离子',
              hint: '接住氧借来的 1 对孤对电子，立刻重新凑满 4 只手！',
              hands: 3, opacity: 1
            },
            {
              id: 'me1', el: 'C', x: 395, y: 104, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '上方甲基',
              hint: '准备从平面重新折回立体四面体构型。',
              hands: 4, opacity: 1
            },
            {
              id: 'me2', el: 'C', x: 325, y: 295, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '左下甲基',
              hint: '此时正反两面都能被水分子顺利进攻。',
              hands: 4, opacity: 1
            },
            {
              id: 'me3', el: 'C', x: 485, y: 260, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '右侧甲基',
              hint: '三个甲基逐渐向右侧微倾让位。',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 635, y: 130, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '旁观的溴离子',
              hint: '留在溶液里与最后的 H⁺ 构成氢溴酸（HBr）。',
              hands: 0, opacity: 0.45
            }
          ],
          bonds: [
            { id: 'b-sn1-w1', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-w2', from: 'h2', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-c1', from: 'o1', to: 'c1', order: 'partial', style: 'partial', highlight: true },
            { id: 'b-sn1-m1', from: 'c1', to: 'me1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m2', from: 'c1', to: 'me2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn1-m3', from: 'c1', to: 'me3', order: 1, style: 'dash', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '快步亲核进攻：水分子孤对电子用全箭头进攻 C⁺，生成带正电的质子化醇 (CH₃)₃C–OH₂⁺', tone: 'info' },
            { x: 380, y: 368, text: '因为碳正离子极度缺电，哪怕温和的中性水分子也能以极低活化能迅速完成结合！', tone: 'accent' }
          ],
          arrows: [
            {
              id: 'arr-sn1-2',
              type: 'full',
              from: { atomId: 'o1', offset: [22, -6] },
              to: { atomId: 'c1', offset: [-22, -16] },
              bend: -46,
              label: '快步亲核进攻 (2e⁻)'
            }
          ],
          halos: [
            { x: 385, y: 210, r: 44, color: 'rgba(239,68,68,0.14)', label: 'C⁺ 捕获孤对电子' }
          ]
        },
        narration: {
          beginner: '门一打开，等在外面已久的水分子立刻大步冲了进来！氧原子拿出自己的一对孤对电子，飞快地和带正电的碳拉起手。不过因为水分子还带着两个氢，氧原子一时变成了三只手，带上了正电荷！',
          highschool: '第二步亲核捕获非常迅速：亲核试剂水分子的氧原子用一对孤对电子进攻平面叔碳正离子，形成新的碳氧共价键。此时生成的氧原子连着三个基团并带正电荷，即质子化的醇中间体。',
          pro: '溶剂水分子对空 2p 轨道的亲核捕获能垒极低，即使弱亲核体也能瞬间完成成键；新生成的氧鎓离子中间体 (CH₃)₃C–OH₂⁺ 酸性很强（pKa ≈ -2），随即进入最后一步快速酸碱质子转移。'
        },
        checkpoint: {
          id: 'cp-sn1-2',
          type: 'click-atom',
          prompt: '电子出发点定位：平面叔碳正离子已经敞开大门！请点击画布上提供孤对电子、向 C⁺ 发起快速亲核进攻的那个原子！',
          targetAtomIds: ['o1'],
          hints: [
            '记住弯箭头法则：箭尾必须从带着孤对电子的亲核原子出发！',
            '看看左边水分子里，是氢原子还是氧原子身上挂着孤对电子小圆点？',
            '点击左侧水分子中间那个红色的氧原子（O）！'
          ],
          successText: '又快又准！水分子里的氧原子用一对孤对电子稳稳接住了碳正离子，接下来只需摘掉一颗多余的氢！'
        }
      },
      {
        id: 'sn1-s5',
        title: '去质子化完成：得到电中性产物叔丁醇 (CH₃)₃COH',
        titleEn: 'Deprotonation to Neutral tert-Butanol Product',
        energyX: 93,
        stage: {
          atoms: [
            {
              id: 'h3', el: 'H', x: 92, y: 148, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '溶剂水分子上的氢',
              hint: '溶液中到处都是水分子，随手就能过来帮忙拿走多余的 H⁺！',
              hands: 1, opacity: 1
            },
            {
              id: 'h4', el: 'H', x: 92, y: 272, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '溶剂水分子上的氢',
              hint: '接走 H⁺ 后成为 H₃O⁺，与游离的 Br⁻ 共同组成水溶液中的 HBr！',
              hands: 1, opacity: 1
            },
            {
              id: 'o2', el: 'O', x: 168, y: 210, label: 'O',
              charge: '', partial: 'δ-', lonePairs: ['top', 'right'],
              role: '充当碱的另一分子 H₂O',
              hint: '它用孤对电子顺手摘走多余的质子 H⁺，帮助氧原子甩掉正电荷负担！',
              hands: 2, opacity: 1
            },
            {
              id: 'h2', el: 'H', x: 282, y: 210, label: 'H',
              charge: '', partial: 'δ+', lonePairs: [],
              role: '被夺走的多余 H⁺',
              hint: '它的 O–H 键断开，电子全还给右边的氧，自己轻装跳到左边水分子怀里！',
              hands: 1, opacity: 1
            },
            {
              id: 'o1', el: 'O', x: 382, y: 210, label: 'O',
              charge: '+', partial: '', lonePairs: ['top'],
              role: '正在恢复中性的醇羟基氧',
              hint: '收回 O–H 键那对电子后，氧恢复成 2 只手 + 2 对孤对电子，正式变身中性叔丁醇！',
              hands: 3, opacity: 1
            },
            {
              id: 'h1', el: 'H', x: 382, y: 305, label: 'H',
              charge: '', partial: '', lonePairs: [],
              role: '保留下来的羟基氢（–OH）',
              hint: '留下一颗氢与氧组成醇官能团 –OH！',
              hands: 1, opacity: 1
            },
            {
              id: 'c1', el: 'C', x: 498, y: 210, label: 'C',
              charge: '', partial: '', lonePairs: [],
              role: '叔丁醇中心碳',
              hint: '重新回到四面体 4 只手状态，最终收获稳定产物叔丁醇 (CH₃)₃COH！',
              hands: 4, opacity: 1
            },
            {
              id: 'me1', el: 'C', x: 525, y: 108, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '叔丁醇甲基 ①',
              hint: '三个甲基加上羟基，这就是叔丁醇。',
              hands: 4, opacity: 1
            },
            {
              id: 'me2', el: 'C', x: 606, y: 222, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '叔丁醇甲基 ②（楔形键）',
              hint: '构型已重新折成四面体。',
              hands: 4, opacity: 1
            },
            {
              id: 'me3', el: 'C', x: 525, y: 314, label: 'CH₃',
              charge: '', partial: '', lonePairs: [],
              role: '叔丁醇甲基 ③（虚线键）',
              hint: '构型已重新折成四面体。',
              hands: 4, opacity: 1
            },
            {
              id: 'br1', el: 'Br', x: 655, y: 112, label: 'Br',
              charge: '-', partial: '', lonePairs: ['top', 'right', 'bottom', 'left'],
              role: '游离溴离子（与 H₃O⁺ 组成 HBr）',
              hint: '核对总电荷：正电 H₃O⁺ 与负电 Br⁻ 恰好电中性，与反应物完美守恒！',
              hands: 0, opacity: 0.55
            }
          ],
          bonds: [
            { id: 'b-sn1-w3', from: 'h3', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-w4', from: 'h4', to: 'o2', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-h2', from: 'h2', to: 'o1', order: 1, style: 'partial', highlight: true },
            { id: 'b-sn1-w1', from: 'h1', to: 'o1', order: 1, style: 'solid', highlight: false },
            { id: 'b-o1-c1', from: 'o1', to: 'c1', order: 1, style: 'solid', highlight: true },
            { id: 'b-sn1-m1', from: 'c1', to: 'me1', order: 1, style: 'solid', highlight: false },
            { id: 'b-sn1-m2', from: 'c1', to: 'me2', order: 1, style: 'wedge', highlight: false },
            { id: 'b-sn1-m3', from: 'c1', to: 'me3', order: 1, style: 'dash', highlight: false }
          ],
          annotations: [
            { x: 380, y: 40, text: '最后一步去质子化：另一分子 H₂O 顺手夺走多余 H⁺，得到电中性产物叔丁醇 (CH₃)₃COH！', tone: 'success' },
            { x: 380, y: 368, text: '夺走的 H⁺（成 H₃O⁺）与先前离去的 Br⁻ 在水溶液中共同组成副产物 HBr！', tone: 'info' }
          ],
          arrows: [
            {
              id: 'arr-sn1-3',
              type: 'full',
              from: { atomId: 'o2', offset: [22, -12] },
              to: { atomId: 'h2', offset: [-18, -12] },
              bend: -48,
              label: '夺走多余 H⁺ (2e⁻)'
            },
            {
              id: 'arr-sn1-4',
              type: 'full',
              from: { bondId: 'b-o1-h2', offset: [0, -6] },
              to: { atomId: 'o1', offset: [-14, -22] },
              bend: -48,
              label: '电子还给 O 恢复中性'
            }
          ],
          halos: [
            { x: 500, y: 210, r: 126, color: 'rgba(16,185,129,0.09)', label: '产物：叔丁醇 (CH₃)₃COH' }
          ]
        },
        narration: {
          beginner: '最后只需轻轻收尾！旁边路过的另一个水分子顺手接走那颗多余的氢，把电子还给氧原子。氧瞬间甩掉正电荷、恢复安稳的两只手，我们最终收获了电中性的叔丁醇，以及留在水里的溴化氢！',
          highschool: '最后一步是快速的去质子化：另一分子溶剂水夺走质子化醇上多余的 H⁺，氧氢键电子对还给氧原子，最终生成稳定的电中性产物叔丁醇，同时 H₃O⁺ 与 Br⁻ 在水中对应副产物氢溴酸。',
          pro: '终步快速酸碱去质子化由过量溶剂水（碱性远强于水中 Br⁻）完成，生成热力学稳定的中性叔丁醇与水合氢离子（H₃O⁺ + Br⁻）。至此，两步取代加一步质子平衡完整解释了叔丁基溴的水解机理。'
        },
        checkpoint: null
      }
    ],
    quiz: [
      {
        id: 'q-sn1-1',
        question: '为什么叔丁基溴 (CH₃)₃CBr 极易发生 SN1 反应，而溴甲烷 CH₃Br 几乎绝不发生 SN1？',
        options: [
          '因为甲基有 3 个氢，空间位阻比叔丁基更大',
          '因为叔丁基溴里的溴原子带正电荷',
          '因为溴甲烷的水溶性太差，见不到水分子',
          '叔丁基溴断键生成的叔碳正离子（3° C⁺）非常稳定、活化能低；而甲基碳正离子（CH₃⁺）极不稳定'
        ],
        correctIndex: 3,
        hints: [
          'SN1 能不能跑通，最关键是看决速步生成的“碳正离子中间体”稳不稳！',
          '回忆碳正离子稳定性：叔（3°）>> 仲（2°）>> 伯（1°）>> 甲基。'
        ],
        explanation: 'SN1 的速率取决于碳正离子的稳定性：叔碳正离子有 3 个甲基帮忙分担正电荷，形成能垒极低；而 CH₃⁺ 完全没有烷基支援，几乎无法通过 SN1 生成。'
      },
      {
        id: 'q-sn1-2',
        question: '如果一个手性叔卤代烷通过 SN1 机理生成自由平面碳正离子中间体并发生水解，关于产物立体构型的最合理预测是？',
        options: [
          '趋于外消旋化（理想自由碳正离子两面等效时接近 50:50，实际常因离子对效应呈不完全外消旋）',
          '100% 发生瓦尔登翻转，和 SN2 完全一样',
          '100% 保持原构型，绝不会翻转',
          '三个烷基会融合在一起失去所有碳原子'
        ],
        correctIndex: 0,
        hints: [
          '想一想 SN1 中间体的形状：是不是已经展平成了 120° 平面三角形？',
          '自由平面碳正离子的正面和背面都敞开，亲核试剂两面进攻机会相近（实际离去离子短暂遮蔽正面时常略偏翻转）。'
        ],
        explanation: 'SN1 经由平面 sp² 碳正离子中间体：在自由碳正离子、两面等效的理想条件下，产物接近 1:1 外消旋化；实际溶液中常因离子对短暂遮蔽离去一侧，导致不完全外消旋（构型翻转产物略占优）。注意本专题示例 (CH₃)₃CBr 本身不含手性中心。'
      },
      {
        id: 'q-sn1-3',
        question: '对照 SN1 与 SN2 的核心区别，以下哪组配对完全正确？',
        options: [
          'SN1：一步协同、瓦尔登翻转；SN2：分步、经平面碳正离子',
          'SN1：分步、有碳正离子中间体、一级速率 v=k[RX]、偏好叔底物；SN2：一步协同、无中间体、二级速率 v=k[RX][Nu]、偏好甲基/伯底物',
          'SN1 和 SN2 的反应速率都和亲核试剂浓度成正比',
          'SN1 使用鱼钩箭头，SN2 使用全箭头'
        ],
        correctIndex: 1,
        hints: [
          'SN1 的 “1” = 单分子、分步经中间体、爱叔底物；SN2 的 “2” = 双分子、一步协同、爱小位阻底物。',
          '注意 SN1 和 SN2 都是极性异裂反应，全都使用双钩全箭头！'
        ],
        explanation: '记住这张经典对比卡：SN2 一步协同看位阻、双分子翻转无中间体；SN1 分步离解看正离子、单分子展平趋消旋。'
      },
      {
        id: 'q-sn1-4',
        question: '在水解 (CH₃)₃CBr 的最后一步中，水分子进攻 C⁺ 后为什么不能停在 (CH₃)₃C–OH₂⁺，还需要额外一步去质子化？',
        options: [
          '因为溴离子要求把氧原子换走',
          '因为碳原子多出了一只手，需要把碳上的氢摘掉',
          '因为水是中性分子，成键后氧带 +1 电荷形成强酸性氧鎓离子，另一分子水夺走多余 H⁺ 才能得到电中性稳定产物叔丁醇',
          '其实不需要去质子化，叔丁醇本来就带 +1 正电荷'
        ],
        correctIndex: 2,
        hints: [
          '数一数 (CH₃)₃C–OH₂⁺ 中氧原子现在连着几根键？中性氧通常只连几根键？',
          '氧连着 3 根键带 +1 电荷很不舒服，摘掉 1 个 H⁺ 后就能立刻回到电中性 2 键的 –OH！'
        ],
        explanation: '中性亲核试剂（如 H₂O、ROH）进攻碳正离子后必然先形成带正电的氧鎓离子，必须经快速酸碱去质子化才能得到最终电中性的醇或醚产物。'
      }
    ]
  }
];
