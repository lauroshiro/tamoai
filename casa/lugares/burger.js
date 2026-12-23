{
// Shared pieces for the places to eat (burgerQueen and the ones that come after it): signs, food icons, tables, booths.
// Load after casa.js and before burgerqueen.js. Only canvases are touched, no DOM.
const Mobilia = (() => {
  const { I, P, seat, art, lit, dim, INK } = Casa.kit, UP = Casa.UP;
  const f = (v, m = 1) => ((v % m) + m) % m, grain = (x, y) => { const h = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return h - Math.floor(h); };
  // local tiles of island n -> shared grid
  const put = (n, l) => { const D = n * UP; return l.map(i => ({ ...i, x: i.x + D, seats: i.seats?.map(s => ({ ...s, x: s.x + D })), use: i.use?.map(([x, y, d]) => [x + D, y, d]), slide: i.slide?.map(([x, y]) => [x + D, y]) })); };
  const wall = (n, l) => { const D = n * UP; return l.map(w => w.ax === 'Y' ? { ...w, a: w.a + D, b: w.b + D, doors: w.doors?.map(t => t + D) } : { ...w, c: w.c + D }); };
  // walls that face +x are painted mirrored: wrap the art so that left is left on the screen (high y first)
  const flip = fn => (r, w, h) => fn((x, y, a, b, k) => r(w - x - a, y, a, b, k), w, h);

  /* 3x5 letters, one octal digit per row; the sixth row is for descenders */
  const ABC = {
    A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152', K: '55655', L: '44447', M: '57755', N: '65555', O: '25552', P: '65644', Q: '255631', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552', W: '55775', X: '55255', Y: '55222', Z: '71247',
    0: '75557', 1: '26227', 2: '71747', 3: '71717', 4: '55711', 5: '74717', 6: '74757', 7: '71122', 8: '75757', 9: '75717', '-': '00700', '!': '22202', ',': '000024', b: '44656', e: '025630', g: '035316', n: '065550', r: '056440', u: '055530'
  };
  const write = (r, t, x, y, s, col) => [...t].forEach((c, i) => [...(ABC[c] || '')].forEach((row, j) => { for (let b = 0; b < 3; b++) if (+row & (4 >> b)) r(x + (i * 4 + b) * s, y + j * s, s, s, col); }));

  /* food, 16x16 with its outline. r is the pen of art(); (x, y) the top left corner; s the size of a pixel */
  const FOOD = {
    hamburguer: r => { r(4, 2, 8, 1, '#f0b663'); r(3, 3, 10, 1, '#e8a54c'); r(2, 4, 12, 2, '#df9640'); [[5, 3], [8, 2], [10, 4], [4, 5], [7, 4]].forEach(([a, b]) => r(a, b, 1, 1, '#fff1c4')); r(1, 6, 14, 1, '#7bbf4f'); [2, 6, 10, 13].forEach(a => r(a, 7, 2, 1, '#5d9c3c')); r(4, 7, 2, 1, '#e2453a'); r(8, 7, 2, 1, '#e2453a'); r(2, 8, 12, 1, '#ffd04a'); r(4, 9, 3, 1, '#ffd04a'); r(2, 9, 2, 2, '#6b3a22'); r(7, 9, 7, 2, '#6b3a22'); r(4, 10, 3, 1, '#6b3a22'); r(2, 11, 12, 2, '#df9640'); r(3, 13, 10, 1, '#c47d30'); },
    batata: r => { [[4, 3], [6, 1], [8, 2], [10, 1], [11, 4]].forEach(([a, b], i) => r(a, b, 2, 8, i % 2 ? '#ffd873' : '#f2b93f')); r(3, 7, 10, 1, '#9a4678'); r(3, 8, 10, 6, '#7a2f5d'); r(4, 14, 8, 1, '#5d2247'); r(6, 9, 1, 2, '#f0b93a'); r(8, 9, 1, 2, '#f0b93a'); r(10, 9, 1, 2, '#f0b93a'); r(6, 11, 5, 1, '#f0b93a'); },
    milkshake: r => { r(10, 0, 1, 5, '#7a2f5d'); r(7, 1, 2, 2, '#e2453a'); r(5, 3, 6, 2, '#fffaf0'); r(4, 5, 8, 1, '#fff0f4'); r(4, 6, 8, 2, '#f7a8c2'); r(5, 8, 6, 4, '#ee8db0'); r(5, 6, 1, 6, '#ffd9e6'); r(6, 12, 4, 1, '#dfe9ec'); r(7, 13, 2, 1, '#c3cfd4'); r(5, 14, 6, 1, '#dfe9ec'); },
    refri: r => { r(9, 0, 1, 4, '#e2759f'); r(10, 0, 2, 1, '#e2759f'); r(4, 3, 8, 1, '#ffffff'); r(3, 4, 10, 1, '#dfe9ec'); r(4, 5, 8, 4, '#fff3dc'); r(4, 9, 8, 2, '#8fcdb8'); r(5, 11, 6, 3, '#fff3dc'); r(5, 14, 6, 1, '#d9ccb0'); r(4, 5, 1, 6, '#ffffff'); },
    nuggets: r => { [[2, 4], [6, 2], [10, 4]].forEach(([a, b]) => { r(a, b + 1, 4, 4, '#d98a34'); r(a + 1, b, 2, 1, '#f0b663'); r(a + 1, b + 1, 1, 2, '#f0b663'); }); r(2, 8, 12, 1, '#9a4678'); r(2, 9, 12, 5, '#7a2f5d'); r(3, 14, 10, 1, '#5d2247'); r(5, 10, 6, 2, '#f0b93a'); },
    sorvete: r => { r(6, 1, 4, 1, '#fff0f4'); r(5, 2, 6, 3, '#f7a8c2'); r(4, 5, 8, 3, '#fffaf0'); r(5, 8, 6, 1, '#efe2c4'); r(6, 2, 1, 2, '#ffd9e6'); r(5, 9, 6, 2, '#e0a25a'); r(6, 11, 4, 2, '#c98a44'); r(7, 13, 2, 2, '#b07234'); r(7, 9, 1, 2, '#b07234'); }
  };
  const food = (r, tipo, x, y, s = 1) => FOOD[tipo]((a, b, w, h, k) => r(x + a * s, y + b * s, w * s, h * s, k));
  const icons = {}, icone = tipo => icons[tipo] ||= art(16, 16, (r, g) => {
    food(r, tipo, 0, 0); const d = g.getImageData(0, 0, 16, 16).data, on = (x, y) => x >= 0 && y >= 0 && x < 16 && y < 16 && d[(y * 16 + x) * 4 + 3];
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) r(x, y, 1, 1, INK);
  });
  // food standing on a table top at (x, y, z); a tray underneath when `tray` is a colour
  const serve = (p, x, y, z, list, tray) => { if (tray) p.box(x - .36, y - .26, z, .72, .52, 1, tray); const [a, b] = p.pt(x, y, z); list.forEach((t, i) => { const k = (i - (list.length - 1) / 2) * 11; p.g.drawImage(icone(t), 1, 0, 15, 16, Math.round(a - 7 + k), Math.round(b - 13 + k * .1), 15, 16); }); };

  /* two padded benches with a table between them; w tiles along x. Seats face each other */
  function booth(id, x, y, w, col, on = [], top = '#f7ecd0') {
    const sofa = (k, yy, dir) => I(id + k, x, yy, w, 1, () => {
      const back = dir === 'py' ? .08 : .74, sit = dir === 'py' ? .22 : .06;
      const S = P([.05, sit, 0, w - .1, .7, 9], p => { p.box(.08, sit + .04, 0, w - .16, .6, 4, '#4a2a3d'); p.box(.05, sit, 4, w - .1, .7, 5, col, lit(col, .22)); for (let i = 1; i < w; i++) p.quad([[i - .02, sit, 9], [i + .02, sit, 9], [i + .02, sit + .7, 9], [i - .02, sit + .7, 9]], dim(col)); });
      const B = P([.05, back, 9, w - .1, .18, 15], p => { p.box(.05, back, 0, w - .1, .18, 24, col, '#f0b93a'); for (let i = .25; i < w - .1; i += .25) p.quad([[i, back + .19, 7], [i + .03, back + .19, 7], [i + .03, back + .19, 22], [i, back + .19, 22]], dim(col, .14)); });
      return [S, B];
    }, { label: 'Sofá', verb: 'Sentar', seats: Array.from({ length: w }, (_, i) => seat(x + i, yy, dir, 9, .5, dir === 'py' ? .6 : .4)) });
    return [sofa('A', y, 'py'), I(id + 'M', x, y + 1, w, 1, () => [P([.05, .1, 0, w - .1, .8, 17], p => { p.box(w / 2 - .12, .38, 0, .24, .24, 14, '#8d929a'); p.box(.05, .1, 14, w - .1, .8, 2, '#c9ccd2', top); on.forEach((l, i) => l && serve(p, i + .5, .5, 16, l, '#7a2f5d')); })]), sofa('B', y + 2, 'ny')];
  }
  const roundTable = (id, x, y, on, top = '#f7ecd0') => I(id, x, y, 1, 1, () => [P([.06, .06, 0, .88, .88, 17], p => { p.cyl(.5, .5, 0, 6, 1, '#8d929a'); p.cyl(.5, .5, 1, 2, 13, '#8d929a'); p.cyl(.5, .5, 14, 14, 2, '#c9ccd2', top); if (on) serve(p, .5, .5, 16, on); })]);
  // backless stool
  const stool = (id, x, y, dir, col) => I(id, x, y, 1, 1, () => [P([.22, .22, 0, .56, .56, 8], p => { p.cyl(.5, .5, 0, 3, 5, '#fff3dc'); p.cyl(.5, .5, 5, 8, 3, col); })], { label: 'Banquinho', verb: 'Sentar', soft: true, seats: [seat(x, y, dir, 8)] });
  // spring rider: rocks along y while somebody sits on it. draw(p, s) paints the body shifted by s tiles
  const ROCK = [0, .05, .08, .05, 0, -.05, -.08, -.05];
  const spring = (id, x, y, label, body, head) => I(id, x, y, 1, 1, (on, fr) => { const s = on === '1' ? ROCK[fr % 8] * 2 : 0; return [P([.12, .1, 0, .76, .72, 11], p => { p.flat(.25, .25, .5, .5, 0, '#5b4b66'); const [a, b] = p.pt(.5, .5, 0), k = p.pt(.5, .5 + s, 0)[0] - a; for (let i = 0; i < 4; i++) p.px(a - 4 + k * i / 4, b - 2 - i * 2, 8, 1, i % 2 ? '#8d929a' : '#565b66'); body(p, s); }), P([.2, .84, 0, .6, .1, 24], p => head(p, s))]; }, { label, verb: 'Balançar', swing: ROCK, anim: 8, seats: [seat(x, y, 'py', 13, .5, .45)] });
  return { put, wall, flip, f, grain, write, food, icone, serve, booth, roundTable, stool, spring, always: () => true, never: () => false };
})();
/* burgerQueen: interior da lanchonete da rua (ilha 5). Marca, comidas, mascote e pessoas inventadas para o tamoAI.
   Usa só a API de lugares/LEIA.md: loja, brinca, acoes, slide, swing, boneco (pula-pula). */
