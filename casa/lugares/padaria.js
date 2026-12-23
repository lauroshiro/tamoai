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
/* Padaria Trigo Dourado (ilha 20). A fornada de pão de queijo segue o relógio comum: 55 s assando, 25 s saindo do forno, igual para todos. */
(() => {
  const { I, P, CHAIR, plant, art, lit, dim, seeded, INK } = Casa.kit, { f, grain, write, sala, counter, janela, poste, roundTable, stool, el, botao, tela, laco } = Mobilia;
  const N = 20, WOOD = '#a8673f', DARK = '#6d3a24', TERRA = '#c8714a', CREAM = '#fff3dc', BLUE = '#3f6fa8', GOLD = '#f0b93a', GREEN = '#4f6b4a', ST = '#b9c0c6';
  const CICLO = 80, ASSA = 55, fase = () => Date.now() / 1000 % CICLO, pronto = () => fase() >= ASSA;

  /* ---------- breads, drawn on the screen around (a, b) ---------- */
  const PAES = {
    frances: (p, a, b) => { p.oval(a, b - 2, 5, 3, '#c47d30'); p.oval(a, b - 3, 4, 2, '#e8a54c'); p.px(a - 2, b - 4, 4, 1, '#fff1c4'); },
    queijo: (p, a, b) => { p.oval(a, b - 2, 3, 3, '#dda83c'); p.oval(a, b - 3, 3, 2, '#f7dc96'); p.px(a - 1, b - 3, 1, 1, '#c98a3c'); },
    baguete: (p, a, b) => { p.px(a - 2, b - 15, 4, 15, '#c47d30'); p.px(a - 2, b - 15, 2, 15, '#e8a54c'); [3, 7, 11].forEach(z => p.px(a - 2, b - z, 4, 1, '#fff1c4')); },
    sonho: (p, a, b) => { p.oval(a, b - 2, 5, 3, '#b87333'); p.px(a - 4, b - 3, 8, 1, '#fff6c9'); p.oval(a, b - 4, 4, 2, '#e8a54c'); p.px(a - 2, b - 6, 4, 1, '#ffffff'); },
    bolo: (p, a, b) => { p.oval(a, b - 1, 7, 3, '#dfe4e7'); p.px(a - 6, b - 8, 12, 7, '#8a4a2e'); p.oval(a, b - 8, 6, 3, '#6b3a22'); p.px(a - 6, b - 5, 12, 1, CREAM); p.oval(a, b - 9, 2, 1, '#e2453a'); },
    rosca: (p, a, b) => { p.oval(a, b - 2, 6, 3, '#c47d30'); p.oval(a, b - 3, 5, 2, '#e8a54c'); p.oval(a, b - 3, 2, 1, '#7a4128'); p.px(a - 4, b - 4, 1, 1, '#e2453a'); p.px(a + 3, b - 3, 1, 1, '#7bbf4f'); }
  };
  const lay = (p, x, y, z, w, d, kind, seed = 1) => { const n = seeded(seed * 31 + 7), l = []; for (let i = 0; i < w * d * 9; i++) l.push([x + n() * w, y + n() * d]); l.sort((q, r) => q[0] + q[1] - r[0] - r[1]).forEach(([q, r]) => PAES[kind](p, ...p.pt(q, r, z))); };

  const fundo = (r, w, h) => {
    r(0, 0, w, h, '#f6e6c8'); for (let x = 0; x < w; x += 24) for (let y = 10; y < 40; y += 12) r(x + (y % 24 ? 0 : 12), y, 2, 2, '#ead2a4');
    // blue and white tiles, 8 px each
    for (let x = 0; x < w; x += 8) for (let y = 44; y < h; y += 8) { r(x, y, 8, 8, '#f4f1ea'); r(x, y, 8, 1, '#d5dbe2'); r(x, y, 1, 8, '#d5dbe2'); if ((x + y) / 8 % 2) { r(x + 3, y + 2, 2, 5, BLUE); r(x + 2, y + 3, 4, 3, BLUE); r(x + 3, y + 4, 2, 1, '#f4f1ea'); } else { r(x + 1, y + 1, 2, 2, '#8fb0d6'); r(x + 6, y + 6, 2, 2, '#8fb0d6'); } }
    r(0, 42, w, 3, WOOD); r(0, 0, w, 5, DARK); r(0, 5, w, 1, GOLD);
    // chalk board over the coffee corner
    r(214, 9, 78, 32, DARK); r(216, 11, 74, 28, '#2d4038'); write(r, 'CAFES', 220, 12, 1, GOLD); ['EXPRESSO 3', 'PINGADO 3', 'CAPPUCCINO 5'].forEach((t, i) => write(r, t, 220, 20 + i * 7, 1, CREAM));
  };
  const lado = (r, w, h) => {
    r(0, 0, w, h, '#f6e6c8'); for (let x = 0; x < w; x += 24) for (let y = 10; y < 52; y += 12) r(x + (y % 24 ? 0 : 12), y, 2, 2, '#ead2a4'); r(0, h - 28, w, 28, GREEN); for (let x = 3; x < w; x += 14) { r(x, h - 24, 9, 18, lit(GREEN, .1)); r(x, h - 24, 9, 1, dim(GREEN)); } r(0, h - 30, w, 3, WOOD); r(0, 0, w, 5, DARK); r(0, 5, w, 1, GOLD);
    [16, 154].forEach(x => janela(r, x, 13, 44, 36, WOOD, (r, a, b, c, d) => { r(a, b + d - 12, c, 12, '#8bc46a'); r(a + 6, b + d - 20, 10, 12, '#558f5a'); r(a + 26, b + d - 24, 12, 16, TERRA); r(a + 24, b + d - 27, 16, 4, DARK); }));
    // wooden sign with an ear of wheat on each side
    r(66, 12, 80, 34, INK); r(68, 14, 76, 30, WOOD); [19, 27, 35].forEach(y => r(68, y, 76, 1, '#8a4a2e')); write(r, 'TRIGO', 87, 18, 2, CREAM); write(r, 'DOURADO', 79, 31, 2, GOLD);
  };
  const floor = (x, y) => {
    const k = grain(Math.floor(x * 8), Math.floor(y * 8)); if (y < 3) return f(x, .5) < .05 || f(y, .5) < .05 ? '#c9b99c' : k < .1 ? '#dccdb0' : '#e6d8bd';
    const a = Math.floor(x + y), b = Math.floor(x - y + 50), u = f(x + y), v = f(x - y + 50); return u < .06 || v < .06 ? '#a4573a' : [TERRA, '#cf7d55', '#c06a43'][(a * 3 + b * 5) % 3 | 0] === undefined ? TERRA : k < .06 ? '#b9623d' : [TERRA, '#cf7d55', '#c06a43'][(a * 3 + b * 5) % 3];
  };

  /* ---------- the oven: `on` says how far the batch is ("0".."3" browning, "p" out of the oven) ---------- */
  const forno = I('pdForno', 1, 0, 3, 1, (on, fr) => [P([0, 0, 0, 3, .95, 62], p => {
    const q = on || '0', out = q === 'p'; p.box(0, 0, 0, 3, .9, 46, '#b5532f'); p.decal([0, .91, 46], 'y', art(48, 46, r => {
      r(0, 0, 48, 46, '#b5532f'); for (let y = 0; y < 46; y += 5) { r(0, y, 48, 1, '#8c3d22'); for (let x = (y / 5 % 2) * 5; x < 48; x += 10) r(x, y, 1, 5, '#8c3d22'); }
      r(5, 6, 38, 24, INK); r(7, 8, 34, 20, out ? '#4a2716' : ['#7a3418', '#8a3c18', '#9a4618', '#aa5218'][q]); if (!out) { [10, 18, 26, 34].forEach((x, i) => r(x, 25 - (fr + i) % 3, 4, 3 + (fr + i) % 3, '#ff9a3c')); }
      r(7, 19, 34, 1, ST); if (!out) for (let i = 0; i < 7; i++) { const c = ['#f7e7c0', '#f2d58e', '#eabf60', '#dda83c'][q]; r(9 + i * 5, 15 - Math.min(+q, 2), 4, 4 + Math.min(+q, 2), c); r(9 + i * 5, 15 - Math.min(+q, 2), 4, 1, lit(c, .4)); }
      r(8, 9, 2, 12, 'rgba(255,255,255,.35)'); r(12, 32, 24, 2, ST); r(6, 37, 14, 6, INK); r(7, 38, 12, 4, out ? '#67c25a' : '#e2453a'); r(24, 38, 3, 3, GOLD); r(30, 38, 3, 3, CREAM); r(36, 38, 3, 3, CREAM);
    })); p.box(-.02, 0, 46, 3.04, .95, 3, '#8a4a2e', WOOD); p.box(1.1, .1, 49, .8, .5, 13, '#b5532f', '#4a2716');
    if (out) { p.box(.3, .3, 49, 0, 0, 0, INK); p.box(.15, .3, 49, .9, .6, 1, ST); for (let i = 0; i < 8; i++) PAES.queijo(p, ...p.pt(.28 + (i % 4) * .2, .42 + (i >> 2) * .28, 50)); }
  }), ...(on === 'p' ? [P([.2, .95, 14, 2.6, .5, 40], p => { // the tray that has just come out, steaming
    p.box(.2, .95, 14, 2.6, .5, 1, '#6d757d', ST); for (let i = 0; i < 18; i++) PAES.queijo(p, ...p.pt(.34 + (i % 9) * .28, 1.06 + (i / 9 | 0) * .24, 15)); for (let i = 0; i < 5; i++) { const e = f(fr / 4 + i * .27), [a, b] = p.pt(.5 + i * .5, 1.2, 24 + e * 18); p.px(a + (e * 4 | 0) % 2 * 2, b, 2, 4, '#ffffff'); }
  })] : [P([.2, .95, 14, .01, .01, .01], () => {})])], { label: 'Forno de pão de queijo', verb: 'Ver a fornada', always: true, anim: 4, mostra: () => pronto() ? 'p' : String(Math.min(3, fase() / ASSA * 4 | 0)), use: [[1, 2, 'ny'], [2, 2, 'ny'], [3, 2, 'ny']],
    acoes: J => pronto() ? [['Pegar um quentinho, 2 moedas', () => { if (!pronto()) return J.diz('A fornada acabou! Já tem outra assando.'); if (J.paga(2)) { J.segura('paodequeijo', 45000); J.diz('Uiii, tá pelando! Mas que delícia.'); } }], ['Sentir o cheirinho', () => J.diz('Aaah… cheiro de casa de vó.')]] : [['Espiar o forno', () => J.diz(pronto() ? 'Saiu agora!' : ['Ainda está branquinho.', 'Começou a crescer!', 'Está ficando dourado…', 'Quase, quase!'][Math.min(3, fase() / ASSA * 4 | 0)] + ' Faltam ' + Math.ceil(ASSA - fase()) + ' segundos.')]] });

  /* ---------- rolling dough balls: tap when the ball fills the ring ---------- */
  function enrolar(J) {
    const c = tela(240, 150, 480, () => tap()), g = c.getContext('2d'), info = el('p', { style: 'margin:0 0 8px;min-height:3em', ariaLive: 'polite' }, 'Toque quando a bolinha encher o círculo dourado. São 6 bolinhas.'), bt = botao('Enrolar!', () => tap(), { className: 'vai', style: 'width:100%;min-height:56px;margin-top:10px;font-size:20px' });
    let i = 0, r = 6, v = 26, got = [], wait = 0, alvo = 26, fim = false;
    const p = new Casa.Pen(c, 0, 0), ball = (x, y, R) => { p.oval(x, y + 2, R, R, '#c98a3c'); p.oval(x, y, R, R, '#f7dc96'); p.oval(x - R * .3, y - R * .35, Math.max(1, R * .4), Math.max(1, R * .3), '#fff1c4'); };
    function tap() { if (fim || wait > 0) return; const d = Math.abs(r - alvo), n = d < 1.8 ? 2 : d < 4.5 ? 1 : 0; got.push([n, r]); J.bip([200, 520, 780][n], .1); info.textContent = ['Ih, ficou ' + (r < alvo ? 'pequena' : 'um planeta') + '.', 'Boa! Essa vai para o tabuleiro.', 'Perfeita! A Zulmira ficou orgulhosa.'][n]; wait = .7; }
    function end() { fim = true; const s = got.reduce((a, q) => a + q[0], 0), m = Math.max(1, Math.round(s * .55)), best = J.recorde('padaria', s); J.ganha(m); info.textContent = `${s} de 12 pontos. Você ganhou ${m} ${m === 1 ? 'moeda' : 'moedas'}! Seu recorde é ${best}.`; bt.textContent = 'Enrolar outra fornada'; bt.onclick = () => { fechar(); enrolar(J); }; }
    const stop = laco(dt => {
      if (!fim) { if (wait > 0) { wait -= dt; if (wait <= 0) { i++; r = 6; alvo = 20 + Math.random() * 12; v = 24 + i * 6; if (i > 5) end(); } } else { r += v * dt; if (r > 40) tap(); } }
      p.px(0, 0, 240, 150, '#e9dcc0'); for (let y = 0; y < 150; y += 15) p.px(0, y, 240, 1, '#dccdb0'); p.oval(150, 74, 60, 56, '#fffaf0'); p.px(14, 14, 60, 122, ST); p.px(17, 17, 54, 116, '#8d959d'); got.forEach(([n, R], k) => { ball(31 + (k % 2) * 26, 36 + (k >> 1) * 38, Math.min(12, R * .4)); if (n === 2) p.px(36 + (k % 2) * 26, 24 + (k >> 1) * 38, 3, 3, GOLD); });
      if (!fim) { p.oval(150, 74, Math.round(alvo + 3), Math.round(alvo + 3), GOLD); p.oval(150, 74, Math.round(alvo), Math.round(alvo), '#fffaf0'); ball(150, 74, Math.max(3, Math.round(r))); }
    });
    const fechar = J.painel('Enrolar pão de queijo', el('div', {}, info, c, bt), { aoFechar: stop });
  }
  const mesa = I('pdMassa', 5, 0, 3, 1, () => [P([0, 0, 0, 3, .9, 30], p => { [[.05, .08], [2.8, .08], [.05, .74], [2.8, .74]].forEach(([x, y]) => p.box(x, y, 0, .14, .12, 14, DARK)); p.box(0, 0, 14, 3, .9, 3, WOOD, '#e9c89a'); p.flat(.3, .2, 1.4, .5, 17, '#fffaf0'); const [a, b] = p.pt(.8, .45, 17); p.oval(a, b - 2, 11, 6, '#f2dcae'); p.oval(a - 1, b - 4, 9, 4, '#fbeccb'); for (let i = 0; i < 6; i++) PAES.queijo(p, ...p.pt(1.75 + (i % 3) * .22, .3 + (i / 3 | 0) * .26, 17)); p.box(2.5, .2, 17, .4, .4, 8, '#fff6e0'); const [c, d] = p.pt(1.4, .75, 18); for (let i = 0; i < 18; i++) p.px(c - 9 + i, d - 2 + (i >> 1), 2, 4, i < 3 || i > 14 ? DARK : '#c98a5a'); })], { label: 'Mesa da massa', verb: 'Enrolar pão de queijo', use: [[5, 1, 'ny'], [6, 1, 'ny'], [7, 1, 'ny']], acoes: J => [['Enrolar pão de queijo e ganhar moedas', () => enrolar(J)]] });

  /* ---------- shelves, coffee and counter ---------- */
  const estante = I('pdPaes', 8, 0, 4, 1, () => [P([0, 0, 0, 4, .8, 74], p => { p.box(0, 0, 0, 4, .8, 6, DARK); p.box(0, 0, 6, 4, .1, 62, '#8a4a2e'); [['baguete', 8], ['frances', 26], ['rosca', 40], ['sonho', 54]].forEach(([k, z], i) => { p.box(.04, .08, z - 2, 3.92, .66, 2, WOOD); lay(p, .2, .2, z, 3.6, .4, k, i + 2); p.quad([[.04, .75, z], [3.96, .75, z], [3.96, .75, z + 2], [.04, .75, z + 2]], '#8a4a2e'); }); p.box(0, 0, 6, .08, .8, 62, DARK); p.box(3.92, 0, 6, .08, .8, 62, DARK); p.box(0, 0, 68, 4, .8, 3, DARK, WOOD); })], { label: 'Prateleira de pães', verb: 'Escolher', use: [[8, 1, 'ny'], [9, 1, 'ny'], [10, 1, 'ny'], [11, 1, 'ny']], loja: [{ nome: 'Pão francês', preco: 1, tipo: 'pao', frase: 'Croc! Ainda morninho.' }, { nome: 'Rosca doce', preco: 4, tipo: 'biscoito', frase: 'Com açúcar por cima.' }, { nome: 'Sonho de creme', preco: 5, tipo: 'bolo', frase: 'Creme até no nariz.' }] });
  const CAFES = [{ nome: 'Expresso', preco: 3, tipo: 'cafe', frase: 'Forte! Acordou até o dedão.' }, { nome: 'Pingado', preco: 3, tipo: 'cafe', frase: 'No copinho, como manda a lei.' }, { nome: 'Cappuccino', preco: 5, tipo: 'chocolate', frase: 'Bigode de espuma garantido.' }, { nome: 'Chocolate quente', preco: 5, tipo: 'chocolate', frase: 'Um abraço dentro da xícara.' }];
  const cafe = I('pdCafe', 13, 0, 4, 1, (on, fr) => [P([0, 0, 0, 4, .9, 48], p => {
    p.box(0, 0, 0, 4, .88, 16, GREEN); p.decal([0, .89, 16], 'y', art(64, 16, r => { r(0, 0, 64, 16, GREEN); [2, 18, 34, 50].forEach(x => { r(x, 2, 12, 11, lit(GREEN, .1)); r(x + 5, 6, 3, 1, GOLD); }); })); p.box(-.02, 0, 16, 4.04, .92, 2, CREAM);
    p.box(.5, .1, 18, 2, .6, 20, '#c0392f', '#e2453a'); p.decal([.52, .71, 37], 'y', art(31, 18, r => { r(0, 0, 31, 18, '#c0392f'); r(0, 0, 31, 3, GOLD); r(3, 5, 5, 5, CREAM); r(5, 6, 1, 3, INK); r(12, 5, 3, 3, GOLD); r(17, 5, 3, 3, GOLD); [7, 19].forEach(x => { r(x, 10, 7, 3, INK); r(x + 3, 13, 1, 3, (fr & 1) ? '#6b4a32' : '#8a5a3a'); r(x + 1, 15, 5, 3, '#fffaf0'); }); })); [.7, 1.2, 1.7].forEach(x => { const [a, b] = p.pt(x, .35, 38); p.px(a - 3, b - 4, 6, 4, '#fffaf0'); p.px(a - 3, b - 1, 6, 1, '#dcd3c0'); }); const [a, b] = p.pt(2.5, .5, 26); for (let i = 0; i < 3; i++) p.px(a + 2 + i % 2, b - 4 - ((fr + i * 2) % 6) * 2, 2, 2, '#ffffff');
    p.box(2.9, .2, 18, .4, .4, 8, '#565b66'); p.fill([p.pt(2.9, .2, 34), p.pt(3.3, .2, 34), p.pt(3.3, .6, 34), p.pt(3.1, .4, 25)], '#8a5a3a'); p.cyl(3.65, .45, 18, 4, 9, '#8a4a2e', '#4a2716');
  })], { label: 'Máquina de café', verb: 'Pedir', always: true, anim: 4, loja: CAFES, use: [[13, 1, 'ny'], [14, 1, 'ny'], [15, 1, 'ny']] });
  const glass = (p, x, w, list) => { p.box(x, .12, 20, w, .66, 1, WOOD); list.forEach(([k, a, q], i) => lay(p, x + a, .22, 21, q, .42, k, i + 3)); p.quad([[x, .8, 20], [x + w, .8, 20], [x + w, .8, 36], [x, .8, 36]], 'rgba(170,215,225,.32)'); p.quad([[x + .2, .8, 24], [x + .5, .8, 24], [x + 1, .8, 34], [x + .7, .8, 34]], 'rgba(255,255,255,.4)'); p.flat(x, .12, w, .68, 36, 'rgba(200,232,238,.45)'); [[x, .8], [x + w, .8], [x + w, .12]].forEach(([a, b]) => { const [u, v] = p.pt(a, b, 20); p.px(u - 1, v - 16, 1, 16, GOLD); }); const q = [[x, .8, 36], [x + w, .8, 36], [x + w, .12, 36]]; p.quad([q[0], q[1], [x + w, .8, 37], [x, .8, 37]], GOLD); };
  const balcao = counter('pdBalcao', 2, 3, 10, { col: WOOD, top: CREAM, trim: GOLD, tall: 20, front: (r, w, h) => { for (let x = 0; x < w; x += 6) r(x, 0, 1, h, '#8a4a2e'); r(58, 2, 46, 10, DARK); r(59, 3, 44, 8, GREEN); write(r, 'PADARIA', 67, 5, 1, CREAM); }, on: p => {
    glass(p, .3, 4, [['queijo', .2, 1.7], ['sonho', 2.2, 1.5]]); glass(p, 6, 3.6, [['bolo', .3, .3], ['bolo', 1.2, .3], ['rosca', 2, 1.3]]); p.box(4.8, .3, 20, .7, .36, 3, '#565b66'); p.box(4.85, .36, 23, .6, .14, 9, INK, '#565b66'); p.decal([4.9, .51, 31], 'y', art(8, 6, r => r(0, 0, 8, 6, '#8fe0d0'))); } },
  { label: 'Balcão da padaria', verb: 'Pedir', use: [[4, 4, 'ny'], [6, 4, 'ny'], [8, 4, 'ny'], [10, 4, 'ny'], [3, 4, 'ny']], loja: [{ nome: 'Pão de queijo', preco: 3, tipo: 'paodequeijo', frase: 'Trem bão demais, sô!' }, { nome: 'Pão na chapa', preco: 4, tipo: 'pao', frase: 'Manteiga derretendo nas bordas.' }, { nome: 'Fatia de bolo de chocolate', preco: 5, tipo: 'bolo', frase: 'Só uma fatia. Tá, duas.' }, { nome: 'Biscoito amanteigado', preco: 3, tipo: 'biscoito', frase: 'Desmanchou na boca.' }, { nome: 'Pingado', preco: 3, tipo: 'cafe', frase: 'No copinho, como manda a lei.' }] });
  const bar = counter('pdBar', 13, 3, 5, { col: GREEN, top: WOOD, trim: GOLD, tall: 12, front: (r, w) => { for (let x = 3; x < w; x += 16) { r(x, 3, 11, 10, lit(GREEN, .1)); r(x, 3, 11, 1, dim(GREEN)); } }, on: p => { [.7, 2.2, 3.8].forEach(x => { const [a, b] = p.pt(x, .5, 20); p.oval(a, b, 5, 2, '#fffaf0'); p.px(a - 3, b - 5, 6, 5, '#fffaf0'); p.px(a - 3, b - 5, 6, 1, '#6b4a32'); p.px(a + 3, b - 4, 2, 2, '#dcd3c0'); }); p.box(4.4, .3, 20, .3, .3, 6, '#ffffff'); } });

  const cesto = I('pdCestos', 0, 5, 1, 3, () => [P([.05, .1, 0, .9, 2.8, 52], p => { p.box(.05, .1, 0, .9, 2.8, 4, DARK); [0, 1, 2].forEach(i => { p.box(.1, .2 + i * .92, 4, .8, .8, 12, '#c98a5a', '#8a4a2e'); for (let z = 6; z < 15; z += 3) p.quad([[.905, .2 + i * .92, z], [.905, 1 + i * .92, z], [.905, 1 + i * .92, z + 1], [.905, .2 + i * .92, z + 1]], '#8a4a2e'); }); [0, 1, 2].forEach(i => { for (let k = 0; k < 7; k++) { const [a, b] = p.pt(.25 + (k % 3) * .2, .4 + i * .92 + (k / 3 | 0) * .2, 15); i === 1 ? PAES.frances(p, a, b) : PAES.baguete(p, a, b); } }); })], { label: 'Cestos de pão', verb: 'Pegar um pão', loja: [{ nome: 'Baguete', preco: 2, tipo: 'pao', frase: 'Dá até para lutar esgrima.' }, { nome: 'Saquinho com 6 pães', preco: 5, tipo: 'pao', frase: 'Já comi um no caminho.' }], use: [[1, 5, 'nx'], [1, 6, 'nx'], [1, 7, 'nx']] });
  // the baker's cat, asleep on the flour bags; its tail moves
  const gato = I('pdGato', 18, 1, 2, 2, (on, fr) => [P([.1, .1, 0, 1.8, 1.8, 34], p => { [[.15, .15], [1, .2], [.2, 1], [1.02, 1.02]].forEach(([x, y], i) => { p.box(x, y, 0, .74, .72, 11, '#efe2c4', '#fbf3dd'); const [a, b] = p.pt(x + .37, y + .73, 4); p.px(a - 2, b - 4, 4, 4, GOLD); }); p.box(.55, .5, 11, .8, .74, 9, '#e6d6b2', '#fbf3dd'); const [a, b] = p.pt(.95, .87, 20), s = [0, 1, 2, 1][fr]; p.oval(a, b - 4, 9, 5, '#e08a3c'); [-4, 0, 4].forEach(x => p.px(a + x, b - 8, 1, 4, '#b8642a')); p.oval(a - 8, b - 4, 5, 4, '#e08a3c'); p.px(a - 12, b - 10, 2, 3, '#e08a3c'); p.px(a - 6, b - 10, 2, 3, '#e08a3c'); p.px(a - 11, b - 4, 2, 1, INK); p.px(a - 7, b - 4, 2, 1, INK); p.px(a - 9, b - 3, 1, 1, '#e2759f'); p.px(a + 7, b - 3, 5, 2, '#e08a3c'); p.px(a + 11, b - 4 - s * 2, 2, 3 + s * 2, '#e08a3c'); })], { label: 'Farofa, o gato', verb: 'Fazer carinho', always: true, anim: 4, use: [[17, 1, 'px'], [17, 2, 'px'], [18, 3, 'ny'], [19, 3, 'ny']], brinca: ['Rrrrrr… rrrrrr…', 'O Farofa abriu um olho e fechou de novo.', 'Ganhou uma cabeçada de carinho.', 'Miau. Tradução: cadê o meu pão de queijo?'] });
  const bike = I('pdBike', 17, 11, 2, 1, () => [P([.05, .2, 0, 1.9, .5, 30], p => { [.42, 1.58].forEach(x => { const [a, b] = p.pt(x, .45, 8); p.oval(a, b, 8, 9, INK); p.oval(a, b, 6, 7, '#8d959d'); p.oval(a, b, 5, 6, '#cf7d55'); p.px(a, b - 6, 1, 12, ST); p.px(a - 5, b, 10, 1, ST); }); const L = (x, z, u, v) => { const [a, b] = p.pt(x, .45, z), [c, d] = p.pt(u, .45, v); for (let t = 0; t <= 1; t += .04) p.px(a + (c - a) * t, b + (d - b) * t, 2, 2, BLUE); }; L(.42, 8, .75, 19); L(.75, 19, 1.35, 19); L(1.58, 8, 1.35, 23); L(.9, 8, 1.35, 18); L(.42, 8, .9, 8); L(.9, 8, .72, 22); p.box(.55, .35, 22, .4, .2, 2, DARK); p.box(1.4, .25, 18, .5, .42, 8, '#c98a5a', '#8a4a2e'); [1.5, 1.65, 1.8].forEach((x, i) => PAES.baguete(p, ...p.pt(x, .4 + i % 2 * .1, 23))); })], { label: 'Bicicleta de entrega', verb: 'Tocar a campainha', use: [[17, 12, 'ny'], [18, 12, 'ny'], [17, 10, 'py']], brinca: ['Trim, trim! Olha o pãozinho!', 'Trim! O Farofa nem se mexeu.'] });

  const PANO = '#fff3dc', items = [forno, mesa, estante, cafe, balcao, bar, cesto, gato, bike,
    ...[14, 15, 16].map((x, i) => stool('pdBanco' + i, x, 4, 'ny', [TERRA, GOLD, TERRA][i])),
    ...[[4, 7], [4, 10], [8, 8], [13, 8], [16, 7]].flatMap(([x, y], i) => [roundTable('pdM' + i, x, y, null, PANO), CHAIR('pdMa' + i, x - 1, y, 'px', i % 2 ? GREEN : TERRA, DARK), CHAIR('pdMb' + i, x + 1, y, 'nx', i % 2 ? GREEN : TERRA, DARK)]),
    I('pdJornal', 0, 9, 1, 1, () => [P([.1, .1, 0, .6, .8, 30], p => { p.box(.1, .1, 0, .5, .8, 26, WOOD, '#c98a5a'); [6, 14, 22].forEach(z => { p.quad([[.62, .16, z - 5], [.62, .84, z - 5], [.62, .84, z + 2], [.62, .16, z + 2]], '#fffaf0'); p.quad([[.63, .22, z], [.63, .78, z], [.63, .78, z + 1], [.63, .22, z + 1]], INK); p.quad([[.63, .3, z - 3], [.63, .78, z - 3], [.63, .78, z - 2], [.63, .3, z - 2]], '#8d959d'); }); })], { label: 'Jornal do Bairro', verb: 'Ler as manchetes', use: [[1, 9, 'nx']], brinca: ['“Capivara é vista na fila do pão. Moradores aprovam.”', '“Previsão do tempo: sol com chance de pão de queijo.”', '“Golden retriever do bairro recebe título de cidadã honorária.”', '“Seu Zeca nega que vá aposentar o carrinho de pipoca.”'] }),
    poste('pdLuz1', 0, 12), I('pdVaso1', 19, 6, 1, 1, () => plant(TERRA, true)), I('pdVaso2', 0, 3, 1, 1, () => plant('#4f6b4a'))];

  const gente = [
    { id: 'pdZulmira', nome: 'Zulmira', rota: [[2, 1, 25, 'ne'], [6, 1, 18, 'ne'], [4, 2, 10, 'sw']], look: { age: 'adulto', weight: 'L', skin: '#87502f', hair: 'preso', hairColor: '#2b2230', head: 'gorro', headColor: '#fbfcff', top: 'macacao', topColor: '#4f9e5e', shoe: 'classico', shoes: '#fbfcff' }, falas: { oi: ['Entra, meu bem! Tem fornada saindo a toda hora.', 'Oi! Lavou as mãos? Então vem enrolar comigo.'], papo: ['O segredo do pão de queijo é queijo. Muito queijo.', 'Acordo às três da manhã. O pão não espera ninguém.', 'O Farofa não trabalha, mas é o gerente.', 'Bolinha grande demais fica crua no meio. Capricha no tamanho!'], sozinho: ['Mais um tabuleiro!', 'Ô cheirinho bom…', 'Farofa, sai da farinha!'] } },
    { id: 'pdEnzo', nome: 'Enzo', rota: [[14, 1, 22, 'ne'], [15, 2, 14, 'sw'], [9, 2, 15, 'sw']], look: { age: 'adulto', skin: '#f3bd94', hair: 'coque', hairColor: '#5a3524', beard: 'barba', face: 'redondos', glassesColor: '#1f2433', top: 'listrada', topColor: '#3d68b2', bottomColor: '#23262e', shoe: 'lona' }, loja: CAFES.slice(0, 3), falas: { oi: ['Opa! Um cafezinho?', 'Bom dia! Aqui é sempre bom dia.'], papo: ['Esse grão tem notas de caramelo, castanha e segunda-feira.', 'Desenhei um coração na espuma. Saiu uma batata.', 'Já tomei sete hoje. Estou ótimo. Ótimo!'], sozinho: ['Tsssssss…', 'Pingado saindo!', 'Quem pediu sem açúcar?'] } },
    { id: 'pdAlcides', nome: 'Seu Alcides', banco: ['pdMa0', 0], look: { age: 'velho', skin: '#ffdcc0', hair: 'raspado', hairColor: '#b9bcc9', beard: 'bigode', face: 'oculos', glassesColor: '#1f2433', top: 'polo', topColor: '#80553a', bottomColor: '#2f3448', shoe: 'classico' }, falas: { oi: ['Bom dia! Já leu a manchete da capivara?', 'Puxe uma cadeira.'], papo: ['Venho aqui desde que o pão custava dois centavos.', 'O Farofa só senta com quem ele gosta. Nunca sentou comigo.', 'Café e jornal. Não preciso de mais nada. Só de um pão de queijo.'], sozinho: ['Hum, interessante…', 'Olha só essa notícia!', 'Mais um pingado, Enzo!'] } },
    { id: 'pdLia', nome: 'Lia', ritmo: .9, rota: [[10, 5, 9, 'ne'], [6, 5, 8, 'ne'], [2, 6, 7, 'nw'], [6, 12, 4, 's'], [11, 11, 5, 'e']], look: { age: 'adolescente', skin: '#573422', hair: 'cachos', hairColor: '#2b2230', head: 'laco', headColor: '#cf4632', top: 'vestido', topColor: '#f2cf56', shoe: 'sandalia' }, falas: { oi: ['Oi! Você também veio pelo cheiro?', 'Psiu, a fornada sai já, já.'], papo: ['Minha avó mandou comprar três pães. Vou chegar com dois.', 'Sonho ou bolo? Sonho ou bolo? Socorro.', 'Se você enrolar pão de queijo com a Zulmira, ela paga em moedas!'], sozinho: ['Três pães, três pães…', 'Que cheiro!', 'Oi, Farofa!'] } }
  ];
  let was = null;
  sala({ n: N, pre: 'Pd', nome: 'Padaria Trigo Dourado', w: 20, d: 14, porta: 9, fundo, lado, tapete: [DARK, GREEN, GOLD], slab: ['#4a2716', '#9c6a48'], floor, items, gente,
    lamps: [[2.5, 2, 90], [6, 1, 70], [10, 2, 85], [15, 2, 90], [5, 6, 95], [10, 7, 100], [15, 7, 100], [5, 11, 90], [10, 11, 95], [16, 11, 80], [.5, 12, 70], [18, 3, 60]],
    chegou: () => { was = pronto(); }, passo: J => { const p = pronto(); if (p && was === false) { J.falaMorador('pdZulmira', 'Saiu pão de queijo quentinho!'); [784, 988, 1175].forEach((q, i) => J.bip(q, .16, 'triangle', .05, i * .12)); } was = p; } });
})();
}
