/* Trees of the game, drawn by code: leaves that can be read one by one where the light falls, quiet dark planes in the shade, stout trunks with roots, cracks and moss.
     Arvores.pinta(p, tipo, semente, k)   draws a tree in a piece one tile wide; k is the size (1 is the usual one)
     Arvores.alto(tipo, k)                its height, in pixels, for P()
     Arvores.copa(p, lobos, cor, seed)    a crown alone, over what is already drawn: [x, y, rx, ry, light] from the back to the front
     Arvores.tronco(p, pontos, seed)      a trunk or a branch: [x, y, radius]
   Each drawing is made once and kept, so a wood of a hundred trees costs a few drawings. */
const Arvores = (() => {
  const TINTA = c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0, cores = s => s.split(' ').map(c => TINTA('#' + c));
  // seven tones each, from the shade to the light
  const R = {
    folha: cores('1c3a3e 24534a 307049 4c9149 76ae4a a8cb56 e0e683'), mata: cores('1d3843 255052 2f6c57 438a58 66a55f 98c06a cddb8e'), bordo: cores('3d1d34 6b2838 9c3636 c65035 e67c3f f6ad58 fcdc92'),
    ambar: cores('482a34 7a4434 ab6233 cf8934 e8b045 f6d165 fdeea4'), cereja: cores('5b3350 8f5376 c67a9c e59db9 f4bfd0 fbdce4 fff4f4'), ipe: cores('4a2a50 7c4169 ad5a80 d47d9b eba6b8 f7cbd0 ffebe7'), pinho: cores('1a333f 234c4e 316858 49865c 72a363 a5c073 d2d892'),
    casca: cores('241827 3d2630 5e3a36 855640 a9774b cda05e ecca86'), clara: cores('2a2533 4a4350 736a70 a0968f c6bcab e2dac5 f7f2e0'), musgo: cores('1d3a35 2c5638 46753a 6f963f a0b84c cdd36a ebe79c'),
    relva: cores('2f5a45 3f7a4f 528f4f 6da159 83b468 a3cb82 cbdd97'), neve: cores('7d95b8 8ea6c6 b9cce0 dce8f1 f3f8fb ffffff ffffff'), ouro: cores('5b3331 8c5230 c07f35 e5ac48 f7d26a fdeb9d fffad6')
  };
  const { sin, cos, abs, max, min, round, floor, sqrt, hypot, PI } = Math, sorte = s => { let a = (s * 7919 + 13) % 2147483646 + 1; for (let i = 0; i < 4; i++) a = a * 16807 % 2147483647; return (lo = 0, hi = 1) => lo + (hi - lo) * ((a = a * 16807 % 2147483647) / 2147483647); };
  const acaso = (x, y, s) => { const v = sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return v - floor(v); }, liso = (x, y, s) => { const a = floor(x), b = floor(y); let u = x - a, v = y - b; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (acaso(a, b, s) * (1 - u) + acaso(a + 1, b, s) * u) * (1 - v) + (acaso(a, b + 1, s) * (1 - u) + acaso(a + 1, b + 1, s) * u) * v; };
  class Tela {
    constructor(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
    px(x, y, c) { x = floor(x); y = floor(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; }
    tem(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h && this.d[y * this.w + x] !== 0; }
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
    bola(x, y, a, b, c) { for (let j = -ceil(b); j <= b; j++) for (let i = -ceil(a); i <= a; i++) if ((i / a) ** 2 + (j / b) ** 2 <= 1) this.px(x + i, y + j, c); }
    canvas() { const c = Casa.cv(this.w, this.h), g = c.getContext('2d'), m = g.createImageData(this.w, this.h); new Uint32Array(m.data.buffer).set(this.d); g.putImageData(m, 0, 0); return c; }
  }
  const ceil = Math.ceil;
  // pixels of a pointed leaf from x, y: [x, y, along, side]
  const lamina = (x, y, a, l, w) => { const c = cos(a), s = sin(a), o = [], X = x + c * l, Y = y + s * l; for (let j = floor(min(y, Y) - w - 1); j <= max(y, Y) + w + 1; j++) for (let i = floor(min(x, X) - w - 1); i <= max(x, X) + w + 1; i++) { const u = i + .5 - x, v = j + .5 - y, t = (u * c + v * s) / l, q = v * c - u * s; if (t >= -.02 && t <= 1.02 && abs(q) <= max(.45, w * max(0, sin(min(1, t * 1.5 + .25) * PI)) ** .8)) o.push([i, j, t, q]); } return o; };
  const folha = (s, x, y, a, l, w, T, r, n, nitida) => { const o = lamina(x, y, a, l, w), lado = cos(a) > 0 ? 1 : -1, k = r[max(0, T - 2)]; for (const p of o) { s.px(p[0], p[1] + 1, k); s.px(p[0] + 1, p[1] + (nitida ? 1 : 0), k); } for (const p of o) s.px(p[0], p[1], !nitida || p[3] * lado <= 0 ? T >= 3 && nitida && p[2] > .35 && p[2] < .8 && p[3] * lado < -.3 && n() < .5 ? r[min(6, T + 1)] : r[T] : r[T - 1]); };
  // rows of leaves lie like tiles, the upper over the lower
  function copas(s, lobos, r, seed, l = 9, passo = 1.16, topo, base) {
    const n = sorte(seed); topo ??= min(...lobos.map(q => q[1] - q[3])); base ??= max(...lobos.map(q => q[1] + q[3])); const boas = [];
    for (const [cx, cy, rx, ry, b] of lobos) {
      s.bola(round(cx), round(cy), rx * .92, ry * .92, r[1]);
      for (let y = cy + ry * .93; y > cy - ry * .98; y -= l * .5 * passo) {
        const v = (y - cy) / ry, hw = rx * sqrt(max(0, 1 - v * v)), m = max(1, floor(hw * 2 / (l * .66 * passo))), us = Array.from({ length: m }, (_, j) => [n(), -hw + (j + .5) * 2 * hw / m + n(-1.4, 1.4)]).sort((a, b) => a[0] - b[0]);
        for (const [, dx] of us) { const u = dx / rx, z = sqrt(max(0, 1 - u * u - v * v)), X = cx + dx, Y = y + n(-1.3, 1.3), q = (Y - topo) / (base - topo), T = max(1, min(5, round(2.95 + 1.7 * (-.46 * u - .66 * v + .36 * z) - 1.5 * (q - .42) + b + n(-.42, .42)))), a = PI / 2 - u * 1.15 + n(-.6, .6); folha(s, X - cos(a) * l * .45, Y - sin(a) * l * .45, a, l * n(.85, 1.12), l * .34, T, r, n, T >= 3 || n() < .28); if (T >= 3) boas.push([X, Y]); }
      }
    }
    return boas;
  }
  // flat planes that follow the wood: a lit side broken by nicks, a middle, a hard shadow, cracks along the grain
  function madeira(s, pts, r, seed = 0, luz = 0) {
    const M = (a, b) => a.map((v, i) => 2 * v - b[i]), Q = [M(pts[0], pts[1]), ...pts, M(pts.at(-1), pts.at(-2))]; let L = 0;
    for (let i = 1; i < Q.length - 2; i++) { const [a, b, c, d] = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]], n = max(4, floor(hypot(c[0] - b[0], c[1] - b[1]) * 2.4)), f = t => b.map((_, k) => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3));
      for (let k = 0; k < n; k++) { const q = f(k / n), e = f((k + 1) / n), dx = e[0] - q[0], dy = e[1] - q[1], m = hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m, R_ = max(.7, q[2]); L += m;
        for (let j = -floor(R_ * 2.2); j <= R_ * 2.2; j++) { const w = j / 2.2, h = w / R_, lit = -(nx * h * .82 + ny * h * .57), v = lit + (liso(w * .62 + seed * 9, L / 15 + seed, seed) - .5) * .75; let t = v > .34 ? 4 : v > -.18 ? 3 : v > -.62 ? 2 : 1; if (t === 4 && liso(w * .9 + 4, L / 6 + seed * 3, seed + 4) > .72) t = 5; if (R_ > 2.4 && liso(w * 1.15 + seed * 3, L / 19 + 7, seed + 8) < .17) t = max(1, t - 2); s.px(q[0] + nx * w, q[1] + ny * w, r[max(0, min(6, t + luz))]); } } }
  }
  const raizes = (s, x, y, l, r, seed, k) => l.forEach(([dx, dy, w], i) => madeira(s, [[x + dx * .12 * k, y - 15 * k, 4.6 * k], [x + dx * .52 * k, y - 6 * k, w * 1.1 * k], [x + dx * k, y + dy * k, w * .75 * k], [x + dx * 1.12 * k, y + dy * k + 1, w * .4 * k]], r, seed + i * 3, dx > 9 ? -1 : 0));
  const musgo = (s, x, y, w, h, seed, q = .62) => { const n = sorte(seed + 3); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (s.tem(floor(x + i), floor(y + j)) && liso(i / 3 + seed, j / 2.4, seed) > q) s.px(x + i, y + j, R.musgo[2 + floor(n() * 1.6)]); };
  // short grass over the feet of the roots, so the tree grows out of the ground
  const capim = (s, x0, x1, y, seed, r = R.relva) => { const n = sorte(seed + 9); for (let x = floor(x0); x < x1; x++) { let b = s.h - 1; while (b > y - 9 && !s.tem(x, b)) b--; if (b > y - 9 && n() < .85) for (let k = 0, h = 1 + floor(n() * 4); k < h; k++) s.px(x, b + 1 - k, r[1 + (k > 0) + (k > 1)]); } };

  const LARGA = [[0, -104, 46, 30, -.25], [-34, -74, 27, 20, -.1], [35, -72, 27, 20, -.4], [0, -72, 34, 20, -.2], [-22, -98, 28, 22, .15], [22, -100, 28, 22, -.05], [0, -122, 30, 20, .2]], CHEIA = [[0, -66, 40, 20, -.4], [-23, -72, 24, 19, -.2], [24, -72, 24, 19, -.45], [0, -92, 37, 27, -.05], [-14, -104, 24, 22, .15], [13, -106, 24, 22, 0], [0, -126, 20, 20, .3]], ABERTA = [[38, -84, 25, 16, -.35], [-40, -78, 25, 16, -.1], [18, -108, 27, 18, -.05], [-16, -104, 28, 18, .1], [0, -82, 24, 14, -.3], [2, -124, 22, 14, .25]];
  function frondosa(seed, k, cor, forma) {
    const s = new Tela(ceil(160 * k) | 1, ceil(168 * k)), x = s.w / 2, y = s.h - 10 * k, n = sorte(seed), f = n() < .5 ? -1 : 1, j = (q = 2.5) => n(-q, q), c = R.casca, r = R[cor];
    if (forma === ABERTA) [[-40, -74, 3.4], [38, -80, 3.4], [-14, -96, 3], [18, -100, 2.6]].forEach(([dx, dy, w]) => madeira(s, [[x + f, y - 34 * k, 6 * k], [x + dx * .45 * k, y + dy * .72 * k, w * 1.5 * k], [x + dx * k, y + dy * k, w * .7 * k]], c, seed + dx));
    raizes(s, x, y - 3 * k, [[-23, 1, 4.2], [23, 0, 4], [-13, 5, 4.4], [12, 5, 4.6], [0, 6, 4.6]], c, seed, k);
    madeira(s, [[x + j(1), y - 4 * k, 12 * k], [x - f * 1.5 * k, y - 20 * k, 9.2 * k], [x + f * 2.5 * k, y - 40 * k, 7.8 * k], [x - f * 1.5 * k, y - 66 * k, 6.4 * k]], c, seed);
    madeira(s, [[x + f * 2 * k, y - 38 * k, 4.6 * k], [x + f * 15 * k, y - 54 * k, 3.8 * k], [x + f * 28 * k, y - 66 * k, 2.6 * k]], c, seed + 5); madeira(s, [[x - f * 2 * k, y - 46 * k, 4 * k], [x - f * 15 * k, y - 60 * k, 3 * k], [x - f * 25 * k, y - 70 * k, 2 * k]], c, seed + 6);
    if (forma !== ABERTA) for (let i = 0; i < 14 * k; i++) for (let X = floor(x - 26 * k); X < x + 26 * k; X++) { const Y = round(y - (forma === CHEIA ? 36 : 44) * k - i); if (s.tem(X, Y)) s.px(X, Y, c[i > 4 || (X + i) % 2 ? 1 : 2]); } // shade of the crown on the trunk
    copas(s, forma.map(([a, b, u, v, l]) => [x + (a + j()) * k, y + (b + j()) * k, u * k, v * k, l]), r, seed, 9.4 * k ** .45, 1.16, y - 146 * k, y - 50 * k);
    musgo(s, x - 26 * k, y - 26 * k, 20 * k, 28 * k, seed); musgo(s, x + 3 * k, y - 10 * k, 20 * k, 12 * k, seed + 4, .68); capim(s, x - 32 * k, x + 32 * k, y, seed); return [s, x, y];
  }
  function betula(seed, k, cor) {
    const s = new Tela(ceil(84 * k) | 1, ceil(158 * k)), x = s.w / 2, y = s.h - 8 * k, n = sorte(seed), c = R.clara; raizes(s, x, y, [[-9, 1, 2.2], [9, 1, 2.2], [0, 3, 2.4]], c, seed, .8 * k); madeira(s, [[x, y, 5 * k], [x + k, y - 30 * k, 4.2 * k], [x - 2 * k, y - 64 * k, 3.6 * k], [x + k, y - 110 * k, 2 * k]], c, seed, 1);
    for (let i = 0; i < 13; i++) { const X = round(x - 4 * k + n(0, 4)), Y = round(y - (6 + i * 5) * k + n(0, 3)); for (let a = 0, w = 2 + floor(n() * 3); a < w; a++) if (s.tem(X + a, Y)) s.px(X + a, Y, c[0]); }
    madeira(s, [[x, y - 56 * k, 2.4 * k], [x + 13 * k, y - 74 * k, 1.7 * k], [x + 18 * k, y - 86 * k, k]], c, seed + 2); madeira(s, [[x - k, y - 62 * k, 2.4 * k], [x - 13 * k, y - 80 * k, 1.6 * k], [x - 17 * k, y - 90 * k, k]], c, seed + 3);
    copas(s, [[13, -78, 17, 13, -.35], [-14, -76, 17, 13, -.1], [0, -86, 22, 16, -.1], [7, -108, 17, 15, 0], [-7, -106, 17, 15, .1], [0, -126, 13, 13, .3]].map(([a, b, u, v, l]) => [x + a * k, y + b * k, u * k, v * k, l]), R[cor], seed, 7); capim(s, x - 13 * k, x + 13 * k, y, seed); return [s, x, y];
  }
  // heavy boughs in tiers, each with a lit back and a deep skirt; neve goes from 0 to 1
  function pinho(seed, h, neve) {
    const s = new Tela(ceil(h * .8) | 1, h + 14), x = s.w / 2, y = h + 6, n = sorte(seed), r = R.pinho, g = R.neve; raizes(s, x, y - 1, [[-10, 0, 2.4], [10, 0, 2.4], [0, 3, 2.6]], R.casca, seed, .75); madeira(s, [[x, y - 1, 5], [x + 1, y - h * .3, 3.8], [x, 12, 1]], R.casca, seed);
    const m = max(6, floor(h / 12.5)), topo = 9, base = y - 21;
    for (let i = 0; i < m; i++) { const v = 1 - i / (m - 1), Y0 = topo + (base - topo) * v, w = 5 + h * .26 * v ** .92 * n(.92, 1.08), c = max(1, round(w / 5.2)), l = 7 + 6 * v, us = []; for (let q = -c; q <= c; q++) us.push(q / c); us.sort((a, b) => abs(b) - abs(a));
      for (const u of us) { const X = x + u * w + n(-.8, .8), Y = Y0 + abs(u) ** 1.4 * (5 + 7 * v) + n(-1, 1), a = PI / 2 - u * 1.02, T = max(1, min(5, round(2.8 - 1.25 * u - (v > .75 ? .35 : 0) + n(-.35, .35)))), bx = X - cos(a) * 3;
        for (const [o, e, t] of [[-.55, .78, -1], [.55, .78, -1], [-.27, .95, 0], [.27, .95, 0], [0, 1.1, 0]]) { const q = lamina(bx, Y - 5, a + o, l * e, 2.3); q.forEach(p => s.px(p[0], p[1] + 1, r[max(0, T - 2)])); q.forEach(p => s.px(p[0], p[1], r[max(0, T + t - (o > .2))])); }
        lamina(bx, Y - 6, a, l * .62, 1.5).forEach(p => s.px(p[0], p[1], r[min(6, T + 1)]));
        if (neve && n() < neve + .12) for (const o of [-.42, .42, 0]) lamina(bx, Y - 7, a + o, l * (neve < .7 ? .55 : .8), 1.9).forEach(p => s.px(p[0], p[1], g[max(0, min(5, (u < .15 ? 4 : 3) - (o > .2) - (u > .5) + (p[2] < .35)))])); } }
    for (let k = 0; k < 8; k++) s.rect(round(x) - (k > 4), 3 + k, 1 + (k > 4) * 2, 1, neve > .5 ? g[4] : r[k < 5 ? 4 : 3]); capim(s, x - 12, x + 12, y, seed, neve ? g.slice(1) : R.relva); return [s, x, y];
  }
  // ringed trunk, long arched leaves with split edges
  function coqueiro(seed, h, f) {
    const s = new Tela(129, h + 46), x = 64 - f * 7, y = h + 40, tx = x + f * 14, ty = y - h, b = R.casca, r = R.mata;
    for (let i = 0; i < h * 2; i++) { const q = i / h / 2, X = x + f * 14 * q ** 1.7, Y = y - h * q, w = 4.8 - 2.1 * q + (q < .05 ? 3 * (1 - q / .05) : 0); for (let j = -floor(w); j <= w; j++) { const u = j / w; s.px(X + j, Y, b[max(1, (u < -.35 ? 5 : u < .25 ? 4 : u < .65 ? 3 : 2) - (floor(Y + abs(j) * .3) % 6 === 0))]); } }
    for (const [a, l] of [[-2.75, 41], [-.4, 41], [-3.3, 37], [.16, 37], [-2.3, 43], [-.85, 43], [-1.85, 35], [-1.3, 35]]) { let X = tx, Y = ty, vx = cos(a), vy = sin(a); const esq = vx < 0;
      for (let i = 0; i < l; i++) { X += vx; Y += vy; vy += .055; const n = hypot(vx, vy); vx /= n; vy /= n; const T = (esq ? 4 : 3) - (vy > .55) - (a > -.3 && !esq), w = 12 * sin(min(1, (i + 5) / l * 1.08) * PI * .94) + 1.5;
        if (i % 3 === 0) for (const d of [1, -1]) { const an = Math.atan2(vy, vx) + d * .95, baixo = sin(an) > 0, q = lamina(X, Y, baixo ? an * .9 + .157 : an, w * .82, 1.45); q.forEach(p => s.px(p[0], p[1] + 1, r[max(0, T - 2)])); q.forEach(p => s.px(p[0], p[1], r[max(1, T - baixo)])); } s.px(X, Y, r[T + 1]); s.px(X, Y + 1, r[max(0, T - 1)]); } }
    for (const [dx, dy] of [[-4, 4], [3, 5], [0, 7]]) { s.bola(round(tx + dx), round(ty + dy), 3.4, 3.2, b[1]); s.bola(round(tx + dx - .5), round(ty + dy - .6), 2.2, 2, b[4]); } return [s, x, y];
  }
  function moita(seed, k, cor, flor) {
    const s = new Tela(ceil(54 * k) | 1, ceil(42 * k)), x = s.w / 2, y = s.h - 6 * k, b = copas(s, [[-9, -9, 13, 10, -.2], [9, -9, 13, 10, -.45], [0, -15, 15, 12, .15]].map(([a, b, u, v, l]) => [x + a * k, y + b * k, u * k, v * k, l]), R[cor], seed, 7.4), n = sorte(seed + 1);
    if (flor && b.length) for (let i = 0; i < 9; i++) { const [X, Y] = b[floor(n() * b.length)].map(round), f = R[flor]; s.bola(X, Y + 1, 2.2, 2, R[cor][1]); [[0, -1, 6], [-1, 0, 5], [1, 0, 4], [0, 1, 4]].forEach(([i, j, t]) => s.px(X + i, Y + j, f[t])); s.px(X, Y, R.ouro[4]); } return [s, x, y];
  }
  // the usual sizes: beside a person of about 60 pixels a grown tree has twice the height
  const TIPOS = {
    sombra: [(s, k) => frondosa(s, .72 * k, s % 2 ? 'folha' : 'mata', [LARGA, CHEIA, ABERTA][s % 3]), 106], ipe: [(s, k) => frondosa(s, .7 * k, 'ipe', [LARGA, CHEIA][s % 2]), 103], cerejeira: [(s, k) => frondosa(s, .76 * k, 'cereja', [LARGA, CHEIA, ABERTA][s % 3]), 112], bordo: [(s, k) => frondosa(s, .76 * k, s % 3 === 1 ? 'ambar' : 'bordo', [LARGA, CHEIA, ABERTA][s % 3]), 112], carvalho: [(s, k) => frondosa(s, .88 * k, s % 2 ? 'mata' : 'folha', [LARGA, CHEIA][s % 2]), 129], dourada: [(s, k) => frondosa(s, .9 * k, 'ambar', [ABERTA, LARGA][s % 2]), 132],
    betula: [(s, k) => betula(s, .85 * k, s % 2 ? 'ambar' : 'folha'), 122], pinheiro: [(s, k) => pinho(s, round(100 * k), 0), 100], nevado: [(s, k) => pinho(s, round(100 * k), 1), 100], degelo: [(s, k) => pinho(s, round(100 * k), .4), 100], palmeira: [(s, k) => coqueiro(s, round(84 * k), 1), 112], palmeiraE: [(s, k) => coqueiro(s, round(84 * k), -1), 112], moita: [(s, k) => moita(s, k, s % 2 ? 'folha' : 'mata'), 34], florida: [(s, k) => moita(s, k, s % 2 ? 'folha' : 'mata', s % 3 ? 'ipe' : 'ouro'), 34]
  }, prontas = {}, VARIA = 6;
  const uma = (tipo, seed, k) => { const v = abs(floor(seed)) % VARIA + 1, id = tipo + v + '|' + k; return prontas[id] ||= (([s, x, y]) => [s.canvas(), round(x), round(y)])(TIPOS[tipo][0](v, k)); };
  const pinta = (p, tipo, seed = 1, k = 1) => { const [a, b] = p.pt(.5, .5).map(round), [c, x, y] = uma(tipo, seed, k); p.g.drawImage(c, a - x, b - y + 2); };
  const em = (tipo, seed = 1, k = 1) => Object.assign(p => pinta(p, tipo, seed, k), { chave: tipo + abs(floor(seed)) % VARIA + '|' + k }); // the same, as a drawing for P() that equal trees share
  const solta = (p, fn) => { const s = new Tela(620, 500); fn(s); p.g.drawImage(s.canvas(), 0, 0); };
  return { oficina: { Tela, R, cores, sorte, acaso, liso, lamina, madeira, copas, musgo, capim }, pinta, em, alto: (tipo, k = 1) => round(TIPOS[tipo][1] * k), copa: (p, lobos, cor = 'folha', seed = 1, l = 10, topo, base) => solta(p, s => copas(s, lobos, R[cor], seed, l, 1.16, topo, base)), tronco: (p, l, seed = 1, luz = 0) => solta(p, s => l.forEach((q, i) => madeira(s, q, R.casca, seed + i, luz))), musgo: (p, x, y, w, h, seed) => { const g = p.g, n = sorte(seed); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (liso(i / 3 + seed, j / 2.4, seed) > .64) { const c = R.musgo[2 + floor(n() * 1.6)]; g.fillStyle = `rgb(${c & 255},${c >> 8 & 255},${c >> 16 & 255})`; g.fillRect(round(x + i), round(y + j), 1, 1); } }, TIPOS };
})();
