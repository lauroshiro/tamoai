// The house: map, walls, furniture and pixel art. No DOM access besides canvases.
// 1 tile = 32x16 px on screen; z in px.
// World axes: +x runs down-right, +y runs down-left.
const Casa = (() => {
  // The upper floor is a second island on the same grid, UP tiles further along x, so a tile
  // number alone says which floor somebody is on.
  const GX = 40, GY = 20, UP = 100, WALL = 64, INK = '#1d2130';
  const C = { taupe: '#8f857b', taupe2: '#7b7269', gold: '#d6ab5c', wood: '#8a4a2e', stone: '#b9ad9b', marble: '#eee7db', vein: '#a9a29a', black: '#23262e', wall: '#d6cab8', wall2: '#c6b9a6', led: '#fff3c9', glass: 'rgba(150,205,220,.32)', fabric: '#e6dccb', green: '#5f8d57' };

  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lit = (c, t = .2) => mix(c, '#fff6e0', t), dim = (c, t = .24) => mix(c, '#2a2350', t);
  const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
  // fire: tongues that share one body, lean and curl inwards, with loose licks and sparks. r(x, y, w, h, colour); t from 0 to 1 repeats without a seam
  const FOGO = ['#c93a22', '#ec6a26', '#f8a835', '#ffdc72', '#fff7d6'];
  const chama = (r, cx, by, W, H, t, n = 5, seed = 0) => {
    const S = (k, v = 0) => Math.sin(6.2832 * (t + k) - v), L = [];
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, k = i * .37 + seed, m = 1 - Math.abs(u) * .5 + ((i * 7 + 3) % 5 - 2) * .05; L.push({ x: u * W * .34, h: H * m * (.88 + .12 * S(k)), w: W * (.26 - Math.abs(u) * .07), k }); }
    FOGO.forEach((c, q) => { const fw = [1, .8, .58, .37, .17][q], fh = [1, .84, .63, .42, .2][q]; L.forEach(o => { const h = Math.round(o.h * fh); for (let y = 0; y < h; y++) { const v = y / h, z = y / H, b = v < .25 ? .8 + .8 * v : (1 - ((v - .25) / .75) ** 1.35), a = o.w * fw * b; if (a < .5) continue; const x = cx + o.x * (1.08 - z * .5) + S(o.k, z * 4.2) * W * .11 * z ** 1.1; r(Math.round(x - a), Math.round(by - y - 1), Math.max(1, Math.round(a * 2)), 1, c); } }); });
    if (H > 14) for (let i = 0; i < 2; i++) { const p = (t + i * .5) % 1, x = Math.round(cx + S(i * .3 + seed, 2) * W * .13 + (i ? W * .1 : -W * .08)), y = Math.round(by - H * (.8 + p * .32)), a = Math.round((1 - p) * H * .13); if (a > 0) { r(x, y - a, 1, 1, FOGO[0]); r(x - 1, y - a + 1, 3, a, FOGO[1]); if (a > 2) r(x, y - a + 2, 1, a - 2, FOGO[2]); } }
    if (H > 20) for (let i = 0; i < 5; i++) { const p = (t + i * .21) % 1; r(Math.round(cx + ((i * 11) % 7 - 3) / 3 * W * .32 + S(i * .4) * 2), Math.round(by - H * (.45 + p * .75)), 1, 1, p < .6 ? FOGO[3] : FOGO[1]); }
  };
  const art = (w, h, fn) => { const c = cv(w, h), g = c.getContext('2d'); fn((x, y, a, b, k) => { g.fillStyle = k; g.fillRect(x, y, a, b); }, g); return c; };
  // soft contour: never black, it is the dark tone of the color it touches
  const macio = (v, s) => Math.round(v * .36 + s * .64), tracoDe = p => (255 << 24 | macio(p >> 16 & 255, 48) << 16 | macio(p >> 8 & 255, 26) << 8 | macio(p & 255, 29)) >>> 0;
  function outline(c, color) {
    const w = c.width, h = c.height, g = c.getContext('2d'), d = g.getImageData(0, 0, w, h).data, out = [];
    const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!d[(y * w + x) * 4 + 3] && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) out.push(x, y);
    for (let i = 0; i < out.length; i += 2) {
      const x = out[i], y = out[i + 1], q = [[x, y - 1], [x + 1, y], [x - 1, y], [x, y + 1]].find(p => on(...p)), k = (q[1] * w + q[0]) * 4;
      g.fillStyle = color === INK ? `rgb(${macio(d[k], 29)},${macio(d[k + 1], 26)},${macio(d[k + 2], 48)})` : color; g.fillRect(x, y, 1, 1);
    }
    return c;
  }

  class Pen {
    constructor(c, ox, oy) { this.g = c.getContext('2d'); this.ox = ox; this.oy = oy; }
    pt(x, y, z = 0) { return [this.ox + (x - y) * 16, this.oy + (x + y) * 8 - z]; }
    px(x, y, w, h, col) { this.g.fillStyle = col; this.g.fillRect(Math.round(x), Math.round(y), w, h); }
    // scanline fill keeps edges free of antialiasing
    fill(p, col) {
      this.g.fillStyle = col; const ys = p.map(q => q[1]), y1 = Math.ceil(Math.max(...ys));
      for (let y = Math.floor(Math.min(...ys)); y < y1; y++) {
        const c = y + .5, xs = [];
        p.forEach((a, i) => { const b = p[(i + 1) % p.length]; if ((a[1] <= c) !== (b[1] <= c)) xs.push(a[0] + (c - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); });
        xs.sort((a, b) => a - b);
        for (let i = 0; i + 1 < xs.length; i += 2) { const s = Math.ceil(xs[i] - .5), e = Math.ceil(xs[i + 1] - .5); if (e > s) this.g.fillRect(s, y, e - s, 1); }
      }
    }
    quad(a, col) { this.fill(a.map(q => this.pt(...q)), col); }
    flat(x, y, w, d, z, col) { this.quad([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], col); }
    box(x, y, z, w, d, h, col, top) {
      const X = x + w, Y = y + d, Z = z + h, t = top || lit(col);
      this.quad([[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], col);
      this.quad([[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], dim(col));
      this.flat(x, y, w, d, Z, t);
      if (h > 2) { const e = lit(t, .35); this.quad([[x, Y, Z - 1], [X, Y, Z - 1], [X, Y, Z], [x, Y, Z]], e); this.quad([[X, y, Z - 1], [X, Y, Z - 1], [X, Y, Z], [X, y, Z]], dim(e, .14)); }
    }
    oval(cx, cy, rx, ry, col) { this.g.fillStyle = col; for (let y = -ry; y < ry; y++) { const w = Math.round(rx * Math.sqrt(1 - ((y + .5) / ry) ** 2)); if (w > 0) this.g.fillRect(Math.round(cx) - w, Math.round(cy + y), w * 2, 1); } }
    cyl(x, y, z, r, h, col, top) {
      const p = this.pt(x, y, z), cx = Math.round(p[0]), cy = Math.round(p[1]), ry = Math.max(1, Math.round(r / 2)), s = Math.round(r * .4);
      this.oval(cx, cy, r, ry, dim(col)); this.px(cx - r, cy - h, r * 2, h, col); this.px(cx + s, cy - h, r - s, h, dim(col)); this.px(cx - r + 1, cy - h, Math.max(1, Math.round(r * .25)), h, lit(col, .3));
      this.oval(cx, cy - h, r, ry, top || lit(col));
    }
    leaf(x0, y0, x1, y1, w, col) {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w, mx = x0 + dx * .45, my = y0 + dy * .45;
      this.fill([[x0, y0], [mx + nx, my + ny], [x1, y1], [mx - nx, my - ny]], col); this.fill([[x0, y0], [x1, y1], [mx - nx, my - ny]], lit(col));
    }
    // skew flat art onto a face. 'y' = face looking +y, runs along +x. 'x' = face looking +x, runs along +y.
    decal(at, side, img) {
      const [x, y] = this.pt(...at).map(Math.round), w = img.width, h = img.height;
      for (let i = 0; i < w; i++) side === 'y' ? this.g.drawImage(img, i, 0, 1, h, x + i, y + (i >> 1), 1, h) : this.g.drawImage(img, w - 1 - i, 0, 1, h, x - 1 - i, y + (i >> 1), 1, h);
    }
    marble(x, y, w, d, z, seed = 7) {
      this.flat(x, y, w, d, z, C.marble); const r = seeded(seed * 977 + 3);
      for (let k = 0; k < Math.ceil(w * d * 1.1); k++) {
        let a = x + r() * w, b = y + r() * d; const u = .05 + r() * .06, v = (r() - .4) * .1, col = r() < .2 ? '#c9a37a' : r() < .5 ? C.vein : '#cfc7bc';
        for (let i = 0; i < 14; i++) { a += u * r() * 1.4; b += v + (r() - .5) * .08; if (a > x + .04 && b > y + .04 && a < x + w - .04 && b < y + d - .04) { const p = this.pt(a, b, z); this.px(p[0], p[1], 1, 1, col); } }
      }
    }
  }

  /* ---------- zones ---------- */
  const ZONES = {
    deck: ['Deck e churrasqueira', '', [3, 12]], cozinha: ['Cozinha', '', [8, 12]], jantar: ['Jantar', '', [15, 10]], estar: ['Estar', '', [21, 13]],
    servico: ['Área de serviço', '', [9, 4]], lavabo: ['Lavabo', '', [15, 5]], escritorio: ['Quarto/Escritório', '', [20, 6]],
    garagem: ['Garagem', '', [24, 7]], frente: ['Jardim da frente', '', [35, 10]], lateral: ['Jardim lateral', '', [20, 18]], corredor: ['Corredor externo', '', [14, 1]],
    varanda: ['Varanda da suíte', '', [102, 11]], suite: ['Suíte principal', '', [110, 9]], bwcSuite: ['Banheiro da suíte', '', [110, 14]], circ: ['Circulação', '', [118, 10]],
    bwcFilha: ['Banheiro da criança', '', [113, 8]], quartoFilha: ['Quarto da criança', '', [121, 8]], quarto2: ['Quarto 02', '', [128, 7]], bwcSocial: ['Banheiro social', '', [128, 10]], vao: ['Vão da sala', '', null]
  };
  // Every place is an island on the same grid: 0 ground floor, 1 upper floor, 2 and up come from bairro.js through juntar()
  const PLACES = {}, isle = x => x >= UP ? Math.floor(x / UP) : 0, wallIsle = w => isle(w.ax === 'Y' ? w.a : w.c);
  function zoneUp(x, y) {
    if (x < 4) return 'varanda'; if (x < 12) return y >= 13 ? 'bwcSuite' : 'suite'; if (y >= 12) return x < 23 ? 'vao' : 'circ';
    if (y < 10 && x < 15) return 'bwcFilha'; if (y < 10 && x < 24) return 'quartoFilha'; if (x >= 26 && y >= 9) return 'bwcSocial'; return y < 10 && x >= 24 ? 'quarto2' : 'circ';
  }
  function zone(x, y) {
    if (x >= 2 * UP) return PLACES[isle(x)]?.zone(x % UP, y) || 'rua'; if (x >= UP) return zoneUp(x - UP, y);
    if (y >= 17 && x < 29) return 'lateral'; if (x < 6) return 'deck'; if (x < 23 && y < 3) return 'corredor';
    if (x < 13) return y < 7 ? 'servico' : 'cozinha'; if (x < 17) return y < 7 ? 'lavabo' : 'jantar';
    if (x < 23 && y < 9) return 'escritorio'; if (y < 9 && x < 33) return 'garagem'; if (x < 28) return 'estar'; return 'frente';
  }
  const outFront = z => z === 'frente' || z === 'garagem', living = z => z === 'estar' || z === 'jantar';

  /* ---------- wall faces. r(x, y, w, h, colour); u=0 at the wall's start ---------- */
  const plain = (r, w, h, col = C.wall) => { r(0, 0, w, h, col); r(0, 0, w, 2, C.led); r(0, 2, w, 2, lit(col, .5)); r(0, 4, w, 2, lit(col, .25)); r(0, h - 3, w, 3, '#8d8373'); };
  const woodPanel = (r, x, y, w, h) => { r(x, y, w, h, C.wood); for (let i = 2; i < w; i += 5) r(x + i, y, 1, h, '#7c4128'); for (let j = 15; j < h; j += 16) r(x, y + j, w, 1, '#4d2519'); };
  const slats = (r, x, y, w, h) => { for (let i = 0; i < w; i++) r(x + i, y, 1, h, i % 3 ? (i % 3 === 1 ? '#8f4c2f' : '#7d4028') : '#55291a'); };
  const darkMarble = (r, w, h) => { r(0, 0, w, h, '#6f675e'); const n = seeded(5); for (let k = 0; k < w / 7; k++) { let x = n() * w, y = n() * h * .8; for (let i = 0; i < 26; i++) { r(x | 0, y | 0, 1, 1, i % 4 ? '#968c80' : '#c7bba9'); x += .9; y += .5 + n() * .6; if (x >= w || y >= h) break; } } r(0, 0, w, 2, C.led); };

  // wall: ax 'Y' stands on y=c and spans x a..b; ax 'X' stands on x=c and spans y a..b.
  // doors: tiles left open. win: [from, to, z0, z1] in tiles/px. tall(zone): full height when the player is there.
  const T = .22, not = (...a) => z => !a.includes(z), only = (...a) => z => a.includes(z);
  const tiles = (r, w, h, c = '#e9e3d7', l = '#cfc6b8') => { r(0, 0, w, h, c); for (let y = 10; y < h; y += 10) r(0, y, w, 1, l); for (let x = 9; x < w; x += 10) r(x, 0, 1, h, l); r(0, 0, w, 2, C.led); };
  const UPPER = [
    { id: 'direita2', ax: 'Y', c: 3, a: 2, b: 32, tall: () => true, win: [[13, 15, 38, 54], [17, 22, 30, 54]], face: (r, w, h) => {
      const at = (t, n, f) => f((x, y, a, b, k) => r((t - 2) * 16 + x, y, a, b, k), n * 16, h);
      at(2, 2, (r, w, h) => r(0, 0, w, h, '#cdbfa9')); at(4, 8, (r, w, h) => { plain(r, w, h, '#cfc3b1'); slats(r, 0, 26, 95, h); r(0, 25, 95, 1, C.led); r(31, 8, 34, 13, C.black); r(32, 9, 32, 11, '#efe6d6'); r(36, 13, 12, 5, '#c4562f'); r(45, 11, 12, 6, '#3f6f78'); });
      at(12, 3, tiles); at(15, 9, (r, w, h) => { plain(r, w, h, '#ecd2c8'); [['#c4562f', 0], ['#e6a13c', 3], ['#5f8d57', 6], ['#3f6f78', 9]].forEach(([k, i]) => { for (let a = 0; a <= 40; a++) { const q = Math.PI * a / 40, R = 14 - i; r(16 + Math.round(Math.cos(q) * R), 26 - Math.round(Math.sin(q) * R), 2, 2, k); } }); [[122, 12], [132, 22], [138, 10], [126, 32]].forEach(([x, y]) => { r(x, y, 3, 1, '#fff6e0'); r(x + 1, y - 1, 1, 3, '#fff6e0'); }); });
      at(24, 8, (r, w, h) => { plain(r, w, h, '#c3cbb9'); r(46, 12, 20, 24, C.wood); r(48, 14, 16, 20, '#efe6d6'); r(52, 20, 8, 10, '#5f8d57'); r(55, 17, 2, 14, '#3f7a4f'); r(70, 16, 14, 18, C.wood); r(72, 18, 10, 14, '#e6c07a'); });
    } },
    { id: 'varandaF', ax: 'X', c: 4, a: 3, b: 17, doors: [5, 6], glass: [4, 7], tall: not('varanda'), face: (r, w, h) => { plain(r, w, h, '#cfc3b1'); tiles((x, y, a, b, k) => r(160 + x, y, a, b, k), 64, h); } },
    { id: 'suiteBanho', ax: 'Y', c: 13, a: 4, b: 12, doors: [11], tall: only('bwcSuite'), face: tiles },
    { id: 'suiteF', ax: 'X', c: 12, a: 3, b: 17, doors: [10, 11], tall: not('suite', 'bwcSuite', 'varanda'), face: (r, w, h) => { plain(r, w, h); tiles(r, 112, h); r(166, 14, 40, 26, C.black); r(168, 16, 36, 22, '#efe6d6'); r(174, 22, 12, 12, '#c4562f'); r(184, 19, 14, 10, '#e6a13c'); } },
    { id: 'corredorE', ax: 'Y', c: 10, a: 12, b: 26, doors: [22, 24], tall: only('circ'), face: (r, w, h) => { plain(r, w, h); [[22, '#3f6f78'], [54, '#c4562f'], [86, '#5f8d57'], [118, '#e6a13c']].forEach(([x, k]) => { r(x, 14, 20, 26, C.black); r(x + 1, 15, 18, 24, '#fff6e0'); r(x + 4, 20, 12, 12, k); r(x + 8, 24, 8, 11, dim(k, .3)); }); } },
    { id: 'banhoMF', ax: 'X', c: 15, a: 3, b: 10, doors: [8], tall: only('quartoFilha', 'quarto2', 'circ'), face: (r, w, h) => plain(r, w, h, '#ecd2c8') },
    { id: 'quartoMF', ax: 'X', c: 24, a: 3, b: 10, tall: only('quarto2', 'circ'), face: (r, w, h) => plain(r, w, h, '#c3cbb9') },
    { id: 'socialF', ax: 'X', c: 26, a: 9, b: 12, doors: [11], tall: only('bwcSocial'), face: tiles },
    { id: 'socialD', ax: 'Y', c: 9, a: 26, b: 32, tall: only('bwcSocial'), face: tiles },
    { id: 'escadaE', ax: 'Y', c: 12, a: 25, b: 32, tall: () => false }, { id: 'frente2', ax: 'X', c: 32, a: 3, b: 17, tall: () => false }, { id: 'esquerda2', ax: 'Y', c: 17, a: 2, b: 32, tall: () => false },
    { id: 'guardaV', ax: 'X', c: 2, a: 3, b: 17, rail: 20, tall: () => false }, { id: 'guardaL', ax: 'Y', c: 12, a: 12, b: 23, rail: 20, tall: () => false }, { id: 'guardaF', ax: 'X', c: 23, a: 12, b: 17, rail: 20, tall: () => false },
    { id: 'boxS', ax: 'X', c: 7, a: 14, b: 17, rail: 42, tall: () => false }, { id: 'boxM', ax: 'Y', c: 5, a: 12, b: 14, rail: 42, tall: () => false }, { id: 'boxSo', ax: 'X', c: 30, a: 9, b: 11, rail: 42, tall: () => false }
  ].map(w => { const m = t => t + UP; return w.ax === 'Y' ? { ...w, a: m(w.a), b: m(w.b), doors: w.doors?.map(m), glass: w.glass?.map(m), win: w.win?.map(([p, q, ...z]) => [m(p), m(q), ...z]) } : { ...w, c: m(w.c) }; });
  const WALLS = [
    { id: 'muroD', ax: 'Y', c: 0, a: 0, b: GX, h: 34, tall: () => true, face: (r, w, h) => { r(0, 0, w, h, '#b7ab9a'); for (let y = 8; y < h; y += 9) r(0, y, w, 1, '#a3978a'); } },
    { id: 'muroF', ax: 'X', c: 0, a: 0, b: GY, h: 34, tall: () => true, face: (r, w, h) => { r(0, 0, w, h, '#cabda9'); for (let y = 8; y < h; y += 9) r(0, y, w, 1, '#b4a795'); } },
    { id: 'muroE', ax: 'Y', c: GY, a: 0, b: GX, h: 6, tall: () => false },
    { id: 'direita', ax: 'Y', c: 3, a: 6, b: 23, tall: z => z !== 'corredor', win: [[7, 10, 26, 54], [14, 16, 34, 54], [18, 21, 26, 54]], face: (r, w, h) => { plain(r, w, h); const g = (x0, x1) => (x, y, a, b, k) => r(x + x0, y, a, b, k); darkMarble(g(112), 64, h); } },
    { id: 'servico', ax: 'Y', c: 7, a: 6, b: 17, doors: [6, 15], tall: z => z !== 'servico' && z !== 'lavabo' && z !== 'corredor', face: plain },
    { id: 'tv', ax: 'Y', c: 9, a: 17, b: 28, tall: z => z !== 'escritorio' && z !== 'corredor' && z !== 'garagem', face: (r, w, h) => {
      plain(r, w, h); woodPanel(r, 2, 4, 22, h); r(24, 4, 7, h, '#9fb0ae'); r(25, 4, 2, h, '#c9d8d4'); r(31, 4, 58, h, C.stone);
      const n = seeded(11); for (let i = 0; i < 260; i++) r(31 + n() * 58 | 0, 4 + n() * (h - 4) | 0, 1, 1, n() < .5 ? '#ada08e' : '#c6bbaa'); r(31, 30, 58, 1, '#8f8473');
      r(89, 4, 7, h, '#9fb0ae'); r(90, 4, 2, h, '#c9d8d4'); woodPanel(r, 96, 4, 22, h); r(0, 0, w, 3, C.led);
      r(134, 14, 24, 9, '#f6f3ec'); r(134, 21, 24, 2, '#cfc9bd'); r(136, 20, 20, 1, '#8d8a84');
    } },
    { id: 'fundos', ax: 'X', c: 6, a: 3, b: 17, doors: [10, 11, 12, 13], glass: [9, 14], tall: z => z !== 'deck' && z !== 'corredor' && z !== 'lateral', face: plain },
    { id: 'aparador', ax: 'X', c: 13, a: 7, b: 10, tall: living, face: (r, w, h) => { plain(r, w, h); r(0, 3, w, 14, C.wood); for (let i = 15; i < w; i += 16) r(i, 3, 1, 14, C.gold); r(2, 18, w - 4, 26, '#a8b3ab'); for (let i = 2; i < w - 2; i += 9) r(i, 18, 1, 26, '#d9e2da'); for (let j = 18; j < 44; j += 9) r(2, j, w - 4, 1, '#d9e2da'); r(8, 22, 5, 2, '#f1f5ee'); r(30, 30, 6, 2, '#f1f5ee'); } },
    { id: 'lavaboF', ax: 'X', c: 13, a: 3, b: 7, tall: z => z === 'lavabo' || living(z), face: darkMarble },
    { id: 'escrF', ax: 'X', c: 17, a: 3, b: 9, doors: [8], tall: z => z === 'escritorio', face: (r, w, h) => { plain(r, w, h); r(36, 14, 20, 26, C.black); r(37, 15, 18, 24, '#efe6d6'); r(41, 19, 10, 9, '#c4562f'); r(44, 25, 9, 9, '#3f6f78'); } },
    { id: 'garagemF', ax: 'X', c: 23, a: 0, b: 9, doors: [2], tall: outFront, face: (r, w, h) => { r(0, 0, w, h, '#e3c98c'); r(0, 0, w, 6, C.black); r(0, 6, w, 1, C.led); r(0, h - 4, w, 4, '#8d8373'); } },
    { id: 'entrada', ax: 'X', c: 28, a: 9, b: 12, doors: [10], tall: outFront, face: (r, w, h) => { slats(r, 0, 0, w, h); r(0, 0, w, 5, C.black); } },
    { id: 'escadaD', ax: 'Y', c: 12, a: 28, b: 32, tall: () => false },
    { id: 'escadaF', ax: 'X', c: 32, a: 12, b: 17, tall: outFront, face: (r, w, h) => { r(0, 0, w, h, '#cdbfa9'); r(0, 0, w, 6, C.black); r(0, 6, w, 1, C.led); r(24, 7, 32, h, C.black); r(26, 9, 28, h, '#4b6b74'); r(39, 9, 1, h, C.black); r(26, 34, 28, 1, C.black); r(29, 12, 3, 16, '#7fa0a6'); } },
    { id: 'esquerda', ax: 'Y', c: 17, a: 6, b: 32, tall: z => z === 'lateral', win: [[12, 23, 4, 56]], face: (r, w, h) => { r(0, 0, w, h, '#cdbfa9'); r(0, 0, w, 5, C.black); } },
    { id: 'churras', ax: 'Y', c: 17, a: 2, b: 6, tall: () => false },
    { id: 'portao', ax: 'X', c: 29, a: 17, b: 20, doors: [18], h: 34, tall: outFront, face: (r, w, h) => slats(r, 0, 0, w, h) },
    ...UPPER
  ];

  // the contour is the colour of the piece itself, darker and cooler, lighter where the sun hits (above) and a little see-through: never a black line
  const TRACO = (255 << 24 | parseInt(INK.slice(5, 7), 16) << 16 | parseInt(INK.slice(3, 5), 16) << 8 | parseInt(INK.slice(1, 3), 16)) >>> 0, iguais = new Map(), folhas = [], tracos = new Map(), traco = (v, sol) => { const id = (v & 0xffffff) * 2 + sol; let k = tracos.get(id); if (k === undefined) { const t = sol ? .5 : .36, m = (c, f) => Math.round(c * t + f * (.72 - t) * .9); tracos.set(id, k = ((sol ? 200 : 226) << 24 | m(v >> 16 & 255, 78) << 16 | m(v >> 8 & 255, 42) << 8 | m(v & 255, 43)) >>> 0); } return k; };
  const contorno = (d, W, H, X, i) => i < W * (H - 1) && d[i + W] > 0xffffff ? traco(d[i + W], 1) : i >= W && d[i - W] > 0xffffff ? traco(d[i - W], 0) : X && d[i - 1] > 0xffffff ? traco(d[i - 1], 0) : X < W - 1 && d[i + 1] > 0xffffff ? traco(d[i + 1], 0) : 0;
  // the same contour for a picture that is drawn live, one pixel bigger on each side
  function contorna(img) { const W = img.width + 2, H = img.height + 2, c = cv(W, H), g = c.getContext('2d'); g.drawImage(img, 1, 1); const m = g.getImageData(0, 0, W, H), o = new Uint32Array(m.data.buffer), d = o.slice(); for (let i = 0; i < d.length; i++) if (d[i] <= 0xffffff) o[i] = contorno(d, W, H, i % W, i); g.putImageData(m, 0, 0); return c; }
  function sprite(fp, draw, line, ghost, small) {
    const chave = draw.chave && draw.chave + '|' + fp.slice(0, 5) + (line ? 1 : 0), ja = chave && iguais.get(chave); if (ja) return { ...ja, fp, ghost };
    const torre = fp[2] + fp[5] > (small ? 146 : 226); if (torre) small = false; const W = small ? 80 : 620, H = small ? 200 : torre ? 700 : 500, ox = small ? 40 : 310, oy = small ? 150 : torre ? 430 : 230; // the towers need a taller sheet
    // one sheet of each size is kept to draw on, in plain memory, because every piece is read back once
    const k = small ? 1 : torre ? 2 : 0, big = folhas[k] || cv(W, H), g = big.getContext('2d', { willReadFrequently: true }); folhas[k] = null; big.width = W; draw(new Pen(big, ox, oy));
    const d = new Uint32Array(g.getImageData(0, 0, W, H).data.buffer); folhas[k] = big; let a = W, b = H, c = 0, e = 0;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) if (d[i] > 0xffffff) { if (x < a) a = x; if (y < b) b = y; if (x >= c) c = x + 1; e = y + 1; }
    if (line && c) { a = Math.max(0, a - 1); b = Math.max(0, b - 1); c = Math.min(W, c + 1); e = Math.min(H, e + 1); }
    const w = Math.max(1, c - a), h = Math.max(1, e - b), img = cv(w, h), q = img.getContext('2d'), m = q.createImageData(w, h), o = new Uint32Array(m.data.buffer), cheio = i => d[i] > 0xffffff, cor = i => cheio(i) && d[i] !== TRACO ? d[i] : 0, muda = [];
    // black lines drawn inside a piece also take the dark tone of the colour beside them
    if (c) for (let y = b; y < b + h; y++) for (let x = a, i = y * W + a; x < a + w; x++, i++) if (d[i] === TRACO) { const v = y && cor(i - W) || x < W - 1 && cor(i + 1) || x && cor(i - 1) || y < H - 1 && cor(i + W); if (v) muda.push(i, tracoDe(v)); }
    for (let k = 0; k < muda.length; k += 2) d[muda[k]] = muda[k + 1];
    if (c) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = x + a, i = (y + b) * W + X; o[y * w + x] = cheio(i) ? d[i] : line ? contorno(d, W, H, X, i) : 0; }
    q.putImageData(m, 0, 0); const r = { fp, img, dx: a - ox, dy: b - oy, ghost }; if (chave) iguais.set(chave, r); return r;
  }
  function buildWalls(WALLS = Casa.WALLS) {
    const out = [], cap = '#2b2a2c';
    WALLS.forEach(w => {
      const H = w.h || WALL, n = w.b - w.a, Y = w.ax === 'Y';
      const face = w.face && art(n * 16, H, (r, g) => { w.face(r, n * 16, H); (w.win || []).forEach(([p, q, z0, z1]) => { const x = (p - w.a) * 16, l = (q - p) * 16; r(x, H - z1, l, z1 - z0, C.black); g.clearRect(x + 1, H - z1 + 1, l - 2, z1 - z0 - 2); r(x + 1, H - z1 + 1, l - 2, z1 - z0 - 2, C.glass); for (let k = 32; k < l; k += 32) r(x + k, H - z1, 1, z1 - z0, C.black); r(x + 4, H - z1 + 3, 2, Math.min(12, z1 - z0 - 6), 'rgba(255,255,255,.5)'); }); });
      for (let i = 0; i < n; i++) {
        const t = w.a + i, door = (w.doors || []).includes(t), win = (w.win || []).find(q => t >= q[0] && t < q[1]);
        const at = Y ? [t, w.c - T, 1, T] : [w.c - T, t, T, 1];
        const seg = (z0, h, fn, tall) => out.push({ ...sprite([0, 0, z0, at[2], at[3], h], fn, false, undefined, true), x: at[0], y: at[1], wall: w, tall });
        const stubH = w.h && !w.face ? w.h : 5, col = w.face ? '#9c907f' : '#a79b8a';
        const pane = (w.glass || []).includes(t);
        if (w.rail) { seg(0, w.rail, p => { const e = (u0, u1, z0, z1, k) => p.quad(Y ? [[u0, T, z0], [u1, T, z0], [u1, T, z1], [u0, T, z1]] : [[T, u0, z0], [T, u1, z0], [T, u1, z1], [T, u0, z1]], k); p.box(0, 0, 0, at[2], at[3], 2, '#8d8373', '#a79b8a'); e(0, 1, 2, w.rail, C.glass); e(.2, .3, 5, w.rail - 4, 'rgba(255,255,255,.4)'); e(0, 1, w.rail - 2, w.rail, w.rail > 30 ? '#c9d8d4' : C.black); e(0, .06, 2, w.rail, w.rail > 30 ? '#c9d8d4' : C.black); }, 0); continue; }
        if (!door) seg(0, stubH, p => p.box(0, 0, 0, at[2], at[3], stubH, col, cap), 0);
        if (!w.face) continue;
        const slice = art(16, H, (r, g) => g.drawImage(face, -i * 16, 0)), top = [0, 0, H], pos = Y ? [0, T, H] : [T, 0, H];
        const draw = (p, z0) => {
          if (!win) p.box(0, 0, z0, at[2], at[3], H - z0, C.wall2, '#f1e9dc');
          else { p.box(0, 0, 0, at[2], at[3], win[2], C.wall2); p.box(0, 0, win[3], at[2], at[3], H - win[3], C.wall2, '#f1e9dc'); }
          // art columns run away from the corner for 'y' faces and are flipped by decal() for 'x' faces
          const s = z0 ? art(16, H - z0, (r, g) => g.drawImage(slice, 0, 0)) : slice;
          p.decal(pos, Y ? 'y' : 'x', Y ? s : art(16, s.height, (r, g) => { g.translate(16, 0); g.scale(-1, 1); g.drawImage(s, 0, 0); }));
        };
        if (door || pane) {
          const lz = Math.min(48, H - 6);
          if (H > 40) seg(lz, H - lz, p => { draw(p, lz); p.quad(Y ? [[0, T, lz], [1, T, lz], [1, T, lz + 2], [0, T, lz + 2]] : [[T, 0, lz], [T, 1, lz], [T, 1, lz + 2], [T, 0, lz + 2]], C.black); }, 1);
          // dark jambs where the opening meets the wall, so a doorway reads as one
          const open = v => (w.doors || []).includes(v) || (w.glass || []).includes(v), jamb = [[t - 1, 0, .07], [t + 1, .93, 1]].filter(q => !open(q[0]));
          if (door && H > 40 && jamb.length) seg(0, lz, p => jamb.forEach(([, a, b]) => p.quad(Y ? [[a, T, 0], [b, T, 0], [b, T, lz], [a, T, lz]] : [[T, a, 0], [T, b, 0], [T, b, lz], [T, a, lz]], C.black)), 1);
          if (pane) seg(0, lz, p => { const q = (y0, y1, z0, z1, k) => p.quad(Y ? [[y0, T, z0], [y1, T, z0], [y1, T, z1], [y0, T, z1]] : [[T, y0, z0], [T, y1, z0], [T, y1, z1], [T, y0, z1]], k); q(0, 1, 0, lz, C.glass); q(.3, .42, 14, 40, 'rgba(255,255,255,.4)'); q(0, .07, 0, lz, C.black); q(.93, 1, 0, lz, C.black); q(0, 1, 0, 2, C.black); }, 1);
        } else seg(0, H, p => draw(p, 0), 1);
      }
    });
    return out;
  }

  /* ---------- floor ---------- */
  function floorColor(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y), n = ((tx * 73 + ty * 151) % 17) / 17, f = (v, m = 1) => ((v % m) + m) % m;
    const wood = (u, v) => { const r = Math.floor(v * 3), s = f(r * .37 + u, 2); return f(v * 3) < .12 || s < .05 ? '#a06f4c' : ['#c4916a', '#cc9b74', '#bd8a62'][(r * 7 + Math.floor(r * .37 + u) * 3) % 3 | 0]; };
    const grass = () => Piso.relva(x - 119, y - 20);
    const conc = k => f(x, 2) < .05 || f(y, 2) < .05 ? '#99968f' : mix(k, '#8f8c86', n * .18);
    const z = zone(tx, ty);
    if (z === 'deck') { if (y > 6.9 && x < 6) return wood(x, y); return x < 2.2 || y < 1.1 ? grass() : conc('#c0bcb3'); }
    if (z === 'corredor') return y < 1.1 ? grass() : conc('#c0bcb3');
    if (z === 'lateral') { if (x > 5.7 && x < 9.4) return wood(x, y); const s = f(x - 9.7, 2.2); return x > 9.7 && s < 1.95 && y > 17.35 && y < 19.4 ? wood(y, x) : grass(); }
    if (z === 'garagem' || (z === 'frente' && y < 9)) { if (x < 32.5) return conc('#cbc6bb'); const a = f(x * 2 + (Math.floor(y * 3) % 2) * .5), b = f(y * 3); return a < .1 || b < .14 ? '#958275' : ['#b7a595', '#ad9a8a', '#bfae9f'][(Math.floor(x * 2) * 5 + Math.floor(y * 3) * 3) % 3]; }
    if (z === 'frente') { if (y < 12 && x < 32) return conc('#cbc6bb'); if (x > 32.1 && f(x - 32.1, 2) < 1.75 && y > 9.35 && y < 11.8) return f(x - 32.1, 2) > 1.62 ? '#f0b45c' : '#3b3f47'; if ((x - 36.5) ** 2 + (y - 15.5) ** 2 < 2.2) return n > .5 || f(x * 5) < .4 ? '#efe9dc' : '#d8d0c0'; return grass(); }
    if (z === 'lavabo') { const h = f(x * .7 + y * .4 + Math.sin(y * 3) * .1, 1.3); return f(x, 2) < .05 || f(y, 2) < .05 ? '#cfc6b8' : h < .05 ? C.vein : '#ece5d9'; }
    // living rug
    if (x > 17.5 && x < 24.5 && y > 10.4 && y < 16.6) { const e = Math.min(x - 17.5, y - 10.4, 24.5 - x, 16.6 - y); if (e < .12) return '#c9bda8'; return e > .5 && e < .62 ? '#b7a88f' : f(x * 4 + y * 4) < .5 ? '#efe7d8' : '#e8dfce'; }
    // large porcelain tiles
    if (f(x, 2) < .06 || f(y, 2) < .06) return '#a89b87';
    const c = Math.sin(x * 1.7 + Math.sin(y * 1.1) * 2) + Math.sin(y * 2.3 + x * .6), h = Math.sin(x * 12.9 + y * 78.2) * 43758.5, k = h - Math.floor(h); return c + k * .8 > 1.3 ? '#cbbda5' : c + k * .8 < -.9 ? '#bbac95' : '#c3b59d';
  }
  // null = open to the room below
  function floorUp(x, y) {
    const f = (v, m = 1) => ((v % m) + m) % m, z = zoneUp(Math.floor(x), Math.floor(y)), n = Math.sin(x * 12.9 + y * 78.2) * 43758.5, k = n - Math.floor(n);
    if (z === 'vao' || (x > 25 && y > 12)) return null;
    if (z === 'varanda') return f(x * 3) < .1 ? '#7d7a75' : k < .15 ? '#a5a29b' : '#9c9992';
    if (z.startsWith('bwc')) { const wet = z === 'bwcSuite' ? x < 7 && y > 14 : z === 'bwcFilha' ? y < 5 : x > 30; if (wet) return f(x * 2) < .1 || f(y * 2) < .1 ? '#8f8577' : '#a99e8e'; return f(x) < .06 || f(y) < .06 ? '#cfc6b8' : f(x * .7 + y * .4 + Math.sin(y * 3) * .1, 1.3) < .05 ? C.vein : '#ece5d9'; }
    const rug = (a, b, c, d, k1, k2, k3) => { if (x < a || y < b || x > c || y > d) return null; const e = Math.min(x - a, y - b, c - x, d - y); return e < .1 ? k3 : e > .35 && e < .47 ? k3 : f(x * 4 + y * 4) < .5 ? k1 : k2; };
    const r = z === 'suite' ? rug(4.5, 3, 9.7, 9, '#efe7d8', '#e8dfce', '#b7a88f') : z === 'quartoFilha' ? rug(16.3, 3, 22.3, 8.4, '#f0d9d2', '#ead0c8', '#c98a84') : z === 'quarto2' ? rug(26.2, 3, 31.2, 8.2, '#dfe3d4', '#d6dbc9', '#8ea57c') : null; if (r) return r;
    if (z === 'circ') return f(x, 2) < .06 || f(y, 2) < .06 ? '#a89b87' : k > .9 ? '#cbbda5' : '#c3b59d';
    const p = Math.floor(y * 3), s = f(p * .37 + x, 2); return f(y * 3) < .12 || s < .04 ? '#8d5f40' : ['#b58059', '#bd8a62', '#ae7851'][(p * 7 + Math.floor(p * .37 + x)) % 3];
  }
  const SCENE = { w: 1600, h: 980, ox: 340, oy: 156 };
  // guarda: the ground without the furniture is kept, so that arranging the house (lar.js) does not paint every tile again
  let chao0 = null; function bakeFloor(guarda) {
    const c = cv(SCENE.w, SCENE.h), p = new Pen(c, SCENE.ox, SCENE.oy);
    if (chao0) c.getContext('2d').drawImage(chao0, 0, 0); else { chaoVazio(p); if (guarda) { chao0 = cv(SCENE.w, SCENE.h); chao0.getContext('2d').drawImage(c, 0, 0); } }
    ITEMS.forEach(i => { if (i.copa && isle(i.x) === 0) { const [a, b] = p.pt(i.x + .5, i.y + .5).map(Math.round); p.oval(a + 5, b + 2, i.copa, i.copa * .42, 'rgba(26,38,62,.24)'); } else if (!i.noShadow && isle(i.x) === 0) p.flat(i.x + .1, i.y + .14, i.w + .12, i.d + .06, 0, 'rgba(42,35,80,.2)'); });
    WALLS.forEach(w => { if (wallIsle(w)) return; const s = 'rgba(42,35,80,.16)'; for (let t = w.a; t < w.b; t++) if (!(w.doors || []).includes(t)) w.ax === 'Y' ? p.flat(t, w.c, 1, .3, 0, s) : p.flat(w.c, t, .3, 1, 0, s); });
    return outline(c, INK);
  }
  function chaoVazio(p) {
    p.box(-.3, -.3, -14, GX + .6, GY + .6, 8, '#7a5b46'); p.box(-.3, -.3, -6, GX + .6, GY + .6, 6, '#8f8b84');
    for (let sy = 0; sy < (GX + GY) * 8; sy++) for (let sx = -GY * 16; sx < GX * 16; sx++) { const a = (sx + .5) / 16, b = (sy + .5) / 8, x = (a + b) / 2, y = (b - a) / 2; if (x >= 0 && y >= 0 && x < GX && y < GY) p.px(SCENE.ox + sx, SCENE.oy + sy, 1, 1, floorColor(x, y)); }
    // sun coming through the glass
    [[7, 10], [7.2, 13]].forEach(([x, y]) => p.quad([[x, y, 0], [x, y + 1.6, 0], [x + 1.6, y + 2.2, 0], [x + 1.6, y + .6, 0]], 'rgba(255,246,214,.35)'));
  }
  // Sheet of a place added by juntar(): slab, floor pixel by pixel, soft shadows
  // canvas of an island: the others share the size of the house, the small ones save memory
  const sizeOf = n => { const L = n > 1 && PLACES[n]; return L ? { w: SCENE.ox + L.rect[2] * 16 + 24, h: SCENE.oy + (L.rect[2] + L.rect[3]) * 8 + 40 } : SCENE; };
  const forget = n => ITEMS.forEach(i => { if (isle(i.x) === n) for (const k in spriteCache) if (k.startsWith(i.id + '|')) delete spriteCache[k]; });
  // borda(n, x, y): colour lent by the neighbour at the edge of a piece of the big map (terras.js), or null
  const hooks = { borda: null, limpa: null }, RGB = {}, tinta = c => RGB[c] ??= /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(c) ? ((c.length > 7 ? parseInt(c.slice(7, 9), 16) : 255) << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0 : 0;
  // painted a few rows at a time, so that walking does not stop; the last value is the finished sheet
  function* bakeSteps(n) {
    const S = sizeOf(n), c = cv(S.w, S.h), p = new Pen(c, SCENE.ox, SCENE.oy), L = PLACES[n], [x0, y0, x1, y1] = L.rect, o = n * UP, W = (x1 - y0 - x0 + y1) * 16, X0 = (x0 - y1) * 16, R = 8, img = new ImageData(W, R), px = new Uint32Array(img.data.buffer), folha = L.solta ? c : cv(W, (x1 + y1 - x0 - y0) * 8), q = folha.getContext('2d'), [fx, fy] = L.solta ? [SCENE.ox + X0, SCENE.oy] : [0, -(x0 + y0) * 8]; // rows go straight to a sheet that is never reused: Safari may copy a canvas late. solta: joins other pieces, so no slab and no outline
    if (!L.solta) { p.box(x0 - .3, y0 - .3, -14, x1 - x0 + .6, y1 - y0 + .6, 8, L.slab?.[0] || '#7a5b46'); p.box(x0 - .3, y0 - .3, -6, x1 - x0 + .6, y1 - y0 + .6, 6, L.slab?.[1] || '#8f8b84'); }
    for (let s0 = (x0 + y0) * 8; s0 < (x1 + y1) * 8; s0 += R) { px.fill(0);
      for (let j = 0; j < R; j++) for (let i = 0; i < W; i++) { const a = (i + X0 + .5) / 16, b = (s0 + j + .5) / 8, x = (a + b) / 2, y = (b - a) / 2; if (x < x0 || y < y0 || x >= x1 || y >= y1) continue; const k = L.solta && hooks.borda?.(n, x, y) || L.floor(x, y); if (k) px[j * W + i] = tinta(k); }
      q.putImageData(img, fx, fy + s0); yield; }
    if (folha !== c) c.getContext('2d').drawImage(folha, SCENE.ox + X0, SCENE.oy + (x0 + y0) * 8);
    ITEMS.forEach(i => { if (i.copa && isle(i.x) === n) { const [a, b] = p.pt(i.x - o + .5, i.y + .5).map(Math.round); p.oval(a + 5, b + 2, i.copa, i.copa * .42, 'rgba(26,38,62,.24)'); } else if (!i.noShadow && isle(i.x) === n) p.flat(i.x - o + .1, i.y + .14, i.w + .12, i.d + .06, 0, 'rgba(42,35,80,.2)'); });
    WALLS.forEach(w => { if (wallIsle(w) !== n) return; const Y = w.ax === 'Y'; for (let t = w.a; t < w.b; t++) if (!(w.doors || []).includes(t)) Y ? p.flat(t - o, w.c, 1, .3, 0, 'rgba(42,35,80,.16)') : p.flat(w.c - o, t, .3, 1, 0, 'rgba(42,35,80,.16)'); });
    return L.solta ? c : outline(c, INK);
  }
  const bakePlace = n => { const g = bakeSteps(n); for (;;) { const r = g.next(); if (r.done) return r.value; } };
  // Upper floor sheet: the ground floor seen from above, one storey down, then the building with the two openings cut out
  function bakeUpper(ground, walls) {
    const DROP = 70, w = SCENE.w, h = SCENE.h, below = cv(w, h), b = below.getContext('2d'), list = [];
    walls.forEach(s => { if (!wallIsle(s.wall) && (!s.tall || s.wall.tall('estar'))) list.push(s); }); ITEMS.forEach(i => { if (!isle(i.x)) itemSprites(i, false, 0).forEach(s => list.push(place(s))); });
    b.drawImage(ground, 0, DROP); const seen = new Set(), hits = (p, q) => p.sx < q.sx + q.img.width && q.sx < p.sx + p.img.width && p.sy < q.sy + q.img.height && q.sy < p.sy + p.img.height;
    const visit = s => { if (seen.has(s)) return; seen.add(s); list.forEach(q => { if (q !== s && !seen.has(q) && hits(s, q) && order(q.box, s.box) < 0) visit(q); }); b.drawImage(s.img, s.sx, s.sy + DROP); }; list.forEach(visit);
    const c = cv(w, h), g = c.getContext('2d'), p = new Pen(c, SCENE.ox, SCENE.oy); g.drawImage(below, 0, 0); g.globalCompositeOperation = 'source-atop'; p.px(0, 0, w, h, 'rgba(150,185,200,.36)'); g.globalCompositeOperation = 'source-over';
    p.box(32, .35, -20, 2.6, 11.5, 10, '#8f8b84', '#6da159'); for (let i = 0; i < 4; i++) p.flat(22.9 + i * 2.2, .4, 1.95, 2.3, -14, 'rgba(190,225,232,.6)');
    p.box(2, 3, -9, 2, 14, 9, '#b7ab9a'); p.box(4, 3, -DROP, 28, 14, DROP, '#cdbfa9');
    const side = (a, e, z0, z1, k) => p.quad([[a, 17, z0], [e, 17, z0], [e, 17, z1], [a, 17, z1]], k), front = (a, e, z0, z1, k) => p.quad([[32, a, z0], [32, e, z0], [32, e, z1], [32, a, z1]], k);
    side(4, 32, -8, -6, '#a79b8a'); front(3, 17, -8, -6, '#8d8373'); side(12.3, 22.7, -66, -10, C.black); for (let i = 0; i < 5; i++) side(12.45 + i * 2.05, 14.35 + i * 2.05, -64, -12, '#5d7f88'); for (let i = 0; i < 5; i++) side(12.8 + i * 2.05, 13.1 + i * 2.05, -56, -22, '#8fb0b4');
    front(3.3, 8.8, -70, -22, '#2b2a2c'); front(9.6, 11.7, -70, -18, C.wood); front(13, 16, -52, -14, C.black); front(13.15, 15.85, -50, -16, '#4b6b74');
    for (let sy = 0; sy < (GX + GY) * 8; sy++) for (let sx = -GY * 16; sx < GX * 16; sx++) { const a = (sx + .5) / 16, e = (sy + .5) / 8, x = (a + e) / 2, y = (e - a) / 2; if (x < 2 || y < 3 || x >= 32 || y >= 17) continue; const k = floorUp(x, y); if (k) p.px(SCENE.ox + sx, SCENE.oy + sy, 1, 1, k); }
    const hole = (x, y, X, Y, fn) => { g.save(); g.beginPath(); [[x, y], [X, y], [X, Y], [x, Y]].forEach((q, i) => { const a = p.pt(...q); i ? g.lineTo(...a) : g.moveTo(...a); }); g.closePath(); g.clip(); fn(); g.restore(); };
    hole(12, 12, 23, 17, () => { p.px(0, 0, w, h, '#b7ab9a'); g.drawImage(below, 0, 0); p.px(0, 0, w, h, 'rgba(42,35,80,.12)'); p.quad([[12, 12, -9], [23, 12, -9], [23, 12, 0], [12, 12, 0]], '#e9dfcd'); p.quad([[12, 12, -9], [12, 17, -9], [12, 17, 0], [12, 12, 0]], '#d2c6b2'); });
    hole(25, 12, 32, 17, () => {
      p.px(0, 0, w, h, '#5d5349'); p.quad([[25, 12, -60], [32, 12, -60], [32, 12, 0], [25, 12, 0]], '#cdbfa9'); p.flat(29.8, 12.2, 2.2, 4.8, -36, C.wood);
      for (let i = 5; i >= 0; i--) p.box(25.3 + (5 - i) * .75, 12.25, -60, .75, 2, (5 - i) * 4 + 1, '#b7aa97', C.wood);
      p.quad([[25, 14.4, -36], [25, 17, -36], [25, 17, 0], [25, 14.4, 0]], '#d9cebc'); for (let i = 0; i < 7; i++) { const x = 25 + i * .7, z = -5 * (i + 1); p.quad([[x, 14.4, z], [x, 17, z], [x, 17, z + 5], [x, 14.4, z + 5]], '#efe6d6'); p.flat(x, 14.4, .7, 2.6, z, i % 2 ? C.wood : '#96543a'); }
    });
    ITEMS.forEach(i => { if (!i.noShadow && isle(i.x) === 1) p.flat(i.x - UP + .1, i.y + .14, i.w + .1, i.d + .06, 0, 'rgba(42,35,80,.2)'); });
    UPPER.forEach(q => { const Y = q.ax === 'Y', o = Y ? UP : 0; for (let t = q.a; t < q.b; t++) if (!(q.doors || []).includes(t) && !['guardaL', 'esquerda2', 'frente2', 'escadaE'].includes(q.id)) Y ? p.flat(t - o, q.c, 1, .3, 0, 'rgba(42,35,80,.16)') : p.flat(q.c - UP, t, .3, 1, 0, 'rgba(42,35,80,.16)'); });
    return outline(c, INK);
  }

  /* ---------- furniture ---------- */
  // cabinet front with shaker doors and brass pulls
  const cab = (w, h, n, o = {}) => art(w, h, r => {
    const col = o.col || C.taupe; r(0, 0, w, h, dim(col, .5)); r(0, h - 2, w, 2, '#4b4540');
    for (let i = 0; i < n; i++) { const x = Math.round(i * w / n), W = Math.round((i + 1) * w / n) - x; if (o.wine === i) { r(x, 0, W, h - 2, '#b0683f'); for (let a = x + 1; a < x + W - 2; a += 4) for (let b = 1; b < h - 4; b += 4) { r(a, b, 3, 3, '#3a1f18'); if ((a + b) % 3) r(a + 1, b + 1, 1, 1, '#8fb08a'); } continue; }
      if (o.open === i) { r(x + 1, 1, W - 2, h - 4, '#2d2b2d'); continue; }
      const rows = o.rows?.[i] || 1; for (let j = 0; j < rows; j++) { const y = Math.round(j * (h - 2) / rows), H = Math.round((j + 1) * (h - 2) / rows) - y; r(x + 1, y + 1, W - 1, H - 1, col); r(x + 1, y + 1, W - 1, 1, lit(col)); if (W > 7 && H > 7) { r(x + 3, y + 3, W - 5, 1, dim(col, .3)); r(x + 3, y + 3, 1, H - 5, dim(col, .3)); } rows > 1 ? r(x + (W >> 1) - 2, y + 2, 5, 1, C.gold) : r(i % 2 ? x + 2 : x + W - 2, y + 3, 1, Math.max(3, H * .45 | 0), C.gold); } }
  });
  const base = (p, x, y, w, d, h, side, front) => { p.box(x, y, 0, w, d, h, C.taupe); side === 'y' ? p.decal([x, y + d, h], 'y', front) : p.decal([x + w, y, h], 'x', front); };
  const P = (fp, draw, ghost) => ({ fp, draw, ghost });
  function chair(dir, col, metal = C.gold) {
    const back = { px: [.12, .14, .14, .72], nx: [.76, .14, .14, .72], py: [.14, .12, .72, .14], ny: [.14, .76, .72, .14] }[dir];
    return [P([.14, .14, 0, .72, .72, 9], p => { [[.16, .16], [.76, .16], [.16, .76], [.76, .76]].forEach(q => p.box(q[0], q[1], 0, .08, .08, 7, metal)); p.box(.14, .14, 6, .72, .72, 3, col); }), P([back[0], back[1], 9, back[2], back[3], 14], p => { p.box(back[0], back[1], 8, back[2], back[3], 14, col); })];
  }
  const pot = (p, x, y, c, h = 9) => { p.cyl(x, y, 0, 7, h, c, '#4a3328'); return p.pt(x, y, h); };
  const plant = (c, tall) => [P([.2, .2, 0, .6, .6, tall ? 46 : 28], p => { const [x, y] = pot(p, .5, .5, c); const L = tall ? [[-15, -22], [14, -24], [-9, -32], [9, -34], [-17, -10], [16, -9], [0, -36]] : [[-10, -12], [10, -13], [-5, -20], [6, -19], [0, -23]]; L.forEach(([a, b], i) => p.leaf(x, y, x + a, y + b, 3.5, i % 2 ? '#3f7a4f' : '#558f5a')); })];
  const roundTable = (r, h, col, top) => p => { p.cyl(1, 1, 0, Math.round(r * .4), 2, C.gold); p.cyl(1, 1, 2, 3, h - 4, C.gold); p.cyl(1, 1, h - 2, r, 2, col, top); };
  const laptop = (x, on) => p => { p.box(x, .18, 16, .62, .42, 1, '#c9ccd2'); p.quad([[x, .16, 17], [x + .62, .16, 17], [x + .62, .16, 27], [x, .16, 27]], INK); p.quad([[x + .05, .17, 18], [x + .57, .17, 18], [x + .57, .17, 26], [x + .05, .17, 26]], on ? '#8fe0d0' : '#4d7f94'); };

  // tap standing at (x, y): the spout reaches toward `to` ('nx', 'px', 'ny'), over the bowl and away from the wall or the far edge
  const tap = (p, x, y, z, to, h, on) => { const [a, b] = p.pt(x, y, z), [i, j] = { nx: [-1, -.5], px: [1, .5], ny: [1, -.5] }[to], n = h > 9 ? 7 : 5; p.px(a, b - h, 2, h, '#767c87'); for (let k = 0; k < n; k++) p.px(a + i * k, b - h - 1 + Math.trunc(j * k), 2, 2, '#9aa0aa'); const X = a + i * (n - 1), Y = b - h + 1 + Math.trunc(j * (n - 1)); p.px(X, Y, 2, 2, '#767c87'); if (on) p.px(X, Y + 2, 1, h - 2, '#bfe9f5'); };

  // id, footprint in tiles, parts(state, frame). seats: tile, facing, seat height, offset. use: where to stand and which way to look.
  const I = (id, x, y, w, d, parts, o = {}) => ({ id, x, y, w, d, parts, ...o });
  const seat = (x, y, dir, z = 9, ox = .5, oy = .5) => ({ x, y, dir, z, ox, oy });
  // a log to sit on, for two, with a plaid blanket thrown over one end
  const LOG = (id, x, y, dir, manta) => { const Y = dir[1] === 'y', w = Y ? 2 : 1, d = Y ? 1 : 2, B = (p, u, l, a, h, z, H, ...c) => Y ? p.box(u, a, z, l, h, H, ...c) : p.box(a, u, z, h, l, H, ...c), F = (p, u, l, a, h, z, c) => Y ? p.flat(u, a, l, h, z, c) : p.flat(a, u, h, l, z, c);
    return I(id, x, y, w, d, () => [P([.05, .1, 0, w - .1, d - .15, 11], p => {
      B(p, .06, 1.88, .26, .48, 0, 9, '#7a5638', '#a67c52'); for (const [u, a, l] of [[.2, .36, .5], [.9, .5, .7], [1.2, .32, .4], [.4, .62, .3]]) F(p, u, l, a, .03, 9, '#8a6242');
      const [a, b] = Y ? p.pt(1.94, .5, 4) : p.pt(.5, 1.94, 4); p.oval(a, b, 5, 5, '#5f4129'); p.oval(a, b, 4, 4, '#dcbb8c'); p.oval(a, b, 2, 2, '#b08a5e'); p.px(a - 1, b - 1, 1, 1, '#8a6242');
      if (manta) {
        const Q = (u, l, z, H, c) => { const q = (v, h) => Y ? [v, .785, h] : [.785, v, h]; p.quad([q(u, z), q(u + l, z), q(u + l, z + H), q(u, z + H)], c); };
        B(p, .28, .8, .22, .56, 2, 8, manta, lit(manta, .12)); [.42, .8].forEach(u => { F(p, u, .07, .22, .56, 10, '#f3e3c3'); Q(u, .07, 2, 8, '#cdbb9c'); }); [.36, .6].forEach(q => F(p, .28, .8, q, .05, 10, '#f3e3c3')); Q(.28, .8, 5, 1, '#cdbb9c');
      }
    })], { label: 'Tronco', verb: 'Sentar', seats: [0, 1].map(i => seat(x + (Y ? i : 0), y + (Y ? 0 : i), dir, manta && !i ? 11 : 9)) }); };
  const CHAIR = (id, x, y, dir, col, m) => I(id, x, y, 1, 1, () => chair(dir, col, m), { label: 'Cadeira', verb: 'Sentar', soft: true, seats: [seat(x, y, dir)] });
  // upper floor pieces
  const U = (id, x, ...r) => I(id, x + UP, ...r), up = l => l.map(([x, y, d]) => [x + UP, y, d]);
  const bed = (id, x, w, quilt, fold, head) => U(id, x, 3, w, 4, () => [P([.05, 0, 0, w - .1, .22, 27], p => p.box(.05, 0, 0, w - .1, .2, 27, head)), P([.1, .22, 0, w - .2, 3.7, 12], p => {
    p.box(.15, .25, 0, w - .3, 3.6, 5, head); p.box(.1, .22, 5, w - .2, 3.7, 6, '#efe9dd', '#fffaf0'); p.box(.06, 1.5, 5, w - .12, 2.46, 7, quilt); p.flat(.06, 1.5, w - .12, .55, 12, fold); for (let i = 1; i < w * 2; i++) p.quad([[i / 2, 2.1, 12], [i / 2 + .05, 2.1, 12], [i / 2 + .05, 3.9, 12], [i / 2, 3.9, 12]], dim(quilt, .1));
    const n = 2, l = (w - .6) / n; for (let i = 0; i < n; i++) p.box(.25 + i * (l + .1), .35, 11, l, .75, 4, '#fbf6ea', '#ffffff'); p.box(w / 2 - .45, .85, 11, .9, .4, 5, fold);
  })], { label: 'Cama', verb: 'Descansar', sleep: true, seats: [seat(x + UP + w - 1, 5, 'px', 12, .75), seat(x + UP, 5, 'nx', 12, .25)],
    // lying down: the head goes to the middle of a pillow, the quilt covers the rest
    lie: [1, 0].map(i => { const l = (w - .6) / 2; return { ...seat(x + UP + (i ? w - 1 : 0), 5, 'py', 15, .25 + l / 2 + i * (l + .1) - (i ? w - 1 : 0), -1.28), lie: quilt }; }) });
  const lamp = (id, x, where) => U(id, x, 3, 1, 1, on => [P([.1, .05, 0, .8, .75, 34], p => { p.box(.1, .05, 0, .8, .75, 12, C.wood, '#a8623f'); p.quad([[.3, .81, 6], [.7, .81, 6], [.7, .81, 7], [.3, .81, 7]], C.gold); p.cyl(.5, .4, 12, 3, 2, C.gold); p.cyl(.5, .4, 14, 1, 6, C.gold); const [a, b] = p.pt(.5, .4, 19); p.fill([[a - 4, b - 9], [a + 4, b - 9], [a + 7, b], [a - 7, b]], on ? '#ffe7a8' : '#e4d8c3'); p.oval(a, b, 7, 2, on ? '#fff8e0' : '#b8a98f'); })], { label: 'Abajur', verb: ['Acender', 'Apagar'], use: up(where), say: ['Luzinha acesa.', 'Luzinha apagada.'] });
  const closet = (id, x, y, w, d, seed, where) => U(id, x, y, w, d, () => [P([.05, .05, 0, w - .3, d - .3, 24], p => { p.box(.05, .05, 0, w - .3, d - .3, 22, C.taupe); p.flat(.15, .15, w - .5, d - .5, 22, '#3a302c'); const n = seeded(seed), k = ['#c4562f', '#3f6f78', '#efe6d6', '#e6a13c', '#5f8d57', '#c98a84', '#35557a'], long = w > d; for (let t = .25; t < (long ? w : d) - .4; t += .22) long ? p.box(t, .25, 16, .12, .5, 6, k[n() * 7 | 0]) : p.box(.25, t, 16, .5, .12, 6, k[n() * 7 | 0]); })], { label: 'Closet', verb: 'Olhar', use: up(where), look: true });
  const wc = (id, x, y, dir) => U(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 9], p => { const b = { px: [.05, .2, .2, .6], ny: [.2, .75, .6, .2], py: [.2, .05, .6, .2] }[dir], c = { px: [.55, .5], ny: [.5, .42], py: [.5, .55] }[dir]; if (dir !== 'ny') p.box(b[0], b[1], 0, b[2], b[3], 13, '#efeae2'); p.cyl(...c, 0, 5, 7, '#efeae2'); p.cyl(...c, 7, 8, 2, '#ffffff'); if (dir === 'ny') p.box(b[0], b[1], 0, b[2], b[3], 13, '#efeae2'); })], { label: 'Vaso', verb: 'Sentar', seats: [seat(x + UP, y, dir, 9, dir === 'px' ? .58 : .5, dir === 'ny' ? .42 : .5)] });
  const shower = (id, x, y, w, d, side, where, hide) => U(id, x, y, w, d, (on, f) => (side === 'x' ? Array.from({ length: d }, (_, i) => [.06, i + .5]) : [[.5, .06]]).map(([a, b]) => P([a - .05, b - .05, 0, .5, .5, 48], p => { const [u, v] = p.pt(a, b, 8), k = side === 'x' ? 1 : -1; p.px(u, v - 36, 2, 36, '#9aa0aa'); p.px(k > 0 ? u : u - 8, v - 36, 10, 2, '#c3c7cc'); const hx = k > 0 ? u + 9 : u - 8; p.oval(hx, v - 32, 5, 2, '#c3c7cc'); p.px(u - 1, v - 14, 4, 3, C.gold); if (on) for (let i = -4; i < 5; i += 2) for (let j = 0; j < 6; j++) p.px(hx + i, v - 28 + j * 6 + (i + f * 2 + 8) % 5, 1, 3, '#bfe9f5'); }, hide)), { label: 'Chuveiro', verb: ['Abrir', 'Fechar'], anim: 4, noShadow: true, use: up(where), say: ['Água quentinha!', 'Chuveiro fechado.'] });
  const sink = (id, x, y, w, d, side, bowls, where, hide) => U(id, x, y, w, d, on => { const L = side === 'x' ? [.9, d - .1] : [w - .1, .85]; return [P([0, 0, 0, L[0], L[1], 17], p => { base(p, .02, .05, L[0] - .08, L[1] - .1, 12, side === 'x' ? 'x' : 'y', cab(Math.round((side === 'x' ? L[1] : L[0]) * 16) - 2, 12, 2 * bowls.length)); p.box(0, 0, 11, L[0], L[1], 4, C.marble); p.marble(0, 0, L[0], L[1], 15, id.length * 5); bowls.forEach(t => { const [a, b, u, v] = side === 'x' ? [.28, t, .45, .8] : [t, .28, .8, .42]; p.flat(a, b, u, v, 15, '#b8ab98'); p.flat(a + .06, b + .06, u - .12, v - .12, 15, on ? '#9fd6e6' : '#d8cdbb'); const [q, r] = side === 'x' ? p.pt(.16, t + .45, 15) : side === 'b' ? p.pt(t + .4, .82, 15) : p.pt(t + .4, .14, 15); p.px(q, r - 6, 2, 6, '#767c87'); p.px(side === 'b' ? q : q - 2, r - 7, 4, 2, '#9aa0aa'); }); }), ...(side === 'b' ? [] : [P(side === 'x' ? [0, 0, 17, .1, L[1], 34] : [0, 0, 17, L[0], .1, 34], p => { const n = Math.round((side === 'x' ? L[1] : L[0]) * 16) - 4; p.decal(side === 'x' ? [.02, .1, 50] : [.1, .02, 50], side, art(n, 24, r => { r(0, 0, n, 24, C.led); r(1, 1, n - 2, 22, '#a9c3c4'); r(4, 3, 2, 12, '#dcebea'); r(8, 3, 1, 8, '#dcebea'); })); }, hide)])]; }, { label: 'Pia', verb: ['Lavar as mãos', 'Fechar a torneira'], use: up(where), say: ['Mãos limpas.', 'Torneira fechada.'] });
  const ITEMS = [
    bed('camaS', 5, 4, '#8f857b', '#c4562f', C.wood), lamp('abS1', 4, [[4, 4, 'ny']]), lamp('abS2', 9, [[9, 4, 'ny']]),
    // standing mirrors: jogo.js draws who is in front of them inside the glass (see `mirror`)
    U('espelhoS', 10, 3, 2, 1, () => [P([.05, 0, 0, 1.9, .22, 58], p => { p.box(.05, 0, 0, 1.9, .2, 58, C.black, '#434955'); p.decal([.05, .2, 58], 'y', art(30, 58, r => { r(0, 0, 30, 58, C.gold); r(1, 1, 28, 56, C.black); r(2, 2, 26, 53, '#b4cdcf'); r(2, 2, 26, 1, '#ffe9a8'); r(2, 36, 26, 19, '#a5c0c2'); })); })], { label: 'Espelho', mirror: { ax: 'y', at: .2, a: .05, w: 30, top: 58, in: [2, 3, 26, 52] }, use: up([[10, 4, 'ny'], [11, 4, 'ny']]) }),
    U('banco', 6, 7, 3, 1, () => [P([.1, .15, 0, 2.8, .7, 9], p => { [[.2, .2], [2.7, .2], [.2, .72], [2.7, .72]].forEach(q => p.box(q[0], q[1], 0, .08, .08, 5, C.gold)); p.box(.1, .15, 5, 2.8, .7, 4, '#3f6f78'); for (let i = 1; i < 5; i++) { const [a, b] = p.pt(.1 + i * .56, .5, 9); p.px(a, b, 2, 1, '#2f545c'); } })], { label: 'Banco', verb: 'Sentar', seats: [seat(106, 7, 'py', 9, .7, .6), seat(107, 7, 'py', 9, .8, .6)] }),
    closet('closetS', 4, 12, 6, 1, 12, [[6, 11, 'py'], [8, 11, 'py']]), U('armarioS2', 4, 8, 1, 4, () => [P([0, .05, 0, .8, 3.9, 54], p => base(p, 0, .05, .8, 3.9, 54, 'x', cab(62, 54, 4)), 'varanda')], { label: 'Armário', verb: 'Olhar', look: true, use: up([[5, 9, 'nx'], [5, 10, 'nx']]) }),
    shower('chS', 4, 14, 1, 2, 'x', [[5, 14, 'nx'], [5, 15, 'nx']], 'varanda suite'), wc('wcS', 8, 16, 'ny'), sink('piaS', 9, 16, 3, 1, 'b', [.3, 1.75], [[9, 15, 'py'], [10, 15, 'py']]),
    // balcony
    ...[[2, 13, 'ny'], [2, 9, 'py']].map(([x, y, d], i) => CHAIR('cv' + i, x + UP, y, d, '#efe6d6', C.black)), U('mesaV', 2, 11, 1, 1, () => [P([.1, .1, 0, .8, .8, 12], p => { p.cyl(.5, .5, 0, 2, 9, C.black); p.cyl(.5, .5, 9, 11, 2, C.wood, '#b0714a'); const [a, b] = p.pt(.5, .5, 11); p.px(a - 2, b - 5, 4, 5, '#5f8d57'); })]), U('vasoV1', 2, 3, 1, 1, () => plant('#3b3f47', true)), U('vasoV2', 2, 16, 1, 1, () => plant('#e9e1d3', true)),
    // child's room
    bed('camaM', 18, 3, '#e6a9a2', '#f2cf9a', '#efe6d6'), lamp('abM1', 17, [[17, 4, 'ny']]), lamp('abM2', 21, [[21, 4, 'ny']]), closet('closetM', 23, 3, 1, 4, 41, [[22, 4, 'px'], [22, 5, 'px']]),
    U('bonecas', 18, 9, 2, 1, () => [P([.1, .1, 0, 1.8, .65, 32], p => { p.box(.1, .1, 0, 1.8, .6, 18, '#e6a9a2', '#f7e6d8'); p.quad([[.05, .72, 18], [1.95, .72, 18], [1.6, .4, 30], [.4, .4, 30]], '#a8462f'); p.quad([[1.95, .72, 18], [1.95, .05, 18], [1.6, .4, 30]], '#7d3020'); [[.3, 11], [1.2, 11], [.3, 3], [1.2, 3]].forEach(([x, z], i) => { const q = (a, b, c, d, k) => p.quad([[a, .71, c], [b, .71, c], [b, .71, d], [a, .71, d]], k); q(x, x + .5, z, z + 5, '#fff3c9'); q(x + .1, x + .3, z, z + 3, ['#3f6f78', '#c4562f', '#5f8d57', '#7c58ab'][i]); }); })], { label: 'Casinha de bonecas', verb: 'Brincar', toy: true, use: up([[18, 8, 'py'], [19, 8, 'py']]) }),
    U('espelhoM', 15, 5, 1, 2, () => [P([0, .05, 0, .22, 1.9, 54], p => { p.box(0, .05, 0, .2, 1.9, 48, '#e6a9a2', '#f7e6d8'); p.decal([.2, .05, 54], 'x', art(30, 54, r => {
      r(0, 6, 30, 48, '#e6a9a2'); r(1, 7, 28, 46, '#fff6e0'); r(2, 8, 26, 43, '#b4cdcf'); r(2, 34, 26, 17, '#a5c0c2'); // a heart on top
      r(10, 1, 4, 1, INK); r(16, 1, 4, 1, INK); r(9, 2, 12, 5, INK); r(10, 2, 4, 4, '#e2453a'); r(16, 2, 4, 4, '#e2453a'); r(11, 3, 8, 4, '#e2453a'); r(13, 7, 4, 1, '#e2453a'); r(14, 8, 2, 1, '#e2453a'); r(11, 3, 2, 1, '#ffd9e2'); })); }, 'suite bwcSuite varanda bwcFilha bwcSocial')], { label: 'Espelho', mirror: { ax: 'x', at: .2, a: .05, w: 30, top: 48, in: [2, 3, 26, 42] }, use: up([[16, 5, 'nx'], [16, 6, 'nx']]) }),
    U('urso', 16, 3, 1, 1, () => [P([.15, .15, 0, .7, .7, 20], p => { const [a, b] = p.pt(.5, .5, 0), k = '#a8652f', l = '#dd9f50'; p.oval(a, b - 6, 8, 6, k); p.oval(a, b - 5, 5, 4, l); p.oval(a - 6, b - 1, 3, 2, l); p.oval(a + 6, b - 1, 3, 2, l); p.oval(a, b - 15, 7, 5, k); p.oval(a - 5, b - 19, 2, 2, k); p.oval(a + 5, b - 19, 2, 2, k); p.oval(a, b - 13, 3, 2, l); p.px(a - 3, b - 16, 1, 2, INK); p.px(a + 2, b - 16, 1, 2, INK); p.px(a - 1, b - 14, 2, 1, INK); })], { label: 'Urso de pelúcia', verb: 'Abraçar', toy: true, use: up([[16, 4, 'ny']]) }),
    sink('piaM', 12, 7, 1, 3, 'x', [.9], [[13, 8, 'nx'], [13, 7, 'nx']], 'suite bwcSuite varanda'), wc('wcM', 12, 6, 'px'), shower('chM', 12, 3, 1, 1, 'x', [[13, 3, 'nx']], 'suite bwcSuite varanda'),
    // second bedroom
    bed('cama2', 27, 3, '#6f8a63', '#efe6d6', C.wood), lamp('ab21', 26, [[26, 4, 'ny']]), lamp('ab22', 30, [[30, 4, 'ny']]), U('armario2', 24, 3, 1, 4, () => [P([0, .05, 0, .8, 3.9, 54], p => base(p, 0, .05, .8, 3.9, 54, 'x', cab(62, 54, 4)), 'suite bwcSuite varanda bwcFilha quartoFilha bwcSocial')], { label: 'Armário', verb: 'Olhar', look: true, use: up([[25, 4, 'nx'], [25, 5, 'nx']]) }),
    // shared bathroom and landing
    sink('piaSo', 26, 9, 2, 1, 'y', [.55], [[26, 10, 'ny'], [27, 10, 'ny']], 'suite bwcSuite varanda bwcFilha quartoFilha circ quarto2'), wc('wcSo', 28, 9, 'py'), shower('chSo', 31, 9, 1, 1, 'y', [[31, 10, 'ny']], 'suite bwcSuite varanda bwcFilha quartoFilha circ quarto2'),
    U('vasoC', 25, 10, 1, 1, () => plant('#3b3f47')), U('descida', 25, 12, 7, 5, () => [P([.02, 2.2, 0, .1, .15, 22], p => { p.box(.02, 2.2, 0, .1, .15, 22, C.black); })], { label: 'Escada', verb: 'Descer', noShadow: true, use: up([[24, 15, 'px'], [24, 14, 'px'], [24, 16, 'px'], [24, 13, 'px']]) }),
    // kitchen
    I('fogao', 6, 16, 3, 1, (on, f) => [P([0, 0, 0, 3, .75, 18], p => { base(p, 0, 0, 3, .75, 14, 'y', cab(48, 14, 3)); p.box(0, -.06, 14, 3, .84, 3, C.marble); p.marble(0, -.06, 3, .84, 17, 3); p.flat(.7, .06, 1.7, .6, 17, C.black); [[1, .22], [1, .5], [1.55, .36], [2.1, .22], [2.1, .5]].forEach(([x, y]) => { const [a, b] = p.pt(x, y, 17); p.oval(a, b, 4, 2, '#565b66'); p.oval(a, b, 2, 1, C.black); if (on) { p.px(a - 3, b - 3 - f % 2, 2, 3, '#4fb7f0'); p.px(a + 1, b - 3 - (f + 1) % 2, 2, 3, '#4fb7f0'); p.px(a - 1, b - 2, 2, 2, '#d8f4ff'); } }); if (on) { const [a, b] = p.pt(2.1, .3, 18); p.px(a - 6, b - 8, 12, 7, '#c4562f'); p.px(a - 6, b - 8, 3, 7, '#dd7a4e'); p.oval(a, b - 8, 6, 2, '#e8dcc6'); p.px(a - 2 + f % 2, b - 15 - f, 1, 3, '#ffffff'); p.px(a + 2 - f % 2, b - 18 + f, 1, 3, '#ffffff'); } })], { label: 'Cooktop', verb: ['Cozinhar', 'Desligar'], anim: 4, use: [[7, 15, 'py'], [8, 15, 'py']], say: ['Cheirinho bom vindo aí.', 'Fogo apagado.'] }),
    I('ilha', 9, 10, 1, 7, on => [P([.05, 0, 0, .9, 6.75, 18], p => { base(p, .12, .1, .76, 6.6, 14, 'x', cab(105, 14, 7, { col: C.taupe })); p.box(0, 0, 14, 1, 6.75, 3, C.marble); p.marble(0, 0, 1, 6.75, 17, 9); p.box(.02, .02, 0, .96, .12, 14, C.marble); p.flat(.2, .8, .62, 1.4, 17, '#4b4f59'); p.flat(.27, .88, .48, 1.24, 17, INK); tap(p, .9, 1.5, 17, 'nx', 13, on); const [c, e] = p.pt(.5, 4.6, 17); p.oval(c, e - 2, 9, 4, '#8a4a2e'); p.oval(c, e - 3, 7, 3, '#5b2f1e'); p.oval(c - 3, e - 5, 3, 3, '#c4562f'); p.oval(c + 3, e - 5, 3, 3, '#7ba653'); p.oval(c, e - 7, 3, 3, '#e6a13c'); })], { label: 'Pia da ilha', verb: ['Abrir a torneira', 'Fechar a torneira'], use: [[8, 11, 'px'], [10, 11, 'nx']], say: ['Água fresquinha.', 'Torneira fechada.'] }),
    I('geladeira', 8, 7, 2, 1, on => [P([.05, 0, 0, 1.9, .9, 52], p => { p.box(.05, 0, 0, 1.9, .85, 52, '#a5a9ae'); p.decal([.05, .85, 51], 'y', art(30, 50, r => { r(0, 0, 30, 50, '#b9bdc2'); r(0, 0, 30, 1, '#e8eaec'); r(14, 0, 1, 50, '#5d626b'); r(11, 8, 2, 24, '#e9d6ab'); r(17, 8, 2, 24, '#e9d6ab'); r(3, 12, 6, 9, INK); r(4, 13, 4, 3, '#7fc6d8'); if (on) { r(15, 1, 15, 48, '#f7fbff'); [10, 20, 30, 40].forEach(y => r(15, y, 15, 1, '#9fc3cf')); [[17, 5, '#c4562f'], [21, 4, '#5f8d57'], [25, 6, '#e6a13c'], [17, 15, '#e6a13c'], [23, 14, '#7fc6d8'], [18, 25, '#5f8d57'], [24, 25, '#c4562f'], [17, 34, '#7fc6d8']].forEach(([x, y, k]) => r(x, y, 3, y % 10 > 3 ? 10 - y % 10 : 5, k)); } })); }, 'servico')], { label: 'Geladeira', verb: 'Abrir', use: [[9, 8, 'ny'], [8, 8, 'ny']] }),
    I('torre', 10, 7, 2, 1, on => [P([0, 0, 0, 2, .9, 56], p => { p.box(0, 0, 0, 2, .85, 56, C.taupe); p.decal([0, .85, 56], 'y', art(32, 56, (r, g) => { g.drawImage(cab(32, 58, 2), 0, 0); r(3, 16, 26, 26, INK); [[17, 9], [28, 13]].forEach(([y, h]) => { r(4, y, 24, h, '#30343d'); r(6, y + 3, 20, h - 4, on ? '#f2a441' : '#171a21'); if (on) r(8, y + 5, 16, 2, '#ffd98a'); r(6, y + 1, 20, 1, '#c3c7cc'); }); r(25, 17, 2, 1, '#7fe0d0'); })); }, 'servico')], { label: 'Torre quente', verb: ['Ligar o forno', 'Desligar o forno'], use: [[10, 8, 'ny'], [11, 8, 'ny']], say: ['Forno pré-aquecendo.', 'Forno desligado.'] }),
    I('despensa', 12, 7, 1, 3, () => [P([.05, 0, 0, .7, 2.9, 56], p => { p.box(.05, 0, 0, .7, 2.9, 56, C.taupe2); p.decal([.05, 2.9, 56], 'y', cab(11, 56, 1)); }, 'servico')]),
    // dining
    I('aparador', 13, 7, 1, 3, on => [P([0, 0, 0, .8, 2.95, 17], p => { base(p, 0, 0, .75, 2.95, 14, 'x', cab(47, 14, 4, { wine: 0 })); p.box(0, 0, 14, .8, 2.95, 2, '#a39a90'); const [a, b] = p.pt(.4, 2.3, 16); p.px(a - 2, b - 9, 4, 9, '#3f5f45'); p.px(a - 1, b - 13, 2, 4, '#3f5f45'); p.px(a - 2, b - 6, 4, 3, '#efe6d6'); [[.4, 1.9], [.45, 1.6]].forEach(q => { const [c, d] = p.pt(...q, 16); p.px(c - 1, d - 6, 4, 3, '#dfeef0'); p.px(c, d - 3, 1, 3, '#dfeef0'); p.px(c - 1, d, 3, 1, '#dfeef0'); }); }), P([0, 0, 17, .5, .9, 42], p => { p.box(0, 0, 16, .5, .85, 42, on ? '#e9cf94' : '#8d8a78', '#6d675b'); p.decal([.5, 0, 57], 'x', art(13, 40, r => { r(0, 0, 13, 40, C.black); r(1, 1, 11, 38, on ? '#ffe7a8' : '#8a9284'); for (let y = 9; y < 40; y += 10) { r(1, y, 11, 1, '#fff8e2'); [2, 5, 9].forEach(x => { r(x, y - 4, 2, 2, on ? '#ffffff' : '#c8d2c8'); r(x, y - 1, 1, 1, '#ffffff'); }); } })); }, 'cozinha servico lavabo deck corredor')], { label: 'Cristaleira', verb: ['Acender', 'Apagar'], use: [[14, 8, 'nx'], [14, 9, 'nx']], say: ['As taças brilharam.', 'Luz da cristaleira apagada.'] }),
    I('mesaJ', 13, 12, 2, 2, () => [P([.1, .1, 0, 1.8, 1.8, 17], p => { roundTable(25, 17, C.marble, C.marble)(p); const [x, y] = p.pt(1, 1, 17); for (let i = -20; i < 20; i++) { p.px(x + i, y + Math.round(Math.sin(i / 5) * 3) - 3, 1, 1, C.vein); if (i > -14) p.px(x + i, y + Math.round(Math.cos(i / 4) * 2) + 5, 1, 1, '#cbb79a'); } p.oval(x, y - 1, 4, 2, '#3f6f78'); p.px(x - 3, y - 9, 6, 8, '#4f8791'); p.px(x - 3, y - 9, 2, 8, '#78adb3'); [[-9, -20], [8, -21], [0, -26], [-4, -17], [5, -15]].forEach(([a, b], i) => { p.leaf(x, y - 8, x + a, y + b, 2.5, '#5f8d57'); if (i < 3) p.oval(x + a, y + b, 3, 3, i ? '#f0e6d8' : '#c4562f'); }); [[-15, 2], [13, 3], [-12, -6], [13, -5]].forEach(([a, b]) => { p.oval(x + a, y + b, 5, 2, '#ffffff'); p.oval(x + a, y + b, 3, 1, '#ddd3c3'); }); })], {}),
    CHAIR('cj1', 12, 14, 'px', C.fabric), CHAIR('cj2', 15, 14, 'nx', C.fabric), CHAIR('cj3', 12, 11, 'px', C.fabric), CHAIR('cj4', 15, 11, 'nx', C.fabric),
    // living
    I('rack', 17, 9, 8, 1, () => [P([0, 0, 0, 8, .75, 13], p => { base(p, .05, 0, 7.8, .7, 11, 'y', cab(125, 11, 8, { open: 0, rows: [1, 1, 2, 2, 2, 2, 1, 1] })); p.box(0, 0, 11, 7.9, .75, 2, '#a39a90'); p.box(.5, .2, 13, .5, .3, 3, '#c4562f'); p.box(.55, .22, 16, .42, .28, 2, '#efe6d6'); const [x, y] = p.pt(6.9, .4, 13); p.px(x - 3, y - 7, 6, 7, '#efe6d6'); p.px(x - 3, y - 7, 2, 7, '#ffffff'); p.leaf(x, y - 7, x - 6, y - 17, 2, '#5f8d57'); p.leaf(x, y - 7, x + 6, y - 18, 2, '#558f5a'); p.leaf(x, y - 7, x, y - 21, 2, '#6fa267'); })]),
    I('tv', 19, 9, 3, 1, (on, f) => [P([.1, .02, 14, 2.8, .12, 32], p => { p.box(.1, .02, 20, 2.8, .1, 26, '#30343d'); p.decal([.1, .12, 46], 'y', art(45, 26, r => { r(0, 0, 45, 26, INK); if (!on) { r(1, 1, 43, 24, '#2c3340'); r(5, 3, 2, 12, '#46505f'); r(8, 3, 1, 9, '#46505f'); return; } if (on === 'praia') { r(1, 1, 43, 9, '#f2b26a'); r(1, 6, 43, 4, '#f6cf8c'); r(30, 4, 6, 6, '#fff1c4'); r(1, 10, 43, 9, '#2f8fa8'); r(1, 19, 43, 6, '#ecd6a4'); for (let i = 0; i < 43; i += 9) { r(1 + (i + f * 2) % 39, 12, 5, 1, '#8fd6dc'); r(1 + (i + 4 + f * 2) % 39, 15, 4, 1, '#8fd6dc'); } r(1, 18 + f % 2, 43, 1, '#ffffff'); r(9, 7, 2, 14, '#7a4a30'); r(4, 6, 6, 2, '#3f7a4f'); r(10, 5, 7, 2, '#3f7a4f'); r(6, 4, 8, 2, '#558f5a'); return; }
      if (on === 'pititico') { // made-up children's show: a hostess waving in a colorful studio
        r(1, 1, 43, 24, '#a6dcf0'); r(1, 19, 43, 6, '#7cc46a'); [['#e2583a', 0], ['#f2b13c', 2], ['#f7e27a', 4], ['#6fbf73', 6], ['#4f8fd6', 8]].forEach(([k, i]) => { r(2 + i, 6 + i, 2, 13 - i, k); r(2 + i, 5 + i, 12 - i, 2, k); }); r(34, 3, 6, 6, '#fff1a8'); r(33, 5, 8, 2, '#fff1a8');
        const y = f % 2, h = '#6b3a22', p = '#ff7fb0'; r(18, 3 + y, 9, 9, h); r(17, 5 + y, 11, 8, h); r(19, 5 + y, 7, 7, '#f6c9a4'); r(19, 5 + y, 7, 1, h); r(20, 7 + y, 1, 2, INK); r(24, 7 + y, 1, 2, INK); r(21, 10 + y, 3, 1, '#d23b4e'); r(19, 9 + y, 1, 1, '#f29a8e'); r(25, 9 + y, 1, 1, '#f29a8e'); r(19, 2 + y, 3, 3, '#ffd23f'); r(23, 2 + y, 3, 3, '#ffd23f'); r(22, 3 + y, 1, 1, '#e2583a');
        r(19, 12 + y, 7, 5, p); r(18, 16 + y, 9, 4, p); r(18, 18 + y, 9, 1, '#ffd23f'); r(20, 13 + y, 1, 1, '#fff'); r(24, 14 + y, 1, 1, '#fff'); r(20, 20 + y, 2, 3, '#f6c9a4'); r(23, 20 + y, 2, 3, '#f6c9a4'); r(16, 13 + y, 3, 2, p); r(15, 14 + y, 2, 3, '#f6c9a4'); r(26, 12 + y, 3, 2, p); f % 2 ? r(29, 7, 2, 6, '#f6c9a4') : r(30, 9, 3, 4, '#f6c9a4');
        const n = (a, b, k) => { r(a + 2, b, 1, 5, k); r(a, b + 4, 2, 2, k); r(a + 3, b, 1, 2, k); }; n(35, 12 - f, '#7c58ab'); n(11, 13 + f % 3, '#e2583a'); return; }
      if (on === 'desenho') { r(1, 1, 43, 24, '#2c2f6b'); [[5, 4], [14, 9], [25, 3], [36, 7], [40, 17], [7, 19]].forEach(([x, y], i) => r(x, y, (i + f) % 2 + 1, 1, '#fff1c4')); r(30, 14, 11, 11, '#e6a13c'); r(28, 18, 15, 2, '#c4562f'); const x = 8 + f * 3, y = 13 - f; r(x, y, 11, 5, '#efe6d6'); r(x + 11, y + 1, 2, 3, '#c4562f'); r(x + 6, y + 1, 3, 2, '#7fc6d8'); r(x - 2 - f % 2, y + 1, 3, 3, '#f2cf56'); r(x + 1, y - 2, 3, 2, '#c4562f'); r(x + 1, y + 5, 3, 2, '#c4562f'); return; }
      r(1, 1, 43, 12, '#79c3e0'); r(1, 13, 43, 12, '#5a9a4c'); for (let i = 0; i < 43; i += 8) r(1 + i, 13, 4, 12, '#64a856'); r(1, 11, 43, 2, '#d8d2c4'); r(33, 9, 8, 1, '#ffffff'); r(33, 9, 1, 8, '#ffffff'); r(40, 9, 1, 8, '#ffffff'); const b = [8, 15, 23, 31][f], c = [21, 17, 15, 14][f]; r(b, c, 2, 2, '#ffffff'); [[5 + f * 3, 15, '#f2cf56'], [12 + f * 2, 18, '#f2cf56'], [27 - f, 14, '#c4562f']].forEach(([x, y, k]) => { r(x, y, 2, 3, k); r(x, y - 2, 2, 2, '#8a4a2e'); r(x, y + 3, 1, 2, INK); r(x + 1 + f % 2, y + 3, 1, 2, INK); }); r(2, 2, 11, 4, INK); r(3, 3, 3, 2, '#f2cf56'); r(9, 3, 3, 2, '#c4562f'); })); }, 'escritorio corredor garagem')], { label: 'TV', verb: ['Ligar a TV', 'Desligar a TV'], anim: 4, noSolid: true, noShadow: true, use: [[20, 10, 'ny'], [19, 10, 'ny'], [21, 10, 'ny']], say: ['Começou o jogo!', 'TV desligada.'] }),
    I('sofa', 18, 15, 5, 2, () => { const c = C.fabric, d = 1.7; return [
      P([.3, 0, 0, 4.4, 1.25, 10], p => { p.box(.1, .1, 0, 4.7, 1.5, 2, INK); p.box(.3, 0, 2, 4.4, 1.25, 4, dim(c, .12)); [0, 1, 2].forEach(i => p.box(.3 + i * 1.47, 0, 6, 1.43, 1.25, 4, lit(c, .2))); }),
      P([.3, 1.25, 0, 4.4, .45, 22], p => { p.box(.3, 1.25, 2, 4.4, .45, 19, c); [1, 2].forEach(i => p.quad([[.3 + i * 1.47, 1.7, 4], [.35 + i * 1.47, 1.7, 4], [.35 + i * 1.47, 1.7, 20], [.3 + i * 1.47, 1.7, 20]], dim(c, .25))); }),
      P([0, 0, 0, .3, 1.7, 15], p => p.box(0, 0, 2, .3, 1.7, 13, c)), P([4.7, 0, 0, .3, 1.7, 15], p => p.box(4.7, 0, 2, .3, 1.7, 13, c)),
      P([.4, .9, 10, .5, .3, 9], p => p.box(.4, .95, 10, .6, .25, 9, '#c4562f')), P([4, .9, 10, .6, .3, 9], p => p.box(4, .95, 10, .6, .25, 9, '#3f6f78'))]; }, { label: 'Sofá', verb: 'Sentar', seats: [seat(19, 15, 'ny', 10, .5, .55), seat(20, 15, 'ny', 10, .5, .55), seat(21, 15, 'ny', 10, .5, .55)] }),
    I('poltrona', 17, 12, 1, 1, () => { const c = '#3f6f78'; return [P([.25, .1, 0, .65, .8, 9], p => { [[.2, .15], [.82, .15], [.2, .78], [.82, .78]].forEach(q => p.box(q[0], q[1], 0, .07, .07, 4, C.gold)); p.box(.25, .1, 3, .65, .8, 6, lit(c, .1)); }), P([.05, .02, 0, .2, .96, 24], p => p.box(.05, .02, 4, .2, .96, 19, c)), P([.25, .02, 9, .6, .14, 5], p => p.box(.25, .02, 4, .6, .14, 10, c)), P([.25, .84, 9, .6, .14, 5], p => p.box(.25, .84, 4, .6, .14, 10, c))]; }, { label: 'Poltrona', verb: 'Sentar', seats: [seat(17, 12, 'px', 9, .58)] }),
    I('centro', 20, 12, 2, 1, () => [P([.1, .1, 0, 1.8, .8, 10], p => { p.cyl(.6, .4, 0, 5, 7, C.gold); p.cyl(.6, .4, 7, 10, 2, C.black); p.cyl(1.35, .6, 0, 7, 5, C.gold); p.cyl(1.35, .6, 5, 13, 2, C.marble, C.marble); const [x, y] = p.pt(1.35, .6, 7); p.px(x - 7, y - 1, 8, 2, '#c4562f'); p.px(x - 6, y - 3, 8, 2, '#efe6d6'); p.px(x + 5, y - 3, 4, 4, '#ffffff'); })]),
    I('lateralS', 23, 16, 1, 1, () => [P([.1, .1, 0, .8, .65, 12], p => { p.cyl(.45, .4, 0, 4, 9, C.gold); p.cyl(.45, .4, 9, 10, 2, C.marble, C.marble); })]),
    I('abajur', 24, 16, 1, 1, on => [P([.3, .2, 0, .4, .4, 48], p => { p.cyl(.5, .4, 0, 6, 2, C.gold); p.cyl(.5, .4, 2, 1, 32, C.gold); const [x, y] = p.pt(.5, .4, 34).map(Math.round); p.fill([[x - 7, y - 13], [x + 7, y - 13], [x + 10, y], [x - 10, y]], on ? '#ffe7a8' : '#e4d8c3'); p.fill([[x + 2, y - 13], [x + 7, y - 13], [x + 10, y], [x + 4, y]], on ? '#f5cf7c' : '#cfc0a8'); p.oval(x, y, 10, 3, on ? '#fff8e0' : '#b8a98f'); p.oval(x, y - 13, 7, 2, on ? '#fffdf0' : '#f1e9dc'); })], { label: 'Luminária', verb: ['Acender', 'Apagar'], use: [[24, 15, 'py'], [24, 14, 'py']], say: ['Agora sim, aconchegante.', 'Luminária apagada.'] }),
    I('vitrola', 25, 9, 1, 1, (on, f) => [P([.05, 0, 0, .9, .8, 27], p => { [[.1, .05], [.82, .05], [.1, .68], [.82, .68]].forEach(q => p.box(q[0], q[1], 0, .07, .07, 5, C.gold)); p.box(.05, 0, 5, .9, .8, 11, C.wood); p.decal([.05, .8, 15], 'y', art(14, 9, r => { r(1, 0, 12, 9, '#4d2519'); ['#c4562f', '#efe6d6', '#3f6f78', '#e6a13c', '#5f8d57', '#7b7269'].forEach((k, i) => r(1 + i * 2, 1, 2, 8, k)); })); p.box(.05, 0, 16, .9, .8, 3, '#a8623f'); const [a, b] = p.pt(.48, .42, 19); p.oval(a, b, 10, 5, INK); p.oval(a, b, 7, 3, '#3b3f47'); p.oval(a, b, 3, 2, on ? '#e8623a' : '#c4562f'); if (on) p.px(a + [4, 0, -6, 0][f], b + [0, 2, 0, -3][f], 2, 1, '#9aa0aa'); p.px(a + 9, b - 5, 2, 3, C.gold); p.leaf(a + 10, b - 4, a + 3, b + 1, 1, '#d8dbe0'); if (on) { [[-6, 0], [7, 2]].forEach(([dx, o], i) => { const y = b - 12 - ((f + o) % 4) * 3; p.px(a + dx, y, 1, 5, INK); p.px(a + dx - 2, y + 4, 3, 2, INK); p.px(a + dx, y, 3, 1, INK); }); } })], { label: 'Toca-discos', verb: 'Ouvir', anim: 4, use: [[25, 10, 'ny'], [24, 10, 'ny']] }),
    // stairs: first flight, landing, start of the second flight
    I('escada', 25, 12, 7, 5, () => { const S = []; for (let i = 0; i < 6; i++) S.push(P([.3 + i * .75, .25, 0, .75, 2, 4 + i * 4], p => { p.box(.3 + i * .75, .25, 0, .75, 2, 2 + i * 4, '#b7aa97'); p.box(.27 + i * .75, .2, 2 + i * 4, .8, 2.1, 2, C.wood); })); S.push(P([4.8, .25, 0, 1.9, 4.5, 28], p => { p.box(4.8, .25, 0, 1.9, 4.5, 26, '#b7aa97'); p.box(4.8, .25, 26, 1.95, 4.5, 2, C.wood); })); for (let i = 0; i < 4; i++) S.push(P([4.05 - i * .75, 2.45, 28, .75, 2.3, 9 + i * 7], p => { p.box(4.05 - i * .75, 2.45, 27, .75, 2.3, 7 + i * 7, '#d9cebc'); p.quad([[4.8 - i * .75, 2.45, 27 + i * 7], [4.8 - i * .75, 4.75, 27 + i * 7], [4.8 - i * .75, 4.75, 34 + i * 7], [4.8 - i * .75, 2.45, 34 + i * 7]], '#efe6d6'); p.box(4.05 - i * .75, 2.42, 34 + i * 7, .82, 2.35, 2, C.wood); })); S.push(P([.4, 2.6, 0, 1.6, 1.8, 8], p => { p.flat(.3, 2.5, 2, 2.2, 0, '#e8e0d0'); [[.7, 3], [1.3, 3.6], [1.8, 2.9], [.8, 4.1]].forEach(([x, y]) => { const [a, b] = p.pt(x, y, 1); p.leaf(a, b, a - 5, b - 9, 2.5, '#558f5a'); p.leaf(a, b, a + 5, b - 10, 2.5, '#3f7a4f'); p.leaf(a, b, a, b - 14, 2.5, '#6fa267'); }); })); return S; }, { label: 'Escada', verb: 'Subir', noShadow: true, use: [[24, 13, 'px'], [24, 12, 'px']] }),
    // office
    I('mesaE', 17, 3, 6, 1, on => [P([0, 0, 0, 5.75, .85, 29], p => { p.box(0, 0, 0, .1, .8, 14, C.wood); p.box(5.65, 0, 0, .1, .8, 14, C.wood); p.box(2.5, 0, 0, .7, .75, 14, C.taupe); p.decal([2.5, .75, 14], 'y', cab(11, 14, 1, { rows: [3] })); p.box(0, 0, 14, 5.75, .85, 2, C.wood, '#a8623f'); laptop(1.2, on)(p); laptop(3.7, on)(p); const [a, b] = p.pt(5.2, .4, 16); p.px(a - 2, b - 5, 4, 5, '#c4562f'); p.px(a - 1, b - 9, 1, 4, '#e6a13c'); p.px(a + 1, b - 8, 1, 3, '#3f6f78'); p.box(.35, .2, 16, .5, .35, 3, '#3f6f78'); })], { label: 'Computador', verb: 'Usar', panel: 'notes', via: ['ce1', 'ce2'] }),
    CHAIR('ce1', 18, 4, 'ny', '#3b3f47', '#9aa0aa'), CHAIR('ce2', 20, 4, 'ny', '#3b3f47', '#9aa0aa'),
    I('estante', 22, 5, 1, 4, () => [P([.05, 0, 0, .65, 3.95, 28], p => { p.box(.05, 0, 0, .65, 3.95, 22, C.wood); const n = seeded(31), k = ['#c4562f', '#3f6f78', '#efe6d6', '#e6a13c', '#5f8d57', '#7b7269']; let y = .15; while (y < 3.6) { if (n() < .15) { y += .5; continue; } p.box(.18, y, 22, .34, .15, 6 + (n() * 5 | 0), k[n() * 6 | 0]); y += .16; } })], { label: 'Estante', verb: 'Ler', use: [[21, 6, 'px'], [21, 7, 'px']], book: true }),
    // powder room
    I('cuba', 13, 5, 1, 2, on => [P([0, 0, 0, .85, 1.7, 40], p => { base(p, .02, .05, .7, 1.6, 12, 'x', cab(25, 12, 2)); p.box(0, 0, 11, .85, 1.7, 5, C.marble); p.marble(0, 0, .85, 1.7, 16, 4); p.flat(.28, .4, .42, .9, 16, '#b8ab98'); p.flat(.34, .46, .34, .8, 16, '#d8cdbb'); tap(p, .14, .85, 16, 'px', 8, on); p.decal([.02, .25, 48], 'x', art(20, 24, r => { r(0, 0, 20, 24, C.led); r(1, 1, 18, 22, '#a9c3c4'); r(4, 3, 2, 12, '#dcebea'); r(8, 3, 1, 8, '#dcebea'); })); }, 'servico')], { label: 'Cuba', verb: ['Lavar as mãos', 'Fechar a torneira'], use: [[14, 5, 'nx'], [14, 6, 'nx']], say: ['Mãos limpas.', 'Torneira fechada.'] }),
    I('vaso', 13, 4, 1, 1, () => [P([.1, .2, 0, .75, .6, 9], p => { p.box(.05, .2, 0, .2, .6, 13, '#efeae2'); p.cyl(.55, .5, 0, 5, 7, '#efeae2'); p.cyl(.55, .5, 7, 8, 2, '#ffffff'); })], { label: 'Vaso', verb: 'Sentar', seats: [seat(13, 4, 'px', 9, .58)] }),
    // laundry
    I('lavadora', 8, 6, 1, 1, (on, f) => [P([.05, 0, 0, .9, .74, 17], p => { const s = on && f % 2 ? .03 : 0; p.box(.05 + s, 0, 0, .88, .72, 16, '#f0eee9'); const [a, b] = p.pt(.5 + s, .36, 16); p.oval(a, b, 8, 4, '#6d7480'); p.oval(a, b, 6, 3, on ? '#8ed3ea' : '#aeb8c2'); if (on) { p.px(a - 3 + f, b - 1, 2, 1, '#ffffff'); p.px(a + 1 - f, b + 1, 2, 1, '#ffffff'); } })], { label: 'Lavadora', verb: ['Ligar', 'Desligar'], anim: 4, use: [[8, 5, 'py'], [9, 5, 'py']], say: ['Tchac, tchac, tchac…', 'Roupa lavada.'] }),
    I('tanque', 9, 6, 3, 1, () => [P([0, 0, 0, 3, .74, 17], p => { p.box(0, .02, 0, 2.95, .7, 14, C.taupe); p.box(0, 0, 14, 3, .74, 2, C.marble); p.marble(0, 0, 3, .74, 16, 6); p.flat(.5, .12, .9, .5, 16, '#9aa0aa'); p.flat(.58, .18, .74, .38, 16, '#6d7480'); tap(p, .95, .67, 16, 'ny', 9); p.box(2.1, .2, 16, .6, .4, 7, '#c79a63'); p.flat(2.15, .24, .5, .32, 23, '#ffffff'); })]),
    I('armarioS', 12, 3, 1, 4, () => [P([.05, 0, 0, .7, 3.75, 18], p => { p.box(.05, 0, 0, .7, 3.75, 18, C.taupe2); })]),
    // deck
    I('churrasq', 2, 16, 4, 1, (on, f) => [P([0, 0, 0, 2.5, .75, 17], p => { base(p, 0, 0, 2.5, .72, 14, 'y', cab(40, 14, 3)); p.box(0, -.05, 14, 2.5, .8, 3, C.marble); p.marble(0, -.05, 2.5, .8, 17, 8); p.flat(.7, .12, 1, .46, 17, '#6d7480'); p.flat(.8, .18, .8, .34, 17, INK); tap(p, 1.2, .66, 17, 'ny', 9); }), P([2.5, 0, 0, 1.4, .75, 60], p => { p.box(2.5, 0, 0, 1.4, .75, 15, '#a65a3c'); p.flat(2.6, .08, 1.2, .55, 15, on ? '#8a2f1c' : '#3a302c'); for (let i = 0; i < 5; i++) { const [a, b] = p.pt(2.72 + i * .24, .3, 15); if (on) chama(p.px.bind(p), a, b + 1, 9, 9 + i % 2 * 2, (f / 8 + i * .3) % 1, 2, i * .2); p.px(a - 4, b - 6, 9, 1, '#9aa0aa'); if (on && i % 2) p.px(a - 3, b - 9, 6, 3, '#7c3a24'); } })], { label: 'Churrasqueira', verb: ['Acender', 'Apagar'], anim: 8, rapido: true, use: [[5, 15, 'py'], [4, 15, 'py']], say: ['Hoje tem churrasco!', 'Brasa apagada.'] }),
// fire pit on the deck, with logs around it, open towards the kitchen door
    I('fogo', 2, 8, 2, 2, (on, fr) => [P([.2, .2, 0, 1.6, 1.6, 58], p => {
      const [a, b] = p.pt(1, 1); for (let i = 0; i < 12; i++) { const w = i * .5236, x = a + Math.cos(w) * 21, y = b + Math.sin(w) * 10; p.oval(x, y, 5, 4, INK); p.oval(x, y, 4, 3, i % 2 ? '#8d8373' : '#a79b8a'); p.px(x - 2, y - 2, 3, 1, '#c9bfae'); }
      p.oval(a, b, 15, 7, '#3a2f2a'); p.px(a - 12, b - 4, 24, 4, '#6d3a24'); p.px(a - 8, b - 6, 16, 3, '#8a4a2e'); p.px(a - 12, b - 4, 2, 4, '#c79a63'); p.px(a + 10, b - 4, 2, 4, '#c79a63'); if (!on) { [[-6, -5], [0, -7], [5, -4]].forEach(([x, y]) => p.px(a + x, b + y, 2, 1, '#e8623a')); return; }
      p.oval(a, b - 1, 13, 5, '#8f2f1b'); p.oval(a, b - 1, 9, 3, '#e8623a'); chama(p.px.bind(p), a, b - 1, 27, 38, (fr || 0) / 8); p.px(a - 13, b, 11, 3, '#6d3a24'); p.px(a + 3, b, 11, 3, '#5a2f1f'); p.px(a - 13, b, 11, 1, '#a65a34'); p.px(a + 3, b, 11, 1, '#8a4a2e'); p.px(a - 3, b + 1, 7, 3, '#7a4227'); p.px(a - 2, b + 1, 5, 1, '#e8623a');
    })], { label: 'Fogueira', verb: ['Acender', 'Apagar'], anim: 8, rapido: true, use: [[4, 8, 'nx'], [1, 8, 'px'], [2, 10, 'ny'], [3, 7, 'py'], [1, 9, 'px'], [4, 9, 'nx']], say: ['Que quentinho!', 'Fogueira apagada.'] }),
    LOG('fogT1', 2, 6, 'py', '#b23b2e'), LOG('fogT2', 0, 8, 'px'), LOG('fogT3', 2, 11, 'ny', '#2f6b5d'),
    I('gas', 6, 17, 2, 1, () => [P([0, .05, 0, 1.9, .9, 15], p => { p.box(0, .05, 0, 1.9, .9, 15, '#b7ab9a'); p.decal([0, .95, 14], 'y', art(30, 12, r => { r(3, 1, 24, 11, C.black); for (let i = 3; i < 11; i += 2) r(4, i, 22, 1, '#565b66'); })); })]),
    // garage and front garden
    // Grey SUV with the rest in black: tall flat bonnet, seven slots between thin headlamps, squared arches, floating roof.
    // Side view heights: sill 6, belt 28 to 30, roof 45. The front corners are cut so the nose does not look like a box.
    I('carro', 25, 3, 8, 4, on => [P([.1, .1, 0, 7.8, 3.5, 47], p => {
      const k = '#6a6f77', kl = '#a3a9b1', kt = '#868c95', kf = '#5c6169', bk = '#17191d', bk2 = '#2a2d34', gl = '#26323b', rx = '#54707e', ch = '#b4bac2';
      const Y = z => z > 28 ? 3.42 - (z - 28) * .02 : 3.45, side = (q, c, o = 0) => p.quad(q.map(([x, z]) => [x, Y(z) + o, z]), c), front = (y0, y1, z0, z1, c, x = 7.75) => p.quad([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], c);
      const canto = (a, b, z0, z1, c) => { const q = t => [7.75 - .5 * t, 3 + .45 * t]; p.quad([[...q(a), z0], [...q(b), z0], [...q(b), z1], [...q(a), z1]], c); }; // the cut corner, 0 at the nose and 1 at the side
      const roda = (x, r, h, c) => p.fill(Array.from({ length: 24 }, (_, i) => { const t = i * Math.PI / 12; return p.pt(x + Math.cos(t) * r, 3.47, 10.5 + Math.sin(t) * h); }), c);
      p.quad([[.3, .3, 0], [7.3, .3, 0], [7.75, .7, 0], [7.75, 3.05, 0], [7.3, 3.5, 0], [.3, 3.5, 0]], INK);
      // body
      side([[.2, 6], [7.25, 6], [7.25, 26], [5.3, 28.5], [.2, 30], [.12, 20]], k); canto(0, 1, 6, 26, '#62676f'); front(.6, 3, 6, 25.5, kf);
      // bonnet, with the raised middle and its two creases
      p.quad([[5.2, .15, 28.5], [5.2, 3.42, 28.5], [7.25, 3.45, 26], [7.7, 3, 25.5], [7.7, .6, 25.5], [7.25, .15, 26]], kt); p.quad([[5.3, .95, 29], [5.3, 2.65, 29], [7.6, 2.4, 26], [7.6, 1.2, 26]], '#8f959e'); p.quad([[5.3, 2.65, 29], [7.6, 2.4, 26], [7.6, 2.5, 25.7], [5.3, 2.8, 28.6]], '#70767f'); p.quad([[5.3, .95, 29], [7.6, 1.2, 26], [7.6, 1.27, 26], [5.3, 1.05, 29]], kl); p.quad([[7.5, .6, 26], [7.5, 3, 26], [7.72, 3, 25.6], [7.72, .6, 25.6]], kl);
      // cabin: black all around, windows on top, body coloured pillar at the back
      side([[.25, 29], [.75, 43.5], [1.4, 45], [4.05, 45], [5.4, 28.5]], bk); p.quad([[5.45, .35, 28.5], [5.45, 3.3, 28.5], [4.05, 3.02, 45], [4.05, .55, 45]], bk); p.quad([[5.3, .5, 30], [5.3, 3.14, 30], [4.15, 2.92, 43.5], [4.15, .68, 43.5]], gl);
      p.quad([[5.2, 1, 31.5], [5.2, 1.75, 31.5], [4.3, 1.6, 42], [4.3, 1.02, 42]], rx); p.quad([[5.2, 1.95, 31.5], [5.2, 2.12, 31.5], [4.3, 1.92, 42], [4.3, 1.78, 42]], '#3d5561');
      side([[.25, 29.5], [.66, 41], [1.02, 41], [1.5, 30]], k); side([[1.72, 31.5], [1.3, 40], [1.4, 41.5], [1.85, 41.5], [1.95, 31.5]], gl); side([[2.05, 31], [1.98, 42], [2.95, 42.5], [3, 30.5]], gl); side([[3.15, 30.5], [3.15, 42.5], [3.95, 42.5], [4.95, 30]], gl);
      side([[2.2, 32], [2.5, 41], [2.72, 41], [2.42, 32]], rx); side([[3.4, 32], [3.65, 41], [3.85, 41], [3.62, 32]], rx);
      p.quad([[.75, .6, 43.5], [.75, 3.08, 43.5], [1.4, 3.04, 45], [4.05, 3.02, 45], [4.05, .55, 45], [1.4, .55, 45]], bk2); p.quad([[1.7, 1, 45], [3.6, 1, 45], [3.6, 2.55, 45], [1.7, 2.55, 45]], '#363a42'); p.quad([[1.1, .72, 46], [3.9, .72, 46], [3.9, .84, 46], [1.1, .84, 46]], '#565b66'); p.box(1.1, 2.82, 45, 2.8, .12, 2, bk, '#6d727c');
      // side: shoulder, doors, handles, black cladding with squared arches
      side([[.18, 28], [7.2, 24.6], [7.2, 25.6], [.2, 29]], kl); side([[.2, 17], [7.25, 15], [7.25, 16], [.2, 18]], '#777c85'); side([[.15, 6], [7.25, 6], [7.25, 9.5], [.15, 9.5]], bk); side([[2.5, 9.5], [5.1, 9.5], [5.1, 10.5], [2.5, 10.5]], '#4c5159'); [3.05, 5.02].forEach(x => side([[x, 10], [x + .07, 10], [x + .07, 28], [x, 28]], '#43474e')); side([[2.05, 18], [2.12, 18], [2.05, 28.5], [1.98, 28.5]], '#43474e'); [2.5, 4.35].forEach(x => side([[x, 23], [x + .42, 23], [x + .42, 24.5], [x, 24.5]], bk));
      p.box(4.75, 3.4, 28.5, .28, .42, 5, bk, '#3a3e46');
      [1.5, 6.1].forEach(x => { side([[x - .82, 6], [x - .78, 16], [x - .5, 22.5], [x + .5, 22.5], [x + .78, 16], [x + .82, 6]], bk, .01); roda(x, .6, 10.5, '#0d0e11'); roda(x, .44, 7.7, '#30343b'); roda(x, .37, 6.5, '#15171b'); for (let i = 0; i < 5; i++) { const t = i * Math.PI * .4 + .3, c = Math.cos(t), s = Math.sin(t); p.fill([[-.06, -1], [.36, -.8], [.36, .8], [-.06, 1]].map(([a, b]) => p.pt(x + c * a - s * b * .055, 3.48, 10.5 + (s * a + c * b * .055) * 17.5)), '#8a909a'); } roda(x, .1, 1.8, '#b4bac2'); });
      // nose: seven slots, thin lamps that wrap the corner, wide black intake and the plate
      front(.6, 3, 18, 25, bk); canto(0, .8, 20.5, 25, bk); front(.6, 3, 24.2, 25, ch); const [gx, gy] = p.pt(7.75, 2.5, 24); for (let i = 0; i < 8; i++) p.px(gx + i * 3, gy - Math.round(i * 1.5), 1, 6, ch); // eight bars make the seven slots
      const fa = on ? '#fff7cf' : '#c3d1d8', fb = on ? '#ffffff' : '#eef5f7'; [[.62, 1.04], [2.57, 3]].forEach(([a, b]) => { front(a, b, 21, 23.8, fa); front(a, b, 23, 24.2, fb); }); canto(0, .7, 21.2, 23.8, fa); canto(0, .7, 23, 24.2, fb);
      front(.6, 3, 6, 9, bk); canto(0, 1, 6, 9.5, bk); p.quad([[7.76, .75, 8.5], [7.76, 2.85, 8.5], [7.76, 2.6, 15.5], [7.76, 1, 15.5]], bk); front(1, 2.6, 6.5, 8, '#8f959e', 7.77); canto(.15, .75, 11, 15.5, bk); canto(.3, .65, 12, 14.5, on ? '#fff0b0' : '#6d727c');
      front(1.33, 2.3, 8.8, 14.2, '#f1f1ec', 7.78); front(1.33, 2.3, 13, 14.2, '#3d68b2', 7.78);
      if (on) [[.62, 1.04], [2.57, 3]].forEach(([a, b]) => p.quad([[7.95, a, 0], [7.95, b, 0], [9.2, b + .3, 0], [9.2, a - .3, 0]], 'rgba(255,240,170,.35)'));
    })], { label: 'Geep Compass Night Eagle', verb: ['Acender os faróis', 'Apagar os faróis'], use: [[29, 7, 'ny'], [28, 7, 'ny'], [30, 7, 'ny']], say: ['Bi-bi!', 'Faróis apagados.'] }),
    I('oliveira', 36, 15, 1, 1, () => [P([.3, .3, 0, .4, .4, 62], p => { const [x, y] = p.pt(.5, .5, 0); p.fill([[x - 3, y], [x + 3, y], [x + 1, y - 26], [x - 2, y - 26]], '#8a7560'); p.leaf(x, y - 18, x - 14, y - 38, 1.6, '#8a7560'); p.leaf(x, y - 18, x + 13, y - 40, 1.6, '#8a7560'); const n = seeded(77); [['#6f8a63', 0], ['#8ea57c', -3], ['#b3c49b', -6]].forEach(([k, o], j) => { for (let i = 0; i < 120 - j * 35; i++) { const a = n() * 6.3, r = Math.sqrt(n()); p.px(x + Math.cos(a) * r * 21 + o / 2, y - 42 + Math.sin(a) * r * 15 + o, 3, 2, k); } }); })]),
    ...[[33, 13], [33, 15], [33, 17], [38, 13], [39, 17], [31, 19]].map(([x, y], i) => I('lavanda' + i, x, y, 1, 1, () => [P([.15, .15, 0, .7, .7, 16], Mato.em('lavanda', i))])),
    // Lani's kennel, on the back lawn
    I('casinha', 0, 4, 2, 2, () => [P([.1, .1, 0, 1.8, 1.8, 36], p => {
      const k = '#efe6d6', x = 1.65; p.box(.2, .2, 0, 1.45, 1.6, 15, k);
      p.quad([[x, .2, 15], [x, 1.8, 15], [x, 1, 30]], dim(k)); p.quad([[x + .01, .62, 0], [x + .01, 1.38, 0], [x + .01, 1.38, 9], [x + .01, 1.2, 13], [x + .01, .8, 13], [x + .01, .62, 9]], INK); p.quad([[x + .02, .7, 0], [x + .02, 1.3, 0], [x + .02, 1.3, 3], [x + .02, .7, 3]], '#c4562f');
      p.quad([[.05, 1, 32], [1.85, 1, 32], [1.85, 2, 13], [.05, 2, 13]], '#a8462f'); [18, 23, 28].forEach(z => { const y = 1 + (32 - z) / 19; p.quad([[.05, y, z], [1.85, y, z], [1.85, y, z + 1], [.05, y, z + 1]], '#8a3824'); }); p.quad([[.05, 1, 32], [1.85, 1, 32], [1.85, 1.08, 31], [.05, 1.08, 31]], '#d0694c'); p.quad([[1.85, 0, 13], [1.85, 1, 32], [1.85, 1, 29], [1.85, .15, 13]], '#7d3020');
      // name plate in 3x5 letters
      p.decal([.35, 1.82, 12], 'y', art(19, 9, r => { r(0, 0, 19, 9, '#fff6e0'); [['100', '100', '100', '100', '111'], ['010', '101', '111', '101', '101'], ['101', '111', '111', '111', '101'], ['111', '010', '010', '010', '111']].forEach((l, i) => l.forEach((row, y) => [...row].forEach((c, a) => c === '1' && r(2 + i * 4 + a, 2 + y, 1, 1, '#8a3824')))); }));
    })], { label: 'Casinha da Lani', verb: 'Dormir', use: [[2, 5, 'nx'], [2, 4, 'nx']] }),
    I('palmeira', 2, 1, 1, 1, () => plant('#5b5f69', true)), I('planta1', 27, 9, 1, 1, () => plant('#e9e1d3', true)), I('vasoP', 28, 11, 1, 1, () => plant('#3b3f47')), I('vasoL', 1, 13, 1, 1, () => plant('#3b3f47')), I('vasoF', 1, 18, 1, 1, () => plant('#e9e1d3', true))
  ];

  /* ---------- collision and path ---------- */
  const solid = new Set(), key = (x, y) => x * 100 + y;
  // chairs are `soft`: people squeeze past them, but routes prefer the open floor and nobody stops there
  const soft = new Set(), isSoft = (x, y) => soft.has(key(x, y));
  const block = i => { if (i.soft) soft.add(key(i.x, i.y)); else if (!i.noSolid) for (let a = 0; a < i.w; a++) for (let b = 0; b < i.d; b++) solid.add(key(i.x + a, i.y + b)); }; ITEMS.forEach(block);
  // edge(ax,c,t): is there a wall between the tiles on both sides of line c at position t?
  const edges = new Set(), fence = w => { for (let t = w.a; t < w.b; t++) if (!(w.doors || []).includes(t)) edges.add(w.ax + w.c + '_' + t); }; WALLS.forEach(fence);
  // adds a whole place to the world: { n, rect, zones, zone(x, y), floor(x, y), walls, items } with walls and items already at n * UP
  function juntar(L) { L = hooks.limpa?.(L) || L; if (L.n) PLACES[L.n] = L; Object.assign(ZONES, L.zones); WALLS.push(...L.walls); ITEMS.push(...L.items); L.items.forEach(i => { if (i.saida) i.noSolid = i.noShadow = true; }); L.items.forEach(block); L.walls.forEach(fence); }
  // takes pieces of an island away (tudo: its walls too) and gives the floor back; what stays is blocked again
  function tira(n, f, tudo) {
    for (let i = ITEMS.length; i--;) { const it = ITEMS[i]; if (isle(it.x) !== n || !f(it)) continue; ITEMS.splice(i, 1); for (let a = 0; a < it.w; a++) for (let b = 0; b < it.d; b++) { solid.delete(key(it.x + a, it.y + b)); soft.delete(key(it.x + a, it.y + b)); } esquece(it.id + '|'); }
    if (tudo) for (let i = WALLS.length; i--;) { const w = WALLS[i]; if (wallIsle(w) !== n) continue; WALLS.splice(i, 1); for (let t = w.a; t < w.b; t++) edges.delete(w.ax + w.c + '_' + t); }
    ITEMS.forEach(i => { if (isle(i.x) === n) block(i); });
  }
  const esquece = c => { for (const k in spriteCache) if (k.startsWith(c)) delete spriteCache[k]; };
  const inPlace = (x, y) => { const L = PLACES[isle(x)], a = x % UP; return !!L && !L.costa && a >= L.rect[0] && y >= L.rect[1] && a < L.rect[2] && y < L.rect[3] && !(L.limite && !L.limite(a, y)); };
  const inside = (x, y) => x >= 2 * UP ? inPlace(x, y) : x >= UP ? x >= UP + 2 && y >= 3 && x < UP + 32 && y < 17 && zone(x, y) !== 'vao' : x >= 0 && y >= 0 && x < GX && y < GY, free = (x, y) => inside(x, y) && !solid.has(key(x, y));
  const step1 = (x, y, dx, dy) => isle(x + dx) !== isle(x) ? false : dx ? !edges.has('X' + (dx > 0 ? x + 1 : x) + '_' + y) : !edges.has('Y' + (dy > 0 ? y + 1 : y) + '_' + x);
  const can = (x, y, dx, dy) => { if (dx && dy) return free(x + dx, y) && free(x, y + dy) && can(x, y, dx, 0) && can(x + dx, y, 0, dy) && can(x, y, 0, dy) && can(x, y + dy, dx, 0); return free(x + dx, y + dy) && step1(x, y, dx, dy); };
  const DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  // People are drawn in eight directions; whoever has only the four diagonals (the dog) asks for `along` = tiles only.
  const WAYS = [[1, 0, 19.8], [0, 1, 19.8], [-1, 0, 19.8], [0, -1, 19.8], [1, 1, 23.2], [-1, -1, 23.2], [1, -1, 32], [-1, 1, 32]], TURN = 14;
  // Dijkstra over (tile, heading), so fewer turns win. Returns every tile up to the closest goal, or null
  function path(x, y, goals, hx = 0, hy = 0, along) {
    const want = new Set(goals.map(g => key(g[0], g[1]))), first = { x, y, h: WAYS.findIndex(w => w[0] === hx && w[1] === hy), d: 0, from: null }, best = new Map(), done = new Set(), heap = [first];
    const up = n => { let i = heap.push(n) - 1; while (i) { const q = (i - 1) >> 1; if (heap[q].d <= n.d) break; heap[i] = heap[q]; i = q; } heap[i] = n; };
    const pop = () => { const top = heap[0], n = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1].d < heap[c].d) c++; if (heap[c].d >= n.d) break; heap[i] = heap[c]; i = c; } heap[i] = n; } return top; };
    while (heap.length) {
      const n = pop(), k = key(n.x, n.y) + ':' + n.h; if (done.has(k)) continue; done.add(k);
      if (want.has(key(n.x, n.y))) { const out = []; for (let q = n; q.from; q = q.from) out.unshift([q.x, q.y]); return out; }
      WAYS.forEach(([a, e, c], h) => { if (along && h > 3 || !can(n.x, n.y, a, e)) return; const d = n.d + c + (isSoft(n.x + a, n.y + e) ? 60 : 0) + (n.h >= 0 && n.h !== h ? TURN : 0), m = key(n.x + a, n.y + e) + ':' + h; if (best.get(m) <= d) return; best.set(m, d); up({ x: n.x + a, y: n.y + e, h, d, from: n }); });
    }
    return null;
  }
  // tiles next to a seat from which you can sit down
  const beside = (x, y) => DIRS.slice(0, 4).map(([a, b]) => [x + a, y + b]).filter(([a, b]) => free(a, b) && step1(x, y, a - x, b - y)).sort((p, q) => isSoft(...p) - isSoft(...q));

  /* ---------- draw order ---------- */
  const EPS = .01;
  // -1: a goes behind b; 1: in front; 0: no matter. f = [x0,y0,z0,x1,y1,z1]
  function order(a, b) {
    const ab = a[3] <= b[0] + EPS || a[4] <= b[1] + EPS || a[5] <= b[2] + EPS, ba = b[3] <= a[0] + EPS || b[4] <= a[1] + EPS || b[5] <= a[2] + EPS;
    if (ab && ba) { const xy = (a[3] <= b[0] + EPS || a[4] <= b[1] + EPS), yx = (b[3] <= a[0] + EPS || b[4] <= a[1] + EPS); return xy === yx ? 0 : xy ? -1 : 1; }
    return ab ? -1 : ba ? 1 : 0;
  }
  const spriteCache = {};
  function itemSprites(it, on, frame) {
    const f = (on || it.always) && it.anim ? frame % it.anim : 0, k = it.id + '|' + (on || '') + '|' + f;
    return spriteCache[k] ||= it.parts(on || false, f).map(p => ({ ...sprite(p.fp, p.draw, !it.liso && !p.draw.liso, p.ghost), x: it.x, y: it.y, item: it }));
  }
  // a wall stands on the far edge of its tile, so for the draw order it is only a thin sheet there: whatever shares the tile stays behind it
  const place = s => { const [x, y, z, w, d, h] = s.fp; s.box = [s.x + x, s.y + y, z, s.x + x + w, s.y + y + d, z + h]; if (s.wall) s.box[s.wall.ax === 'Y' ? 1 : 0] += T - .05; s.sx = SCENE.ox + (s.x - s.y) * 16 + s.dx; s.sy = SCENE.oy + (s.x + s.y) * 8 + s.dy; return s; };
  const toScreen = (x, y, z = 0) => [SCENE.ox + (x - y) * 16, SCENE.oy + (x + y) * 8 - z];
  const toTile = (sx, sy) => { const a = (sx - SCENE.ox) / 16, b = (sy - SCENE.oy) / 8; return [Math.floor((a + b) / 2), Math.floor((b - a) / 2)]; };

  // may a body stand centred at (x, y)? Positions use the tile index as the centre of the tile
  const BODY = .27;
  function fits(x, y) {
    const a = Math.round(x), b = Math.round(y); if (!free(a, b)) return false; const dx = Math.abs(x - a) > .5 - BODY ? Math.sign(x - a) : 0, dy = Math.abs(y - b) > .5 - BODY ? Math.sign(y - b) : 0;
    return (!dx || can(a, b, dx, 0)) && (!dy || can(a, b, 0, dy)) && (!dx || !dy || can(a, b, dx, dy));
  }
  // height of the stairs under a tile position, for the climb
  const stair = (x, y) => y < 14 ? Math.max(0, Math.min(28, Math.floor((x + .5 - 25.3) / .75 + 1) * 4)) : x > 29.4 ? 28 : 36 + Math.floor((29.4 - x) / .75) * 7;
  // places written in tiles of their own island: ponha/muro move them to the shared grid
  const rotulo = (i, q) => { const d = Object.getOwnPropertyDescriptor(i, 'label'); return d?.get ? Object.defineProperty(q, 'label', d) : q; }; // a label that is read each time (the price in the shops) stays so in the copy
  const ponha = (n, l, o = 0) => { const D = n * UP + o; return l.map(i => rotulo(i, { ...i, x: i.x + D, seats: i.seats?.map(s => ({ ...s, x: s.x + D })), lie: i.lie?.map(s => ({ ...s, x: s.x + D })), use: i.use?.map(([x, y, d]) => [x + D, y, d]), slide: i.slide?.map(([x, y]) => [x + D, y]) })); };
  const muro = (n, l, o = 0) => { const D = n * UP + o; return l.map(w => w.ax === 'Y' ? { ...w, a: w.a + D, b: w.b + D, doors: w.doors?.map(t => t + D), glass: w.glass?.map(t => t + D) } : { ...w, c: w.c + D }); };
  // the pool table of the games room and the bowling alley; mesa() is Sinuca.mesa(), made on the first click
  const sinuca = (id, x, y, mesa) => I(id, x, y, 4, 2, () => [P([.05, .05, 0, 3.9, 1.9, 22], p => { [[.2, .2], [3.5, .2], [.2, 1.5], [3.5, 1.5]].forEach(([a, b]) => p.box(a, b, 0, .3, .3, 10, '#4d2519')); p.box(.05, .05, 10, 3.9, 1.9, 7, '#6d3a24', '#8a4a2e'); p.flat(.25, .25, 3.5, 1.5, 17, '#2f8a63'); [[.25, .25], [2, .25], [3.7, .25], [.25, 1.7], [2, 1.7], [3.7, 1.7]].forEach(([a, b]) => { const [x, y] = p.pt(a, b, 17); p.oval(x, y, 3, 2, INK); }); [[2.6, 1, '#e2453a'], [2.8, .85, '#ffd35c'], [2.8, 1.15, '#4a86d8'], [3, .7, '#8c79d8'], [3, 1, INK], [3, 1.3, '#67b872'], [1, 1, '#ffffff']].forEach(([a, b, k]) => { const [x, y] = p.pt(a, b, 17); p.px(x - 1, y - 3, 3, 3, k); }); const [x, y] = p.pt(.4, 1.25, 19), [X, Y] = p.pt(.9, 1.05, 19); p.quad([[.1, 1.35, 19], [.9, 1.02, 19], [.9, 1.08, 19], [.1, 1.42, 19]], '#e0b878'); })], { label: 'Sinuca', verb: 'Jogar', acoes: J => [['Jogar sinuca', () => mesa().abrir(J)]], use: [[x + 1, y + 2, 'ny'], [x + 2, y + 2, 'ny'], [x - 1, y + 1, 'px'], [x + 4, y, 'nx']] });
  return { contorna, sizeOf, forget, tira, esquece, isSoft, juntar, isle, wallIsle, bakePlace, bakeSteps, hooks, PLACES, kit: { chama, sinuca, I, P, seat, CHAIR, plant, art, mix, lit, dim, seeded, chair, C, INK, T, ponha, muro },
    fits, GX, GY, UP, inside, floorUp, WALL, stair, bakeUpper, SCENE, ZONES, WALLS, ITEMS, zone, floorColor, buildWalls, bakeFloor, itemSprites, place, order, path, beside, can, free, toScreen, toTile, Pen, cv, FACE: { px: 'se', py: 'sw', nx: 'nw', ny: 'ne' } };
})();
if (typeof window !== 'undefined') window.Casa = Casa;
