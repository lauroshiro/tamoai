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

  /* ---------- a whole room: floor from (0, 0) to (w, d), walls at the back and on the left, door at the front ---------- */
  function sala({ n, pre, w, d, porta, h = 84, fundo, lado, tapete, items, zona, meia = [], ...rest }) {
    const [a, b, c] = tapete, door = I('saida' + pre, porta, d - 1, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => { p.flat(.1, .15, 1.8, .75, 1, a); p.flat(.2, .24, 1.6, .57, 1, b); p.flat(.32, .32, 1.36, .4, 1, c); })], { label: 'Saída para a rua', verb: 'Sair', saida: true, portal: true, noSolid: true, noShadow: true, use: [[porta, d - 1, 'py'], [porta + 1, d - 1, 'py']] });
    const T = () => true, F = () => false;
    Casa.juntar({ n, rect: [0, 0, w, d], entrada: [porta + 1, d - 2, 'ne'], zone: () => pre, zones: { [pre]: [rest.nome, '', [n * UP + porta, d - 3]] },
      walls: wall(n, [{ id: pre + 'Fundo', ax: 'Y', c: 0, a: 0, b: w, h, tall: T, face: fundo }, { id: pre + 'Lado', ax: 'X', c: 0, a: 0, b: d, h, tall: T, face: flip(lado) }, { id: pre + 'Rua', ax: 'Y', c: d, a: 0, b: w, doors: [porta, porta + 1], tall: F }, { id: pre + 'Dir', ax: 'X', c: w, a: 0, b: d, tall: F }, ...meia]),
      items: put(n, [...items, door]), ...rest });
  }
  // counter w tiles long on x: `front` paints the face (r, w, h), `top` the things on it (p)
  const counter = (id, x, y, w, { col, top, trim = '#f0b93a', h = 17, front, on, tall = 16 }, o = {}) => I(id, x, y, w, 1, (st, fr) => [P([0, .05, 0, w, .9, h + 3 + tall], p => {
    p.box(.05, .12, 0, w - .1, .74, h, col); const W = Math.round((w - .1) * 16); p.decal([.05, .87, h], 'y', art(W, h, r => { r(0, 0, W, h, col); front ? front(r, W, h) : 0; r(0, h - 3, W, 3, dim(col, .4)); })); p.box(0, .05, h, w, .9, 3, top, lit(top, .3)); p.quad([[0, .96, h], [w, .96, h], [w, .96, h + 1], [0, .96, h + 1]], trim); on?.(p, st, fr);
  })], o);
  // framed window with something seen through it
  const janela = (r, x, y, w, h, frame, view) => { r(x - 2, y - 2, w + 4, h + 4, frame); r(x, y, w, h, '#a9dbe8'); view?.(r, x, y, w, h); r(x + (w >> 1) - 1, y, 2, h, frame); r(x, y + (h >> 1), w, 1, frame); r(x - 4, y + h + 2, w + 8, 3, lit(frame)); };
  const poste = (id, x, y) => I(id, x, y, 1, 1, () => [P([.35, .35, 0, .3, .3, 50], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 6, 3, '#4a2716'); p.px(a - 1, b - 42, 3, 42, '#4a2716'); p.fill([[a - 5, b - 50], [a + 5, b - 50], [a + 9, b - 38], [a - 9, b - 38]], '#ffe7a8'); p.oval(a, b - 38, 9, 3, '#fff8e0'); })]);

  /* ---------- panels ---------- */
  const el = (t, o = {}, ...k) => { const e = document.createElement(t); for (const i in o) i === 'style' ? e.style.cssText = o[i] : i.startsWith('aria') ? e.setAttribute(i.replace('aria', 'aria-').toLowerCase(), o[i]) : e[i] = o[i]; e.append(...k); return e; };
  const botao = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t);
  const grade = (min, ...k) => el('div', { style: `display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(${min}px,1fr))` }, ...k);
  // canvas of w x h pixels shown `css` wide; toque(x, y) in its own pixels
  function tela(w, h, css, toque) { const c = el('canvas', { width: w, height: h, style: `display:block;width:min(100%,${css}px);aspect-ratio:${w}/${h};image-rendering:pixelated;border:2px solid ${INK};touch-action:manipulation;margin:0 auto` }); if (toque) c.addEventListener('pointerdown', e => { const b = c.getBoundingClientRect(); toque((e.clientX - b.left) / b.width * w, (e.clientY - b.top) / b.height * h, e); }); return c; }
  // runs f(dt, t) every frame until the returned function is called
  const laco = f => { let on = true, last = performance.now(); const go = t => { if (!on) return; f(Math.min(.05, (t - last) / 1000), t); last = t; requestAnimationFrame(go); }; requestAnimationFrame(go); return () => { on = false; }; };
  return { sala, counter, janela, poste, el, botao, grade, tela, laco, put, wall, flip, f, grain, write, food, icone, serve, booth, roundTable, stool, spring, always: () => true, never: () => false };
})();
/* Pizzaria Forno da Nonna (ilha 23). Cada um monta a própria pizza, tocando onde quer cada ingrediente, e tira do forno na hora certa.
   A pizza pronta vai na mão e aos outros por J.divulga({z: [molho, queijo, forno 0..100, [ingrediente, x, y, ...]]}), com x e y de -99 a 99. */
