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
/* Restaurante japonês Gira-Gira (ilha 22). A esteira segue Date.now(): todos veem o mesmo prato no mesmo lugar.
   A pilha de pratos de cada um fica no balcão à frente do banco e vai aos outros por J.divulga({p: [índices]}). */
(() => {
  const { I, P, seat, plant, art, lit, dim, seeded, INK } = Casa.kit, { f, grain, write, sala, counter, roundTable, stool } = Mobilia;
  const N = 22, UP = Casa.UP, DARK = '#3a2620', WOOD = '#8a5a3a', RED = '#b8332c', CREAM = '#f7ecd8', GOLD = '#e0b04a', TEAL = '#2f6b5d', RICE = '#fffaf0', NORI = '#22352c', ST = '#b9c0c6';

  /* ---------- what goes round. Each one is drawn over its plate, (a, b) = middle of the plate ---------- */
  const nig = (k, k2) => (r, a, b) => [-5, 1].forEach((x, i) => { r(a + x - 1, b - 6 + i, 6, 6, INK); r(a + x, b - 3 + i, 4, 2, RICE); r(a + x, b - 5 + i, 4, 2, k); r(a + x + 1, b - 5 + i, 1, 2, k2); });
  const roll = (k, out = NORI) => (r, a, b) => [[-6, -4], [-1, -5], [3, -3]].forEach(([x, y]) => { r(a + x - 1, b + y - 3, 6, 6, INK); r(a + x, b + y - 2, 4, 4, out); r(a + x, b + y - 2, 4, 2, RICE); r(a + x + 1, b + y - 2, 2, 1, k); });
  const PRATOS = [
    ['Nigiri de salmão', 4, 'sushi', nig('#f28c5a', '#ffd0b0'), 'O salmão está rindo de tão fresco.'], ['Hossomaki de pepino', 3, 'sushi', roll('#7bbf4f'), 'Crocante e geladinho.'], ['Nigiri de atum', 5, 'sushi', nig('#c9384a', '#f08a94'), 'Derrete na boca.'],
    ['Uramaki da casa', 5, 'sushi', roll('#f28c5a', '#f0c078'), 'O arroz do lado de fora, que ousadia.'], ['Nigiri de omelete', 3, 'sushi', nig('#f7d25a', NORI), 'Docinho! Bom para começar.'], ['Nigiri de camarão', 5, 'sushi', nig('#f7b59a', '#ffffff'), 'Camarão chique.'],
    ['Temaki de salmão', 6, 'temaki', (r, a, b) => { for (let i = 0; i < 9; i++) r(a - 5 + (i >> 1), b - 9 + i, 11 - i, 1, INK); for (let i = 0; i < 7; i++) r(a - 4 + (i >> 1), b - 8 + i, 9 - i, 1, i < 2 ? RICE : NORI); r(a - 2, b - 10, 3, 2, '#f28c5a'); r(a + 2, b - 10, 2, 2, '#7bbf4f'); }, 'Coma antes que a alga amoleça!'],
    ['Bolinho de feijão', 4, 'bolo', (r, a, b) => { r(a - 5, b - 7, 10, 7, INK); r(a - 6, b - 5, 12, 4, INK); r(a - 5, b - 5, 10, 4, '#f7b9cf'); r(a - 4, b - 6, 8, 2, '#ffdbe6'); r(a - 1, b - 7, 2, 1, '#6da159'); }, 'Macio feito nuvem.'],
    ['Pudim de chá verde', 4, 'bolo', (r, a, b) => { r(a - 5, b - 8, 10, 8, INK); r(a - 4, b - 7, 8, 6, '#a9c47a'); r(a - 4, b - 7, 8, 2, '#5d4a2a'); r(a - 1, b - 9, 2, 2, '#e2453a'); }, 'Balança, mas não cai.'],
    ['Edamame', 3, 'sushi', (r, a, b) => [[-5, -3], [-1, -5], [2, -2]].forEach(([x, y]) => { r(a + x - 1, b + y - 1, 7, 4, INK); r(a + x, b + y, 5, 2, '#8fc06f'); r(a + x + 1, b + y, 1, 1, '#c5e6a8'); r(a + x + 3, b + y, 1, 1, '#c5e6a8'); }), 'Impossível comer um só.']
  ], COR = { 3: '#8fcdb8', 4: '#6fa8d8', 5: '#e2759f', 6: GOLD };
  const pincel = g => (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  const prato = (r, a, b, k) => { [[-6, -3, 12], [-8, -2, 16], [-9, -1, 18], [-8, 0, 16], [-6, 1, 12]].forEach(([x, y, w]) => r(a + x - 1, b + y, w + 2, 2, INK)); [[-6, -3, 12], [-8, -2, 16], [-8, -1, 16], [-6, 0, 12]].forEach(([x, y, w]) => r(a + x, b + y, w, 1, k)); r(a - 5, b - 2, 10, 1, lit(k, .5)); };

  /* ---------- the belt: a ring of tiles from (X0, Y0) to (X1, Y1) ---------- */
  const X0 = 5, Y0 = 2, X1 = 14, Y1 = 7, L = X1 - X0, D = Y1 - Y0, VOLTA = 2 * (L + D), QTD = 18, VEL = .45;
  const onde = u => { u = f(u, VOLTA); return u < L ? [X0 + u, Y1] : (u -= L) < D ? [X1, Y1 - u] : (u -= D) < L ? [X1 - u, Y0] : [X0, Y0 + u - L]; };
  const gira = J => J.calmo ? 0 : Date.now() / 1000 * VEL % VOLTA, tipoDe = i => (i * 7 + 3) % PRATOS.length;
  const trecho = (id, x, y, w, d, o = {}) => I(id, x, y, w, d, (on, fr) => [P([0, 0, 0, w, d, 15], p => {
    const Y = o.eixoX, len = Y ? w : d; p.box(0, 0, 0, w, d, 14, DARK, '#565b66');
    if (Y) { p.decal([0, d + .01, 14], 'y', art(w * 16, 14, r => { r(0, 0, w * 16, 14, DARK); for (let i = 0; i < w * 16; i += 16) { r(i + 2, 3, 12, 8, '#4d342b'); r(i + 7, 5, 2, 4, GOLD); } r(0, 12, w * 16, 2, '#241712'); })); } else p.decal([w + .01, 0, 14], 'x', art(d * 16, 14, r => { r(0, 0, d * 16, 14, '#2e1e1a'); for (let i = 0; i < d * 16; i += 16) r(i + 2, 3, 12, 8, '#3a2620'); r(0, 12, d * 16, 2, '#1c120f'); }));
    p.flat(0, 0, w, d, 15, WOOD); Y ? p.flat(0, .18, w, .64, 15, '#3b3f47') : p.flat(.18, 0, .64, d, 15, '#3b3f47');
    const s = o.volta ? -1 : 1; for (let i = -1; i < len * 2 + 1; i++) { const t = i / 2 + s * fr / 8; if (t < -.001 || t > len - .06) continue; Y ? p.flat(t, .18, .06, .64, 15, '#565b66') : p.flat(.18, t, .64, .06, 15, '#565b66'); }
  })], { label: 'Esteira de sushi', always: true, anim: 4, noShadow: true, ...o });
  const USO = [...[5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(x => [x, 8, 'ny']), ...[3, 4, 5, 6].map(y => [4, y, 'px']), ...[3, 4, 5, 6].map(y => [15, y, 'nx'])];

  let pilha = [];
  const naEsteira = J => { const x = Math.round(J.x), y = Math.round(J.y); return USO.some(([a, b]) => a === x && b === y); };
  function pega(J, k) {
    const [nome, preco, tipo, , frase] = PRATOS[k]; if (!J.paga(preco)) return; J.segura(tipo, 20000); J.bip(660, .08, 'triangle', .06); J.bip(880, .1, 'triangle', .06, .08); pilha = [...pilha, k].slice(-15); J.divulga({ p: pilha });
    if (pilha.length % 5 === 0) { const n = 2 + (Math.random() * 6 | 0); J.ganha(n); J.diz(pilha.length + ' pratos! O Gira-Gira devolveu ' + n + ' moedas de brinde.', 6000); } else J.diz(nome + ': ' + frase, 5000);
  }
  const chega = (J, k) => () => naEsteira(J) ? pega(J, k) : J.vai(...USO.map(([x, y]) => [x, y, Math.hypot(x - J.x, y - J.y)]).sort((a, b) => a[2] - b[2])[0].slice(0, 2), () => { J.dir(J.y >= 8 ? 'ne' : J.x < 5 ? 'se' : 'nw'); pega(J, k); });
  // the plates in front of the person come first in the menu of the belt
  const menuEsteira = J => { const g = gira(J), l = Array.from({ length: QTD }, (_, i) => { const [x, y] = onde(g + i * VOLTA / QTD); return [tipoDe(i), Math.hypot(x - J.x, y - J.y)]; }).sort((a, b) => a[1] - b[1]), v = [...new Set(l.map(q => q[0]))].slice(0, 5); return [...v.map(k => [PRATOS[k][0] + ', ' + PRATOS[k][1] + ' moedas', chega(J, k)]), ...(pilha.length ? [['Devolver a pilha de ' + pilha.length + (pilha.length === 1 ? ' prato' : ' pratos'), () => { pilha = []; J.divulga(null); J.diz('Obrigado pela refeição!'); }]] : [])]; };
  const E = { verb: 'Pegar um prato', semAndar: true, use: USO, acoes: menuEsteira };
  const cartao = PRATOS.map(([nome, preco], k) => ({ id: 'jpPrato' + k, x: N * UP + 9, y: 7, label: nome, verb: 'Pegar', semAndar: true, use: USO.map(([x, y, d]) => [x + N * UP, y, d]), acoes: J => [['Pegar, ' + preco + ' moedas', chega(J, k)], ['Só olhar passar', () => J.diz(J.sorteia(['Lá vai ele…', 'Dá mais uma volta e volta.', 'Hipnotizante.']))]] }));
  function coisas(J) {
    const g = gira(J), l = [];
    for (let i = 0; i < QTD; i++) { const k = tipoDe(i), [x, y] = onde(g + i * VOLTA / QTD), c = COR[PRATOS[k][1]]; l.push({ x: x + .5, y: y + .5, z: 15, w: .5, d: .5, h: 9, r: 16, item: cartao[k], pinta: (q, X, Y) => { const r = pincel(q); prato(r, X, Y, c); PRATOS[k][3](r, X, Y - 1); } }); }
    const mesa = (p, x, y) => { if (!Array.isArray(p) || !p.length) return; const [a, b] = Math.round(y) === 8 ? [x + .85, 7.9] : Math.round(x) === 4 ? [5.1, y + .85] : Math.round(x) === 15 ? [14.9, y + .85] : [0]; if (!a) return; const v = p.slice(-15).filter(k => Number.isInteger(k) && PRATOS[k]); l.push({ x: a, y: b, z: 15, w: .1, d: .1, h: 30, r: 24, pinta: (q, X, Y) => v.forEach((k, i) => { const r = pincel(q), Z = Y - i * 2; r(X - 6, Z - 2, 12, 3, INK); r(X - 5, Z - 2, 10, 2, COR[PRATOS[k][1]]); r(X - 4, Z - 2, 8, 1, lit(COR[PRATOS[k][1]], .5)); }) }); };
    mesa(pilha, J.x, J.y); J.outros().forEach(o => mesa(o.dados?.p, o.x, o.y)); return l;
  }

  /* ---------- walls and floor ---------- */
  const fundo = (r, w, h) => {
    r(0, 0, w, h, CREAM); r(0, h - 26, w, 26, WOOD); for (let x = 0; x < w; x += 12) r(x, h - 26, 1, 26, '#6b4430'); r(0, 0, w, 6, DARK); r(0, h - 28, w, 3, DARK); for (let x = 0; x < w; x += 88) r(x, 0, 5, h, DARK);
    // red sun over blue hills and foam
    r(93, 10, 167, 44, INK); r(95, 12, 163, 40, '#f7dcc0'); for (let y = -13; y < 13; y++) { const q = Math.round(13 * Math.sqrt(1 - (y / 13.2) ** 2)); r(176 - q, 30 + y, q * 2, 1, '#e2453a'); } for (let a = 0; a < 163; a++) { const y = Math.round(40 - Math.max(0, 22 - Math.abs(a - 40) * .55) * .9), z = Math.round(44 + Math.sin(a / 6) * 3); if (a < 90 && y < 40) { r(95 + a, y, 1, 52 - y, '#5f86a8'); if (y < 28) r(95 + a, y, 1, 4 + a % 3, RICE); } r(95 + a, z, 1, 52 - z, '#2f5f86'); r(95 + a, z, 1, 2, a % 5 ? '#cfe6ee' : RICE); }
    [[270, 'GELADO'], [312, 'QUENTE']].forEach(([x], i) => { r(x, 12, 34, 40, INK); r(x + 1, 13, 32, 38, RICE); r(x + 6, 18, 22, 3, RED); [25, 31, 37, 43].forEach((y, k) => { r(x + 5, y, 16 + (k * 5 + i * 3) % 7, 2, INK); r(x + 26, y, 3, 2, RED); }); });
  };
  const lado = (r, w, h) => { // paper screens and the sign
    r(0, 0, w, h, CREAM); r(0, h - 26, w, 26, WOOD); for (let x = 0; x < w; x += 12) r(x, h - 26, 1, 26, '#6b4430'); r(0, 0, w, 6, DARK); r(0, h - 28, w, 3, DARK);
    [8, 178].forEach(x => { r(x, 10, 52, 46, DARK); r(x + 2, 12, 48, 42, '#fffdf2'); for (let i = 0; i < 48; i += 12) r(x + 2 + i, 12, 1, 42, WOOD); for (let i = 0; i < 42; i += 14) r(x + 2, 12 + i, 48, 1, WOOD); r(x + 25, 12, 2, 42, DARK); });
    r(70, 12, 98, 40, INK); r(72, 14, 94, 36, RED); r(74, 16, 90, 32, '#8f221d'); write(r, 'GIRA GIRA', 84, 21, 2, RICE); write(r, 'SUSHI', 109, 38, 1, GOLD); r(80, 40, 22, 1, GOLD); r(136, 40, 22, 1, GOLD);
  };
  const TATAMI = (x, y) => x >= 16 && y >= 9 && x < 22 && y < 14;
  const floor = (x, y) => {
    const k = grain(Math.floor(x * 8), Math.floor(y * 8)); if (TATAMI(x, y)) { const u = f(x - 16, 3), v = f(y - 9, 2.5), odd = Math.floor((x - 16) / 3) % 2; const e = odd ? Math.min(v, 2.5 - v) : Math.min(u, 3 - u, v, 2.5 - v); return e < .09 ? TEAL : f((odd ? x : y) * 8) < .5 ? '#c9cf94' : '#d4d9a2'; }
    if (x > 6 && x < 14 && y > 3 && y < 7) return f(x, .5) < .05 || f(y, .5) < .05 ? '#9aa3a8' : '#c3cacd'; const s = Math.floor(y * 2), o = f(s * .61 + x, 3); return f(y * 2) < .07 || o < .03 ? '#4a2f24' : k < .08 ? '#6d4835' : ['#7a523c', '#805740', '#744d38'][(s * 5 + Math.floor((s * .61 + x) / 3)) % 3];
  };

  /* ---------- pieces ---------- */
  const bancada = I('jpBancada', 8, 5, 4, 1, () => [P([0, .05, 0, 4, .9, 30], p => {
    p.box(0, .05, 0, 4, .9, 16, WOOD, '#e9c89a'); p.box(.2, .2, 16, 1.1, .6, 2, '#c98a5a'); { const [a, b] = p.pt(.75, .5, 18); p.px(a - 9, b - 4, 18, 5, '#f28c5a'); p.px(a - 9, b - 4, 18, 1, '#ffd0b0'); [-5, 0, 5].forEach(x => p.px(a + x, b - 3, 1, 4, '#ffd0b0')); p.px(a - 2, b + 3, 14, 2, ST); p.px(a + 11, b + 3, 5, 2, INK); }
    p.cyl(1.85, .5, 16, 9, 7, '#a8673f', RICE); { const [a, b] = p.pt(1.85, .5, 24); p.oval(a, b - 1, 7, 4, RICE); p.px(a - 3, b - 3, 1, 1, '#d9d2c0'); p.px(a + 2, b - 2, 1, 1, '#d9d2c0'); p.px(a + 5, b - 9, 2, 9, WOOD); }
    for (let i = 0; i < 4; i++) { const [a, b] = p.pt(2.6 + (i % 2) * .4, .3 + (i >> 1) * .3, 16); p.px(a - 3, b - 4, 6, 4, NORI); p.px(a - 2, b - 4, 4, 2, RICE); p.px(a - 1, b - 4, 2, 1, i % 2 ? '#7bbf4f' : '#f28c5a'); } p.box(3.35, .25, 16, .45, .5, 5, INK, '#a9c47a');
  })]);
  const cha = counter('jpCha', 16, 1, 5, { col: TEAL, top: '#e9c89a', trim: GOLD, tall: 16, front: (r, w) => { for (let x = 0; x < w; x += 8) r(x, 0, 1, 17, '#27594d'); }, on: (p, st, fr) => { p.cyl(.8, .5, 20, 8, 8, '#3a3e46', '#565b66'); const [a, b] = p.pt(.8, .5, 28); p.px(a - 1, b - 5, 3, 2, GOLD); p.px(a + 7, b + 2, 5, 2, '#3a3e46'); [0, 1].forEach(i => p.px(a + 10 + i, b - 2 - ((fr + i * 2) % 4) * 2, 2, 2, '#ffffff')); [1.7, 2.1, 2.5].forEach(x => p.cyl(x, .5, 20, 3, 5, '#6da38f', '#a9c47a')); [3.2, 3.6, 4, 4.4].forEach((x, i) => p.cyl(x, .4, 20, 3, 10, [RED, GOLD, '#6fa8d8', '#7bbf4f'][i], RICE)); } },
  { label: 'Bar de chá', verb: 'Pedir', always: true, anim: 4, use: [[16, 2, 'ny'], [17, 2, 'ny'], [18, 2, 'ny'], [19, 2, 'ny']], loja: [{ nome: 'Chá verde', preco: 3, tipo: 'cafe', frase: 'Paz interior em copinho.' }, { nome: 'Refrigerante de yuzu', preco: 4, tipo: 'refri', frase: 'Azedinho e com gás!' }, { nome: 'Temaki gigante', preco: 9, tipo: 'temaki', frase: 'É maior que a minha cabeça.' }, { nome: 'Sorvete de chá verde', preco: 4, tipo: 'sorvete', frase: 'Verde, mas é gostoso.' }] });
  const gato = I('jpGato', 13, 13, 1, 1, (on, fr) => [P([.1, .1, 0, .8, .8, 48], p => { p.box(.1, .1, 0, .8, .8, 14, RED, GOLD); const [a, b] = p.pt(.5, .5, 14), s = [0, 2, 4, 2][fr]; p.oval(a, b - 8, 10, 9, RICE); p.oval(a, b - 21, 10, 8, RICE); [[-9, 0], [5, 0]].forEach(([x]) => { p.px(a + x, b - 31, 4, 6, RICE); p.px(a + x + 1, b - 29, 2, 3, '#f7a8c2'); }); [-5, 3].forEach(x => { p.px(a + x, b - 22, 3, 1, INK); p.px(a + x, b - 21, 1, 1, INK); p.px(a + x + 2, b - 21, 1, 1, INK); }); p.px(a - 1, b - 19, 2, 1, '#e2453a'); p.px(a - 2, b - 17, 5, 1, INK); p.px(a - 8, b - 14, 16, 2, RED); p.px(a - 1, b - 13, 3, 3, GOLD); p.px(a - 4, b - 8, 8, 6, GOLD); p.px(a - 3, b - 7, 6, 1, '#ffe9a8'); p.px(a + 8, b - 24 - s, 5, 12 + s, RICE); p.px(a + 9, b - 24 - s, 3, 2, '#f7a8c2'); })], { label: 'Gato da sorte', verb: 'Pedir a sorte do dia', always: true, anim: 4, use: [[12, 13, 'px'], [13, 12, 'py']], brinca: ['Sorte do dia: alguém vai te oferecer o último sushi.', 'Sorte do dia: hoje o molho não pinga na roupa.', 'Sorte do dia: uma moeda perdida vai te achar.', 'Sorte do dia: ótimo momento para dançar sem música.', 'Sorte do dia: um cachorro dourado cruzará o seu caminho.'] });
  const lago = I('jpLago', 0, 9, 4, 3, (on, fr) => [P([0, 0, 0, 4, 3, 10], p => {
    p.box(.05, .05, 0, 3.9, 2.9, 6, '#8d8f94', '#a9abb0'); p.flat(.35, .35, 3.3, 2.3, 6, '#2f7d94'); p.flat(.5, .5, 3, 2, 6, '#3f97ae'); const n = seeded(5); for (let i = 0; i < 26; i++) { const t = n() * 12.6, x = t < 3.9 ? t : t < 6.3 ? 3.75 : t < 10.2 ? t - 6.3 : .15, y = t < 3.9 ? .15 : t < 6.3 ? t - 3.9 + .3 : t < 10.2 ? 2.8 : t - 10.2 + .3, [a, b] = p.pt(x, y, 6); p.oval(a, b - 1, 5, 3, ['#7a7d83', '#9fa2a8', '#c0c2c6'][i % 3]); p.px(a - 2, b - 3, 3, 1, '#dcdee2'); }
    [[0, '#f2803c', RICE], [2.1, RICE, '#e2453a'], [4.2, '#f7c93a', '#f2803c']].forEach(([o, k, k2]) => { const t = o + fr / 8 * 2.09, [a, b] = p.pt(2 + Math.cos(t) * 1, 1.5 + Math.sin(t) * .65, 6), d = Math.sin(t) - Math.cos(t) * .65 > 0 ? 1 : -1; p.oval(a, b, 6, 2, k); p.px(a - 1, b - 1, 3, 2, k2); p.px(a - d * 8, b - 2, 2, 4, k); p.px(a + d * 4, b - 1, 1, 1, INK); });
    [[.9, .9], [3.1, 2.1]].forEach(([x, y]) => { const [a, b] = p.pt(x, y, 6); p.oval(a, b, 6, 3, '#4f9e5e'); p.px(a, b - 1, 5, 1, '#3f97ae'); p.px(a - 3, b - 3, 3, 2, '#f7a8c2'); });
  }), P([.1, 0, 6, .9, .9, 34], p => { const t = fr % 8; const [a, b] = p.pt(.4, .35, 6); p.px(a - 7, b - 26, 3, 26, '#7a9a3c'); p.px(a - 7, b - 26, 1, 26, '#a9c46a'); [6, 14, 22].forEach(z => p.px(a - 7, b - z, 3, 1, '#5d7a2c')); const dy = t === 5 ? 3 : 0; for (let i = 0; i < 14; i++) p.px(a - 9 + i, b - 22 + (i * (dy ? 6 : 2) / 8 | 0), 2, 3, i % 5 ? '#8fae4a' : '#5d7a2c'); for (let i = 0; i < 6; i++) if ((i + t) % 3) p.px(a + 5, b - 17 + dy + i * 3, 1, 2, '#cfeef7'); })], { label: 'Laguinho de carpas', verb: 'Dar comidinha', always: true, anim: 8, use: [[4, 10, 'nx'], [4, 9, 'nx'], [4, 11, 'nx'], [1, 8, 'py'], [2, 8, 'py'], [2, 12, 'ny']], brinca: ['A carpa laranja comeu tudo sozinha.', 'Glub! Ela te reconheceu.', 'As três fizeram uma fila. Que educação!', 'Ploc… o bambu bateu na pedra.'] });
  const cerejeira = I('jpCerejeira', 19, 4, 2, 2, () => [P([.1, .1, 0, 1.8, 1.8, 104], p => {
    p.box(.15, .15, 0, 1.7, 1.7, 9, DARK, '#5d4a35'); const n = seeded(41), [a, b] = p.pt(1, 1, 9); for (let i = 0; i < 16; i++) { const [x, y] = p.pt(.3 + n() * 1.4, .3 + n() * 1.4, 9); p.px(x, y, 2, 1, i % 2 ? '#f7b9cf' : '#6da159'); }
    p.fill([[a - 5, b], [a + 5, b], [a + 3, b - 26], [a - 2, b - 26]], '#5b3b2e'); p.leaf(a, b - 22, a - 24, b - 50, 3, '#5b3b2e'); p.leaf(a, b - 22, a + 22, b - 54, 3, '#5b3b2e'); [['#d9759f', 0], ['#f2a3c0', -3], ['#ffd3e2', -6]].forEach(([k, o], j) => { [[-16, -48, 17, 11], [14, -52, 17, 12], [-2, -64, 18, 12], [2, -46, 15, 9]].forEach(([x, y, w, h]) => p.oval(a + x + o / 2, b + y + o, w - j * 4, h - j * 3, k)); }); for (let i = 0; i < 46; i++) { const t = n() * 6.3, q = Math.sqrt(n()); p.px(a + Math.cos(t) * q * 30, b - 54 + Math.sin(t) * q * 20, 2, 2, i % 3 ? '#ffe7ef' : '#c9608c'); }
  })], { label: 'Cerejeira', verb: 'Sacudir de leve', use: [[18, 5, 'px'], [19, 6, 'ny'], [20, 6, 'ny']], brinca: ['Choveu pétala!', 'Uma pétala caiu bem no seu nariz.', 'Que cheiro de primavera.'] });
  const lanterna = (id, x, y, k) => I(id, x, y, 1, 1, () => [P([.1, .1, 54, .8, .8, 34], p => { const [a, b] = p.pt(.5, .5, 54); p.px(a, b - 40, 1, 16, INK); p.px(a - 4, b - 25, 8, 2, INK); p.oval(a, b - 13, 10, 11, k); p.oval(a - 2, b - 14, 6, 9, lit(k, .35)); [-20, -14, -8].forEach(y => p.px(a - 9, b + y, 18, 1, dim(k, .18))); p.px(a - 4, b - 3, 8, 2, INK); [-2, 0, 2].forEach(x => p.px(a + x, b - 1, 1, 5, GOLD)); })], { noSolid: true, noShadow: true });
  const almofada = (id, x, y, dir, k) => I(id, x, y, 1, 1, () => [P([.12, .12, 0, .76, .76, 4], p => { p.box(.12, .12, 0, .76, .76, 3, k, lit(k, .15)); const [a, b] = p.pt(.5, .5, 3); p.px(a - 1, b, 2, 1, GOLD); })], { label: 'Almofada', verb: 'Sentar', soft: true, seats: [seat(x, y, dir, 5)] });
  const baixa = (i, x, y) => [I('jpMesa' + i, x, y, 2, 1, () => [P([.05, .1, 0, 1.9, .8, 20], p => { [[.15, .2], [1.7, .2], [.15, .7], [1.7, .7]].forEach(([a, b]) => p.box(a, b, 0, .12, .1, 6, DARK)); p.box(.05, .1, 6, 1.9, .8, 3, '#8f221d', RED); const [a, b] = p.pt(.5, .5, 9), [c, d] = p.pt(1.4, .5, 9), r = pincel(p.g); prato(r, a, b, '#6fa8d8'); PRATOS[i ? 3 : 0][3](r, a, b - 1); p.cyl(1.05, .35, 9, 3, 5, '#6da38f', '#a9c47a'); p.px(c - 5, d - 2, 12, 1, WOOD); p.px(c - 4, d, 12, 1, WOOD); })]), almofada(`jpA${i}a`, x, y - 1, 'py', TEAL), almofada(`jpA${i}b`, x + 1, y - 1, 'py', RED), almofada(`jpA${i}c`, x, y + 1, 'ny', RED), almofada(`jpA${i}d`, x + 1, y + 1, 'ny', TEAL)];
  const bonsai = I('jpBonsai', 1, 1, 1, 1, () => [P([.1, .1, 0, .8, .8, 46], p => { p.box(.1, .1, 0, .8, .8, 18, DARK, WOOD); p.box(.2, .25, 18, .6, .5, 4, '#6fa8d8', '#4a3328'); const [a, b] = p.pt(.5, .5, 22); [[0, 0], [1, -3], [3, -6], [2, -9], [-1, -12]].forEach(([x, y]) => p.px(a + x - 1, b + y - 2, 3, 4, '#7a4a30')); [[6, -9, 7, 3], [-6, -13, 7, 3], [0, -19, 7, 4]].forEach(([x, y, w, h]) => { p.oval(a + x, b + y, w, h, '#3f7a4f'); p.oval(a + x - 1, b + y - 1, w - 2, h - 1, '#6da159'); }); })], { label: 'Bonsai', verb: 'Podar uma folhinha', use: [[2, 1, 'nx'], [1, 2, 'ny']], brinca: ['Snip. Uma folha a menos, cem anos a mais.', 'O bonsai agradeceu em silêncio.', 'Ops. Era essa? Era essa.'] });
  // the belt goes tile by tile: long pieces would confuse the depth order of plates and people. One tile at the back lets the staff through
  const anel = Array.from({ length: VOLTA }, (_, i) => { const [x, y] = onde(i), volta = y === Y0 || x === X1 && y < Y1; return trecho('jpEsteira' + i, x, y, 1, 1, { ...E, eixoX: y === Y0 || y === Y1, volta, noSolid: x === 9 && y === Y0 }); });
  const items = [...anel,
    ...[6, 7, 8, 9, 10, 11, 12, 13].map((x, i) => stool('jpBf' + i, x, 8, 'ny', i % 2 ? RED : GOLD)), ...[3, 4, 5, 6].map((y, i) => stool('jpBe' + i, 4, y, 'px', i % 2 ? GOLD : RED)),
    bancada, cha, gato, lago, cerejeira, bonsai, ...baixa(0, 17, 10), ...baixa(1, 19, 13).map(i => i.id === 'jpA1c' || i.id === 'jpA1d' ? null : i).filter(Boolean),
    lanterna('jpLuz1', 3, 0, '#e2583a'), lanterna('jpLuz2', 5, 0, '#f2e2b0'), I('jpVaso1', 0, 14, 1, 1, () => plant(RED, true)), I('jpVaso2', 0, 4, 1, 1, () => plant(TEAL, true)), I('jpVaso3', 21, 0, 1, 1, () => plant('#6fa8d8', true))];

  const gente = [
    { id: 'jpKenji', nome: 'Chef Kenji', rota: [[8, 4, 20, 'sw'], [10, 4, 26, 'sw'], [11, 4, 14, 'sw'], [12, 5, 9, 'se']], look: { age: 'velho', skin: '#f3bd94', eyes: 'asiatico', hair: 'coque', hairColor: '#b9bcc9', beard: 'barbicha', head: 'gorro', headColor: '#cf4632', top: 'social', topColor: '#fbfcff', bottomColor: '#23262e', shoe: 'chinelo' }, falas: { oi: ['Irasshaimase! Seja bem-vindo!', 'Bem-vindo! Escolha rápido, que ele passa.'], papo: ['Trinta anos cortando peixe. Ainda peço licença antes.', 'O azul custa quatro. O dourado, seis. O sorriso é de graça.', 'Cinco pratos e a casa devolve moedas. É o jeito Gira-Gira.', 'Shoyu é tempero, não é piscina.'], sozinho: ['Irasshaimaseee!', 'Salmão fresquinho na esteira!', 'Hai! Mais um uramaki!'] } },
    { id: 'jpYumi', nome: 'Yumi', rota: [[17, 0, 14, 'sw'], [19, 0, 12, 'sw'], [18, 3, 6, 's'], [15, 9, 6, 'e'], [16, 3]], look: { age: 'adulto', skin: '#ffdcc0', eyes: 'asiatico', hair: 'chanel', hairColor: '#2b2230', head: 'flor', headColor: '#e58bab', top: 'vestido', topColor: '#cf4632', shoe: 'sandalia' }, falas: { oi: ['Oi! Um chazinho para começar?', 'Bem-vindo ao Gira-Gira!'], papo: ['Pode tirar o sapato para o tatame. A gente jura que não repara na meia.', 'As carpas se chamam Um, Dois e Farofa. Pegamos o nome do gato da padaria.', 'A cerejeira floresce o ano inteiro. Não pergunte como.'], sozinho: ['Chá verde saindo!', 'Mesa para quantos?', 'Licencinha…'] } },
    { id: 'jpTiago', nome: 'Tiago', banco: ['jpBf1', 0], look: { age: 'adulto', build: 'forte', skin: '#87502f', hair: 'cachos', hairColor: '#2b2230', beard: 'rala', top: 'time', topColor: '#f2cf56', bottom: 'bermuda', bottomColor: '#3d68b2', shoe: 'corrida' }, falas: { oi: ['Senta aí! A esteira não para.', 'E aí! Já pegou o dourado?'], papo: ['Estou no prato vinte e três. É um treino.', 'Eu ia comer só um. Isso foi ontem.', 'O truque é sentar perto da curva: eles vêm devagar.'], sozinho: ['Esse é meu! Esse também!', 'Vinte e quatro…', 'Passa mais um, passa mais um…'] } },
    { id: 'jpSofia', nome: 'Sofia', banco: ['jpA0b', 0], look: { age: 'adulto', skin: '#dc9c6c', hair: 'longo', hairColor: '#5a3524', face: 'oculos', glassesColor: '#1f2433', top: 'cachecol', topColor: '#7c58ab', bottom: 'jogging', bottomColor: '#2f3448', shoe: 'descalco' }, falas: { oi: ['Oi! Senta no tatame, é confortável.', 'Você sabe usar hashi? Eu finjo que sei.'], papo: ['Meu pé dormiu há dez minutos. Não conte a ninguém.', 'Já pedi garfo. O Chef Kenji me olhou com tristeza.', 'Joguei uma moeda no laguinho. A carpa devolveu.'], sozinho: ['Quase peguei…', 'Lá se foi o sushi pelo chão.', 'Que paz.'] } }
  ];
  sala({ n: N, pre: 'Jp', nome: 'Restaurante Gira-Gira', w: 22, d: 15, porta: 10, h: 84, fundo, lado, tapete: [DARK, RED, GOLD], slab: ['#241712', '#6b4a3a'], floor, items, gente, coisas, saiu: () => { pilha = []; },
    lamps: [[2, 6, 95], [16, 7, 100], [9, 11, 100], [7, 4, 90], [11, 4, 95], [18, 2, 85], [18, 11, 95], [20, 13, 75], [2, 11, 80], [13, 12, 85], [2, 2, 70]] });
})();
}
