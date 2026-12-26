/**
 * Pure-JS, zero-dependency ISO/IEC 18004 QR Code Generator.
 * Supports Byte mode (UTF-8), Versions 1–10, Error Correction Level M,
 * GF(256) Reed-Solomon coding, BCH(15,5) format info, BCH(18,6) version info,
 * and full 8-mask penalty minimization.
 */

// Error Correction Level M indicator bits (ISO/IEC 18004 Table 12): M = 00
const EC_LEVEL_M_BITS = 0b00;
const FORMAT_MASK = 0x5412;
const FORMAT_POLY = 0x537;
const VERSION_POLY = 0x1f25;

// ISO/IEC 18004 Table 9 (Error Correction Level M) & Annex E (Alignment Patterns)
const VERSION_SPECS = [
  null,
  { version: 1,  totalCW: 26,  ecPerBlock: 10, g1Blocks: 1, g1Data: 16, g2Blocks: 0, g2Data: 0,  align: [] },
  { version: 2,  totalCW: 44,  ecPerBlock: 16, g1Blocks: 1, g1Data: 28, g2Blocks: 0, g2Data: 0,  align: [6, 18] },
  { version: 3,  totalCW: 70,  ecPerBlock: 26, g1Blocks: 1, g1Data: 44, g2Blocks: 0, g2Data: 0,  align: [6, 22] },
  { version: 4,  totalCW: 100, ecPerBlock: 18, g1Blocks: 2, g1Data: 32, g2Blocks: 0, g2Data: 0,  align: [6, 26] },
  { version: 5,  totalCW: 134, ecPerBlock: 24, g1Blocks: 2, g1Data: 43, g2Blocks: 0, g2Data: 0,  align: [6, 30] },
  { version: 6,  totalCW: 172, ecPerBlock: 16, g1Blocks: 4, g1Data: 27, g2Blocks: 0, g2Data: 0,  align: [6, 34] },
  { version: 7,  totalCW: 196, ecPerBlock: 18, g1Blocks: 4, g1Data: 31, g2Blocks: 0, g2Data: 0,  align: [6, 22, 38] },
  { version: 8,  totalCW: 242, ecPerBlock: 22, g1Blocks: 2, g1Data: 38, g2Blocks: 2, g2Data: 39, align: [6, 24, 42] },
  { version: 9,  totalCW: 292, ecPerBlock: 22, g1Blocks: 3, g1Data: 36, g2Blocks: 2, g2Data: 37, align: [6, 26, 46] },
  { version: 10, totalCW: 346, ecPerBlock: 26, g1Blocks: 4, g1Data: 43, g2Blocks: 1, g2Data: 44, align: [6, 28, 50] },
];

// GF(256) tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

const RS_GEN_CACHE = new Map();

function getRSGeneratorPoly(degree) {
  if (RS_GEN_CACHE.has(degree)) {
    return RS_GEN_CACHE.get(degree);
  }
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  RS_GEN_CACHE.set(degree, poly);
  return poly;
}