(() => {
  const { I, P, CHAIR, plant, art, mix, lit, dim, seeded, INK } = Casa.kit, { f, grain, write, sala, counter, janela, stool, el, botao, grade, tela, laco } = Mobilia;
  const N = 23, BRICK = '#b5532f', BRICK2 = '#8c3d22', WOOD = '#8a4a2e', DARK = '#4a2716', CREAM = '#fff3dc', GREEN = '#3f7a4f', RED = '#c4362f', GOLD = '#f0b93a', ST = '#b9c0c6';

  /* ---------- pizza ---------- */
  // [name, plural, drawing on a 7x7 square centred at (0, 0), dot for the small version]
  const ING = [
    ['Tomate', 'tomates', r => { r(-3, -2, 6, 4, '#a8261f'); r(-2, -3, 4, 6, '#a8261f'); r(-2, -2, 4, 4, '#e2453a'); r(-1, -1, 1, 1, '#ffd0a0'); r(1, 0, 1, 1, '#ffd0a0'); }, '#e2453a'],
    ['Azeitona', 'azeitonas', r => { r(-2, -2, 4, 4, '#3a4a22'); r(-1, -3, 2, 6, '#3a4a22'); r(-3, -1, 6, 2, '#3a4a22'); r(-1, -1, 2, 2, '#e2453a'); }, '#3a4a22'],
    ['Cogumelo', 'cogumelos', r => { r(-3, -3, 6, 3, '#a88a6a'); r(-2, -4, 4, 1, '#a88a6a'); r(-2, -3, 4, 2, '#efe2cc'); r(-1, 0, 2, 3, '#efe2cc'); r(1, 0, 1, 3, '#c9b494'); }, '#efe2cc'],
    ['Manjericão', 'folhas de manjericão', r => { r(-3, -1, 6, 3, '#3f7a3a'); r(-2, -2, 4, 5, '#3f7a3a'); r(-2, -1, 3, 2, '#6dae55'); r(-3, 0, 6, 1, '#2f5f2c'); }, '#3f7a3a'],
    ['Calabresa', 'fatias de calabresa', r => { r(-3, -2, 6, 4, '#7a2418'); r(-2, -3, 4, 6, '#7a2418'); r(-2, -2, 4, 4, '#b8422c'); r(-1, 0, 1, 1, '#f2c0a0'); r(1, -1, 1, 1, '#f2c0a0'); }, '#a83a28'],
    ['Cebola', 'anéis de cebola', r => { r(-2, -3, 4, 1, '#b58ac0'); r(-2, 2, 4, 1, '#b58ac0'); r(-3, -2, 1, 4, '#b58ac0'); r(2, -2, 1, 4, '#b58ac0'); r(-1, -2, 2, 1, '#f4e6f5'); r(-2, -1, 1, 2, '#f4e6f5'); }, '#c9a3d2'],
    ['Milho', 'punhados de milho', r => { [[-3, -1], [0, -3], [1, 1], [-1, 1]].forEach(([a, b]) => { r(a, b, 2, 2, '#e0a92c'); r(a, b, 2, 1, '#ffe07a'); }); }, '#ffd84a'],
    ['Abacaxi', 'cubos de abacaxi', r => { r(-3, -2, 6, 5, '#d9a020'); r(-2, -2, 5, 3, '#ffe25a'); r(-1, -1, 1, 1, '#fff6c0'); r(1, 0, 1, 1, '#d9a020'); }, '#ffe25a']
  ], MOLHO = [['Molho de tomate', '#c4362f'], ['Molho branco', '#f7ecd0'], ['Sem molho', '']];
  const massa = q => q < 45 ? mix('#f5e6c4', '#e8b563', q / 45) : q < 75 ? mix('#e8b563', '#c98a3c', (q - 45) / 30) : mix('#c98a3c', '#2f2420', Math.min(1, (q - 75) / 25));
  // sq squashes it on the floor plane; mini draws only dots
  function pizza(g, [molho, queijo, q, pecas], X, Y, R, sq = 1, mini) {
    const r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(X + x), Math.round(Y + y), w, h); }, disc = (R, k, o = 0) => { const H = Math.round(R * sq); for (let j = -H; j < H; j++) { const w = Math.round(R * Math.sqrt(1 - ((j + .5) / H) ** 2)); r(-w, j + o, w * 2, 1, k); } }, b = massa(q), burn = k => q > 75 ? mix(k, '#2f2420', Math.min(.8, (q - 75) / 28)) : k;
    disc(R + 1, INK, mini ? 1 : 0); disc(R, b, mini ? 1 : 0); disc(R, b); if (!mini) { disc(R - 1, lit(b, .25)); disc(R - 3, b); } if (MOLHO[molho][1]) disc(R * .84, burn(MOLHO[molho][1]));
    if (queijo) { disc(R * .78, burn(q > 40 ? '#f7cf5e' : '#fbeec2')); if (!mini) { const n = seeded(77); for (let i = 0; i < 34; i++) { const a = n() * 6.3, d = Math.sqrt(n()) * R * .72, w = 2 + n() * 4 | 0; r(Math.cos(a) * d, Math.sin(a) * d * sq, w, 2, burn(i % 4 === 0 && MOLHO[molho][1] ? MOLHO[molho][1] : q > 55 && i % 3 === 0 ? '#e0a03c' : '#fff3c9')); } } }
    for (let i = 0; i < pecas.length; i += 3) { const x = pecas[i + 1] / 100 * R, y = pecas[i + 2] / 100 * R * sq; mini ? r(x - 1, y - 1, 2, 2, burn(ING[pecas[i]][3])) : ING[pecas[i]][2]((a, b, w, h, k) => r(x + a, y + b, w, h, burn(k))); }
  }
  const valida = z => Array.isArray(z) && [0, 1, 2].includes(z[0]) && Number.isFinite(z[2]) && z[2] >= 0 && z[2] <= 100 && Array.isArray(z[3]) && z[3].length <= 90 && z[3].length % 3 === 0 && z[3].every((v, i) => Number.isInteger(v) && (i % 3 ? Math.abs(v) < 100 : v >= 0 && v < ING.length));
  let minha = null, mordida = 0;
  const conta = (pecas, k) => pecas.filter((v, i) => i % 3 === 0 && v === k).length;

  /* ---------- making one. `pedido` = {molho, itens: [[ingredient, amount]]} when it is for the Nonna ---------- */
  function cozinhar(J, pedido) {
    const z = [0, 1, 0, []]; let sel = pedido ? pedido.itens[0][0] : 0, fase = 'monta', stop = null;
    const c = tela(104, 104, 280, (x, y) => { if (fase === 'monta') poe((x - 52) / 46 * 100, (y - 52) / 46 * 100); }), g = c.getContext('2d'); c.style.width = 'min(100%, 280px, max(36vh, 190px))'; c.style.position = 'sticky'; c.style.top = '4px'; c.style.zIndex = 1; c.style.alignSelf = 'start'; c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Sua pizza');
    const info = el('p', { style: 'margin:0 0 8px;font-weight:700;min-height:2.7em', ariaLive: 'polite' }), lado = el('div', { style: 'display:grid;gap:10px;align-content:start' });
    const texto = pedido && 'Pedido: ' + MOLHO[pedido.molho][0].toLowerCase() + ', ' + pedido.itens.map(([k, n]) => n + ' ' + ING[k][1]).join(', ').replace(/, ([^,]*)$/, ' e $1') + '.';
    const pinta = () => { g.fillStyle = '#c98a5a'; g.fillRect(0, 0, 104, 104); g.fillStyle = '#b87848'; for (let y = 0; y < 104; y += 13) g.fillRect(0, y, 104, 1); g.fillStyle = 'rgba(42,20,10,.25)'; g.beginPath(); g.ellipse(54, 56, 48, 46, 0, 0, 7); g.fill(); pizza(g, z, 52, 52, 46); };
    function poe(x, y) { if (z[3].length >= 90) { info.textContent = 'Não cabe mais nada! São 30 pedaços no máximo.'; return; } const d = Math.hypot(x, y); if (d > 104) return; const k = d > 70 ? 70 / d : 1; z[3].push(sel, Math.round(x * k), Math.round(y * k)); J.bip(420 + sel * 40, .05, 'triangle', .05); monta(); }
    const nota = () => pedido ? texto + ' Já tem: ' + pedido.itens.map(([k]) => conta(z[3], k) + ' ' + ING[k][1]).join(', ') + '.' : 'Escolha um ingrediente e toque na pizza para colocar. ' + (z[3].length / 3) + ' de 30 pedaços.';
    const marca = (b, v) => { b.setAttribute('aria-pressed', v); b.style.background = v ? INK : ''; b.style.color = v ? CREAM : ''; return b; }, P0 = { style: 'padding:4px 6px;line-height:1.15' };
    function monta() {
      info.textContent = nota(); pinta(); const foco = lado.contains(document.activeElement) ? [...lado.querySelectorAll('button')].indexOf(document.activeElement) : -1;
      const ico = k => { const i = tela(9, 9, 27); i.style.cssText = 'width:27px;height:27px;image-rendering:pixelated;flex:none'; const q = i.getContext('2d'); ING[k][2]((a, b, w, h, c) => { q.fillStyle = c; q.fillRect(a + 4, b + 5, w, h); }); return i; };
      lado.replaceChildren(grade(70, ...MOLHO.map(([n], i) => marca(botao(n, () => { z[0] = i; monta(); }, P0), z[0] === i)), marca(botao('Queijo', () => { z[1] = +!z[1]; monta(); }, P0), !!z[1])),
        grade(120, ...ING.map(([n], k) => { const b = marca(botao('', () => { sel = k; monta(); }, { style: 'display:flex;align-items:center;gap:6px;padding:2px 8px;text-align:left' }), sel === k); b.append(ico(k), n); return b; })),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, botao('Espalhar 1', () => { const a = Math.random() * 6.3, d = Math.sqrt(Math.random()) * 68; poe(Math.cos(a) * d, Math.sin(a) * d); }), botao('Tirar o último', () => { z[3].splice(-3); monta(); }), botao('Levar ao forno', assa, { className: 'vai', style: 'flex:1 1 150px;min-height:50px' })));
      if (foco >= 0) lado.querySelectorAll('button')[foco]?.focus({ preventScroll: true });
    }
    function assa() {
      fase = 'forno'; let q = 0, t0 = 0; const v = 11 + Math.random() * 5, tira = botao('Tirar do forno!', fim, { className: 'vai', style: 'min-height:60px;font-size:20px' }), dica = el('p', { style: 'margin:0' }, 'Olhe a massa: tire quando a borda estiver dourada, antes de escurecer.'); info.textContent = 'No forno a lenha…'; lado.replaceChildren(dica, tira); tira.focus({ preventScroll: true }); J.bip(180, .3, 'sawtooth', .03);
      stop = laco((dt, t) => { q = Math.min(100, q + v * dt); z[2] = Math.round(q); g.fillStyle = '#2a1712'; g.fillRect(0, 0, 104, 104); for (let i = 0; i < 20; i++) { const x = i * 5.5 - 2, h = 9 + Math.sin(t / 130 + i * 1.7) * 5 + Math.sin(t / 71 + i) * 3; g.fillStyle = '#d9481f'; g.fillRect(x, 0, 6, h); g.fillStyle = '#ff9a3c'; g.fillRect(x + 1, 0, 4, h * .6); g.fillStyle = '#ffe08a'; g.fillRect(x + 2, 0, 2, h * .3); } pizza(g, z, 52, 56, 42); if (q > 78) for (let i = 0; i < 6; i++) { const e = (t / 900 + i * .29) % 1; g.fillStyle = `rgba(60,50,50,${.6 * (1 - e)})`; g.fillRect(24 + i * 11, 60 - e * 50, 5 + e * 6, 5 + e * 6); } if (t - t0 > 700) { t0 = t; J.bip(90 + Math.random() * 40, .05, 'sawtooth', .015); } if (q >= 100) fim(); });
    }
    function fim() {
      if (fase !== 'forno') return; fase = 'fim'; stop?.(); stop = null; const q = z[2], forno = q >= 45 && q <= 75 ? 3 : q >= 32 && q <= 84 ? 2 : q >= 20 && q <= 93 ? 1 : 0; pinta(); [523, 659, 784].slice(0, forno).forEach((h, i) => J.bip(h, .15, 'triangle', .06, i * .12));
      const estado = q < 20 ? 'ainda está crua' : q < 32 ? 'ficou branquinha' : q < 45 ? 'ficou macia' : q <= 75 ? 'saiu no ponto perfeito' : q <= 84 ? 'ficou bem tostadinha' : q <= 93 ? 'queimou um pouco' : 'virou carvão', abacaxi = conta(z[3], 7);
      if (pedido) {
        const certo = pedido.itens.filter(([k, n]) => conta(z[3], k) === n).length, extra = z[3].length / 3 - pedido.itens.reduce((a, [k]) => a + conta(z[3], k), 0), pts = (z[0] === pedido.molho) + (z[1] ? 1 : 0) + certo * 2 + forno - Math.min(2, extra), max = 2 + pedido.itens.length * 2 + 3, m = Math.max(1, Math.round(pts / max * 27));
        J.ganha(m); J.recorde('pizza', m); info.textContent = `A pizza ${estado}. ${certo} de ${pedido.itens.length} ingredientes na conta certa. A Nonna pagou ${m} ${m === 1 ? 'moeda' : 'moedas'}!`;
        J.falaMorador('pzNonna', pts === max ? 'Perfetto! Contratei!' : pts > max * .6 ? 'Molto bene! Quase igual à minha.' : 'Mamma mia… Vamos treinar mais um pouco.');
        lado.replaceChildren(botao('Fazer outro pedido', () => { fechar(); cozinhar(J, novoPedido()); }, { className: 'vai', style: 'min-height:52px' }), botao('Chega por hoje', () => fechar()));
      } else {
        info.textContent = `Sua pizza ${estado}!` + (abacaxi ? ' A Nonna viu o abacaxi e suspirou.' : ''); if (abacaxi) J.falaMorador('pzNonna', 'Abacaxi?! Vou fingir que não vi.');
        lado.replaceChildren(botao('Pegar e comer', () => { minha = [z[0], z[1], z[2], [...z[3]]]; mordida = performance.now(); J.solta(); J.divulga({ z: minha }); fechar(); J.diz(forno > 1 ? 'Olha esse queijo puxando!' : 'Fui eu que fiz. Vou comer com orgulho.', 5000); }, { className: 'vai', style: 'min-height:52px' }), botao('Dar para a Nonna provar', () => { fechar(); J.falaMorador('pzNonna', J.sorteia(forno > 1 ? ['Bravíssimo! Tem futuro!', 'Parece a do meu Vincenzo!'] : ['Hmm… crocante. Muito crocante.', 'O que vale é a intenção, amore.'])); }));
      }
      lado.querySelector('button').focus({ preventScroll: true });
    }
    monta(); const fechar = J.painel(pedido ? 'Pedido da Nonna' : 'Monte a sua pizza', el('div', {}, info, el('div', { style: 'display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr))' }, c, lado)), { largo: true, aoFechar: () => stop?.() });
  }
  function novoPedido() { const l = ING.slice(0, 7).map((_, i) => i).sort(() => Math.random() - .5).slice(0, 2 + (Math.random() < .5)); return { molho: Math.random() * 2 | 0, itens: l.map(k => [k, 2 + (Math.random() * 4 | 0)]) }; }
  const FAZER = J => [['Montar a minha pizza, 5 moedas', () => { if (J.paga(5)) cozinhar(J); }], ['Fazer um pedido da Nonna e ganhar moedas', () => cozinhar(J, novoPedido())]];

  /* ---------- walls and floor ---------- */
  const tijolo = (r, x, y, w, h) => { r(x, y, w, h, BRICK); for (let b = 0; b < h; b += 6) { r(x, y + b, w, 1, BRICK2); for (let a = (b / 6 % 2) * 6; a < w; a += 12) r(x + a, y + b, 1, Math.min(6, h - b), BRICK2); } const n = seeded(w + 3); for (let i = 0; i < w * h / 190; i++) r(x + (n() * (w - 10) / 12 | 0) * 12 + 1, y + (n() * (h - 6) / 6 | 0) * 6 + 1, 5, 5, i % 2 ? '#c96a42' : '#a04526'); };
  const fundo = (r, w, h) => {
    tijolo(r, 0, 0, 86, h); r(86, 0, w - 86, h, '#f6e0b0'); const n = seeded(9); for (let i = 0; i < 70; i++) r(86 + n() * (w - 96), n() * (h - 30), 4, 1, '#ecd09a'); r(86, h - 26, w - 86, 26, GREEN); for (let x = 90; x < w; x += 14) r(x, h - 22, 9, 17, lit(GREEN, .1)); r(86, h - 28, w - 86, 3, WOOD); r(0, 0, w, 5, DARK);
    // shelf with tins, and garlic and peppers hanging from it
    r(208, 26, 108, 3, WOOD); for (let i = 0; i < 9; i++) { r(211 + i * 11, 15, 8, 11, i % 3 ? RED : GREEN); r(211 + i * 11, 19, 8, 3, CREAM); r(214 + i * 11, 19, 2, 2, i % 3 ? GREEN : RED); } [214, 232, 250, 268, 286, 304].forEach((x, i) => { r(x + 2, 29, 1, 6, DARK); if (i % 2) [35, 39, 43].forEach(y => { r(x, y, 5, 4, CREAM); r(x + 1, y, 1, 3, '#e6d3b0'); }); else [35, 38, 41].forEach((y, k) => { r(x + k % 2, y, 4, 4, RED); r(x + k % 2, y, 1, 3, '#ff7a5a'); }); });
    // chalk board
    r(106, 12, 84, 42, WOOD); r(108, 14, 80, 38, '#26352e'); write(r, 'PIZZAS', 114, 18, 1, GOLD); ['MARGHERITA 6', 'CALABRESA 7', 'QUEIJO 6'].forEach((t, i) => write(r, t, 114, 27 + i * 8, 1, CREAM));
  };
  const lado = (r, w, h) => { // hills with cypresses seen through three arches, and the sign
    r(0, 0, w, h, '#f6e0b0'); r(0, h - 26, w, 26, GREEN); for (let x = 4; x < w; x += 14) r(x, h - 22, 9, 17, lit(GREEN, .1)); r(0, h - 28, w, 3, WOOD); r(0, 0, w, 5, DARK);
    [12, 184].forEach((x, k) => { const W = 40; for (let a = 0; a < W; a++) { const t = Math.round(12 - Math.sqrt(Math.max(0, 1 - ((a - 19.5) / 20) ** 2)) * 10) + 8; r(x + a, t - 2, 1, 2, BRICK); r(x + a, t, 1, 55 - t, '#ffd9a0'); const y = Math.round(38 + Math.sin(a / 9 + k * 2) * 4); r(x + a, y, 1, 55 - y, '#a9b95a'); const z = Math.round(46 + Math.sin(a / 7 + k) * 2); r(x + a, z, 1, 55 - z, '#7f9a42'); } r(x - 2, 18, 2, 37, BRICK); r(x + W, 18, 2, 37, BRICK); r(x - 3, 55, W + 6, 3, BRICK2); [[8, 24, 16], [14, 28, 12], [30, 26, 16]].forEach(([a, y, l]) => { r(x + a, y, 4, l, '#3f6a3a'); r(x + a + 1, y - 3, 2, 3, '#3f6a3a'); }); r(x + 19, 34, 8, 6, CREAM); r(x + 18, 32, 10, 2, RED); });
    r(66, 13, 104, 42, INK); r(68, 15, 100, 38, CREAM); r(68, 15, 33, 4, GREEN); r(135, 15, 33, 4, RED); r(68, 49, 33, 4, GREEN); r(135, 49, 33, 4, RED); write(r, 'FORNO', 98, 22, 2, RED); write(r, 'DA NONNA', 86, 36, 2, GREEN);
  };
  const floor = (x, y) => { const k = grain(Math.floor(x * 8), Math.floor(y * 8)); if (y < 3) return f(x, .5) < .05 || f(y, .5) < .05 ? '#b8a68a' : k < .1 ? '#cdbb9d' : '#d9c8aa'; const a = f(x), b = f(y); if (a < .045 || b < .045) return '#8a4528'; const h = grain(Math.floor(x), Math.floor(y)); return k < .07 ? '#b0603c' : h < .33 ? '#c4744c' : h < .66 ? '#cc7f56' : '#bd6c45'; };

  /* ---------- pieces ---------- */
  const forno = I('pzForno', 1, 0, 4, 2, (on, fr) => [P([0, 0, 0, 4, 2, 84], p => {
    p.box(0, 0, 0, 4, 1.9, 20, BRICK, '#c98a5a'); p.decal([0, 1.91, 20], 'y', art(64, 20, r => { tijolo(r, 0, 0, 64, 20); r(8, 5, 20, 15, INK); r(10, 7, 16, 13, '#2a1712'); [11, 16, 21].forEach((x, i) => { r(x, 13 + i % 2, 5, 5, '#a8673f'); r(x + 1, 14 + i % 2, 3, 3, '#d9a86a'); }); r(36, 6, 20, 11, '#a04526'); }));
    // the dome, with the mouth and the fire
    const [a, b] = p.pt(1.9, 1.0, 20); p.oval(a, b - 10, 46, 25, BRICK2); p.oval(a, b - 14, 44, 27, BRICK); p.oval(a - 6, b - 20, 30, 16, '#c96a42'); const n = seeded(3); for (let i = 0; i < 44; i++) { const t = n() * 6.3, q = Math.sqrt(n()); p.px(a + Math.cos(t) * q * 38, b - 15 + Math.sin(t) * q * 21, 5, 1, i % 3 ? BRICK2 : '#d98a5a'); }
    p.box(1.5, .3, 60, .7, .5, 22, BRICK, '#2a1712'); p.decal([.95, 1.6, 48], 'y', art(32, 30, r => { for (let i = 0; i < 32; i++) { const t = Math.round(15 - Math.sqrt(1 - ((i - 15.5) / 16) ** 2) * 15); r(i, t, 1, 30 - t, '#d9c8aa'); if (i > 2 && i < 29) { const u = Math.round(17 - Math.sqrt(1 - ((i - 15.5) / 13) ** 2) * 13); r(i, u, 1, 30 - u, '#2a1712'); } } for (let i = 0; i < 11; i++) { const h = 7 + (i * 5 + fr * 3) % 7; r(5 + i * 2, 28 - h, 2, h, '#d9481f'); r(5 + i * 2, 28 - (h * .6 | 0), 2, h * .6 | 0, '#ff9a3c'); r(5 + i * 2, 26, 2, 2, '#ffe08a'); } r(10, 23, 12, 3, INK); r(11, 22, 10, 3, '#e8b563'); r(12, 22, 8, 2, RED); r(14, 22, 2, 1, '#ffe08a'); }));
  })], { label: 'Forno a lenha', verb: 'Fazer pizza', always: true, anim: 4, use: [[1, 2, 'ny'], [2, 2, 'ny'], [3, 2, 'ny'], [4, 2, 'ny']], acoes: FAZER });
  const bancada = counter('pzBancada', 5, 3, 8, { col: WOOD, top: '#f1ece2', trim: GOLD, tall: 12, front: (r, w, h) => { for (let x = 0; x < w; x += 8) r(x, 0, 1, h, '#7a3e28'); r(34, 3, 60, 9, GREEN); write(r, 'MONTE A SUA', 42, 5, 1, CREAM); }, on: p => {
    { const [a, b] = p.pt(1.1, .5, 20); pizza(p.g, [0, 1, 55, [0, -40, -20, 3, 30, 10, 0, 10, 45, 3, -10, -50, 0, 50, -30]], a, b - 1, 15, .5, true); } { const [a, b] = p.pt(6.9, .5, 20); p.oval(a, b, 14, 7, '#e6d3b0'); p.oval(a, b - 1, 13, 6, '#f5e6c4'); p.px(a - 16, b + 3, 14, 3, '#c98a5a'); }
    ING.forEach(([, , , k], i) => { const x = 2.2 + i * .52; p.cyl(x, .5, 20, 6, 4, '#ffffff', dim(k, .2)); const [a, b] = p.pt(x, .5, 25); p.px(a - 3, b - 1, 3, 2, k); p.px(a + 1, b, 2, 2, lit(k, .3)); p.px(a - 1, b - 3, 3, 2, lit(k, .2)); });
  } }, { label: 'Bancada de montar pizza', verb: 'Fazer pizza', use: [[6, 4, 'ny'], [8, 4, 'ny'], [10, 4, 'ny'], [12, 4, 'ny'], [5, 4, 'ny']], acoes: FAZER });
  const caixa = counter('pzCaixa', 14, 3, 4, { col: RED, top: '#f1ece2', trim: GOLD, tall: 14, front: (r, w) => { for (let x = 0; x < w; x += 12) r(x, 0, 6, 17, '#a82a24'); }, on: p => { p.box(.4, .3, 20, .8, .36, 3, INK); p.box(.45, .36, 23, .7, .14, 9, INK, '#565b66'); p.decal([.55, .51, 31], 'y', art(9, 6, r => r(0, 0, 9, 6, '#8fe0d0'))); for (let i = 0; i < 4; i++) p.box(2.2, .2, 20 + i * 2, .75, .62, 2, i % 2 ? '#f1ece2' : '#e0cfae'); const [a, b] = p.pt(2.58, .5, 28); p.px(a - 3, b - 1, 6, 2, RED); p.cyl(3.5, .5, 20, 3, 7, GREEN); } },
  { label: 'Caixa da pizzaria', verb: 'Pedir', use: [[14, 4, 'ny'], [15, 4, 'ny'], [16, 4, 'ny'], [17, 4, 'ny']], loja: [{ nome: 'Fatia de margherita', preco: 6, tipo: 'pizza', frase: 'Simples e perfeita.' }, { nome: 'Fatia de calabresa', preco: 7, tipo: 'pizza', frase: 'Com cebola, por favor!' }, { nome: 'Fatia de quatro queijos', preco: 6, tipo: 'pizza', frase: 'Contei cinco queijos. Melhor ainda.' }, { nome: 'Pizza de chocolate', preco: 7, tipo: 'bolo', frase: 'Sobremesa também é pizza.' }] });
  const barril = I('pzBarril', 14, 0, 3, 1, () => [P([0, 0, 0, 3, .9, 52], p => { p.box(0, .05, 0, 3, .8, 6, DARK); [[.5, 6], [1.5, 6], [2.5, 6], [1, 26], [2, 26]].forEach(([x, z], i) => { const [a, b] = p.pt(x, .88, z + 10); p.oval(a + 6, b - 3, 10, 11, '#6d3a24'); p.oval(a, b, 10, 11, DARK); p.oval(a, b, 9, 10, '#a8673f'); [-5, 0, 5].forEach(y => p.px(a - 8, b + y, 16, 1, WOOD)); p.oval(a, b, 3, 3, ['#6f479f', GOLD, '#6f479f', RED, GOLD][i]); p.px(a - 1, b + 4, 2, 4, GOLD); p.px(a - 2, b + 6, 4, 1, GOLD); }); })], { label: 'Barris de suco', verb: 'Encher o copo', use: [[14, 1, 'ny'], [15, 1, 'ny'], [16, 1, 'ny']], loja: [{ nome: 'Suco de uva', preco: 3, tipo: 'refri', frase: 'Da parreira da Nonna!' }, { nome: 'Refrigerante de laranja', preco: 3, tipo: 'refri', frase: 'Borbulhou até o nariz.' }, { nome: 'Limonada siciliana', preco: 4, tipo: 'refri', frase: 'Azeda e boa.' }] });
  // tablecloth in red and white squares
  const pano = (p, w, d, z, alt) => { for (let i = 0; i < w * 4; i++) for (let j = 0; j < d * 4; j++) p.flat(.04 + i * (w - .08) / (w * 4), .04 + j * (d - .08) / (d * 4), (w - .08) / (w * 4), (d - .08) / (d * 4), z, (i + j) % 2 ? RED : CREAM); [['y', w], ['x', d]].forEach(([s, l]) => { const W = Math.round((l - .08) * 16); p.decal(s === 'y' ? [.04, d - .04, z] : [w - .04, .04, z], s, art(W, alt, r => { for (let x = 0; x < W; x += 4) for (let y = 0; y < alt; y += 4) r(x, y, 4, 4, (x + y) / 4 % 2 ? dim(CREAM, s === 'x' ? .16 : 0) : dim(RED, s === 'x' ? .24 : .05)); })); }); };
  const vela = (p, x, y, z, fr) => { p.cyl(x, y, z, 3, 7, GREEN); const [a, b] = p.pt(x, y, z + 7); p.px(a - 1, b - 5, 2, 5, CREAM); p.px(a - 1, b - 8 - fr % 2, 2, 3, '#ffb03a'); p.px(a, b - 7, 1, 1, '#fff6c9'); };
  const mesa = (i, x, y, com) => [I('pzMesa' + i, x, y, 1, 1, (on, fr) => [P([.04, .04, 0, .92, .92, 26], p => { p.box(.4, .4, 0, .2, .2, 14, DARK); pano(p, 1, 1, 16, 9); if (com) { const [a, b] = p.pt(.5, .5, 17); p.oval(a, b, 11, 5, ST); pizza(p.g, com, a, b - 1, 9, .5, true); } else vela(p, .5, .5, 16, fr); })], { always: true, anim: 2 }), CHAIR(`pzC${i}a`, x - 1, y, 'px', GREEN, WOOD), CHAIR(`pzC${i}b`, x + 1, y, 'nx', GREEN, WOOD)];
  const familia = [I('pzLonga', 13, 11, 4, 1, (on, fr) => [P([.04, .04, 0, 3.92, .92, 28], p => { [[.2, .2], [3.6, .2], [.2, .7], [3.6, .7]].forEach(([a, b]) => p.box(a, b, 0, .16, .16, 14, DARK)); pano(p, 4, 1, 16, 8); [[.7, [0, 1, 60, [4, -40, 0, 4, 30, -30, 4, 20, 40, 5, 0, 0, 1, -10, -50]]], [3.2, [1, 1, 50, [2, -30, 10, 2, 30, 20, 6, 0, -40, 6, 10, 10, 3, -40, -30]]]].forEach(([x, z]) => { const [a, b] = p.pt(x, .5, 17); p.oval(a, b, 14, 7, ST); pizza(p.g, z, a, b - 1, 12, .5, true); }); vela(p, 1.95, .5, 16, fr); [[1.4, .75], [2.5, .25]].forEach(([x, y]) => p.cyl(x, y, 16, 2, 6, '#6f479f', '#8a5a9e')); })], { always: true, anim: 2 }), ...[13, 14, 15, 16].flatMap((x, i) => [CHAIR('pzLa' + i, x, 10, 'py', i % 2 ? RED : GREEN, WOOD), CHAIR('pzLb' + i, x, 12, 'ny', i % 2 ? GREEN : RED, WOOD)])];
  // music box: a little tarantella written for the game, on a crank
  let tocando = 0; const NOTAS = [[0, 659], [1, 784], [2, 880], [3, 784], [4, 659], [5, 587], [6, 523], [7, 587], [8, 659], [9, 494], [11, 494], [12, 523], [13, 659], [14, 784], [15, 698], [16, 587], [17, 494], [18, 523], [19, 440], [21, 440]];
  const realejo = I('pzRealejo', 0, 11, 1, 2, (on, fr) => [P([.05, .1, 0, .85, 1.8, 48], p => { [.35, 1.55].forEach(y => { const [a, b] = p.pt(.9, y, 6); p.oval(a, b, 6, 7, INK); p.oval(a, b, 5, 6, GOLD); p.oval(a, b, 2, 2, INK); }); p.box(.05, .15, 8, .8, 1.7, 24, RED, GOLD); p.decal([.86, .15, 31], 'x', art(27, 22, r => { r(0, 0, 27, 22, RED); r(1, 1, 25, 20, '#8f221d'); for (let i = 0; i < 6; i++) { const h = 14 - Math.abs(i - 2.5) * 2; r(3 + i * 4, 18 - h, 3, h, GOLD); r(3 + i * 4, 18 - h, 1, h, '#ffe9a8'); r(4 + i * 4, 14, 1, 2, INK); } })); const [a, b] = p.pt(.45, 1, 32), s = [0, 1, 0, -1][fr]; p.px(a - 1, b - 12, 2, 12, WOOD); p.fill([[a - 14 + s, b - 10], [a + 14 + s, b - 10], [a, b - 18]], GREEN); [-10, 0, 10].forEach(x => p.px(a + x + s - 1, b - 10, 3, 3, CREAM)); })], { label: 'Realejo', verb: 'Girar a manivela', always: true, anim: 4, use: [[1, 11, 'nx'], [1, 12, 'nx']], acoes: J => [['Tocar uma tarantela', () => { const t = performance.now(); if (t < tocando) return J.diz('Já está tocando! Bate palma no ritmo.'); tocando = t + 8200; J.diz('La la lá, la la laaaá!'); [0, 1].forEach(v => NOTAS.forEach(([i, h]) => { const em = (i + v * 22) * .18; J.bip(h, .16, 'square', .025, em); if (i % 3 === 0) J.bip(h / 4, .12, 'triangle', .05, em); })); }]] });
  const lenha = I('pzLenha', 0, 3, 1, 2, () => [P([.05, .1, 0, .85, 1.8, 26], p => { for (let z = 0; z < 4; z++) for (let i = 0; i < 5 - z; i++) { const [a, b] = p.pt(.88, .35 + i * .34 + z * .17, 3 + z * 6); p.box(.1, .2 + i * .34 + z * .17, z * 6, .75, .3, 5, WOOD); p.oval(a, b - 1, 3, 3, DARK); p.oval(a, b - 1, 2, 2, '#d9a86a'); } })]);
  const parreira = I('pzParreira', 18, 5, 2, 3, () => [P([.05, .05, 0, .2, .2, 74], p => p.box(.05, .05, 0, .16, .16, 72, WOOD)), P([1.75, .05, 0, .2, .2, 74], p => p.box(1.78, .05, 0, .16, .16, 72, WOOD)), P([.05, 2.75, 0, .2, .2, 74], p => p.box(.05, 2.78, 0, .16, .16, 72, WOOD)), P([1.75, 2.75, 0, .2, .2, 74], p => p.box(1.78, 2.78, 0, .16, .16, 72, WOOD)), P([-.1, -.1, 58, 2.2, 3.2, 30], p => {
    const n = seeded(12); for (let i = 0; i < 5; i++) p.box(0, .1 + i * .68, 72, 2, .12, 3, WOOD); const l = []; for (let i = 0; i < 70; i++) l.push([n() * 2, n() * 3, n()]); l.sort((a, b) => a[0] + a[1] - b[0] - b[1]).forEach(([x, y, k]) => { const [a, b] = p.pt(x, y, 75); if (k < .16) { for (let j = 0; j < 7; j++) p.oval(a + [-2, 1, 4, -1, 2, 0, 1][j], b + [4, 4, 4, 7, 7, 10, 12][j], 2, 2, j % 2 ? '#6f479f' : '#8a5fc0'); } else { p.oval(a, b, 5, 3, k < .5 ? '#3f7a4f' : '#558f5a'); p.px(a - 2, b - 2, 3, 1, '#8bc46a'); } }); })], { noSolid: true, noShadow: true });
  const items = [forno, bancada, caixa, barril, realejo, lenha, ...mesa(0, 5, 7, [0, 1, 55, [0, -30, 0, 3, 30, 20, 0, 20, -40]]), ...mesa(1, 9, 7), ...mesa(2, 4, 11), ...mesa(3, 8, 11, [0, 1, 60, [4, -40, 0, 4, 30, 30, 1, 0, -40]]), ...familia,
    I('pzNamoro', 18, 6, 2, 1, (on, fr) => [P([.1, .1, 0, 1.8, .8, 26], p => { [[.2, .2], [1.6, .6]].forEach(([a, b]) => p.box(a, b, 0, .14, .14, 14, DARK)); pano(p, 2, 1, 16, 7); vela(p, 1, .5, 16, fr); })], { always: true, anim: 2 }), CHAIR('pzNa', 18, 5, 'py', RED, WOOD), CHAIR('pzNb', 19, 7, 'ny', RED, WOOD), parreira,
    I('pzVaso1', 0, 14, 1, 1, () => plant(RED, true)), I('pzVaso2', 19, 14, 1, 1, () => plant(GREEN, true)), I('pzVaso3', 0, 6, 1, 1, () => plant(GOLD))];

  const gente = [
    { id: 'pzNonna', nome: 'Nonna Pina', rota: [[7, 2, 26, 'sw'], [3, 2, 14, 'ne'], [10, 2, 18, 'sw']], look: { age: 'velho', height: 'S', weight: 'L', skin: '#ffdcc0', hair: 'coque', hairColor: '#eceff1', face: 'redondos', glassesColor: '#d9a832', top: 'macacao', topColor: '#cf4632', bottom: 'longa', bottomColor: '#2f3448', shoe: 'classico', shoes: '#80553a' }, falas: { oi: ['Ciao, amore! Está magrinho, vem comer.', 'Buongiorno! Lave as mãos e venha montar a sua.'], papo: ['Massa se abre com carinho e braço forte.', 'O forno está aceso desde 1962. Ninguém achou o botão.', 'Quem faz os meus pedidos direitinho ganha moedas.', 'Abacaxi na pizza? Eu perdoo, mas não esqueço.'], sozinho: ['Mamma mia, que calor!', 'Mais lenha no forno!', 'Quem quer borda recheada?'] } },
    { id: 'pzBeto', nome: 'Beto', ritmo: 1, rota: [[15, 2, 14, 'sw'], [13, 5, 4, 's'], [12, 9, 7, 'e'], [7, 9, 7, 'sw'], [2, 9, 5, 'nw'], [6, 5, 5, 'ne']], look: { age: 'adulto', height: 'L', skin: '#b87346', hair: 'topete', hairColor: '#2b2230', beard: 'bigode', top: 'social', topColor: '#fbfcff', bottomColor: '#23262e', shoe: 'classico', shoes: '#23262e' }, falas: { oi: ['Mesa para quantos?', 'Boa! Hoje a de calabresa está um espetáculo.'], papo: ['Já equilibrei sete pizzas. Caíram oito. Não me pergunte.', 'Embaixo da parreira é a mesa mais romântica. Vive reservada.', 'O realejo só toca uma música. Mas toca com amor.'], sozinho: ['Olha a pizza passando!', 'Quem pediu borda extra?', 'Com licença, está quente!'] } },
    { id: 'pzDavi', nome: 'Davi', banco: ['pzLa1', 0], look: { age: 'crianca', skin: '#f3bd94', hair: 'espetado', hairColor: '#5a3524', head: 'bone', headColor: '#4f9e5e', top: 'time', topColor: '#cf4632', bottom: 'bermuda', bottomColor: '#2f3448', shoe: 'skate' }, falas: { oi: ['Oi! Eu já comi quatro fatias!', 'Quer minha borda?'], papo: ['Minha pizza tinha carinha. Eu comi a carinha.', 'Se tirar a azeitona dá para jogar na irmã.', 'Quando eu crescer vou ser forno.'], sozinho: ['Mãe, mais uma!', 'Olha como puxa o queijo!', 'Tô cheio. Mentira, não tô.'] } },
    { id: 'pzHelena', nome: 'Helena', banco: ['pzLb2', 0], look: { age: 'adulto', skin: '#dc9c6c', hair: 'ondulado', hairColor: '#5a3524', face: 'nada', head: 'oculos', headColor: '#1f2433', top: 'jaqueta', topColor: '#3d68b2', bottomColor: '#35557a', shoe: 'bota' }, falas: { oi: ['Oi! Senta com a gente, cabe mais um.', 'Olá! Não liga para o Davi.'], papo: ['A gente vem toda quarta. E quinta. E sexta também.', 'Eu ia pedir salada. Aí senti o cheiro.', 'O segredo é tirar do forno quando a borda doura. A Nonna me contou.'], sozinho: ['Davi, guardanapo!', 'Que dia bom.', 'Só mais um pedacinho.'] } }
  ];

  /* ---------- in the hand: a slice disappears every 20 s ---------- */
  function sobre(g, J) {
    const uma = (z, x, y, dir, resta) => { const [a, b] = J.tela(x + .5, y + .5), k = { n: -9, ne: -9, nw: 9, w: -10, sw: -10 }[dir] ?? 10, X = a + k, Y = b - 17; g.fillStyle = INK; g.fillRect(X - 13, Y + 3, 26, 3); g.fillStyle = ST; g.fillRect(X - 12, Y + 4, 24, 1); g.save(); if (resta < 6) { g.beginPath(); g.moveTo(X, Y); g.ellipse(X, Y, 16, 9, 0, 0, Math.PI * 2 * resta / 6); g.closePath(); g.clip(); } pizza(g, z, X, Y, 11, .5, true); g.restore(); };
    J.outros().forEach(o => { if (valida(o.dados?.z)) uma(o.dados.z, o.x, o.y, o.dir, 6); }); if (minha) uma(minha, J.x, J.y, J.eu.dir, 6 - Math.floor((performance.now() - mordida) / 20000));
  }
  const usaMao = J => { if (!minha) return false; J.usa('mordidas'); mordida -= 20000; J.diz(J.sorteia(['Olha o queijo esticando!', 'Nhac!', 'Que borda!'])); return true; };
  const passo = J => { if (!minha) return; if (J.eu.cup) J.solta(); if (performance.now() - mordida > 119000) { minha = null; J.conta('pizza', 6); J.divulga(null); J.diz('Acabou! Lambi até o prato.'); } };
  sala({ n: N, pre: 'Pz', nome: 'Pizzaria Forno da Nonna', w: 20, d: 15, porta: 9, fundo, lado, tapete: [DARK, GREEN, RED], slab: ['#4a2716', '#9c5a3c'], floor, items, gente, sobre, passo, usaMao, saiu: J => { if (minha) { minha = null; J.segura('pizza', 30000); } },
    lamps: [[2.5, 2, 110], [7, 2, 90], [11, 2, 90], [16, 2, 90], [5, 7, 85], [9, 7, 85], [4, 11, 85], [8, 11, 85], [15, 11, 110], [19, 6, 80], [12, 6, 80], [1, 12, 65]] });
})();
}
