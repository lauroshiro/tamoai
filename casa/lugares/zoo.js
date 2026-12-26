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
  const FUR = ['#a5703f', '#c08a54'], bicho = Bichos.em; // solids already lit, from bichos.js
  const capy = (p, x, y, flip, fr, o = {}) => bicho(p, o.lie ? 'capivaraDorme' : o.fruit ? 'capivaraFruta' : 'capivara', x, y, 0, fr + (o.t || 0), flip);
  const pup = (p, x, y, flip, fr) => bicho(p, 'filhote', x, y, 0, fr, flip);
  // head and back above the water, with a moving wake
  const swim = (p, x, y, flip, fr) => bicho(p, 'capivaraNada', x, y, -13 - [0, 1, 1, 0][fr], fr, flip);

  /* ---------- the others ---------- */
  const monkey = (p, x, y, z, flip, fr, hang) => bicho(p, hang ? 'macacoGalho' : 'macaco', x, y, z, fr, flip);
  function lion(p, x, y, fr, up) {
    bicho(p, up ? 'leaoRuge' : 'leao', x, y, 0, fr); if (up || fr > 1) return; const [a, b] = p.pt(x, y).map(Math.round), z = (u, v, w, h) => p.px(a + u, b + v, w, h, '#ffffff'); // snoring
    z(18 + fr * 2, -24 - fr * 3, 4, 1); z(20 + fr * 2, -23 - fr * 3, 1, 1); z(18 + fr * 2, -22 - fr * 3, 4, 1);
  }
  const giraffe = (p, x, y, fr, low) => bicho(p, low ? 'girafaCome' : 'girafa', x, y, 0, fr);
  function elephant(p, x, y, fr, spray) {
    bicho(p, spray ? 'elefanteBanho' : 'elefante', x, y, 0, fr); if (!spray) return; const [a, b] = p.pt(x, y).map(Math.round);
    for (let i = 0; i < 34; i++) { const t = (i * 7 + fr * 5) % 34 / 34; p.px(a + Math.round(34 - t * 54), b + Math.round(-66 - Math.sin(t * 3.1) * 15 + t * 30 + i % 4 * 2), i % 5 ? 2 : 3, 2, ['#a9dfe9', '#d6f4f8', '#7cc4dc'][i % 3]); }
  }
  const macaw = (p, x, y, z, flip, fr, k) => bicho(p, 'arara' + k, x, y, z, fr, flip);
  const penguin = (p, x, y, flip, fr, small) => bicho(p, small ? 'pinguinho' : 'pinguim', x, y, 0, fr);

  /* ---------- scenery ---------- */
  const solid = (id, x, y, w, d) => I(id, x, y, w, d, () => [], { noShadow: true });
  // rustic fence with a sign; along x (facing the visitor below) or along y
  const fence = (id, x, y, n, side, name) => I(id, x, y, side === 'y' ? n : 1, side === 'y' ? 1 : n, () => {
    const Y = side === 'y', c = Y ? 'cercaY' : 'cercaX', em = (p, q, u) => Coisas.em(p, q, Y ? u : 0, Y ? 0 : u), parts = [P(Y ? [0, .62, 0, n, .2, 18] : [.62, 0, 0, .2, n, 18], p => { for (let i = 0; i < n; i++) em(p, c, i); for (let i = 0; i <= n; i++) em(p, c + 'P', Math.min(i, n - .16)); })];
    if (name) { const W = name.length * 8 + 9, u = n / 2 - W / 32; parts.push(P(Y ? [u, .84, 8, W / 16, .06, 13] : [.84, u, 8, .06, W / 16, 13], p => p.decal(Y ? [u, .9, 22] : [.9, u, 22], Y ? 'y' : 'x', art(W, 15, r => { r(0, 0, W, 15, '#5d3a28'); r(1, 1, W - 2, 13, '#f0dcb0'); text(r, name, 5, 3, 2, '#5d3a28'); })))); }
    return parts;
  });
  const ABC = { A: '757550', C: '344430', E: '747470', G: '345530', I: '722270', L: '444470', M: '577550', N: '755550', O: '755570', P: '757440', R: '656550', F: '747440', T: '722220', Z: '712470', V: '555520', S: '342160', U: '555570' };
  const text = (r, t, x, y, s, col) => [...t].forEach((c, i) => [...(ABC[c] || '00000')].slice(0, 5).forEach((row, j) => { for (let b = 0; b < 3; b++) if (+row & (4 >> b)) r(x + (i * 4 + b) * s, y + j * s, s, s, col); }));
  // the two trees where the monkeys play, h px up to the crown
  const macaca = (p, x, y, h, s) => { const [a, b] = p.pt(x, y).map(Math.round); Arvores.tronco(p, [[[a - 9, b + 2, 2.4], [a - 4, b - 6, 4], [a, b - 16, 5]], [[a + 9, b + 2, 2.4], [a + 4, b - 6, 4], [a, b - 16, 5]], [[a, b, 7], [a + 1, b - h * .5, 5], [a - 1, b - h, 4]]], s); Arvores.copa(p, [[a - 13, b - h + 3, 16, 11, -.1], [a + 13, b - h + 2, 16, 11, -.35], [a, b - h - 8, 19, 14, .1]], 'folha', s, 8); };
  const bush = (id, x, y, s = 1) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 34], Arvores.em(s > 1 ? 'florida' : 'moita', x * 3 + y))], { copa: 18 });
  const palm = (id, x, y) => I(id, x, y, 1, 1, () => [P([.35, .35, 0, .3, .3, 112], Arvores.em(x % 2 ? 'palmeira' : 'palmeiraE', x + y))], { copa: 26 });
  const bench = (id, x, y, dir) => ({ ...Casa.kit.banco(id, x, y, dir, '#b0744c'), label: 'Banco' });
  const front = (x, y, n) => Array.from({ length: n }, (_, i) => [x + i, y, 'ny']), sideOf = (x, y, n) => Array.from({ length: n }, (_, i) => [x, y + i, 'nx']);

  const LX = 18, LY = 12, lake = (x, y) => ((x - LX) / 6.6) ** 2 + ((y - LY) / 3.1) ** 2 + Math.sin(x * 1.3 + y) * .05; // < 1 is water
  const water = []; for (let y = 8; y < 16; y++) for (let x = 11; x < 26; x++) if (!(x === 17 && y === 11) && !((x === 20 || x === 21) && y === 13) && !(x > 14 && x < 18 && y > 13) && !(x > 23 && y > 9 && y < 12) && !(y === 15 && x > 19 && x < 22) && lake(x + .5, y + .5) < 1) water.push([x, y]);

  const tub = I('zooOfuro', 28, 9, 4, 3, (on, fr) => {
    const c = [2, 1.5], brilha = p => { const [a, b] = p.pt(...c); for (let i = 0; i < 12; i++) { const w = i * 2.4 + fr * .2; p.px(a + Math.cos(w) * 30, b - 11 + Math.sin(w) * 13, 5, 1, '#d6f4f8'); } };
    return [P([0, 0, 0, 4, 3, 8], p => { Coisas.em(p, 'tinaT'); brilha(p); }), P([.9, 1, 8, .7, .6, 28], p => { const [a, b] = p.pt(1.3, 1.3, 12).map(Math.round); p.oval(a, b - 1, 22, 8, '#d6f4f8'); p.oval(a, b - 1, 20, 7, '#8bd0dc'); bicho(p, 'capivaraBanho', 1.3, 1.3, -1, fr); }),
      P([.6, 2.4, 0, 2.8, .5, 16], p => { const [a, b] = p.pt(...c); Coisas.em(p, 'tinaF'); [[-26, -8], [20, -4], [32, -13]].forEach(([u, v], i) => { const k = (fr + i) % 4 === 1 ? 1 : 0; p.px(a + u, b + v - 1 + k, 5, 4, '#f28c28'); p.px(a + u + 1, b + v - 1 + k, 1, 1, '#ffc27a'); }); }),
      P([1.4, 1.2, 40, .8, .8, 20], p => { const [a, b] = p.pt(1.8, 1.6, 36); [[-14, 0], [0, 5], [13, 2]].forEach(([u, v], i) => { for (let j = 0; j < 9; j++) if ((j + i) % 3) p.px(a + u + Math.round(Math.sin(j * .8 + fr * 1.57 + i) * 2), b - v - j * 2, 2, 2, '#ffffff'); }); })];
  }, { label: 'Ofurô das capivaras', verb: 'Molhar os pés', always: true, anim: 4, seats: [seat(29, 9, 'py', 13, .25, .1), seat(28, 10, 'px', 13, .15, .8)] });

  const kiosk = I('zooQuiosque', 7, 12, 3, 2, () => [P([.05, .05, 0, 2.9, 1.9, 74], p => Coisas.em(p, 'quiosque'))], { label: 'Quiosque de comidinhas', loja: [{ nome: 'Maçã', preco: 3, tipo: 'maca', frase: 'Doce! A Catarina ficou de olho.' }, { nome: 'Água de coco', preco: 5, tipo: 'coco', frase: 'Geladinha.' }, { nome: 'Picolé', preco: 4, tipo: 'picole', frase: 'Cuidado com o macaco!' }, { nome: 'Pipoca', preco: 4, tipo: 'pipoca', frase: 'Só para humanos, hein?' }], verb: 'Pedir', use: front(7, 14, 3) });
  const mapSign = [I('zooMapa', 22, 18, 2, 1, () => [P([.1, .4, 0, 1.8, .2, 44], p => { Coisas.em(p, 'quadroMapa'); p.decal([.12, .61, 41.6], 'y', art(28, 25, r => { r(0, 0, 28, 25, '#a9cf86'); r(9, 9, 12, 6, '#5fa8bf'); r(2, 2, 6, 5, '#558f5a'); r(10, 2, 5, 5, '#e6c98c'); r(17, 2, 9, 5, '#d9b678'); r(1, 11, 5, 9, '#dcecef'); r(12, 11, 3, 2, FUR[0]); r(12, 17, 3, 8, '#d9ccb2'); r(22, 18, 4, 4, '#c4362f'); })); })], { label: 'Mapa do zoológico', verb: 'Ler', use: [[21, 18, 'px'], [24, 18, 'nx']] }), solid('zooMapaF', 22, 19, 2, 1)];

  /* ================= the east side: savannah, farm, aquarium and butterflies ================= */
  Object.assign(ABC, { B: '656560', D: '655560', H: '557550', Q: '755730', U: '555570' });
  const zebra = (p, x, y, flip, fr, low) => bicho(p, low ? 'zebraCome' : 'zebra', x, y, 0, fr, flip);
  const avestruz = (p, x, y, flip, fr, susto) => bicho(p, susto ? 'avestruzSusto' : 'avestruz', x, y, 0, fr);
  const rino = (p, x, y, fr, lama) => bicho(p, lama ? 'rinoLama' : 'rino', x, y, 0, fr);
  const agua = draw => Object.assign(draw, { liso: true }); // water has no dark line around it
  const onda = (x, y, dx, dy, a, b, fr) => agua(p => { const [u, v] = p.pt(x, y).map(Math.round), k = [0, 1, 2, 1][fr]; p.oval(u + dx, v + dy, a + k, b + (k >> 1), '#8fd0de'); p.oval(u + dx, v + dy, a - 3 + k, b - 2, '#5fa8bf'); p.px(u + dx - a * .6 + k * 2, v + dy + b * .55, a * .5, 1, '#c5ecf2'); });
  const panda = (p, x, y, flip, fr, come) => bicho(p, come || flip ? 'pandaCome' : 'panda', x, y, 0, fr, flip);
  const canguru = (p, x, y, flip, fr, pulo) => bicho(p, 'canguru', x, y, pulo ? [0, 12, 18, 9][fr] : 0, fr, flip);
  const flamingo = (p, x, y, flip, fr, i) => { const [a, b] = p.pt(x, y).map(Math.round); p.oval(a, b + 1, 7, 2, '#8fd0de'); bicho(p, flip ? 'flamingo1' : 'flamingo0', x, y, 0, (fr + i) % 4 === 2 ? 3 : 0, flip); };
  const tartaruga = (p, x, y, flip, fr, dentro) => bicho(p, dentro ? 'tartarugaCasco' : 'tartaruga', x, y, 0, fr, flip);
  const ovelha = (p, x, y, flip, fr, tosada) => bicho(p, tosada ? 'ovelhaTosada' : 'ovelha', x, y, 0, fr);
  const cabra = (p, x, y, flip, fr) => bicho(p, 'cabra', x, y, 0, fr, flip);
  const porco = (p, x, y, flip, fr) => bicho(p, 'porco', x, y, 0, fr);
  const coelho = (p, x, y, flip, fr, k) => bicho(p, 'coelho' + k, x, y, fr === 1 ? 3 : 0, fr, flip);
  const galinha = (p, x, y, flip, fr, k) => bicho(p, 'galinha' + k, x, y, 0, fr, flip);

  /* ---------- the lagoon, the farm and the rest of the scenery ---------- */
  const LAG = [43.5, 11.6], lagoa = (x, y) => ((x - LAG[0]) / 5.2) ** 2 + ((y - LAG[1]) / 3) ** 2 + Math.sin(x * 1.7 + y * 1.1) * .06, agua2 = []; for (let y = 8; y < 16; y++) for (let x = 37; x < 50; x++) if (lagoa(x + .5, y + .5) < .95) agua2.push([x, y]);
  const corrida = l => { const out = []; l.forEach(([x, y]) => { const u = out[out.length - 1]; u && u[1] === y && u[0] + u[2] === x ? u[2]++ : out.push([x, y, 1]); }); return out; }; // neighbours in a row become one long block
  const feno = (id, x, y) => I(id, x, y, 1, 1, () => [P([.05, .15, 0, .9, .7, 13], p => Coisas.em(p, 'feno'))]);
  const bambu = (id, x, y) => I(id, x, y, 1, 1, () => [P([.2, .2, 0, .6, .6, 66], Mato.em('bambu', x + y * 3))], {  });
  const acacia = (id, x, y) => I(id, x, y, 1, 1, () => [P([.35, .35, 0, .3, .3, 78], p => { const [a, b] = p.pt(.5, .5).map(Math.round); Arvores.tronco(p, [[[a, b, 5], [a + 1, b - 20, 3.6], [a, b - 34, 3.4]], [[a, b - 30, 3], [a - 12, b - 44, 2.2], [a - 22, b - 54, 1.4]], [[a, b - 30, 3], [a + 11, b - 43, 2.2], [a + 21, b - 54, 1.4]]], x); Arvores.copa(p, [[a - 20, b - 56, 19, 7, -.05], [a + 20, b - 56, 19, 7, -.35], [a, b - 58, 24, 8, -.1], [a - 6, b - 64, 22, 7, .3], [a + 12, b - 64, 16, 6, .1]], 'folha', x, 7); })], { noShadow: true });
  const celeiro = I('zooCeleiro', 51, 8, 4, 3, () => [P([.05, .05, 0, 3.9, 2.9, 78], p => Coisas.em(p, 'celeiro'))], { label: 'Celeiro', verb: 'Espiar', use: [[53, 11, 'ny'], [52, 11, 'ny'], [54, 11, 'ny']] });
  const coreto = I('zooEstacaoB', 91, 18, 3, 1, () => [], { noShadow: true });
  const estacao = (id, x, nome) => I(id, x, 17, 1, 1, () => [P([.3, .3, 0, .4, .4, 58], p => { p.box(.42, .42, 0, .16, .16, 50, '#5d3a28', '#8a5a38'); Casa.kit.tabuleta(p, .5, .58, 42, nome.length * 8 + 7, 15, (r, w, h) => { r(0, 0, w, h, '#f7ecd0'); r(0, h - 1, w, 1, '#d9c9a2'); text(r, nome, 4, 3, 2, '#5d3a28'); }, { poste: 0, cor: '#c4362f' }); })], { label: 'Estação do trenzinho', verb: 'Pegar o trenzinho', use: [0, 1, 2].map(i => [x + 1 + i, 18, 'py']) });

  /* ---------- aquarium: three big tanks on the back wall. The fish are drawn live by peixes() ---------- */
  const TANQUE = [{ id: 'zooTanque1', x: 77, n: 5, c: ['#2f86a8', '#3f9fc0', '#56b6d1'] }, { id: 'zooTanque2', x: 83, n: 7, c: ['#1d4f86', '#27659f', '#327db5'] }, { id: 'zooTanque3', x: 91, n: 3, c: ['#2a2358', '#39307a', '#4a3f96'] }], TZ = 12, TH = 48;
  const tanque = ({ id, x, n, c }, k, o) => I(id, x, 0, n, 1, () => [P([0, 0, 0, n, .95, TZ + TH + 8], p => {
    p.box(0, .05, 0, n, .9, TZ, '#28324a', '#3a4666'); p.decal([0, .95, TZ + TH], 'y', art(n * 16, TH, r => { const g = seeded(k + 5), W = n * 16; c.forEach((q, i) => r(0, (2 - i) * TH / 3, W, TH / 3, q)); r(0, TH - 6, W, 6, k === 2 ? '#1d1840' : '#d9c08a'); r(0, TH - 6, W, 1, k === 2 ? '#5d4fb0' : '#f0dcb0'); for (let i = 0; i < W / 12; i++) { const X = g() * W | 0, h = 6 + g() * 18 | 0; if (k === 2) continue; if (i % 3) for (let j = 0; j < h; j++) r(X + Math.round(Math.sin(j / 3) * 1.4), TH - 6 - j, 2, 1, i % 2 ? '#3f8f5a' : '#6db66a'); else { const K = ['#f0655a', '#f59ac0', '#f2b13c'][i / 3 % 3 | 0]; r(X, TH - 12, 2, 7, K); r(X - 3, TH - 15, 2, 6, K); r(X + 3, TH - 16, 2, 7, K); r(X - 2, TH - 10, 6, 2, K); } } if (k === 1) { r(14, TH - 15, 26, 9, '#6d4c3a'); r(10, TH - 18, 6, 12, '#7a5b46'); r(26, TH - 28, 2, 14, '#5d4030'); r(18, TH - 11, 3, 3, INK); r(25, TH - 11, 3, 3, INK); r(32, TH - 11, 3, 3, INK); } for (let i = 0; i < W; i += 22) r(i + 4, 0, 5, TH * .55, 'rgba(255,255,255,.08)'); }));
    p.box(0, .05, TZ + TH, n, .92, 7, '#28324a', '#46557c'); for (let i = 0; i <= n; i += n) p.box(Math.min(i, n - .12), .85, TZ, .12, .12, TH, '#46557c');
  })], { ...o, use: Array.from({ length: n }, (_, i) => [x + i, 1, 'ny']) });
  // one thing per tank; positions come from everybody's clock. The glass follows the wall: one pixel down for each two to the right
  const nada = (J, k) => (g, X, Y) => {
    const T = TANQUE[k], W = T.n * 16, t = J.calmo ? 40 : Date.now() / 1000, lugar = (u, z) => [Math.round(X - W / 2 + u), Math.round(Y - W / 4 + u / 2 - z)], em = (u, z, nome, q, D = 1) => Bichos.pinta(g, nome, ...lugar(u, z), q ? 1 : 0, D < 0, true), vai = (v, f, m) => { const L = W - m * 2, a = (t * v + f * 97) % (L * 2); return [m + (a < L ? a : L * 2 - a), a < L ? 1 : -1]; }, q = Math.floor(t * 4) % 2;
    if (k === 0) for (let i = 0; i < 11; i++) { const [u, D] = vai(5 + i % 4 * 3, i * 1.7, 8); em(u, 14 + (i * 13) % 27 + Math.sin(t + i) * 2, 'peixe' + i % 6, (q + i) % 2, D); }
    if (k === 1) { for (let i = 0; i < 6; i++) { const [u, D] = vai(9, 2 + i * .1, 12); em(u, 35 + i % 3 * 5 + Math.sin(t * 2 + i) * 1.5, 'peixePrata', (q + i) % 2, D); } let [u, D] = vai(11, .3, 22); em(u, 25 + Math.sin(t * .5) * 5, 'tubarao', q, D);[u, D] = vai(7, 3.1, 20); em(u, 13 + Math.sin(t * .8) * 2, 'arraia', q, D);[u, D] = vai(5, 5.2, 14); em(u, 34 + Math.sin(t * .6 + 2) * 6, 'tartaMar', q, D); }
    if (k === 2) for (let i = 0; i < 3; i++) em(10 + i * 14, 24 + (i * 11) % 15 + Math.sin(t * .7 + i * 2) * 6, 'agua' + i % 3, Math.floor(t * 1.5 + i) % 2);
    for (let i = 0; i < T.n; i++) { const z = (t * 9 + i * 17) % 44; const [a, b] = lugar((i * 29 + 9) % W, z + 3); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(a + Math.round(Math.sin(t * 2 + i) * 2), b, 2, 2); }
  };
  const peixes = J => TANQUE.map((T, k) => ({ x: T.x + T.n / 2, y: .97, z: TZ, w: T.n, d: .02, h: TH, r: T.n * 8 + 44, item: T.id, pinta: nada(J, k) }));
  const poca = I('zooPoca', 84, 5, 4, 2, (on, fr) => [P([.05, .05, 0, 3.9, 1.9, 14], p => { p.box(.1, .1, 0, 3.8, 1.8, 11, '#46557c', '#5d6f9c'); p.flat(.3, .3, 3.4, 1.4, 11, '#4fa9c4'); p.flat(.45, .4, 3.1, 1.15, 11, '#6fc3d6'); [['estrela0', .8, .8], ['estrela2', 1.95, .6], ['estrela1', 2.75, 1.35], ['ourico', 1.75, 1.3], ['siri', 3.25, .75]].forEach(([n, x, y], i) => bicho(p, n, x, y, 11, i > 2 ? fr % 2 : 0)); })], { label: 'Piscina de tocar', verb: 'Pôr a mão', always: true, anim: 4, use: [[84, 7, 'ny'], [85, 7, 'ny'], [86, 7, 'ny'], [87, 7, 'ny'], [83, 5, 'px'], [88, 6, 'nx'], [85, 4, 'py']] });
  const polvo = I('zooPolvo', 79, 5, 2, 2, (on, fr) => [P([.1, .1, 0, 1.8, 1.8, 58], p => { const [a, b] = p.pt(1, 1), n = [0, 1, 0, -1][fr]; p.oval(a, b, 25, 12, INK); p.px(a - 25, b - 12, 50, 12, INK); p.oval(a, b - 1, 24, 11, '#46557c'); p.px(a - 24, b - 12, 48, 11, '#46557c'); p.px(a - 23, b - 50, 46, 38, '#2f86a8'); p.oval(a, b - 12, 23, 10, '#d9c08a'); p.px(a - 23, b - 48, 46, 34, 'rgba(47,134,168,.45)'); bicho(p, on ? 'polvoOuro' : 'polvo', 1, 1, 11 + n, fr); p.px(a - 20, b - 48, 3, 30, 'rgba(255,255,255,.35)'); p.oval(a, b - 50, 24, 9, INK); p.oval(a, b - 51, 23, 8, '#5d6f9c'); p.oval(a, b - 52, 17, 5, '#7384b0'); })], { always: true, anim: 4, label: 'Polvo Otávio', verb: 'Brincar com ele', use: [[79, 7, 'ny'], [80, 7, 'ny'], [81, 5, 'nx'], [81, 6, 'nx'], [78, 6, 'px']] });

  /* ---------- butterfly garden ---------- */
  const COR = ['#f2803c', '#6db6f2', '#f7d23a', '#f59ac0', '#b99ae6', '#ffffff', '#8fe0a0'];
  const arco = (id, x, y) => I(id, x, y, 1, 4, () => [P([.35, 0, 0, .3, .4, 58], p => Coisas.em(p, 'arcoA')), P([.35, 3.6, 0, .3, .4, 58], p => Coisas.em(p, 'arcoB')), P([.35, 0, 44, .3, 4, 30], p => Coisas.em(p, 'arcoC'))], { noShadow: true, noSolid: true });
  const canteiro = (id, x, y, w) => I(id, x, y, w, 1, () => [P([.05, .1, 0, w - .1, .8, 24], p => Mato.flores(p, w, 1, COR, x * 3 + y))], { label: 'Canteiro das borboletas', verb: 'Cheirar as flores', use: Array.from({ length: w }, (_, i) => [x + i, y < 12 ? 10 : 13, y < 12 ? 'ny' : 'py']) });
  const BOR = Array.from({ length: 16 }, (_, i) => ({ f: i * 2.39, v: .13 + i % 5 * .03, k: COR[i % 6], x: 78 + (i * 3.7) % 13, y: 10 + (i * 1.9) % 5 }));
  const asa = (g, X, Y, k, s, q) => { X = Math.round(X); Y = Math.round(Y); const w = q ? 2 : 4; g.fillStyle = INK; g.fillRect(X, Y - 3, 1, 6); g.fillStyle = k; g.fillRect(X - w, Y - 4, w, 4); g.fillRect(X + 1, Y - 4, w, 4); g.fillRect(X - w + 1, Y, w - 1, 3); g.fillRect(X + 1, Y, w - 1, 3); if (!q) { g.fillStyle = s; g.fillRect(X - 3, Y - 3, 1, 2); g.fillRect(X + 3, Y - 3, 1, 2); } };
  let pousa = 0; const borboletas = J => { const t = J.calmo ? 7 : Date.now() / 1000; return J.x < 62 ? [] : BOR.map((b, i) => { const eu = i < 3 && pousa > Date.now(), w = t * b.v * 6.283 + b.f, x = eu ? J.x + .55 + (i - 1) * .4 : b.x + Math.cos(w) * 1.6 + Math.sin(w * 2.3) * .7, y = eu ? J.y + .6 - (i - 1) * .4 : b.y + Math.sin(w * 1.3) * 1.2, z = eu ? [24, 42, 28][i] : 24 + Math.sin(w * 2.1) * 12; return { x, y, z, w: .2, d: .2, h: 8, r: 12, pinta: (g, X, Y) => asa(g, X, Y, b.k, i % 2 ? '#ffffff' : INK, Math.floor(t * (eu ? 2 : 7) + i) % 2) }; }); };

  /* ---------- the little train: goes and comes back along the front, by everybody's clock ---------- */
  const A0 = 31.2, B0 = 93.2, PARA = 9, VIAGEM = 24, CICLO = 2 * (PARA + VIAGEM), macio = u => u < .1 ? u * u * 5 : u > .9 ? 1 - (1 - u) ** 2 * 5 : .05 + (u - .1) / .8 * .9;
  const trem = (t = Date.now() / 1000) => { const s = t % CICLO, meio = PARA + VIAGEM; if (s < PARA) return { x: A0, em: 0, falta: PARA - s }; if (s < meio) return { x: A0 + (B0 - A0) * macio((s - PARA) / VIAGEM), em: -1, vai: 1, falta: meio - s }; if (s < meio + PARA) return { x: B0, em: 1, falta: meio + PARA - s }; return { x: B0 - (B0 - A0) * macio((s - meio - PARA) / VIAGEM), em: -1, vai: 0, falta: CICLO - s }; };
  const chega = e => { const s = Date.now() / 1000 % CICLO, m = PARA + VIAGEM; return Math.ceil(e ? (m - s + CICLO) % CICLO : (CICLO - s) % CICLO); };
  const gira = (p, xs, fr) => xs.forEach(x => { const [u, w] = p.pt(x, .97, 5).map(Math.round); p.px(u + (fr ? 1 : -2), w + (fr ? 1 : -2), 1, 1, '#4a515d'); p.px(u + (fr ? -2 : 1), w + (fr ? -2 : 1), 1, 1, '#4a515d'); }); // the spokes go round
  const loco = { id: 'zooLoco', x: 0, y: 0, w: 2, d: 1, always: true, anim: 2, parts: (on, fr) => [P([0, .1, 0, 2.2, .8, 56], p => { Coisas.em(p, 'loco'); gira(p, [.32, 1.05, 1.72], fr); })]};
  const vagao = (id, k) => ({ id, x: 0, y: 0, w: 2, d: 1, always: true, anim: 2, parts: (on, fr) => [P([0, .1, 0, 2, .8, 24], p => { Coisas.em(p, 'vagao', 0, 0, 0, k); gira(p, [.4, 1.56], fr); })]});
  const CARROS = [[loco, 0], [vagao('zooVag1', '#f2b13c'), -2.5], [vagao('zooVag2', '#3f8fd9'), -5], [vagao('zooVag3', '#e58bab'), -7.5]], sprite = (it, fr) => Casa.itemSprites(it, false, fr)[0], lugarX = i => -2.5 * (1 + (i >> 1)) + (i % 2 ? 1.35 : .55);
  let bilhete = null, espera = null;
  const aBordo = J => { const l = []; if (bilhete) l[bilhete.i] = J.eu.look; J.outros().forEach(o => { const v = o.dados?.trem; if (Number.isInteger(v) && v >= 0 && v < 6) l[v] ||= o.look; }); return l; };
  const passageiro = J => { const T = trem(), l = aBordo(J), fr = T.em < 0 ? Math.floor(Date.now() / 160) % 2 : 0; return CARROS.map(([it, dx], c) => ({ x: T.x + dx + 1, y: 19.5, z: 0, w: 1.9, d: .7, h: 50, r: 62, item: 'zooTremzinho', pinta: (g, X, Y) => { const q = sprite(it, fr); g.drawImage(q.img, Math.round(X - 16 + 8) + q.dx, Math.round(Y - 8 - 4) + q.dy); [0, 1].forEach(j => { const o = c && l[(c - 1) * 2 + j]; if (!o) return; const u = (j ? 1.35 : .55) - 1, A = Math.round(X), B = Math.round(Y); g.save(); g.beginPath(); for (let s = -40; s < 40; s++) g.rect(A + s, B - 90, 1, 74 + (s >> 1)); g.clip(); Avatar.draw(g, o, { x: Math.round(X + u * 16), y: Math.round(Y + u * 8 + 14), dir: 'se', passeio: true, pose: 'stand' }); g.restore(); g.imageSmoothingEnabled = false; }); if (!c && T.em < 0) for (let i = 0; i < 4; i++) { const v = (Date.now() / 700 + i / 4) % 1; g.fillStyle = `rgba(255,255,255,${.7 - v * .7})`; const s = 3 + v * 7; g.fillRect(Math.round(X + 12 - (T.vai ? 1 : -1) * v * 26 - s / 2), Math.round(Y - 44 - v * 22), Math.round(s), Math.round(s)); } } })); };

  const leste = [
    // back row: zebras, rhino, hippo, pandas
    acacia('zooAca1', 40, 0), acacia('zooAca2', 46, 0), live('zooZebra', 38, 1, 2, 2, 62, (p, on, fr) => zebra(p, 1, 1.2, false, fr, on), { label: 'Zebra Listra', verb: 'Dar capim', use: front(38, 5, 4) }), live('zooZebra2', 41, 1, 2, 1, 62, (p, on, fr) => zebra(p, 1, .7, true, (fr + 2) % 4), { label: 'Zebra Pijama', verb: 'Dar capim', use: front(41, 5, 2) }),
    live('zooAvestruz', 44, 2, 2, 1, 72, (p, on, fr) => avestruz(p, 1, .5, false, fr, on), { label: 'Avestruz Pescoçudo', verb: 'Dizer bu', use: front(43, 5, 3) }),
    live('zooRino', 49, 1, 4, 2, 52, (p, on, fr) => rino(p, 1.8, 1.4, fr, on), { label: 'Rinoceronte Tanque', verb: 'Dar um banho de lama', use: front(48, 5, 6) }), bush('zooAr5', 54, 1),
    I('zooHipo', 58, 1, 5, 2, (on, fr) => [P([.1, .1, 0, 4.8, 1.8, 1], onda(2.4, 1.3, 4, 2, 46, 16, fr)), P([.1, .1, 1, 4.8, 1.8, 45], p => bicho(p, on ? 'hipoBoca' : 'hipo', 2.4, 1.3, 0, fr))], { always: true, anim: 4, label: 'Hipopótamo Bolha', verb: 'Escovar os dentes', use: front(57, 5, 6), noShadow: true }),
    bambu('zooBam1', 66, 0), bambu('zooBam2', 67, 0), bambu('zooBam3', 73, 0), bambu('zooBam4', 73, 2), live('zooPanda', 67, 2, 2, 1, 46, (p, on, fr) => panda(p, 1, .7, false, fr, on), { label: 'Panda Dumbinha', verb: 'Dar bambu', use: front(66, 5, 4) }), live('zooPanda2', 70, 1, 2, 2, 46, (p, on, fr) => panda(p, 1, 1.2, true, (fr + 1) % 4, true), { label: 'Panda Rolinho', verb: 'Dar bambu', use: front(70, 5, 4) }),
    fence('zooC7', 37, 4, 10, 'y', 'ZEBRA'), fence('zooC8', 47, 4, 9, 'y', 'RINO'), fence('zooC9', 56, 4, 9, 'y', 'HIPO'), fence('zooC10', 65, 4, 10, 'y', 'PANDA'),
    // the lagoon with the flamingos
    ...corrida(agua2.filter(([x, y]) => !(y === 11 && [41, 44].includes(x) || y === 13 && [42, 45].includes(x) || y === 10 && x === 46))).map(([x, y, n], i) => solid('zooAh' + i, x, y, n, 1)),
    ...[[41, 11], [44, 11], [42, 13], [45, 13], [46, 10]].filter(([x, y]) => lagoa(x + .5, y + .5) < .95).map(([x, y], i) => live('zooFla' + i, x, y, 1, 1, 54, (p, on, fr) => flamingo(p, .5, .5, i % 2 > 0, fr, i), { label: 'Flamingos', verb: 'Imitar', noShadow: true, use: [[42, 7, 'py'], [43, 7, 'py'], [44, 7, 'py'], [43, 16, 'ny'], [44, 16, 'ny'], [42, 16, 'ny']] })),
    palm('zooPa6', 38, 8), bush('zooMo9', 48, 8, 2), bench('zooBa6', 40, 15, 'py'), bush('zooMo10', 49, 14, 2),
    // the farm, open to walk in
    celeiro, fence('zooC11', 51, 15, 4, 'y', 'FAZENDA'), fence('zooC12', 58, 15, 5, 'y'), feno('zooFe1', 62, 8), feno('zooFe2', 61, 8), feno('zooFe3', 51, 14), bush('zooMo11', 50, 9), bush('zooMo12', 63, 14, 2),
    live('zooOvelha', 57, 9, 2, 1, 30, (p, on, fr) => ovelha(p, 1, .7, false, fr, on), { label: 'Ovelha Nuvem', verb: 'Fazer carinho', use: [[57, 10, 'ny'], [58, 10, 'ny'], [56, 9, 'px']] }), live('zooCabra', 60, 10, 2, 1, 38, (p, on, fr) => cabra(p, .9, .7, true, fr), { label: 'Cabra Berenice', verb: 'Dar folhinhas', use: [[60, 11, 'ny'], [61, 11, 'ny'], [59, 10, 'px']] }),
    live('zooPorco', 52, 12, 2, 1, 26, (p, on, fr) => porco(p, .9, .7, false, fr), { label: 'Porquinho Torresmo-não', verb: 'Coçar a barriga', use: [[52, 13, 'ny'], [53, 13, 'ny'], [54, 12, 'nx']] }), live('zooCoelho', 59, 13, 2, 1, 24, (p, on, fr) => { coelho(p, .3, .3, false, fr, 0); coelho(p, 1.7, .7, true, (fr + 2) % 4, 1); }, { label: 'Coelhos', verb: 'Dar cenoura', use: [[59, 14, 'ny'], [60, 14, 'ny'], [58, 13, 'px'], [61, 13, 'nx']] }),
    live('zooGalinha', 56, 12, 1, 1, 20, (p, on, fr) => { galinha(p, .5, .3, false, fr, 0); galinha(p, .3, .9, true, (fr + 1) % 4, 1); }, { label: 'Galinhas', verb: 'Jogar milho', use: [[56, 13, 'ny'], [55, 12, 'px'], [57, 12, 'nx']] }),
    // tortoises and kangaroos
    live('zooTarta', 65, 10, 4, 3, 34, (p, on, fr) => { tartaruga(p, 3.1, .9, false, fr, on); tartaruga(p, .9, 2, true, (fr + 2) % 4); }, { label: 'Tartarugas centenárias', verb: 'Dar alface', use: front(65, 15, 4) }), live('zooCanguru', 70, 10, 2, 1, 66, (p, on, fr) => canguru(p, 1, .6, false, fr, on), { label: 'Canguru Mola', verb: 'Pular junto', use: front(70, 15, 4) }), live('zooCanguru2', 73, 12, 2, 1, 54, (p, on, fr) => canguru(p, 1, .6, true, (fr + 2) % 4), { label: 'Canguru Dona Bolsa', verb: 'Espiar o filhote', use: front(71, 15, 4) }),
    fence('zooC13', 64, 14, 6, 'y', 'TARTARUGA'), fence('zooC14', 70, 14, 5, 'y', 'CANGURU'), ...Array.from({ length: 5 }, (_, i) => bush('zooMc' + i, 65 + i * 2, 8, i % 2 + 1)), ...Array.from({ length: 5 }, (_, i) => bush('zooMd' + i, 66 + i * 2, 8)),
    // aquarium
    tanque(TANQUE[0], 0, { label: 'Recife dos peixinhos', verb: 'Olhar os peixes' }), tanque(TANQUE[1], 1, { label: 'Tanque do tubarão', verb: 'Dar oi ao tubarão' }), tanque(TANQUE[2], 2, { label: 'Águas-vivas', verb: 'Olhar bem quietinho' }), poca, polvo, bench('zooBa7', 91, 5, 'py'),
    // butterflies
    arco('zooArco1', 76, 10), arco('zooArco2', 81, 10), arco('zooArco3', 86, 10), canteiro('zooCa1', 78, 9, 3), canteiro('zooCa2', 83, 9, 3), canteiro('zooCa3', 88, 9, 3), canteiro('zooCa4', 78, 14, 3), canteiro('zooCa5', 83, 14, 3), canteiro('zooCa6', 88, 14, 3), bench('zooBa8', 92, 11, 'px'),
    I('zooMoita', 93, 14, 1, 1, (on, fr) => [P([-.2, -.2, 0, 1.4, 1.2, 40], p => { const [a, b] = p.pt(.5, .5), s = fr === 1 ? 1 : fr === 3 ? -1 : 0; if (on) { const q = brush(p, .5, .55, 0, true); bicho(p, 'capivaraOuro', .5, .55, 0, fr, true); [[-20, -30], [26, -36], [-8, -38]].forEach(([X, Y], i) => { if ((fr + i) % 3) { q.r(X, Y - 2, 1, 5, '#fff1a8'); q.r(X - 2, Y, 5, 1, '#fff1a8'); } }); } else { Coisas.em(p, 'moita', s / 32, -s / 32); if (fr === 3) { p.px(a - 4, b - 11, 3, 2, '#ffe08a'); p.px(a + 3, b - 11, 3, 2, '#ffe08a'); } } })], { always: true, anim: 4, label: 'Moita que se mexe', verb: 'Espiar', mostra: J => album(J).length >= ESPECIES.length, use: [[92, 14, 'px'], [93, 15, 'ny'], [93, 13, 'py']] }),
    // stations; the last row is the railway
    estacao('zooEst0', 27, 'LAGO'), estacao('zooEst1', 89, 'AQUARIO'), I('zooTremzinho', 24, 19, 71, 1, () => [], { noShadow: true, label: 'Trenzinho', verb: 'Pegar o trenzinho', use: [[29, 18, 'py'], [28, 18, 'py'], [30, 18, 'py'], [91, 18, 'py'], [90, 18, 'py'], [92, 18, 'py']] }),
    I('zooAlbum', 21, 17, 1, 1, () => [], { noSolid: true, noShadow: true })
  ].filter(i => i.id !== 'zooAlbum');

  const tudo = [
    // back row: monkeys, giraffe, lion, elephant
    ...water.map(([x, y], i) => solid('zooAg' + i, x, y, 1, 1)),
    I('zooArvMac', 2, 1, 5, 2, () => [P([.2, .2, 0, .5, .5, 72], p => { macaca(p, .45, .45, 62, 3); }), P([4.2, .3, 0, .5, .5, 66], p => { macaca(p, 4.45, .55, 58, 8); }), P([.7, .5, 46, 3.5, .2, 4], p => { for (let i = 0; i < 36; i++) { const x = .7 + i * .1; const [a, b] = p.pt(x, .55, 48 - Math.sin(i / 36 * 3.14) * 6); p.px(a, b, 2, 2, i % 3 ? '#c9a36a' : '#a8804a'); } })], { noShadow: true }),
    live('zooMacaco', 3, 1, 2, 1, 44, (p, on, fr) => monkey(p, 1, .6, 6, false, fr, true), { label: 'Macaco Caco', verb: 'Dar banana', use: front(4, 5, 4), noShadow: true }),
    live('zooMacaco2', 5, 2, 1, 1, 26, (p, on, fr) => monkey(p, .5, .5, 0, true, (fr + 1) % 4), { label: 'Macaca Nina', verb: 'Dar banana', use: front(4, 5, 4) }),
    live('zooGirafa', 10, 1, 4, 2, 104, (p, on, fr) => giraffe(p, 1.7, 1, fr, on), { label: 'Girafa Gigi', verb: 'Dar folhinhas', use: front(11, 5, 4) }), bush('zooAr1', 15, 1), bush('zooAr2', 9, 2),
    I('zooPedra', 18, 0, 5, 3, () => [P([.1, .1, 0, 2, 1.4, 30], p => { const [a, b] = p.pt(1, .8); Mato.rochedo(p, [[a - 2, b - 4, 21, 30, 3], [a - 17, b + 2, 11, 14, 5], [a + 16, b + 3, 12, 16, 6]], { areia: 1 }); })], { noShadow: true }),
    live('zooLeao', 20, 1, 3, 2, 44, (p, on, fr) => lion(p, 1.5, 1.2, fr, on), { label: 'Leão Simba-lá', verb: ['Rugir para ele', 'Deixar dormir'], use: front(19, 5, 6) }),
    live('zooElefante', 28, 1, 4, 2, 82, (p, on, fr) => elephant(p, 1.6, 1.4, fr, on), { label: 'Elefanta Filó', verb: ['Pedir um banho', 'Chega de água'], use: front(28, 5, 5) }), bush('zooAr3', 33, 1),
    fence('zooC1', 1, 4, 7, 'y', 'MACACOS'), fence('zooC2', 9, 4, 7, 'y', 'GIRAFA'), fence('zooC3', 17, 4, 8, 'y', 'LEAO'), fence('zooC4', 26, 4, 9, 'y', 'ELEFANTE'),
    // left column: macaws and penguins
    I('zooPoleiro', 1, 7, 2, 3, () => [P([.6, 1.2, 0, .5, .5, 62], p => Coisas.em(p, 'poleiro'))], { noShadow: true }),
    live('zooArara', 1, 7, 2, 3, 60, (p, on, fr) => { macaw(p, .85, .5, 35, false, fr, 0); macaw(p, .85, 2.5, 35, true, (fr + 2) % 4, 1); macaw(p, .85, 1.1, 53, false, (fr + 1) % 4, 2); }, { noShadow: true, label: 'Araras tagarelas', verb: 'Conversar', use: sideOf(5, 7, 4) }),
    fence('zooC5', 4, 6, 6, 'x', 'ARARAS'),
    I('zooGelo', 0, 13, 3, 6, () => [P([.1, .2, 0, 1.2, 2, 30], p => Coisas.em(p, 'gelo'))], { noShadow: true }),
    live('zooPinguim', 2, 14, 1, 1, 32, (p, on, fr) => penguin(p, .5, .5, false, fr), { label: 'Pinguim Fred', verb: 'Dar peixinho', use: sideOf(5, 13, 3) }), live('zooPinguim2', 1, 17, 1, 1, 32, (p, on, fr) => { penguin(p, .5, .3, false, (fr + 2) % 4); penguin(p, 1.6, .5, false, fr, true); }, { label: 'Pinguim Zezé e o bebê', verb: 'Acenar', use: sideOf(5, 16, 3) }),
    fence('zooC6', 4, 12, 7, 'x', 'PINGUIM'),
    // the lake and the capybaras
    live('zooCap', 15, 14, 3, 2, 36, (p, on, fr) => capy(p, 1.5, 1.1, false, fr, { fruit: on, eat: on, t: 1 }), { label: 'Capivara Catarina', verb: 'Fazer carinho', noSolid: false, use: [[15, 16, 'ny'], [16, 16, 'ny'], [17, 16, 'ny'], [18, 15, 'nx']] }),
    live('zooCap2', 24, 10, 2, 2, 30, (p, on, fr) => capy(p, 1, 1.1, true, fr, { lie: true, sleep: true, t: 2, fruit: true }), { label: 'Capivara Soneca', verb: 'Fazer carinho', use: [[26, 10, 'nx'], [26, 11, 'nx'], [24, 12, 'ny'], [25, 12, 'ny']] }),
    live('zooFil', 20, 15, 2, 1, 20, (p, on, fr) => { pup(p, .4, .4, false, fr); pup(p, 1.3, .3, true, (fr + 2) % 4); pup(p, 1.2, .95, false, (fr + 1) % 4); }, { label: 'Capivarinhas', verb: 'Brincar', use: [[20, 16, 'ny'], [21, 16, 'ny'], [22, 15, 'nx']] }),
    { ...solid('zooLago', 17, 11, 1, 1), label: 'Capivaras nadadoras', verb: 'Chamar', use: [[17, 8, 'py'], [18, 8, 'py'], [18, 16, 'ny']] },
    I('zooVitoria', 20, 13, 2, 1, () => [P([0, 0, 0, 2, 1, 4], p => { [[.4, .4], [1.4, .6]].forEach(([x, y], i) => { const [a, b] = p.pt(x, y); p.oval(a, b, 8, 4, '#3f7a4f'); p.oval(a, b - 1, 7, 3, '#6da159'); if (i) { p.px(a - 2, b - 5, 5, 3, '#f08bb4'); p.px(a - 1, b - 6, 3, 2, '#fff1c4'); } }); })], { noShadow: true }),
    tub, kiosk, ...mapSign, bench('zooBa1', 28, 7, 'py'), bench('zooBa2', 13, 7, 'py'), bench('zooBa3', 7, 10, 'px'), bench('zooBa4', 28, 15, 'py'), bench('zooBa5', 33, 10, 'px'),
    palm('zooPa1', 26, 8), palm('zooPa2', 12, 18), palm('zooPa3', 36, 7), palm('zooPa4', 8, 18), palm('zooPa5', 36, 14), bush('zooMo1', 10, 9, 2), bush('zooMo2', 22, 8, 2), bush('zooMo3', 32, 14, 2), bush('zooMo4', 36, 12, 2), bush('zooMo5', 14, 18, 2), bush('zooMo6', 25, 18, 2), bush('zooMo8', 35, 3), ...leste,
    ...[17, 21].map((x, i) => I('zooPt' + i, x, 19, 1, 1, () => [P([.3, .3, 0, .4, .4, 40], p => Coisas.em(p, 'marco'))])),
    I('saida_zoologico', 18, 19, 3, 1, () => [P([.1, .15, 0, 2.8, .7, 1], p => { p.flat(.1, .15, 2.8, .75, 1, '#5b4636'); p.flat(.2, .24, 2.6, .57, 1, '#a9845f'); })], { label: 'Saída do zoológico', verb: 'Sair', saida: true, use: [[19, 19, 'py'], [18, 19, 'py'], [20, 19, 'py']] })
  ];

  const dono = new Set(); tudo.forEach(i => { for (let a = 0; a < i.w; a++) for (let b = 0; b < i.d; b++) dono.add((i.x + a) + ',' + (i.y + b)); });
  const fechado = (x, y) => y < 4 && x < 75 && x !== 36 || x < 4 || y > 8 && y < 14 && x > 63 && x < 75 || y === 8 && x > 63 && x < 75; // nobody walks inside the enclosures
  const livre = []; for (let y = 0; y < 20; y++) for (let x = 0; x < 95; x++) if (fechado(x, y) && !dono.has(x + ',' + y)) livre.push([x, y]); const vazio = corrida(livre).map(([x, y, n], i) => solid('zooV' + i, x, y, n, 1));
  const items = tudo.concat(vazio);

  function chaoLeste(x, y, k, grass, sand) {
    const pav = () => Piso.pedra(x, y, 1);
    if (y > 18.75) { const v = y - 19.4; return Math.abs(v) < .34 && Math.abs(v) > .24 ? '#8d93a0' : Math.abs(v) < .46 && f(x, .8) < .3 ? '#6d4538' : k < .2 ? '#a89b87' : '#b9ab95'; }
    if (x > 75 && y < 8) { if (x > 94.6) return '#46557c'; const a = f(x, 2) < .06 || f(y, 2) < .06, o = Math.sin(x * 2.1 + y * 1.3) + Math.sin(y * 2.7 - x * .8); return a ? '#2b3856' : o > 1.3 ? '#5b77a8' : (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? '#43567f' : '#3c4e75'; }
    if (y < 4.7) { if (x < 47.4) return sand('#d6bd76', '#bfa55e', '#e4cf8e'); if (x < 56.4) { const m = ((x - 50.8) / 2.7) ** 2 + ((y - 2.5) / 1.3) ** 2; return m < 1 ? k < .15 ? '#6a4a30' : '#7a5636' : sand('#c9a878', '#b08e60', '#d8bb8e'); } if (x < 65.4) { const m = ((x - 60.6) / 3.8) ** 2 + ((y - 2.1) / 1.7) ** 2, w = Math.sin(x * 2.2 + y * 3.4) + Math.sin(y * 5 - x); return m < 1 ? m > .88 ? '#8fd0de' : w > 1.5 ? '#c5ecf2' : '#5fa8bf' : m < 1.25 ? '#c9ac70' : grass(); } return k < .06 ? '#c9d98e' : grass(); }
    if (y < 7 || y > 16 && y < 18.75) return pav(); if (x > 74 && x < 76 || x > 63 && x < 64 && y > 7) return pav();
    const L = lagoa(x, y); if (L < 1.35 && x < 51) { const w = Math.sin(x * 2.2 + y * 3.4) + Math.sin(y * 5 - x); return L < 1 ? Mar.doce((1 - L) * 1.6, x, y) : sand('#e8cfa8', '#d9b88c', '#f4e2c4'); }
    if (x > 50.8 && x < 63 && y > 8 && y < 15.6) { const c = Math.hypot((x - 56) / 1.2, y - 13); return c < 2.4 || (x > 55 && x < 58 && y > 11) ? sand('#cfae78', '#b8955f', '#dcc08e') : k > .97 ? '#ecca6e' : grass(); }
    if (x > 64 && x < 74.6 && y > 8.6) return x < 70 ? k > .96 ? '#fff1c4' : grass() : sand('#cf9468', '#b87c50', '#dda87e');
    if (x > 76 && x < 94.6 && y > 8) { const v = 12 + Math.sin(x * .7) * .6; return Math.abs(y - v) < .8 || x > 91.6 && x < 93 ? f(x * 1.3 + Math.floor(y * 2) * .5, 1) < .1 || f(y * 2, 1) < .12 ? '#b89f86' : '#d3bca2' : k > .975 ? COR[Math.floor(k * 4000) % 7] : grass(); }
    return grass();
  }
  function floor(x, y) {
    const k = grain(x, y), tx = Math.floor(x), ty = Math.floor(y), grass = () => Piso.relva(x + 36, y + 20), sand = (a, b, c) => k < .1 ? b : k > .92 ? c : a;
    if (x >= 37 || y > 18.75 && x > 24) return chaoLeste(x, y, k, grass, sand);
    if (y < 4.7 && x > .4) { if (x < 8.4) return grass(); if (x < 16.4) return sand('#c9c07a', '#b3aa64', '#d9d08e'); if (x < 25.4) return sand('#e0bd80', '#c9a468', '#eccf98'); if (x < 35.2) { const m = ((x - 32) / 2) ** 2 + ((y - 3) / 1) ** 2; return m < 1 ? k < .1 ? '#8fd0de' : '#74bccf' : m < 1.35 ? '#9a7a52' : sand('#cfae78', '#b8955f', '#dcc08e'); } return grass(); }
    if (x < 4.7 && y > 5) { if (y < 12) return k < .12 ? '#5d9a58' : k < .2 ? '#a5794f' : '#4f8a4f'; const m = ((x - 3) / 1.5) ** 2 + ((y - 16) / 1) ** 2; return m < 1 && y > 12.4 ? '#7cc4dc' : k < .1 ? '#cfe6ee' : k > .9 ? '#ffffff' : '#e6f3f8'; }
    const L = lake(x, y); if (L < 1) { const w = Math.sin(x * 2.2 + y * 3.4) + Math.sin(y * 5 - x); return Mar.doce((1 - L) * 2.2, x, y); } if (L < 1.35) return sand('#dcc28a', '#c9ac70', '#ead6a4');
    const path = (y > 4.7 && y < 7) || (x > 5 && x < 7 && y > 4.7) || (y > 16 && y < 18 && x > 5 && x < 35) || (x > 18 && x < 21 && y > 16) || (x > 26 && x < 28 && y > 6.8 && y < 17) || (x > 32 && x < 36 && y > 15) || (x > 32 && x < 34 && y > 6 && y < 13);
    if (path) return Piso.pedra(x, y, 1);
    return grass();
  }
  const forest = (r, w, h) => { const n = seeded(w + 3); r(0, 0, w, h, '#2f6048'); for (let i = 0; i < w * .5; i++) { const x = n() * w | 0, y = n() * (h - 18) | 0, s = 5 + n() * 7 | 0; r(x, y, s, s - 1, ['#3f7a4f', '#37704a', '#4a8655'][n() * 3 | 0]); r(x + 1, y, s - 3, 2, '#6da159'); } for (let x = 6; x < w; x += 26) { r(x, h - 34, 4, 34, '#6d4c3a'); r(x, h - 34, 1, 34, '#8a6a50'); } r(0, h - 9, w, 9, '#a58c6b'); for (let x = 0; x < w; x += 9) r(x, h - 9, 1, 9, '#8a7252'); r(0, h - 9, w, 1, '#c9b08a'); r(0, 0, w, 2, '#83b468'); };
  // two capybaras go round the lake; the time is everybody's, so all see them in the same spot
  const nadar = [{ v: 41000, k: .62, d: 1, f: 0 }, { v: 53000, k: .38, d: -1, f: 2.4 }], NADO = [false, true].map(flip => ({ id: 'zooNado' + flip, x: 0, y: 0, w: 1, d: 1, always: true, anim: 4, parts: (on, fr) => [P([0, 0, 0, 1, 1, 1], onda(.5, .5, 0, -1, 24, 9, fr)), P([0, 0, 1, 1, 1, 20], p => swim(p, .5, .5, flip, fr))] }));
  const nadando = J => nadar.map((c, i) => { const w = c.f + c.d * (J.calmo ? i * 2 : Date.now() / c.v * 6.283), x = LX - .5 + Math.cos(w) * 6.6 * c.k, y = LY - .5 + Math.sin(w) * 3.1 * c.k * 1.1, flip = (-Math.sin(w) * 6.6 - Math.cos(w) * 3.1) * c.d < 0, l = Casa.itemSprites(NADO[+flip], false, Math.floor(Date.now() / 420) + i); return { x, y, z: 0, w: 1.6, d: .8, h: 16, r: 0, item: 'zooLago', pinta: (g, X, Y) => l.forEach(q => g.drawImage(q.img, X + q.dx, Y - 8 + q.dy)) }; });

  /* ---------- what one can do ---------- */
  const nota = (J, ...n) => n.forEach((f, i) => J.bip(f, .1, 'triangle', .05, i * .11));
  const BICHOS = { zooCap: 'capivara', zooMacaco: 'macaco', zooGirafa: 'girafa', zooElefante: 'elefanta', zooPinguim: 'pinguim', zooArara: 'araras' }, hoje = () => new Date().toDateString();
  // feeding the six kinds of animal pays once a day
  function tratou(J, id, t) {
    J.segura(null); nota(J, 520, 780); const a = J.lembra('zoo.trato', null), c = a?.dia === hoje() ? a : { dia: hoje(), quem: [], pago: false }; if (!c.quem.includes(id)) c.quem.push(id);
    const falta = Object.keys(BICHOS).filter(k => !c.quem.includes(k)); if (!falta.length && !c.pago) { c.pago = true; J.guarda('zoo.trato', c); return J.ganha(36, 'Todos os bichos de barriga cheia! A tratadora deu 36 moedas.'); }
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
    zooPinguim: J => [['Dar peixinho', () => tratou(J, 'zooPinguim', 'O Fred engoliu inteiro e pediu outro.')], ['Andar igual a ele', () => J.diz('Vocês dois ficaram idênticos.')]], zooPinguim2: J => [['Acenar', () => carinho(J, 'O bebê acenou de volta!', 'A Zezé ajeitou o cachecol imaginário.')]]
  };
  // the notebook: every kind of animal somebody meets is kept; with all of them the bush in the garden opens
  const ESPECIES = [['zooCap', 'Capivara'], ['zooMacaco', 'Macaco'], ['zooGirafa', 'Girafa'], ['zooLeao', 'Leão'], ['zooElefante', 'Elefante'], ['zooArara', 'Arara'], ['zooPinguim', 'Pinguim'], ['zooZebra', 'Zebra'], ['zooAvestruz', 'Avestruz'], ['zooRino', 'Rinoceronte'], ['zooHipo', 'Hipopótamo'], ['zooPanda', 'Panda'], ['zooFla1', 'Flamingo'], ['zooOvelha', 'Ovelha'], ['zooCabra', 'Cabra'], ['zooPorco', 'Porquinho'], ['zooCoelho', 'Coelho'], ['zooGalinha', 'Galinha'], ['zooTarta', 'Tartaruga'], ['zooCanguru', 'Canguru'], ['zooPolvo', 'Polvo'], ['zooTanque1', 'Peixinhos'], ['zooTanque2', 'Tubarão'], ['zooTanque3', 'Água-viva'], ['zooPoca', 'Estrela-do-mar'], ['zooCa1', 'Borboleta']];
  const IRMAOS = { zooCap2: 'zooCap', zooFil: 'zooCap', zooLago: 'zooCap', zooOfuro: 'zooCap', zooMacaco2: 'zooMacaco', zooPinguim2: 'zooPinguim', zooZebra2: 'zooZebra', zooPanda2: 'zooPanda', zooCanguru2: 'zooCanguru' }, qual = id => /^zooFla/.test(id) ? 'zooFla1' : /^zooCa\d/.test(id) ? 'zooCa1' : IRMAOS[id] || id;
  let visto = null; function album(J) { if (!visto) { const v = J.lembra('zoo.album', []); visto = (Array.isArray(v) ? v : []).filter(k => ESPECIES.some(e => e[0] === k)); } return visto; }
  function conhece(J, id) {
    const k = qual(id), e = ESPECIES.find(q => q[0] === k), a = album(J); if (!e || a.includes(k)) return; a.push(k); J.guarda('zoo.album', a); const n = a.length, T = ESPECIES.length;
    setTimeout(() => { nota(J, 659, 784, 988); if (n === T) J.ganha(120, 'Caderno completo! Você ganhou 120 moedas. Uma moita do jardim das borboletas começou a brilhar…'); else if (n % 5 === 0) J.ganha(15, `${n} bichos no caderno! Ganhou 15 moedas.`); else J.diz(`${e[1]} entrou no caderno: ${n} de ${T}.`); }, 2600);
  }
  function caderno(J) {
    const a = album(J), box = document.createElement('div'), t = document.createElement('p'), l = document.createElement('div'); t.style.margin = '0 0 10px'; t.textContent = a.length === ESPECIES.length ? 'Você conheceu todos! Procure a moita que se mexe, no jardim das borboletas.' : `Você conheceu ${a.length} de ${ESPECIES.length}. Chegue perto de um bicho e fale com ele para completar.`; l.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px';
    ESPECIES.forEach(([id, nome]) => {
      const ok = a.includes(id), d = document.createElement('div'), c = document.createElement('canvas'), b = document.createElement('span'); d.style.cssText = `border:2px solid #2b2230;background:${ok ? '#e4f0d4' : '#d9d2c4'};padding:6px;text-align:center;font-size:14px;font-weight:700`; c.width = c.height = 72; c.style.cssText = 'width:72px;height:72px;image-rendering:pixelated;display:block;margin:0 auto'; c.setAttribute('aria-hidden', 'true'); b.textContent = ok ? nome : '???'; d.append(c, b); l.append(d);
      const it = items.find(i => i.id === id), g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (/zooTanque|zooCa1/.test(id)) { g.translate(36, 38); const B = { zooTanque1: ['peixe0', 3, 2, 0], zooTanque2: ['tubarao', 1.5, 0, 4], zooTanque3: ['agua0', 2, 0, 5] }[id]; if (B) { g.scale(B[1], B[1]); Bichos.pinta(g, B[0], B[2], B[3]); } else { g.scale(4, 4); asa(g, 0, 0, COR[0], '#ffffff', 0); } }
      else { const s = Casa.itemSprites(it, false, 0).at(-1).img, q = s.getContext('2d').getImageData(0, 0, s.width, s.height).data; let x0 = s.width, x1 = 0, y0 = s.height, y1 = 0; for (let y = 0; y < s.height; y++) for (let x = 0; x < s.width; x++) if (q[(y * s.width + x) * 4 + 3]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const w = x1 - x0 + 1, h = y1 - y0 + 1, k = Math.min(2, 68 / Math.max(w, h)); g.drawImage(s, x0, y0, w, h, Math.round(36 - w * k / 2), Math.round(36 - h * k / 2), w * k, h * k); }
      if (!ok) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#6f675c'; g.fillRect(0, 0, 72, 72); }
    }); box.append(t, l); J.painel('Caderno de bichos', box, { largo: true });
  }

  /* ---------- riding the train ---------- */
  function sobe(J, e) {
    const l = aBordo(J), i = [0, 1, 2, 3, 4, 5].find(k => !l[k]); if (i === undefined) return J.diz('O trenzinho está cheio. Espere a próxima volta!'); espera = null; bilhete = { i, para: e ? 0 : 1 }; J.divulga({ trem: i }); J.prende(true); nota(J, 784, 1046, 784); J.anuncia('Piuííí! Todos a bordo!');
  }
  function desceTrem(J, avisa) { if (!bilhete) return; const e = bilhete.para; bilhete = null; J.divulga(null); J.prende(false); J.surge(e ? 91 : 29, 18, 'ne'); if (avisa) { nota(J, 1046, 784); J.diz(e ? 'Estação Aquário! Peixes para um lado, borboletas para o outro.' : 'Estação Lago! As capivaras mandaram um oi.'); } }
  function pega(J) { if (bilhete) return; const e = J.x > 60 ? 1 : 0, T = trem(); if (T.em === e && T.falta > 1.5) return sobe(J, e); espera = { e, t: Date.now() }; J.diz(`O trenzinho chega em ${chega(e)} segundos. Espere aqui que você sobe sozinho.`); }
  function viagem(J) {
    if (espera) { if (Math.abs(J.x - (espera.e ? 91 : 29)) > 4 || J.y < 16 || Date.now() - espera.t > 90000) espera = null; else { const T = trem(); if (T.em === espera.e && T.falta < PARA - .4 && T.falta > 1.5) sobe(J, espera.e); } }
    if (!bilhete) return; const T = trem(), outros = J.outros().filter(o => Number.isInteger(o.dados?.trem));
    if (outros.some(o => o.dados.trem === bilhete.i && o.id < J.meuId)) { const i = [0, 1, 2, 3, 4, 5].find(k => !outros.some(o => o.dados.trem === k)); if (i !== undefined) { bilhete.i = i; J.divulga({ trem: i }); } } // two people took the same seat: one of them moves
 if (T.em === bilhete.para) return desceTrem(J, true); const x = D + T.x + lugarX(bilhete.i) - .5; J.eu.x = x; J.eu.y = 19; J.eu.tx = Math.round(x); J.eu.ty = 19; J.eu.dir = 'se';
  }
  const pula = J => { [0, 300, 600].forEach(t => setTimeout(() => J.bip(330 + t, .12, 'square', .04), t)); }, solta = (J, ms, ...t) => { J.diz(J.sorteia(t)); };
  Object.assign(ACOES, {
    zooMapa: J => [['Abrir o caderno de bichos', () => caderno(J)], ['Ler o mapa', () => J.diz('Aqui: lago e bichos grandes. Seguindo em frente: savana, flamingos, fazendinha, pandas, aquário e borboletas. Dá para ir de trenzinho!')], ['Ver quem já comeu', () => { const a = J.lembra('zoo.trato', null), q = a?.dia === hoje() ? a.quem : [], falta = Object.keys(BICHOS).filter(k => !q.includes(k)); J.diz(falta.length ? 'Hoje ainda faltam: ' + falta.map(k => BICHOS[k]).join(', ') + '.' : 'Todo mundo já comeu hoje!'); }]],
    zooZebra: J => [['Dar capim', () => pisca(J, 'zooZebra', 5000, () => J.diz('Ela mastigou de listra em listra.'))], ['Contar as listras', () => J.diz(J.sorteia(['Uma, duas… ela se mexeu. Comece de novo.', 'Deu um número ímpar. Ou par.']))]], zooZebra2: J => [['Dar capim', () => J.diz('A Pijama comeu e quis mais.')], ['Desejar boa noite', () => J.diz('Ela já veio de pijama.')]],
    zooAvestruz: J => [['Dizer bu', () => pisca(J, 'zooAvestruz', 5000, () => J.anuncia('Bu!'))], ['Apostar uma encarada', () => J.diz(J.sorteia(['Você piscou primeiro.', 'Ele nem piscou. Será que pisca?']))]],
    zooRino: J => [J.estado('zooRino') ? ['Lavar com a mangueira', () => { J.muda('zooRino', false); nota(J, 500, 640); J.diz('Limpinho. Por enquanto.'); }] : ['Dar um banho de lama', () => { J.muda('zooRino', true); nota(J, 180, 150); J.diz('Ploft! O Tanque fechou os olhos de felicidade.'); }], ['Dar oi ao passarinho', () => J.diz('Ele mora ali em cima. Paga o aluguel em cócegas.')]],
    zooHipo: J => [['Escovar os dentes', () => pisca(J, 'zooHipo', 6000, () => { nota(J, 440, 494, 440, 494); J.diz('Abre bem o bocão! Cheirinho de hortelã.'); })], ['Fazer bolhas', () => J.diz('Blub, blub, blub. Ele ganhou.')]],
    zooPanda: J => [['Dar bambu', () => pisca(J, 'zooPanda', 6000, () => J.diz('Croc, croc. Vigésimo terceiro lanche do dia.'))], ['Mandar um beijo', () => J.diz('A Dumbinha ficou com vergonha.')]], zooPanda2: J => [['Dar bambu', () => J.diz('Ele segurou um em cada mão.')], ['Pedir uma cambalhota', () => J.diz('Ele pensou no assunto e deitou.')]],
    zooOvelha: J => [['Fazer carinho', () => carinho(J, 'Fofinha que nem travesseiro!', 'Mééé! Quer dizer obrigada.')], J.estado('zooOvelha') ? ['Esperar a lã crescer', () => { J.muda('zooOvelha', false); J.diz('Puf! Cresceu tudo de uma vez.'); }] : ['Tosar a lã', () => { J.muda('zooOvelha', true); nota(J, 300, 320, 340); J.diz('Bzzz! A Nuvem ficou de roupa de baixo.'); }]],
    zooCabra: J => [['Dar folhinhas', () => J.diz('Comeu a folha, o galho e quase a sua manga.')], ['Berrar junto', () => J.anuncia('Bééééé!')]], zooPorco: J => [['Coçar a barriga', () => carinho(J, 'Oinc de alegria!', 'Ele rolou para o outro lado: falta esse.')], ['Conversar', () => J.diz('“Oinc.” Concordo plenamente.')]],
    zooCoelho: J => [['Dar cenoura', () => J.diz('Crec, crec, crec. O focinho não para!')], ['Contar os coelhos', () => J.diz('Dois. Volte amanhã para conferir.')]], zooGalinha: J => [['Jogar milho', () => { nota(J, 700, 600, 700); J.diz('Có, có, có! Acabou em dois segundos.'); }], ['Procurar um ovo', () => J.diz(J.sorteia(['Achou! Está quentinho. Deixe com a mamãe.', 'Nada por enquanto. A galinha disfarçou.']))]],
    zooTarta: J => [['Dar alface', () => J.diz('Ela vem… vem vindo… quase… chegou!')], ['Bater no casco de leve', () => pisca(J, 'zooTarta', 5000, () => J.diz('Toc, toc. Não tem ninguém.'))], ['Perguntar a idade', () => J.diz('“Cento e doze. Mas com corpinho de oitenta.”')]],
    zooCanguru: J => [['Pular junto', () => pisca(J, 'zooCanguru', 6000, () => { pula(J); J.anuncia('Boing! Boing! Boing!'); })]], zooCanguru2: J => [['Espiar o filhote', () => J.diz('Dois olhinhos espiaram de volta de dentro da bolsa.')]],
    zooTanque1: J => [['Olhar os peixes', () => J.diz(J.sorteia(['O laranja está seguindo você.', 'Tem um que só nada de lado. Estilo próprio.']))], ['Fazer boca de peixe', () => J.anuncia('Glub, glub!')]], zooTanque2: J => [['Dar oi ao tubarão', () => J.diz('Ele sorriu. São muitos dentes, mas foi um sorriso.')], ['Procurar a tartaruga', () => J.diz('Está passando por cima do navio, sem pressa.')], ['Cantar baixinho', () => { [82, 87, 82, 87].forEach((v, i) => J.bip(v, .2, 'triangle', .08, i * .35)); J.diz('Todos os peixinhos saíram de perto.'); }]], zooTanque3: J => [['Olhar bem quietinho', () => { nota(J, 523, 659, 988); J.diz('Elas dançam sem música. Que calma.'); }]],
    zooPoca: J => [['Pôr a mão', () => { nota(J, 600, 500); J.diz(J.sorteia(['A estrela é áspera e geladinha.', 'O ouriço fez cócegas!', 'O caranguejo acenou com a garra.'])); }]], zooPolvo: J => [['Brincar com ele', () => { J.muda('zooPolvo', !J.estado('zooPolvo')); nota(J, 440, 660); J.diz('Ele mudou de cor!'); }], ['Dar oito apertos de mão', () => J.diz('Um, dois, três… oito! Prazer em conhecer.')]],
    zooMoita: J => [album(J).length >= ESPECIES.length ? ['Fazer carinho na Capivara Dourada', () => { nota(J, 523, 659, 784, 1046); J.anuncia('A Capivara Dourada gostou de mim!'); }] : ['Espiar', () => J.diz(`Dois olhinhos dourados! Ela só aparece para quem tem o caderno completo: ${album(J).length} de ${ESPECIES.length}.`)]],
    zooCeleiro: J => [['Espiar', () => J.diz(J.sorteia(['Cheiro de feno e um gato dormindo no trator.', 'Tem uma coruja lá em cima. Ela piscou um olho.']))]], zooTremzinho: J => [['Pegar o trenzinho', () => pega(J)]], zooEst0: J => [['Pegar o trenzinho', () => pega(J)], ['Ver o horário', () => J.diz(trem().em === 0 ? 'Está na estação!' : `Chega em ${chega(0)} segundos.`)]], zooEst1: J => [['Pegar o trenzinho', () => pega(J)], ['Ver o horário', () => J.diz(trem().em === 1 ? 'Está na estação!' : `Chega em ${chega(1)} segundos.`)]]
  });
  for (let i = 0; i < 5; i++) ACOES['zooFla' + i] = J => [['Imitar', () => J.diz(J.sorteia(['Em uma perna só! Aguentou dez segundos.', 'Quase caiu no lago. Quase!']))], ['Perguntar por que são rosa', () => J.diz('“É de tanto comer camarão. E de charme.”')]];
  for (let i = 1; i < 7; i++) ACOES['zooCa' + i] = J => [['Cheirar as flores', () => J.diz(J.sorteia(['Cheiro de mel e de férias.', 'Atchim! As borboletas riram.']))], ['Ficar bem paradinho', () => { pousa = Date.now() + 25000; nota(J, 784, 988, 1175); J.diz('Shhh… três borboletas pousaram em você!'); }]];
  Object.keys(ACOES).forEach(id => { if (!ESPECIES.some(e => e[0] === qual(id))) return; const f = ACOES[id]; ACOES[id] = J => f(J).map(([n, g, ...r]) => [n, () => { g(); conhece(J, id); }, ...r]); });
  items.forEach(i => { if (ACOES[i.id]) i.acoes = ACOES[i.id]; });
  // the drawings are made a few at a time, so that a tablet does not freeze at the gate; the other frames of the animals come after that
  const postos = ponha(N, items), aquece = (l, fatia, pausa) => new Promise(ok => { let i = 0; const passo = () => { const t = performance.now(); while (i < l.length && performance.now() - t < fatia) { const [it, q] = l[i++]; Casa.itemSprites(it, false, q); } i < l.length ? setTimeout(passo, pausa) : ok(true); }; setTimeout(passo, 0); });
  const pronto = aquece(postos.map(i => [i, 0]), 250, 0); pronto.then(() => aquece(postos.filter(i => i.always && i.anim).flatMap(i => [1, 2, 3].filter(q => q < i.anim).map(q => [i, q])), 5, 70));
  Casa.juntar({ n: N, nome: 'Zoológico', precisa: pronto, rect: [0, 0, 95, 20], entrada: [19, 18, 'ne'], floor, slab: ['#7a5b46', '#8f8b84'], zones: { zoo: ['Zoológico', '', [D + 19, 17]], zooSavana: ['Savana', '', [D + 48, 6]], zooFazenda: ['Fazendinha', '', [D + 56, 14]], zooAquario: ['Aquário', '', [D + 82, 3]], zooBorbo: ['Jardim das borboletas', '', [D + 82, 12]] }, zone: (x, y) => x < 37 ? 'zoo' : x > 74 ? y < 8 ? 'zooAquario' : 'zooBorbo' : x > 50 && x < 64 && y > 7 && y < 16 ? 'zooFazenda' : 'zooSavana',
    lamps: [[13, 6, 90], [28, 7, 90], [6, 12, 90], [30, 11, 105], [34, 15, 90], [19, 18, 95], [16, 16, 80], [22, 6, 80], [42, 6, 90], [53, 6, 85], [62, 6, 85], [71, 6, 85], [43, 16, 85], [56, 12, 100], [68, 15, 85], [79, 1, 115], [86, 1, 140], [92, 1, 100], [80, 5, 90], [87, 5, 90], [80, 12, 95], [87, 12, 95], [29, 18, 75], [57, 17, 80], [91, 17, 85]],
    walls: muro(N, [{ id: 'zooFundo', ax: 'Y', c: 0, a: 0, b: 76, h: 62, tall: () => true, face: forest }, { id: 'zooAquaP', ax: 'Y', c: 0, a: 76, b: 95, h: 78, tall: () => true, face: (r, w, h) => { r(0, 0, w, h, '#2c3a5c'); r(0, 0, w, 4, '#5d6f9c'); r(0, 0, w, 1, '#8fa3d0'); for (let x = 0; x < w; x += 16) r(x, 4, 1, h, '#263352'); r(0, h - 5, w, 5, '#1f2a45'); for (let i = 0; i < 14; i++) { const x = i * 22 + 4; r(x, 7, 8, 1, '#6db6f2'); r(x + 8, 8, 8, 1, '#6db6f2'); } } }, { id: 'zooLado', ax: 'X', c: 0, a: 0, b: 20, h: 62, tall: () => true, face: forest }]), items: postos, coisas: J => (J.x < 48 ? nadando(J) : []).concat(J.x > 58 ? peixes(J) : [], borboletas(J), passageiro(J)), passo: viagem, boneco: (g, p) => p.mine ? !!bilhete : Number.isInteger(p.last?.u?.d?.trem), saiu: J => { espera = null; if (bilhete) { bilhete = null; J.divulga(null); J.prende(false); } },
    gente: [
      { id: 'zooAmaro', nome: 'Seu Amaro', look: { age: 'velho', hair: 'curto', hairColor: HA[6], skin: SK[4], beard: 'bigode', top: 'flanela', topColor: CL[3], bottom: 'calca', bottomColor: CL[16], shoe: 'galocha', shoes: CL[5], head: 'palha', headColor: CL[21] }, rota: [[55, 13, 9, 'ne'], [59, 11, 6, 'ne'], [55, 10, 6, 'nw'], [57, 14, 5, 'ne']], falas: { oi: ['Ô de casa! Pode entrar, a porteira está aberta.', 'Chegue mais! A Nuvem adora visita.'], papo: ['A cabra Berenice já comeu dois chapéus meus. Este é o terceiro.', 'Se tosar a Nuvem, ela fica com friozinho. Mas a lã cresce num instante.', 'O porquinho se chama Torresmo-não. O nome já explica tudo.', 'O caderno de bichos fica no mapa da entrada.'], sozinho: ['Eita, Berenice, larga esse chapéu!', 'Có, có, có, meninas!', 'Dia bom para um cafezinho.'] } },
      { id: 'zooMarina', nome: 'Marina', look: { age: 'adulto', hair: 'ondulado', hairColor: HA[8], skin: SK[2], face: 'redondos', glassesColor: '#d9a832', top: 'polo', topColor: CL[8], bottom: 'calca', bottomColor: CL[12], shoe: 'solabranca', shoes: CL[8] }, rota: [[82, 3, 8, 'nw'], [89, 4, 7, 'ne'], [82, 12, 7, 'sw'], [78, 3, 6, 'ne']], falas: { oi: ['Bem-vindo ao aquário! Pode chegar pertinho do vidro.', 'Oi! O Otávio já mudou de cor três vezes hoje.'], papo: ['O tubarão é muito educado. Só come o que está no prato.', 'Na piscina de tocar, use a pontinha dos dedos.', 'Fique bem paradinho no jardim e uma borboleta pousa em você.', 'Dizem que uma capivara dourada mora aqui perto. Eu nunca vi.'], sozinho: ['Dezoito, dezenove… cadê o vinte?', 'Que água limpinha!', 'Otávio, devolve a minha caneta!'] } },
      { id: 'zooJurema', nome: 'Jurema', look: { age: 'adulto', hair: 'coque', hairColor: HA[1], skin: SK[3], top: 'social', topColor: CL[15], bottom: 'calca', bottomColor: CL[17], shoe: 'bota', shoes: CL[11], head: 'palha', headColor: CL[15] }, rota: [[14, 6, 6, 'ne'], [24, 6, 5, 'ne'], [27, 14, 6, 'nw'], [22, 16, 5, 'ne'], [13, 16, 5, 'ne'], [6, 12, 6, 'nw']], falas: { oi: ['Bem-vindo ao zoológico!', 'Oi! Hoje as capivaras acordaram animadas. Quer dizer, acordaram.'], papo: ['Dê comida aos seis tipos de bicho e ganhe 12 moedas, uma vez por dia.', 'A Catarina equilibra laranja melhor do que eu.', 'O leão só ruge para quem ruge primeiro.', 'Pode molhar os pés no ofurô. A dona dele não se incomoda.'], sozinho: ['Cadê o balde de melancia?', 'Um, dois, três filhotes. Ufa.', 'Filó, para de molhar os visitantes!'] } },
      { id: 'zooOto', nome: 'Oto', look: { age: 'crianca', hair: 'cachos', hairColor: HA[5], skin: SK[1], top: 'listrada', topColor: CL[5], bottom: 'bermuda', bottomColor: CL[12], shoe: 'skate', shoes: CL[3], head: 'bone', headColor: CL[6] }, rota: [[20, 17, 5, 'ne'], [12, 6, 6, 'ne'], [6, 15, 6, 'nw'], [16, 17, 5, 'ne']], falas: { oi: ['Você viu a capivara de laranja?!', 'Oi! Eu já vi tudo três vezes.'], papo: ['Se eu crescer, quero ser capivara.', 'O pinguim anda igual ao meu tio.', 'A girafa come na mão! Eu juro!'], sozinho: ['Capivaaara!', 'Roar! Ninguém respondeu.', 'Só mais uma volta, mãe!'] } }
    ] });
}
