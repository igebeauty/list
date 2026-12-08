/**
 * Listed — Pure-JS QR Code & 1D Barcode Generator
 * Zero external dependencies. Works offline and in any modern browser.
 * Supports: QR Code (ISO/IEC 18004, Versions 1–14, Byte mode, ECC-M),
 *           EAN-13, EAN-8, UPC-A, Code 128 (B/C auto-optimized), Code 39.
 */
(function (global) {
  'use strict';

  /* =========================================================================
     1. FORMAT DETECTION & VALIDATION
     ========================================================================= */
  function computeEANCheckDigit(digits) {
    let sum = 0;
    const len = digits.length;
    for (let i = 0; i < len; i++) {
      const d = digits.charCodeAt(len - 1 - i) - 48;
      sum += d * (i % 2 === 0 ? 3 : 1);
    }
    return (10 - (sum % 10)) % 10;
  }

  function isValidEAN13(str) {
    if (!/^\d{13}$/.test(str)) return false;
    return computeEANCheckDigit(str.slice(0, 12)) === Number(str[12]);
  }

  function isValidEAN8(str) {
    if (!/^\d{8}$/.test(str)) return false;
    return computeEANCheckDigit(str.slice(0, 7)) === Number(str[7]);
  }

  function isValidUPCA(str) {
    if (!/^\d{12}$/.test(str)) return false;
    return computeEANCheckDigit(str.slice(0, 11)) === Number(str[11]);
  }

  const CODE39_CHARS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ-. $/+%';

  function isValidCode39(str) {
    if (!str || str.length > 40) return false;
    for (let i = 0; i < str.length; i++) {
      if (CODE39_CHARS.indexOf(str[i]) === -1) return false;
    }
    return true;
  }

  function isPrintableAscii(str) {
    for (let i = 0; i < str.length; i++) {
      const c = str.charCodeAt(i);
      if (c < 32 || c > 126) return false;
    }
    return str.length > 0;
  }

  function normalizeFormatName(fmt) {
    const f = String(fmt || '').trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (f === 'qr' || f === 'qrcode' || f === 'aztec' || f === 'datamatrix') return 'qr';
    if (f === 'barcode') return 'barcode';
    if (f === 'ean13') return 'ean13';
    if (f === 'ean8') return 'ean8';
    if (f === 'upca') return 'upca';
    if (f === 'code39') return 'code39';
    if (f === 'itf' || f === 'i2of5' || f === 'interleaved2of5') return 'itf';
    if (f === 'code128' || f === 'codabar' || f === 'upce' || f === 'code93') return 'code128';
    return 'auto';
  }

  function formatLabel(format) {
    switch (format) {
      case 'qr': return 'QR Code';
      case 'ean13': return 'Barcode · EAN-13';
      case 'ean8': return 'Barcode · EAN-8';
      case 'upca': return 'Barcode · UPC-A';
      case 'code39': return 'Barcode · Code 39';
      case 'itf': return 'Barcode · ITF';
      case 'code128': return 'Barcode · Code 128';
      default: return 'Barcode';
    }
  }

  function detectBarcodeFormat(val) {
    if (!val) return 'code128';
    if (isValidEAN13(val)) return 'ean13';
    if (isValidEAN8(val)) return 'ean8';
    if (isValidUPCA(val)) return 'upca';
    if (isPrintableAscii(val) && val.length <= 64) return 'code128';
    return 'qr';
  }

  /**
   * Resolves the code format to render, defaulting to QR Code unless an explicit
   * barcode format (or 'barcode' auto-selection) is requested.
   */
  function detectFormat(value, explicitFormat) {
    const val = String(value || '').trim();
    const requested = normalizeFormatName(explicitFormat);

    if (requested === 'qr' || requested === 'auto') {
      return { format: 'qr', kind: 'qr', label: formatLabel('qr') };
    }
    if (requested === 'barcode') {
      const fmt = detectBarcodeFormat(val);
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (!val) {
      return { format: requested, kind: 'barcode', label: formatLabel(requested) };
    }
    if (requested === 'ean13') {
      const fmt = isValidEAN13(val) ? 'ean13' : (isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr');
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (requested === 'ean8') {
      const fmt = isValidEAN8(val) ? 'ean8' : (isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr');
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (requested === 'upca') {
      const fmt = isValidUPCA(val) ? 'upca' : (isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr');
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (requested === 'code39') {
      const upper = val.toUpperCase();
      const fmt = isValidCode39(upper) ? 'code39' : (isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr');
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (requested === 'itf') {
      const fmt = /^\d{4,40}$/.test(val) && val.length % 2 === 0 ? 'itf' : (isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr');
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }
    if (requested === 'code128') {
      const fmt = isPrintableAscii(val) && val.length <= 64 ? 'code128' : 'qr';
      return { format: fmt, kind: fmt === 'qr' ? 'qr' : 'barcode', label: formatLabel(fmt) };
    }

    return { format: 'qr', kind: 'qr', label: formatLabel('qr') };
  }

  /* =========================================================================
     2. 1D BARCODE ENCODERS
     ========================================================================= */
  const EAN_L = [
    '0001101', '0011001', '0010011', '0111101', '0100011',
    '0110001', '0101111', '0111011', '0110111', '0001011'
  ];
  const EAN_G = [
    '0100111', '0110011', '0011011', '0100001', '0011101',
    '0111001', '0000101', '0010001', '0001001', '0010111'
  ];
  const EAN_R = [
    '1110010', '1100110', '1101100', '1000010', '1011100',
    '1001110', '1010000', '1000100', '1001000', '1110100'
  ];
  const EAN13_PARITY = [
    'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
    'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'
  ];

  function encodeEAN13(digits) {
    const first = Number(digits[0]);
    const parity = EAN13_PARITY[first];
    const bits = ['101']; // left guard
    const guardIndices = [0, 1, 2];

    for (let i = 1; i <= 6; i++) {
      const d = Number(digits[i]);
      bits.push(parity[i - 1] === 'L' ? EAN_L[d] : EAN_G[d]);
    }
    const centerStart = bits.join('').length;
    bits.push('01010');
    for (let i = 0; i < 5; i++) guardIndices.push(centerStart + i);

    for (let i = 7; i <= 12; i++) {
      const d = Number(digits[i]);
      bits.push(EAN_R[d]);
    }
    const rightStart = bits.join('').length;
    bits.push('101');
    for (let i = 0; i < 3; i++) guardIndices.push(rightStart + i);

    return {
      bits: bits.join(''),
      guardSet: new Set(guardIndices),
      text: digits
    };
  }

  function encodeEAN8(digits) {
    const bits = ['101'];
    const guardIndices = [0, 1, 2];
    for (let i = 0; i < 4; i++) {
      bits.push(EAN_L[Number(digits[i])]);
    }
    const centerStart = bits.join('').length;
    bits.push('01010');
    for (let i = 0; i < 5; i++) guardIndices.push(centerStart + i);

    for (let i = 4; i < 8; i++) {
      bits.push(EAN_R[Number(digits[i])]);
    }
    const rightStart = bits.join('').length;
    bits.push('101');
    for (let i = 0; i < 3; i++) guardIndices.push(rightStart + i);

    return {
      bits: bits.join(''),
      guardSet: new Set(guardIndices),
      text: digits
    };
  }

  function encodeUPCA(digits) {
    const bits = ['101'];
    const guardIndices = [0, 1, 2];
    for (let i = 0; i < 6; i++) {
      const code = EAN_L[Number(digits[i])];
      if (i === 0) {
        const s = bits.join('').length;
        for (let k = 0; k < 7; k++) guardIndices.push(s + k);
      }
      bits.push(code);
    }
    const centerStart = bits.join('').length;
    bits.push('01010');
    for (let i = 0; i < 5; i++) guardIndices.push(centerStart + i);

    for (let i = 6; i < 12; i++) {
      const code = EAN_R[Number(digits[i])];
      if (i === 11) {
        const s = bits.join('').length;
        for (let k = 0; k < 7; k++) guardIndices.push(s + k);
      }
      bits.push(code);
    }
    const rightStart = bits.join('').length;
    bits.push('101');
    for (let i = 0; i < 3; i++) guardIndices.push(rightStart + i);

    return {
      bits: bits.join(''),
      guardSet: new Set(guardIndices),
      text: digits
    };
  }

  // Code 128 patterns (widths of alternating bar/space pairs, values 0..106)
  const CODE128_PATTERNS = [
    '212222', '222122', '222221', '121223', '121322', '131222', '122213', '122312', '132212', '221213',
    '221312', '231212', '112232', '122132', '122231', '113222', '123122', '123221', '223211', '221132',
    '221231', '213212', '223112', '312131', '311222', '321122', '321221', '312212', '322112', '322211',
    '212123', '212321', '232121', '111323', '131123', '131321', '112313', '132113', '132311', '211313',
    '231113', '231311', '112133', '112331', '132131', '113123', '113321', '133121', '313121', '211331',
    '231131', '213113', '213311', '213131', '311123', '311321', '331121', '312113', '312311', '332111',
    '314111', '221411', '431111', '111224', '111422', '121124', '121421', '141122', '141221', '112214',
    '112412', '122114', '122411', '142112', '142211', '241211', '221114', '413111', '241112', '134111',
    '111242', '121142', '121241', '114212', '124112', '124211', '411212', '421112', '421211', '212141',
    '214121', '412121', '111143', '111341', '131141', '114113', '114311', '411113', '411311', '113141',
    '114131', '311141', '411131', '211412', '211214', '211232', '2331112'
  ];

  function widthsToBits(widthStr) {
    let out = '';
    for (let i = 0; i < widthStr.length; i++) {
      const count = Number(widthStr[i]);
      const bit = i % 2 === 0 ? '1' : '0';
      out += bit.repeat(count);
    }
    return out;
  }

  function encodeCode128(text) {
    const codes = [];
    const len = text.length;
    let i = 0;

    const countDigitsFrom = (idx) => {
      let c = 0;
      while (idx + c < len) {
        const ch = text.charCodeAt(idx + c);
        if (ch < 48 || ch > 57) break;
        c++;
      }
      return c;
    };

    let mode = 'B';
    if (countDigitsFrom(0) >= 4 || (len === 2 && countDigitsFrom(0) === 2)) {
      mode = 'C';
      codes.push(105); // Start C
    } else {
      mode = 'B';
      codes.push(104); // Start B
    }

    while (i < len) {
      if (mode === 'C') {
        const digits = countDigitsFrom(i);
        if (digits >= 2) {
          codes.push(Number(text.slice(i, i + 2)));
          i += 2;
          continue;
        }
        codes.push(100); // Switch to Code B
        mode = 'B';
      } else {
        const digits = countDigitsFrom(i);
        if (digits >= 4 && (digits % 2 === 0 || i + digits === len)) {
          if (digits % 2 === 1) {
            codes.push(text.charCodeAt(i) - 32);
            i += 1;
          }
          codes.push(99); // Switch to Code C
          mode = 'C';
          continue;
        }
        const ch = text.charCodeAt(i);
        const val = ch >= 32 && ch <= 126 ? ch - 32 : 0;
        codes.push(val);
        i += 1;
      }
    }

    let checksum = codes[0];
    for (let k = 1; k < codes.length; k++) {
      checksum += codes[k] * k;
    }
    codes.push(checksum % 103);
    codes.push(106); // Stop

    const bits = codes.map((c) => widthsToBits(CODE128_PATTERNS[c])).join('');
    return { bits, guardSet: null, text };
  }

  const CODE39_MAP = {
    '0': '111221211', '1': '211211112', '2': '112211112', '3': '212211111',
    '4': '111221112', '5': '211221111', '6': '112221111', '7': '111211212',
    '8': '211211211', '9': '112211211', 'A': '211112112', 'B': '112112112',
    'C': '212112111', 'D': '111122112', 'E': '211122111', 'F': '112122111',
    'G': '111112212', 'H': '211112211', 'I': '112112211', 'J': '111122211',
    'K': '211111122', 'L': '112111122', 'M': '212111121', 'N': '111121122',
    'O': '211121121', 'P': '112121121', 'Q': '111111222', 'R': '211111221',
    'S': '112111221', 'T': '111121221', 'U': '221111112', 'V': '122111112',
    'W': '222111111', 'X': '121121112', 'Y': '221121111', 'Z': '122121111',
    '-': '121111212', '.': '221111211', ' ': '122111211', '$': '121212111',
    '/': '121211121', '+': '121112121', '%': '111212121', '*': '121121211'
  };

  function encodeCode39(text) {
    const upper = '*' + text.toUpperCase() + '*';
    let bits = '';
    for (let i = 0; i < upper.length; i++) {
      const pat = CODE39_MAP[upper[i]] || CODE39_MAP[' '];
      for (let j = 0; j < pat.length; j++) {
        const w = pat[j] === '2' ? 3 : 1;
        bits += (j % 2 === 0 ? '1' : '0').repeat(w);
      }
      if (i < upper.length - 1) bits += '0'; // inter-character gap
    }
    return { bits, guardSet: null, text: text.toUpperCase() };
  }

  const ITF_PATTERNS = [
    '00110', '10001', '01001', '11000', '00101',
    '10100', '01100', '00011', '10010', '01010'
  ];

  function encodeITF(text) {
    const digits = text.length % 2 === 1 ? '0' + text : text;
    let bits = '1010'; // Start
    for (let i = 0; i < digits.length; i += 2) {
      const p1 = ITF_PATTERNS[Number(digits[i])];
      const p2 = ITF_PATTERNS[Number(digits[i + 1])];
      for (let k = 0; k < 5; k++) {
        bits += '1'.repeat(p1[k] === '1' ? 3 : 1);
        bits += '0'.repeat(p2[k] === '1' ? 3 : 1);
      }
    }
    bits += '11101'; // Stop
    return { bits, guardSet: null, text: digits };
  }

  /* =========================================================================
     3. PURE-JS QR CODE ENCODER (ISO/IEC 18004, ECC Level M, Byte Mode)
     ========================================================================= */
  // GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGF() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
      GF_EXP[i] = GF_EXP[i - 255];
    }
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(data.length + ecCount);
    res.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = res[i];
      if (coef !== 0) {
        for (let j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, remainderBits, alignCoords]
  const QR_SPEC_M = [
    null,
    [26, 10, 1, 16, 0, 0, 0, []],                  // V1  (21x21)  16 bytes
    [44, 16, 1, 28, 0, 0, 7, [6, 18]],             // V2  (25x25)  28 bytes
    [70, 26, 1, 44, 0, 0, 7, [6, 22]],             // V3  (29x29)  44 bytes
    [100, 18, 2, 32, 0, 0, 7, [6, 26]],            // V4  (33x33)  64 bytes
    [134, 24, 2, 43, 0, 0, 7, [6, 30]],            // V5  (37x37)  86 bytes
    [172, 16, 4, 27, 0, 0, 7, [6, 34]],            // V6  (41x41)  108 bytes
    [196, 18, 4, 31, 0, 0, 0, [6, 22, 38]],        // V7  (45x45)  124 bytes
    [242, 22, 2, 38, 2, 39, 0, [6, 24, 42]],       // V8  (49x49)  154 bytes
    [292, 22, 3, 36, 2, 37, 0, [6, 26, 46]],       // V9  (53x53)  182 bytes
    [346, 26, 4, 43, 1, 44, 0, [6, 28, 50]],       // V10 (57x57)  216 bytes
    [404, 30, 1, 50, 4, 51, 0, [6, 30, 54]],       // V11 (61x61)  254 bytes
    [466, 22, 6, 36, 2, 37, 0, [6, 32, 58]],       // V12 (65x65)  290 bytes
    [532, 22, 8, 37, 1, 38, 0, [6, 34, 62]],       // V13 (69x69)  334 bytes
    [581, 24, 4, 40, 5, 41, 3, [6, 26, 46, 66]]    // V14 (73x73)  365 bytes
  ];

  function encodeQRMatrix(text) {
    const utf8 = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(text)
      : Uint8Array.from(unescape(encodeURIComponent(text)), (c) => c.charCodeAt(0));

    let version = 0;
    for (let v = 1; v < QR_SPEC_M.length; v++) {
      const spec = QR_SPEC_M[v];
      const totalData = spec[2] * spec[3] + spec[4] * spec[5];
      const countBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + countBits + utf8.length * 8;
      if (neededBits <= totalData * 8) {
        version = v;
        break;
      }
    }
    if (!version) {
      throw new Error('Payload too long for QR Code');
    }

    const spec = QR_SPEC_M[version];
    const ecPerBlock = spec[1];
    const g1Blocks = spec[2];
    const g1Data = spec[3];
    const g2Blocks = spec[4];
    const g2Data = spec[5];
    const remainderBits = spec[6];
    const alignCoords = spec[7];
    const totalDataCodewords = g1Blocks * g1Data + g2Blocks * g2Data;

    // 1. Build bit stream (Mode 0100 + length + UTF-8 bytes + terminator + pad)
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1);
    };

    pushBits(0b0100, 4); // Byte mode
    pushBits(utf8.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < utf8.length; i++) pushBits(utf8[i], 8);

    const maxDataBits = totalDataCodewords * 8;
    const termLen = Math.min(4, maxDataBits - bits.length);
    for (let i = 0; i < termLen; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (bits.length < maxDataBits) {
      pushBits(padBytes[padIdx % 2], 8);
      padIdx++;
    }

    const dataBytes = new Uint8Array(totalDataCodewords);
    for (let i = 0; i < totalDataCodewords; i++) {
      let b = 0;
      for (let j = 0; j < 8; j++) b = (b << 1) | bits[i * 8 + j];
      dataBytes[i] = b;
    }

    // 2. Split into blocks & compute Reed-Solomon EC
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;
    for (let b = 0; b < g1Blocks; b++) {
      const slice = dataBytes.slice(offset, offset + g1Data);
      offset += g1Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecPerBlock));
    }
    for (let b = 0; b < g2Blocks; b++) {
      const slice = dataBytes.slice(offset, offset + g2Data);
      offset += g2Data;
      dataBlocks.push(slice);
      ecBlocks.push(rsComputeRemainder(slice, ecPerBlock));
    }

    // 3. Interleave data and EC codewords
    const finalBits = [];
    const maxBlockLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxBlockLen; i++) {
      for (let b = 0; b < dataBlocks.length; b++) {
        if (i < dataBlocks[b].length) {
          const byte = dataBlocks[b][i];
          for (let k = 7; k >= 0; k--) finalBits.push((byte >> k) & 1);
        }
      }
    }
    for (let i = 0; i < ecPerBlock; i++) {
      for (let b = 0; b < ecBlocks.length; b++) {
        const byte = ecBlocks[b][i];
        for (let k = 7; k >= 0; k--) finalBits.push((byte >> k) & 1);
      }
    }
    for (let i = 0; i < remainderBits; i++) finalBits.push(0);

    // 4. Construct module matrix
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Int8Array(size)); // 0/1
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size)); // 1 if reserved

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        modules[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (top, left) => {
      for (let r = -1; r <= 7; r++) {
        for (let c = -1; c <= 7; c++) {
          const rr = top + r;
          const cc = left + c;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          const on =
            (r >= 0 && r <= 6 && (c === 0 || c === 6)) ||
            (c >= 0 && c <= 6 && (r === 0 || r === 6)) ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4);
          setFunc(rr, cc, on ? 1 : 0);
        }
      }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0 ? 1 : 0);
      setFunc(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Alignment patterns
    for (let i = 0; i < alignCoords.length; i++) {
      for (let j = 0; j < alignCoords.length; j++) {
        const rCenter = alignCoords[i];
        const cCenter = alignCoords[j];
        if (isFunc[rCenter][cCenter]) continue;
        for (let r = -2; r <= 2; r++) {
          for (let c = -2; c <= 2; c++) {
            const dist = Math.max(Math.abs(r), Math.abs(c));
            setFunc(rCenter + r, cCenter + c, dist !== 1 ? 1 : 0);
          }
        }
      }
    }

    // Dark module
    setFunc(size - 8, 8, 1);

    // Reserve format info cells
    for (let i = 0; i < 9; i++) {
      if (i !== 6) {
        isFunc[8][i] = 1;
        isFunc[i][8] = 1;
      }
    }
    for (let i = 0; i < 8; i++) {
      isFunc[8][size - 1 - i] = 1;
      if (i < 7) isFunc[size - 1 - i][8] = 1;
    }

    // Version info (>= 7)
    if (version >= 7) {
      let rem = version;
      for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >> 11) * 0x1f25);
      }
      const verBits = (version << 12) | rem;
      for (let i = 0; i < 18; i++) {
        const bit = (verBits >> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunc(a, b, bit);
        setFunc(b, a, bit);
      }
    }

    // Place data bits in zigzag
    let bitIdx = 0;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++) {
        const r = upward ? size - 1 - vert : vert;
        for (let lr = 0; lr < 2; lr++) {
          const c = right - lr;
          if (!isFunc[r][c]) {
            modules[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
          }
        }
      }
      upward = !upward;
    }

    // 5. Evaluate 8 masks and pick best
    const maskCondition = (maskId, r, c) => {
      switch (maskId) {
        case 0: return (r + c) % 2 === 0;
        case 1: return r % 2 === 0;
        case 2: return c % 3 === 0;
        case 3: return (r + c) % 3 === 0;
        case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
        case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
        case 6: return ((r * c) % 2 + (r * c) % 3) % 2 === 0;
        case 7: return ((r + c) % 2 + (r * c) % 3) % 2 === 0;
        default: return false;
      }
    };

    const writeFormatBits = (grid, maskId) => {
      // ECC Level M = 00
      const data = (0b00 << 3) | maskId;
      let rem = data;
      for (let i = 0; i < 10; i++) {
        rem = (rem << 1) ^ ((rem >> 9) * 0x537);
      }
      const fmt = ((data << 10) | rem) ^ 0x5412;

      for (let i = 0; i <= 5; i++) grid[8][i] = (fmt >> i) & 1;
      grid[8][7] = (fmt >> 6) & 1;
      grid[8][8] = (fmt >> 7) & 1;
      grid[7][8] = (fmt >> 8) & 1;
      for (let i = 9; i < 15; i++) grid[14 - i][8] = (fmt >> i) & 1;

      for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (fmt >> i) & 1;
      for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = (fmt >> i) & 1;
    };

    const scoreGrid = (grid) => {
      let penalty = 0;
      // N1: 5+ consecutive same color in row/col
      for (let r = 0; r < size; r++) {
        let runColor = grid[r][0];
        let runLen = 1;
        for (let c = 1; c < size; c++) {
          if (grid[r][c] === runColor) {
            runLen++;
          } else {
            if (runLen >= 5) penalty += 3 + (runLen - 5);
            runColor = grid[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) penalty += 3 + (runLen - 5);
      }
      for (let c = 0; c < size; c++) {
        let runColor = grid[0][c];
        let runLen = 1;
        for (let r = 1; r < size; r++) {
          if (grid[r][c] === runColor) {
            runLen++;
          } else {
            if (runLen >= 5) penalty += 3 + (runLen - 5);
            runColor = grid[r][c];
            runLen = 1;
          }
        }
        if (runLen >= 5) penalty += 3 + (runLen - 5);
      }
      // N2: 2x2 blocks
      for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
          const v = grid[r][c];
          if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
            penalty += 3;
          }
        }
      }
      // N3: Finder-like pattern 10111010000 or 00001011101
      const matchPat = (arr) => {
        let count = 0;
        for (let i = 0; i <= arr.length - 11; i++) {
          const a =
            arr[i] === 1 && arr[i + 1] === 0 && arr[i + 2] === 1 && arr[i + 3] === 1 &&
            arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 &&
            arr[i + 7] === 0 && arr[i + 8] === 0 && arr[i + 9] === 0 && arr[i + 10] === 0;
          const b =
            arr[i] === 0 && arr[i + 1] === 0 && arr[i + 2] === 0 && arr[i + 3] === 0 &&
            arr[i + 4] === 1 && arr[i + 5] === 0 && arr[i + 6] === 1 &&
            arr[i + 7] === 1 && arr[i + 8] === 1 && arr[i + 9] === 0 && arr[i + 10] === 1;
          if (a || b) count++;
        }
        return count * 40;
      };
      for (let r = 0; r < size; r++) penalty += matchPat(grid[r]);
      const colBuf = new Int8Array(size);
      for (let c = 0; c < size; c++) {
        for (let r = 0; r < size; r++) colBuf[r] = grid[r][c];
        penalty += matchPat(colBuf);
      }
      // N4: Dark module proportion
      let dark = 0;
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) dark += grid[r][c];
      }
      const pct = (dark * 100) / (size * size);
      const prev5 = Math.floor(pct / 5) * 5;
      const next5 = Math.ceil(pct / 5) * 5;
      penalty += Math.min(Math.abs(prev5 - 50) / 5, Math.abs(next5 - 50) / 5) * 10;
      return penalty;
    };

    let bestGrid = null;
    let bestScore = Infinity;

    for (let m = 0; m < 8; m++) {
      const candidate = modules.map((row, r) => {
        const copy = new Int8Array(size);
        for (let c = 0; c < size; c++) {
          copy[c] = !isFunc[r][c] && maskCondition(m, r, c) ? (row[c] ^ 1) : row[c];
        }
        return copy;
      });
      writeFormatBits(candidate, m);
      const s = scoreGrid(candidate);
      if (s < bestScore) {
        bestScore = s;
        bestGrid = candidate;
      }
    }

    return bestGrid;
  }

  /* =========================================================================
     4. SVG RENDERING
     ========================================================================= */
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function createQRSvgElement(text) {
    const matrix = encodeQRMatrix(text);
    const n = matrix.length;
    const quiet = 4;
    const total = n + quiet * 2;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${total} ${total}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `QR Code: ${text}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.width = '188px';
    svg.style.height = '188px';
    svg.style.display = 'block';
    svg.style.background = '#FFFFFF';
    svg.style.borderRadius = '8px';

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', String(total));
    bg.setAttribute('height', String(total));
    bg.setAttribute('fill', '#FFFFFF');
    svg.appendChild(bg);

    let d = '';
    for (let r = 0; r < n; r++) {
      let c = 0;
      while (c < n) {
        if (matrix[r][c]) {
          let run = 1;
          while (c + run < n && matrix[r][c + run]) run++;
          d += `M${c + quiet},${r + quiet}h${run}v1h-${run}z`;
          c += run;
        } else {
          c++;
        }
      }
    }

    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('fill', '#111111');
    svg.appendChild(path);
    return svg;
  }

  function createBarcodeSvgElement(value, format) {
    let encoded;
    if (format === 'ean13') encoded = encodeEAN13(value);
    else if (format === 'ean8') encoded = encodeEAN8(value);
    else if (format === 'upca') encoded = encodeUPCA(value);
    else if (format === 'code39') encoded = encodeCode39(value);
    else if (format === 'itf') encoded = encodeITF(value);
    else encoded = encodeCode128(value);

    const bits = encoded.bits;
    const quiet = 10;
    const totalW = bits.length + quiet * 2;
    const barHeight = 64;
    const guardExtra = encoded.guardSet ? 8 : 0;
    const totalH = barHeight + guardExtra + 10;

    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', `0 0 ${totalW} ${totalH}`);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', `${formatLabel(format)}: ${value}`);
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.style.width = '100%';
    svg.style.maxWidth = '300px';
    svg.style.height = 'auto';
    svg.style.minHeight = '92px';
    svg.style.display = 'block';
    svg.style.background = '#FFFFFF';
    svg.style.borderRadius = '8px';

    const bg = document.createElementNS(SVG_NS, 'rect');
    bg.setAttribute('width', String(totalW));
    bg.setAttribute('height', String(totalH));
    bg.setAttribute('fill', '#FFFFFF');
    svg.appendChild(bg);

    let normalD = '';
    let guardD = '';
    const topPad = 5;

    let i = 0;
    while (i < bits.length) {
      if (bits[i] === '1') {
        const isGuard = encoded.guardSet && encoded.guardSet.has(i);
        let run = 1;
        while (i + run < bits.length && bits[i + run] === '1' && Boolean(encoded.guardSet && encoded.guardSet.has(i + run)) === isGuard) {
          run++;
        }
        const h = isGuard ? barHeight + guardExtra : barHeight;
        const cmd = `M${i + quiet},${topPad}h${run}v${h}h-${run}z`;
        if (isGuard) guardD += cmd;
        else normalD += cmd;
        i += run;
      } else {
        i++;
      }
    }

    if (normalD) {
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', normalD);
      p.setAttribute('fill', '#111111');
      svg.appendChild(p);
    }
    if (guardD) {
      const gp = document.createElementNS(SVG_NS, 'path');
      gp.setAttribute('d', guardD);
      gp.setAttribute('fill', '#111111');
      svg.appendChild(gp);
    }

    return svg;
  }

  /**
   * Renders either a QR code or a 1D barcode into the target DOM container.
   * Returns { format, kind, label }.
   */
  function render(container, value, explicitFormat) {
    if (!container) return null;
    const val = String(value || '').trim();
    container.innerHTML = '';
    if (!val) return null;

    const info = detectFormat(val, explicitFormat);
    let svgEl;
    try {
      if (info.format === 'qr') {
        svgEl = createQRSvgElement(val);
      } else {
        svgEl = createBarcodeSvgElement(val, info.format);
      }
    } catch (_) {
      // Ultimate fallback to Code 128 or QR
      try {
        svgEl = info.format === 'qr'
          ? createBarcodeSvgElement(val.slice(0, 64), 'code128')
          : createQRSvgElement(val);
      } catch (__) {
        return info;
      }
    }

    const frame = document.createElement('div');
    frame.className = 'code-render-frame ' + (info.kind === 'qr' ? 'is-qr' : 'is-barcode');
    frame.appendChild(svgEl);
    container.appendChild(frame);
    return info;
  }

  global.ListedGenerator = {
    detectFormat,
    formatLabel,
    isValidEAN13,
    isValidEAN8,
    isValidUPCA,
    encodeQRMatrix,
    encodeEAN13,
    encodeEAN8,
    encodeUPCA,
    encodeCode128,
    encodeCode39,
    encodeITF,
    render
  };
})(typeof window !== 'undefined' ? window : globalThis);
