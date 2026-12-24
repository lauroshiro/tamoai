// The neighbourhood: the street with the little square (island 2) and the library (island 3).
// Tiles here are local to the island; put() moves them to their place on the shared grid. Door links live in jogo.js.
{
  const { I, P, seat, CHAIR, plant, art, mix, lit, dim, seeded, C, INK } = Casa.kit, UP = Casa.UP;
  const f = (v, m = 1) => ((v % m) + m) % m, grain = (x, y) => { const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h); };
  const put = (n, l, o = 0) => { const D = n * UP + o; return l.map(i => ({ ...i, x: i.x + D, seats: i.seats?.map(s => ({ ...s, x: s.x + D })), use: i.use?.map(([x, y, d]) => [x + D, y, d]), slide: i.slide?.map(([x, y]) => [x + D, y]) })); };
  const wall = (n, l, o = 0) => { const D = n * UP + o; return l.map(w => w.ax === 'Y' ? { ...w, a: w.a + D, b: w.b + D, doors: w.doors?.map(t => t + D) } : { ...w, c: w.c + D }); };
  const always = () => true, never = () => false;

  // 3x5 letters for the signs. back = true writes from right to left, for walls that face +x
  const ABC = { '+': '027200', F: '747440', H: '557550', W: '557750', Y: '552220', 3: '717170', 4: '557110', 6: '747570', 7: '711220', 8: '757570', 9: '757170', A: '757550', B: '656560', C: '344430', D: '655560', E: '747470', G: '345530', I: '722270', J: '111520', K: '556550', g: '356160', r: '056440', u: '055530', b: '465560', L: '444470', M: '575550', N: '577550', O: '755570', Q: '755630', P: '757440', R: '757650', S: '342160', T: '722220', U: '555570', V: '555520', X: '552550', Z: '712470', 0: '755570', 1: '262270', 2: '716470', 5: '747170', a: '035530', e: '025630', k: '445650', n: '065550', t: '272230' };
  const write = (r, t, x, y, s, col, w) => [...t].forEach((c, i) => [...(ABC[c] || '00000')].slice(0, 5).forEach((row, j) => { for (let b = 0; b < 3; b++) if (+row & (4 >> b)) { const X = x + (i * 4 + b) * s; r(w ? w - X - s : X, y + j * s, s, s, col); } }));

  /* ---------- pieces ---------- */
  const tree = (id, x, y, kind = 0) => I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, 74], p => {
    const n = seeded(kind * 53 + x * 7 + y), [a, b] = p.pt(.5, .5), bark = kind ? '#6d4c3a' : '#7a5b46'; p.oval(a, b, 9, 4, '#5d4a35'); p.px(a - 3, b - 34, 6, 34, bark); p.px(a + 1, b - 34, 2, 34, dim(bark)); p.px(a - 3, b - 34, 1, 34, lit(bark, .3));
    const g = kind ? ['#b65a8c', '#d47fae', '#f0b3cf'] : ['#3f7a4f', '#558f5a', '#7bb066']; // pink ipê or an ordinary shade tree
    [[0, -46, 21, 14], [-11, -40, 13, 9], [12, -41, 13, 9], [-5, -58, 14, 10], [7, -55, 13, 9]].forEach(([i, j, w, h]) => p.oval(a + i, b + j, w, h, g[0]));
    [[-3, -50, 16, 10], [-12, -43, 9, 6], [9, -46, 9, 6], [-5, -60, 10, 7]].forEach(([i, j, w, h]) => p.oval(a + i, b + j, w, h, g[1]));
    for (let i = 0; i < 46; i++) { const w = n() * 6.28, d = Math.sqrt(n()); p.px(a - 2 + Math.cos(w) * d * 19, b - 49 + Math.sin(w) * d * 14, 3, 2, n() < .55 ? g[2] : g[1]); }
  })]);
  const post = (id, x, y) => I(id, x, y, 1, 1, () => [P([.38, .38, 0, .24, .24, 62], p => {
    const [a, b] = p.pt(.5, .5), k = '#2d4038'; p.oval(a, b, 5, 3, k); p.px(a - 1, b - 50, 3, 50, k); p.px(a - 1, b - 50, 1, 50, '#5b7a6c'); p.px(a - 3, b - 7, 7, 4, k); p.px(a - 5, b - 50, 11, 2, k); p.px(a - 4, b - 59, 9, 9, '#ffeaa8'); p.px(a - 2, b - 57, 3, 5, '#fffbe6'); p.px(a - 5, b - 61, 11, 2, k); p.px(a - 3, b - 63, 7, 2, k); p.px(a, b - 66, 1, 3, k);
  })]);
  // garden bench, two seats, facing dir
  const bench = (id, x, y, dir) => {
    const Y = dir[1] === 'y', w = Y ? 2 : 1, d = Y ? 1 : 2, wood = '#a8673f', back = { px: [.08, .1, .12, 1.8], nx: [.8, .1, .12, 1.8], py: [.1, .08, 1.8, .12], ny: [.1, .8, 1.8, .12] }[dir];
    return I(id, x, y, w, d, () => [P([.1, .1, 0, w - .2, d - .2, 9], p => {
      (Y ? [[.2, .2], [1.65, .2], [.2, .65], [1.65, .65]] : [[.2, .2], [.2, 1.65], [.65, .2], [.65, 1.65]]).forEach(([a, b]) => p.box(a, b, 0, .12, .12, 7, '#2d4038'));
      for (let i = 0; i < 3; i++) Y ? p.box(.1, .16 + i * .23, 7, 1.8, .19, 2, wood) : p.box(.16 + i * .23, .1, 7, .19, 1.8, 2, wood);
    }), P([back[0], back[1], 9, back[2], back[3], 13], p => { [11, 16].forEach(z => p.box(back[0], back[1], z, back[2], back[3], 4, wood)); (Y ? [[.2, back[1]], [1.7, back[1]]] : [[back[0], .2], [back[0], 1.7]]).forEach(([a, b]) => p.box(a, b, 8, .1, .1, 13, '#2d4038')); })],
    { label: 'Banco da praça', verb: 'Sentar', seats: [0, 1].map(i => seat(x + (Y ? i : 0), y + (Y ? 0 : i), dir)) });
  };
  const flowers = (id, x, y, w, d, cols) => I(id, x, y, w, d, () => [P([.08, .08, 0, w - .16, d - .16, 14], p => {
    const n = seeded(x * 31 + y * 7 + 3); p.box(.08, .08, 0, w - .16, d - .16, 4, '#cbbda5', '#5d4a35');
    const q = []; for (let i = 0; i < w * d * 11; i++) q.push([.2 + n() * (w - .4), .2 + n() * (d - .4), n()]); q.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([a, b, k]) => { const [X, Y] = p.pt(a, b, 4), h = 4 + (k * 5 | 0); p.px(X, Y - h, 1, h, '#4f8446'); p.px(X + 1, Y - 3, 2, 2, '#6da159'); p.px(X - 1, Y - h - 2, 3, 3, cols[k * cols.length | 0]); p.px(X, Y - h - 1, 1, 1, '#fff1c4'); });
  })]);
  // a door leaf that can be clicked, standing just in front of its wall
  const door = (id, x, y, side, n, face, o) => I(id, x, y, side === 'y' ? n : 1, side === 'y' ? 1 : n, () => [P(side === 'y' ? [0, .01, 0, n, .04, 54] : [.01, 0, 0, .04, n, 54], p => p.decal(side === 'y' ? [0, .05, 54] : [.05, 0, 54], side, art(n * 16, 54, r => face(r, n * 16, 54))))], { noSolid: true, noShadow: true, verb: 'Entrar', portal: true, ...o });
  const leaf = (col, glass, sign) => (r, w, h) => {
    r(0, 0, w, h, dim(col, .5)); r(2, 2, w - 4, h - 2, col); const n = w > 40 ? 3 : 2, k = (w - 4) / n;
    for (let i = 0; i < n; i++) { const x = Math.round(2 + i * k); r(x, 2, 1, h, dim(col, .5)); if (glass) { r(x + 3, 6, Math.round(k) - 5, 24, glass); r(x + 4, 7, 2, 12, '#ffffff'); r(x + 3, 17, Math.round(k) - 5, 1, col); } else r(x + 3, 6, Math.round(k) - 5, 24, dim(col, .16)); r(x + 3, 34, Math.round(k) - 5, 15, dim(col, .2)); r(x + 3, 34, Math.round(k) - 5, 1, lit(col, .2)); }
    r((w >> 1) - 3, 30, 2, 6, C.gold); r((w >> 1) + 2, 30, 2, 6, C.gold); if (sign) { r((w >> 1) - 9, 20, 18, 7, '#f7ecd0'); r((w >> 1) - 7, 23, 14, 1, INK); }
  };

  Object.assign(Casa.kit, { escreve: write, porta: door, folha: leaf, grao: grain, por: put, parede: wall, arvore: tree, poste: post, banco: bench, canteiro: flowers }); // for the places in other files

  /* ---------- island 2: street and square ---------- */
  const brickGarden = (r, w, h) => { r(0, 0, w, h, '#cabda9'); for (let y = 8; y < h; y += 8) r(0, y, w, 1, '#b7ab9a'); const n = seeded(w + 5); for (let i = 0; i < w * 1.3; i++) { const x = n() * w | 0, y = n() * n() * h | 0; r(x, y, 3, 3, n() < .5 ? '#4f8446' : '#6da159'); } r(0, 0, w, 3, '#5f8d57'); };
  const windowArt = (r, x, y, w, h, glow = '#7fa9b4') => { r(x - 1, y - 1, w + 2, h + 2, C.black); r(x, y, w, h, glow); r(x + 2, y + 2, 2, h >> 1, '#dcecef'); r(x + (w >> 1), y, 1, h, C.black); r(x - 2, y + h + 1, w + 4, 2, '#e9dfcd'); };
  /* The front of the house is a modern one (black slabs, slatted wood, tall glass, pergola) on the same footprint: garage at low y, entrance in the middle, stairs block at high y. LOT = depth of the plot. */
  const LOT = 12, NIGHT = '#262a31', FASCIA = '#30353d', CREAM = '#d9ccb4', slatArt = (r, x, y, w, h) => { for (let i = 0; i < w; i++) r(x + i, y, 1, h, ['#8c4a30', '#7a3e28', '#5a2c1c'][i % 3]); };
  function houseBack(r, w, h) { // spans y 0..8, the part behind the garage; on x walls u runs from the right to the left of the screen
    r(0, 0, w, h, CREAM); const G = 128; // garage below, bedroom above
    r(0, h - 60, G, 60, '#e3c98c'); r(0, h - 60, G, 4, '#fff0c0'); for (let y = 0; y < 30; y += 6) r(0, h - 56 + y, G, 6, ['#efd79c', '#ebd195', '#e8ce91', '#e5cb8e', '#e3c98c'][y / 6]); r(0, h - 3, G, 3, '#a79b8a');
    r(24, h - 38, 18, 38, C.black); r(26, h - 36, 14, 36, '#343943'); r(37, h - 20, 2, 4, C.gold);
    r(44, h - 112, 66, 30, C.black); r(46, h - 110, 62, 26, '#ffe3a3'); r(46, h - 110, 9, 26, '#efe6d6'); r(99, h - 110, 9, 26, '#efe6d6'); [66, 86].forEach(x => r(x, h - 112, 2, 30, C.black)); r(58, h - 108, 3, 12, '#fff8e0');
  }
  const frontDoor = (r, w, h) => { slatArt(r, 0, 0, w, h); r(0, 0, w, 1, '#3d1d12'); r(0, 0, 1, h, '#3d1d12'); r(w - 1, 0, 1, h, '#3d1d12'); r(5, 18, 3, 16, C.black); r(5, 24, 6, 2, C.black); r(0, h - 2, w, 2, '#ffd58a'); };
  const house = [
    // entrance and stairs block: tall glass, slatted wood around the door up to the roof, plain wall at the end. Image left = high y
    I('casaBloco', 0, 8, 4, 9, () => [P([0, 0, 0, 4, 9, 122], p => {
      p.box(0, 0, 0, 4, 9, 122, CREAM); p.decal([4, 0, 122], 'x', art(144, 122, r => {
        r(0, 0, 144, 122, CREAM); slatArt(r, 33, 0, 111, 122); r(32, 0, 1, 122, '#4d2519'); r(33, 40, 111, 1, '#4d2519'); r(33, 66, 79, 1, '#4d2519'); r(0, 119, 33, 3, '#8d8373'); r(0, 0, 144, 3, '#fff0c0');
        r(112, 48, 32, 74, C.black); r(114, 50, 28, 70, '#4b6b74'); r(114, 50, 28, 16, '#7fa3ab'); r(114, 84, 28, 2, C.black); r(127, 50, 2, 70, C.black); r(117, 54, 3, 28, '#cfe3e6'); r(131, 96, 8, 20, '#ffe3a3'); r(116, 104, 10, 14, '#b98a63'); r(114, 118, 28, 2, '#d8c9a8');
      }));
      p.decal([0, 9, 122], 'y', art(64, 122, r => { r(0, 0, 64, 122, '#c9bba2'); r(0, 0, 64, 3, '#fff0c0'); r(0, 119, 64, 3, '#8d8373'); r(18, 26, 26, 32, C.black); r(20, 28, 22, 28, '#5d7f88'); r(22, 30, 3, 14, '#cfe3e6'); r(30, 28, 2, 28, C.black); }));
    })]),
    // roof: two black slabs with a light line underneath, the front one over the entrance
    I('casaTeto', 0, 0, 5, 17, () => [[-.4, 1.4, 2.6, 6.6], [-.4, 8, 5.2, 9.4]].map(([x, y, w, d], i) => P([x, y, 122, w, d, 17], p => {
      p.box(x, y, 122, w, d, 17, FASCIA, NIGHT); p.flat(x + .25, y + .25, w - .5, d - .5, 139, '#2f343c'); p.quad([[x + w + .01, y, 122], [x + w + .01, y + d, 122], [x + w + .01, y + d, 124], [x + w + .01, y, 124]], '#ffe9a8'); if (i) [9.4, 11, 12.6, 14.2].forEach(v => p.box(.6, v, 139, 2.8, .9, 1, '#3f4b58', '#4d6272'));
    })), { noSolid: true, noShadow: true }),
    // black canopy over the garage with a planted top, its pillar, the tall fin and the pergola
    I('casaPilar', 4, 0, 1, 1, () => [P([.1, .1, 0, .7, .8, 58], p => { p.box(.1, .1, 0, .7, .8, 58, '#e3c98c', CREAM); p.quad([[.81, .1, 48], [.81, .9, 48], [.81, .9, 58], [.81, .1, 58]], '#f3deaa'); })]),
    I('casaMarquise', 0, 0, 5, 9, () => [P([0, 0, 58, 4, 8, 15], p => { p.box(0, 0, 58, 4, 8, 15, FASCIA, NIGHT); p.flat(.4, 1.3, 3.6, 6.4, 73, '#4f8446'); const n = seeded(77); for (let i = 0; i < 150; i++) { const [a, b] = p.pt(.5 + n() * 3.4, 1.4 + n() * 6.2, 73); p.px(a, b - (n() * 3 | 0), 3, 3, ['#6da159', '#83b468', '#3f7a4f'][n() * 3 | 0]); } }),
      P([4, 0, 58, 1.3, 9.4, 15], p => { p.box(4, 0, 58, 1.3, 9.4, 15, FASCIA, NIGHT); p.decal([5.31, 0, 73], 'x', art(150, 15, r => { r(0, 0, 150, 15, FASCIA); r(0, 0, 150, 1, '#565d68'); r(0, 13, 150, 2, '#ffe9a8'); write(r, 'TA', 14, 2, 2, '#f7ecd0'); ['10001', '11011', '10101', '10001', '10001'].forEach((l, j) => [...l].forEach((c, i) => { if (+c) r(30 + i * 2, 2 + j * 2, 2, 2, '#f7ecd0'); })); /* three columns are not enough for an M */ write(r, 'O', 42, 2, 2, '#f7ecd0'); write(r, 'AI', 50, 2, 2, '#f0b45c'); })); }),
      P([2.9, 0, 73, 1.9, .7, 32], p => { p.box(2.9, 0, 73, 1.9, .7, 32, FASCIA, NIGHT); }),
      P([2.9, .7, 97, 1.9, 7.3, 5], p => { [3, 3.7, 4.4].forEach(x => p.box(x, .7, 97, .24, 7.3, 4, '#c9b48f', '#e6d6b4')); })], { noSolid: true, noShadow: true }),
    door('portaCasa', 4, 10, 'x', 2, frontDoor, { label: 'Casa tamoAI', use: [[4, 10, 'nx'], [4, 11, 'nx']] }), flowers('florLat', 0, 17, 1, 3, ['#8c79b8', '#f7ecd0'])
  ];
  /* The house stands in the cul-de-sac (terras.js): everything seen from the street is here, for a plot of LOT x 20 tiles. o = where the plot starts */
  Casa.LAR = {
    nome: 'Casa tamoAI', floor: (x, y) => Casa.floorColor(x + 28, y), lamps: [[5, 10, 110], [2.5, 4, 95], [6, 10.5, 70], [9, 10.5, 70], [8.5, 15, 65]],
    walls: (n, o) => wall(n, [
      { id: 'casaFrente', ax: 'X', c: 0, a: 0, b: 8, h: 122, tall: always, face: houseBack }, { id: 'loteMuro', ax: 'Y', c: 0, a: 0, b: LOT, h: 34, tall: always, face: (r, w, h) => { r(0, 0, w, h, '#b7ab9a'); for (let y = 8; y < h; y += 8) r(0, y, w, 1, '#a79b8a'); r(0, 0, w, 3, '#f1e9dc'); } },
      { id: 'lotePortao', ax: 'X', c: 1, a: 17, b: 20, h: 40, tall: always, face: (r, w, h) => { slatArt(r, 0, 0, w, h); r(0, 0, w, 2, C.black); } }
    ], o),
    itens: o => put(0, [...house, mailbox, { ...Casa.ITEMS.find(i => i.id === 'carro'), id: 'carroRua', like: 'carro', x: 1, y: 3, use: [[5, 7, 'ny'], [4, 7, 'ny'], [6, 7, 'ny']] }, ...Casa.ITEMS.filter(i => i.x >= 32 && i.x < 40 && i.y >= 12 && !i.portal).map(i => ({ ...i, id: i.id + 'R', x: i.x - 28 }))], o)
  };
  const mailbox = I('caixaCorreio', 11, 12, 1, 1, () => [P([.3, .3, 0, .4, .4, 24], p => { p.box(.42, .42, 0, .14, .14, 14, '#565b66'); p.box(.24, .3, 13, .5, .4, 9, '#c4362f'); p.quad([[.75, .38, 18], [.75, .62, 18], [.75, .62, 19], [.75, .38, 19]], INK); })], { label: 'Caixa de correio', verb: 'Olhar', mail: true, use: [[12, 12, 'nx']] });
  function libraryFront(r, w, h) { // 14 tiles, door in the middle
    const st = '#d9ccb2'; r(0, 0, w, h, st); for (let y = 24; y < h; y += 9) { r(0, y, w, 1, '#c3b59d'); for (let x = (y % 2) * 9; x < w; x += 18) r(x, y, 1, 9, '#c3b59d'); }
    r(0, 0, w, 3, '#a79b8a'); r(0, 3, w, 14, '#2f6b5d'); r(0, 17, w, 2, '#e9dfcd'); r(0, 19, w, 1, '#a79b8a'); write(r, 'BIBLIOTECA', (w >> 1) - 39, 5, 2, '#f7ecd0');
    [10, 38, 150, 178].forEach((x, i) => { r(x + 2, 27, 30, 40, '#8d8373'); r(x + 4, 25, 26, 2, '#8d8373'); r(x + 4, 29, 26, 36, '#ffe3a3'); const n = seeded(i + 9); for (let s = 0; s < 3; s++) { r(x + 4, 40 + s * 12, 26, 1, '#8a4a2e'); for (let b = 0; b < 26; b += 3) { const H = 5 + (n() * 4 | 0); r(x + 4 + b, 40 + s * 12 - H, 2, H, ['#c4562f', '#3f6f78', '#5f8d57', '#7b5a86', '#d6ab5c'][n() * 5 | 0]); } } r(x + 16, 29, 2, 36, '#8d8373'); r(x, 67, 34, 3, '#efe6d6'); });
    [82, 134].forEach(x => { r(x, 22, 8, h - 22, '#efe6d6'); r(x + 5, 22, 3, h - 22, '#cfc3ac'); r(x - 2, 20, 12, 4, '#efe6d6'); r(x - 2, h - 5, 12, 5, '#cfc3ac'); });
    r(94, 24, 36, h - 24, '#5d4a35');
  }
  function arcadeFront(r, w, h) {
    r(0, 0, w, h, '#4a3568'); for (let y = 10; y < h; y += 10) r(0, y, w, 1, '#3d2b58'); r(0, 0, w, 3, '#2b1f42'); r(8, 8, w - 16, 2, '#ff7ab8'); r(8, 24, w - 16, 2, '#6fe0e6'); r(w / 2 - 34, 5, 68, 24, '#241a38'); write(r, 'JOGOS', w / 2 - 29, 9, 3, '#ffd35c');
    [14, 146].forEach(x => { r(x - 1, 35, 50, 34, '#1d2130'); r(x, 36, 48, 32, '#2f2c4d'); [[4, '#ff7ab8'], [19, '#6fe0e6'], [34, '#ffd35c']].forEach(([a, k]) => { r(x + a, 44, 11, 24, dim(k, .55)); r(x + a + 1, 47, 9, 8, k); r(x + a + 3, 49, 2, 2, '#ffffff'); r(x + a, 57, 11, 2, '#1d2130'); }); });
    r(w / 2 - 18, 24, 36, h - 24, '#241a38');
  }
  const PLUM = '#7a2f5d', PINK = '#e2759f', GOLD = '#f0b93a', CREME = '#fff3dc', MENTA = '#8fcdb8';
  function burgerFront(r, w, h) { // 16 tiles in the colours of the inside: plum, pink, gold, cream and mint
    r(0, 0, w, h, CREME); for (let y = 42; y < h; y += 8) { r(0, y, w, 1, '#ecd9bb'); for (let x = (y % 16 ? 0 : 8); x < w; x += 16) r(x, y, 1, 8, '#ecd9bb'); }
    r(0, 0, w, 3, GOLD); r(0, 3, w, 31, PLUM); r(0, 3, w, 1, '#a04c7c'); r(0, 32, w, 2, '#53203f'); [10, 30, 212, 232].forEach(x => { r(x, 12, 12, 12, '#8d3b6d'); r(x + 2, 14, 8, 8, PINK); });
    write(r, 'burger', 52, 14, 3, CREME); write(r, 'QUEEN', 126, 14, 3, GOLD); crown(r, 125, 4, .5);
    [12, 58, 158, 204].forEach((x, i) => { r(x - 2, 46, 40, 34, INK); r(x, 48, 36, 30, '#ffdf9a'); r(x, 48, 36, 8, '#fff6dd'); r(x + 17, 48, 2, 30, INK); r(x + 3, 51, 2, 18, '#ffffff'); r(x + 5, 69, 9, 3, PINK); r(x + 7, 72, 5, 6, PLUM); r(x + 23, 69, 9, 3, PINK); r(x + 25, 72, 5, 6, PLUM); if (i % 3 === 0) { r(x + 21, 53, 11, 13, '#ffffff'); r(x + 23, 56, 7, 2, '#c98a3c'); r(x + 23, 58, 7, 2, '#6da159'); r(x + 23, 60, 7, 2, '#8a4a2e'); r(x + 23, 62, 7, 2, '#c98a3c'); } });
    for (let x = 4; x < w - 4; x += 8) if (x < 100 || x > 150) { r(x, 34, 8, 9, (x >> 3) % 2 ? CREME : PINK); r(x + 1, 43, 6, 1, (x >> 3) % 2 ? '#e0cba8' : '#bd5680'); } r(106, 34, 44, h - 34, '#53203f'); r(0, h - 6, w, 6, MENTA);
  }
  const crown = (r, x, y, s = 1) => { const q = (a, b, c, d, k) => r(Math.round(x + a * s), Math.round(y + b * s), Math.max(1, Math.round(c * s)), Math.max(1, Math.round(d * s)), k); q(0, 10, 24, 8, GOLD); [[0, 4], [9, 0], [18, 4]].forEach(([a, b]) => { q(a, b + 2, 6, 14, GOLD); q(a + 1, b, 4, 3, GOLD); }); q(2, 14, 20, 2, CREME); q(11, 6, 2, 3, PINK); };
  Casa.kit.coroa = crown; Casa.kit.onda = (x, y) => wave(x, y);
  const wave = (x, y) => f(y * .5 + Math.sin(x * 1.05) * .55, 1.5) < .62; // Portuguese stone
  function streetFloor(x, y) {
    const k = grain(x, y), tx = Math.floor(x), ty = Math.floor(y);
    if (x >= 40) { // the new stretch: boulevard, burgerQueen terrace, skate corner and flower lawns
      if (y < 3) return y > 2.82 ? '#e4dccb' : f(x, 1.5) < .05 || f(y, 1.5) < .06 ? '#a89b87' : (Math.floor(x / 1.5) + Math.floor(y / 1.5)) % 2 ? '#c9b99c' : '#d3c4a8';
      if (x > 41.6 && x < 58.4 && y < 9.2) { const e = Math.min(x - 41.6, 58.4 - x, 9.2 - y); return e < .14 ? '#7a2f5d' : (Math.floor(x) + Math.floor(y)) % 2 ? k < .1 ? '#f0e2c8' : '#fff3dc' : k < .1 ? '#cf6590' : '#d9739c'; }
      if (y > 10.2 && y < 12.8) return f(x, .8) < .06 || f(y, .8) < .07 ? '#b7a88f' : k < .12 ? '#cbbda5' : '#d9ccb2';
      if (x > 48.7 && x < 51.3 && y >= 9.2 && y < 11.5) return f(x, .8) < .06 || f(y, .8) < .07 ? '#b7a88f' : '#d9ccb2';
      if (y > 13.6 && y < 19 && x > 49 && x < 61) { const e = Math.min(x - 49, 61 - x, y - 13.6, 19 - y); return e < .16 ? '#565b66' : f(x + y, 4) < .12 ? '#8fd3e0' : k < .1 ? '#9aa0aa' : '#a5abb5'; }
    }
    if (x < 2.8) return f(x, 1) < .05 || f(y, 1) < .05 ? '#b3aa9a' : k < .08 ? '#c0b7a6' : '#cbc2b1';
    if (x < 3) return '#e4dccb'; if (x > 9 && x < 9.2) return '#e4dccb';
    if (x < 9) {
      if (y > 9 && y < 12.4 && x > 3.4 && x < 8.6) return f(y - 9, .9) < .5 ? '#e9e4d8' : '#565b66'; // crossing
      if (x > 5.92 && x < 6.08 && f(y, 2) < 1.1 && (y < 8.2 || y > 13)) return '#e6b94f'; return k < .1 ? '#50555f' : k > .93 ? '#6b707b' : '#5b606b';
    }
    if (x < 11.3) return wave(y, x) ? '#3f434c' : k < .1 ? '#ddd5c4' : '#ece5d6';
    if (y < 3) return y > 2.82 ? '#e4dccb' : f(x, 1.5) < .05 || f(y, 1.5) < .06 ? '#a89b87' : (Math.floor(x / 1.5) + Math.floor(y / 1.5)) % 2 ? '#c9b99c' : '#d3c4a8';
    const d = Math.hypot(x - 25, y - 11.5); // the round of the fountain
    if (d < 6.6) { if (d > 6.4) return '#a89b87'; const a = Math.atan2(y - 11.5, x - 25) / 6.2832 * 28; return d > 4.7 && d < 5.5 ? (f(a) < .5 ? '#c4562f' : '#e9dfcd') : f(d, .8) < .06 || f(a + (Math.floor(d / .8) % 2) * .5, 2) < .06 ? '#b7a88f' : k < .12 ? '#cbbda5' : '#d9ccb2'; }
    const path = (y > 10.2 && y < 12.8 && (x < 32.6 || x > 39.2)) || (x > 15.7 && x < 18.3 && y < 11.5) || (x > 23.7 && x < 26.3 && y > 11);
    if (path) return f(x, .8) < .06 || f(y, .8) < .07 ? '#b7a88f' : k < .12 ? '#cbbda5' : '#d9ccb2';
    if (x > 32.5 && x < 39.3 && y > 8.3 && y < 15.6) { const e = Math.min(x - 32.5, 39.3 - x, y - 8.3, 15.6 - y); return e < .16 ? '#8a5a3a' : k < .12 ? '#d9b878' : k > .92 ? '#f0d9a2' : '#e6c98c'; } // sandpit of the playground
    if (k > .994 && (tx + ty) % 3 === 0) return ['#f7ecd0', '#e8b53a', '#d98ab8'][tx % 3]; return k < .08 ? '#4f8446' : k < .16 ? '#83b468' : (tx + ty) % 2 ? '#6da159' : '#69995a';
  }
  // two swings; `on` is a string such as "1-" that says which are taken, so an empty swing hangs still
  const SWING = [0, .12, .17, .12, 0, -.12, -.17, -.12];
  const swing = I('balanco', 34, 10, 3, 1, (on, fr) => {
    const red = '#c4562f', bar = p => { p.box(.05, .42, 46, 2.9, .14, 3, red); };
    return [P([0, .05, 0, .16, .9, 46], p => { p.box(.05, .1, 0, .1, .1, 46, red); p.box(.05, .8, 0, .1, .1, 46, red); }),
      ...[0, 1].map(i => P([.5 + i, .3, 0, .9, .4, 46], p => { const s = on && on[i] === '1' ? SWING[(fr + i * 3) % 8] * 2 : 0, x = .62 + i * 1.05, z = 8 + Math.abs(s) * 9; [x, x + .55].forEach(a => p.quad([[a, .5, 46], [a + .05, .5, 46], [a + .05, .5 + s, z], [a, .5 + s, z]], '#565b66')); p.box(x - .04, .34 + s, z - 2, .68, .32, 2, ['#3f6f78', '#e8b53a'][i]); })),
      P([2.84, .05, 0, .16, .9, 49], p => { p.box(2.85, .1, 0, .1, .1, 46, red); p.box(2.85, .8, 0, .1, .1, 46, red); bar(p); })];
  }, { label: 'Balanço', verb: 'Balançar', swing: SWING, anim: 8, seats: [seat(34, 10, 'py', 9, .9, .5), seat(35, 10, 'py', 9, .95, .5)] });
  // the oracle's round table with a crystal ball
  const crystal = I('bolaCristal', 12, 4, 1, 1, (on, fr) => [P([.1, .1, 0, .8, .8, 36], p => {
    const [a, b] = p.pt(.5, .5), k = '#5d3f8c'; p.oval(a, b, 12, 6, INK); p.px(a - 12, b - 15, 24, 15, INK); p.oval(a, b - 1, 11, 5, k); p.px(a - 11, b - 15, 22, 14, k); [-8, -3, 2, 7].forEach(i => p.px(a + i, b - 13, 2, 15 - Math.abs(i) / 3, '#7c58ab')); p.oval(a, b - 15, 12, 6, INK); p.oval(a, b - 15, 11, 5, '#8c69bd'); [-9, -4, 1, 6].forEach(i => p.px(a + i, b - 6, 3, 2, C.gold));
    p.px(a - 5, b - 19, 10, 4, INK); p.px(a - 4, b - 18, 8, 2, C.gold); p.oval(a, b - 26, 9, 9, INK); p.oval(a, b - 26, 8, 8, '#6fc3d6'); p.oval(a - 1, b - 27, 6, 6, '#a6e3ea'); const s = [[-3, -24], [1, -22], [3, -26], [0, -29]][fr % 4]; p.px(a + s[0], b + s[1], 3, 2, '#c9a4ec'); p.px(a - s[0], b + s[1] + 1, 2, 2, '#fbfcff'); p.px(a - 5, b - 31, 3, 2, '#ffffff');
  })], { label: 'Bola de cristal', verb: 'Perguntar ao Haiku', anim: 4, always, use: [[13, 4, 'nx'], [12, 5, 'ny'], [11, 4, 'px']] });
  const fountain = I('fonte', 23, 10, 4, 3, (on, fr) => [P([.1, .1, 0, 3.8, 2.8, 12], p => {
    const [a, b] = p.pt(2, 1.5); p.oval(a, b, 50, 25, '#8d8373'); p.px(a - 50, b - 9, 100, 9, '#b9ad9b'); p.px(a + 22, b - 9, 28, 9, '#a2967f'); p.oval(a, b, 50, 25, '#b9ad9b'); p.oval(a, b - 9, 50, 25, '#e4dac6'); p.oval(a, b - 9, 44, 21, '#8d8373'); p.oval(a, b - 7, 43, 20, '#5fa8bf'); p.oval(a, b - 7, 36, 16, '#74bccf');
    for (let i = 0; i < 14; i++) { const w = i * 2.4, d = 16 + (i * 7 + fr * 5) % 22; p.px(a + Math.cos(w) * d * .95, b - 7 + Math.sin(w) * d * .42, 5, 1, '#c5ecf2'); }
  }), P([1.5, 1.1, 12, 1, .8, 40], p => {
    const [a, b] = p.pt(2, 1.5, 5); p.px(a - 4, b - 22, 8, 24, '#cfc3ac'); p.px(a + 1, b - 22, 3, 24, '#a79b8a'); p.oval(a, b - 22, 17, 7, '#a79b8a'); p.oval(a, b - 24, 17, 7, '#e4dac6'); p.oval(a, b - 24, 14, 5, '#74bccf'); p.px(a - 2, b - 34, 4, 11, '#cfc3ac');
    for (let i = 0; i < 9; i++) { const s = i - 4, e = (fr / 4 + i * .3) % 1; p.px(a + s * 1.3 * (1 + e), b - 34 - Math.sin(e * 3.14) * 8 + e * 9, 1, 2, '#e9fafc'); }
    [-15, -8, 8, 15].forEach((x, i) => { for (let j = 0; j < 20; j++) if ((j + fr * 2 + i) % 5) p.px(a + x, b - 21 + j, 1, 1, j % 3 ? '#a9dfe9' : '#ffffff'); });
  })], { label: 'Fonte', verb: 'Jogar uma moeda', always: true, anim: 4, wish: true, use: [[22, 11, 'px'], [27, 11, 'nx'], [24, 13, 'ny'], [25, 13, 'ny'], [24, 9, 'py'], [25, 9, 'py']] });
  const cart = I('pipoca', 13, 13, 2, 1, () => [P([.1, .1, 0, 1.8, .8, 56], p => {
    p.box(.2, .15, 7, 1.6, .66, 15, '#c4362f'); [.3, .75, 1.2].forEach(x => p.quad([[x, .82, 8], [x + .2, .82, 8], [x + .2, .82, 21], [x, .82, 21]], '#f7ecd0')); p.quad([[.2, .3, 22], [.2, .8, 22], [.2, .8, 22], [.2, .3, 22]], INK);
    p.box(.28, .2, 22, 1.44, .56, 16, '#d8ecec', '#d8ecec'); p.quad([[.32, .77, 23], [1.68, .77, 23], [1.68, .77, 31], [.32, .77, 31]], '#f6d98a'); const n = seeded(8); for (let i = 0; i < 34; i++) { const [a, b] = p.pt(.34 + n() * 1.3, .77, 23 + n() * 9); p.px(a, b, 2, 2, n() < .6 ? '#fff6dc' : '#e8b53a'); }
    [[.28, .74], [1.66, .74]].forEach(([x, y]) => p.box(x, y, 22, .06, .04, 18, C.gold)); for (let i = 0; i < 8; i++) p.box(.05 + i * .24, .02, 40, .24, .96, 5, i % 2 ? '#f7ecd0' : '#c4362f'); 
    [[.45], [1.5]].forEach(([x]) => { const [a, b] = p.pt(x, .86, 6); p.oval(a, b, 6, 7, INK); p.oval(a, b, 4, 5, '#d6ab5c'); p.oval(a, b, 2, 2, INK); });
  })], { label: 'Carrinho de pipoca', verb: 'Pedir', snack: true, use: [[13, 14, 'ny'], [14, 14, 'ny']] });
  const slide = I('escorrega', 36, 13, 3, 1, () => [P([0, .1, 0, 3, .8, 40], p => {
    [[.1, .15], [.1, .75], [.75, .15], [.75, .75]].forEach(([a, b]) => p.box(a, b, 0, .1, .1, 26, '#3f6f78')); for (let i = 0; i < 4; i++) p.box(.06, .2, 5 + i * 5, .08, .6, 1, '#e8b53a'); p.box(.1, .15, 24, .8, .7, 2, '#3f6f78'); [.15, .8].forEach(y => p.box(.1, y, 26, .8, .06, 9, '#c4562f'));
    p.quad([[.9, .2, 26], [.9, .8, 26], [2.5, .8, 4], [2.5, .2, 4]], '#f0b45c'); p.quad([[2.5, .2, 4], [2.5, .8, 4], [2.95, .8, 3], [2.95, .2, 3]], '#ffd58a'); p.quad([[.9, .8, 24], [.9, .8, 29], [2.5, .8, 7], [2.95, .8, 6], [2.95, .8, 1], [2.5, .8, 2]], '#d98a34'); p.quad([[.9, .16, 27], [.9, .16, 29], [2.5, .16, 7], [2.5, .16, 5]], '#d98a34');
  })], { label: 'Escorregador', verb: 'Escorregar', slide: [[36.1, 13], [39, 13.0]], use: [[35, 13, 'px']] });
  const board = I('damas', 19, 16, 1, 1, () => [P([.1, .1, 0, .8, .8, 20], p => { p.cyl(.5, .5, 0, 6, 11, '#a79b8a'); p.box(.08, .08, 11, .84, .84, 3, '#b9ad9b'); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) p.flat(.14 + i * .12, .14 + j * .12, .12, .12, 14, (i + j) % 2 ? '#4d3a30' : '#efe6d6'); [[1, 0, 0], [3, 0, 0], [5, 0, 0], [0, 1, 0], [4, 1, 0], [3, 2, 0], [2, 3, 1], [1, 4, 1], [5, 4, 1], [0, 5, 1], [2, 5, 1], [4, 5, 1]].forEach(([x, y, k]) => { const [a, b] = p.pt(.2 + x * .12, .2 + y * .12, 14); p.px(a - 2, b - 1, 4, 2, k ? '#cdb98f' : INK); p.px(a - 2, b - 2, 4, 1, k ? '#fffaf0' : '#565b66'); }); })], { label: 'Mesa de damas', verb: 'Jogar', board: true, use: [[19, 17, 'ny'], [19, 15, 'py']] });
  const stool = (id, x, y, dir) => I(id, x, y, 1, 1, () => [P([.2, .2, 0, .6, .6, 9], p => p.cyl(.5, .5, 0, 7, 8, '#a79b8a', '#d9ccb2'))], { label: 'Banquinho', verb: 'Sentar', soft: true, board: true, seats: [seat(x, y, dir)] });
  // the chess table: taller, in dark wood and green, with the pieces standing on it
  const chess = I('xadrez', 16, 16, 1, 1, () => [P([.1, .1, 0, .8, .8, 30], p => {
    p.cyl(.5, .5, 0, 8, 3, '#6b4630'); p.cyl(.5, .5, 3, 4, 9, '#8a5a3a'); p.box(.04, .04, 12, .92, .92, 3, '#6b4630', '#a5714a'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) p.flat(.1 + i * .1, .1 + j * .1, .1, .1, 15, (i + j) % 2 ? '#4f7a5a' : '#f0e2c0');
    [[0, 0, 4], [3, 0, 6], [7, 0, 4], [1, 1, 3], [5, 2, 3], [2, 5, -3], [6, 6, -3], [0, 7, -4], [4, 7, -6], [7, 7, -4]].forEach(([x, y, h]) => { const [a, b] = p.pt(.15 + x * .1, .15 + y * .1, 15), k = h < 0; h = Math.abs(h); p.px(a - 1, b - h, 3, h + 1, INK); p.px(a - 1, b - h, 2, h, k ? '#fff4dc' : '#5a6586'); });
  })], { label: 'Mesa de xadrez', verb: 'Jogar', board: 'xadrez', use: [[16, 15, 'py'], [16, 17, 'ny']] });
  const chessStool = (id, x, dir) => I(id, x, 16, 1, 1, () => [P([.2, .2, 0, .6, .6, 9], p => p.cyl(.5, .5, 0, 7, 8, '#6b4630', '#c98d5c'))], { label: 'Banquinho do xadrez', verb: 'Sentar', soft: true, board: 'xadrez', seats: [seat(x, 16, dir)] });
  // a round table with a parasol and two stools
  const parasol = (id, x, y, col) => [I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 60], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 8, 4, '#565b66'); p.px(a - 1, b - 58, 2, 58, '#efe6d6'); p.oval(a, b - 12, 13, 6, '#c9b79a'); p.oval(a, b - 14, 13, 6, '#fffaf0'); for (let j = 0; j < 12; j++) { const w = 5 + j * 2.1; for (let i = -Math.round(w); i < Math.round(w); i += 2) p.px(a + i, b - 60 + j, 2, 1, Math.floor((i + w) / (w / 3)) % 2 ? '#fffaf0' : col); } p.px(a - 28, b - 48, 56, 3, dim(col, .25)); p.px(a - 1, b - 63, 3, 3, '#f2b13c'); })]),
    ...[[-1, 'px'], [1, 'nx']].map(([d, dir], i) => I(id + 'b' + i, x + d, y, 1, 1, () => [P([.2, .2, 0, .6, .6, 9], p => p.cyl(.5, .5, 0, 7, 8, '#7a2f5d', '#e2759f'))], { label: 'Banquinho', verb: 'Sentar', soft: true, seats: [seat(x + d, y, dir)] }))];
  Casa.kit.guardaSol = parasol;
  const totem = I('totemBurger', 60, 3, 1, 1, () => [P([.1, .1, 0, .8, .8, 112], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 9, 4, '#565b66'); p.px(a - 2, b - 78, 5, 78, '#8d8373'); p.px(a - 2, b - 78, 1, 78, '#cfc3ac'); p.px(a - 27, b - 108, 54, 34, INK); p.px(a - 25, b - 106, 50, 30, '#7a2f5d'); p.px(a - 25, b - 106, 50, 2, '#a04c7c'); crown((x, y, w, h, c) => p.px(a - 12 + x, b - 102 + y, w, h, c), 0, 0); write((x, y, w, h, c) => p.px(a - 25 + x, b - 106 + y, w, h, c), 'QUEEN', 15, 21, 1, '#fff1c4'); })], { label: 'Letreiro', verb: 'Ler', brinca: ['“A rainha recomenda: coma antes que esfrie.”', '“Hoje: coroa grátis para quem pedir com jeitinho.”'], use: [[60, 4, 'ny'], [59, 3, 'px']] });
  const ramp = I('rampa', 53, 16, 4, 1, () => [P([0, .05, 0, 4, .9, 26], p => { p.quad([[0, .95, 0], [1.6, .95, 6], [2.6, .95, 20], [2.8, .95, 24], [4, .95, 24], [4, .95, 0]], '#7d8590'); p.quad([[0, .05, 0], [1.6, .05, 6], [1.6, .95, 6], [0, .95, 0]], '#c3c7cc'); p.quad([[1.6, .05, 6], [2.6, .05, 20], [2.6, .95, 20], [1.6, .95, 6]], '#a5abb5'); p.quad([[2.6, .05, 20], [2.8, .05, 24], [2.8, .95, 24], [2.6, .95, 20]], '#8d949e'); p.flat(2.8, .05, 1.2, .9, 24, '#d8dce0'); p.quad([[4, .05, 0], [4, .95, 0], [4, .95, 24], [4, .05, 24]], '#5f6670'); p.quad([[2.8, .96, 25], [4, .96, 25], [4, .96, 23], [2.8, .96, 23]], '#f2b13c'); [[.9, 9, '#ff7ab8'], [2.95, 9, '#6fe0e6'], [3.3, 14, '#ffd35c']].forEach(([x, z, c]) => p.quad([[x, .96, z - 5], [x + .5, .96, z - 5], [x + .5, .96, z], [x, .96, z]], c)); })], { label: 'Rampa de skate', verb: 'Mandar uma manobra', brinca: ['Ollie perfeito!', 'Trezentos e sessenta! A Lani aplaudiu.', 'Caiu com estilo. Nota dez.'], use: [[52, 16, 'px'], [53, 17, 'ny'], [54, 17, 'ny']] });
  const busStop = I('ponto', 1, 6, 1, 3, () => [P([.05, .1, 0, .9, 2.8, 58], p => { const k = '#2d4038'; p.box(.72, .1, 0, .12, .12, 50, k); p.box(.72, 2.75, 0, .12, .12, 50, k); p.quad([[.76, .25, 10], [.76, 2.7, 10], [.76, 2.7, 44], [.76, .25, 44]], '#a9dfe9'); p.quad([[.76, .5, 14], [.76, .7, 14], [.76, 1.9, 42], [.76, 1.7, 42]], '#d9f4f7'); p.box(.45, .35, 0, .22, 2.2, 9, k, '#a8673f'); p.box(.02, 0, 50, .96, 3, 4, '#2f7f8f', '#4fa3b3'); p.quad([[.98, .6, 50.4], [.98, 2.4, 50.4], [.98, 2.4, 53.4], [.98, .6, 53.4]], '#ffe08a'); }), P([.05, 3.05, 0, .3, .3, 66], p => { const [a, b] = p.pt(.2, 3.2); p.px(a - 1, b - 52, 2, 52, '#8d8373'); p.px(a - 8, b - 66, 16, 16, '#2f7f8f'); p.px(a - 6, b - 63, 12, 8, '#fffaf0'); p.px(a - 5, b - 62, 4, 3, '#2f7f8f'); p.px(a, b - 62, 5, 3, '#2f7f8f'); p.px(a - 5, b - 55, 3, 2, INK); p.px(a + 2, b - 55, 3, 2, INK); })], { label: 'Ponto de ônibus', verb: 'Pegar o ônibus', ponto: true, use: [[0, 7, 'px'], [0, 6, 'px'], [0, 8, 'px']] });
  /* where the house used to be: the little terminal where the bus leaves who arrives in town */
  const terminal = (x, y) => {
    const k = grain(x, y), t = Math.floor(x) + Math.floor(y), pista = (m = 0) => y > .8 - m && y < 4.4 + m && x > 8 - m || x > 8 - m && x < 11.7 + m && y > .8 - m && y < 13.6 + m;
    if (pista()) { if (x > 8.35 && x < 8.5 && y > 4.6 && y < 13 || y > 13.05 && y < 13.2 && x > 8.35 && x < 11.4) return '#e6b94f'; if (x > 11.7 && y > 2.5 && y < 2.62 && f(x, 1.4) < .8) return '#e9e4d8'; return k < .1 ? '#50555f' : k > .93 ? '#6b707b' : '#5b606b'; }
    if (x < LOT + 2.8 && pista(.2)) return '#e4dccb'; if (x > LOT) return null;
    if (x > 11.7 || x > .8 && y > 1.2 && y < 13.4 || y > 9 && y < 11.4) { const e = Math.min(x - .8, y - 1.2, 13.4 - y); return x < 7.8 && e < .16 && !(y > 9 && y < 11.4) ? '#a89b87' : f(x, 1.5) < .05 || f(y, 1.5) < .06 ? '#a89b87' : (Math.floor(x / 1.5) + Math.floor(y / 1.5)) % 2 ? '#dcb894' : '#e8cdaa'; }
    return k > .994 && t % 3 === 0 ? ['#f7ecd0', '#e8b53a', '#d98ab8'][Math.floor(x) % 3] : k < .08 ? '#4f8446' : k < .16 ? '#83b468' : t % 2 ? '#6da159' : '#69995a';
  };
  const welcome = I('boasVindas', 1, 3, 5, 1, () => [P([0, .3, 0, 5, .4, 52], p => { [.3, 4.5].forEach(x => p.box(x, .4, 0, .2, .2, 44, '#8a5a3a')); p.box(0, .4, 14, 5, .2, 36, '#2f6b4f', '#4f8a6a'); p.decal([0, .61, 50], 'y', art(80, 36, r => { r(0, 0, 80, 36, '#2f6b4f'); r(2, 2, 76, 32, '#f7ecd0'); r(3, 3, 74, 30, '#2f6b4f'); write(r, 'BEM VINDO A', 18, 6, 1, '#f7ecd0'); write(r, 'TAMOAI', 17, 15, 2, '#f0b93a'); r(17, 28, 46, 1, '#6da159'); })); })], { label: 'Placa de boas-vindas', verb: 'Ler', brinca: ['“Bem-vindo a tamoAI! População: você e mais um pouquinho.”', '“Praia ao sul, neve ao norte, vizinhos por todo lado.”'], use: [[2, 4, 'ny'], [3, 4, 'ny'], [4, 4, 'ny']] });
  const plaza = [welcome, bench('bancoPt1', 6, 6, 'px'), bench('bancoPt2', 6, 11, 'px'), post('postePt1', 7, 4), post('postePt2', 7, 13), post('postePt3', 12, 14), tree('arvPt1', 1, 15), tree('arvPt2', 4, 17, 1), tree('arvPt3', 8, 16), tree('arvPt4', 11, 18, 1), tree('arvPt5', 3, 7), flowers('florPt1', 1, 5, 4, 1, ['#d9478a', '#f08bb4', '#fff1c4']), flowers('florPt2', 2, 12, 3, 1, ['#e8b53a', '#f28c38', '#fff1c4']), flowers('florPt3', 6, 18, 2, 1, ['#8c79b8', '#c7b3e6', '#f7ecd0'])];
  const street = [ busStop,
    door('portaBurger', 49, 0, 'y', 2, leaf('#7a2f5d', '#ffe3a3'), { label: 'burgerQueen', use: [[49, 0, 'ny'], [50, 0, 'ny']] }),
    totem, ramp, ...parasol('guarda1', 44, 5, '#e2759f'), ...parasol('guarda2', 44, 8, '#5fae95'), ...parasol('guarda3', 55, 5, '#5fae95'), ...parasol('guarda4', 55, 8, '#e2759f'),
    tree('arv8', 41, 16), tree('arv9', 45, 14, 1), tree('arv10', 62, 13), tree('arv11', 62, 6, 1), tree('arv12', 43, 19, 1), post('poste10', 41, 13), post('poste11', 47, 18), post('poste12', 62, 9), bench('banco8', 43, 13, 'py'), bench('banco9', 53, 13, 'py'), bench('banco10', 58, 13, 'py'),
    flowers('flor7', 42, 0, 3, 1, ['#c4362f', '#f2b13c', '#fff1c4']), flowers('flor8', 55, 0, 3, 1, ['#c4362f', '#f2b13c', '#fff1c4']), flowers('flor9', 44, 16, 3, 2, ['#d9478a', '#f08bb4', '#8c79b8', '#fff1c4']), flowers('flor10', 61, 17, 2, 2, ['#e8b53a', '#f28c38', '#fff1c4']),
    door('portaBib', 16, 0, 'y', 2, leaf('#2f6b5d', '#ffe3a3'), { label: 'Biblioteca', use: [[16, 0, 'ny'], [17, 0, 'ny']] }),
    door('portaJogos', 71, 0, 'y', 2, leaf('#6b4a86', '#ff7ab8'), { label: 'Sala de jogos', use: [[71, 0, 'ny'], [72, 0, 'ny']] }),
    tree('arv13', 67, 6, 1), tree('arv14', 77, 7), tree('arv15', 68, 17), tree('arv16', 76, 15, 1), post('poste13', 74, 9), post('poste14', 70, 14), bench('banco11', 66, 13, 'py'), bench('banco12', 72, 14, 'ny'), flowers('flor11', 66, 0, 3, 1, ['#8c79b8', '#ff7ab8', '#fff1c4']), flowers('flor12', 75, 0, 3, 1, ['#8c79b8', '#ff7ab8', '#fff1c4']), flowers('flor13', 72, 17, 3, 1, ['#d9478a', '#f08bb4', '#fff1c4']),
    fountain, crystal, bench('banco1', 19, 8, 'px'), bench('banco2', 19, 13, 'px'), bench('banco3', 30, 8, 'nx'), bench('banco4', 30, 13, 'nx'), bench('banco5', 21, 5, 'py'), bench('banco6', 27, 5, 'py'), bench('banco7', 28, 17, 'ny'),
    cart, swing, slide, board, stool('ban1', 18, 16, 'px'), stool('ban2', 20, 16, 'nx'), chess, chessStool('xban1', 15, 'px'), chessStool('xban2', 17, 'nx'),
    tree('arv1', 13, 7), tree('arv2', 13, 17, 1), tree('arv3', 36, 5, 1), tree('arv4', 38, 17), tree('arv5', 36, 19, 1), tree('arv7', 24, 4),
    post('poste1', 11, 5), post('poste2', 11, 15), post('poste3', 15, 9), post('poste4', 32, 7), post('poste5', 23, 18), post('poste6', 2, 6), post('poste7', 2, 17), post('poste8', 28, 3), post('poste9', 34, 16),
    flowers('flor1', 19, 4, 2, 1, ['#d9478a', '#f08bb4', '#fff1c4']), flowers('flor2', 30, 5, 2, 1, ['#e8b53a', '#f28c38', '#fff1c4']), flowers('flor3', 14, 18, 3, 1, ['#8c79b8', '#c7b3e6', '#f7ecd0']), flowers('flor4', 29, 19, 3, 1, ['#d9478a', '#e8b53a', '#8c79b8']), flowers('flor5', 9, 0, 1, 2, ['#c4562f', '#e8b53a']), flowers('flor6', 23, 1, 2, 1, ['#8c79b8', '#f08bb4'])
  ];
  Casa.juntar({ n: 2, nome: 'Rua', rect: [0, 0, 80 + LOT, 20], floor: (x, y) => x < LOT + 3 && terminal(x, y) || (x < LOT ? null : streetFloor(x - LOT, y)), slab: ['#7a5b46', '#8f8b84'],
    zones: { ponto: ['Ponto de ônibus', '', [2 * UP + 12, 9]], rua: ['Rua', '', [2 * UP + 14, 10]], praca: ['Pracinha', '', [2 * UP + 33, 11]], alameda: ['Alameda da Rainha', '', [2 * UP + 62, 11]] }, zone: (x, y) => x < LOT ? 'ponto' : x < 12 + LOT ? 'rua' : x >= 40 + LOT ? 'alameda' : y < 3 ? 'rua' : 'praca',
    lamps: [[11, 5, 95], [11, 15, 95], [15, 9, 90], [32, 7, 90], [23, 18, 90], [2, 6, 95], [2, 17, 95], [28, 3, 90], [34, 16, 90], [16.5, 1, 100], [12, 1, 60], [21, 1, 60], [31, 1, 95], [25, 11, 95], [50, 1, 120], [44, 1, 80], [56, 1, 80], [44, 6, 75], [54, 6, 75], [41, 13, 90], [47, 18, 90], [62, 9, 90], [55, 16, 90], [71.5, 1, 95], [74, 9, 90], [70, 14, 90]].map(([x, y, r]) => [x + LOT, y, r]).concat([[7, 4, 95], [7, 13, 95], [12, 14, 90]]),
    walls: wall(2, [
      { id: 'ruaMuro4', ax: 'Y', c: 0, a: 9, b: 10, h: 34, tall: always, face: brickGarden }, { id: 'ruaBib', ax: 'Y', c: 0, a: 10, b: 24, h: 80, tall: always, face: libraryFront }, { id: 'ruaMuro5', ax: 'Y', c: 0, a: 24, b: 25, h: 34, tall: always, face: brickGarden },
      { id: 'ruaJogos', ax: 'Y', c: 0, a: 65, b: 79, h: 74, tall: always, face: arcadeFront }, { id: 'ruaMuro6', ax: 'Y', c: 0, a: 39, b: 42, h: 34, tall: always, face: brickGarden }, { id: 'ruaBurger', ax: 'Y', c: 0, a: 42, b: 58, h: 90, tall: always, face: burgerFront }, { id: 'ruaMuro7', ax: 'Y', c: 0, a: 58, b: 65, h: 34, tall: always, face: brickGarden }, { id: 'ruaMuro8', ax: 'Y', c: 0, a: 79, b: 80, h: 34, tall: always, face: brickGarden }
    ], LOT), items: put(2, street, LOT).concat(put(2, plaza)) });

  /* ---------- island 3: library ---------- */
  const SPINES = ['#c4562f', '#3f6f78', '#efe6d6', '#e6a13c', '#5f8d57', '#7b5a86', '#a34a3e', '#36506e', '#d6ab5c'];
  const shelfArt = (w, h, s, rows) => art(w, h, r => {
    const n = seeded(s * 71 + 5); r(0, 0, w, h, '#6d3a24'); r(0, 0, w, 3, '#a86a44'); r(0, 3, w, 1, '#4d2519'); r(0, h - 4, w, 4, '#4d2519'); const H = (h - 8) / rows;
    for (let j = 0; j < rows; j++) { const y = Math.round(4 + j * H), z = Math.round(4 + (j + 1) * H); r(2, y, w - 4, z - y, '#3a2018'); let x = 3; while (x < w - 4) { const k = n(); if (k < .06) { r(x, z - 6, 4, 4, '#d9a35f'); r(x + 1, z - 8, 2, 2, '#5f8d57'); x += 6; continue; } if (k < .12) { x += 3; continue; } const W = k < .5 ? 2 : 3, b = Math.round((z - y - 3) * (.62 + n() * .36)), c = SPINES[n() * SPINES.length | 0]; r(x, z - 2 - b, W, b, c); r(x, z - 2 - b, 1, b, lit(c, .3)); if (W > 2) r(x, z - 4 - (b >> 1), W, 1, '#f7ecd0'); x += W; } r(1, z - 2, w - 2, 2, '#a86a44'); r(1, z - 1, w - 2, 1, '#4d2519'); }
    for (let x = 0; x < w; x += 48) { r(x, 3, 2, h - 3, '#8a4a2e'); } r(w - 2, 3, 2, h - 3, '#8a4a2e');
  });
  // side 'y': stands against the back wall; side 'x': against the left wall
  const shelf = (id, x, y, n, side, tema, h = 58) => I(id, x, y, side === 'y' ? n : 1, side === 'y' ? 1 : n, () => [P(side === 'y' ? [0, .02, 0, n, .6, h] : [.02, 0, 0, .6, n, h], p => { side === 'y' ? p.box(0, .02, 0, n, .6, h, '#8a4a2e', '#a86a44') : p.box(.02, 0, 0, .6, n, h, '#8a4a2e', '#a86a44'); p.decal(side === 'y' ? [0, .62, h] : [.62, 0, h], side, shelfArt(n * 16, h, x * 3 + y, h > 40 ? 4 : 2)); })],
    { label: 'Estante: ' + tema, verb: 'Escolher um livro', tema, use: Array.from({ length: n }, (_, i) => side === 'y' ? [x + i, y + 1, 'ny'] : [x + 1, y + i, 'nx']) });
  const island = (id, x, y, tema) => I(id, x, y, 4, 1, () => [P([.05, .15, 0, 3.9, .7, 30], p => { p.box(.05, .15, 0, 3.9, .7, 26, '#8a4a2e', '#b0744c'); p.decal([.05, .85, 26], 'y', shelfArt(62, 26, x + y * 9, 2)); const n = seeded(x + y); for (let i = 0; i < 3; i++) p.box(.5 + i * 1.1, .35, 26, .45, .3, 2 + i, SPINES[n() * 9 | 0]); })], { label: 'Estante: ' + tema, verb: 'Escolher um livro', tema, use: [0, 1, 2, 3].map(i => [x + i, y + 1, 'ny']) });
  const armchair = (id, x, y, dir, col) => {
    const back = { px: [.05, .05, .2, .9], nx: [.75, .05, .2, .9], py: [.05, .05, .9, .2], ny: [.05, .75, .9, .2] }[dir], X = dir[1] === 'x', arms = X ? [[.05, .05, .9, .17], [.05, .78, .9, .17]] : [[.05, .05, .17, .9], [.78, .05, .17, .9]];
    const arm = a => P([a[0], a[1], 0, a[2], a[3], 15], p => { p.box(a[0], a[1], 2, a[2], a[3], 13, col); });
    return I(id, x, y, 1, 1, () => [arm(arms[0]), P([.2, .2, 0, .6, .6, 9], p => { p.box(.18, .18, 2, .64, .64, 7, dim(col, .12), lit(col, .14)); }), arm(arms[1]), P([back[0], back[1], 0, back[2], back[3], 26], p => { p.box(back[0], back[1], 2, back[2], back[3], 24, col); })], { label: 'Poltrona', verb: 'Sentar', seats: [seat(x, y, dir, 9)] });
  };
  const puff = (id, x, y, dir, col) => I(id, x, y, 1, 1, () => [P([.12, .12, 0, .76, .76, 8], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b - 2, 12, 7, dim(col)); p.oval(a, b - 5, 11, 6, col); p.oval(a - 2, b - 7, 6, 3, lit(col, .3)); })], { label: 'Pufe', verb: 'Sentar', seats: [seat(x, y, dir, 6)] });
  const fire = I('lareira', 13, 2, 4, 1, (on, fr) => [P([0, .02, 0, 4, .7, 72], p => {
    p.box(0, .02, 0, 4, .7, 34, '#b9ad9b', '#8a4a2e'); p.box(-.0, .02, 34, 4, .78, 3, '#8a4a2e', '#b0744c'); p.box(.8, .02, 37, 2.4, .4, 35, '#a79b8a', '#cfc3ac');
    p.decal([0, .72, 34], 'y', art(64, 34, r => { r(0, 0, 64, 34, '#a79b8a'); for (let y = 0; y < 34; y += 7) for (let x = (y % 2) * 6; x < 64; x += 12) { r(x, y, 11, 6, ['#b9ad9b', '#c3b8a5', '#aea18d'][(x + y) % 3]); } r(16, 8, 32, 26, '#1b1614'); r(15, 7, 34, 2, '#8d8373'); r(20, 29, 24, 3, '#5d3a28'); r(23, 26, 18, 3, '#7a4c33'); if (on) { Casa.kit.chama(r, 32, 30, 24, 19, fr / 8); r(18, 31, 28, 1, '#e8623a'); r(21, 30, 9, 2, '#5d3a28'); r(34, 30, 9, 2, '#4a2d20'); } }));
    p.decal([1.1, .42, 66], 'y', art(29, 22, r => { r(0, 0, 29, 22, C.gold); r(2, 2, 25, 18, '#9fd0e2'); r(2, 13, 25, 7, '#5f8d57'); r(8, 8, 12, 8, '#e9dfcd'); r(7, 6, 14, 3, '#c4562f'); r(13, 11, 3, 5, '#8a4a2e'); r(22, 4, 3, 3, '#ffe9a8'); })); [.25, 3.45].forEach(x => { p.box(x, .3, 37, .2, .2, 5, C.gold); p.box(x + .05, .35, 42, .1, .1, 7, '#fffaf0'); });
  })], { label: 'Lareira', verb: ['Acender', 'Apagar'], anim: 8, rapido: true, say: ['Quentinho… perfeito para ler.', 'Lareira apagada.'], use: [[14, 3, 'ny'], [15, 3, 'ny'], [13, 3, 'ny'], [16, 3, 'ny']] });
  const table = I('mesaLeitura', 7, 11, 6, 2, () => [P([.05, .1, 0, 5.9, 1.8, 26], p => {
    [[.15, .2], [5.65, .2], [.15, 1.6], [5.65, 1.6]].forEach(([a, b]) => p.box(a, b, 0, .2, .2, 12, '#6d3a24')); p.box(.05, .1, 12, 5.9, 1.8, 3, '#8a4a2e', '#b0744c'); p.flat(.3, .3, 5.4, 1.4, 15, '#a86a44');
    [1.5, 4.3].forEach(x => { p.box(x - .1, .85, 15, .4, .3, 1, C.gold); p.box(x + .05, .95, 16, .08, .08, 7, C.gold); p.box(x - .22, .82, 23, .64, .34, 4, '#2f8a63', '#58b487'); });
    [[.6, .4, '#c4562f'], [2.6, 1.2, '#36506e'], [5, .5, '#7b5a86']].forEach(([x, y, k]) => { p.box(x, y, 15, .5, .36, 2, k); }); p.quad([[3, .4, 15.5], [3.6, .4, 15.5], [3.6, .85, 15.5], [3, .85, 15.5]], '#fffaf0'); p.quad([[3.29, .4, 16], [3.32, .4, 16], [3.32, .85, 16], [3.29, .85, 16]], '#a89b87');
  })]);
  const globe = I('globo', 5, 13, 1, 1, (on, fr) => [P([.15, .15, 0, .7, .7, 34], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 8, 4, '#6d3a24'); p.px(a - 1, b - 14, 3, 14, '#8a4a2e'); p.oval(a, b - 14, 6, 2, C.gold); p.oval(a, b - 24, 10, 10, '#4a86a8'); p.oval(a - 2, b - 27, 6, 5, '#74bccf'); [[-6, -28, 6, 3], [-4, -25, 4, 5], [3, -26, 5, 4], [2, -20, 3, 3]].forEach(([x, y, w, h]) => p.px(a + x, b + y, w, h, '#6da159')); p.px(a - 11, b - 24, 1, 8, C.gold); p.px(a + 10, b - 24, 1, 8, C.gold); p.px(a - 1, b - 36, 2, 3, C.gold); })], { label: 'Globo', verb: 'Girar', globe: true, use: [[6, 13, 'nx'], [5, 14, 'ny']] });
  const desk = I('balcaoBib', 18, 14, 4, 1, () => [P([.05, .1, 0, 3.9, .8, 34], p => { p.box(.05, .1, 0, 3.9, .8, 16, '#2f6b5d'); p.box(0, .05, 16, 4, .9, 2, '#8a4a2e', '#c08a5a'); for (let i = 0; i < 4; i++) p.quad([[.2 + i * .95, .91, 3], [.95 + i * .95, .91, 3], [.95 + i * .95, .91, 13], [.2 + i * .95, .91, 13]], '#3f8573'); p.box(.3, .3, 18, .5, .4, 3, '#c4562f'); p.box(.34, .33, 21, .45, .36, 3, '#36506e'); p.box(.3, .3, 24, .48, .4, 2, '#e6a13c'); const [a, b] = p.pt(2.1, .5, 18); p.oval(a, b - 1, 5, 2, '#565b66'); p.oval(a, b - 4, 4, 3, C.gold); p.px(a - 1, b - 9, 2, 2, C.gold); p.box(3, .25, 18, .1, .5, 9, INK); p.quad([[3.11, .28, 19], [3.11, .72, 19], [3.11, .72, 26], [3.11, .28, 26]], '#8fe0d0'); })], { label: 'Balcão', verb: 'Tocar o sininho', bell: true, use: [[19, 15, 'ny'], [20, 15, 'ny']] });
  const lamp = (id, x, y) => I(id, x, y, 1, 1, () => [P([.25, .25, 0, .5, .5, 48], p => { p.cyl(.5, .5, 0, 6, 2, C.gold); p.cyl(.5, .5, 2, 1, 32, C.gold); p.cyl(.5, .5, 33, 9, 11, '#f7e3b0', '#fff6dc'); })]);
  const kidsShelf = I('estInf', 23, 12, 4, 1, () => [P([.05, .1, 0, 3.9, .6, 24], p => { p.box(.05, .1, 0, 3.9, .6, 20, '#e8b53a', '#f7d27a'); p.decal([.05, .7, 20], 'y', art(62, 20, r => { r(0, 0, 62, 20, '#c98f2a'); for (let i = 0; i < 4; i++) { r(2 + i * 15, 3, 13, 14, '#7a5b2a'); const n = seeded(i + 4); for (let b = 0; b < 4; b++) r(3 + i * 15 + b * 3, 5 + (n() * 3 | 0), 2, 12, ['#d9478a', '#3f9fb0', '#6da159', '#f7ecd0', '#c4562f'][n() * 5 | 0]); } })); const [a, b] = p.pt(1.2, .4, 20); p.oval(a, b - 3, 4, 4, '#c08a5a'); p.oval(a, b - 9, 4, 3, '#d3a06f'); p.px(a - 4, b - 13, 2, 2, '#c08a5a'); p.px(a + 2, b - 13, 2, 2, '#c08a5a'); p.px(a - 2, b - 10, 1, 1, INK); p.px(a + 1, b - 10, 1, 1, INK); p.box(2.6, .25, 20, .3, .3, 5, '#c4562f'); p.box(2.65, .28, 25, .22, .22, 4, '#3f9fb0'); })], { label: 'Estante: Infantil', verb: 'Escolher um livro', tema: 'Infantil', use: [23, 24, 25, 26].map(x => [x, 13, 'ny']) });
  function libFloor(x, y) {
    const k = grain(x, y), rug = (a, b, c, d, k1, k2, edge) => { if (x < a || y < b || x > c || y > d) return null; const e = Math.min(x - a, y - b, c - x, d - y); return e < .12 || (e > .32 && e < .46) ? edge : e > .46 && f(x + y, 1.2) < .12 || e > .46 && f(x - y, 1.2) < .12 ? edge : k < .5 ? k1 : k2; };
    const r = rug(11.6, 3.2, 18.4, 8.4, '#a34a3e', '#9a4438', '#e0b878') || rug(6.2, 9.4, 13.8, 14.6, '#36506e', '#334b68', '#c9a86a') || (x > 13.6 && x < 16.4 && y > 14.6 ? (Math.min(x - 13.6, 16.4 - x) < .14 ? '#e0b878' : k < .5 ? '#a34a3e' : '#9a4438') : null); if (r) return r;
    const d = Math.hypot((x - 25) / 1.1, y - 14.6); if (d < 1.95) return ['#f7ecd0', '#e8b53a', '#d98ab8', '#74bccf', '#8fc06f'][Math.floor(d / .4)];
    const s = Math.floor(y * 2), u = f(s * .37 + x, 3); return f(y * 2) < .09 || u < .05 ? '#7a4c33' : ['#a0694a', '#a87150', '#966043'][(s * 7 + Math.floor((s * .37 + x) / 3) * 5) % 3];
  }
  const libWall = side => (r, w, h) => {
    r(0, 0, w, h, '#2f5f55'); for (let x = 4; x < w; x += 12) for (let y = 14 + (x % 24 ? 6 : 0); y < h - 26; y += 12) { r(x, y, 1, 3, '#417a6c'); r(x - 1, y + 1, 3, 1, '#417a6c'); }
    r(0, 0, w, 3, '#e9dfcd'); r(0, 3, w, 1, '#a79b8a'); r(0, 4, w, 2, '#d6ab5c'); r(0, h - 22, w, 22, '#7a4128'); r(0, h - 23, w, 2, '#b0744c'); for (let x = 5; x < w; x += 16) { r(x, h - 17, 11, 11, '#8a4a2e'); r(x, h - 17, 11, 1, '#5d2f1c'); } r(0, h - 3, w, 3, '#4d2519');
    if (side === 'x') [[136, 40], [186, 34]].forEach(([x, W]) => { r(x - 2, 12, W + 4, 46, '#e9dfcd'); r(x, 14, W, 42, '#9fd0e2'); r(x, 40, W, 16, '#7bb066'); r(x + 6, 32, 12, 12, '#558f5a'); r(x + (W >> 1) - 1, 14, 2, 42, '#e9dfcd'); r(x, 33, W, 2, '#e9dfcd'); r(x - 5, 11, 7, 48, '#a34a3e'); r(x + W - 2, 11, 7, 48, '#a34a3e'); r(x - 6, 9, W + 12, 3, C.gold); });
  };
  const lib = [
    shelf('est1', 5, 2, 3, 'y', 'Aventura'), shelf('est2', 9, 2, 3, 'y', 'Mistério'), shelf('est3', 18, 2, 3, 'y', 'Romance'), shelf('est4', 22, 2, 4, 'y', 'Ficção científica'), shelf('est5', 4, 4, 3, 'x', 'Receitas'), shelf('est6', 4, 8, 2, 'x', 'Viagens'),
    fire, armchair('polt1', 12, 5, 'px', '#d6a24a'), armchair('polt2', 17, 5, 'nx', '#d6a24a'), armchair('polt3', 12, 7, 'px', '#6b8f7f'), armchair('polt4', 17, 7, 'nx', '#6b8f7f'),
    I('mesaLar', 14, 6, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 14], p => { p.box(.2, .25, 0, 1.6, .5, 7, '#6d3a24'); p.box(.1, .15, 7, 1.8, .7, 2, '#8a4a2e', '#b0744c'); p.box(.4, .35, 9, .45, .32, 2, '#36506e'); p.box(.42, .36, 11, .4, .3, 2, '#c4562f'); p.cyl(1.4, .5, 9, 3, 4, '#efe6d6', '#6b4a32'); })]),
    table, ...[7, 9, 11].flatMap(x => [CHAIR('cb' + x, x, 10, 'py', '#2f6b5d', '#6d3a24'), CHAIR('cc' + x, x + 1, 13, 'ny', '#2f6b5d', '#6d3a24')]),
    island('est7', 21, 6, 'Poesia'), island('est8', 21, 9, 'Arte e música'), kidsShelf, puff('puf1', 23, 14, 'px', '#d9478a'), puff('puf2', 26, 14, 'nx', '#3f9fb0'), puff('puf3', 25, 15, 'ny', '#e8b53a'),
    globe, desk, lamp('lumB1', 11, 4), lamp('lumB2', 18, 4), I('vasoB1', 4, 15, 1, 1, () => plant('#c4562f', true)), I('vasoB2', 27, 3, 1, 1, () => plant('#d6ab5c', true)), I('vasoB3', 12, 15, 1, 1, () => plant('#36506e'))
  ];
  lib.push(I('saidaBib', 14, 16, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => { p.flat(.1, .15, 1.8, .75, 1, '#6d3a24'); p.flat(.2, .24, 1.6, .57, 1, '#c08a5a'); })], { label: 'Saída para a rua', verb: 'Sair', portal: true, noSolid: true, noShadow: true, use: [[14, 16, 'py'], [15, 16, 'py']] }));
  Casa.juntar({ n: 3, nome: 'Biblioteca', rect: [4, 2, 28, 17], floor: libFloor, zones: { biblio: ['Biblioteca', '', [3 * UP + 15, 12]] }, zone: () => 'biblio', slab: ['#4d2519', '#7a5b46'],
    lamps: [[8.3, 11, 95], [11.3, 11, 95], [11, 4, 85], [18, 4, 85], [15, 12, 100], [20, 13, 90], [25, 13, 85], [23, 8, 95], [6, 5, 70], [24, 3, 70], [5, 14, 55], [8, 3, 70]],
    walls: wall(3, [{ id: 'bibFundo', ax: 'Y', c: 2, a: 4, b: 28, h: 76, tall: always, face: libWall('y') }, { id: 'bibLado', ax: 'X', c: 4, a: 2, b: 17, h: 76, tall: always, face: libWall('x') }, { id: 'bibRua', ax: 'Y', c: 17, a: 4, b: 28, doors: [14, 15], tall: never }, { id: 'bibDireita', ax: 'X', c: 28, a: 2, b: 17, tall: never }]),
    items: put(3, lib) });

  /* ---------- the way out of the house: gate at the end of the front garden ---------- */
  Casa.juntar({ n: 0, zones: {}, walls: [], items: [I('portaoRua', 39, 8, 1, 5, () => [
    P([.6, .1, 0, .3, .3, 26], p => { p.box(.6, .1, 0, .3, .3, 20, '#8f857b', '#2b2a2c'); p.box(.66, .16, 20, .18, .18, 6, '#ffe9a8'); }),
    P([.6, 4.6, 0, .3, .3, 26], p => { p.box(.6, 4.6, 0, .3, .3, 20, '#8f857b', '#2b2a2c'); p.box(.66, 4.66, 20, .18, .18, 6, '#ffe9a8'); }),
    P([.05, 1.1, 0, .5, 2.8, 1], p => { p.flat(.05, 1.1, .55, 2.8, 1, '#5b4636'); p.flat(.12, 1.2, .41, 2.6, 1, '#a9845f'); })
  ], { label: 'Saída para a rua', verb: 'Sair', portal: true, noSolid: true, noShadow: true, use: [[39, 10, 'px'], [39, 9, 'px'], [39, 11, 'px']] })] });
}
