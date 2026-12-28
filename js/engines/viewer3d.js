/**
 * viewer3d.js — Zero-Dependency Interactive 3D Molecular & Reaction Morph Engine
 * DPR-aware HTML5 Canvas renderer with trackball rotation, momentum, perspective
 * projection, back-to-front painter's depth sorting, split CPK 3D cylinders,
 * dashed 3D transition-state bonds, translucent π-electron torus rings/lobes,
 * and 10 chemically accurate procedural 3D scenes parameterized by t ∈ [0, 1].
 */

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;
const TET_COS = 1 / 3; // cos(70.53°) = -cos(109.47°)
const TET_SIN = (2 * Math.SQRT2) / 3; // sin(70.53°) = sin(109.47°)

const CPK_3D = {
  C: { hi: '#94A3B8', mid: '#334155', lo: '#0F172A', bond: '#475569', text: '#F8FAFC', r: 0.42 },
  H: { hi: '#FFFFFF', mid: '#E2E8F0', lo: '#94A3B8', bond: '#CBD5E1', text: '#1E293B', r: 0.27 },
  O: { hi: '#FCA5A5', mid: '#DC2626', lo: '#7F1D1D', bond: '#EF4444', text: '#FFFFFF', r: 0.39 },
  N: { hi: '#93C5FD', mid: '#2563EB', lo: '#1E3A8A', bond: '#3B82F6', text: '#FFFFFF', r: 0.4 },
  Cl: { hi: '#86EFAC', mid: '#16A34A', lo: '#14532D', bond: '#22C55E', text: '#FFFFFF', r: 0.47 },
  Br: { hi: '#FCD34D', mid: '#B45309', lo: '#451A03', bond: '#D97706', text: '#FFFFFF', r: 0.51 },
  Fe: { hi: '#C4B5FD', mid: '#7C3AED', lo: '#3B0764', bond: '#8B5CF6', text: '#FFFFFF', r: 0.48 },
  R: { hi: '#A5B4FC', mid: '#4F46E5', lo: '#312E81', bond: '#6366F1', text: '#FFFFFF', r: 0.44 },
};

// Optional tinted hydrogen badges for methane "4只手" showcase
const HAND_COLORS = [
  { hi: '#FCA5A5', mid: '#EF4444', lo: '#991B1B', bond: '#F87171', text: '#FFFFFF', r: 0.3 },
  { hi: '#93C5FD', mid: '#3B82F6', lo: '#1D4ED8', bond: '#60A5FA', text: '#FFFFFF', r: 0.3 },
  { hi: '#86EFAC', mid: '#10B981', lo: '#047857', bond: '#34D399', text: '#FFFFFF', r: 0.3 },
  { hi: '#FDE68A', mid: '#F59E0B', lo: '#B45309', bond: '#FBBF24', text: '#1E293B', r: 0.3 },
];

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, u) {
  return a + (b - a) * u;
}

function smoothstep(e0, e1, x) {
  const u = clamp((x - e0) / (e1 - e0), 0, 1);
  return u * u * (3 - 2 * u);
}

function v3(x, y, z) {
  return [x, y, z];
}