function computeRSRemainder(data, ecCount) {
  const gen = getRSGeneratorPoly(ecCount);
  const work = new Uint8Array(data.length + ecCount);
  work.set(data, 0);
  for (let i = 0; i < data.length; i++) {
    const coef = work[i];
    if (coef !== 0) {
      for (let j = 1; j < gen.length; j++) {
        work[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return work.slice(data.length);
}

function encodeUTF8(text) {
  const str = String(text ?? '');
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  const out = [];
  for (let i = 0; i < str.length; i++) {
    let cp = str.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      const next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        cp = 0x10000 + ((cp - 0xd800) << 10) + (next - 0xdc00);
        i++;
      }
    }
    if (cp < 0x80) {
      out.push(cp);
    } else if (cp < 0x800) {
      out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      out.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return new Uint8Array(out);
}

function selectVersion(byteLength) {
  for (let v = 1; v <= 10; v++) {
    const spec = VERSION_SPECS[v];
    const totalDataCW = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
    const countBits = v <= 9 ? 8 : 16;
    const neededBits = 4 + countBits + byteLength * 8;
    if (neededBits <= totalDataCW * 8) {
      return spec;
    }
  }
  throw new RangeError(
    `QR payload too long (${byteLength} UTF-8 bytes; max supported for Version 10-M is 213 bytes)`
  );
}

function buildCodewords(bytes, spec) {
  const totalDataCW = spec.g1Blocks * spec.g1Data + spec.g2Blocks * spec.g2Data;
  const maxDataBits = totalDataCW * 8;
  const bits = [];

  const pushBits = (val, length) => {
    for (let i = length - 1; i >= 0; i--) {
      bits.push((val >>> i) & 1);
    }
  };

  // Mode indicator: Byte mode (0100)
  pushBits(0b0100, 4);
  // Character count indicator: 8 bits for V1-V9, 16 bits for V10
  pushBits(bytes.length, spec.version <= 9 ? 8 : 16);
  // Payload bytes
  for (let i = 0; i < bytes.length; i++) {
    pushBits(bytes[i], 8);
  }
  // Terminator (up to 4 zero bits)
  const terminatorLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) {
    bits.push(0);
  }
  // Pad to byte boundary
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  // Pack bits into data codewords
  const dataCW = new Uint8Array(totalDataCW);
  let cwIndex = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | bits[i + b];
    }
    dataCW[cwIndex++] = byte;
  }

  // Pad remaining capacity with alternating 0xEC and 0x11
  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (cwIndex < totalDataCW) {
    dataCW[cwIndex++] = padBytes[padIdx];
    padIdx ^= 1;
  }

  // Partition into RS blocks & compute EC codewords
  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let b = 0; b < spec.g1Blocks; b++) {
    const block = dataCW.slice(offset, offset + spec.g1Data);
    offset += spec.g1Data;
    dataBlocks.push(block);
    ecBlocks.push(computeRSRemainder(block, spec.ecPerBlock));
  }
  for (let b = 0; b < spec.g2Blocks; b++) {
    const block = dataCW.slice(offset, offset + spec.g2Data);
    offset += spec.g2Data;
    dataBlocks.push(block);
    ecBlocks.push(computeRSRemainder(block, spec.ecPerBlock));
  }

  // Interleave data codewords, then EC codewords
  const interleaved = new Uint8Array(spec.totalCW);
  let outIdx = 0;
  const maxDataBlockLen = Math.max(spec.g1Data, spec.g2Data);
  for (let i = 0; i < maxDataBlockLen; i++) {
    for (let b = 0; b < dataBlocks.length; b++) {
      if (i < dataBlocks[b].length) {
        interleaved[outIdx++] = dataBlocks[b][i];
      }
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (let b = 0; b < ecBlocks.length; b++) {
      interleaved[outIdx++] = ecBlocks[b][i];
    }
  }

  return interleaved;
}

function bchRemainder(value, poly, dataBitLen, totalBitLen) {
  const shift = totalBitLen - dataBitLen;
  let rem = value << shift;
  for (let i = totalBitLen - 1; i >= shift; i--) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - shift);
    }
  }
  return rem;
}

function computeFormatBits(maskPattern) {
  const data5 = (EC_LEVEL_M_BITS << 3) | (maskPattern & 0b111);
  const rem = bchRemainder(data5, FORMAT_POLY, 5, 15);
  return ((data5 << 10) | rem) ^ FORMAT_MASK;
}

function computeVersionBits(version) {
  const rem = bchRemainder(version, VERSION_POLY, 6, 18);
  return (version << 12) | rem;
}

function createEmptyGrid(size) {
  return Array.from({ length: size }, () => new Array(size).fill(false));
}

function placeFinderPattern(modules, isFunction, topRow, leftCol) {
  const size = modules.length;
  for (let dr = -1; dr <= 7; dr++) {
    const r = topRow + dr;
    if (r < 0 || r >= size) continue;
    for (let dc = -1; dc <= 7; dc++) {
      const c = leftCol + dc;
      if (c < 0 || c >= size) continue;
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      let dark = false;
      if (inOuter) {
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        dark = dist === 3 || dist <= 1;
      }
      modules[r][c] = dark;
      isFunction[r][c] = true;
    }
  }
}

function placeAlignmentPattern(modules, isFunction, centerRow, centerCol) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dist = Math.max(Math.abs(dr), Math.abs(dc));
      modules[centerRow + dr][centerCol + dc] = dist !== 1;
      isFunction[centerRow + dr][centerCol + dc] = true;
    }
  }
}

