// The zoo (island 14). Star of the place: the capybaras of the lake and their hot tub full of oranges.
// Tiles are local to the island. Art only depends on Casa.kit; behaviour only on the J api of lugares/LEIA.md.
{
  const { I, P, seat, art, lit, dim, seeded, INK, ponha, muro } = Casa.kit, N = 14, D = N * Casa.UP, { skin: SK, hairColor: HA, topColor: CL } = Avatar.COLORS;
  const f = (v, m = 1) => ((v % m) + m) % m, grain = (x, y) => { const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h); };

  // brush for an animal standing at (x, y): positive dx is where it looks, flip mirrors it
  const brush = (p, x, y, z = 0, flip = false) => {
    const [a, b] = p.pt(x, y, z).map(Math.round);
    return { r: (dx, dy, w, h, c) => p.px(flip ? a - dx - w : a + dx, b + dy, w, h, c), o: (dx, dy, rx, ry, c) => p.oval(flip ? a - dx : a + dx, b + dy, rx, ry, c), l: (x0, y0, x1, y1, w, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const X = Math.round(x0 + (x1 - x0) * i / n), Y = Math.round(y0 + (y1 - y0) * i / n); p.px(flip ? a - X - w : a + X, b + Y, w, w, c); } } };
  };
  const live = (id, x, y, w, d, h, draw, o) => I(id, x, y, w, d, (on, fr) => [P([.1, .1, 0, w - .2, d - .2, h], p => draw(p, on, fr))], { always: true, anim: 4, ...o });
  const nose = '#5a3a26';

  /* ---------- capybaras ---------- */
  const FUR = ['#a5703f', '#c08a54', '#7f522c'];
  function orange(q, x, y) { q.r(x - 2, y - 5, 5, 5, '#f28c28'); q.r(x - 1, y - 6, 3, 1, '#f28c28'); q.r(x - 1, y - 4, 1, 2, '#ffc27a'); q.r(x, y - 7, 1, 1, '#5d3a28'); q.r(x + 1, y - 7, 2, 1, '#558f5a'); }
  // the square muzzle, the tiny ears and the sleepy eye are what make it a capybara
  function capyHead(q, x, y, blink, chew, fruit) {
    const [a, b, c] = FUR; q.r(x - 6, y - 12, 4, 4, c); q.r(x - 5, y - 11, 2, 2, '#d9a37a'); q.r(x - 7, y - 9, 13, 12, a); q.r(x - 6, y - 10, 11, 1, a); q.r(x - 6, y - 10, 10, 2, b); q.r(x + 5, y - 7, 6, 10 + chew, a); q.r(x + 5, y - 7, 6, 2, b); q.r(x + 9, y - 6, 2, 5, nose); q.r(x + 10, y - 5, 1, 1, '#2d1c12'); q.r(x + 5, y + 1 + chew, 5, 1, c); q.r(x - 7, y + 1, 12, 2, c);
    if (blink) q.r(x, y - 5, 4, 1, INK); else { q.r(x + 1, y - 6, 3, 3, INK); q.r(x + 2, y - 6, 1, 1, '#ffffff'); q.r(x, y - 7, 4, 1, c); }
    if (fruit) orange(q, x - 1, y - 10);
  }
  const capy = (p, x, y, flip, fr, o = {}) => {
    const q = brush(p, x, y, 0, flip), [a, b, c] = FUR, blink = (fr + (o.t || 0)) % 4 === 3, chew = o.eat ? fr % 2 : 0;
    if (o.lie) { q.o(-5, -7, 17, 8, c); q.o(-5, -8, 17, 8, a); q.o(-7, -11, 12, 4, b); q.r(4, -3, 9, 3, c); q.r(-14, -2, 9, 2, c); capyHead(q, 12, -8, o.sleep || blink, chew, o.fruit); return; }
    [[-16, c], [3, c], [-12, a], [7, a]].forEach(([X, k], i) => { q.r(X, -7, 4, 7, k); q.r(X, -1, 5, 1, nose); }); q.o(-3, -13, 16, 9, c); q.o(-3, -14, 16, 9, a); q.o(-5, -18, 11, 4, b); capyHead(q, 13, -17, blink, chew, o.fruit);
  };
  const pup = (p, x, y, flip, fr) => { const q = brush(p, x, y, 0, flip), [a, b, c] = FUR.map(k => lit(k, .16)); [-6, 2].forEach(X => q.r(X, -3, 2, 3, c)); q.o(-1, -6, 7, 5, a); q.o(-2, -8, 5, 2, b); q.r(3, -13, 7, 7, a); q.r(3, -13, 6, 2, b); q.r(9, -11, 3, 5, a); q.r(11, -11, 1, 3, nose); q.r(3, -15, 2, 2, c); q.r(7, -11 + (fr === 3), 1, fr === 3 ? 1 : 2, INK); };
  // head and back above the water, with a moving wake
  const swim = (p, x, y, flip, fr) => { const q = brush(p, x, y, 0, flip), k = [0, 1, 1, 0][fr]; q.o(-5, 0, 19 + k, 5, '#8fd0de'); q.o(-5, 0, 15, 3, '#5fa8bf'); q.o(-6, -4 + k, 13, 5, FUR[0]); q.o(-8, -6 + k, 8, 2, FUR[1]); q.r(-20, 0, 32, 5, '#5fa8bf'); q.r(-18, 0, 27, 1, '#c5ecf2'); q.r(-12 - k, 3, 14, 1, '#8fd0de'); capyHead(q, 11, -3 + k, fr === 2, 0, false); q.r(3, 1, 20, 3, '#5fa8bf'); q.r(4, 0 + k, 18, 1, '#c5ecf2'); };

  /* ---------- the others ---------- */
  function monkey(p, x, y, z, flip, fr, hang) {
    const q = brush(p, x, y, z, flip), a = '#8a5a3c', b = '#e0b48c', s = [0, 1, 0, -1][fr];
    if (hang) { q.l(0, -34, -1 + s, -20, 2, a); q.l(6, -26, 4 + s, -18, 2, a); }
    q.o(s, -8, 6, 7, a); q.o(s + 1, -7, 3, 5, b); q.l(-4 + s, -3, -9 + s, 0, 2, a); q.l(-9 + s, 0, -11 + s, -6, 2, a); q.r(-4 + s, -2, 3, 5, a); q.r(2 + s, -2, 3, 5, a);
    if (!hang) { q.l(5 + s, -11, 9, -15 - fr % 2 * 3, 2, a); q.l(-5 + s, -11, -7, -5, 2, a); q.r(8, -20 - fr % 2 * 3, 2, 5, '#f7d23a'); q.r(9, -21 - fr % 2 * 3, 2, 3, '#f7d23a'); }
    q.o(s - 7, -20, 3, 3, b); q.o(s + 8, -20, 3, 3, b); q.o(s, -20, 7, 7, a); q.o(s + 1, -18, 5, 4, b); q.r(s - 2, -22, 2, 2, INK); q.r(s + 3, -22, 2, 2, INK); q.r(s - 1, -16, 5, 1, '#8a4a3a');
  }
  function lion(p, x, y, fr, up) {
    const q = brush(p, x, y), a = '#d99a45', b = '#ecb866', m = '#8c4a24', M = '#a8602e';
    q.l(-22, -5, -30, -10 - fr % 2 * 2, 2, a); q.o(-31, -12 - fr % 2 * 2, 3, 3, m); q.o(-8, -9, 18, 9, dim(a, .12)); q.o(-8, -10, 18, 9, a); q.o(-10, -14, 12, 4, b); q.r(2, -4, 16, 4, a); q.r(15, -4, 4, 4, b); q.r(-22, -4, 12, 4, dim(a, .12));
    const Y = up ? -25 : -16 + (fr === 1 ? 1 : 0); q.o(10, Y, 14, 14, m); for (let i = 0; i < 12; i++) { const w = i * .5236; q.o(10 + Math.cos(w) * 12, Y + Math.sin(w) * 12, 3, 3, i % 2 ? M : m); } q.o(11, Y, 9, 9, a); q.o(11, Y - 3, 7, 5, b); q.r(1, Y - 10, 4, 4, a); q.r(16, Y - 10, 4, 4, a);
    if (up) { q.r(7, Y - 3, 2, 3, INK); q.r(14, Y - 3, 2, 3, INK); q.r(6, Y - 5, 3, 1, m); q.r(14, Y - 5, 3, 1, m); q.r(8, Y + 3, 8, 6, '#7a1f28'); q.r(8, Y + 3, 2, 2, '#ffffff'); q.r(14, Y + 3, 2, 2, '#ffffff'); q.r(10, Y + 7, 4, 2, '#e8808a'); } else { q.r(6, Y - 1, 4, 1, INK); q.r(13, Y - 1, 4, 1, INK); q.r(8, Y + 2, 8, 4, '#f7e3c0'); if (fr < 2) { q.r(20 + fr * 2, Y - 14 - fr * 3, 4, 1, '#ffffff'); q.r(22 + fr * 2, Y - 13 - fr * 3, 1, 1, '#ffffff'); q.r(20 + fr * 2, Y - 12 - fr * 3, 4, 1, '#ffffff'); } } q.r(10, Y + 1, 4, 2, nose);
  }
  function giraffe(p, x, y, fr, low) {
    const q = brush(p, x, y), a = '#edc06a', b = '#f7d893', s = '#a8642c', n = fr % 2;
    [[-15, dim(a)], [6, dim(a)], [-10, a], [11, a]].forEach(([X, k]) => { q.r(X, -30, 4, 30, k); q.r(X, -3, 4, 3, s); }); q.o(-1, -37, 17, 10, a); q.o(-3, -42, 11, 4, b); q.l(-17, -40, -20 - n, -26, 1, a); q.r(-21 - n, -27, 3, 5, s);
    [[-12, -40, 6, 5], [-3, -44, 6, 5], [4, -38, 6, 6], [-6, -35, 6, 5], [-14, -33, 4, 4]].forEach(v => q.r(...v, s));
    const [hx, hy] = low ? [36, -50 + n] : [21, -88]; for (let i = 0; i <= 24; i++) { const t = i / 24, X = 9 + (hx - 12) * t, Y = -42 + (hy + 46) * t; q.r(Math.round(X), Math.round(Y), Math.round(9 - 3 * t), 4, a); q.r(Math.round(X) - 1, Math.round(Y), 2, 4, s); if (i % 5 === 2) q.r(Math.round(X) + 3, Math.round(Y), 3, 4, s); }
    q.r(hx - 5, hy - 6, 11, 9, a); q.r(hx - 4, hy - 6, 9, 2, b); q.r(hx + 5, hy - 3, 8, 6, b); q.r(hx + 11, hy - 2, 2, 2, s); q.r(hx + 5, hy + 3 + n, 7, 1, s); [-3, 2].forEach(X => { q.r(hx + X, hy - 11, 1, 5, a); q.r(hx + X - 1, hy - 13, 3, 3, s); }); q.r(hx - 9, hy - 6, 4, 3, a); q.r(hx + 1, hy - 4, 3, 3, INK); q.r(hx + 2, hy - 4, 1, 1, '#fff'); if (low) { q.r(hx + 11, hy + 2, 5, 2, '#558f5a'); q.r(hx + 14, hy, 3, 2, '#6da159'); }
  }
  function elephant(p, x, y, fr, spray) {
    const q = brush(p, x, y), a = '#9aa3b2', b = '#b4bcc8', c = '#7b8494', e = [0, 1, 2, 1][fr];
    [[-26, c], [2, c], [-19, a], [10, a]].forEach(([X, k]) => { q.r(X, -20, 9, 20, k); [1, 4, 7].forEach(i => q.r(X + i, -2, 2, 2, '#e9e3d7')); }); q.o(-6, -32, 25, 18, c); q.o(-6, -34, 25, 18, a); q.o(-9, -43, 17, 7, b); q.l(-30, -36, -33, -20 + e, 1, c); q.r(-34, -20 + e, 3, 4, INK);
    q.o(22, -40, 14, 14, a); q.o(23, -47, 9, 5, b); q.r(28, -40, 3, 3, INK); q.r(29, -40, 1, 1, '#ffffff'); q.r(27, -42, 5, 1, c); q.o(11 - e, -38, 9 - e, 13, c); q.o(11 - e, -38, 7 - e, 11, '#c9a3a8');
    if (spray) { q.l(32, -36, 41, -42, 6, a); q.l(41, -42, 42, -58, 5, a); q.l(41, -58, 34, -62, 4, b); for (let i = 0; i < 26; i++) { const t = (i * 7 + fr * 5) % 26 / 26; q.r(Math.round(32 - t * 44), Math.round(-64 - Math.sin(t * 3.1) * 16 + t * 26 + i % 4 * 2), 2, 2, i % 3 ? '#a9dfe9' : '#ffffff'); } } else { q.l(32, -36, 38, -22, 6, a); q.l(38, -22, 38 + e, -7, 5, a); q.l(38 + e, -6, 42 + e, -5, 3, b); [-28, -22, -16].forEach(Y => q.r(37, Y, 6, 1, c)); }
    q.l(30, -28, 36, -24, 2, '#f7f0e0');
  }
  function macaw(p, x, y, z, flip, fr, k) { const q = brush(p, x, y, z, flip), [a, b, c] = k, w = fr === 1 ? 2 : 0; q.r(-5, 2, 3, 15, a); q.r(-3, 2, 2, 12, b); q.o(0, -5, 5, 8, a); q.r(-5 - w, -9, 4, 12, b); q.r(-5 - w, -1, 4, 5, c); q.o(2, -15, 5, 5, a); q.r(3, -17, 4, 5, '#f7f0e0'); q.r(4, -16 + (fr === 3), 2, fr === 3 ? 1 : 2, INK); q.r(7, -17, 3, 3, INK); q.r(8, -14, 2, 3, INK); q.r(-1, 2, 4, 2, INK); }
  function penguin(p, x, y, flip, fr, small) { const q = brush(p, x, y, 0, flip), s = [0, 1, 0, -1][fr], k = '#262c3a'; if (small) { q.r(-3, -1, 2, 1, '#f0a03c'); q.r(1, -1, 2, 1, '#f0a03c'); q.o(s, -6, 5, 6, '#8d93a0'); q.o(s + 1, -5, 3, 4, '#dfe3e8'); q.o(s, -13, 4, 4, k); q.r(s, -14, 4, 3, '#ffffff'); q.r(s + 2, -13, 1, 1, INK); q.r(s + 4, -12, 2, 1, '#f0a03c'); return; } q.r(-4, -2, 4, 2, '#f0a03c'); q.r(1, -2, 4, 2, '#f0a03c'); q.o(s, -12, 7, 11, k); q.o(s + 2, -10, 5, 8, '#f7f5ee'); q.r(s - 8 - (fr === 1 ? 2 : 0), -16, 3, 9, k); q.r(s + 6 + (fr === 3 ? 1 : 0), -16, 2, 8, k); q.o(s, -24, 6, 6, k); q.r(s + 1, -23, 4, 4, '#f7f5ee'); q.r(s - 1, -21, 3, 3, '#f5b942'); q.r(s + 2, -25, 2, 2, '#ffffff'); q.r(s + 3, -25, 1, 2, INK); q.r(s + 6, -24, 4, 2, '#f0a03c'); }

  /* ---------- scenery ---------- */
  const solid = (id, x, y, w, d) => I(id, x, y, w, d, () => [], { noShadow: true });
  // rustic fence with a sign; along x (facing the visitor below) or along y
  const fence = (id, x, y, n, side, name) => I(id, x, y, side === 'y' ? n : 1, side === 'y' ? 1 : n, () => {
    const Y = side === 'y', parts = [P(Y ? [0, .62, 0, n, .2, 18] : [.62, 0, 0, .2, n, 18], p => { const w = '#8a5a38'; for (let i = 0; i <= n * 1; i++) { const u = Math.min(i, n - .16); Y ? p.box(u, .62, 0, .16, .16, 18, w) : p.box(.62, u, 0, .16, .16, 18, w); } [5, 12].forEach(z => Y ? p.box(0, .7, z, n, .08, 3, '#a8703f') : p.box(.7, 0, z, .08, n, 3, '#a8703f')); })];
    if (name) { const W = name.length * 8 + 9, u = n / 2 - W / 32; parts.push(P(Y ? [u, .84, 8, W / 16, .06, 13] : [.84, u, 8, .06, W / 16, 13], p => p.decal(Y ? [u, .9, 22] : [.9, u, 22], Y ? 'y' : 'x', art(W, 15, r => { r(0, 0, W, 15, '#5d3a28'); r(1, 1, W - 2, 13, '#f0dcb0'); text(r, name, 5, 3, 2, '#5d3a28'); })))); }
    return parts;
  });
  const ABC = { A: '757550', C: '344430', E: '747470', G: '345530', I: '722270', L: '444470', M: '577550', N: '755550', O: '755570', P: '757440', R: '656550', F: '747440', T: '722220', Z: '712470', V: '555520', S: '342160', U: '555570' };
  const text = (r, t, x, y, s, col) => [...t].forEach((c, i) => [...(ABC[c] || '00000')].slice(0, 5).forEach((row, j) => { for (let b = 0; b < 3; b++) if (+row & (4 >> b)) r(x + (i * 4 + b) * s, y + j * s, s, s, col); }));
  const bush = (id, x, y, s = 1) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 22], p => { const [a, b] = p.pt(.5, .5), n = seeded(x * 13 + y * 5 + 1); p.oval(a, b - 7, 14, 9, '#3f7a4f'); p.oval(a - 4, b - 12, 9, 7, '#558f5a'); p.oval(a + 5, b - 10, 8, 6, '#558f5a'); for (let i = 0; i < 16; i++) p.px(a - 12 + n() * 22, b - 17 + n() * 13, 3, 2, n() < .5 ? '#7bb066' : '#6da159'); if (s > 1) for (let i = 0; i < 6; i++) p.px(a - 10 + n() * 18, b - 15 + n() * 10, 2, 2, ['#f08bb4', '#fff1c4', '#e8b53a'][i % 3]); })]);
  const palm = (id, x, y) => I(id, x, y, 1, 1, () => [P([.35, .35, 0, .3, .3, 84], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 8, 4, '#5d4a35'); for (let i = 0; i < 60; i++) { const X = a + Math.round(Math.sin(i / 60 * 1.6) * 6); p.px(X - 3, b - i, 6, 1, i % 6 ? '#a07a50' : '#7a5b3a'); p.px(X + 1, b - i, 2, 1, i % 6 ? '#866440' : '#6a4d30'); } [[-26, -52], [28, -50], [-22, -74], [24, -74], [2, -86], [-30, -64], [32, -62], [-12, -46], [16, -44]].forEach(([u, v], i) => p.leaf(a + 6, b - 60, a + u, b + v, 4, i % 2 ? '#3f7a4f' : '#558f5a')); [[2, -58], [8, -57], [5, -54]].forEach(([u, v]) => p.oval(a + u, b + v, 3, 3, '#7a4c33')); })]);
  const bench = (id, x, y, dir) => { const Y = dir[1] === 'y', w = Y ? 2 : 1, d = Y ? 1 : 2, wood = '#b0744c', B = { px: [.08, .1, .12, 1.8], nx: [.8, .1, .12, 1.8], py: [.1, .08, 1.8, .12], ny: [.1, .8, 1.8, .12] }[dir]; return I(id, x, y, w, d, () => [P([.1, .1, 0, w - .2, d - .2, 9], p => { p.box(.15, .15, 0, w - .3, d - .3, 6, '#6d3a24'); p.box(.1, .1, 6, w - .2, d - .2, 3, wood); }), P([B[0], B[1], 9, B[2], B[3], 12], p => p.box(B[0], B[1], 9, B[2], B[3], 12, wood))], { label: 'Banco', verb: 'Sentar', seats: [0, 1].map(i => seat(x + (Y ? i : 0), y + (Y ? 0 : i), dir)) }); };
  const front = (x, y, n) => Array.from({ length: n }, (_, i) => [x + i, y, 'ny']), sideOf = (x, y, n) => Array.from({ length: n }, (_, i) => [x, y + i, 'nx']);

  const LX = 18, LY = 12, lake = (x, y) => ((x - LX) / 6.6) ** 2 + ((y - LY) / 3.1) ** 2 + Math.sin(x * 1.3 + y) * .05; // < 1 is water
  const water = []; for (let y = 8; y < 16; y++) for (let x = 11; x < 26; x++) if (!(x === 17 && y === 11) && !((x === 20 || x === 21) && y === 13) && !(x > 14 && x < 18 && y > 13) && !(x > 23 && y > 9 && y < 12) && !(y === 15 && x > 19 && x < 22) && lake(x + .5, y + .5) < 1) water.push([x, y]);

  const tub = I('zooOfuro', 28, 9, 4, 3, (on, fr) => {
    const wd = '#a8673f', c = [2, 1.5];
    const ring = (p, half) => { const [a, b] = p.pt(...c), R = 46, r = 23; for (let i = -R; i < R; i++) { const h = Math.round(r * Math.sqrt(1 - ((i + .5) / R) ** 2)); if (half) { p.px(a + i, b + h - 15, 1, 16, [wd, '#96582f', '#b77a4c'][Math.floor((i + 50) / 7) % 3]); p.px(a + i, b + h - 15, 1, 2, '#d39a66'); if ((i + 50) % 7 === 0) p.px(a + i, b + h - 13, 1, 14, '#6d3a24'); p.px(a + i, b + h - 9, 1, 2, '#565b66'); } else { p.px(a + i, b - h - 14, 1, h * 2, '#6fbccb'); p.px(a + i, b - h - 16, 1, 5, '#96582f'); p.px(a + i, b - h - 16, 1, 2, '#d39a66'); } } if (!half) { p.oval(a, b - 12, 36, 16, '#8bd0dc'); for (let i = 0; i < 12; i++) { const w = i * 2.4 + fr * .2; p.px(a + Math.cos(w) * 30, b - 11 + Math.sin(w) * 13, 5, 1, '#d6f4f8'); } } };
    return [P([0, 0, 0, 4, 3, 8], p => ring(p, false)), P([.9, 1, 8, .7, .6, 28], p => { const q = brush(p, 1.25, 1.3, 9); q.o(-3, -4, 12, 7, FUR[0]); q.o(-5, -8, 8, 3, FUR[1]); capyHead(q, 8, -9, true, 0, true); q.r(-15, 0, 30, 3, '#8bd0dc'); q.r(-14, 0, 27, 1, '#d6f4f8'); }),
      P([.6, 2.4, 0, 2.8, .5, 16], p => { const [a, b] = p.pt(...c); ring(p, true); [[-26, -8], [20, -4], [32, -13]].forEach(([u, v], i) => { const k = (fr + i) % 4 === 1 ? 1 : 0; p.px(a + u, b + v - 1 + k, 5, 4, '#f28c28'); p.px(a + u + 1, b + v - 1 + k, 1, 1, '#ffc27a'); }); }),
      P([1.4, 1.2, 40, .8, .8, 20], p => { const [a, b] = p.pt(1.8, 1.6, 36); [[-14, 0], [0, 5], [13, 2]].forEach(([u, v], i) => { for (let j = 0; j < 9; j++) if ((j + i) % 3) p.px(a + u + Math.round(Math.sin(j * .8 + fr * 1.57 + i) * 2), b - v - j * 2, 2, 2, '#ffffff'); }); })];
  }, { label: 'Ofurô das capivaras', verb: 'Molhar os pés', always: true, anim: 4, seats: [seat(29, 9, 'py', 13, .25, .1), seat(28, 10, 'px', 13, .15, .8)] });

  const kiosk = I('zooQuiosque', 7, 12, 3, 2, () => [P([.05, .05, 0, 2.9, 1.9, 74], p => {
    p.box(.1, .1, 0, 2.8, 1.7, 24, '#d9b678', '#8a5a38'); p.decal([.1, 1.8, 24], 'y', art(45, 24, r => { for (let i = 0; i < 45; i += 5) r(i, 0, 1, 24, '#b9935a'); r(13, 5, 18, 14, '#f0dcb0'); r(19, 9, 7, 7, '#f28c28'); r(21, 7, 3, 2, '#558f5a'); }));
    p.box(.05, 1.4, 24, 2.9, .55, 3, '#8a4a2e', '#b0744c'); [[.15, .15], [2.7, .15], [.15, 1.65], [2.7, 1.65]].forEach(([a, b]) => p.box(a, b, 24, .14, .14, 28, '#8a5a38')); p.box(.6, .3, 24, .8, .6, 14, '#c4562f'); p.box(1.8, .3, 24, .7, .6, 9, '#e8b53a');
    [[.5, '#f28c28'], [1.1, '#6da159'], [1.7, '#d9434f'], [2.3, '#f7d23a']].forEach(([x, k]) => { p.box(x, 1.5, 27, .4, .3, 4, '#a8703f'); const [a, b] = p.pt(x + .2, 1.65, 33); p.oval(a - 2, b, 3, 2, k); p.oval(a + 2, b + 1, 3, 2, lit(k, .2)); });
    const n = 9; for (let i = 0; i < n; i++) p.box(-.1 + i * .345, -.05, 52 + Math.round(4 * Math.sin((i + .5) / n * 3.14)), .36, 2.15, 4, i % 2 ? '#c4362f' : '#f7ecd0');
  })], { label: 'Quiosque de comidinhas', loja: [{ nome: 'Maçã', preco: 3, tipo: 'maca', frase: 'Doce! A Catarina ficou de olho.' }, { nome: 'Água de coco', preco: 5, tipo: 'coco', frase: 'Geladinha.' }, { nome: 'Picolé', preco: 4, tipo: 'picole', frase: 'Cuidado com o macaco!' }, { nome: 'Pipoca', preco: 4, tipo: 'pipoca', frase: 'Só para humanos, hein?' }], verb: 'Pedir', use: front(7, 14, 3) });
  const mapSign = I('zooMapa', 22, 18, 2, 1, () => [P([.1, .4, 0, 1.8, .2, 44], p => { [.2, 1.65].forEach(x => p.box(x, .42, 0, .14, .14, 40, '#6d3a24')); p.box(.08, .44, 15, 1.84, .1, 27, '#8a5a38'); p.decal([.12, .55, 41], 'y', art(28, 25, r => { r(0, 0, 28, 25, '#a9cf86'); r(9, 9, 12, 6, '#5fa8bf'); r(2, 2, 6, 5, '#558f5a'); r(10, 2, 5, 5, '#e6c98c'); r(17, 2, 9, 5, '#d9b678'); r(1, 11, 5, 9, '#dcecef'); r(12, 11, 3, 2, FUR[0]); r(12, 17, 3, 8, '#d9ccb2'); r(22, 18, 4, 4, '#c4362f'); })); })], { label: 'Mapa do zoológico', verb: 'Ler', use: [[22, 19, 'ny'], [23, 19, 'ny']] });

  const tudo = [
    // back row: monkeys, giraffe, lion, elephant
    ...water.map(([x, y], i) => solid('zooAg' + i, x, y, 1, 1)),
    I('zooArvMac', 2, 1, 5, 2, () => [P([.2, .2, 0, .5, .5, 72], p => { p.box(.3, .3, 0, .3, .3, 62, '#7a5b46'); const [a, b] = p.pt(.45, .45, 58); [[-12, 4], [10, 3], [0, -8]].forEach(([u, v]) => p.oval(a + u, b + v, 14, 9, '#3f7a4f')); [[-10, 0], [8, -3]].forEach(([u, v]) => p.oval(a + u, b + v, 10, 5, '#6da159')); }), P([4.2, .3, 0, .5, .5, 66], p => { p.box(4.3, .4, 0, .3, .3, 58, '#7a5b46'); const [a, b] = p.pt(4.45, .55, 56); [[-10, 4], [11, 2], [0, -8]].forEach(([u, v]) => p.oval(a + u, b + v, 14, 9, '#3f7a4f')); [[-8, 0], [9, -4]].forEach(([u, v]) => p.oval(a + u, b + v, 9, 5, '#7bb066')); }), P([.7, .5, 46, 3.5, .2, 4], p => { for (let i = 0; i < 36; i++) { const x = .7 + i * .1; const [a, b] = p.pt(x, .55, 48 - Math.sin(i / 36 * 3.14) * 6); p.px(a, b, 2, 2, i % 3 ? '#c9a36a' : '#a8804a'); } })], { noShadow: true }),
    live('zooMacaco', 3, 1, 2, 1, 44, (p, on, fr) => monkey(p, 1, .6, 6, false, fr, true), { label: 'Macaco Caco', verb: 'Dar banana', use: front(4, 5, 4), noShadow: true }),
    live('zooMacaco2', 5, 2, 1, 1, 26, (p, on, fr) => monkey(p, .5, .5, 0, true, (fr + 1) % 4), { label: 'Macaca Nina', verb: 'Dar banana', use: front(4, 5, 4) }),
    live('zooGirafa', 10, 1, 4, 2, 104, (p, on, fr) => giraffe(p, 1.7, 1, fr, on), { label: 'Girafa Gigi', verb: 'Dar folhinhas', use: front(11, 5, 4) }), bush('zooAr1', 15, 1), bush('zooAr2', 9, 2),
    I('zooPedra', 18, 0, 5, 3, () => [P([.1, .1, 0, 2, 1.4, 26], p => { p.box(.1, .1, 0, 1.9, 1.3, 14, '#b59a78', '#cfb591'); p.box(.3, .1, 14, 1.2, .9, 12, '#a78c6b', '#c9ad88'); })], { noShadow: true }),
    live('zooLeao', 20, 1, 3, 2, 44, (p, on, fr) => lion(p, 1.5, 1.2, fr, on), { label: 'Leão Simba-lá', verb: ['Rugir para ele', 'Deixar dormir'], use: front(19, 5, 6) }),
    live('zooElefante', 28, 1, 4, 2, 82, (p, on, fr) => elephant(p, 1.6, 1.4, fr, on), { label: 'Elefanta Filó', verb: ['Pedir um banho', 'Chega de água'], use: front(28, 5, 5) }), bush('zooAr3', 33, 1),
    fence('zooC1', 1, 4, 7, 'y', 'MACACOS'), fence('zooC2', 9, 4, 7, 'y', 'GIRAFA'), fence('zooC3', 17, 4, 8, 'y', 'LEAO'), fence('zooC4', 26, 4, 9, 'y', 'ELEFANTE'),
    // left column: macaws and penguins
    I('zooPoleiro', 1, 7, 2, 3, () => [P([.6, 1.2, 0, .5, .5, 62], p => { p.box(.75, 1.35, 0, .2, .2, 52, '#7a5b46'); p.box(.78, .1, 30, .14, 2.8, 3, '#8a6a50'); p.box(.78, .5, 48, .14, 1.9, 3, '#8a6a50'); })], { noShadow: true }),
    live('zooArara', 1, 7, 2, 3, 60, (p, on, fr) => { macaw(p, .85, .5, 35, false, fr, ['#d9433a', '#f2b93a', '#3f7fc4']); macaw(p, .85, 2.5, 35, true, (fr + 2) % 4, ['#2f6fc0', '#3f8fd9', '#f2b93a']); macaw(p, .85, 1.1, 53, false, (fr + 1) % 4, ['#3f9f5a', '#f2b93a', '#d9433a']); }, { noShadow: true, label: 'Araras tagarelas', verb: 'Conversar', use: sideOf(5, 7, 4) }),
    fence('zooC5', 4, 6, 6, 'x', 'ARARAS'),
    I('zooGelo', 0, 13, 3, 6, () => [P([.1, .2, 0, 1.2, 2, 30], p => { p.box(.1, .3, 0, 1.2, 1.8, 14, '#cfe6ee', '#f7fcff'); p.box(.1, .5, 14, .8, 1, 14, '#c0dce8', '#ffffff'); })], { noShadow: true }),
    live('zooPinguim', 2, 14, 1, 1, 32, (p, on, fr) => penguin(p, .5, .5, false, fr), { label: 'Pinguim Fred', verb: 'Dar peixinho', use: sideOf(5, 13, 3) }), live('zooPinguim2', 1, 17, 1, 1, 32, (p, on, fr) => { penguin(p, .5, .3, false, (fr + 2) % 4); penguin(p, 1.1, .75, false, fr, true); }, { label: 'Pinguim Zezé e o bebê', verb: 'Acenar', use: sideOf(5, 16, 3) }),
    fence('zooC6', 4, 12, 7, 'x', 'PINGUIM'),
    // the lake and the capybaras
    live('zooCap', 15, 14, 3, 2, 36, (p, on, fr) => capy(p, 1.5, 1.1, false, fr, { fruit: on, eat: on, t: 1 }), { label: 'Capivara Catarina', verb: 'Fazer carinho', noSolid: false, use: [[15, 16, 'ny'], [16, 16, 'ny'], [17, 16, 'ny'], [18, 15, 'nx']] }),
    live('zooCap2', 24, 10, 2, 2, 30, (p, on, fr) => capy(p, 1, 1.1, true, fr, { lie: true, sleep: true, t: 2, fruit: true }), { label: 'Capivara Soneca', verb: 'Fazer carinho', use: [[26, 10, 'nx'], [26, 11, 'nx'], [24, 12, 'ny'], [25, 12, 'ny']] }),
    live('zooFil', 20, 15, 2, 1, 20, (p, on, fr) => { pup(p, .4, .4, false, fr); pup(p, 1.3, .3, true, (fr + 2) % 4); pup(p, 1.2, .95, false, (fr + 1) % 4); }, { label: 'Capivarinhas', verb: 'Brincar', use: [[20, 16, 'ny'], [21, 16, 'ny'], [22, 15, 'nx']] }),
    { ...solid('zooLago', 17, 11, 1, 1), label: 'Capivaras nadadoras', verb: 'Chamar', use: [[17, 8, 'py'], [18, 8, 'py'], [18, 16, 'ny']] },
    I('zooVitoria', 20, 13, 2, 1, () => [P([0, 0, 0, 2, 1, 4], p => { [[.4, .4], [1.4, .6]].forEach(([x, y], i) => { const [a, b] = p.pt(x, y); p.oval(a, b, 8, 4, '#3f7a4f'); p.oval(a, b - 1, 7, 3, '#6da159'); if (i) { p.px(a - 2, b - 5, 5, 3, '#f08bb4'); p.px(a - 1, b - 6, 3, 2, '#fff1c4'); } }); })], { noShadow: true }),
    tub, kiosk, mapSign, bench('zooBa1', 28, 7, 'py'), bench('zooBa2', 13, 7, 'py'), bench('zooBa3', 7, 10, 'px'), bench('zooBa4', 28, 15, 'ny'), bench('zooBa5', 33, 10, 'nx'),
    palm('zooPa1', 26, 8), palm('zooPa2', 12, 18), palm('zooPa3', 36, 7), palm('zooPa4', 8, 18), palm('zooPa5', 32, 18), bush('zooMo1', 10, 9, 2), bush('zooMo2', 22, 8, 2), bush('zooMo3', 32, 14, 2), bush('zooMo4', 36, 12, 2), bush('zooMo5', 14, 18, 2), bush('zooMo6', 25, 18, 2), bush('zooMo7', 36, 17), bush('zooMo8', 35, 3),
    ...[17, 21].map((x, i) => I('zooPt' + i, x, 19, 1, 1, () => [P([.3, .3, 0, .4, .4, 40], p => { p.box(.3, .3, 0, .4, .4, 34, '#8a5a38', '#6d3a24'); p.box(.22, .22, 34, .56, .56, 4, '#f0dcb0'); const [a, b] = p.pt(.5, .5, 38); p.oval(a, b - 3, 5, 4, '#f28c28'); p.px(a, b - 9, 1, 3, '#5d3a28'); p.px(a + 1, b - 8, 3, 2, '#558f5a'); })])),
    I('saida_zoologico', 18, 19, 3, 1, () => [P([.1, .15, 0, 2.8, .7, 1], p => { p.flat(.1, .15, 2.8, .75, 1, '#5b4636'); p.flat(.2, .24, 2.6, .57, 1, '#a9845f'); })], { label: 'Saída do zoológico', verb: 'Sair', saida: true, use: [[19, 19, 'py'], [18, 19, 'py'], [20, 19, 'py']] })
  ];

  const dono = new Set(); tudo.forEach(i => { for (let a = 0; a < i.w; a++) for (let b = 0; b < i.d; b++) dono.add((i.x + a) + ',' + (i.y + b)); });
  const vazio = []; for (let x = 0; x < 37; x++) for (let y = 0; y < 20; y++) if ((y < 4 && x < 36 || x < 4) && !dono.has(x + ',' + y)) vazio.push(solid('zooV' + x + '_' + y, x, y, 1, 1)); // nobody walks inside the enclosures
  const items = tudo.concat(vazio);

  function floor(x, y) {
    const k = grain(x, y), tx = Math.floor(x), ty = Math.floor(y), grass = () => k < .08 ? '#4f8446' : k < .16 ? '#83b468' : (tx + ty) % 2 ? '#6da159' : '#69995a', sand = (a, b, c) => k < .1 ? b : k > .92 ? c : a;
    if (y < 4.7 && x > .4) { if (x < 8.4) return grass(); if (x < 16.4) return sand('#c9c07a', '#b3aa64', '#d9d08e'); if (x < 25.4) return sand('#e0bd80', '#c9a468', '#eccf98'); if (x < 35.2) { const m = ((x - 32) / 2) ** 2 + ((y - 3) / 1) ** 2; return m < 1 ? k < .1 ? '#8fd0de' : '#74bccf' : m < 1.35 ? '#9a7a52' : sand('#cfae78', '#b8955f', '#dcc08e'); } return grass(); }
    if (x < 4.7 && y > 5) { if (y < 12) return k < .12 ? '#5d9a58' : k < .2 ? '#a5794f' : '#4f8a4f'; const m = ((x - 3) / 1.5) ** 2 + ((y - 16) / 1) ** 2; return m < 1 && y > 12.4 ? '#7cc4dc' : k < .1 ? '#cfe6ee' : k > .9 ? '#ffffff' : '#e6f3f8'; }
    const L = lake(x, y); if (L < 1) { const w = Math.sin(x * 2.2 + y * 3.4) + Math.sin(y * 5 - x); return L > .9 ? '#8fd0de' : w > 1.55 ? '#c5ecf2' : L < .45 ? '#5296b0' : '#5fa8bf'; } if (L < 1.35) return sand('#dcc28a', '#c9ac70', '#ead6a4');
    const path = (y > 4.7 && y < 7) || (x > 5 && x < 7 && y > 4.7) || (y > 16 && y < 18 && x > 5 && x < 35) || (x > 18 && x < 21 && y > 16) || (x > 26 && x < 28 && y > 6.8 && y < 17) || (x > 32 && x < 36 && y > 15) || (x > 32 && x < 34 && y > 6 && y < 13);
    if (path) return f(x, 1) < .06 || f(y, 1) < .06 ? '#c3ad86' : k < .12 ? '#d0bb93' : '#dfcda6';
    if (k > .994) return ['#f7ecd0', '#e8b53a', '#d98ab8'][tx % 3]; return grass();
  }
  const forest = (r, w, h) => { const n = seeded(w + 3); r(0, 0, w, h, '#2f6048'); for (let i = 0; i < w * .5; i++) { const x = n() * w | 0, y = n() * (h - 18) | 0, s = 5 + n() * 7 | 0; r(x, y, s, s - 1, ['#3f7a4f', '#37704a', '#4a8655'][n() * 3 | 0]); r(x + 1, y, s - 3, 2, '#6da159'); } for (let x = 6; x < w; x += 26) { r(x, h - 34, 4, 34, '#6d4c3a'); r(x, h - 34, 1, 34, '#8a6a50'); } r(0, h - 9, w, 9, '#a58c6b'); for (let x = 0; x < w; x += 9) r(x, h - 9, 1, 9, '#8a7252'); r(0, h - 9, w, 1, '#c9b08a'); r(0, 0, w, 2, '#83b468'); };
  // two capybaras go round the lake; the time is everybody's, so all see them in the same spot
  const nadar = [{ v: 41000, k: .62, d: 1, f: 0 }, { v: 53000, k: .38, d: -1, f: 2.4 }], NADO = [false, true].map(flip => ({ id: 'zooNado' + flip, x: 0, y: 0, w: 1, d: 1, always: true, anim: 4, parts: (on, fr) => [P([0, 0, 0, 1, 1, 20], p => swim(p, .5, .5, flip, fr))] }));
  const nadando = J => nadar.map((c, i) => { const w = c.f + c.d * (J.calmo ? i * 2 : Date.now() / c.v * 6.283), x = LX - .5 + Math.cos(w) * 6.6 * c.k, y = LY - .5 + Math.sin(w) * 3.1 * c.k * 1.1, flip = (-Math.sin(w) * 6.6 - Math.cos(w) * 3.1) * c.d < 0, q = Casa.itemSprites(NADO[+flip], false, Math.floor(Date.now() / 420) + i)[0]; return { x, y, z: 0, w: 1.6, d: .8, h: 16, r: 0, item: 'zooLago', pinta: (g, X, Y) => g.drawImage(q.img, X + q.dx, Y - 8 + q.dy) }; });

  /* ---------- what one can do ---------- */
  const nota = (J, ...n) => n.forEach((f, i) => J.bip(f, .1, 'triangle', .05, i * .11));
  const BICHOS = { zooCap: 'capivara', zooMacaco: 'macaco', zooGirafa: 'girafa', zooElefante: 'elefanta', zooPinguim: 'pinguim', zooArara: 'araras' }, hoje = () => new Date().toDateString();
  // feeding the six kinds of animal pays once a day
  function tratou(J, id, t) {
    J.segura(null); nota(J, 520, 780); const a = J.lembra('zoo.trato', null), c = a?.dia === hoje() ? a : { dia: hoje(), quem: [], pago: false }; if (!c.quem.includes(id)) c.quem.push(id);
    const falta = Object.keys(BICHOS).filter(k => !c.quem.includes(k)); if (!falta.length && !c.pago) { c.pago = true; J.guarda('zoo.trato', c); return J.ganha(12, 'Todos os bichos de barriga cheia! A tratadora deu 12 moedas.'); }
    J.guarda('zoo.trato', c); J.diz(t + (falta.length && !c.pago ? ` Faltam: ${falta.map(k => BICHOS[k]).join(', ')}.` : ''));
  }
  const pisca = (J, id, ms, f) => { J.muda(id, true); f?.(); setTimeout(() => J.muda(id, false), ms); };
  const carinho = (J, ...t) => { J.pose('joia'); setTimeout(() => J.pose(''), 1600); nota(J, 660, 880); J.diz(J.sorteia(t)); };
  const ACOES = {
    zooCap: J => [['Fazer carinho', () => carinho(J, 'Ela fechou os olhos. Paz total.', 'Catarina encostou o focinho em você.', 'Pelo de vassoura, coração de almofada.')], ['Dar melancia', () => tratou(J, 'zooCap', 'Nhoc, nhoc, nhoc. Sumiu em três mordidas!')], J.estado('zooCap') ? ['Tirar a laranja da cabeça', () => { J.muda('zooCap', false); J.diz('Laranja guardada.'); }] : ['Pôr uma laranja na cabeça', () => { J.muda('zooCap', true); nota(J, 523, 659, 784); J.diz('Equilíbrio perfeito. Nem piscou.'); }], ['Tirar uma foto juntos', () => { J.pose('joia'); setTimeout(() => J.pose(''), 2500); J.anuncia('Xis com a capivara!'); }]],
    zooCap2: J => [['Fazer carinho', () => carinho(J, 'Zzz… mexeu uma orelhinha.', 'Ela suspirou bem fundo.')], ['Cochichar', () => J.diz(J.sorteia(['“Me acorda quando tiver melancia.”', '“Segunda-feira de novo? Volto a dormir.”']))]],
    zooFil: J => [['Brincar', () => carinho(J, 'As três correram em volta de você!', 'Uma cheirou o seu tênis e espirrou.')], ['Contar as capivarinhas', () => J.diz('Uma, duas, três… e a do meio trocou de lugar. Três!')]],
    zooLago: J => [['Chamar', () => J.diz('Elas olharam, pensaram e continuaram nadando.')], ['Jogar uma folhinha', () => { nota(J, 440, 520); J.diz('Plop! Já tem capivara chegando.'); }]],
    zooOfuro: J => [['Pôr mais laranjas', () => { nota(J, 520, 620); J.diz('Cheirinho de laranja no zoológico inteiro.'); }]],
    zooMacaco: J => [['Dar banana', () => tratou(J, 'zooMacaco', 'O Caco pegou a banana com o pé!')], ['Fazer careta', () => J.diz(J.sorteia(['Ele fez uma pior.', 'A Nina caiu na risada.', 'Empate técnico.']))]], zooMacaco2: J => ACOES.zooMacaco(J),
    zooGirafa: J => [['Dar folhinhas', () => pisca(J, 'zooGirafa', 6000, () => tratou(J, 'zooGirafa', 'Desceu lá de cima só para comer na sua mão.'))], ['Perguntar do tempo', () => J.diz(J.sorteia(['“Aqui em cima está ótimo.”', '“Vem chuva da esquerda.”']))]],
    zooLeao: J => [J.estado('zooLeao') ? ['Cantar para ele dormir', () => { J.muda('zooLeao', false); nota(J, 440, 392, 330); J.diz('Dormiu na segunda estrofe.'); }] : ['Rugir para ele', () => { J.muda('zooLeao', true); [110, 92, 80, 70].forEach((f, i) => J.bip(f, .22, 'sawtooth', .07, i * .12)); J.anuncia('Roaaar!'); }]],
    zooElefante: J => [['Dar amendoim', () => tratou(J, 'zooElefante', 'A Filó agradeceu com a tromba.')], J.estado('zooElefante') ? ['Fechar o chuveiro', () => { J.muda('zooElefante', false); J.diz('A Filó secou as orelhas.'); }] : ['Pedir um banho de tromba', () => { J.muda('zooElefante', true); nota(J, 300, 420, 560); J.diz('Chuáááá! Todo mundo molhado.'); }]],
    zooArara: J => [['Conversar', () => J.anuncia(J.sorteia(['Louro!', 'Currupaco!', 'Bom diaaa!'])) || setTimeout(() => J.diz(J.sorteia(['“Currupaco! Cadê o café?”', '“Bom dia! Bom dia! Bom dia!”', '“Capivara! Capivara!”'])), 1200)], ['Dar sementes', () => tratou(J, 'zooArara', 'Croc! As três falaram obrigado ao mesmo tempo.')]],
    zooPinguim: J => [['Dar peixinho', () => tratou(J, 'zooPinguim', 'O Fred engoliu inteiro e pediu outro.')], ['Andar igual a ele', () => J.diz('Vocês dois ficaram idênticos.')]], zooPinguim2: J => [['Acenar', () => carinho(J, 'O bebê acenou de volta!', 'A Zezé ajeitou o cachecol imaginário.')]],
    zooMapa: J => [['Ler', () => J.diz('No fundo: macacos, girafa, leão e elefanta. À esquerda: araras e pinguins. No meio: capivaras!')], ['Ver quem já comeu', () => { const a = J.lembra('zoo.trato', null), q = a?.dia === hoje() ? a.quem : [], falta = Object.keys(BICHOS).filter(k => !q.includes(k)); J.diz(falta.length ? 'Hoje ainda faltam: ' + falta.map(k => BICHOS[k]).join(', ') + '.' : 'Todo mundo já comeu hoje!'); }]]
  };
  items.forEach(i => { if (ACOES[i.id]) i.acoes = ACOES[i.id]; });
  Casa.juntar({ n: N, nome: 'Zoológico', rect: [0, 0, 37, 20], entrada: [19, 18, 'ne'], floor, slab: ['#7a5b46', '#8f8b84'], zones: { zoo: ['Zoológico', '', [D + 19, 17]] }, zone: () => 'zoo',
    lamps: [[13, 6, 90], [28, 7, 90], [6, 12, 90], [30, 11, 105], [34, 15, 90], [19, 18, 95], [16, 16, 80], [22, 6, 80]],
    walls: muro(N, [{ id: 'zooFundo', ax: 'Y', c: 0, a: 0, b: 37, h: 62, tall: () => true, face: forest }, { id: 'zooLado', ax: 'X', c: 0, a: 0, b: 20, h: 62, tall: () => true, face: forest }]), items: ponha(N, items), coisas: nadando,
    gente: [
      { id: 'zooJurema', nome: 'Jurema', look: { age: 'adulto', hair: 'coque', hairColor: HA[1], skin: SK[3], top: 'social', topColor: CL[15], bottom: 'calca', bottomColor: CL[17], shoe: 'bota', shoes: CL[11], head: 'palha', headColor: CL[15] }, rota: [[14, 6, 6, 'ne'], [24, 6, 5, 'ne'], [27, 14, 6, 'nw'], [22, 16, 5, 'ne'], [13, 16, 5, 'ne'], [6, 12, 6, 'nw']], falas: { oi: ['Bem-vindo ao zoológico!', 'Oi! Hoje as capivaras acordaram animadas. Quer dizer, acordaram.'], papo: ['Dê comida aos seis tipos de bicho e ganhe 12 moedas, uma vez por dia.', 'A Catarina equilibra laranja melhor do que eu.', 'O leão só ruge para quem ruge primeiro.', 'Pode molhar os pés no ofurô. A dona dele não se incomoda.'], sozinho: ['Cadê o balde de melancia?', 'Um, dois, três filhotes. Ufa.', 'Filó, para de molhar os visitantes!'] } },
      { id: 'zooOto', nome: 'Oto', look: { age: 'crianca', hair: 'cachos', hairColor: HA[5], skin: SK[1], top: 'listrada', topColor: CL[5], bottom: 'bermuda', bottomColor: CL[12], shoe: 'skate', shoes: CL[3], head: 'bone', headColor: CL[6] }, rota: [[20, 17, 5, 'ne'], [12, 6, 6, 'ne'], [6, 15, 6, 'nw'], [16, 17, 5, 'ne']], falas: { oi: ['Você viu a capivara de laranja?!', 'Oi! Eu já vi tudo três vezes.'], papo: ['Se eu crescer, quero ser capivara.', 'O pinguim anda igual ao meu tio.', 'A girafa come na mão! Eu juro!'], sozinho: ['Capivaaara!', 'Roar! Ninguém respondeu.', 'Só mais uma volta, mãe!'] } }
    ] });
}