function add3(a, b) {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function sub3(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale3(a, s) {
  return [a[0] * s, a[1] * s, a[2] * s];
}

function lerp3(a, b, u) {
  return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
}

function len3(a) {
  return Math.hypot(a[0], a[1], a[2]);
}

function norm3(a) {
  const l = len3(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

function cross3(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

function dot3(a, b) {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

/**
 * Append a true 109.5° tetrahedral -CH3 group attached to parentPos at cPos.
 */
function addMethylGroup(atoms, bonds, prefix, parentPos, cPos, refHint = [0, 1, 0], phase = 0, bondLen = 0.96, opacity = 1) {
  const cId = `${prefix}_c`;
  atoms.push({ id: cId, el: 'C', pos: cPos, opacity, rScale: 0.92 });
  const u = norm3(sub3(cPos, parentPos));
  let ref = refHint;
  if (Math.abs(dot3(u, norm3(ref))) > 0.92) {
    ref = [0, 0, 1];
    if (Math.abs(dot3(u, ref)) > 0.92) ref = [1, 0, 0];
  }
  const v = norm3(cross3(ref, u));
  const w = cross3(u, v);

  for (let i = 0; i < 3; i++) {
    const phi = phase + (i * TAU) / 3;
    const dir = add3(
      scale3(u, TET_COS),
      scale3(add3(scale3(v, Math.cos(phi)), scale3(w, Math.sin(phi))), TET_SIN)
    );
    const hId = `${prefix}_h${i}`;
    atoms.push({
      id: hId,
      el: 'H',
      pos: add3(cPos, scale3(dir, bondLen)),
      opacity,
      rScale: 0.88,
    });
    bonds.push({ from: cId, to: hId, type: 'single', opacity });
  }
  return cId;
}

/**
 * Scene catalog: 10 chemically accurate 3D reaction scenes parameterized by t ∈ [0, 1].
 */
const SCENES = {
  blocks: {
    name: '甲烷正四面体 (CH₄)',
    defaultYaw: 0.55,
    defaultPitch: 0.34,
    defaultZoom: 1.06,
    pingPong: true,
    caption(t) {
      if (t < 0.35) return '4只手正四面体 · 键角 109.5°';
      if (t < 0.72) return '四根 C–H 键完全等价 · 空间均匀排斥';
      return '立体正四面体框架 · 拖拽 360° 观察对称性';
    },
    build(t) {
      const d = 1.38;
      const pulse = 1 + 0.035 * Math.sin(t * TAU);
      const dirs = [
        [0, 1, 0],
        [0, -TET_COS, TET_SIN],
        [-Math.sqrt(6) / 3, -TET_COS, -Math.SQRT2 / 3],
        [Math.sqrt(6) / 3, -TET_COS, -Math.SQRT2 / 3],
      ];
      const atoms = [{ id: 'c', el: 'C', pos: v3(0, 0, 0), label: 'C' }];
      const bonds = [];
      const guides = [];

      dirs.forEach((dir, idx) => {
        const p = scale3(dir, d * pulse);
        atoms.push({
          id: `h${idx}`,
          el: 'H',
          pos: p,
          label: `H${idx + 1}`,
          customCPK: HAND_COLORS[idx],
        });
        bonds.push({ from: 'c', to: `h${idx}`, type: 'single' });
      });

      // Tetrahedral frame wireframe fades in softly as t increases
      const wireOp = 0.16 + 0.44 * smoothstep(0.15, 0.85, t);
      for (let i = 0; i < 4; i++) {
        for (let j = i + 1; j < 4; j++) {
          guides.push({
            from: scale3(dirs[i], d * pulse),
            to: scale3(dirs[j], d * pulse),
            color: '#6366F1',
            opacity: wireOp,
            dashed: true,
          });
        }
      }

      return { atoms, bonds, lobes: [], toruses: [], guides };
    },
  },

  warmup: {
    name: '极性共价键偶极 (CH₃–Br)',
    defaultYaw: 0.36,
    defaultPitch: 0.22,
    defaultZoom: 1.0,
    pingPong: true,
    caption(t) {
      if (t < 0.3) return '溴甲烷 CH₃–Br · 碳与溴共享电子对';
      if (t < 0.7) return '溴电负性更强，把成键电子拉向右侧';
      return '碳显 δ⁺ (缺电子) · 溴显 δ⁻ (富电子偶极云)';
    },
    build(t) {
      const pol = smoothstep(0.05, 0.9, t);
      const cPos = v3(-0.55, 0, 0);
      const brPos = v3(1.22, 0, 0);
      const atoms = [
        { id: 'c', el: 'C', pos: cPos, badge: pol > 0.35 ? 'δ+' : '' },
        { id: 'br', el: 'Br', pos: brPos, badge: pol > 0.35 ? 'δ−' : '' },
      ];
      const bonds = [{ from: 'c', to: 'br', type: 'single' }];

      const hDist = 1.12;
      for (let i = 0; i < 3; i++) {
        const phi = 0.4 + (i * TAU) / 3;
        const hp = v3(
          cPos[0] - hDist * TET_COS,
          hDist * TET_SIN * Math.cos(phi),
          hDist * TET_SIN * Math.sin(phi)
        );
        atoms.push({ id: `h${i}`, el: 'H', pos: hp });
        bonds.push({ from: 'c', to: `h${i}`, type: 'single' });
      }

      // Translucent dipole electrostatic lobes + drifting bonding electron pair dots
      const lobes = [
        {
          pos: v3(lerp(-0.55, -0.78, pol), 0, 0),
          r: 0.62 + 0.42 * pol,
          color: '#F43F5E',
          opacity: 0.14 + 0.22 * pol,
          label: pol > 0.45 ? 'δ+' : '',
        },
        {
          pos: v3(lerp(1.15, 1.38, pol), 0, 0),
          r: 0.72 + 0.56 * pol,
          color: '#3B82F6',
          opacity: 0.16 + 0.26 * pol,
          label: pol > 0.45 ? 'δ−' : '',
        },
      ];

      // Subtle drifting electron pair cloud along C-Br shifting toward Br
      const eX = lerp(0.32, 0.78, pol);
      lobes.push(
        { pos: v3(eX, 0.22, 0.14), r: 0.14, color: '#38BDF8', opacity: 0.55 + 0.3 * pol },
        { pos: v3(eX, -0.22, -0.14), r: 0.14, color: '#38BDF8', opacity: 0.55 + 0.3 * pol }
      );

      return { atoms, bonds, lobes, toruses: [], guides: [] };
    },
  },

  radical: {
    name: '自由基取代 (CH₄ + Cl• → CH₃Cl)',
    defaultYaw: 0.38,
    defaultPitch: 0.24,
    defaultZoom: 0.94,
    caption(t) {
      if (t < 0.2) return '光解氯自由基 Cl• 逼近甲烷 CH₄';
      if (t < 0.38) return '氢攫取过渡态 [H₃C···H···Cl]‡';
      if (t < 0.62) return '平面 sp² 甲基自由基 •CH₃ + HCl 离去';
      if (t < 0.84) return '•CH₃ 夺取 Cl₂ 中的氯原子 (链增长)';
      return '恢复正四面体 sp³ 氯甲烷 CH₃Cl + 新 Cl•';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // H abstraction & planarization
      const p2 = smoothstep(0.55, 0.95, t); // Cl2 capture & re-pyramidalization

      const cPos = v3(-0.35, 0, 0);
      // Umbrella angle of 3 spectator H atoms: -19.5° (leaning left) -> 0° (planar at t=0.5) -> -19.5° (tetrahedral CH3Cl)
      const tilt = (1 - p1) * -TET_COS + p2 * -TET_COS;
      const rad = Math.sqrt(Math.max(0.2, 1 - tilt * tilt));
      const hLen = 1.12;

      const atoms = [
        {
          id: 'c',
          el: 'C',
          pos: cPos,
          badge: t > 0.36 && t < 0.7 ? '•' : '',
        },
      ];
      const bonds = [];
      const lobes = [];

      for (let i = 0; i < 3; i++) {
        const phi = 0.35 + (i * TAU) / 3;
        const hp = v3(
          cPos[0] + hLen * tilt,
          hLen * rad * Math.cos(phi),
          hLen * rad * Math.sin(phi)
        );
        atoms.push({ id: `h${i}`, el: 'H', pos: hp });
        bonds.push({ from: 'c', to: `h${i}`, type: 'single' });
      }

      // Phase 1: abstracted H and first Cl radical -> HCl departing up-right
      const hclDrift = smoothstep(0.38, 0.72, t);
      const hclOpacity = 1 - smoothstep(0.56, 0.78, t);
      if (hclOpacity > 0.02) {
        const hAbsX = lerp(cPos[0] + 1.12, 1.55, p1) + hclDrift * 0.9;
        const hAbsY = hclDrift * 1.15;
        const cl1X = lerp(2.75, 2.55, p1) + hclDrift * 0.9;
        const cl1Y = hclDrift * 1.15;
        atoms.push({ id: 'hAbs', el: 'H', pos: v3(hAbsX, hAbsY, 0), opacity: hclOpacity });
        atoms.push({
          id: 'cl1',
          el: 'Cl',
          pos: v3(cl1X, cl1Y, 0),
          badge: t < 0.28 ? '•' : '',
          opacity: hclOpacity,
        });
        if (t < 0.2) {
          bonds.push({ from: 'c', to: 'hAbs', type: 'single', opacity: hclOpacity });
        } else if (t < 0.42) {
          bonds.push({ from: 'c', to: 'hAbs', type: 'partial', color: '#F59E0B', opacity: hclOpacity });
          bonds.push({ from: 'hAbs', to: 'cl1', type: 'partial', color: '#EA580C', opacity: hclOpacity });
        } else {
          bonds.push({ from: 'hAbs', to: 'cl1', type: 'single', opacity: hclOpacity });
        }
      }

      // Unpaired electron p-orbital lobes on planar •CH3 radical around t ≈ 0.5
      const radOrb = Math.sin(clamp((t - 0.28) / 0.48, 0, 1) * Math.PI);
      if (radOrb > 0.05) {
        lobes.push(
          { pos: v3(cPos[0] + 0.65, 0, 0), r: 0.48 * radOrb + 0.15, color: '#EA580C', opacity: 0.34 * radOrb },
          { pos: v3(cPos[0] - 0.65, 0, 0), r: 0.48 * radOrb + 0.15, color: '#F59E0B', opacity: 0.26 * radOrb }
        );
      }

      // Phase 2: Cl2 approaches from +X to form tetrahedral CH3-Cl + new Cl•
      const cl2Appear = smoothstep(0.48, 0.62, t);
      if (cl2Appear > 0.02) {
        const cl2X = lerp(2.55, cPos[0] + 1.62, p2);
        const cl3X = lerp(3.95, 2.95, p2);
        const cl3Y = lerp(-0.55, -0.15, p2);
        atoms.push({ id: 'cl2', el: 'Cl', pos: v3(cl2X, 0, 0), opacity: cl2Appear });
        atoms.push({
          id: 'cl3',
          el: 'Cl',
          pos: v3(cl3X, cl3Y, 0),
          badge: t > 0.78 ? '•' : '',
          opacity: cl2Appear,
        });
        if (t < 0.66) {
          bonds.push({ from: 'cl2', to: 'cl3', type: 'single', opacity: cl2Appear });
        } else if (t < 0.84) {
          bonds.push({ from: 'c', to: 'cl2', type: 'partial', color: '#EA580C', opacity: cl2Appear });
          bonds.push({ from: 'cl2', to: 'cl3', type: 'partial', color: '#F59E0B', opacity: cl2Appear });
        } else {
          bonds.push({ from: 'c', to: 'cl2', type: 'single', opacity: cl2Appear });
        }
      }

      return { atoms, bonds, lobes, toruses: [], guides: [] };
    },
  },

  addition: {
    name: '亲电加成 (丙烯 + HBr → 2-溴丙烷)',
    defaultYaw: 0.42,
    defaultPitch: 0.42,
    defaultZoom: 0.9,
    caption(t) {
      if (t < 0.22) return '平面 sp² 丙烯 · C=C 上下悬浮富电子 π 云';
      if (t < 0.44) return '马氏规则：H⁺ 优先进攻末端 =CH₂ 碳';
      if (t < 0.62) return '生成更稳定的平面 sp² 仲碳正离子 C⁺';
      if (t < 0.82) return '亲核试剂 Br⁻ 进攻碳正离子空 p 轨道';
      return '生成立体四面体 sp³ 2-溴丙烷 (CH₃CHBrCH₃)';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // H+ adds to C1, pi breaks, C1 becomes sp3
      const p2 = smoothstep(0.55, 0.96, t); // Br- attacks C2+, C2 becomes sp3

      const c2 = v3(-0.15, 0, 0);
      const ccLen = lerp(1.34, 1.52, p1);
      const c1 = v3(c2[0] + ccLen, 0, 0);

      // Methyl C3 on C2 tilts downward (-y) as C2 pyramidalizes in phase 2
      const c2DropY = -0.48 * p2;
      const c3 = v3(c2[0] - 1.12, c2DropY, 0.98);
      const hC2 = v3(c2[0] - 0.68, c2DropY * 0.85, -0.88);

      // C1 hydrogens bend downward (-y) as H+ attacks from +y
      const c1DropY = -0.46 * p1;
      const h1a = v3(c1[0] + 0.56, c1DropY, 0.92);
      const h1b = v3(c1[0] + 0.56, c1DropY, -0.92);

      // Incoming H+ from above (+y) onto C1
      const hPlusPos = lerp3(v3(c1[0] + 0.1, 2.35, 0.1), v3(c1[0] + 0.28, 1.05, 0), p1);

      const atoms = [
        { id: 'c2', el: 'C', pos: c2, badge: t > 0.36 && t < 0.78 ? '+' : '' },
        { id: 'c1', el: 'C', pos: c1 },
        { id: 'hC2', el: 'H', pos: hC2 },
        { id: 'h1a', el: 'H', pos: h1a },
        { id: 'h1b', el: 'H', pos: h1b },
        { id: 'hPlus', el: 'H', pos: hPlusPos, badge: t < 0.34 ? '+' : '' },
      ];

      const bonds = [
        { from: 'c2', to: 'c1', type: p1 < 0.45 ? 'double' : 'single' },
        { from: 'c2', to: 'hC2', type: 'single' },
        { from: 'c1', to: 'h1a', type: 'single' },
        { from: 'c1', to: 'h1b', type: 'single' },
      ];

      // Full 3D methyl group at C3
      const c3Id = addMethylGroup(atoms, bonds, 'me', c2, c3, [0, 1, 0], 0.4, 0.88);
      bonds.push({ from: 'c2', to: c3Id, type: 'single' });

      if (t >= 0.18 && t < 0.44) {
        bonds.push({ from: 'c1', to: 'hPlus', type: 'partial', color: '#E11D48' });
      } else if (t >= 0.44) {
        bonds.push({ from: 'c1', to: 'hPlus', type: 'single' });
      }

      const lobes = [];
      // Translucent π-electron cloud above & below C2=C1 (fades out as H+ uses π electrons)
      const piAlpha = (1 - smoothstep(0.15, 0.48, t)) * 0.34;
      if (piAlpha > 0.02) {
        const midX = (c2[0] + c1[0]) / 2;
        lobes.push(
          { pos: v3(midX, 0.62, 0), r: 0.62, color: '#8B5CF6', opacity: piAlpha },
          { pos: v3(midX, -0.62, 0), r: 0.62, color: '#8B5CF6', opacity: piAlpha }
        );
      }

      // Empty p-orbital lobe on planar carbocation C2+ around t ≈ 0.5
      const carbVis = Math.sin(clamp((t - 0.34) / 0.46, 0, 1) * Math.PI);
      if (carbVis > 0.05) {
        lobes.push(
          { pos: v3(c2[0], 0.68, 0), r: 0.52 * carbVis + 0.12, color: '#F43F5E', opacity: 0.32 * carbVis },
          { pos: v3(c2[0], -0.68, 0), r: 0.52 * carbVis + 0.12, color: '#F43F5E', opacity: 0.24 * carbVis }
        );
      }

      // Phase 2: Br- attacks C2+ from above (+y)
      const brAppear = smoothstep(0.44, 0.58, t);
      if (brAppear > 0.02) {
        const brPos = lerp3(v3(c2[0] - 0.25, 2.55, 0), v3(c2[0] + 0.05, 1.56, 0), p2);
        atoms.push({
          id: 'br',
          el: 'Br',
          pos: brPos,
          badge: t < 0.76 ? '−' : '',
          opacity: brAppear,
        });
        if (t >= 0.62 && t < 0.86) {
          bonds.push({ from: 'c2', to: 'br', type: 'partial', color: '#E11D48', opacity: brAppear });
        } else if (t >= 0.86) {
          bonds.push({ from: 'c2', to: 'br', type: 'single', opacity: brAppear });
        }
      }

      return { atoms, bonds, lobes, toruses: [], guides: [] };
    },
  },

  sn2: {
    name: 'Sₙ2 背面进攻 · 瓦尔登伞面翻转',
    defaultYaw: 0.42,
    defaultPitch: 0.24,
    defaultZoom: 0.94,
    caption(t) {
      if (t < 0.25) return 'OH⁻ 沿 180° 背面直线逼近正四面体 CH₃Br';
      if (t < 0.42) return 'C–O 开始成键，3 个 H 原子伞骨向外张开';
      if (t <= 0.58) return '五配位三角双锥过渡态 [HO···CH₃···Br]⁻‡ (3H完全共面!)';
      if (t < 0.8) return 'Br⁻ 离去，3 个 H 像雨伞遇狂风一样翻向另一侧!';
      return '瓦尔登翻转完成 · 3 个 H 翻向另一侧生成 CH₃OH（手性底物将发生构型翻转）';
    },
    build(t) {
      const u = smoothstep(0.05, 0.95, t);
      // Umbrella angle: +19.47° (leaning left) -> 0° EXACTLY at t=0.5 -> -19.47° (leaning right!)
      const theta = lerp(Math.asin(TET_COS), -Math.asin(TET_COS), u);
      const hLen = 1.18;
      const hx = -hLen * Math.sin(theta);
      const hRad = hLen * Math.cos(theta);

      const cPos = v3(0, 0, 0);
      const oX = lerp(-3.15, -1.44, u);
      const brX = lerp(1.74, 3.32, u);

      const oPos = v3(oX, 0, 0);
      const hOhPos = v3(oX - 0.54, 0.78, 0.18);
      const brPos = v3(brX, 0, 0);

      const atoms = [
        { id: 'c', el: 'C', pos: cPos },
        { id: 'o', el: 'O', pos: oPos, badge: t < 0.45 ? '−' : t < 0.6 ? 'δ−' : '' },
        { id: 'hOh', el: 'H', pos: hOhPos },
        { id: 'br', el: 'Br', pos: brPos, badge: t > 0.58 ? '−' : t > 0.4 ? 'δ−' : '' },
      ];

      const bonds = [{ from: 'o', to: 'hOh', type: 'single' }];
      const guides = [];

      const hPositions = [];
      for (let i = 0; i < 3; i++) {
        const phi = 0.25 + (i * TAU) / 3;
        const hp = v3(hx, hRad * Math.cos(phi), hRad * Math.sin(phi));
        hPositions.push(hp);
        atoms.push({ id: `h${i}`, el: 'H', pos: hp });
        bonds.push({ from: 'c', to: `h${i}`, type: 'single' });
      }

      // O···C bond formation & C···Br bond breaking
      if (t >= 0.2 && t < 0.72) {
        bonds.push({ from: 'o', to: 'c', type: 'partial', color: '#E11D48' });
      } else if (t >= 0.72) {
        bonds.push({ from: 'o', to: 'c', type: 'single' });
      }

      if (t < 0.28) {
        bonds.push({ from: 'c', to: 'br', type: 'single' });
      } else if (t < 0.8) {
        bonds.push({ from: 'c', to: 'br', type: 'partial', color: '#F59E0B' });
      }

      // 180° backside attack trajectory guide
      guides.push({
        from: v3(oX, 0, 0),
        to: v3(brX, 0, 0),
        color: '#6366F1',
        opacity: 0.24,
        dashed: true,
      });

      // Highlight the exact vertical YZ trigonal-planar triangle around t = 0.5!
      const tsFocus = Math.exp(-Math.pow((t - 0.5) / 0.14, 2));
      if (tsFocus > 0.08) {
        for (let i = 0; i < 3; i++) {
          guides.push({
            from: hPositions[i],
            to: hPositions[(i + 1) % 3],
            color: '#E11D48',
            opacity: 0.62 * tsFocus,
            dashed: true,
          });
        }
      }

      return { atoms, bonds, lobes: [], toruses: [], guides };
    },
  },

  sn1: {
    name: 'Sₙ1 碳正离子平面化 ((CH₃)₃CBr)',
    defaultYaw: 0.48,
    defaultPitch: 0.26,
    defaultZoom: 0.82,
    caption(t) {
      if (t < 0.24) return '大位阻叔丁基溴 (CH₃)₃CBr · 背面被三个甲基严密堵死';
      if (t < 0.44) return '决速步：C–Br 异裂，Br⁻ 主动离去';
      if (t <= 0.6) return '关键中间体：完全扁平的 sp² 平面碳正离子 C⁺ (两侧均可进攻!)';
      if (t < 0.84) return '亲核试剂 H₂O 从平面空 p 轨道捕获碳正离子';
      return '重新折叠为四面体叔丁醇 (CH₃)₃COH (手性底物发生外消旋化)';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // Br leaves -> flattens to x=0 at t=0.5
      const p2 = smoothstep(0.55, 0.96, t); // H2O attacks from -X -> folds to +X

      const c0 = v3(0, 0, 0);
      // Methyl cone angle sweeps: -19.47° (t=0) -> 0° EXACTLY flat at t=0.5 -> +19.47° (t=1)
      const angle = lerp(-Math.asin(TET_COS), 0, p1) + lerp(0, Math.asin(TET_COS), p2);
      const mDist = 1.48;
      const mx = mDist * Math.sin(angle);
      const mRad = mDist * Math.cos(angle);

      const atoms = [
        { id: 'c0', el: 'C', pos: c0, badge: t > 0.34 && t < 0.76 ? '+' : '' },
      ];
      const bonds = [];
      const lobes = [];
      const guides = [];

      // Three bulky 3D methyl groups around C0
      for (let i = 0; i < 3; i++) {
        const phi = 0.25 + (i * TAU) / 3;
        const mPos = v3(mx, mRad * Math.cos(phi), mRad * Math.sin(phi));
        const mId = addMethylGroup(atoms, bonds, `m${i}`, c0, mPos, [1, 0, 0], phi, 0.88);
        bonds.push({ from: 'c0', to: mId, type: 'single' });
      }

      // Leaving Br- along +X
      const brOpacity = 1 - smoothstep(0.68, 0.92, t);
      if (brOpacity > 0.02) {
        const brX = lerp(1.78, 3.65, p1);
        atoms.push({
          id: 'br',
          el: 'Br',
          pos: v3(brX, 0, 0),
          badge: t > 0.3 ? '−' : '',
          opacity: brOpacity,
        });
        if (t < 0.22) {
          bonds.push({ from: 'c0', to: 'br', type: 'single', opacity: brOpacity });
        } else if (t < 0.46) {
          bonds.push({ from: 'c0', to: 'br', type: 'partial', color: '#F59E0B', opacity: brOpacity });
        }
      }

      // Empty p-orbital lobes sticking out BOTH +X and -X faces of flat sp2 carbocation at t ≈ 0.5
      const flatFocus = Math.exp(-Math.pow((t - 0.5) / 0.16, 2));
      if (flatFocus > 0.06) {
        lobes.push(
          { pos: v3(-0.82, 0, 0), r: 0.56 * flatFocus + 0.14, color: '#F43F5E', opacity: 0.34 * flatFocus },
          { pos: v3(0.82, 0, 0), r: 0.56 * flatFocus + 0.14, color: '#38BDF8', opacity: 0.34 * flatFocus }
        );
      }

      // Incoming H2O / -OH from -X face in phase 2
      const nucAppear = smoothstep(0.45, 0.58, t);
      if (nucAppear > 0.02) {
        const oX = lerp(-3.15, -1.46, p2);
        atoms.push({ id: 'o', el: 'O', pos: v3(oX, 0, 0), opacity: nucAppear });
        atoms.push({ id: 'oh1', el: 'H', pos: v3(oX - 0.56, 0.72, 0.24), opacity: nucAppear });
        bonds.push({ from: 'o', to: 'oh1', type: 'single', opacity: nucAppear });

        // Second proton departs slightly near end (deprotonation to neutral alcohol)
        const h2Fade = 1 - smoothstep(0.82, 0.98, t);
        if (h2Fade > 0.02) {
          const h2Pos = lerp3(v3(oX - 0.56, -0.72, -0.24), v3(oX - 1.45, -1.35, -0.5), smoothstep(0.75, 0.98, t));
          atoms.push({ id: 'oh2', el: 'H', pos: h2Pos, badge: t > 0.8 ? '+' : '', opacity: nucAppear * h2Fade });
          if (t < 0.82) {
            bonds.push({ from: 'o', to: 'oh2', type: 'single', opacity: nucAppear * h2Fade });
          }
        }

        if (t >= 0.62 && t < 0.85) {
          bonds.push({ from: 'o', to: 'c0', type: 'partial', color: '#E11D48', opacity: nucAppear });
        } else if (t >= 0.85) {
          bonds.push({ from: 'o', to: 'c0', type: 'single', opacity: nucAppear });
        }
      }

      return { atoms, bonds, lobes, toruses: [], guides };
    },
  },

  elimination: {
    name: 'E2 反式共平面消除 (溴乙烷 → 乙烯)',
    defaultYaw: 0.3,
    defaultPitch: 0.22,
    defaultZoom: 0.88,
    caption(t) {
      if (t < 0.25) return '严格 180° 反式共平面构象：β-H (左上) 与 Br (右下) 反向对齐';
      if (t < 0.45) return '强碱 OH⁻ 进攻 β-H，同时推动电子流向 C–C 间';
      if (t <= 0.62) return '一步协同过渡态：断 C–H、成 C=C π键、断 C–Br 同步发生!';
      if (t < 0.84) return 'H₂O 与 Br⁻ 离去，四个 H 原子压平至同一平面';
      return '生成平面 sp² 乙烯 CH₂=CH₂ (含上下 π 电子云)';
    },
    build(t) {
      const u = smoothstep(0.05, 0.95, t);
      const flat = smoothstep(0.22, 0.88, t);

      // C_beta (left) and C_alpha (right) contract from 1.52 (single) to 1.32 (double)
      const halfCC = lerp(0.76, 0.66, flat);
      const cb = v3(-halfCC, 0, 0);
      const ca = v3(halfCC, 0, 0);

      // Exact 180° anti-periplanar β-H (up-left) and Br (down-right) in XY plane!
      const hBetaStart = v3(cb[0] - 1.1 * TET_COS, 1.1 * TET_SIN, 0);
      const brStart = v3(ca[0] + 1.66 * TET_COS, -1.66 * TET_SIN, 0);

      // OH- approaches β-H from upper-left; after abstraction H2O drifts upper-left
      const ohPos = lerp3(v3(-2.65, 2.15, 0), v3(-2.15, 1.85, 0), smoothstep(0, 0.5, t));
      const h2oShift = smoothstep(0.55, 1.0, t);
      const oFinal = add3(ohPos, v3(-0.75 * h2oShift, 0.65 * h2oShift, 0));
      const hOhPos = add3(oFinal, v3(-0.78, 0.35, 0.25));
      const hBetaPos = lerp3(hBetaStart, add3(oFinal, v3(0.72, -0.45, 0)), smoothstep(0.25, 0.82, t));
      const brPos = lerp3(brStart, v3(ca[0] + 1.95, -2.38, 0), smoothstep(0.28, 0.96, t));

      // 4 spectator H atoms: staggered out of XY plane (t=0) -> completely flat in XZ plane (y=0) at t=1!
      const hLen = 1.08;
      // On C_beta: at t=0, y = -hLen*sin(109.5°)*0.5 = -0.51, z = ±0.88, x = cb.x - 0.36
      // At t=1 (sp2 ethylene in XZ plane): y = 0, x = cb.x - 0.54, z = ±0.935
      const hb1 = lerp3(v3(cb[0] - 0.37, -0.51, 0.89), v3(cb[0] - 0.54, 0, 0.94), flat);
      const hb2 = lerp3(v3(cb[0] - 0.37, -0.51, -0.89), v3(cb[0] - 0.54, 0, -0.94), flat);
      // On C_alpha: staggered opposite (+y at t=0) -> flat in XZ plane (y=0) at t=1!
      const ha1 = lerp3(v3(ca[0] + 0.37, 0.51, 0.89), v3(ca[0] + 0.54, 0, 0.94), flat);
      const ha2 = lerp3(v3(ca[0] + 0.37, 0.51, -0.89), v3(ca[0] + 0.54, 0, -0.94), flat);

      const h2oOpacity = 1 - smoothstep(0.84, 1.0, t) * 0.45;
      const brOpacity = 1 - smoothstep(0.84, 1.0, t) * 0.45;

      const atoms = [
        { id: 'cb', el: 'C', pos: cb },
        { id: 'ca', el: 'C', pos: ca },
        { id: 'hb1', el: 'H', pos: hb1 },
        { id: 'hb2', el: 'H', pos: hb2 },
        { id: 'ha1', el: 'H', pos: ha1 },
        { id: 'ha2', el: 'H', pos: ha2 },
        { id: 'hBeta', el: 'H', pos: hBetaPos, label: 'Hβ', opacity: h2oOpacity },
        { id: 'o', el: 'O', pos: oFinal, badge: t < 0.52 ? '−' : '', opacity: h2oOpacity },
        { id: 'hOh', el: 'H', pos: hOhPos, opacity: h2oOpacity },
        { id: 'br', el: 'Br', pos: brPos, badge: t > 0.52 ? '−' : '', opacity: brOpacity },
      ];

      const bonds = [
        { from: 'cb', to: 'hb1', type: 'single' },
        { from: 'cb', to: 'hb2', type: 'single' },
        { from: 'ca', to: 'ha1', type: 'single' },
        { from: 'ca', to: 'ha2', type: 'single' },
        { from: 'o', to: 'hOh', type: 'single', opacity: h2oOpacity },
        { from: 'cb', to: 'ca', type: t < 0.58 ? 'single' : 'double' },
      ];

      // Concerted transition state partial bonds
      if (t >= 0.34 && t < 0.58) {
        bonds.push({ from: 'cb', to: 'ca', type: 'partial', color: '#E11D48' });
      }
      if (t < 0.3) {
        bonds.push({ from: 'cb', to: 'hBeta', type: 'single' });
      } else if (t < 0.68) {
        bonds.push({ from: 'cb', to: 'hBeta', type: 'partial', color: '#F59E0B' });
      }
      if (t >= 0.24 && t < 0.68) {
        bonds.push({ from: 'o', to: 'hBeta', type: 'partial', color: '#E11D48', opacity: h2oOpacity });
      } else if (t >= 0.68) {
        bonds.push({ from: 'o', to: 'hBeta', type: 'single', opacity: h2oOpacity });
      }
      if (t < 0.32) {
        bonds.push({ from: 'ca', to: 'br', type: 'single' });
      } else if (t < 0.72) {
        bonds.push({ from: 'ca', to: 'br', type: 'partial', color: '#F59E0B', opacity: brOpacity });
      }

      // 180° anti-periplanar zigzag alignment guide at early stage
      const guides = [];
      const antiAlpha = (1 - smoothstep(0.28, 0.56, t)) * 0.62;
      if (antiAlpha > 0.04) {
        guides.push(
          { from: hBetaStart, to: cb, color: '#10B981', opacity: antiAlpha, dashed: true },
          { from: cb, to: ca, color: '#10B981', opacity: antiAlpha, dashed: true },
          { from: ca, to: brStart, color: '#10B981', opacity: antiAlpha, dashed: true }
        );
      }

      // Glowing π-electron cloud emerging above & below planar ethylene C=C
      const lobes = [];
      const piAlpha = smoothstep(0.55, 0.92, t) * 0.34;
      if (piAlpha > 0.02) {
        lobes.push(
          { pos: v3(0, 0.62, 0), r: 0.62, color: '#8B5CF6', opacity: piAlpha },
          { pos: v3(0, -0.62, 0), r: 0.62, color: '#8B5CF6', opacity: piAlpha }
        );
      }

      return { atoms, bonds, lobes, toruses: [], guides };
    },
  },

  e1: {
    name: 'E1 两步消去 (叔丁基溴 → 平面叔碳正离子 → 异丁烯)',
    defaultYaw: 0.34,
    defaultPitch: 0.28,
    defaultZoom: 0.84,
    caption(t) {
      if (t < 0.25) return '第1步（决速步）：4 碳叔丁基溴 (CH₃)₃CBr 自行拉断 C–Br 键';
      if (t < 0.62) return 'E1 中间体：Br⁻ 已离去，形成平面 sp² 叔碳正离子 (CH₃)₃C⁺（4 碳骨架）!';
      if (t < 0.85) return '第2步（快步）：弱碱 H₂O 拔走 β-H，电子倒向形成 C=C 双键';
      return 'E1 完成：生成平面 4 碳异丁烯 (CH₃)₂C=CH₂ + H₃O⁺ + Br⁻';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // Step 1: C-Br breaks -> planar 3° carbocation at t=0.5
      const p2 = smoothstep(0.56, 0.94, t); // Step 2: H2O abstracts β-H -> planar isobutylene at t=1.0

      const ca = v3(0.32, 0, 0);
      const liftY = lerp(0.52, 0, p1);
      const cbLen = lerp(1.52, 1.33, p2);
      const cb = v3(ca[0] - cbLen, liftY, 0);
      const cMe1 = v3(ca[0] + 0.76, liftY, 1.32);
      const cMe2 = v3(ca[0] + 0.76, liftY, -1.32);

      // Leaving Br- departs downward in Step 1
      const brPos = lerp3(v3(ca[0], -1.76, 0), v3(ca[0] + 0.2, -3.15, 0), p1);
      const brOpacity = 1 - smoothstep(0.7, 1.0, t) * 0.48;

      // β-H (upward from cb) and weak base H2O approaching from upper-left in Step 2
      const hBetaStart = v3(cb[0] - 0.36, cb[1] + 1.02, 0);
      const oStart = v3(-2.6, 2.35, 0);
      const oMid = v3(-1.82, 1.78, 0);
      const oEnd = v3(-2.45, 2.42, 0);
      const oPos = t < 0.72
        ? lerp3(oStart, oMid, smoothstep(0.36, 0.72, t))
        : lerp3(oMid, oEnd, smoothstep(0.72, 1.0, t));
      const hw1Pos = add3(oPos, v3(-0.74, 0.36, 0.34));
      const hw2Pos = add3(oPos, v3(-0.74, 0.36, -0.34));
      const hBetaPos = lerp3(hBetaStart, add3(oPos, v3(0.72, -0.44, 0)), smoothstep(0.58, 0.88, t));
      const h2oOpacity = 1 - smoothstep(0.86, 1.0, t) * 0.35;

      // 2 spectator H's on cb flatten into XZ plane (y=0) as cb=ca double bond forms
      const hb1 = lerp3(v3(cb[0] - 0.38, cb[1] - 0.48, 0.88), v3(cb[0] - 0.54, 0, 0.94), p2);
      const hb2 = lerp3(v3(cb[0] - 0.38, cb[1] - 0.48, -0.88), v3(cb[0] - 0.54, 0, -0.94), p2);

      const atoms = [
        { id: 'ca', el: 'C', pos: ca, badge: t > 0.34 && t < 0.76 ? '+' : '' },
        { id: 'cb', el: 'C', pos: cb },
        { id: 'hb1', el: 'H', pos: hb1 },
        { id: 'hb2', el: 'H', pos: hb2 },
        { id: 'hBeta', el: 'H', pos: hBetaPos, label: 'Hβ', opacity: h2oOpacity },
        { id: 'o', el: 'O', pos: oPos, badge: t > 0.78 ? '+' : '', opacity: h2oOpacity },
        { id: 'hw1', el: 'H', pos: hw1Pos, opacity: h2oOpacity },
        { id: 'hw2', el: 'H', pos: hw2Pos, opacity: h2oOpacity },
        { id: 'br', el: 'Br', pos: brPos, badge: t > 0.32 ? '−' : '', opacity: brOpacity },
      ];

      const bonds = [
        { from: 'cb', to: 'hb1', type: 'single' },
        { from: 'cb', to: 'hb2', type: 'single' },
        { from: 'o', to: 'hw1', type: 'single', opacity: h2oOpacity },
        { from: 'o', to: 'hw2', type: 'single', opacity: h2oOpacity },
        { from: 'cb', to: 'ca', type: t < 0.74 ? 'single' : 'double' },
      ];

      // Add the other 2 methyl carbons on ca (4 carbons total: ca + cb + me1 + me2)
      const me1Id = addMethylGroup(atoms, bonds, 'me1', ca, cMe1, [0, 1, 0], 0.3, 0.84);
      const me2Id = addMethylGroup(atoms, bonds, 'me2', ca, cMe2, [0, 1, 0], 0.9, 0.84);
      bonds.push({ from: 'ca', to: me1Id, type: 'single' });
      bonds.push({ from: 'ca', to: me2Id, type: 'single' });

      // Step 1: C-Br breaking bond
      if (t < 0.16) {
        bonds.push({ from: 'ca', to: 'br', type: 'single' });
      } else if (t < 0.42) {
        bonds.push({ from: 'ca', to: 'br', type: 'partial', color: '#F59E0B', opacity: brOpacity });
      }

      // Step 2: C-Hβ breaking, O-Hβ forming, C=C forming
      if (t >= 0.62 && t < 0.74) {
        bonds.push({ from: 'cb', to: 'ca', type: 'partial', color: '#E11D48' });
      }
      if (t < 0.6) {
        bonds.push({ from: 'cb', to: 'hBeta', type: 'single' });
      } else if (t < 0.8) {
        bonds.push({ from: 'cb', to: 'hBeta', type: 'partial', color: '#F59E0B' });
      }
      if (t >= 0.56 && t < 0.8) {
        bonds.push({ from: 'o', to: 'hBeta', type: 'partial', color: '#E11D48', opacity: h2oOpacity });
      } else if (t >= 0.8) {
        bonds.push({ from: 'o', to: 'hBeta', type: 'single', opacity: h2oOpacity });
      }

      // Empty 2p orbital lobes at carbocation intermediate (t ~ 0.5), then C=C π lobes at product (t ~ 1.0)
      const lobes = [];
      const carbocationAlpha = p1 * (1 - p2) * 0.34;
      if (carbocationAlpha > 0.03) {
        lobes.push(
          { pos: v3(ca[0], 0.66, 0), r: 0.52, color: '#F59E0B', opacity: carbocationAlpha },
          { pos: v3(ca[0], -0.66, 0), r: 0.52, color: '#F59E0B', opacity: carbocationAlpha }
        );
      }
      const piAlpha = smoothstep(0.72, 0.96, t) * 0.34;
      if (piAlpha > 0.02) {
        const midX = (cb[0] + ca[0]) * 0.5;
        lobes.push(
          { pos: v3(midX, 0.6, 0), r: 0.6, color: '#8B5CF6', opacity: piAlpha },
          { pos: v3(midX, -0.6, 0), r: 0.6, color: '#8B5CF6', opacity: piAlpha }
        );
      }

      return { atoms, bonds, lobes, toruses: [], guides: [] };
    },
  },

  carbonyl: {
    name: '羰基亲核加成 · 107° 伯吉-杜尼茨轨迹 → 氰醇产物',
    defaultYaw: 0.42,
    defaultPitch: 0.30,
    defaultZoom: 0.84,
    caption(t) {
      if (t < 0.24) return '平面 sp² 乙醛 · 羰基碳敞开上下两侧';
      if (t < 0.50) return 'CN⁻ 沿与 C=O 键轴成约 107° 的 Bürgi–Dunitz 轨迹进攻!';
      if (t < 0.76) return '四面体 sp³ 烷氧负离子中间体 O⁻：正从 HCN 夺取质子 H⁺';
      if (t < 0.88) return '质子转移：O–H 成键，H–CN 断键并再生 CN⁻';
      return '质子化完成：生成中性 α-羟基腈 CH₃CH(OH)CN（–OH 建成），CN⁻ 再生!';
    },
    build(t) {
      const u1 = smoothstep(0.05, 0.60, t); // Phase 1: CN- attack
      const pyr = smoothstep(0.18, 0.62, t); // Carbonyl carbon pyramidalizes to sp3
      const u2 = smoothstep(0.66, 0.93, t); // Phase 2: Protonation of O- by HCN -> neutral -OH

      const cPos = v3(-0.35, 0, 0);
      const dropY = -0.46 * pyr;
      const coLen = lerp(1.24, 1.42, pyr);
      const oPos = add3(cPos, v3(coLen * Math.cos(0.32 * pyr), dropY * 0.92, 0));
      const cMePos = add3(cPos, v3(-0.72, dropY, 1.24));
      const hAldPos = add3(cPos, v3(-0.56, dropY * 0.9, -0.98));

      // 107° Bürgi-Dunitz trajectory relative to C=O (+X): tilted 17° past +Y toward -X
      const bdDir = v3(-Math.sin(17 * DEG), Math.cos(17 * DEG), 0);
      const cnDist = lerp(2.85, 1.48, u1);
      const cCnPos = add3(cPos, scale3(bdDir, cnDist));
      const nCnPos = add3(cPos, scale3(bdDir, cnDist + 1.18));

      // Phase 2 proton donor HCN -> transfers H to O- to yield neutral cyanohydrin + regenerated CN-
      const hcnVisible = smoothstep(0.46, 0.62, t);
      const hOnO = add3(oPos, v3(0.84, 0.48, 0.06));
      const hOnHcn = add3(oPos, v3(1.52, 0.56, 0.14));
      const hProtPos = lerp3(hOnHcn, hOnO, u2);
      const cCatStart = add3(hOnHcn, v3(1.02, 0.36, 0.08));
      const cCatEnd = add3(hOnHcn, v3(1.68, 0.66, 0.16));
      const cCatPos = lerp3(cCatStart, cCatEnd, smoothstep(0.74, 1.0, t));
      const nCatPos = add3(cCatPos, v3(1.06, 0.38, 0.06));
      const catOpacity = hcnVisible * (1 - smoothstep(0.88, 1.0, t) * 0.25);

      const oBadge = t < 0.24 ? 'δ−' : (t >= 0.48 && t < 0.80 ? '−' : '');

      const atoms = [
        { id: 'c', el: 'C', pos: cPos, badge: t < 0.28 ? 'δ+' : '' },
        { id: 'o', el: 'O', pos: oPos, badge: oBadge },
        { id: 'hAld', el: 'H', pos: hAldPos },
        { id: 'cCn', el: 'C', pos: cCnPos, badge: t < 0.32 ? '−' : '' },
        { id: 'nCn', el: 'N', pos: nCnPos },
      ];

      const bonds = [
        { from: 'c', to: 'o', type: t < 0.42 ? 'double' : 'single' },
        { from: 'c', to: 'hAld', type: 'single' },
        { from: 'cCn', to: 'nCn', type: 'triple' },
      ];

      const meId = addMethylGroup(atoms, bonds, 'me', cPos, cMePos, [0, 1, 0], 0.5, 0.86);
      bonds.push({ from: 'c', to: meId, type: 'single' });

      if (t >= 0.18 && t < 0.50) {
        bonds.push({ from: 'c', to: 'cCn', type: 'partial', color: '#E11D48' });
      } else if (t >= 0.50) {
        bonds.push({ from: 'c', to: 'cCn', type: 'single' });
      }

      // Include proton transfer species & final O-H bond in Phase 2 (so t=1.0 is neutral cyanohydrin CH3CH(OH)CN!)
      if (hcnVisible > 0.02) {
        atoms.push(
          { id: 'hProt', el: 'H', pos: hProtPos, opacity: Math.min(1, hcnVisible * 1.2) },
          { id: 'cCat', el: 'C', pos: cCatPos, badge: t >= 0.80 ? '−' : '', opacity: catOpacity },
          { id: 'nCat', el: 'N', pos: nCatPos, opacity: catOpacity }
        );
        bonds.push({ from: 'cCat', to: 'nCat', type: 'triple', opacity: catOpacity });

        if (t < 0.68) {
          bonds.push({ from: 'hProt', to: 'cCat', type: 'single', opacity: catOpacity });
        } else if (t < 0.84) {
          bonds.push({ from: 'hProt', to: 'cCat', type: 'partial', color: '#F59E0B', opacity: catOpacity });
          bonds.push({ from: 'o', to: 'hProt', type: 'partial', color: '#E11D48', opacity: Math.min(1, hcnVisible * 1.2) });
        } else {
          bonds.push({ from: 'o', to: 'hProt', type: 'single' });
        }
      }

      // 107° Bürgi-Dunitz trajectory guide line (angle relative to C=O bond axis)
      const guides = [];
      const guideOp = (1 - smoothstep(0.42, 0.62, t)) * 0.6;
      if (guideOp > 0.04) {
        guides.push(
          {
            from: cPos,
            to: add3(cPos, scale3(bdDir, 2.7)),
            color: '#E11D48',
            opacity: guideOp,
            dashed: true,
          },
          {
            from: cPos,
            to: add3(cPos, v3(2.1, 0, 0)),
            color: '#0284C7',
            opacity: guideOp * 0.7,
            dashed: true,
          }
        );
      }

      return { atoms, bonds, lobes: [], toruses: [], guides };
    },
  },

  esterification: {
    name: '费歇尔酯化 · 四面体中间体',
    defaultYaw: 0.5,
    defaultPitch: 0.34,
    defaultZoom: 0.86,
    caption(t) {
      if (t < 0.22) return '平面乙酸 CH₃COOH + 乙醇 EtOH 垂直逼近羰基';
      if (t < 0.4) return '乙醇氧原子亲核进攻羰基碳，打开 C=O 双键';
      if (t <= 0.62) return '核心亮点：真正 3D 四面体中间体 (中心碳连 4 个基团!)';
      if (t < 0.82) return 'C=O 双键重构，把质子化的 H₂O 挤出离去';
      return '压回平面 sp² 乙酸乙酯 CH₃COOEt + 水分子 H₂O';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // Ethanol attacks -> tetrahedral at t=0.5
      const p2 = smoothstep(0.54, 0.96, t); // Collapse -> expel H2O -> planar ethyl acetate

      // Tetrahedrality peaks at 1.0 right at t = 0.5!
      const tet = p1 * (1 - p2);

      const cPos = v3(0, 0, 0);
      // Carbonyl O1 swings slightly downward during tetrahedral intermediate, returns flat at t=1
      const o1Pos = v3(lerp(1.24, 1.38, tet), -0.52 * tet, 0.1 * tet);
      // Methyl group swings down at t=0.5, returns to XZ plane at t=1
      const cMePos = v3(-0.74, -0.54 * tet, 1.24);

      // Leaving -OH (O2) becomes H2O and exits down-back (-y, -z) in phase 2
      const o2Base = v3(-0.66, -0.58 * tet, -1.16);
      const o2Pos = lerp3(o2Base, v3(-1.35, -2.05, -2.1), p2);
      const h2aPos = add3(o2Pos, v3(-0.55, -0.45, -0.35));

      // Incoming ethanol O3 + ethyl group attacks from +Y, then swings down into ester plane (-z)
      const o3Start = v3(0.05, 2.55, -0.2);
      const o3Tet = v3(-0.08, 1.38, -0.18);
      const o3Final = v3(-0.68, 0.0, -1.18);
      const o3Pos = t < 0.5 ? lerp3(o3Start, o3Tet, p1) : lerp3(o3Tet, o3Final, p2);

      // Ethyl carbon chain attached to O3
      const etDir = norm3(v3(0.55, lerp(0.55, 0.05, p2), lerp(-0.55, -0.82, p2)));
      const cEt1 = add3(o3Pos, scale3(etDir, 1.32));
      const cEt2 = add3(cEt1, v3(0.65, 0.35, -0.92));

      // Proton H3 transfers smoothly from O3 (ethanol) to O2 (forming leaving H2O)!
      const hTransfer = smoothstep(0.42, 0.68, t);
      const h3OnO3 = add3(o3Pos, v3(-0.68, 0.38, 0.25));
      const h3OnO2 = add3(o2Pos, v3(0.52, -0.48, -0.32));
      const h3Pos = lerp3(h3OnO3, h3OnO2, hTransfer);

      const h2oOpacity = 1 - smoothstep(0.84, 1.0, t) * 0.35;

      const atoms = [
        { id: 'c', el: 'C', pos: cPos },
        { id: 'o1', el: 'O', pos: o1Pos },
        { id: 'o2', el: 'O', pos: o2Pos, opacity: h2oOpacity },
        { id: 'h2a', el: 'H', pos: h2aPos, opacity: h2oOpacity },
        { id: 'o3', el: 'O', pos: o3Pos },
        { id: 'h3', el: 'H', pos: h3Pos, opacity: hTransfer > 0.5 ? h2oOpacity : 1 },
        { id: 'cEt1', el: 'C', pos: cEt1, rScale: 0.9 },
        { id: 'cEt2', el: 'C', pos: cEt2, label: 'CH₃', rScale: 0.95 },
      ];

      const bonds = [
        { from: 'c', to: 'o1', type: tet > 0.35 ? 'single' : 'double' },
        { from: 'o2', to: 'h2a', type: 'single', opacity: h2oOpacity },
        { from: 'o3', to: 'cEt1', type: 'single' },
        { from: 'cEt1', to: 'cEt2', type: 'single' },
      ];

      const meId = addMethylGroup(atoms, bonds, 'me', cPos, cMePos, [0, 1, 0], 0.3, 0.84);
      bonds.push({ from: 'c', to: meId, type: 'single' });

      // C-O3 bond (forms during phase 1)
      if (t >= 0.16 && t < 0.44) {
        bonds.push({ from: 'c', to: 'o3', type: 'partial', color: '#E11D48' });
      } else if (t >= 0.44) {
        bonds.push({ from: 'c', to: 'o3', type: 'single' });
      }

      // C-O2 bond (breaks during phase 2)
      if (t < 0.58) {
        bonds.push({ from: 'c', to: 'o2', type: 'single' });
      } else if (t < 0.82) {
        bonds.push({ from: 'c', to: 'o2', type: 'partial', color: '#F59E0B', opacity: h2oOpacity });
      }

      // Transferring proton bond
      if (hTransfer < 0.4) {
        bonds.push({ from: 'o3', to: 'h3', type: 'single' });
      } else if (hTransfer < 0.65) {
        bonds.push({ from: 'o3', to: 'h3', type: 'partial', color: '#F59E0B' });
        bonds.push({ from: 'o2', to: 'h3', type: 'partial', color: '#E11D48' });
      } else {
        bonds.push({ from: 'o2', to: 'h3', type: 'single', opacity: h2oOpacity });
      }

      // Subtle tetrahedral highlight aura right around t = 0.5
      const lobes = [];
      const tetGlow = Math.exp(-Math.pow((t - 0.5) / 0.14, 2));
      if (tetGlow > 0.08) {
        lobes.push({
          pos: cPos,
          r: 0.95,
          color: '#6366F1',
          opacity: 0.18 * tetGlow,
        });
      }

      return { atoms, bonds, lobes, toruses: [], guides: [] };
    },
  },

  sear: {
    name: '芳香亲电取代 · 苯环芳香性破而复立',
    defaultYaw: 0.48,
    defaultPitch: 0.46,
    defaultZoom: 0.86,
    caption(t) {
      if (t < 0.22) return '平面六边形苯环 · 上下悬浮完整 6π 芳香电子大环';
      if (t < 0.42) return '强亲电物种（简写为 Br⁺）从苯环正上方进攻 C1 碳';
      if (t <= 0.62) return 'σ-络合物：C1 凸成 sp³，其余 5 个 sp² 碳保留 4π 共轭（主要正电在 C2/C4/C6）!';
      if (t < 0.84) return '质子 H⁺ 离去，电子归还苯环重建 6π 共轭体系';
      return '6π 芳香大环满血复活! 生成完全平面的溴苯 C₆H₅Br';
    },
    build(t) {
      const p1 = smoothstep(0.05, 0.48, t); // Br+ attacks C1 top -> sp3 sigma complex at t=0.5
      const p2 = smoothstep(0.55, 0.95, t); // H+ leaves bottom -> Br drops into ring plane -> aromaticity restored!

      const sp3Factor = p1 * (1 - p2); // 0 at t=0, 1.0 at t=0.5, 0 at t=1.0
      const R = 1.42;
      const RH = 2.44;

      const atoms = [];
      const bonds = [];
      const lobes = [];

      // 6 benzene ring carbons in horizontal XZ plane (y=0), C0 (C1 in IUPAC numbering) at (+R, 0, 0)
      for (let i = 0; i < 6; i++) {
        const ang = (i * TAU) / 6;
        const cx = R * Math.cos(ang);
        const cz = R * Math.sin(ang);
        const showPos = sp3Factor > 0.42 && (i === 1 || i === 3 || i === 5);
        atoms.push({
          id: `c${i}`,
          el: 'C',
          pos: v3(cx, 0, cz),
          badge: showPos ? 'δ+' : '',
        });

        // Spectator hydrogens on C2..C6 remain flat in XZ plane
        if (i !== 0) {
          atoms.push({
            id: `h${i}`,
            el: 'H',
            pos: v3(RH * Math.cos(ang), 0, RH * Math.sin(ang)),
          });
          bonds.push({ from: `c${i}`, to: `h${i}`, type: 'single' });
        }
      }

      // Ring C-C bonds: show alternating double bonds when aromatic, and explicit conjugated partial π bonds
      // across the 5 sp2 carbons (c1-c2-c3-c4-c5, 4 π electrons) during the σ-complex stage (L6)
      for (let i = 0; i < 6; i++) {
        const next = (i + 1) % 6;
        const isAromaticDouble = sp3Factor < 0.35 && i % 2 === 1;
        const isSigmaConjugated = sp3Factor >= 0.35 && i >= 1 && i <= 4;
        bonds.push({
          from: `c${i}`,
          to: `c${next}`,
          type: isAromaticDouble ? 'double' : isSigmaConjugated ? 'conjugated' : 'single',
          color: isSigmaConjugated ? '#F43F5E' : undefined,
        });
      }

      // C0's hydrogen H0: flat at t=0 -> pushed sharply DOWNWARD (-54.7° sp3!) at t=0.5 -> departs downward as H+ at t=1!
      const h0Start = v3(RH, 0, 0);
      const h0Sigma = v3(R + 0.68, -0.92, 0);
      const h0Depart = v3(R + 0.82, -2.65, 0);
      const h0Pos = t < 0.5 ? lerp3(h0Start, h0Sigma, p1) : lerp3(h0Sigma, h0Depart, p2);
      const h0Opacity = 1 - smoothstep(0.84, 1.0, t) * 0.45;
      atoms.push({
        id: 'h0',
        el: 'H',
        pos: h0Pos,
        badge: t > 0.64 ? '+' : '',
        opacity: h0Opacity,
      });

      if (t < 0.6) {
        bonds.push({ from: 'c0', to: 'h0', type: 'single' });
      } else if (t < 0.8) {
        bonds.push({ from: 'c0', to: 'h0', type: 'partial', color: '#F59E0B', opacity: h0Opacity });
      }

      // Electrophile Br (pedagogical shorthand Br+): hovers above C0 -> bonds upward-outward (+54.7° sp3) -> swings flat into XZ plane!
      const brStart = v3(R + 0.15, 2.75, 0);
      const brSigma = v3(R + 0.85, 1.24, 0);
      const brFinal = v3(R + 1.62, 0, 0);
      const brPos = t < 0.5 ? lerp3(brStart, brSigma, p1) : lerp3(brSigma, brFinal, p2);
      atoms.push({
        id: 'br',
        el: 'Br',
        pos: brPos,
        badge: t < 0.32 ? '+' : '',
      });

      if (t >= 0.16 && t < 0.42) {
        bonds.push({ from: 'c0', to: 'br', type: 'partial', color: '#E11D48' });
      } else if (t >= 0.42) {
        bonds.push({ from: 'c0', to: 'br', type: 'single' });
      }

      // Floating translucent aromatic π-electron torus rings above & below the benzene hexagon!
      // At t=0 and t=1: full 360° 6π violet-sky ring; at t=0.5: open 5-carbon 4π conjugated arc across C2-C6!
      const gapHalf = sp3Factor * 0.92; // opens wide gap around C0 when C0 is sp3
      const ringColor = sp3Factor > 0.35 ? '#F43F5E' : '#6366F1';
      const ringAlpha = lerp(0.55, 0.38, sp3Factor);
      const toruses = [
        {
          y: 0.56,
          r: 1.18,
          gapCenter: 0,
          gapHalf,
          color: ringColor,
          opacity: ringAlpha,
        },
        {
          y: -0.56,
          r: 1.18,
          gapCenter: 0,
          gapHalf,
          color: ringColor,
          opacity: ringAlpha,
        },
      ];

      return { atoms, bonds, lobes, toruses, guides: [] };
    },
  },
};

const SCENE_ALIASES = {
  blocks: 'blocks',
  ch4: 'blocks',
  methane: 'blocks',
  warmup: 'warmup',
  dipole: 'warmup',
  polarity: 'warmup',
  radical: 'radical',
  frsr: 'radical',
  chlorination: 'radical',
  addition: 'addition',
  alkene: 'addition',
  markovnikov: 'addition',
  sn2: 'sn2',
  sn1: 'sn1',
  elimination: 'elimination',
  e2: 'elimination',
  e1: 'e1',
  carbonyl: 'carbonyl',
  aldehyde: 'carbonyl',
  esterification: 'esterification',
  fischer: 'esterification',
  sear: 'sear',
  eas: 'sear',
  benzene: 'sear',
  aromatic: 'sear',
};

function injectViewer3DStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById('molecule-viewer3d-styles')) return;
  const style = document.createElement('style');
  style.id = 'molecule-viewer3d-styles';
  style.textContent = `
    .mv3d-root {
      position: relative;
      width: 100%;
      height: 100%;
      min-height: 290px;
      overflow: hidden;
      border-radius: inherit;
      user-select: none;
      -webkit-user-select: none;
      font-family: "PingFang SC", "Microsoft YaHei", system-ui, -apple-system, sans-serif;
    }
    .mv3d-canvas {
      display: block;
      width: 100%;
      height: 100%;
      cursor: grab;
      touch-action: none;
    }
    .mv3d-canvas:active {
      cursor: grabbing;
    }
    .mv3d-top-hud {
      position: absolute;
      top: 10px;
      left: 10px;
      right: 10px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;
      pointer-events: none;
    }
    .mv3d-pill {
      padding: 5px 11px;
      border-radius: 999px;
      font-size: 11.5px;
      font-weight: 600;
      line-height: 1.3;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      transition: background 200ms ease, color 200ms ease, opacity 300ms ease;
    }
    .mv3d-caption {
      max-width: 68%;
      background: rgba(255, 255, 255, 0.86);
      color: #1E293B;
      border: 1px solid rgba(148, 163, 184, 0.32);
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.06);
    }
    .mv3d-hint {
      flex-shrink: 0;
      background: rgba(241, 245, 249, 0.84);
      color: #475569;
      border: 1px solid rgba(148, 163, 184, 0.28);
      font-size: 11px;
    }
    .mv3d-hint.mv3d-hint-faded {
      opacity: 0.62;
    }
    .mv3d-controls {
      position: absolute;
      left: 10px;
      right: 10px;
      bottom: 10px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 6px 10px;
      border-radius: 14px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(148, 163, 184, 0.34);
      box-shadow: 0 4px 16px rgba(15, 23, 42, 0.09);
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
    }
    .mv3d-btn {
      appearance: none;
      border: 1px solid rgba(148, 163, 184, 0.35);
      background: #FFFFFF;
      color: #1E293B;
      border-radius: 10px;
      height: 32px;
      min-width: 34px;
      padding: 0 10px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      flex-shrink: 0;
      transition: background 140ms ease, transform 120ms ease, border-color 140ms ease;
    }
    .mv3d-btn:hover {
      background: #F1F5F9;
      border-color: var(--brand-primary, #0F766E);
    }
    .mv3d-btn:active {
      transform: scale(0.95);
    }
    .mv3d-btn.mv3d-btn-primary {
      background: var(--brand-primary, #0F766E);
      color: #FFFFFF;
      border-color: var(--brand-primary, #0F766E);
    }
    .mv3d-btn.mv3d-btn-primary:hover {
      background: var(--brand-primary-hover, #115E59);
    }
    .mv3d-slider-wrap {
      flex: 1;
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .mv3d-slider {
      flex: 1;
      height: 5px;
      accent-color: var(--brand-primary, #0F766E);
      cursor: pointer;
      min-width: 60px;
    }
    .mv3d-pct {
      font-size: 11px;
      font-weight: 700;
      font-variant-numeric: tabular-nums;
      color: #475569;
      min-width: 34px;
      text-align: right;
    }
    [data-theme="dark"] .mv3d-caption,
    .dark .mv3d-caption {
      background: rgba(15, 23, 42, 0.82);
      color: #F1F5F9;
      border-color: rgba(148, 163, 184, 0.25);
    }
    [data-theme="dark"] .mv3d-hint,
    .dark .mv3d-hint {
      background: rgba(30, 41, 59, 0.78);
      color: #CBD5E1;
      border-color: rgba(148, 163, 184, 0.22);
    }
    [data-theme="dark"] .mv3d-controls,
    .dark .mv3d-controls {
      background: rgba(15, 23, 42, 0.84);
      border-color: rgba(148, 163, 184, 0.25);
      box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);
    }
    [data-theme="dark"] .mv3d-btn,
    .dark .mv3d-btn {
      background: rgba(30, 41, 59, 0.92);
      color: #E2E8F0;
      border-color: rgba(148, 163, 184, 0.3);
    }
    [data-theme="dark"] .mv3d-btn:hover,
    .dark .mv3d-btn:hover {
      background: rgba(51, 65, 85, 0.95);
      border-color: var(--brand-primary, #14B8A6);
    }
    [data-theme="dark"] .mv3d-btn.mv3d-btn-primary,
    .dark .mv3d-btn.mv3d-btn-primary {
      background: var(--brand-primary, #14B8A6);
      color: #0F172A;
      border-color: var(--brand-primary, #14B8A6);
    }
    [data-theme="dark"] .mv3d-pct,
    .dark .mv3d-pct {
      color: #CBD5E1;
    }
    @media (max-width: 520px) {
      .mv3d-caption { max-width: 62%; font-size: 10.5px; padding: 4px 9px; }
      .mv3d-hint { font-size: 10px; padding: 4px 8px; }
      .mv3d-btn { padding: 0 8px; font-size: 11px; height: 30px; }
    }
  `;
  document.head.appendChild(style);
}

export class MoleculeViewer3D {
  constructor(containerEl) {
    if (!containerEl) {
      throw new Error('MoleculeViewer3D requires a valid container element.');
    }
    this.container = containerEl;
    this._sceneId = 'sn2';
    this._scene = SCENES.sn2;

    this.t = 0;
    this._targetT = 0;
    this._autoPlaying = false;
    this._autoDir = 1;
    this._autoPauseUntil = 0;
    this._lastTsPauseHit = false;

    this.yaw = this._scene.defaultYaw;
    this.pitch = this._scene.defaultPitch;
    this.zoom = this._scene.defaultZoom || 1;
    this._targetYaw = null;
    this._targetPitch = null;
    this._targetZoom = null;

    this._velYaw = 0;
    this._velPitch = 0;
    this._dragging = false;
    this._activePointerId = null;
    this._lastPointerX = 0;
    this._lastPointerY = 0;
    this._lastInteractAt = 0;
    this._hasInteracted = false;

    this._width = 480;
    this._height = 320;
    this._dpr = 1;
    this._rafId = null;
    this._lastFrameTime = 0;
    this._destroyed = false;

    injectViewer3DStyles();
    this._buildDOM();
    this._bindEvents();
    this.resize();
    this._startLoop();
  }

  _isDark() {
    if (typeof document === 'undefined') return false;
    const root = document.documentElement;
    if (root.dataset.theme === 'dark') return true;
    if (root.dataset.theme === 'light') return false;
    return root.classList.contains('dark');
  }

  _buildDOM() {
    this.container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'mv3d-root';
    this._root = root;

    const canvas = document.createElement('canvas');
    canvas.className = 'mv3d-canvas';
    canvas.setAttribute('aria-label', '3D 分子立体构象交互画布');
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    root.appendChild(canvas);

    // Top HUD: dynamic chemistry phase caption + drag hint
    const topHud = document.createElement('div');
    topHud.className = 'mv3d-top-hud';

    const captionEl = document.createElement('div');
    captionEl.className = 'mv3d-pill mv3d-caption';
    this._captionEl = captionEl;

    const hintEl = document.createElement('div');
    hintEl.className = 'mv3d-pill mv3d-hint';
    hintEl.textContent = '👆 拖拽 360° 旋转';
    this._hintEl = hintEl;

    topHud.appendChild(captionEl);
    topHud.appendChild(hintEl);
    root.appendChild(topHud);

    // Bottom floating controls: Play/Pause, continuous reaction progress slider, Reset angle
    const controls = document.createElement('div');
    controls.className = 'mv3d-controls';
    controls.addEventListener('pointerdown', (e) => e.stopPropagation());

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'mv3d-btn mv3d-btn-primary';
    playBtn.textContent = '▶ 播放';
    playBtn.setAttribute('aria-label', '播放或暂停3D形变动画');
    playBtn.addEventListener('click', () => this.toggleAutoPlay());
    this._playBtn = playBtn;

    const sliderWrap = document.createElement('div');
    sliderWrap.className = 'mv3d-slider-wrap';

    const slider = document.createElement('input');
    slider.type = 'range';
    slider.min = '0';
    slider.max = '100';
    slider.step = '0.5';
    slider.value = '0';
    slider.className = 'mv3d-slider';
    slider.setAttribute('aria-label', '反应进程滑块');
    slider.addEventListener('input', () => {
      this._autoPlaying = false;
      this._syncPlayButton();
      const val = clamp(Number(slider.value) / 100, 0, 1);
      this.t = val;
      this._targetT = val;
      this._syncSliderLabel();
    });
    this._slider = slider;

    const pctEl = document.createElement('span');
    pctEl.className = 'mv3d-pct';
    pctEl.textContent = '0%';
    this._pctEl = pctEl;

    sliderWrap.appendChild(slider);
    sliderWrap.appendChild(pctEl);

    const resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'mv3d-btn';
    resetBtn.textContent = '↺ 复位';
    resetBtn.setAttribute('aria-label', '重置观察视角');
    resetBtn.addEventListener('click', () => this.resetView());

    controls.appendChild(playBtn);
    controls.appendChild(sliderWrap);
    controls.appendChild(resetBtn);
    root.appendChild(controls);

    this.container.appendChild(root);
    this._syncSliderLabel();
  }

  _bindEvents() {
    const onPointerDown = (e) => {
      if (this._activePointerId !== null) return;
      this._activePointerId = e.pointerId;
      this._dragging = true;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;
      this._velYaw = 0;
      this._velPitch = 0;
      this._targetYaw = null;
      this._targetPitch = null;
      this._targetZoom = null;
      this._lastInteractAt = performance.now();
      if (!this._hasInteracted) {
        this._hasInteracted = true;
        this._hintEl.classList.add('mv3d-hint-faded');
      }
      if (this.canvas.setPointerCapture) {
        try {
          this.canvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore if synthetic event
        }
      }
    };

    const onPointerMove = (e) => {
      if (!this._dragging || e.pointerId !== this._activePointerId) return;
      const dx = e.clientX - this._lastPointerX;
      const dy = e.clientY - this._lastPointerY;
      this._lastPointerX = e.clientX;
      this._lastPointerY = e.clientY;

      const sensitivity = 0.0085;
      const dYaw = dx * sensitivity;
      const dPitch = dy * sensitivity;
      this.yaw += dYaw;
      this.pitch = clamp(this.pitch + dPitch, -Math.PI * 0.48, Math.PI * 0.48);

      this._velYaw = dYaw;
      this._velPitch = dPitch;
      this._lastInteractAt = performance.now();
    };

    const onPointerUp = (e) => {
      if (e.pointerId !== this._activePointerId) return;
      this._dragging = false;
      this._activePointerId = null;
      this._lastInteractAt = performance.now();
    };

    const onWheel = (e) => {
      if (!e.ctrlKey && Math.abs(e.deltaY) < 1) return;
      e.preventDefault();
      const factor = e.deltaY > 0 ? 0.94 : 1.06;
      this.zoom = clamp(this.zoom * factor, 0.7, 1.45);
      this._targetZoom = null;
      this._lastInteractAt = performance.now();
    };

    const onDblClick = () => this.resetView();

    this.canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: false });
    this.canvas.addEventListener('dblclick', onDblClick);

    this._cleanupListeners = () => {
      this.canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      this.canvas.removeEventListener('wheel', onWheel);
      this.canvas.removeEventListener('dblclick', onDblClick);
    };

    if (typeof ResizeObserver !== 'undefined') {
      this._resizeObserver = new ResizeObserver(() => this.resize());
      this._resizeObserver.observe(this._root);
    } else {
      this._onWindowResize = () => this.resize();
      window.addEventListener('resize', this._onWindowResize);
    }
  }

  loadScene(sceneId, initialProgress = 0) {
    const key = SCENE_ALIASES[String(sceneId || '').toLowerCase()] || 'blocks';
    this._sceneId = key;
    this._scene = SCENES[key] || SCENES.blocks;

    const p = clamp(Number(initialProgress) || 0, 0, 1);
    this.t = p;
    this._targetT = p;
    this._autoPlaying = false;
    this._autoDir = 1;
    this._lastTsPauseHit = false;

    this.yaw = this._scene.defaultYaw;
    this.pitch = this._scene.defaultPitch;
    this.zoom = this._scene.defaultZoom || 1;
    this._targetYaw = null;
    this._targetPitch = null;
    this._targetZoom = null;
    this._velYaw = 0;
    this._velPitch = 0;

    this._syncPlayButton();
    this._syncSliderLabel();
  }

  setProgress(t) {
    const val = clamp(Number(t) || 0, 0, 1);
    this._autoPlaying = false;
    this._targetT = val;
    this._syncPlayButton();
  }

  toggleAutoPlay() {
    this._autoPlaying = !this._autoPlaying;
    if (this._autoPlaying) {
      if (this.t >= 0.99 && !this._scene.pingPong) {
        this.t = 0;
      }
      this._targetT = this.t;
      this._autoPauseUntil = 0;
      this._lastTsPauseHit = this.t >= 0.5;
    }
    this._syncPlayButton();
    return this._autoPlaying;
  }

  resetView() {
    this._targetYaw = this._scene.defaultYaw;
    this._targetPitch = this._scene.defaultPitch;
    this._targetZoom = this._scene.defaultZoom || 1;
    this._velYaw = 0;
    this._velPitch = 0;
  }

  resize() {
    if (this._destroyed || !this._root || !this.canvas) return;
    const rect = this._root.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || this.container.clientWidth || 480));
    const h = Math.max(240, Math.round(rect.height || this.container.clientHeight || 320));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    this._width = w;
    this._height = h;
    this._dpr = dpr;

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    if (this.ctx) {
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  _syncPlayButton() {
    if (!this._playBtn) return;
    this._playBtn.textContent = this._autoPlaying ? '⏸ 暂停' : '▶ 播放';
  }

  _syncSliderLabel() {
    const pct = Math.round(this.t * 100);
    if (this._slider && Number(this._slider.value) !== pct) {
      this._slider.value = String(pct);
    }
    if (this._pctEl) {
      this._pctEl.textContent = `${pct}%`;
    }
    if (this._captionEl && this._scene) {
      const cap =
        typeof this._scene.caption === 'function'
          ? this._scene.caption(this.t)
          : this._scene.name;
      if (this._captionEl.textContent !== cap) {
        this._captionEl.textContent = cap;
      }
    }
  }

  _startLoop() {
    this._lastFrameTime = performance.now();
    const step = (now) => {
      if (this._destroyed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this._lastFrameTime) / 1000));
      this._lastFrameTime = now;

      this._updateState(now, dt);
      this._renderFrame();
      this._rafId = requestAnimationFrame(step);
    };
    this._rafId = requestAnimationFrame(step);
  }

  _updateState(now, dt) {
    // 1. Reaction progress t update (auto-play or smooth easing to targetT)
    if (this._autoPlaying) {
      if (now >= this._autoPauseUntil) {
        const speed = this._scene.pingPong ? 0.24 : 0.19;
        const prevT = this.t;
        this.t += dt * speed * this._autoDir;

        if (this._scene.pingPong) {
          if (this.t >= 1) {
            this.t = 1;
            this._autoDir = -1;
            this._autoPauseUntil = now + 650;
          } else if (this.t <= 0) {
            this.t = 0;
            this._autoDir = 1;
            this._autoPauseUntil = now + 500;
          }
        } else {
          // Brief dramatic dwell at t = 0.50 so student sees the TS / intermediate clearly
          if (!this._lastTsPauseHit && prevT < 0.5 && this.t >= 0.5) {
            this.t = 0.5;
            this._lastTsPauseHit = true;
            this._autoPauseUntil = now + 800;
          } else if (this.t >= 1) {
            this.t = 1;
            this._autoPauseUntil = now + 950;
            // Next wakeup wraps cleanly to 0
            this._wrapOnResume = true;
          } else if (this._wrapOnResume) {
            this._wrapOnResume = false;
            this.t = 0;
            this._lastTsPauseHit = false;
            this._autoPauseUntil = now + 450;
          }
        }
        this._targetT = this.t;
        this._syncSliderLabel();
      }
    } else if (Math.abs(this._targetT - this.t) > 0.001) {
      const diff = this._targetT - this.t;
      const stepFactor = 1 - Math.exp(-dt * 8.5);
      this.t += diff * stepFactor;
      if (Math.abs(this._targetT - this.t) < 0.002) {
        this.t = this._targetT;
      }
      this._syncSliderLabel();
    }

    // 2. Smooth resetView easing
    if (this._targetYaw !== null) {
      const k = 1 - Math.exp(-dt * 9);
      this.yaw += (this._targetYaw - this.yaw) * k;
      this.pitch += (this._targetPitch - this.pitch) * k;
      this.zoom += (this._targetZoom - this.zoom) * k;
      if (
        Math.abs(this._targetYaw - this.yaw) < 0.003 &&
        Math.abs(this._targetPitch - this.pitch) < 0.003 &&
        Math.abs(this._targetZoom - this.zoom) < 0.003
      ) {
        this.yaw = this._targetYaw;
        this.pitch = this._targetPitch;
        this.zoom = this._targetZoom;
        this._targetYaw = null;
        this._targetPitch = null;
        this._targetZoom = null;
      }
    } else if (!this._dragging) {
      // Inertial momentum decay
      if (Math.abs(this._velYaw) > 0.0002 || Math.abs(this._velPitch) > 0.0002) {
        this.yaw += this._velYaw;
        this.pitch = clamp(this.pitch + this._velPitch, -Math.PI * 0.48, Math.PI * 0.48);
        const damp = Math.exp(-dt * 7.5);
        this._velYaw *= damp;
        this._velPitch *= damp;
      } else if (now - this._lastInteractAt > 2400) {
        // Gentle idle turntable rotation to convey 3D volume
        this.yaw += dt * 0.17;
      }
    }
  }

  _project(pt) {
    const cy = Math.cos(this.yaw);
    const sy = Math.sin(this.yaw);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);

    const x1 = pt[0] * cy + pt[2] * sy;
    const z1 = -pt[0] * sy + pt[2] * cy;
    const y2 = pt[1] * cp - z1 * sp;
    const z2 = pt[1] * sp + z1 * cp;

    const camDist = 8.8;
    const denom = Math.max(1.4, camDist - z2);
    const minDim = Math.min(this._width, this._height);
    const fov = minDim * 1.18 * this.zoom;
    const scale = fov / denom;

    return {
      sx: this._width * 0.5 + x1 * scale,
      sy: this._height * 0.47 - y2 * scale,
      z: z2,
      scale,
      rx: x1,
      ry: y2,
    };
  }

  _renderFrame() {
    const ctx = this.ctx;
    if (!ctx) return;

    const w = this._width;
    const h = this._height;
    const dark = this._isDark();

    // Rich radial studio backdrop adapting smoothly to Light/Dark theme
    const bgGrad = ctx.createRadialGradient(
      w * 0.5,
      h * 0.44,
      12,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.72
    );
    if (dark) {
      bgGrad.addColorStop(0, '#1E293B');
      bgGrad.addColorStop(1, '#0B1120');
    } else {
      bgGrad.addColorStop(0, '#FFFFFF');
      bgGrad.addColorStop(1, '#EFF4FA');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle soft ambient studio floor glow
    const floorGrad = ctx.createRadialGradient(w * 0.5, h * 0.82, 4, w * 0.5, h * 0.82, w * 0.34);
    floorGrad.addColorStop(0, dark ? 'rgba(20, 184, 166, 0.14)' : 'rgba(15, 118, 110, 0.08)');
    floorGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, 0, w, h);

    const geom = this._scene.build(this.t);
    const atomMap = new Map();
    const renderQueue = [];

    // 1. Project atoms & queue spheres
    for (const atom of geom.atoms) {
      const p = this._project(atom.pos);
      const cpk = atom.customCPK || CPK_3D[atom.el] || CPK_3D.C;
      const radius3D = cpk.r * (atom.rScale || 1);
      const entry = { atom, p, cpk, radius3D };
      atomMap.set(atom.id, entry);
      renderQueue.push({
        kind: 'atom',
        z: p.z,
        data: entry,
      });
    }

    // 2. Queue 3D perspective-tapered bonds (split into 2 CPK-colored halves for clean z-sorting!)
    for (const bond of geom.bonds) {
      const a = atomMap.get(bond.from);
      const b = atomMap.get(bond.to);
      if (!a || !b) continue;
      const opacity = (bond.opacity ?? 1) * Math.min(a.atom.opacity ?? 1, b.atom.opacity ?? 1);
      if (opacity <= 0.02) continue;

      const pA = a.atom.pos;
      const pB = b.atom.pos;
      const diff = sub3(pB, pA);
      const dist = len3(diff);
      if (dist < 0.05) continue;
      const dir = scale3(diff, 1 / dist);

      // Trim bond endpoints cleanly inside atom radii
      const start3 = add3(pA, scale3(dir, a.radius3D * 0.62));
      const end3 = sub3(pB, scale3(dir, b.radius3D * 0.62));

      if (bond.type === 'partial') {
        const segCount = 5;
        for (let i = 0; i < segCount; i++) {
          const f0 = (i + 0.15) / segCount;
          const f1 = (i + 0.68) / segCount;
          const s0 = lerp3(start3, end3, f0);
          const s1 = lerp3(start3, end3, f1);
          const ps0 = this._project(s0);
          const ps1 = this._project(s1);
          renderQueue.push({
            kind: 'partialSeg',
            z: (ps0.z + ps1.z) * 0.5,
            data: { ps0, ps1, color: bond.color || '#F59E0B', opacity },
          });
        }
      } else {
        // Compute 3D offset vector for double / triple parallel bonds
        let perp = cross3(dir, [0, 1, 0]);
        if (len3(perp) < 0.15) perp = cross3(dir, [0, 0, 1]);
        perp = norm3(perp);

        const offsets =
          bond.type === 'triple'
            ? [-0.145, 0, 0.145]
            : bond.type === 'double'
            ? [-0.095, 0.095]
            : [0];
        const cylR = bond.type === 'triple' ? 0.052 : bond.type === 'double' ? 0.068 : 0.098;

        for (const off of offsets) {
          const shift = scale3(perp, off);
          const s3 = add3(start3, shift);
          const e3 = add3(end3, shift);
          const mid3 = lerp3(s3, e3, 0.5);

          const ps = this._project(s3);
          const pm = this._project(mid3);
          const pe = this._project(e3);

          renderQueue.push({
            kind: 'cyl',
            z: (ps.z + pm.z) * 0.5 - 0.03,
            data: { p0: ps, p1: pm, r3d: cylR, color: a.cpk.bond, opacity },
          });
          renderQueue.push({
            kind: 'cyl',
            z: (pm.z + pe.z) * 0.5 - 0.03,
            data: { p0: pm, p1: pe, r3d: cylR, color: b.cpk.bond, opacity },
          });
        }

        // Conjugated delocalized partial π rail (e.g., SEAr 5-carbon 4π σ-complex)
        if (bond.type === 'conjugated') {
          const piShift = v3(0, 0.14, 0);
          const segCount = 4;
          for (let i = 0; i < segCount; i++) {
            const f0 = (i + 0.16) / segCount;
            const f1 = (i + 0.68) / segCount;
            const s0 = add3(lerp3(start3, end3, f0), piShift);
            const s1 = add3(lerp3(start3, end3, f1), piShift);
            const ps0 = this._project(s0);
            const ps1 = this._project(s1);
            renderQueue.push({
              kind: 'partialSeg',
              z: (ps0.z + ps1.z) * 0.5,
              data: { ps0, ps1, color: bond.color || '#F43F5E', opacity: opacity * 0.85 },
            });
          }
        }
      }
    }

    // 3. Queue depth-sorted translucent π-electron torus rings (e.g. benzene aromaticity!)
    for (const torus of geom.toruses || []) {
      const segs = 30;
      const gapC = torus.gapCenter ?? 0;
      const gapH = torus.gapHalf ?? 0;
      for (let i = 0; i < segs; i++) {
        const a0 = (i / segs) * TAU;
        const a1 = ((i + 1) / segs) * TAU;
        const midA = (a0 + a1) * 0.5;
        // Shortest angular distance from gap center
        let dAng = ((midA - gapC + Math.PI) % TAU + TAU) % TAU - Math.PI;
        if (Math.abs(dAng) < gapH) continue;

        const w0 = v3(torus.r * Math.cos(a0), torus.y, torus.r * Math.sin(a0));
        const w1 = v3(torus.r * Math.cos(a1), torus.y, torus.r * Math.sin(a1));
        const p0 = this._project(w0);
        const p1 = this._project(w1);
        renderQueue.push({
          kind: 'torusSeg',
          z: (p0.z + p1.z) * 0.5,
          data: { p0, p1, color: torus.color, opacity: torus.opacity },
        });
      }
    }

    // 4. Queue translucent electrostatic dipole lobes & p-orbital / π-cloud spheres
    for (const lobe of geom.lobes || []) {
      const p = this._project(lobe.pos);
      renderQueue.push({
        kind: 'lobe',
        z: p.z,
        data: { p, r3d: lobe.r, color: lobe.color, opacity: lobe.opacity, label: lobe.label },
      });
    }

    // 5. Queue dashed geometry guides (180° axis, 107° Bürgi-Dunitz, tetrahedral wire)
    for (const g of geom.guides || []) {
      const p0 = this._project(g.from);
      const p1 = this._project(g.to);
      renderQueue.push({
        kind: 'guide',
        z: (p0.z + p1.z) * 0.5 - 0.15,
        data: { p0, p1, color: g.color, opacity: g.opacity, dashed: g.dashed },
      });
    }

    // Painter's depth sort: back (lowest z) to front (highest z)
    renderQueue.sort((a, b) => a.z - b.z);

    for (const item of renderQueue) {
      switch (item.kind) {
        case 'guide':
          this._drawGuide(ctx, item.data);
          break;
        case 'cyl':
          this._drawCylinder(ctx, item.data, dark);
          break;
        case 'partialSeg':
          this._drawPartialSeg(ctx, item.data);
          break;
        case 'torusSeg':
          this._drawTorusSeg(ctx, item.data);
          break;
        case 'lobe':
          this._drawLobe(ctx, item.data, dark);
          break;
        case 'atom':
          this._drawAtom(ctx, item.data, dark);
          break;
      }
    }
  }

  _drawGuide(ctx, { p0, p1, color, opacity, dashed }) {
    ctx.save();
    ctx.globalAlpha = clamp(opacity, 0, 1);
    ctx.strokeStyle = color || '#6366F1';
    ctx.lineWidth = 1.6;
    if (dashed) ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
    ctx.restore();
  }

  _drawCylinder(ctx, { p0, p1, r3d, color, opacity }, dark) {
    const dx = p1.sx - p0.sx;
    const dy = p1.sy - p0.sy;
    const len = Math.hypot(dx, dy);
    if (len < 0.8) return;

    const nx = -dy / len;
    const ny = dx / len;
    const r0 = Math.max(1.4, r3d * p0.scale);
    const r1 = Math.max(1.4, r3d * p1.scale);

    ctx.save();
    ctx.globalAlpha = clamp(opacity, 0, 1);

    // Tapered quad for true perspective cylinder silhouette
    const midX = (p0.sx + p1.sx) * 0.5;
    const midY = (p0.sy + p1.sy) * 0.5;
    const avgR = (r0 + r1) * 0.5;
    const grad = ctx.createLinearGradient(
      midX - nx * avgR,
      midY - ny * avgR,
      midX + nx * avgR,
      midY + ny * avgR
    );
    grad.addColorStop(0, dark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.42)');
    grad.addColorStop(0.32, color);
    grad.addColorStop(1, dark ? '#0F172A' : '#1E293B');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(p0.sx - nx * r0, p0.sy - ny * r0);
    ctx.lineTo(p1.sx - nx * r1, p1.sy - ny * r1);
    ctx.lineTo(p1.sx + nx * r1, p1.sy + ny * r1);
    ctx.lineTo(p0.sx + nx * r0, p0.sy + ny * r0);
    ctx.closePath();
    ctx.fill();

    // Rounded end caps so joints never show hairline cracks
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(p0.sx, p0.sy, r0 * 0.96, 0, TAU);
    ctx.arc(p1.sx, p1.sy, r1 * 0.96, 0, TAU);
    ctx.fill();

    ctx.restore();
  }

  _drawPartialSeg(ctx, { ps0, ps1, color, opacity }) {
    const r = Math.max(2.2, 0.082 * ((ps0.scale + ps1.scale) * 0.5));
    ctx.save();
    ctx.globalAlpha = clamp(opacity * 0.92, 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = r * 2;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(ps0.sx, ps0.sy);
    ctx.lineTo(ps1.sx, ps1.sy);
    ctx.stroke();
    ctx.restore();
  }

  _drawTorusSeg(ctx, { p0, p1, color, opacity }) {
    const width = Math.max(4, 0.2 * ((p0.scale + p1.scale) * 0.5));
    ctx.save();
    ctx.globalAlpha = clamp(opacity, 0, 1);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.shadowColor = color;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();

    // Bright specular ribbon core
    ctx.globalAlpha = clamp(opacity * 0.55, 0, 1);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = width * 0.28;
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.moveTo(p0.sx, p0.sy);
    ctx.lineTo(p1.sx, p1.sy);
    ctx.stroke();
    ctx.restore();
  }

  _drawLobe(ctx, { p, r3d, color, opacity, label }, dark) {
    const r = Math.max(4, r3d * p.scale);
    ctx.save();
    ctx.globalAlpha = clamp(opacity, 0, 1);
    const grad = ctx.createRadialGradient(
      p.sx - r * 0.25,
      p.sy - r * 0.25,
      r * 0.08,
      p.sx,
      p.sy,
      r
    );
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.32, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();

    if (label) {
      ctx.globalAlpha = 0.92;
      ctx.fillStyle = dark ? '#F8FAFC' : '#1E293B';
      ctx.font = `700 ${Math.round(clamp(r * 0.34, 11, 15))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, p.sx, p.sy - r * 0.62);
    }
    ctx.restore();
  }

  _drawAtom(ctx, { atom, p, cpk, radius3D }, dark) {
    const opacity = atom.opacity ?? 1;
    if (opacity <= 0.02) return;

    const r = Math.max(5.5, radius3D * p.scale);
    // Subtle atmospheric depth cue so closer atoms feel razor-crisp
    const depthFade = clamp(0.78 + (p.z + 3.2) * 0.055, 0.72, 1);

    ctx.save();
    ctx.globalAlpha = clamp(opacity * depthFade, 0, 1);

    // Subtle soft drop shadow beneath sphere
    ctx.shadowColor = dark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(15, 23, 42, 0.18)';
    ctx.shadowBlur = Math.max(4, r * 0.35);
    ctx.shadowOffsetY = r * 0.12;

    // Shaded 3D radial sphere gradient with directional top-left specular key light
    const grad = ctx.createRadialGradient(
      p.sx - r * 0.34,
      p.sy - r * 0.36,
      r * 0.08,
      p.sx,
      p.sy,
      r
    );
    grad.addColorStop(0, cpk.hi);
    grad.addColorStop(0.54, cpk.mid);
    grad.addColorStop(1, cpk.lo);

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, r, 0, TAU);
    ctx.fill();

    // Clear shadow before rim & text
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Crisp rim outline on bright H atoms
    if (atom.el === 'H' && !atom.customCPK) {
      ctx.strokeStyle = dark ? 'rgba(148, 163, 184, 0.55)' : 'rgba(100, 116, 139, 0.48)';
      ctx.lineWidth = 1.15;
      ctx.stroke();
    }

    // Tiny glossy specular highlight dot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
    ctx.beginPath();
    ctx.ellipse(
      p.sx - r * 0.3,
      p.sy - r * 0.34,
      r * 0.24,
      r * 0.14,
      -0.6,
      0,
      TAU
    );
    ctx.fill();

    // Crisp element symbol inside sphere
    const label = atom.label || atom.el;
    if (r >= 9.5) {
      const fontSize = Math.round(
        clamp(r * (label.length >= 3 ? 0.56 : label.length === 2 ? 0.72 : 0.88), 9, 18)
      );
      ctx.fillStyle = cpk.text;
      ctx.font = `700 ${fontSize}px ui-sans-serif, system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, p.sx, p.sy + 0.5);
    }

    // Formal charge / radical badge floating at top-right
    if (atom.badge) {
      const bx = p.sx + r * 0.74;
      const by = p.sy - r * 0.74;
      const isRad = atom.badge === '•';
      const isPos = atom.badge.includes('+');
      const isNeg = atom.badge.includes('−') || atom.badge.includes('-');
      const badgeColor = isRad ? '#EA580C' : isPos ? '#DC2626' : isNeg ? '#2563EB' : '#475569';
      const br = Math.max(6.5, atom.badge.length > 1 ? r * 0.42 : r * 0.35);

      ctx.fillStyle = badgeColor;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      if (!isRad) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `800 ${Math.round(clamp(br * 1.15, 8.5, 13))}px system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(atom.badge, bx, by + 0.5);
      }
    }

    ctx.restore();
  }

  destroy() {
    this._destroyed = true;
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._cleanupListeners) {
      this._cleanupListeners();
      this._cleanupListeners = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._onWindowResize) {
      window.removeEventListener('resize', this._onWindowResize);
      this._onWindowResize = null;
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}

export function getSceneDefinition(sceneId) {
  const key = SCENE_ALIASES[String(sceneId || '').toLowerCase()] || 'blocks';
  return SCENES[key] || SCENES.blocks;
}
