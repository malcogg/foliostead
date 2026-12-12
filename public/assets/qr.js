/* Byte-mode QR, error correction L, versions 1–5. No network. */
(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  root.folioQr = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var SPEC = {
    1: { data: 19, ecc: 7, align: [] },
    2: { data: 34, ecc: 10, align: [6, 18] },
    3: { data: 55, ecc: 15, align: [6, 22] },
    4: { data: 80, ecc: 20, align: [6, 26] },
    5: { data: 108, ecc: 26, align: [6, 30] },
  };
  var EXP = new Uint8Array(512);
  var LOG = new Uint8Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function mul(a, b) {
    if (!a || !b) return 0;
    return EXP[LOG[a] + LOG[b]];
  }
  function rs(data, nsym) {
    var gen = [1];
    for (var i = 0; i < nsym; i++) {
      var next = new Array(gen.length + 1).fill(0);
      for (var j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= mul(gen[j], EXP[i]);
      }
      gen = next;
    }
    var out = data.concat(new Array(nsym).fill(0));
    for (var k = 0; k < data.length; k++) {
      var coef = out[k];
      if (!coef) continue;
      for (var n = 0; n < gen.length; n++) out[k + n] ^= mul(gen[n], coef);
    }
    return out.slice(data.length);
  }
  function bytes(text) {
    if (typeof TextEncoder !== "undefined") return Array.from(new TextEncoder().encode(text));
    var a = [];
    for (var i = 0; i < text.length; i++) a.push(text.charCodeAt(i) & 255);
    return a;
  }
  function capacity(version) {
    return Math.floor((SPEC[version].data * 8 - 4 - 8) / 8);
  }
  function pickVersion(len) {
    for (var v = 1; v <= 5; v++) if (len <= capacity(v)) return v;
    return 0;
  }
  function buildCodewords(text, version) {
    var spec = SPEC[version];
    var raw = bytes(text);
    var bits = [];
    function put(val, n) {
      for (var i = n - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    }
    put(0b0100, 4);
    put(raw.length, 8);
    raw.forEach(function (b) { put(b, 8); });
    var cap = spec.data * 8;
    var term = Math.min(4, cap - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var data = [];
    for (var i = 0; i < bits.length; i += 8) {
      var v = 0;
      for (var j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      data.push(v);
    }
    var pad = 0;
    var pads = [0xec, 0x11];
    while (data.length < spec.data) data.push(pads[pad++ % 2]);
    return data.concat(rs(data, spec.ecc));
  }
  function blank(n) {
    var m = [];
    var r = [];
    for (var y = 0; y < n; y++) {
      m.push(new Array(n).fill(false));
      r.push(new Array(n).fill(false));
    }
    return { m: m, r: r };
  }
  function finder(g, x0, y0) {
    for (var y = -1; y <= 7; y++) {
      for (var x = -1; x <= 7; x++) {
        var yy = y0 + y;
        var xx = x0 + x;
        if (yy < 0 || xx < 0 || yy >= g.m.length || xx >= g.m.length) continue;
        g.r[yy][xx] = true;
        var edge = y === 0 || y === 6 || x === 0 || x === 6;
        var core = y >= 2 && y <= 4 && x >= 2 && x <= 4;
        g.m[yy][xx] = y >= 0 && y <= 6 && x >= 0 && x <= 6 && (edge || core);
      }
    }
  }
  function align(g, cx, cy) {
    for (var y = -2; y <= 2; y++) {
      for (var x = -2; x <= 2; x++) {
        g.r[cy + y][cx + x] = true;
        g.m[cy + y][cx + x] = Math.max(Math.abs(x), Math.abs(y)) !== 1;
      }
    }
  }
  function functionPatterns(version) {
    var n = 17 + 4 * version;
    var g = blank(n);
    finder(g, 0, 0);
    finder(g, n - 7, 0);
    finder(g, 0, n - 7);
    for (var i = 8; i < n - 8; i++) {
      var on = i % 2 === 0;
      g.m[6][i] = on;
      g.r[6][i] = true;
      g.m[i][6] = on;
      g.r[i][6] = true;
    }
    var pos = SPEC[version].align;
    for (var a = 0; a < pos.length; a++) {
      for (var b = 0; b < pos.length; b++) {
        var cx = pos[a];
        var cy = pos[b];
        if (g.r[cy][cx]) continue;
        align(g, cx, cy);
      }
    }
    g.m[4 * version + 9][8] = true;
    g.r[4 * version + 9][8] = true;
    for (var k = 0; k < 15; k++) {
      var c1 = formatCoord(n, k, false);
      var c2 = formatCoord(n, k, true);
      g.r[c1[1]][c1[0]] = true;
      g.r[c2[1]][c2[0]] = true;
    }
    return g;
  }
  function formatCoord(n, i, copy) {
    if (!copy) {
      if (i < 6) return [8, i];
      if (i === 6) return [8, 7];
      if (i === 7) return [8, 8];
      if (i === 8) return [7, 8];
      return [14 - i, 8];
    }
    if (i < 8) return [n - 1 - i, 8];
    return [8, n - 15 + i];
  }
  function formatBits(mask) {
    var data = (1 << 3) | mask;
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }
  function placeData(g, words) {
    var n = g.m.length;
    var bit = 0;
    var total = words.length * 8;
    var up = true;
    for (var col = n - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var i = 0; i < n; i++) {
        var row = up ? n - 1 - i : i;
        for (var c = 0; c < 2; c++) {
          var x = col - c;
          if (g.r[row][x]) continue;
          var dark = false;
          if (bit < total) {
            dark = ((words[bit >> 3] >>> (7 - (bit & 7))) & 1) === 1;
            bit++;
          }
          g.m[row][x] = dark;
        }
      }
      up = !up;
    }
  }
  function masked(g, mask) {
    var n = g.m.length;
    var m = [];
    for (var y = 0; y < n; y++) {
      m.push(g.m[y].slice());
      for (var x = 0; x < n; x++) {
        if (g.r[y][x]) continue;
        var flip = false;
        switch (mask) {
          case 0: flip = (y + x) % 2 === 0; break;
          case 1: flip = y % 2 === 0; break;
          case 2: flip = x % 3 === 0; break;
          case 3: flip = (y + x) % 3 === 0; break;
          case 4: flip = (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0; break;
          case 5: flip = ((y * x) % 2) + ((y * x) % 3) === 0; break;
          case 6: flip = (((y * x) % 2) + ((y * x) % 3)) % 2 === 0; break;
          default: flip = (((y + x) % 2) + ((y * x) % 3)) % 2 === 0; break;
        }
        if (flip) m[y][x] = !m[y][x];
      }
    }
    var bits = formatBits(mask);
    for (var i = 0; i < 15; i++) {
      var on = ((bits >>> i) & 1) === 1;
      var a = formatCoord(n, i, false);
      var b = formatCoord(n, i, true);
      m[a[1]][a[0]] = on;
      m[b[1]][b[0]] = on;
    }
    return m;
  }
  function penalty(m) {
    var n = m.length;
    var score = 0;
    function run(get) {
      for (var i = 0; i < n; i++) {
        var color = get(i, 0);
        var len = 1;
        for (var j = 1; j < n; j++) {
          var c = get(i, j);
          if (c === color) len++;
          else {
            if (len >= 5) score += 3 + (len - 5);
            color = c;
            len = 1;
          }
        }
        if (len >= 5) score += 3 + (len - 5);
      }
    }
    run(function (row, col) { return m[row][col]; });
    run(function (col, row) { return m[row][col]; });
    for (var y = 0; y < n - 1; y++) {
      for (var x = 0; x < n - 1; x++) {
        var v = m[y][x];
        if (v === m[y][x + 1] && v === m[y + 1][x] && v === m[y + 1][x + 1]) score += 3;
      }
    }
    function finder(get) {
      for (var i = 0; i < n; i++) {
        var bits = [];
        for (var j = 0; j < n; j++) bits.push(get(i, j) ? 1 : 0);
        var s = bits.join("");
        var a = 0;
        while ((a = s.indexOf("1011101", a)) !== -1) {
          var left = a >= 4 && s.slice(a - 4, a) === "0000";
          var right = a + 11 <= s.length && s.slice(a + 7, a + 11) === "0000";
          if (left || right) score += 40;
          a += 1;
        }
      }
    }
    finder(function (row, col) { return m[row][col]; });
    finder(function (col, row) { return m[row][col]; });
    var dark = 0;
    for (var yy = 0; yy < n; yy++) for (var xx = 0; xx < n; xx++) if (m[yy][xx]) dark++;
    var pct = (dark * 100) / (n * n);
    score += 10 * Math.floor(Math.abs(pct - 50) / 5);
    return score;
  }
  function matrix(text) {
    var version = pickVersion(bytes(text).length);
    if (!version) return null;
    var g = functionPatterns(version);
    placeData(g, buildCodewords(text, version));
    var best = null;
    var bestScore = Infinity;
    var bestMask = 0;
    for (var mask = 0; mask < 8; mask++) {
      var m = masked(g, mask);
      var s = penalty(m);
      if (s < bestScore) {
        bestScore = s;
        best = m;
        bestMask = mask;
      }
    }
    best.mask = bestMask;
    return best;
  }
  function svg(text) {
    var m = matrix(text);
    if (!m) return "";
    var n = m.length;
    var q = 2;
    var parts = [
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + (n + q * 2) + " " + (n + q * 2) + '" shape-rendering="crispEdges">',
      '<rect width="100%" height="100%" fill="#fff"/>',
    ];
    for (var y = 0; y < n; y++) {
      for (var x = 0; x < n; x++) {
        if (m[y][x]) parts.push('<rect x="' + (x + q) + '" y="' + (y + q) + '" width="1" height="1" fill="#101114"/>');
      }
    }
    parts.push("</svg>");
    return parts.join("");
  }
  return { matrix: matrix, svg: svg };
});