(() => {
  const { I, P, seat, CHAIR, plant, art, lit, dim, seeded, INK } = Casa.kit, { put, wall, flip, f, grain, write, food, serve, booth, roundTable, stool, spring, always, never } = Mobilia;
  const N = 5, UP = Casa.UP, PL = '#7a2f5d', PK = '#e2759f', GO = '#f0b93a', CR = '#fff3dc', MN = '#8fcdb8', ST = '#b9c0c6', ST2 = '#8d959d';
  const X0 = 4, Y0 = 2, X1 = 32, Y1 = 18, KIDS = 20, FUN = [PK, GO, MN, '#6fa8d8', '#a884d0'];

  const CARDAPIO = [
    { nome: 'Coroa Burger', preco: 8, tipo: 'hamburguer', frase: 'Digno da realeza!' },
    { nome: 'Dupla da Rainha', preco: 12, tipo: 'hamburguer', frase: 'Dois andares de respeito.' },
    { nome: 'Verdinho Nobre', preco: 9, tipo: 'hamburguer', frase: 'Grão-de-bico, abacate e zero arrependimento.' },
    { nome: 'Batata Torre', preco: 5, tipo: 'batata', frase: 'Crocante até a última.' },
    { nome: 'Nuggets do Bobo da Corte', preco: 6, tipo: 'nuggets', frase: 'Seis. Contei duas vezes.' },
    { nome: 'Milkshake Rosa Real', preco: 7, tipo: 'milkshake', frase: 'Congelou o cérebro, mas valeu!' },
    { nome: 'Refri da Corte', preco: 4, tipo: 'refri', frase: 'Geladinho!' },
    { nome: 'Casquinha Imperial', preco: 3, tipo: 'sorvete', frase: 'Rápido, antes que derreta!' }
  ];

  /* ---------- art shared by walls and pieces ---------- */
  const crown = (r, x, y, s = 1, k = GO) => { [[0, 2], [5, 0], [10, 2]].forEach(([a, b]) => { r(x + a * s, y + b * s, 3 * s, 2 * s, k); r(x + a * s, y + b * s, s, s, '#ffe9a8'); }); r(x, y + 4 * s, 13 * s, 4 * s, k); [[4, 3], [8, 3], [5, 2], [7, 2]].forEach(([a, b]) => r(x + a * s, y + b * s, s, 2 * s, k)); r(x, y + 7 * s, 13 * s, s, dim(k)); r(x + 3 * s, y + 5 * s, s, s, PL); r(x + 6 * s, y + 5 * s, s, s, PK); r(x + 9 * s, y + 5 * s, s, s, PL); };
  const logo = (r, x, y, s, a = CR, b = GO) => { write(r, 'burger', x, y, s, a); write(r, 'Queen', x + 24 * s, y, s, b); };
  const tiles = (r, x, y, w, h, k = '#f4f1ea', j = '#d8d6d0') => { r(x, y, w, h, k); for (let b = 0; b < h; b += 6) { r(x, y + b, w, 1, j); for (let a = (b / 6 % 2) * 6; a < w; a += 12) r(x + a, y + b, 1, Math.min(6, h - b), j); } };
  const board = (r, x, y, w, h, title, list) => { r(x - 2, y - 2, w + 4, h + 4, INK); r(x, y, w, h, '#4b1c39'); r(x, y, w, 7, PL); write(r, title, x + 3, y + 1, 1, GO); list.forEach(([t, v], i) => { const a = x + 3 + i * ((w - 4) / list.length | 0); r(a - 1, y + 9, 18, 17, '#5f2749'); food(r, t, a, y + 9); write(r, String(v), a + (v > 9 ? 4 : 6), y + h - 6, 1, '#fff3c9'); }); };
  const back = (r, w, h) => { // along x, from the kitchen to the end of the kids area
    const K = (18 - X0) * 16, Z = (KIDS - X0) * 16;
    tiles(r, 0, 0, K, h); r(0, 0, K, 6, PL); r(0, 6, K, 1, GO); for (let x = 0; x < K; x += 12) r(x, 48, 11, 5, x % 24 ? MN : '#f4f1ea');
    board(r, 14, 10, 60, 34, 'LANCHES', [['hamburguer', 8], ['batata', 5], ['nuggets', 6]]); board(r, 150, 10, 60, 34, 'GELADOS', [['milkshake', 7], ['refri', 4], ['sorvete', 3]]);
    // corner of the drinks: striped, between kitchen and kids
    for (let x = K; x < Z; x += 4) r(x, 0, 4, h, x % 8 ? '#f6c9d6' : '#fbe3e8'); r(K, 0, Z - K, 6, PL); r(K, 6, Z - K, 1, GO); r(K + 5, 12, 22, 22, MN); food(r, 'refri', K + 8, 15); 
    // mural
    const W = w - Z, m = (x, y, a, b, k) => r(Z + x, y, a, b, k); m(0, 0, W, h, '#a9dbe8'); m(0, 0, W, 14, '#93cfe2'); m(150, 8, 20, 20, '#ffd65c'); m(147, 11, 26, 14, '#ffd65c'); m(152, 11, 6, 6, '#fff0b0');
    [['#e2758f', 0], ['#f0a04a', 4], ['#f6d763', 8], ['#8fcd8a', 12], ['#7ab0e0', 16], ['#a884d0', 20]].forEach(([k, o]) => { for (let a = 0; a < 190; a += 2) { const y = 66 - Math.sqrt(Math.max(0, 1 - ((a - 95) / (96 - o)) ** 2)) * (60 - o); if (Math.abs(a - 95) < 96 - o) m(a, Math.round(y), 2, 5, k); } });
    [[8, 14], [70, 34], [128, 20]].forEach(([x, y]) => { m(x, y, 26, 6, '#ffffff'); m(x + 5, y - 4, 12, 5, '#ffffff'); m(x, y + 5, 26, 1, '#d7eef4'); });
    for (let a = 0; a < W; a++) { const y = Math.round(58 + Math.sin(a / 19) * 5); m(a, y, 1, h - y, '#8bc46a'); const z = Math.round(68 + Math.sin(a / 13 + 2) * 4); m(a, z, 1, h - z, '#6fae55'); }
    [[6, 62], [60, 66], [112, 60], [140, 70], [180, 66]].forEach(([x, y], i) => { m(x, y, 1, 6, '#3f7a4f'); m(x - 1, y - 2, 3, 3, FUN[i]); m(x, y - 1, 1, 1, '#fff6dc'); }); m(0, 0, W, 3, CR); m(0, 3, W, 1, PK);
  };
  const side = flip((r, w, h) => { // along y; left of the drawing = the street side
    const K = w - 64; for (let x = 0; x < K; x += 8) r(x, 0, 8, h, x % 16 ? '#f7d3da' : '#fbe6e8'); r(0, h - 26, K, 26, PL); r(0, h - 27, K, 2, GO); for (let x = 4; x < K; x += 16) { r(x, h - 21, 9, 15, '#8d3f6e'); r(x, h - 21, 9, 1, '#5d2247'); r(x, h - 21, 1, 15, '#5d2247'); } r(0, h - 3, K, 3, '#4a1a37'); r(0, 0, w, 6, PL); r(0, 6, w, 1, GO);
    // sign: dark plate, light bulbs around, crown over the Q
    const x = 54, y = 14; r(x, y, 104, 33, INK); r(x + 2, y + 2, 100, 29, '#4b1c39'); for (let a = 0; a < 100; a += 6) { r(x + 3 + a, y + 3, 2, 2, a % 12 ? '#ffe9a8' : PK); r(x + 3 + a, y + 28, 2, 2, a % 12 ? PK : '#ffe9a8'); } logo(r, x + 8, y + 15, 2); crown(r, x + 53, y + 5);
    // poster of the house burger
    r(6, 11, 42, 44, INK); r(8, 13, 38, 40, MN); for (let i = 0; i < 38; i += 6) r(8 + i, 13, 3, 40, '#a3dac8'); food(r, 'hamburguer', 11, 18, 2); r(8, 47, 38, 6, PL); write(r, 'NHAC!', 18, 48, 1, CR);
    tiles(r, K, 7, 64, h - 7); for (let a = K; a < w; a += 12) r(a, 48, 11, 5, a % 24 ? MN : '#f4f1ea');
  });
  function floor(x, y) {
    const k = grain(Math.floor(x * 8), Math.floor(y * 8));
    if (x < 18 && y < 6) return f(x, .5) < .05 || f(y, .5) < .05 ? '#9aa3a8' : k < .12 ? '#c3cacd' : '#cdd3d5';
    if (x >= KIDS) { const a = Math.floor(x / 2), b = Math.floor(y / 2), u = f(x, 2), v = f(y, 2), e = Math.min(u, v, 2 - u, 2 - v); if (e < .05) return '#8a7ba0'; const c = ['#f3b7c8', '#f8dc93', '#b5dfcf', '#b2cfe9'][(a + b * 3) % 4]; return e < .13 ? lit(c, .45) : k < .1 ? dim(c, .06) : c; }
    if (y > 15.1 && x > 12.8 && x < 15.2) { const e = Math.min(x - 12.8, 15.2 - x, y - 15.1); return e < .12 ? GO : f(x * 4) < .5 ? PL : '#6d2852'; }
    if (f(x) < .035 || f(y) < .035) return '#d3a9b0'; const c = (Math.floor(x) + Math.floor(y)) % 2 ? '#fff1dd' : '#eeb9c4'; return k < .07 ? dim(c, .05) : c;
  }

  /* ---------- kitchen ---------- */
  const steel = (p, x, y, w, d, h) => { p.box(x, y, 0, w, d, h, ST, '#dfe4e7'); p.quad([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, 2], [x, y + d, 2]], '#565b66'); };
  const kitchen = [
    I('bqGeladeira', 4, 2, 2, 1, () => [P([.05, 0, 0, 1.9, .8, 40], p => { p.box(.05, 0, 0, 1.9, .8, 40, ST, '#dfe4e7'); p.decal([.05, .81, 40], 'y', art(30, 40, r => { r(1, 2, 13, 35, '#cbd1d5'); r(16, 2, 13, 35, '#cbd1d5'); r(14, 2, 2, 36, '#6d757d'); r(11, 18, 1, 13, '#565b66'); r(18, 18, 1, 13, '#565b66'); r(3, 6, 6, 5, GO); r(4, 7, 4, 1, PL); r(20, 8, 5, 6, '#fffaf0'); r(21, 10, 3, 1, PK); r(0, 37, 30, 3, '#565b66'); })); })]),
    I('bqFritadeira', 6, 2, 2, 1, (on, fr) => [P([0, 0, 0, 2, .85, 38], p => {
      steel(p, 0, 0, 2, .85, 17); p.box(0, 0, 17, 2, .12, 13, ST); [.14, 1.08].forEach((x, i) => { p.flat(x, .2, .78, .54, 17, '#565b66'); p.flat(x + .06, .25, .66, .44, 17, '#d99a2b'); const n = seeded(i * 9 + fr + 3); for (let j = 0; j < 9; j++) { const [a, b] = p.pt(x + .1 + n() * .56, .28 + n() * .36, 17); p.px(a, b, 2, 1, '#ffe08a'); }
        const up = i ? 5 : 0, [a, b] = p.pt(x + .36, .44, 18 + up); p.px(a - 8, b - 4, 16, 5, '#6d757d'); for (let j = -7; j < 8; j += 2) p.px(a + j, b - 4, 1, 5, '#a9b1b8'); for (let j = 0; j < 6; j++) p.px(a - 7 + j * 2.4, b - 8 - (j % 3), 2, 5, j % 2 ? '#ffd873' : '#f2b93f'); p.px(a + 7, b - 3, 5, 1, INK); });
      p.decal([.2, .86, 14], 'y', art(26, 5, r => { r(0, 0, 26, 5, '#8d959d'); [3, 10, 17, 22].forEach((x, i) => r(x, 1, 2, 2, i % 2 ? '#e2453a' : '#67c25a')); }));
    })], { always: true, anim: 4 }),
    I('bqChapa', 8, 2, 4, 1, (on, fr) => [P([0, 0, 0, 4, .9, 30], p => {
      steel(p, 0, 0, 4, .9, 17); p.box(.1, .06, 17, 3.1, .1, 5, ST2); p.flat(.1, .16, 3.1, .66, 17, '#2f3238'); p.flat(.16, .2, 2.98, .56, 17, '#3f434b');
      for (let i = 0; i < 6; i++) { const [a, b] = p.pt(.42 + i * .48, .34 + (i % 2) * .22, 17); p.oval(a, b, 5, 2, '#4a2716'); p.oval(a, b - 1, 5, 2, i % 3 === 2 ? '#ffd04a' : '#7d4427'); if ((i + fr) % 3 === 0) p.px(a - 2, b - 3, 1, 1, '#ffe9a8'); }
      p.box(3.3, .12, 17, .6, .64, 3, '#e9dcc0'); for (let i = 0; i < 4; i++) { const [a, b] = p.pt(3.45 + (i % 2) * .3, .3 + (i >> 1) * .3, 20); p.oval(a, b - 1, 4, 3, '#df9640'); p.px(a - 1, b - 3, 1, 1, '#fff1c4'); }
      p.quad([[.1, .91, 9], [3.9, .91, 9], [3.9, .91, 10], [.1, .91, 10]], ST2); for (let i = 0; i < 5; i++) p.quad([[.4 + i * .7, .91, 12], [.52 + i * .7, .91, 12], [.52 + i * .7, .91, 14], [.4 + i * .7, .91, 14]], i % 2 ? INK : '#e2453a');
      for (let i = 0; i < 6; i++) { const e = f(fr / 4 + i * .27), [a, b] = p.pt(.42 + i * .48, .4, 19 + e * 9); p.g.globalAlpha = .75 * (1 - e); p.oval(a + Math.sin(e * 6 + i) * 2, b, 2 + e * 2, 2 + Math.round(e * 2), '#ffffff'); p.g.globalAlpha = 1; }
    }), P([1.4, 0, 44, 2.5, .75, 40], p => { // hood over the grill
      p.quad([[1.4, .75, 48], [3.9, .75, 48], [3.2, .3, 60], [2.1, .3, 60]], ST); p.quad([[3.9, 0, 48], [3.9, .75, 48], [3.2, .3, 60], [3.2, 0, 60]], ST2); p.box(2.1, 0, 60, 1.1, .3, 24, ST); p.box(1.4, 0, 44, 2.5, .75, 4, '#dfe4e7');
    })], { always: true, anim: 4 }),
    I('bqMontagem', 12, 2, 2, 1, () => [P([0, 0, 0, 2, .85, 22], p => { steel(p, 0, 0, 2, .85, 17); [['#7bbf4f', '#5d9c3c'], ['#e2453a', '#b8332c'], ['#ffd04a', '#e0a92c'], ['#fff3dc', '#b58ac0'], ['#6d9a3c', '#8fbf5a']].forEach(([a, b], i) => { const x = .08 + i * .38; p.flat(x, .1, .34, .62, 17, '#6d757d'); p.flat(x + .04, .14, .26, .54, 17, a); const n = seeded(i + 4); for (let j = 0; j < 7; j++) { const [u, v] = p.pt(x + .08 + n() * .16, .2 + n() * .4, 17); p.px(u, v - 1, 2, 2, b); } }); })]),
    I('bqGelados', 14, 2, 3, 1, (on, fr) => [P([0, 0, 0, 3, .85, 46], p => {
      steel(p, 0, 0, 3, .85, 17); [[.08, PK, 'milkshake'], [1.08, PL, 'refri'], [2.08, MN, 'sorvete']].forEach(([x, k, t], i) => { p.box(x, .04, 17, .84, .5, 25, k); p.decal([x + .02, .55, 41], 'y', art(12, 24, r => { r(1, 1, 10, 10, CR); r(3, 3, 6, 6, i ? GO : '#ffffff'); r(2, 13, 2, 4, INK); r(8, 13, 2, 4, INK); r(3, 21, 7, 2, INK); if ((fr + i) % 4 < 2) r(8, 17, 1, 4, i === 1 ? '#a8562c' : '#fff0f4'); })); const [a, b] = p.pt(x + .55, .72, 17); p.g.drawImage(Mobilia.icone(t), Math.round(a - 8), Math.round(b - 14)); });
    })], { always: true, anim: 4 }),
    // the counter: tills, a tray that is ready, straws and the bell
    I('bqBalcao', 6, 5, 12, 1, () => [P([0, .05, 0, 12, .9, 34], p => {
      p.box(.05, .12, 0, 11.9, .74, 17, PL); p.decal([.05, .87, 17], 'y', art(190, 17, r => { r(0, 0, 190, 17, PL); for (let x = 0; x < 190; x += 10) { r(x, 2, 5, 11, '#8d3f6e'); r(x, 2, 5, 1, '#a65a86'); } r(0, 13, 190, 1, GO); r(0, 14, 190, 3, '#4a1a37'); r(66, 0, 58, 13, '#4b1c39'); r(67, 1, 56, 11, PL); logo(r, 73, 4, 1); }));
      p.box(0, .05, 17, 12, .9, 3, CR, '#fffaf0'); p.quad([[0, .96, 17], [12, .96, 17], [12, .96, 18], [0, .96, 18]], PK);
      [2, 6, 9.6].forEach(x => { p.box(x, .3, 20, .7, .34, 3, '#565b66'); p.box(x + .05, .34, 23, .6, .14, 9, INK, '#565b66'); p.decal([x + .1, .49, 31], 'y', art(8, 6, r => { r(0, 0, 8, 6, '#8fe0d0'); r(1, 1, 4, 1, '#ffffff'); r(1, 3, 6, 1, '#3f7d72'); })); });
      serve(p, 4.4, .5, 20, ['hamburguer', 'batata'], PK); serve(p, 8.2, .5, 20, ['milkshake'], PK); p.cyl(11.2, .5, 20, 4, 7, MN); const [a, b] = p.pt(11.2, .5, 27); [-3, -1, 1, 3].forEach((x, i) => p.px(a + x, b - 6 - i % 2, 1, 7, i % 2 ? PK : PL)); p.cyl(1, .5, 20, 4, 2, GO); p.cyl(1, .5, 22, 2, 2, '#ffe9a8');
    })], { label: 'Balcão', verb: 'Pedir', loja: CARDAPIO, use: [[8, 6, 'ny'], [12, 6, 'ny'], [15, 6, 'ny'], [10, 6, 'ny'], [7, 6, 'ny'], [14, 6, 'ny']] }),
    I('bqVaso1', 4, 5, 1, 1, () => plant(MN))
  ];

  /* ---------- hall ---------- */
  const kiosk = (id, y) => I(id, 4, y, 1, 1, (on, fr) => [P([.05, .12, 0, .4, .76, 46], p => {
    p.box(.1, .3, 0, .3, .4, 10, '#4a1a37'); p.box(.05, .12, 10, .3, .76, 34, PL, GO); p.decal([.36, .16, 42], 'x', art(11, 30, r => { r(0, 0, 11, 22, INK); r(1, 1, 9, 20, CR); r(1, 1, 9, 3, PK); [['#df9640', 2, 6], ['#f2b93f', 6, 6], ['#ee8db0', 2, 11], [MN, 6, 11]].forEach(([k, x, y], i) => r(x, y, 3, 3, i === fr ? lit(k, .6) : k)); r(3, 16, 5, 3, '#67c25a'); r(2, 24, 7, 2, INK); r(3, 27, 5, 1, '#fffaf0'); }));
  })], { label: 'Totem de pedidos', verb: 'Pedir', always: true, anim: 4, loja: CARDAPIO, use: [[5, y, 'nx']] });
  // the queen: a burger with crown, lashes and cape
  const mascot = I('bqMascote', 12, 15, 1, 1, () => [P([.1, .1, 0, .8, .8, 54], p => {
    p.cyl(.5, .5, 0, 12, 4, PL, GO); const [a, b] = p.pt(.5, .5, 4), o = (x, y, u, v, k) => p.oval(a + x, b + y, u, v, k), q = (x, y, w, h, k) => p.px(a + x, b + y, w, h, k);
    p.fill([[a - 9, b - 22], [a + 9, b - 22], [a + 13, b - 2], [a - 13, b - 2]], '#c0392f'); p.fill([[a - 13, b - 4], [a + 13, b - 4], [a + 13, b - 1], [a - 13, b - 1]], '#fffaf0'); for (let i = -11; i < 12; i += 5) q(i, -3, 1, 1, INK);
    q(-5, -5, 4, 5, '#df9640'); q(2, -5, 4, 5, '#df9640'); q(-6, -1, 5, 2, PL); q(2, -1, 5, 2, PL);
    o(0, -10, 12, 5, '#c47d30'); o(0, -12, 12, 5, '#df9640'); o(0, -15, 13, 4, '#6b3a22'); q(-12, -19, 24, 3, '#ffd04a'); [-9, -1, 6].forEach(x => q(x, -16, 4, 2, '#ffd04a')); o(0, -20, 14, 3, '#7bbf4f'); o(0, -26, 13, 8, '#df9640'); o(-2, -29, 9, 4, '#eeb060'); [[-8, -30], [-3, -33], [4, -32], [8, -28]].forEach(([x, y]) => q(x, y, 2, 1, '#fff1c4'));
    [-6, 3].forEach(x => { q(x, -27, 3, 4, INK); q(x, -27, 1, 1, '#ffffff'); q(x - 1, -29, 1, 2, INK); q(x + 1, -29, 1, 1, INK); q(x + 3, -29, 1, 2, INK); }); q(-9, -23, 3, 2, PK); q(6, -23, 3, 2, PK); q(-2, -22, 5, 1, INK); q(-1, -21, 3, 1, '#e2453a');
    crown((x, y, w, h, k) => q(x - 7, y - 43, w, h, k), 0, 0); q(13, -30, 2, 18, GO); q(11, -34, 6, 5, PK); q(12, -33, 2, 2, '#ffd9e6'); q(11, -18, 4, 3, '#df9640');
  })], { label: 'Rainha Bê', verb: 'Tirar foto', use: [[12, 14, 'py'], [11, 15, 'px'], [12, 16, 'ny'], [13, 15, 'nx']], brinca: ['Clique! A Rainha Bê saiu piscando.', 'Majestade, uma mordidinha? Brincadeira!', 'Foto real. Literalmente.', 'A Rainha Bê aprovou o seu look.'] });
  // paper crown: goes on the head of whoever takes it, and what was there before comes back with it
  const wearCrown = J => J.eu.look.head === 'coroa' ? [['Devolver a coroa', () => { J.veste(J.lembra('bqCabeca', { head: 'nada' })); J.diz('A coroa voltou para a pilha. O reinado foi bom!'); }]]
    : [['Dourada', '#f2cf56'], ['Rosa', '#e58bab'], ['Verde', '#4f9e5e']].map(([n, k]) => ['Coroa ' + n.toLowerCase(), () => { const { head, headColor } = J.eu.look; J.guarda('bqCabeca', { head, headColor }); J.veste({ head: 'coroa', headColor: k }); J.anuncia(J.sorteia(['Podem me chamar de majestade!', 'Quem manda aqui sou eu!', 'Curvem-se diante do lanche!'])); }]);
  const crowns = I('bqCoroas', 19, 6, 1, 1, () => [P([.1, .1, 0, .8, .8, 40], p => { p.cyl(.5, .5, 0, 9, 2, PL); p.cyl(.5, .5, 2, 2, 28, GO); [[7, 10], [17, 9], [27, 7]].forEach(([z, w]) => { p.cyl(.5, .5, z, w, 1, CR); const [a, b] = p.pt(.5, .5, z + 1); (w > 8 ? [-6, 6] : [0]).forEach((x, i) => { const k = [GO, PK, MN][(z + i) % 3], q = a + x - 4; p.px(q, b - 4, 8, 4, k); [0, 3, 6].forEach(c => p.px(q + c, b - 6, 2, 2, k)); p.px(q, b - 1, 8, 1, dim(k)); p.px(q + 3, b - 3, 2, 1, CR); }); }); })], { label: 'Coroas de papel', verb: 'Pegar uma coroa', acoes: wearCrown, use: [[19, 7, 'ny'], [18, 6, 'px']] });
  const refill = I('bqRefil', 18, 2, 2, 1, (on, fr) => [P([.05, 0, 0, 1.9, .85, 46], p => { p.box(.05, 0, 0, 1.9, .85, 16, PL); p.box(0, 0, 16, 2, .9, 2, CR); p.box(.15, .02, 18, 1.7, .4, 26, '#4b1c39', GO); p.decal([.17, .43, 42], 'y', art(27, 24, r => { ['#a8562c', '#f2a03c', '#67c25a', PK].forEach((k, i) => { r(1 + i * 7, 1, 5, 7, k); r(2 + i * 7, 2, 2, 2, lit(k, .5)); r(2 + i * 7, 10, 3, 3, ST); if (i === fr) r(3 + i * 7, 13, 1, 9, k); }); r(0, 22, 27, 2, '#565b66'); })); const [a, b] = p.pt(1.7, .65, 18); for (let i = 0; i < 4; i++) p.px(a - 3, b - 3 - i * 2, 6, 2, i % 2 ? CR : MN); })], { label: 'Máquina de refri', verb: 'Encher o copo', always: true, anim: 4, use: [[18, 3, 'ny'], [19, 3, 'ny']], loja: [{ nome: 'Refil de guaraná', preco: 0, tipo: 'refri', frase: 'Refil é direito do povo!' }, { nome: 'Refil de laranja', preco: 0, tipo: 'refri', frase: 'Encheu até transbordar.' }, { nome: 'Mistura de tudo', preco: 0, tipo: 'refri', frase: 'Ficou… marrom. Mas é bom!' }] });
  const bin = I('bqLixeira', 19, 12, 1, 1, () => [P([.1, .1, 0, .8, .8, 34], p => { p.box(.12, .12, 0, .76, .76, 28, PL, CR); p.decal([.14, .89, 26], 'y', art(12, 20, r => { r(1, 1, 10, 7, INK); r(2, 2, 8, 3, '#4b1c39'); write(r, 'VLW', 0, 11, 1, GO); })); p.box(.2, .25, 28, .55, .45, 2, PK); p.box(.22, .27, 30, .5, .4, 2, PK); })], { label: 'Lixeira', verb: 'Devolver a bandeja', use: [[18, 12, 'px'], [19, 13, 'ny']], brinca: ['Bandeja devolvida. Que exemplo!', 'Lixo no lixo. A Rainha agradece.', 'Cesta! Três pontos.'] });
  const TOYS = ['um dinossauro roxo', 'uma mini Rainha Bê', 'um pião que acende', 'um patinho de óculos', 'um anel de diamante de plástico', 'uma capivara de pelúcia', 'um carrinho cinza igualzinho a um jipe', 'um apito. Desculpa, vizinhos', 'um adesivo da Lani Catarina', 'uma mola maluca'];
  const capsules = I('bqBrindes', 19, 10, 1, 1, () => [P([.12, .12, 0, .76, .76, 44], p => { p.cyl(.5, .5, 0, 8, 3, '#4a1a37'); p.box(.2, .2, 3, .6, .6, 14, '#e2453a'); p.decal([.24, .81, 15], 'y', art(9, 10, r => { r(1, 1, 7, 3, GO); r(3, 2, 3, 1, INK); r(2, 6, 5, 4, INK); })); const [a, b] = p.pt(.5, .5, 27); p.oval(a, b, 11, 11, '#dff1f5'); const n = seeded(17); for (let i = 0; i < 26; i++) { const x = (n() - .5) * 16, y = n() * 9 - 1; if (Math.hypot(x, y) < 9) { p.px(a + x - 1, b + y - 1, 4, 4, FUN[i % 5]); p.px(a + x - 1, b + y - 1, 4, 2, CR); } } p.px(a - 7, b - 6, 2, 5, '#ffffff'); p.px(a - 5, b - 8, 2, 2, '#ffffff'); p.oval(a, b - 11, 6, 3, '#e2453a'); })], { label: 'Máquina de brindes', verb: 'Girar', use: [[18, 10, 'px'], [19, 9, 'py'], [19, 11, 'ny']], acoes: J => [['Girar, 1 moeda', () => { if (!J.paga(1)) return; const i = Math.floor(Math.random() * TOYS.length), l = J.lembra('bqBrindes', []), novo = !l.includes(i); if (novo) J.guarda('bqBrindes', [...l, i]); [520, 660, 880].forEach((f, k) => J.bip(f, .1, 'square', .04, k * .09)); const n = l.length + novo; J.diz('Saiu ' + TOYS[i] + '! ' + (novo ? n === TOYS.length ? 'Coleção completa!' : 'Coleção: ' + n + ' de ' + TOYS.length + '.' : 'Esse você já tinha.'), 6000); }], ['Ver a coleção', () => { const l = J.lembra('bqBrindes', []); J.diz(l.length ? 'Você tem ' + l.map(i => TOYS[i]).join(', ').replace(/\. /g, ' ') + '.' : 'Sua coleção ainda está vazia.', 9000); }]] });
  const hall = [
    kiosk('bqTotem1', 6), kiosk('bqTotem2', 7), crowns, refill, bin, capsules, mascot,
    ...booth('bqA', 5, 10, 2, PK, [['hamburguer', 'batata'], null]), ...booth('bqB', 9, 10, 2, PL, [null, ['milkshake']]), ...booth('bqC', 5, 14, 2, PL), ...booth('bqD', 9, 14, 2, PK, [['nuggets'], ['refri']]),
    ...[[9, ['refri']], [12, ['sorvete']], [15, null]].flatMap(([y, on], i) => [roundTable('bqR' + i, 16, y, on), CHAIR('bqRa' + i, 15, y, 'px', i % 2 ? PL : PK, '#c9ccd2'), CHAIR('bqRb' + i, 17, y, 'nx', i % 2 ? PL : PK, '#c9ccd2')]),
    I('bqVaso2', 19, 17, 1, 1, () => plant(PK, true)), I('bqVaso3', 4, 17, 1, 1, () => plant(MN, true)),
    I('saidaBurger', 13, 17, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => { p.flat(.1, .15, 1.8, .75, 1, '#4a1a37'); p.flat(.2, .24, 1.6, .57, 1, PK); p.flat(.8, .38, .4, .28, 1, GO); })], { label: 'Saída para a rua', verb: 'Sair', portal: true, saida: true, noSolid: true, noShadow: true, use: [[13, 17, 'py'], [14, 17, 'py']] })
  ];

  /* ---------- kids area ---------- */
  const castle = I('bqCastelo', 22, 2, 5, 2, () => [P([0, 0, 0, 5, 1.6, 78], p => {
    const w1 = '#d9b8e6', brick = (x, y, w, d, h, k) => { p.box(x, y, 0, w, d, h, k); for (let z = 5; z < h - 4; z += 7) for (let u = (z % 2) * .2; u < w - .3; u += .55) p.quad([[x + u, y + d + .01, z], [x + u + .25, y + d + .01, z], [x + u + .25, y + d + .01, z + 1], [x + u, y + d + .01, z + 1]], dim(k, .14)); };
    const cone = (x, y, z, k) => { const [a, b] = p.pt(x, y, z); p.fill([[a - 13, b], [a + 13, b], [a, b - 24]], k); p.fill([[a + 3, b], [a + 13, b], [a, b - 24]], dim(k)); p.oval(a, b, 13, 5, k); p.px(a, b - 32, 1, 9, INK); p.fill([[a + 1, b - 32], [a + 8, b - 29], [a + 1, b - 26]], GO); };
    brick(.9, .2, 3.2, 1, 34, w1); for (let i = 0; i < 6; i++) p.box(.95 + i * .55, .95, 34, .3, .25, 5, w1);
    brick(.05, .1, 1, 1.2, 48, PK); cone(.55, .7, 48, PL); brick(3.95, .1, 1, 1.2, 48, MN); cone(4.45, .7, 48, '#3f8f86');
    p.decal([1.1, 1.21, 33], 'y', art(46, 33, r => { r(15, 9, 16, 24, INK); r(17, 7, 12, 2, INK); r(17, 10, 12, 23, '#5d2247'); r(19, 12, 8, 21, '#7a2f5d'); r(25, 22, 2, 2, GO); [4, 36].forEach(x => { r(x, 10, 7, 10, INK); r(x + 1, 11, 5, 8, '#ffe9a8'); r(x + 3, 11, 1, 8, INK); }); crown(r, 17, 0); }));
    [[.3, PL], [4.2, '#3f8f86']].forEach(([x]) => p.decal([x, 1.31, 38], 'y', art(8, 11, r => { r(0, 0, 8, 11, INK); r(1, 1, 6, 9, '#ffe9a8'); r(3, 1, 1, 9, INK); })));
  })], { label: 'Castelo da Rainha', verb: 'Bater na porta', use: [[24, 4, 'ny'], [25, 4, 'ny'], [23, 4, 'ny']], brinca: ['Toc, toc! “Quem é?” Um hambúrguer com fome!', 'A senha do castelo é: batata frita.', 'Você agora é cavaleiro da batata.', 'Um dragão respondeu “já vai!”.'] });
  const slide = I('bqEscorrega', 23, 5, 3, 1, () => [P([0, .1, 0, 3, .8, 40], p => {
    [[.1, .15], [.1, .75], [.75, .15], [.75, .75]].forEach(([a, b]) => p.box(a, b, 0, .1, .1, 26, PL)); for (let i = 0; i < 4; i++) p.box(.06, .2, 5 + i * 5, .08, .6, 1, GO); p.box(.1, .15, 24, .8, .7, 2, PL); [.15, .8].forEach(y => p.box(.1, y, 26, .8, .06, 9, PK));
    p.quad([[.9, .2, 26], [.9, .8, 26], [2.5, .8, 4], [2.5, .2, 4]], '#6fc3b4'); p.quad([[2.5, .2, 4], [2.5, .8, 4], [2.95, .8, 3], [2.95, .2, 3]], '#a5e0d2'); p.quad([[.9, .8, 24], [.9, .8, 29], [2.5, .8, 7], [2.95, .8, 6], [2.95, .8, 1], [2.5, .8, 2]], '#3f8f86'); p.quad([[.9, .16, 27], [.9, .16, 29], [2.5, .16, 7], [2.5, .16, 5]], '#3f8f86');
  })], { label: 'Escorregador', verb: 'Escorregar', slide: [[23.1, 5], [26, 5]], use: [[22, 5, 'px']] });
  // ball pit: people sit inside; a few loose balls stand in front of each seat to cover the legs
  const PIT = [[28, 7, 'px', .8, .5], [28, 8, 'px', .8, .5], [29, 9, 'py', .5, .3], [30, 9, 'py', .5, .3]], ball = (p, a, b, k) => { p.oval(a, b, 3, 3, k); p.px(a - 2, b - 2, 2, 1, '#ffffff'); p.px(a, b + 2, 2, 1, dim(k)); };
  const pit = I('bqPiscina', 28, 6, 4, 4, () => [P([0, 0, 0, 4, 4, 8], p => {
    p.box(.03, .03, 0, 3.94, 3.94, 8, PK, '#f7a8c2'); p.flat(.28, .28, 3.44, 3.44, 7, '#5d2247'); const n = seeded(23), l = []; for (let i = 0; i < 300; i++) l.push([.4 + n() * 3.2, .4 + n() * 3.2, i % 5]); l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y, k]) => { const [a, b] = p.pt(x, y, 8); ball(p, a, b, FUN[k]); });
  }), ...PIT.map(([x, y, , ox, oy], i) => P([x - 28 + ox - .45, y - 6 + oy + .22, 8, .9, .12, 8], p => { const n = seeded(i * 7 + 5); for (let j = 0; j < 11; j++) { const [a, b] = p.pt(x - 28 + ox - .35 + (j % 6) * .14, y - 6 + oy + .26 + n() * .1, j < 6 ? 8 : 12); ball(p, a, b, FUN[(j + i) % 5]); } }))], { label: 'Piscina de bolinhas', verb: 'Entrar', seats: PIT.map(([x, y, d, ox, oy]) => seat(x, y, d, 11, ox, oy)) });
  const burgerBody = (p, s) => { const [a, b] = p.pt(.5, .46 + s, 9); p.oval(a, b, 13, 6, '#c47d30'); p.oval(a, b - 2, 13, 6, '#6b3a22'); p.oval(a, b - 3, 13, 6, '#ffd04a'); p.oval(a, b - 4, 13, 6, '#7bbf4f'); p.oval(a, b - 5, 12, 6, '#df9640'); p.oval(a - 2, b - 6, 8, 3, '#eeb060'); };
  const handles = k => (p, s) => { const [a, b] = p.pt(.5, .88 + s, 12); p.px(a - 1, b - 9, 2, 10, '#565b66'); p.px(a - 6, b - 10, 12, 2, k); p.px(a - 7, b - 11, 3, 4, k); p.px(a + 4, b - 11, 3, 4, k); };
  const boxBody = (c, top) => (p, s) => { p.box(.2, .12 + s, 8, .6, .66, 5, c, top); p.quad([[.24, .79 + s, 9], [.76, .79 + s, 9], [.76, .79 + s, 11], [.24, .79 + s, 11]], GO); };
  const springs = [
    spring('bqMola1', 22, 8, 'Hambúrguer de mola', burgerBody, handles('#e2453a')), 
    spring('bqMola2', 24, 8, 'Batata de mola', boxBody(PL, '#ffd873'), (p, s) => { const [a, b] = p.pt(.5, .88 + s, 11); [-7, -4, -1, 2, 5].forEach((x, i) => p.px(a + x, b - 13 - (i * 5) % 4, 2, 13, i % 2 ? '#ffd873' : '#f2b93f')); p.px(a - 8, b - 5, 16, 6, PL); p.px(a - 2, b - 4, 4, 2, GO); }),
    spring('bqMola3', 26, 8, 'Sorvete de mola', (p, s) => { const [a, b] = p.pt(.5, .46 + s, 9); p.oval(a, b, 11, 5, '#b07234'); p.oval(a, b - 2, 12, 5, '#e0a25a'); p.oval(a, b - 4, 11, 5, '#f7a8c2'); }, handles(MN))
  ];
  // jumping: the person is drawn over the canvas of the trampoline, up and down, for three seconds
  let jumpT = 0; const land = J => { clearTimeout(jumpT); if (jumpT) { jumpT = 0; J.pose(''); J.prende(false); } };
  function jump(g, p, how) {
    if (p.pose !== 'bqpula') return false; const x = p.x - N * UP, y = p.y, e = (performance.now() / 750) % 1, spin = Math.floor(performance.now() / 750) % 4 === 3;
    Avatar.draw(g, p.look, { ...how, dir: spin ? ['s', 'w', 'n', 'e'][Math.floor(e * 4)] : 's', x: Math.round((23.5 - x - (11.5 - y)) * 16), y: Math.round((23.5 - x + 11.5 - y) * 8 - 8 - Math.sin(e * Math.PI) * 34), breath: 0, pose: 'stand' }); return true;
  }
  const tramp = I('bqPula', 23, 11, 2, 2, () => [P([.05, .05, 0, 1.9, 1.9, 11], p => { [[.35, .35], [1.65, .35], [.35, 1.65], [1.65, 1.65]].forEach(([x, y]) => p.cyl(x, y, 0, 2, 7, '#565b66')); const [a, b] = p.pt(1, 1, 8); p.oval(a, b + 2, 30, 15, '#3f8f86'); p.oval(a, b, 30, 15, MN); for (let i = 0; i < 12; i++) p.px(a + Math.cos(i * .524) * 26 - 1, b + Math.sin(i * .524) * 13 - 1, 3, 2, GO); p.oval(a, b, 23, 11, '#2f3238'); p.oval(a, b, 20, 9, '#444a55'); crown((x, y, w, h, k) => p.px(a - 7 + x, b - 4 + y, w, h, k), 0, 0); })], { label: 'Pula-pula', verb: 'Pular', use: [[25, 11, 'nx'], [25, 12, 'nx'], [23, 13, 'ny'], [24, 13, 'ny']], acoes: J => [['Pular', () => { J.pose('bqpula'); J.prende(true); for (let i = 0; i < 4; i++) J.bip(300 + i * 60, .16, 'triangle', .05, i * .75); clearTimeout(jumpT); jumpT = setTimeout(() => { land(J); J.diz(J.sorteia(['Boing! Boing! Boing!', 'Quase encostei no teto!', 'O lanche está pulando também.', 'De novo! De novo!'])); }, 3000); }]] });
  const party = [
    I('bqBolo', 27, 13, 3, 1, (on, fr) => [P([.05, .1, 0, 2.9, .8, 38], p => {
      [[.2, .2], [2.7, .2], [.2, .72], [2.7, .72]].forEach(([x, y]) => p.box(x, y, 0, .1, .1, 11, CR)); p.box(.05, .1, 11, 2.9, .8, 3, PK, '#fffaf0'); for (let i = 0; i < 9; i++) { const [a, b] = p.pt(.2 + i * .32, .91, 11); p.px(a - 2, b, 4, 2, i % 2 ? CR : GO); }
      p.cyl(1.5, .5, 14, 12, 7, '#f7a8c2', '#fff0f4'); p.cyl(1.5, .5, 21, 8, 6, CR, '#fffaf0'); const [a, b] = p.pt(1.5, .5, 27); for (let i = -10; i < 11; i += 4) p.px(a + i, b + 7, 2, 3, '#fffaf0'); [-5, 0, 4].forEach((x, i) => { p.px(a + x, b - 6, 2, 6, FUN[i + 2]); p.px(a + x, b - 9 + (fr + i) % 2, 2, 3, '#ffb03a'); p.px(a + x, b - 8, 1, 1, '#fff6c9'); }); serve(p, .45, .5, 14, ['refri']); serve(p, 2.55, .5, 14, ['batata']);
    })], { label: 'Bolo de aniversário', verb: 'Soprar as velinhas', always: true, anim: 4, use: [[26, 13, 'px'], [30, 13, 'nx']], brinca: ['Fuuu! As velinhas acenderam de novo. São daquelas!', 'Parabéns para quem? Para você, ué!', 'É big, é big, é hora, é hora!'] }),
    ...[[28, 12, 'py', MN], [29, 12, 'py', PK], [27, 14, 'ny', MN], [28, 14, 'ny', PK], [29, 14, 'ny', GO]].map(([x, y, d, k], i) => stool('bqBanco' + i, x, y, d, k)),
    ...[[31, 12], [26, 15]].map(([x, y], j) => I('bqBaloes' + j, x, y, 1, 1, (on, fr) => [P([.3, .3, 0, .4, .4, 62], p => { const [a, b] = p.pt(.5, .5); p.px(a - 4, b - 5, 8, 6, PL); p.px(a - 4, b - 5, 8, 1, GO); [[-9, -34, 0], [8, -37, 1], [0, -47, 3], [-3, -29, 4]].forEach(([x, y, k], i) => { const s = [0, 1, 0, -1][(fr + i) % 4]; for (let t = 0; t < 1; t += .05) p.px(a + (x + s) * t, b - 5 + (y + 12) * t, 1, 1, '#565b66'); p.oval(a + x + s, b + y, 6, 8, FUN[k]); p.px(a + x + s - 3, b + y - 5, 2, 3, '#ffffff'); p.px(a + x + s - 1, b + y + 8, 2, 1, dim(FUN[k])); }); })], { always: true, anim: 4 }))
  ];
  const drawing = I('bqLousa', 28, 2, 3, 1, () => [P([.05, .1, 0, 2.9, .4, 46], p => { [.2, 2.6].forEach(x => p.box(x, .15, 0, .12, .3, 14, '#a8673f')); p.box(.05, .2, 12, 2.9, .14, 34, '#a8673f'); p.decal([.08, .35, 45], 'y', art(45, 32, r => { r(0, 0, 45, 32, '#a8673f'); r(2, 2, 41, 26, '#2f5f55'); r(5, 18, 9, 7, CR); r(6, 19, 7, 5, '#2f5f55'); r(5, 17, 9, 1, PK); r(7, 15, 5, 2, PK); r(18, 7, 6, 6, GO); [[17, 5], [25, 5], [17, 14], [25, 14]].forEach(([x, y]) => r(x, y, 1, 1, GO)); [30, 36].forEach((x, i) => { r(x, 13, 3, 3, CR); r(x + 1, 16, 1, 5, [MN, PK][i]); r(x - 1, 17, 5, 1, [MN, PK][i]); r(x, 21, 1, 3, CR); r(x + 2, 21, 1, 3, CR); }); r(20, 24, 7, 1, MN); [6, 14, 24].forEach((x, i) => r(x, 29, 4, 1, FUN[i])); })); p.box(.1, .34, 12, 2.8, .14, 2, '#8a4a2e'); })], { label: 'Lousa de desenhar', verb: 'Desenhar', use: [[28, 3, 'ny'], [29, 3, 'ny'], [30, 3, 'ny']], brinca: ['Você desenhou uma casinha. Ficou melhor que a original!', 'Era para ser um cachorro. Virou uma batata. Batata linda.', 'Desenhou a família toda de mãos dadas.', 'Um sol com óculos escuros. Obra-prima!'] });
  const bubbles = I('bqBolhas', 31, 4, 1, 1, (on, fr) => [P([.15, .15, 0, .7, .7, 18], p => { p.box(.15, .15, 0, .7, .7, 12, '#6fa8d8'); const [a, b] = p.pt(.5, .5, 12); p.oval(a, b - 3, 7, 5, GO); p.oval(a, b - 3, 4, 3, '#4b1c39'); }), P([-.6, -.2, 19, 1.4, 1.2, 40], p => { const [a, b] = p.pt(.5, .5, 18); for (let i = 0; i < 9; i++) { const e = f(fr / 8 + i * .37), x = a - e * 20 + Math.sin(e * 7 + i) * 7 + (i % 3) * 5 - 4, y = b - e * 38, s = 2 + i % 3; p.oval(x, y, s, s, 'rgba(235,248,255,.6)'); p.px(x - 1, y - s + 1, 1, 1, '#ffffff'); p.px(x + s - 2, y, 1, 1, PK); } })], { label: 'Máquina de bolhas', verb: 'Estourar bolhas', always: true, anim: 8, use: [[30, 4, 'px'], [31, 5, 'ny']], brinca: ['Ploc! Ploc! Ploc!', 'Você estourou 12. A 13ª fugiu.', 'Entrou sabão no olho, mas valeu.'] });
  const hop = I('bqAmarelinha', 22, 16, 8, 1, () => [P([0, .05, 0, 8, .9, 1], p => { for (let i = 0; i < 8; i++) { const k = FUN[i % 5]; p.flat(i + .06, .08, .88, .84, 1, '#fffaf0'); p.flat(i + .12, .15, .76, .7, 1, k); const [a, b] = p.pt(i + .5, .5, 1); if (i === 7) p.px(a - 3, b - 2, 6, 4, '#fffaf0'); else write((x, y, w, h, c) => p.px(a - 3 + x, b - 5 + y, w, h, c), String(i + 1), 0, 0, 2, '#fffaf0'); } })], { label: 'Amarelinha', verb: 'Pular amarelinha', noSolid: true, noShadow: true, use: [[22, 16, 'px'], [22, 15, 'px'], [22, 17, 'px'], [21, 16, 'px']], brinca: ['Um pé, dois pés, um pé… chegou no céu!', 'Pisou na linha! Vale de novo.', 'Perfeito, sem tropeçar nenhuma vez.'] });
  const sofa = I('bqPais', 20, 12, 1, 2, () => [P([.25, .05, 0, .7, 1.9, 9], p => { p.box(.25, .05, 0, .7, 1.9, 4, '#4a2a3d'); p.box(.22, .05, 4, .72, 1.9, 5, MN); p.flat(.22, .98, .72, .04, 9, dim(MN)); }), P([.05, .05, 9, .18, 1.9, 13], p => p.box(.05, .05, 0, .18, 1.9, 22, MN, CR))], { label: 'Sofá dos adultos cansados', verb: 'Sentar', seats: [seat(20, 12, 'px', 9, .6, .5), seat(20, 13, 'px', 9, .6, .5)] });
  const kids = [castle, slide, pit, ...springs, tramp, ...party, drawing, bubbles, hop, sofa, I('bqVaso4', 27, 2, 1, 1, () => plant(GO))];

  const GENTE = [
    { id: 'rosa', nome: 'Rosângela', rota: [[8, 4, 34, 'sw'], [12, 4, 16, 'sw'], [15, 4, 12, 'sw']], loja: CARDAPIO.slice(0, 4), look: { age: 'adulto', skin: '#b87346', hair: 'rabo', hairColor: '#2b2230', head: 'coroa', headColor: '#f2cf56', top: 'polo', topColor: '#8e4a60', bottomColor: '#23262e', shoe: 'classico', shoes: '#f5efe0' },
      falas: { oi: ['Bem-vindo ao burgerQueen! Coroa ou sem coroa?', 'Oi! Já escolheu ou quer um minutinho?'], papo: ['A Dupla da Rainha é a mais pedida. Eu peço todo dia.', 'Pode pagar em moedinha, eu adoro contar.', 'O refil é grátis. O segundo também. O décimo a gente conversa.', 'A coroa de papel é sua. Usa com postura!'], sozinho: ['Senha 42! Quarenta e dois!', 'Saiu batata fresquinha!', 'Próximo da fila, por favor!'] } },
    { id: 'tonho', nome: 'Chef Tonho', rota: [[9, 3, 22, 'ne'], [7, 3, 9, 'ne'], [12, 3, 12, 'ne'], [10, 3, 15, 'ne']], look: { age: 'adulto', weight: 'L', skin: '#dc9c6c', hair: 'careca', beard: 'bigode', beardColor: '#5a3524', head: 'gorro', headColor: '#fbfcff', top: 'social', topColor: '#fbfcff', bottomColor: '#2f3448', shoe: 'bota', shoes: '#23262e' },
      falas: { oi: ['Opa, visita na minha cozinha! Lavou as mãos?', 'Chegou na hora de virar o hambúrguer!'], papo: ['Hambúrguer se vira uma vez só. É lei.', 'O molho é segredo. Mas tem picles. Ops.', 'Já fiz lanche para três prefeitos e uma capivara.', 'O chiado da chapa é a minha música preferida.'], sozinho: ['Tssssss…', 'Dois no capricho saindo!', 'Quem pediu sem cebola?'] } },
    { id: 'dirce', nome: 'Dona Dirce', ritmo: .6, rota: [[11, 9, 8, 's'], [7, 9, 7, 'sw'], [8, 13, 9, 'w'], [12, 13, 8, 'e'], [18, 14, 9, 'n']], look: { age: 'velho', height: 'S', skin: '#87502f', hair: 'coque', hairColor: '#b9bcc9', face: 'oculos', glassesColor: '#1f2433', top: 'macacao', topColor: '#8e4a60', shoe: 'classico', shoes: '#fbfcff' },
      falas: { oi: ['Cuidado que o chão está molhado, meu bem!', 'Olha quem apareceu! Senta que eu limpo a mesa.'], papo: ['Uma vez achei uma dentadura na piscina de bolinhas. Ninguém veio buscar.', 'Criança eu perdoo. Adulto que larga bandeja, não.', 'Esse piso aqui brilha mais que a coroa.', 'Eu varro, eles jogam. É o ciclo da vida.'], sozinho: ['Lá, lá, lá…', 'Quem derrubou milkshake aqui?', 'Agora sim, um brinco!'] } },
    { id: 'bia', nome: 'Bia', ritmo: 1.4, corre: true, rota: [[22, 10, 4, 'e'], [26, 10], [27, 11, 5, 's'], [25, 14], [22, 14, 4, 'n'], [21, 9]], look: { age: 'crianca', skin: '#f3bd94', hair: 'chiquinhas', hairColor: '#c4492e', head: 'coroa', headColor: '#e58bab', top: 'vestido', topColor: '#7c58ab', shoe: 'canoalto', shoes: '#e58bab' },
      falas: { oi: ['Hoje é meu aniversário! Quer bolo?', 'Oi! Está com você!'], papo: ['Eu fiz seis anos. Seis e um dia, na verdade.', 'Meu desejo é segredo. Começa com “ca” e termina com “chorro”.', 'A piscina de bolinhas tem trezentas bolinhas. Eu contei.', 'Adulto também pode escorregar, viu? Eu deixo.'], sozinho: ['Parabéns pra mim!', 'De novo! De novo!', 'Ninguém me pega!'] } },
    { id: 'caio', nome: 'Caio', banco: ['bqPiscina', 3], look: { age: 'crianca', skin: '#573422', hair: 'black', hairColor: '#2b2230', top: 'listrada', topColor: '#f2cf56', bottom: 'bermuda', bottomColor: '#3d68b2', shoe: 'descalco' },
      falas: { oi: ['Entra! A água está ótima!', 'Shhh, eu sou um submarino.'], papo: ['Perdi minha meia aqui na semana passada.', 'Se afundar bem, dá para ouvir o mar. Ou a fritadeira.', 'Eu moro aqui agora. Fala para a minha mãe.'], sozinho: ['Blub, blub, blub…', 'Achei uma meia! Não é minha.', 'Tubarão!'] } },
    { id: 'osmar', nome: 'Seu Osmar', banco: ['bqAA', 0], look: { age: 'velho', skin: '#ffdcc0', hair: 'curto', hairColor: '#eceff1', beard: 'barba', face: 'redondos', glassesColor: '#d9a832', top: 'cachecol', topColor: '#4f9e5e', bottomColor: '#80553a', shoe: 'classico', shoes: '#23262e' },
      falas: { oi: ['Senta, senta! Pega uma batatinha.', 'Boa! Companhia para o lanche.'], papo: ['Venho aqui todo dia. A Dona Lurdes acha que eu estou na academia.', 'No meu tempo o hambúrguer tinha um andar só.', 'O segredo é molhar a batata no milkshake. Confia.', 'Estou esperando a Lurdes há duas horas. Ou duas semanas.'], sozinho: ['Hmmm…', 'Mais um guardanapo, por favor!', 'Essa batata está um espetáculo.'] } }
  ];

  Casa.juntar({ n: N, nome: 'burgerQueen', rect: [X0, Y0, X1, Y1], entrada: [14, 16, 'ne'], gente: GENTE, boneco: jump, saiu: land, floor, slab: ['#4a1a37', '#8d6a7c'], zone: () => 'burger',
    // only `burger` is a real room; the others are shortcuts on the map, so the voice reaches the whole place
    zones: { burger: ['burgerQueen', '', [N * UP + 13, 8]], burgerKids: ['Área kids', '', [N * UP + 22, 10]], burgerCozinha: ['Cozinha do burgerQueen', '', [N * UP + 6, 4]] },
    lamps: [[7, 4, 90], [11, 4, 100], [15, 4, 90], [6, 8, 80], [11, 8, 100], [16, 8, 95], [6, 13, 90], [11, 13, 95], [16, 14, 95], [19, 4, 60], [23, 5, 95], [28, 5, 95], [24, 11, 100], [29, 10, 100], [28, 15, 95], [22, 15, 85]],
    walls: wall(N, [{ id: 'bqFundo', ax: 'Y', c: Y0, a: X0, b: X1, h: 84, tall: always, face: back }, { id: 'bqLado', ax: 'X', c: X0, a: Y0, b: Y1, h: 84, tall: always, face: side }, { id: 'bqRua', ax: 'Y', c: Y1, a: X0, b: X1, doors: [13, 14], tall: never }, { id: 'bqDireita', ax: 'X', c: X1, a: Y0, b: Y1, tall: never }, { id: 'bqMeia', ax: 'X', c: 18, a: Y0, b: 6, rail: 18, tall: never }, { id: 'bqGrade', ax: 'X', c: KIDS, a: Y0, b: Y1, doors: [7, 8, 9], rail: 14, tall: never }]),
    items: put(N, [...kitchen, ...hall, ...kids]) });
})();
}