function placeFunctionPatterns(spec) {
  const size = 21 + 4 * (spec.version - 1);
  const modules = createEmptyGrid(size);
  const isFunction = createEmptyGrid(size);

  // 1. Finder patterns + 1-module separators at 3 corners
  placeFinderPattern(modules, isFunction, 0, 0);
  placeFinderPattern(modules, isFunction, 0, size - 7);
  placeFinderPattern(modules, isFunction, size - 7, 0);

  // 2. Timing patterns (row 6 and col 6)
  for (let i = 8; i < size - 8; i++) {
    const dark = i % 2 === 0;
    modules[6][i] = dark;
    isFunction[6][i] = true;
    modules[i][6] = dark;
    isFunction[i][6] = true;
  }

  // 3. Alignment patterns (Versions 2..10)
  const centers = spec.align;
  if (centers.length > 0) {
    const last = centers[centers.length - 1];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const r = centers[i];
        const c = centers[j];
        // Skip the 3 corners occupied by finder patterns
        if ((r === 6 && c === 6) || (r === 6 && c === last) || (r === last && c === 6)) {
          continue;
        }
        placeAlignmentPattern(modules, isFunction, r, c);
      }
    }
  }

  // 4. Reserve format information modules + place fixed dark module
  for (let i = 0; i <= 8; i++) {
    isFunction[8][i] = true;
    isFunction[i][8] = true;
  }
  for (let i = 0; i < 8; i++) {
    isFunction[8][size - 1 - i] = true;
    isFunction[size - 1 - i][8] = true;
  }
  // Fixed dark module at (4*version + 9, 8) === (size - 8, 8)
  modules[size - 8][8] = true;
  isFunction[size - 8][8] = true;

  // 5. Version information blocks (Versions 7..10)
  if (spec.version >= 7) {
    const vBits = computeVersionBits(spec.version);
    for (let i = 0; i < 18; i++) {
      const bit = Boolean((vBits >>> i) & 1);
      const a = Math.floor(i / 3);
      const b = size - 11 + (i % 3);
      // Top-right 6x3 block
      modules[a][b] = bit;
      isFunction[a][b] = true;
      // Bottom-left 3x6 block
      modules[b][a] = bit;
      isFunction[b][a] = true;
    }
  }

  return { modules, isFunction };
}

function writeFormatInfo(modules, maskPattern) {
  const size = modules.length;
  const bits = computeFormatBits(maskPattern);

  // Copy 1: around top-left finder
  // Horizontal (row 8): col 0..5 -> bits 14..9, col 7 -> bit 8, col 8 -> bit 7
  const topLeftCoords = [
    [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
    [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
  ];
  for (let i = 0; i < 15; i++) {
    const bit = Boolean((bits >>> (14 - i)) & 1);
    const [r, c] = topLeftCoords[i];
    modules[r][c] = bit;
  }

  // Copy 2: bottom-left vertical (bits 14..8) & top-right horizontal (bits 7..0)
  for (let i = 0; i < 7; i++) {
    const bit = Boolean((bits >>> (14 - i)) & 1);
    modules[size - 1 - i][8] = bit;
  }
  for (let i = 0; i < 8; i++) {
    const bit = Boolean((bits >>> (7 - i)) & 1);
    modules[8][size - 8 + i] = bit;
  }
}

function placeDataBits(modules, isFunction, codewords) {
  const size = modules.length;
  const totalBits = codewords.length * 8;
  let bitIdx = 0;
  let upward = true;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5; // Skip vertical timing pattern column
    }
    for (let step = 0; step < size; step++) {
      const r = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx++) {
        const c = right - dx;
        if (isFunction[r][c]) continue;
        let dark = false;
        if (bitIdx < totalBits) {
          const byte = codewords[bitIdx >>> 3];
          dark = Boolean((byte >>> (7 - (bitIdx & 7))) & 1);
          bitIdx++;
        }
        modules[r][c] = dark;
      }
    }
    upward = !upward;
  }
}

