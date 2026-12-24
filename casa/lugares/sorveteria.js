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
/* Sorveteria Bola a Bola (ilha 21). O sorvete montado vai na mão de quem montou e todos na sorveteria o veem:
   J.divulga({s: [base, [sabores], [coberturas]]}). A cada 25 s some uma bola: a pessoa está comendo. */
(() => {
  const { I, P, plant, art, lit, dim, seeded, INK } = Casa.kit, { f, grain, write, food, sala, counter, janela, roundTable, stool, el, botao, grade, tela } = Mobilia;
  const N = 21, MINT = '#a5e0d2', MINT2 = '#6fc3b4', PINK = '#f7a8c2', ROSE = '#e2759f', LILAC = '#c9b3ea', CREAM = '#fff6e6', GOLD = '#f0b93a', WAF = '#e0a25a', WAF2 = '#b07234', VIO = '#6b4a96';

  const SABORES = [['Morango', '#f27a9b', '#c94f74'], ['Chocolate', '#7a4a30', '#4f2c1a'], ['Creme', '#fbeec2', '#e0c987'], ['Menta com chocolate', '#8fdcc0', '#4f2c1a'], ['Uva', '#9a6fd0', '#6f479f'], ['Limão', '#cfe86a', '#9dba3a'], ['Maracujá', '#f7c93a', '#3a302c'], ['Céu azul', '#7cc4ee', '#ffffff'], ['Pistache', '#a9c47a', '#6f8a45'], ['Açaí', '#5b2f5e', '#8a5a8e'], ['Coco', '#ffffff', '#d9dfe2'], ['Doce de leite', '#d99a5a', '#a86a30']];
  const BASES = [['Casquinha', 1], ['Cascão', 2], ['Copinho', 1]], COBRE = [['Calda de chocolate', '#4f2c1a'], ['Calda de morango', '#d93a5a'], ['Granulado', '#e2759f'], ['Canudinho', WAF], ['Cereja', '#d9263a'], ['Guarda-chuvinha', '#3f9fb0']], MAX = 5;
  const valido = s => Array.isArray(s) && [0, 1, 2].includes(s[0]) && Array.isArray(s[1]) && s[1].length <= MAX && s[1].every(k => Number.isInteger(k) && k >= 0 && k < SABORES.length) && Array.isArray(s[2]) && s[2].length <= COBRE.length && s[2].every(k => Number.isInteger(k) && k >= 0 && k < COBRE.length);
  const altura = s => 13 + s[1].length * 7;

  /* one ice cream: (x, y) is the middle of its foot, in pixels of size z */
  function pinta(g, [base, bolas, cob], x, y, z = 1) {
    const r = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x + a * z), Math.round(y + b * z), w * z, h * z); }, disc = (cx, cy, R, k) => { for (let j = -R; j < R; j++) { const w = Math.round(R * Math.sqrt(1 - ((j + .5) / R) ** 2)); r(cx - w, cy + j, w * 2, 1, k); } };
    const top = -12, n = bolas.length, tip = top - 3 - (n - 1) * 7 - 5, has = k => cob.includes(k);
    if (n && has(3)) { r(4, tip - 5, 5, 12, INK); r(5, tip - 4, 3, 11, WAF); [0, 3, 6].forEach(i => r(5, tip - 4 + i, 3, 1, WAF2)); }
    if (n && has(5)) { r(-6, tip - 7, 1, 13, '#a8673f'); [[-9, -8, 7], [-10, -7, 9], [-11, -6, 11]].forEach(([a, b, w], i) => { r(a, tip + b, w, 1, i % 2 ? '#fffaf0' : '#3f9fb0'); r(a + 2, tip + b, 2, 1, '#e2759f'); }); r(-6, tip - 9, 1, 1, INK); }
    // from the bottom scoop up, each one sitting on the one before
    const scoop = i => { const [, k, k2] = SABORES[bolas[i]], cy = top - 3 - i * 7, sx = i % 2 ? .5 : -.5; disc(sx, cy, 7, INK); disc(sx, cy, 6, k); r(-4, cy - 4, 2, 2, lit(k, .6)); r(-5, cy - 2, 1, 2, lit(k, .5)); r(1, cy + 3, 4, 1, dim(k, .15)); [[2, -3], [-2, 1], [3, 0], [0, -1]].forEach(([a, b]) => r(a, cy + b, 1, 1, k2)); };
    for (let i = 0; i < n; i++) scoop(i);
    if (n) { const cy = top - 3 - (n - 1) * 7; [[0, COBRE[0][1]], [1, COBRE[1][1]]].forEach(([k, c]) => { if (!has(k)) return; const o = k && has(0) ? 1 : 0; r(-4 + o, cy - 6, 8, 2, c); r(-5 + o, cy - 5, 10 - o, 3, c); r(-5, cy - 2, 2, 2 + o, c); r(-1 + o, cy - 2, 2, 3, c); r(3, cy - 2, 2, 1 + o, c); r(-3, cy - 5, 2, 1, lit(c, .5)); });
      if (has(2)) [[-3, -4], [0, -5], [3, -3], [-1, -2], [2, 0], [-4, 0], [1, -3]].forEach(([a, b], i) => r(a, cy + b, 1, 1, ['#f0b93a', '#6fa8d8', '#e2453a', '#ffffff', '#67c25a'][i % 5]));
      if (has(4)) { r(-2, cy - 11, 5, 5, INK); r(-1, cy - 10, 3, 3, '#d9263a'); r(-1, cy - 10, 1, 1, '#ff9a9a'); r(1, cy - 13, 1, 3, '#4f8446'); } }
    if (base === 2) { r(-7, -12, 14, 13, INK); r(-6, -11, 12, 3, '#ffffff'); r(-6, -8, 12, 5, PINK); r(-5, -3, 10, 3, '#ffffff'); [-4, 0, 3].forEach(a => r(a, -7, 1, 3, ROSE)); }
    else { const w = base ? 7 : 6; for (let i = 0; i < 13; i++) { const q = Math.max(1, Math.round((w + 1) * (1 - i / 13.5))); r(-q, i - 12, q * 2, 1, INK); } for (let i = 0; i < 11; i++) { const q = Math.round(w * (1 - i / 12)); if (q > 0) { r(-q, i - 12, q * 2, 1, WAF); for (let a = -q; a < q; a++) if ((a + i + 40) % 4 === 0 || (a - i + 40) % 4 === 0) r(a, i - 12, 1, 1, WAF2); } } if (base) { r(-8, -13, 16, 4, INK); r(-7, -12, 14, 2, '#4f2c1a'); [-5, -1, 3].forEach(a => r(a, -12, 1, 1, GOLD)); } else r(-6, -12, 12, 1, '#f0c078'); }
  }

  /* ---------- building one, scoop by scoop ---------- */
  let meu = null, comeu = 0;
  const preco = s => BASES[s[0]][1] + s[1].length + s[2].length;
  const mostra = J => J.divulga(meu ? { s: meu } : null);
  function montar(J) {
    const s = [0, [], []], c = tela(64, 72, 128), g = c.getContext('2d'), total = el('p', { style: 'margin:0;font-weight:700;font-size:15px;line-height:1.3;min-height:2.6em', ariaLive: 'polite' });
    const tit = t => el('h3', { style: 'margin:14px 0 6px;font-size:17px' }, t), bases = BASES.map(([n, v], i) => botao(n + ', ' + v, () => { s[0] = i; J.bip(440, .06); paint(); }, { style: 'padding:0 6px' }));
    const cor = (k, k2) => el('span', { style: `flex:none;width:22px;height:22px;border:2px solid ${INK};border-radius:50%;background:radial-gradient(circle at 60% 60%,${k2} 0 3px,${k} 4px)` });
    const sab = SABORES.map(([n, k, k2], i) => botao('', () => { if (s[1].length >= MAX) return; s[1].push(i); J.bip(380 + s[1].length * 90, .1, 'triangle', .06); paint(); }, { style: 'display:flex;align-items:center;gap:8px;text-align:left;padding:4px 8px;line-height:1.15' })); sab.forEach((b, i) => b.append(cor(SABORES[i][1], SABORES[i][2]), SABORES[i][0]));
    const cob = COBRE.map(([n], i) => botao(n + ', 1', () => { const k = s[2].indexOf(i); k < 0 ? s[2].push(i) : s[2].splice(k, 1); J.bip(620, .06); paint(); }, { style: 'padding:4px 6px;line-height:1.15' }));
    const tira = botao('Tirar a última bola', () => { s[1].pop(); J.bip(260, .08); paint(); }), surp = botao('Surpresa', () => { s[0] = Math.random() * 3 | 0; s[1] = Array.from({ length: 2 + (Math.random() * 3 | 0) }, () => Math.random() * SABORES.length | 0); s[2] = COBRE.map((_, i) => i).filter(() => Math.random() < .35); J.bip(700, .1); paint(); });
    const pega = botao('', () => { if (!s[1].length || !J.paga(preco(s))) return; meu = [s[0], [...s[1]], [...s[2]]]; comeu = performance.now(); J.solta(); mostra(J); fechar(); J.recorde('sorvete', s[1].length); J.diz(s[1].length === MAX ? 'CINCO bolas! Anda devagar para não cair.' : J.sorteia(['Que obra de arte gelada!', 'Hmmm… cérebro congelando!', 'Ficou lindo. Dá até dó de comer.']), 5000); }, { className: 'vai', style: 'width:100%;min-height:48px;padding:0 6px' });
    function paint() {
      const r = (a, b, w, h, k) => { g.fillStyle = k; g.fillRect(a, b, w, h); }; r(0, 0, 64, 72, '#fbe3ea'); for (let i = 0; i < 64; i += 16) r(i, 0, 8, 58, '#fdf0f3'); r(0, 58, 64, 14, MINT2); r(0, 58, 64, 2, CREAM); pinta(g, s, 32, 64);
      bases.forEach((b, i) => b.setAttribute('aria-pressed', i === s[0])); cob.forEach((b, i) => { b.setAttribute('aria-pressed', s[2].includes(i)); b.style.background = s[2].includes(i) ? INK : ''; b.style.color = s[2].includes(i) ? CREAM : ''; }); bases.forEach((b, i) => { b.style.background = i === s[0] ? INK : ''; b.style.color = i === s[0] ? CREAM : ''; });
      sab.forEach(b => { b.disabled = s[1].length >= MAX; b.style.opacity = b.disabled ? .5 : 1; }); tira.disabled = !s[1].length; tira.style.opacity = s[1].length ? 1 : .5; pega.disabled = !s[1].length; pega.style.opacity = s[1].length ? 1 : .5; pega.textContent = s[1].length ? 'Pegar por ' + preco(s) + ' moedas' : 'Escolha a primeira bola'; total.textContent = s[1].length ? s[1].map(i => SABORES[i][0]).join(', ') + '. ' + s[1].length + ' de ' + MAX + ' bolas.' : 'Vazio por enquanto. Cada bola custa 1 moeda.';
    }
    [tira, surp].forEach(b => { b.style.flex = '1 1 90px'; b.style.padding = '0 6px'; }); tira.textContent = 'Tirar bola';
    const topo = el('div', { style: 'position:sticky;top:-20px;background:var(--stone);padding:4px 0 10px;z-index:1;display:grid;grid-template-columns:minmax(96px,128px) minmax(0,1fr);gap:12px;align-items:center;border-bottom:2px solid ' + INK }, c, el('div', { style: 'display:grid;gap:8px' }, total, pega, el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, tira, surp)));
    paint(); const fechar = J.painel('Monte o seu sorvete', el('div', {}, topo, tit('Base'), grade(96, ...bases), tit('Bolas'), grade(130, ...sab), tit('Coberturas'), grade(130, ...cob)), { largo: true });
  }

  /* ---------- room ---------- */
  const fundo = (r, w, h) => {
    for (let x = 0; x < w; x += 16) { r(x, 0, 8, h, '#fbd9e3'); r(x + 8, 0, 8, h, '#fdeef2'); } r(0, h - 30, w, 30, MINT); r(0, h - 32, w, 3, CREAM); for (let x = 0; x < w; x += 10) r(x + 4, h - 26, 2, 22, MINT2); r(0, 0, w, 5, ROSE); for (let x = 0; x < w; x += 12) { r(x, 5, 12, 3, ROSE); r(x + 1, 8, 10, 2, ROSE); r(x + 3, 10, 6, 1, ROSE); }
    // flavours board
    r(74, 15, 126, 34, INK); r(76, 17, 122, 30, VIO); write(r, 'SABORES', 80, 19, 1, GOLD); SABORES.forEach(([, k, k2], i) => { const x = 82 + i % 6 * 19, y = 27 + (i / 6 | 0) * 10; r(x, y, 9, 7, k); r(x + 1, y - 1, 7, 9, k); r(x + 2, y, 2, 2, lit(k, .6)); r(x + 5, y + 3, 2, 1, k2); });
  };
  const lado = (r, w, h) => {
    for (let x = 0; x < w; x += 16) { r(x, 0, 8, h, '#c9eee5'); r(x + 8, 0, 8, h, '#def6f0'); } r(0, h - 30, w, 30, PINK); r(0, h - 32, w, 3, CREAM); for (let x = 0; x < w; x += 10) r(x + 4, h - 26, 2, 22, ROSE); r(0, 0, w, 5, ROSE); for (let x = 0; x < w; x += 12) { r(x, 5, 12, 3, ROSE); r(x + 1, 8, 10, 2, ROSE); r(x + 3, 10, 6, 1, ROSE); }
    r(58, 15, 108, 34, INK); r(60, 17, 104, 30, ROSE); r(62, 19, 100, 26, VIO); write(r, 'BOLA A BOLA', 70, 24, 2, CREAM); for (let x = 66; x < 160; x += 9) r(x, 39, 4, 3, [PINK, MINT, GOLD, LILAC][x % 4]);
    janela(r, 10, 16, 34, 32, CREAM, (r, a, b, c, d) => { r(a + 20, b + 4, 8, 8, '#ffe08a'); r(a, b + d - 8, c, 8, '#8bc46a'); }); janela(r, 180, 16, 34, 32, CREAM, (r, a, b, c, d) => { r(a, b + d - 8, c, 8, '#8bc46a'); r(a + 6, b + 8, 14, 4, '#ffffff'); });
  };
  const floor = (x, y) => { const k = grain(Math.floor(x * 8), Math.floor(y * 8)), a = f(x, 2), b = f(y, 2); if (y < 3) return a % 1 < .05 || b % 1 < .05 ? '#cfe5e0' : '#eef7f5'; if (k > .975) return PINK; if (k < .02) return MINT2; if (k > .955 && k < .965) return GOLD; if (a < .05 || b < .05) return '#e6cfd6'; return (Math.floor(x / 2) + Math.floor(y / 2)) % 2 ? '#fdf3f5' : '#f8e3ea'; };

  const TUB = [0, 2, 4, 6, 8, 10, 1, 3, 5, 7, 9, 11];
  const vitrine = I('soVitrine', 3, 3, 8, 1, () => [P([0, .02, 0, 8, .96, 34], p => {
    p.box(.05, .1, 0, 7.9, .8, 18, PINK); p.decal([.05, .91, 18], 'y', art(126, 18, r => { r(0, 0, 126, 18, PINK); for (let x = 0; x < 126; x += 14) { r(x, 0, 7, 18, '#fbd0dd'); } r(0, 15, 126, 3, ROSE); r(38, 3, 50, 10, VIO); write(r, 'GELADOS', 49, 6, 1, CREAM); }));
    p.box(0, .06, 18, 8, .88, 2, ST0, '#eaf1f4'); for (let i = 0; i < 12; i++) { const x = .12 + i * .655, [, k, k2] = SABORES[TUB[i]]; p.flat(x, .16, .56, .66, 20, '#8d9aa2'); p.flat(x + .05, .2, .46, .56, 20, dim(k, .2)); const [a, b] = p.pt(x + .28, .48, 20); p.oval(a, b - 1, 7, 4, k); p.oval(a - 2, b - 3, 4, 2, lit(k, .4)); p.px(a + 2, b - 2, 2, 1, k2); p.px(a - 3, b, 2, 1, k2); if (i % 4 === 1) { p.px(a + 3, b - 10, 2, 8, '#dfe4e7'); p.px(a + 2, b - 4, 4, 2, '#dfe4e7'); } }
    p.quad([[0, .94, 20], [8, .94, 20], [8, .6, 34], [0, .6, 34]], 'rgba(190,230,240,.32)'); p.quad([[.5, .94, 20], [1, .94, 20], [1.6, .6, 34], [1.1, .6, 34]], 'rgba(255,255,255,.4)'); p.quad([[5, .94, 20], [5.3, .94, 20], [5.9, .6, 34], [5.6, .6, 34]], 'rgba(255,255,255,.4)'); p.quad([[0, .6, 33], [8, .6, 33], [8, .6, 34], [0, .6, 34]], CREAM); p.quad([[8, .06, 20], [8, .94, 20], [8, .6, 34], [8, .06, 34]], 'rgba(160,205,220,.45)');
  })], { label: 'Vitrine de sabores', verb: 'Montar sorvete', use: [[5, 4, 'ny'], [7, 4, 'ny'], [9, 4, 'ny'], [3, 4, 'ny']], acoes: J => [['Montar bola por bola', () => montar(J)], ...provas(J)] });
  const ST0 = '#c3d0d6', provas = J => [['Provar na pazinha, de graça', () => { const i = Math.random() * SABORES.length | 0; J.diz('Provou ' + SABORES[i][0].toLowerCase() + ': ' + J.sorteia(['aprovadíssimo!', 'arrepiou até a orelha.', 'dá para provar de novo?', 'parece férias.'])); }]];
  const caixa = counter('soCaixa', 11, 3, 3, { col: MINT2, top: CREAM, trim: ROSE, front: (r, w) => { for (let x = 4; x < w; x += 12) { r(x, 4, 6, 6, CREAM); r(x + 1, 5, 4, 4, ROSE); } }, on: p => { p.box(.3, .3, 20, .8, .36, 3, VIO); p.box(.35, .36, 23, .7, .14, 9, INK, VIO); p.decal([.45, .51, 31], 'y', art(9, 6, r => r(0, 0, 9, 6, '#8fe0d0'))); [1.5, 1.9, 2.3].forEach((x, i) => { p.cyl(x, .5, 20, 4, 9, '#eaf6f8', [ROSE, GOLD, '#4f2c1a'][i]); const [a, b] = p.pt(x, .5, 24); p.px(a - 3, b - 4, 6, 6, [ROSE, GOLD, '#4f2c1a'][i]); }); } },
  { label: 'Caixa', verb: 'Pedir', use: [[11, 4, 'ny'], [12, 4, 'ny'], [13, 4, 'ny']], loja: [{ nome: 'Milkshake de morango', preco: 7, tipo: 'milkshake', frase: 'Canudo cheio, vida cheia.' }, { nome: 'Picolé de fruta', preco: 3, tipo: 'picole', frase: 'Pinga, pinga, lambe rápido!' }, { nome: 'Algodão-doce', preco: 4, tipo: 'algodao', frase: 'Uma nuvem no palito.' }], acoes: J => [['Montar bola por bola', () => montar(J)]] });
  const maquinas = I('soMaquinas', 4, 0, 7, 1, (on, fr) => [P([0, 0, 0, 7, .9, 50], p => {
    p.box(0, 0, 0, 7, .86, 16, CREAM); p.decal([0, .87, 16], 'y', art(112, 16, r => { r(0, 0, 112, 16, CREAM); for (let x = 1; x < 112; x += 14) { r(x, 2, 12, 12, '#f3e3cb'); r(x + 5, 6, 3, 1, ROSE); } })); p.box(-.02, 0, 16, 7.04, .9, 2, MINT2);
    // soft serve machine
    p.box(.3, .1, 18, 1.5, .55, 28, '#dfe9ec'); p.decal([.32, .66, 44], 'y', art(23, 26, r => { r(0, 0, 23, 26, '#dfe9ec'); r(2, 2, 19, 9, ROSE); r(4, 4, 6, 5, CREAM); r(13, 4, 6, 5, '#7a4a30'); [6, 11, 16].forEach((x, i) => { r(x, 13, 2, 4, INK); r(x - 1, 12, 4, 1, GOLD); if (i === fr % 3) r(x, 17, 2, 7, i ? PINK : CREAM); }); r(2, 24, 19, 2, '#8d9aa2'); }));
    // towers of cones, waffle iron, syrup bottles
    [2.3, 2.75, 3.2].forEach((x, i) => { for (let k = 0; k < 4 + i % 2; k++) { const [a, b] = p.pt(x, .4, 18 + k * 5); p.fill([[a - 4, b - 7], [a + 4, b - 7], [a, b + 1]], WAF); p.px(a - 4, b - 7, 8, 1, '#f0c078'); p.px(a - 1, b - 5, 2, 1, WAF2); } }); p.box(3.8, .15, 18, .9, .6, 4, '#565b66', '#3a3e46'); p.box(3.8, .15, 26, .9, .1, 8, '#565b66'); p.flat(3.9, .25, .7, .4, 22, WAF); { const [a, b] = p.pt(4.25, .4, 26); p.px(a - 2, b - 4 - (fr % 4) * 2, 2, 3, '#ffffff'); p.px(a + 3, b - 2 - ((fr + 2) % 4) * 2, 2, 3, '#ffffff'); }
    ['#4f2c1a', '#d93a5a', GOLD, '#8fdcc0'].forEach((k, i) => { p.cyl(5.1 + i * .42, .45, 18, 3, 11, k, CREAM); const [a, b] = p.pt(5.1 + i * .42, .45, 29); p.px(a, b - 5, 1, 5, CREAM); });
  })], { always: true, anim: 4 });
  // a cone taller than a person
  const gigante = I('soGigante', 15, 1, 2, 2, () => [P([.1, .1, 0, 1.8, 1.8, 104], p => {
    const [a, b] = p.pt(1, 1); p.oval(a, b, 22, 11, VIO); p.oval(a, b - 3, 22, 11, LILAC); p.fill([[a - 17, b - 46], [a + 17, b - 46], [a + 3, b - 4], [a - 3, b - 4]], WAF); p.fill([[a + 4, b - 46], [a + 17, b - 46], [a + 3, b - 4], [a + 1, b - 4]], '#c98a44'); for (let i = 0; i < 40; i++) { const w = 17 * (1 - i / 47) | 0; [(i * .9) % 12, (24 - i * .9) % 12].forEach(o => { for (let q = -w; q < w; q++) if ((((q - o) % 12) + 12) % 12 < 1) p.px(a + q, b - 45 + i, 1, 1, WAF2); }); }
    p.oval(a, b - 47, 19, 6, '#f0c078'); [['#f27a9b', -56, 19, 0], ['#fbeec2', -72, 17, -1], ['#8fdcc0', -87, 14, 1]].forEach(([k, y, R, o]) => { p.oval(a + o, b + y, R, R * .8 | 0, dim(k, .14)); p.oval(a + o - 1, b + y - 2, R - 2, (R * .8 | 0) - 2, k); p.oval(a + o - 6, b + y - 7, 5, 3, lit(k, .6)); }); [[8, -58], [-9, -52], [3, -70], [-5, -66], [6, -88], [-6, -82], [0, -92]].forEach(([x, y], i) => p.px(a + x, b + y, 4, 2, [GOLD, '#6fa8d8', ROSE, VIO][i % 4])); p.oval(a + 1, b - 101, 5, 5, '#d9263a'); p.px(a - 1, b - 104, 2, 2, '#ff9a9a'); p.px(a - 7, b - 58, 2, 4, INK); p.px(a + 4, b - 58, 2, 4, INK); p.px(a - 3, b - 53, 6, 1, INK); p.px(a - 2, b - 52, 4, 1, INK);
  })], { label: 'Casquinha gigante', verb: 'Dar uma lambida', use: [[15, 3, 'ny'], [16, 3, 'ny'], [14, 2, 'px'], [14, 1, 'px']], brinca: ['É de fibra de vidro. Gosto de… estátua.', 'Sua língua quase grudou!', 'Ela piscou para você. Ou foi o frio.'] });
  const SW = [0, .1, .15, .1, 0, -.1, -.15, -.1];
  const balanco = I('soBalanco', 13, 7, 3, 1, (on, fr) => [P([0, .05, 0, .16, .9, 50], p => { p.box(.05, .1, 0, .1, .1, 48, ROSE); p.box(.05, .8, 0, .1, .1, 48, ROSE); }),
    ...[0, 1].map(i => P([.5 + i, .3, 0, .9, .4, 48], p => { const s = on && on[i] === '1' ? SW[(fr + i * 3) % 8] * 2 : 0, x = .62 + i * 1.05, z = 8 + Math.abs(s) * 9; [x, x + .55].forEach(a => { for (let t = 0; t < 1; t += .06) { const [u, v] = p.pt(a, .5 + s * t, 48 - (48 - z) * t); p.px(u, v, 2, 2, t * 16 % 2 < 1 ? CREAM : ROSE); } }); p.box(x - .04, .34 + s, z - 2, .68, .32, 2, [MINT2, GOLD][i]); })),
    P([2.84, .05, 0, .16, .9, 56], p => { p.box(2.85, .1, 0, .1, .1, 48, ROSE); p.box(2.85, .8, 0, .1, .1, 48, ROSE); p.box(.05, .42, 48, 2.9, .16, 3, ROSE); for (let i = 0; i < 6; i++) p.box(.02 + i * .49, .1, 51, .49, .8, 3, i % 2 ? CREAM : MINT); })], { label: 'Balanço', verb: 'Balançar', swing: SW, anim: 8, seats: [Casa.kit.seat(13, 7, 'py', 9, .9, .5), Casa.kit.seat(14, 7, 'py', 9, .95, .5)] });
  const pinguim = I('soPinguim', 1, 1, 2, 2, (on, fr) => [P([.1, .1, 0, 1.8, 1.8, 40], p => { p.box(.1, .1, 0, 1.8, 1.8, 6, '#cfeef7', '#f2fcff'); p.box(.2, .2, 6, .7, .8, 9, '#b5e2f0', '#e6f8fd'); const [a, b] = p.pt(1.15, 1.15, 6), s = [0, 1, 0, -1][fr]; p.oval(a, b, 9, 4, '#a9d6e6'); p.oval(a, b - 10, 9, 11, '#2b3350'); p.oval(a, b - 8, 6, 8, '#ffffff'); p.oval(a, b - 21, 7, 6, '#2b3350'); p.oval(a, b - 19, 5, 4, '#ffffff'); p.px(a - 3, b - 21, 2, 2, INK); p.px(a + 2, b - 21, 2, 2, INK); p.px(a - 1, b - 19, 3, 2, '#f2a03c'); p.px(a - 7, b - 2, 5, 2, '#f2a03c'); p.px(a + 2, b - 2, 5, 2, '#f2a03c'); p.px(a - 7, b - 15, 14, 3, ROSE); p.px(a + 3, b - 13, 3, 6, ROSE); p.px(a - 12, b - 14 - s * 2, 4, 8, '#2b3350'); p.px(a + 8, b - 13 + s, 4, 8, '#2b3350'); pinta(p.g, [0, [0], []], a - 13, b - 12 - s * 2, 1); })], { label: 'Pinguim Picolé', verb: 'Cumprimentar', always: true, anim: 4, use: [[1, 3, 'ny'], [2, 3, 'ny'], [3, 1, 'nx'], [3, 2, 'nx']], brinca: ['Ele fez uma reverência. Que elegância!', 'Quá! Quer dizer… pinguim não faz quá. Mas ele fez.', 'O Picolé cochichou: “pede o de menta”.', 'High-five de nadadeira!'] });
  const freezer = I('soFreezer', 0, 6, 1, 2, () => [P([.05, .1, 0, .85, 1.8, 30], p => { p.box(.05, .1, 0, .85, 1.8, 20, '#ffffff'); p.decal([.91, .1, 19], 'x', art(29, 18, r => { r(0, 0, 29, 18, '#eef7f5'); r(2, 2, 25, 12, ROSE); write(r, 'PICOLE', 4, 5, 1, CREAM); })); p.flat(.12, .18, .7, 1.64, 20, '#5d7f98'); [['#8fd3e0', .3], ['#f27a9b', .7], ['#cfe86a', 1.1], ['#f7c93a', 1.5]].forEach(([k, y]) => { p.box(.2, y - .06, 20, .3, .18, 5, k); p.box(.55, y, 20, .22, .16, 4, k); }); p.flat(.12, .18, .7, .8, 21, 'rgba(210,238,245,.5)'); })], { label: 'Freezer de picolé', verb: 'Escolher', use: [[1, 6, 'nx'], [1, 7, 'nx']], loja: [{ nome: 'Picolé de limão', preco: 3, tipo: 'picole', frase: 'Azedinho na medida.' }, { nome: 'Picolé de uva', preco: 3, tipo: 'picole', frase: 'A língua ficou roxa!' }, { nome: 'Picolé premiado', preco: 4, tipo: 'picole', frase: 'Vamos ver o palito…', faz: J => setTimeout(() => { if (Math.random() < .3) J.ganha(12, 'Palito premiado! Ganhou 12 moedas.'); else J.diz('“Tente outra vez”, diz o palito.'); }, 2500) }] });
  // round table under a parasol; the stools around it are soft
  const parasol = (id, x, y, k) => I(id, x, y, 1, 1, () => [P([.06, .06, 0, .88, .88, 17], p => { p.cyl(.5, .5, 0, 6, 1, '#8d929a'); p.cyl(.5, .5, 1, 2, 13, CREAM); p.cyl(.5, .5, 14, 14, 2, k, CREAM); }), P([-.35, -.35, 44, 1.7, 1.7, 20], p => { const [a, b] = p.pt(.5, .5, 44); p.px(a - 1, b - 2, 2, 28, CREAM); p.oval(a, b, 27, 12, dim(k)); for (let i = 0; i < 8; i++) { const t = i * Math.PI / 4, u = t + Math.PI / 4; p.fill([[a, b - 18], [a + Math.cos(t) * 27, b - 3 + Math.sin(t) * 11], [a + Math.cos(u) * 27, b - 3 + Math.sin(u) * 11]], i % 2 ? CREAM : k); } p.oval(a, b - 19, 2, 2, GOLD); })]);
  const roda = (i, x, y, k) => [parasol('soSol' + i, x, y, k), stool(`soBa${i}`, x - 1, y, 'px', GOLD), stool(`soBb${i}`, x + 1, y, 'nx', LILAC), stool(`soBc${i}`, x, y + 1, 'ny', MINT2)];
  const items = [vitrine, caixa, maquinas, gigante, balanco, pinguim, freezer, ...roda(0, 4, 7, ROSE), ...roda(1, 8, 7, MINT2), ...roda(2, 4, 11, MINT2), ...roda(3, 14, 11, LILAC),
    I('soVaso1', 17, 13, 1, 1, () => plant(ROSE, true)), I('soVaso2', 0, 13, 1, 1, () => plant(MINT2, true)), I('soVaso3', 17, 4, 1, 1, () => plant(LILAC)),
    I('soLixo', 0, 10, 1, 1, () => [P([.1, .1, 0, .7, .8, 30], p => { p.cyl(.45, .5, 0, 9, 22, LILAC, INK); p.cyl(.45, .5, 22, 9, 2, ROSE, INK); })], { label: 'Lixeira', verb: 'Jogar o palito fora', use: [[1, 10, 'nx']], brinca: ['Palito no lixo, consciência limpa.', 'Cesta de três!'] })];
  const gente = [
    { id: 'soMel', nome: 'Mel', rota: [[5, 2, 24, 'sw'], [9, 2, 18, 'sw'], [12, 2, 14, 'sw'], [6, 1, 9, 'ne']], look: { age: 'adulto', skin: '#dc9c6c', hair: 'rabo', hairColor: '#c4492e', head: 'laco', headColor: '#e58bab', top: 'vestido', topColor: '#e58bab', shoe: 'canoalto', shoes: '#fbfcff' }, falas: { oi: ['Oi! Vai de casquinha, cascão ou copinho?', 'Bem-vindo à Bola a Bola!'], papo: ['O recorde da casa é de cinco bolas. Ninguém terminou sem se sujar.', 'Menta com maracujá. Confia em mim.', 'Pode provar tudo na pazinha. Eu finjo que não vi.', 'O Picolé é o funcionário do mês. De todos os meses.'], sozinho: ['Quem vai querer cobertura?', 'Saiu casquinha quentinha!', 'Morango fresquinho!'] } },
    { id: 'soRui', nome: 'Rui', banco: ['soBa0', 0], look: { age: 'adulto', weight: 'L', skin: '#ffdcc0', hair: 'curto', hairColor: '#5a3524', beard: 'cavanhaque', top: 'estampada', topColor: '#2f9c95', bottom: 'bermuda', bottomColor: '#80553a', shoe: 'chinelo' }, falas: { oi: ['Senta! Só não pega a minha colher.', 'E aí, qual vai ser?'], papo: ['Estou de dieta. Só três bolas.', 'Sorvete no frio é melhor: não derrete.', 'Minha teoria: chocolate combina com tudo, até com chocolate.'], sozinho: ['Hmmmm…', 'Ai, gelou o dente!', 'Só mais uma colherada.'] } },
    { id: 'soNina', nome: 'Nina', ritmo: 1.3, corre: true, rota: [[10, 5, 7, 'ne'], [6, 5, 6, 'ne'], [10, 9, 3, 's'], [11, 8, 5, 'e'], [15, 5]], look: { age: 'crianca', skin: '#87502f', hair: 'chiquinhas', hairColor: '#2b2230', head: 'gato', headColor: '#e58bab', top: 'listrada', topColor: '#7c58ab', bottom: 'saia', bottomColor: '#e58bab', shoe: 'sandalia' }, falas: { oi: ['Eu quero TODAS as bolas!', 'Oi! Você viu o pinguim? Ele mexe!'], papo: ['Céu azul tem gosto de azul.', 'Eu já deixei cair duas casquinhas hoje. O chão adorou.', 'Se balançar com sorvete na mão vira milkshake.'], sozinho: ['Quero de uva! Não, de coco!', 'Olha o tamanho daquele sorvete!', 'Pinguiiim!'] } }
  ];

  /* ---------- in the hand ---------- */
  function sobre(g, J) {
    const um = (s, x, y, dir) => { const [a, b] = J.tela(x + .5, y + .5), k = { n: -8, ne: -8, nw: 8, w: -9, sw: -9 }[dir] ?? 9; pinta(g, s, a + k, b - 9); };
    J.outros().forEach(o => { if (valido(o.dados?.s) && o.dados.s[1].length) um(o.dados.s, o.x, o.y, o.dir); }); if (meu) um(meu, J.x, J.y, J.eu.dir);
  }
  const usaMao = J => { if (!meu) return false; J.usa('lambidas'); comeu = -1e9; passo(J); return true; };
  const passo = J => {
    if (!meu) return; if (J.eu.cup) J.solta(); if (performance.now() - comeu < 25000) return; comeu = performance.now(); meu[1].pop(); if (meu[1].length === 0) { meu = null; J.conta('sorvete'); J.diz('Acabou… Só mais uma bola?'); } else if (meu[1].length === 1) { meu[2] = meu[2].filter(k => k !== 4); } mostra(J);
  };
  sala({ n: N, pre: 'So', nome: 'Sorveteria Bola a Bola', w: 18, d: 14, porta: 8, fundo, lado, tapete: [VIO, ROSE, CREAM], slab: ['#8a5a8e', '#d9a5bd'], floor, items, gente, sobre, passo, usaMao, saiu: J => { if (meu) { meu = null; J.segura('sorvete', 30000); } },
    lamps: [[5, 2, 90], [9, 2, 95], [13, 2, 90], [16, 2, 85], [2, 2, 70], [4, 6, 95], [9, 6, 100], [14, 7, 95], [4, 11, 95], [9, 11, 95], [14, 11, 90]] });
})();
}