const MASK_FUNCTIONS = [
  (r, c) => (r + c) % 2 === 0,
  (r)    => r % 2 === 0,
  (_, c) => c % 3 === 0,
  (r, c) => (r + c) % 3 === 0,
  (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
  (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
  (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
  (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
];

function applyMask(baseModules, isFunction, maskIdx) {
  const size = baseModules.length;
  const maskFn = MASK_FUNCTIONS[maskIdx];
  const out = createEmptyGrid(size);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const bit = baseModules[r][c];
      out[r][c] = isFunction[r][c] ? bit : (maskFn(r, c) ? !bit : bit);
    }
  }
  writeFormatInfo(out, maskIdx);
  return out;
}

function evaluatePenalty(matrix) {
  const size = matrix.length;
  let penalty = 0;

  // Rule 1: 5+ consecutive same-color modules in rows and columns
  for (let r = 0; r < size; r++) {
    let runColor = matrix[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }
  for (let c = 0; c < size; c++) {
    let runColor = matrix[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r++) {
      if (matrix[r][c] === runColor) {
        runLen++;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks of identical color
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = matrix[r][c];
      if (v === matrix[r][c + 1] && v === matrix[r + 1][c] && v === matrix[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Rule 3: Finder-like 1:1:3:1:1 patterns preceded or followed by 4 light modules
  const matchesFinderLike = (line, start) => {
    const p1 =
      line[start] && !line[start + 1] && line[start + 2] && line[start + 3] &&
      line[start + 4] && !line[start + 5] && line[start + 6] && !line[start + 7] &&
      !line[start + 8] && !line[start + 9] && !line[start + 10];
    const p2 =
      !line[start] && !line[start + 1] && !line[start + 2] && !line[start + 3] &&
      line[start + 4] && !line[start + 5] && line[start + 6] && line[start + 7] &&
      line[start + 8] && !line[start + 9] && line[start + 10];
    return p1 || p2;
  };

  for (let r = 0; r < size; r++) {
    const row = matrix[r];
    for (let c = 0; c <= size - 11; c++) {
      if (matchesFinderLike(row, c)) penalty += 40;
    }
  }
  const colBuf = new Array(size);
  for (let c = 0; c < size; c++) {
    for (let r = 0; r < size; r++) colBuf[r] = matrix[r][c];
    for (let r = 0; r <= size - 11; r++) {
      if (matchesFinderLike(colBuf, r)) penalty += 40;
    }
  }

  // Rule 4: Proportion of dark modules relative to 50%
  let darkCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (matrix[r][c]) darkCount++;
    }
  }
  const total = size * size;
  const percent = (darkCount * 100) / total;
  const k = Math.floor(Math.abs(percent - 50) / 5);
  penalty += k * 10;

  return penalty;
}

/**
 * Generates an ISO/IEC 18004 compliant QR Code boolean matrix (EC Level M, UTF-8 Byte mode).
 * @param {string} text - Payload string to encode.
 * @returns {boolean[][]} 2D matrix[y][x] where true = dark module.
 */
export function generateQRMatrix(text) {
  const bytes = encodeUTF8(text);
  const spec = selectVersion(bytes.length);
  const codewords = buildCodewords(bytes, spec);
  const { modules, isFunction } = placeFunctionPatterns(spec);
  placeDataBits(modules, isFunction, codewords);

  let bestMatrix = null;
  let bestPenalty = Infinity;
  for (let maskIdx = 0; maskIdx < 8; maskIdx++) {
    const candidate = applyMask(modules, isFunction, maskIdx);
    const score = evaluatePenalty(candidate);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMatrix = candidate;
    }
  }

  return bestMatrix;
}

/**
 * Renders a crisp, pixel-aligned QR Code directly onto an HTMLCanvasElement.
 * @param {HTMLCanvasElement} canvas - Target canvas element.
 * @param {string} text - Payload string to encode.
 * @param {object} [options]
 * @param {number} [options.size=256] - Square canvas pixel width & height.
 * @param {number} [options.margin=4] - Quiet zone width in modules (ISO recommends >= 4).
 * @param {string} [options.dark='#0F172A'] - Dark module fill color.
 * @param {string} [options.light='#FFFFFF'] - Background / quiet-zone fill color.
 * @returns {{ matrix: boolean[][], version: number, size: number }}
 */
export function drawQRToCanvas(
  canvas,
  text,
  { size = 256, margin = 4, dark = '#0F172A', light = '#FFFFFF' } = {}
) {
  const matrix = generateQRMatrix(text);
  const n = matrix.length;
  const version = (n - 21) / 4 + 1;

  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { matrix, version, size };
  }

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, size, size);

  const totalModules = n + margin * 2;
  const cellPx = Math.floor(size / totalModules);

  ctx.fillStyle = dark;
  if (cellPx >= 1) {
    // Crisp uniform integer-pixel modules centered within the canvas
    const qrPx = cellPx * n;
    const offset = Math.floor((size - qrPx) / 2);
    for (let y = 0; y < n; y++) {
      const row = matrix[y];
      const py = offset + y * cellPx;
      for (let x = 0; x < n; x++) {
        if (row[x]) {
          ctx.fillRect(offset + x * cellPx, py, cellPx, cellPx);
        }
      }
    }
  } else {
    // Graceful fallback for ultra-small target canvases
    const scale = size / totalModules;
    const offset = margin * scale;
    for (let y = 0; y < n; y++) {
      const row = matrix[y];
      const y0 = Math.floor(offset + y * scale);
      const y1 = Math.ceil(offset + (y + 1) * scale);
      for (let x = 0; x < n; x++) {
        if (row[x]) {
          const x0 = Math.floor(offset + x * scale);
          const x1 = Math.ceil(offset + (x + 1) * scale);
          ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        }
      }
    }
  }

  return { matrix, version, size };
}
