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
  function sala({ n, pre, w, d, porta, h = 84, fundo, lado, tapete, items, zona, meia = [], vao = 2, ...rest }) {
    const [a, b, c] = tapete, door = I('saida' + pre, porta, d - 1, vao, 1, () => [P([.1, .15, 0, vao - .2, .7, 1], p => { p.flat(.1, .15, vao - .2, .75, 1, a); p.flat(.2, .24, vao - .4, .57, 1, b); p.flat(.32, .32, vao - .64, .4, 1, c); })], { label: 'Saída para a rua', verb: 'Sair', saida: true, portal: true, noSolid: true, noShadow: true, use: Array.from({ length: vao }, (_, i) => [porta + i, d - 1, 'py']) });
    const T = () => true, F = () => false;
    Casa.juntar({ n, rect: [0, 0, w, d], entrada: [porta + 1, d - 2, 'ne'], zone: () => pre, zones: { [pre]: [rest.nome, '', [n * UP + porta, d - 3]] },
      walls: wall(n, [{ id: pre + 'Fundo', ax: 'Y', c: 0, a: 0, b: w, h, tall: T, face: fundo }, { id: pre + 'Lado', ax: 'X', c: 0, a: 0, b: d, h, tall: T, face: flip(lado) }, { id: pre + 'Rua', ax: 'Y', c: d, a: 0, b: w, doors: Array.from({ length: vao }, (_, i) => porta + i), tall: F }, { id: pre + 'Dir', ax: 'X', c: w, a: 0, b: d, tall: F }, ...meia]),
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
/* Catedral reformada (ilha 41). Tradição reformada: púlpito no centro com a Bíblia aberta, mesa da ceia, pia batismal, órgão, paredes claras
   e vitrais só de desenho geométrico. Sem imagens de Deus, de Cristo ou de santos, sem altar e sem velas. Nada se vende aqui dentro.
   O culto segue o relógio (Date.now()): começa a cada 5 minutos, igual para todos. Outros ouvem o órgão e o sino por J.divulga({m, k, s}):
   m = melodia, k = quantas vezes tocou, s = toques de sino.
   Versículos: Almeida Atualizada, conferidos um a um. Perguntas do catecismo: Breve Catecismo de Westminster (1647), em tradução livre.
   Melodias em domínio público: Salmo 100 do Saltério de Genebra (1551) e New Britain (1829). */
(() => {
  const { I, P, CHAIR, seat, art, mix, lit, dim, INK } = Casa.kit, { f, grain, write, sala, el, botao, grade, tela } = Mobilia;
  const N = 41, W = 19, D = 20, WOOD = '#7a4630', DARK = '#4a2a1e', OAK = '#a8673f', STONE = '#d9d2c2', WALL = '#f3eee2', GOLD = '#d9a83c', WINE = '#7a2636', LINHO = '#fffaf0', NAVY = '#2c3f66';

  /* ---------- words ---------- */
  const VERSOS = [['Salmo 119:105', 'Lâmpada para os meus pés é a tua palavra, e luz para o meu caminho.'], ['Salmo 23:1', 'O Senhor é o meu pastor; nada me faltará.'], ['Isaías 40:8', 'Seca-se a erva, e murcha a flor; mas a palavra de nosso Deus subsiste eternamente.'], ['Mateus 11:28', 'Vinde a mim, todos os que estais cansados e oprimidos, e eu vos aliviarei.'], ['João 14:6', 'Eu sou o caminho, e a verdade, e a vida; ninguém vem ao Pai, senão por mim.'], ['Romanos 1:17', 'Porque no evangelho é revelada, de fé em fé, a justiça de Deus, como está escrito: Mas o justo viverá da fé.'], ['Efésios 2:8', 'Porque pela graça sois salvos, por meio da fé; e isto não vem de vós, é dom de Deus.'], ['Romanos 11:36', 'Porque dele, e por ele, e para ele, são todas as coisas; glória, pois, a ele eternamente. Amém.'], ['Salmo 124:8', 'O nosso socorro está no nome do Senhor, que fez os céus e a terra.'], ['Salmo 95:6', 'Oh, vinde, adoremos e prostremo-nos; ajoelhemos diante do Senhor, que nos criou.']];
  const V = r => VERSOS.find(v => v[0] === r), cita = r => `“${V(r)[1]}” (${r})`;
  const SOLAS = [ // from the door to the pulpit
    ['SCRIPTURA', 'Sola Scriptura', 'Somente a Escritura', 'A Bíblia é a única regra infalível de fé e de vida. Tradições e mestres ajudam, mas são julgados por ela.', 'Isaías 40:8'],
    ['GRATIA', 'Sola Gratia', 'Somente a graça', 'A salvação é presente de Deus, do começo ao fim. Ninguém a compra nem a merece.', 'Efésios 2:8'],
    ['FIDE', 'Sola Fide', 'Somente a fé', 'Deus declara justo quem confia em Cristo, e não por causa das obras. As boas obras vêm depois, como fruto.', 'Romanos 1:17'],
    ['CHRISTUS', 'Solus Christus', 'Somente Cristo', 'Cristo é o único mediador entre Deus e os homens. A obra dele na cruz é completa.', 'João 14:6'],
    ['GLORIA', 'Soli Deo Gloria', 'Glória somente a Deus', 'Tudo existe para a glória de Deus: o culto, o trabalho, o estudo e o descanso.', 'Romanos 11:36']];
  const CATECISMO = [ // [question, right answer, two wrong ones]
    ['Qual é o fim principal do homem?', 'Glorificar a Deus e alegrar-se nele para sempre', 'Ser bem-sucedido e admirado por todos', 'Conhecer todos os lugares do mundo'],
    ['Que regra Deus deu para nos ensinar a glorificá-lo?', 'A Palavra de Deus, no Antigo e no Novo Testamento', 'O costume da maioria', 'O sentimento de cada um'],
    ['O que as Escrituras ensinam principalmente?', 'O que crer sobre Deus e o que ele requer de nós', 'A data de todos os acontecimentos futuros', 'Como ficar rico'],
    ['Há mais de um Deus?', 'Não, há um só: o Deus vivo e verdadeiro', 'Sim, um para cada povo', 'Ninguém nunca respondeu isso'],
    ['Quantas pessoas há na Divindade?', 'Três: Pai, Filho e Espírito Santo, um só Deus', 'Só uma, com três nomes', 'Três deuses diferentes'],
    ['O que é pecado?', 'Não se conformar à lei de Deus ou desobedecer a ela', 'Só aquilo que os outros descobrem', 'Só os crimes muito graves'],
    ['Quem é o Redentor dos eleitos de Deus?', 'O Senhor Jesus Cristo, verdadeiro Deus e verdadeiro homem', 'O profeta Moisés', 'O apóstolo Paulo'],
    ['O que é a justificação?', 'Um ato da livre graça de Deus, recebido só pela fé', 'Um prêmio por boas obras', 'Uma desculpa bem contada'],
    ['Quais são os sacramentos do Novo Testamento?', 'O batismo e a ceia do Senhor', 'O casamento e a ordenação', 'São sete ao todo'],
    ['O que é a oração?', 'Apresentar a Deus os nossos desejos, em nome de Cristo, com confissão e gratidão', 'Repetir palavras sem pensar nelas', 'Pedir ajuda aos que já morreram']];

  /* ---------- the service: [name, line of the minister or f(turn), melody?], 9 seconds each ---------- */
  const PREGA = [['Salmo 23:1', 'Repare: não diz que nada vai doer. Diz que o Pastor não vai embora.'], ['Mateus 11:28', 'Cristo não chama os fortes. Chama os cansados. Então há lugar para nós.'], ['Salmo 119:105', 'Uma lâmpada não mostra a estrada inteira. Mostra o próximo passo, e basta.'], ['Isaías 40:8', 'Tudo o que hoje parece grande vai passar. A Palavra de Deus fica.']];
  const CULTO = [['Chamada à adoração', () => V('Salmo 95:6')[1]], ['Invocação', () => V('Salmo 124:8')[1]], ['Confissão de pecados', () => 'Em silêncio, confessemos a Deus os nossos pecados.'], ['Certeza do perdão', () => V('Efésios 2:8')[1]], ['Canto do Salmo 100', () => 'De pé, cantemos ao Senhor o Salmo 100!', 0], ['Canto do Salmo 100', () => 'Servi ao Senhor com alegria!'], ['Leitura da Palavra', v => V(PREGA[v][0])[1]], ['Pregação', v => PREGA[v][1]], ['Oração', () => 'Oremos. Senhor, grava a tua Palavra em nós. Amém.'], ['Bênção', () => 'O Senhor te abençoe e te guarde, e te dê a paz. Ide em paz!']];
  const CICLO = 300, PASSO = 9, agora = () => { const t = Date.now() / 1000, u = t % CICLO, i = Math.floor(u / PASSO); return { i: i < CULTO.length ? i : -1, vez: Math.floor(t / CICLO), falta: Math.ceil(CICLO - u) }; };
  const espera = s => s > 90 ? `${Math.round(s / 60)} minutos` : s > 50 ? '1 minuto' : `${s} segundos`;

  /* ---------- organ and bell ---------- */
  const MUSICAS = [['Salmo 100 (Genebra, 1551)', .5, [[67, 2], [67, 1], [66, 1], [64, 1], [62, 1], [67, 1], [69, 1], [71, 2], [71, 2], [71, 1], [71, 1], [69, 1], [67, 1], [72, 1], [71, 1], [69, 2], [67, 2], [69, 1], [71, 1], [69, 1], [67, 1], [64, 1], [66, 1], [67, 2], [74, 2], [71, 1], [67, 1], [69, 1], [72, 1], [71, 1], [69, 1], [67, 3]]],
    ['Maravilhosa Graça (1829)', .52, [[62, 1], [67, 2], [71, .5], [67, .5], [71, 2], [69, 1], [67, 2], [64, 1], [62, 2], [62, 1], [67, 2], [71, .5], [67, .5], [71, 2], [69, 1], [74, 5], [71, 1], [74, 1.5], [71, .5], [74, .5], [71, .5], [67, 2], [62, 1], [64, 1.5], [67, .5], [67, .5], [64, .5], [62, 2], [62, 1], [67, 2], [71, .5], [67, .5], [71, 2], [69, 1], [67, 3]]]];
  const hz = m => 440 * 2 ** ((m - 69) / 12), nota = (J, m, s, v = 1) => { J.bip(hz(m), s, 'triangle', .07 * v); J.bip(hz(m + 12), s, 'sine', .025 * v); J.bip(hz(m - 12), s, 'sine', .05 * v); J.bip(hz(m + 19), s * .8, 'sine', .01 * v); };
  let fila = [], ate = 0, eu = { m: 0, k: 0, s: 0 }; const visto = new Map();
  const toca = (i, v) => { const t = performance.now(); if (t < ate) return false; let a = t + 60; fila = MUSICAS[i][2].map(([m, d]) => { const n = [a, m, d * MUSICAS[i][1] * 1.25, v]; a += d * MUSICAS[i][1] * 1000; return n; }); ate = a; return true; };
  const sino = J => [0, 1.1, 2.2].forEach(a => { J.bip(392, 1, 'sine', .09, a); J.bip(988, .5, 'sine', .03, a); J.bip(1318, .25, 'triangle', .02, a); });
  const tocar = (J, i) => { if (!toca(i, 1)) return J.diz('O órgão já está tocando. Espere a música acabar.'); eu = { ...eu, m: i, k: eu.k + 1 }; J.divulga(eu); J.diz('♪ ' + MUSICAS[i][0] + ' ♪', 5000); };
  function teclado(J) {
    const BR = [60, 62, 64, 65, 67, 69, 71, 72, 74, 76], PR = [[61, 1], [63, 2], [66, 4], [68, 5], [70, 6], [73, 8], [75, 9]], TEC = 'asdfghjklç', nomes = 'Dó Ré Mi Fá Sol Lá Si Dó Ré Mi'.split(' '); let on = 0, tm = 0;
    const c = tela(200, 74, 460, (x, y, e) => { e.preventDefault(); const p = y < 44 && PR.find(([, k]) => Math.abs(x - k * 20) < 7); bate(p ? p[0] : BR[Math.min(9, Math.max(0, x / 20 | 0))]); }), g = c.getContext('2d'); c.tabIndex = 0; c.setAttribute('role', 'application'); c.setAttribute('aria-label', 'Teclado do órgão. Use as teclas de A até Ç.');
    const pinta = () => { const r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; BR.forEach((m, i) => { r(i * 20, 0, 20, 74, INK); r(i * 20 + 1, 0, 18, 72, on === m ? '#ffd873' : LINHO); r(i * 20 + 1, 68, 18, 4, '#d9ccb0'); write(r, nomes[i].toUpperCase().normalize('NFD').replace(/[^A-Z]/g, ''), i * 20 + 5, 58, 1, '#8a7a68'); }); PR.forEach(([m, k]) => { r(k * 20 - 6, 0, 12, 44, INK); r(k * 20 - 5, 0, 10, 41, on === m ? GOLD : '#3a3540'); }); };
    const bate = m => { on = m; pinta(); nota(J, m, .9); clearTimeout(tm); tm = setTimeout(() => { on = 0; pinta(); }, 260); };
    c.addEventListener('keydown', e => { const i = TEC.indexOf(e.key.toLowerCase()); if (i >= 0 && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); e.stopPropagation(); bate(BR[i]); } }); pinta();
    const fechar = J.painel('Órgão de tubos', el('div', { style: 'display:grid;gap:12px' }, el('p', { style: 'margin:0' }, 'Toque nas teclas, ou use de A até Ç no teclado. As duas melodias abaixo são ouvidas por todos na catedral.'), c, grade(150, ...MUSICAS.map(([n], i) => botao(n, () => { fechar(); tocar(J, i); }, { style: 'min-height:48px' })))), { largo: true, aoFechar: () => clearTimeout(tm) }); c.focus({ preventScroll: true });
  }

  /* ---------- panels ---------- */
  const texto = (t, s = '') => el('p', { style: 'margin:0;' + s }, t), livro = 'background:#fffaf0;border:2px solid ' + INK + ';padding:14px;font-size:18px;line-height:1.45';
  function biblia(J) {
    let i = J.lembra('ca.verso', 0) % VERSOS.length || 0; const ref = el('strong', { style: 'display:block;margin-bottom:6px;color:' + WINE }), t = el('span'), q = el('div', { style: livro + ';min-height:8.6em', ariaLive: 'polite' }, ref, t);
    const vai = d => { i = (i + d + VERSOS.length) % VERSOS.length; J.guarda('ca.verso', i); ref.textContent = VERSOS[i][0]; t.textContent = VERSOS[i][1]; };
    vai(0); J.painel('Bíblia aberta', el('div', { style: 'display:grid;gap:12px' }, q, el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:8px' }, botao('Página anterior', () => vai(-1), { style: 'min-height:48px' }), botao('Próxima página', () => vai(1), { className: 'vai', style: 'min-height:48px' }))));
  }
  const sola = (J, i) => { const [, latim, pt, t, r] = SOLAS[i]; J.painel(latim, el('div', { style: 'display:grid;gap:12px' }, texto(pt + '.', 'font-weight:700;font-size:20px'), texto(t), texto(cita(r), livro))); };
  function catecismo(J) {
    const ordem = CATECISMO.map((_, i) => i).sort(() => Math.random() - .5).slice(0, 5), corpo = el('div', { style: 'display:grid;gap:10px' }); let k = 0, certas = 0;
    const mostra = () => {
      if (k === ordem.length) { J.recorde('catecismo', certas); corpo.replaceChildren(texto(`Você acertou ${certas} de ${ordem.length}.`, 'font-weight:700;font-size:20px'), texto(certas === 5 ? 'Muito bem! A Ester vai querer estudar com você.' : 'Catecismo se aprende aos poucos, repetindo. Volte quando quiser.'), botao('Responder outras perguntas', () => { fechar(); catecismo(J); }, { className: 'vai', style: 'min-height:48px' })); corpo.querySelector('button').focus({ preventScroll: true }); return; }
      const [q, boa, ...ruins] = CATECISMO[ordem[k]], diz = texto('', 'min-height:1.5em;font-weight:700'), l = [boa, ...ruins].sort(() => Math.random() - .5); diz.setAttribute('aria-live', 'polite');
      const bs = l.map(a => botao(a, () => { const ok = a === boa; certas += ok; bs.forEach((b, i) => { b.disabled = true; if (l[i] === boa) { b.style.background = '#cfe6c4'; b.style.opacity = 1; } }); diz.textContent = ok ? 'Isso mesmo!' : 'A resposta do catecismo é a marcada em verde.'; J.bip(ok ? 660 : 330, .15, 'triangle', .05); const n = botao(k === ordem.length - 1 ? 'Ver o resultado' : 'Próxima pergunta', () => { k++; mostra(); }, { className: 'vai', style: 'min-height:48px' }); corpo.append(n); n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' }); }, { style: 'text-align:left;min-height:48px;line-height:1.25;padding:8px 12px' }));
      corpo.replaceChildren(texto(`Pergunta ${k + 1} de ${ordem.length}`), texto(q, 'font-weight:700;font-size:19px'), ...bs, diz);
    };
    mostra(); const fechar = J.painel('Breve Catecismo', corpo);
  }
  function ordem(J) { const a = agora(); J.painel('Ordem do culto', el('div', { style: 'display:grid;gap:12px' }, texto(a.i < 0 ? `O próximo culto começa em ${espera(a.falta)}. Sente-se e fique à vontade.` : 'O culto está acontecendo agora.', 'font-weight:700'), el('ol', { style: 'margin:0;padding-left:1.4em;line-height:1.7' }, ...CULTO.filter((c, i) => !i || c[0] !== CULTO[i - 1][0]).map(([n]) => el('li', a.i >= 0 && CULTO[a.i][0] === n ? { style: 'font-weight:700;color:' + WINE } : {}, n))))); }
  const oferta = J => [1, 5, 10].map(n => [`Ofertar ${n} ${n === 1 ? 'moeda' : 'moedas'}`, () => { if (J.paga(n)) { J.bip(880, .1, 'sine', .05); J.diz('Oferta entregue, com alegria.'); } }]);
  const ora = J => { J.diz('(em oração, em silêncio)', 6000); };

  /* ---------- glass, walls, floor ---------- */
  const AZ = '#4f7fb8', VI = '#8a4a7a', AM = '#f0c45a', VE = '#5f9a72', CE = '#cfe6ea', RO = '#c4504a';
  // pointed window: a border of coloured lozenges around pale glass, with a star of coloured glass at the top
  const vitral = (r, x, y, w, h, tom) => {
    const top = i => { const d = Math.abs(i + .5 - w / 2) / (w / 2); return Math.round(w * .75 * (1 - Math.sqrt(1 - d ** 2 * .98)) + d * w * .16); };
    for (let i = -3; i < w + 3; i++) { const t = top(Math.min(w - 1, Math.max(0, i))); r(x + i, y + t - 4, 1, h - t + 6, i < -1 || i > w ? '#c9bfa8' : '#b3a88f'); }
    for (let i = 0; i < w; i++) for (let j = top(i); j < h; j++) {
      const m = Math.min(i, w - 1 - i), a = f(i - w / 2 + j, 10), b = f(i - w / 2 - j, 10), k = Math.floor((m + j) / 10) + Math.floor((j - m + 200) / 10); let c = [CE, '#e6f1ea', CE, '#fbeecb'][f(k, 4)]; if (m < 5 || j > h - 7) c = tom[f(Math.floor((m + j) / 5), tom.length)]; const dx = i + .5 - w / 2, dy = j - w * .62, q = Math.hypot(dx, dy); if (q < w * .27) c = tom[f(Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI / 4)), 2) * 2 % tom.length]; if (q < w * .09) c = AM;
      const chumbo = a < 1 || b < 1 || Math.abs(q - w * .27) < .6 || m === 5 || j === h - 7; r(x + i, y + j, 1, 1, chumbo ? '#4a5160' : c);
    }
    r(x + (w >> 1) - 1, y + Math.round(w * .95), 2, h - Math.round(w * .95), '#c9bfa8'); r(x - 5, y + h, w + 10, 4, '#c9bfa8'); r(x - 5, y + h, w + 10, 1, '#e6ddc8');
  };
  const pilar = (r, x, w, h) => { r(x, 0, w, h, '#e2dac8'); r(x, 0, 2, h, '#f6f1e6'); r(x + w - 2, 0, 2, h, '#c4baa4'); r(x - 2, 16, w + 4, 4, '#cfc5b0'); r(x - 1, 14, w + 2, 2, '#e9e1d0'); r(x - 2, h - 8, w + 4, 8, '#cfc5b0'); };
  const base = (r, w, h) => { r(0, 0, w, h, WALL); for (let i = 0; i < w * h / 260; i++) r(grain(i, 3) * w, grain(i, 8) * h, 5, 1, '#eae3d3'); r(0, h - 30, w, 30, WOOD); r(0, h - 32, w, 3, lit(WOOD, .2)); r(0, h - 4, w, 4, DARK); for (let x = 3; x < w; x += 16) { r(x, h - 26, 11, 19, DARK); r(x + 1, h - 25, 10, 18, lit(WOOD, .1)); } r(0, 0, w, 5, '#c9bfa8'); };
  const fundo = (r, w, h) => { base(r, w, h); [58, 234].forEach(x => pilar(r, x, 11, h)); vitral(r, 14, 14, 32, 58, [AZ, AM, VI]); vitral(r, 258, 14, 32, 58, [AZ, AM, VI]); };
  const lado = (r, w, h) => { base(r, w, h); const T = [[AZ, AM, RO], [VE, AM, AZ], [VI, AM, AZ], [AZ, AM, VE], [RO, AM, AZ]]; for (let i = 0; i < 5; i++) vitral(r, i * 64 + 17, 12, 30, 58, T[i]); for (let i = 0; i <= 5; i++) pilar(r, Math.max(0, Math.min(w - 8, i * 64 - 5)), 10, h); };
  const floor = (x, y) => { const k = grain(Math.floor(x * 8), Math.floor(y * 8)), a = f(x), b = f(y); if (y < 6.5 && x > 2 && x < 17) { if (y > 6.3 || x < 2.15 || x > 16.85) return DARK; return f(y * 3) < .1 ? '#8a5636' : grain(Math.floor(y * 3), Math.floor(x / 2 + Math.floor(y * 3) * .37)) < .5 ? '#a86c44' : '#b0744a'; } if (x > 8.1 && x < 10.9 && y > 6.5) return x < 8.3 || x > 10.7 ? GOLD : x < 8.4 || x > 10.6 ? '#5d1c2a' : k < .12 ? '#702131' : WINE; if (a < .035 || b < .035) return '#a9a496'; return (Math.floor(x) + Math.floor(y)) % 2 ? (k < .1 ? '#cfc8b8' : STONE) : (k < .1 ? '#8b929c' : '#969da6'); };

  /* ---------- pieces ---------- */
  const orgao = I('caTubos', 4, 0, 11, 1, () => [P([0, 0, 0, 11, .95, 110], p => {
    [[.1, .5], [10.6, .5]].forEach(([x]) => p.box(x, .5, 0, .3, .3, 42, '#e2dac8')); p.box(0, 0, 40, 11, .95, 12, WOOD, OAK);
    p.decal([0, .96, 52], 'y', art(176, 12, r => { r(0, 0, 176, 12, WOOD); r(0, 0, 176, 1, GOLD); r(0, 11, 176, 1, GOLD); write(r, 'SOLI DEO GLORIA', 29, 1, 2, '#ffe3a0'); }));
    const C = art(176, 58, r => { // towers of pipes, the tall ones in the middle and at the ends
      const torre = (x, w, h, n) => { r(x, 58 - h, w, h, DARK); r(x - 1, 55 - h, w + 2, 4, OAK); r(x - 2, 53 - h, w + 4, 2, GOLD); const t = (w - 2) / n; for (let i = 0; i < n; i++) { const q = Math.round(x + 1 + i * t), l = Math.max(2, Math.round(t) - 1), up = Math.round(Math.abs(i - (n - 1) / 2) * 2), y = 61 - h + up; r(q, y, l, 58 - y, '#aab3bd'); r(q, y, 1, 58 - y, '#eef3f6'); if (l > 3) r(q + l - 1, y, 1, 58 - y, '#7f8893'); const b = 48 - up; r(q, b, l, 2, INK); r(q, b + 2, l, 1, GOLD); r(q, y, l, 1, INK); } r(x, 56, w, 2, OAK); };
      torre(14, 28, 40, 7); torre(134, 28, 40, 7); torre(44, 24, 32, 8); torre(108, 24, 32, 8); torre(2, 14, 46, 2); torre(160, 14, 46, 2); torre(68, 40, 54, 7);
    }); p.decal([0, .62, 110], 'y', C);
  })], { label: 'Órgão de tubos', noSolid: true, noShadow: true });
  const pulpito = I('caPulpito', 8, 3, 3, 1, () => [P([0, 0, 0, 3, 1, 40], p => {
    p.box(.1, .1, 0, 2.8, .8, 5, DARK, WOOD); p.box(.55, .15, 5, 1.9, .7, 23, WOOD, OAK); p.decal([.55, .86, 28], 'y', art(30, 23, r => { r(0, 0, 30, 23, WOOD); r(0, 0, 30, 2, GOLD); r(0, 21, 30, 2, DARK); [2, 11, 20].forEach(x => { r(x, 4, 8, 15, DARK); r(x + 1, 5, 7, 14, OAK); r(x + 2, 7, 5, 10, WOOD); }); })); p.box(.4, .08, 28, 2.2, .86, 2, OAK, lit(OAK, .2));
    p.quad([[.95, .92, 31], [2.05, .92, 31], [2.05, .2, 37], [.95, .2, 37]], WINE); p.quad([[1.02, .85, 32], [1.48, .85, 32], [1.48, .24, 37], [1.02, .24, 37]], LINHO); p.quad([[1.52, .85, 32], [1.98, .85, 32], [1.98, .24, 37], [1.52, .24, 37]], '#f3ead6'); for (let i = 0; i < 4; i++) [1.08, 1.58].forEach(x => { const y = .76 - i * .13, z = 32.7 + i * 1.05; p.quad([[x, y, z], [x + .32, y, z], [x + .32, y - .04, z + .4], [x, y - .04, z + .4]], '#9a8f80'); }); p.quad([[1.7, .95, 30], [1.76, .95, 30], [1.76, .95, 24], [1.7, .95, 24]], '#c4362f');
  })], { label: 'Púlpito e Bíblia aberta', verb: 'Ler a Bíblia', use: [[9, 4, 'ny'], [8, 4, 'ny'], [10, 4, 'ny']], acoes: J => [['Ler a Bíblia', () => biblia(J)], ['Ver a ordem do culto', () => ordem(J)]] });
  const mesa = I('caMesa', 8, 5, 3, 1, () => [P([.05, .05, 0, 2.9, .9, 32], p => {
    p.box(.15, .15, 0, 2.7, .7, 15, WOOD); p.decal([.15, .86, 15], 'y', art(43, 15, r => { r(0, 0, 43, 15, WOOD); r(1, 1, 41, 13, DARK); r(2, 2, 39, 11, WOOD); write(r, 'EM MEMORIA', 2, 2, 1, '#ffe3a0'); write(r, 'DE MIM', 10, 8, 1, '#ffe3a0'); })); p.box(.05, .08, 15, 2.9, .84, 2, OAK, LINHO); 
    { const [a, b] = p.pt(1, .5, 17); p.oval(a, b, 10, 4, '#aab3bd'); p.oval(a, b - 1, 9, 3, '#e6ebee'); p.oval(a, b - 4, 7, 4, '#a8673f'); p.oval(a, b - 5, 6, 3, '#d9a05a'); p.px(a - 3, b - 7, 2, 2, '#f0c98a'); p.px(a + 1, b - 7, 2, 2, '#f0c98a'); } { const [a, b] = p.pt(1.75, .5, 17); p.oval(a, b, 4, 2, '#aab3bd'); p.px(a - 1, b - 6, 2, 6, '#c9d1d6'); p.px(a - 4, b - 12, 8, 6, '#aab3bd'); p.px(a - 3, b - 12, 2, 5, '#eef3f6'); p.px(a - 3, b - 12, 6, 1, WINE); } p.cyl(2.4, .5, 17, 4, 9, '#aab3bd', '#6d2333');
  })], { label: 'Mesa do Senhor', verb: 'Olhar', use: [[9, 6, 'ny'], [8, 6, 'ny'], [10, 6, 'ny']], acoes: J => [['Olhar a mesa da ceia', () => J.painel('Mesa do Senhor', el('div', { style: 'display:grid;gap:12px' }, texto('Aqui a igreja celebra a ceia do Senhor, com pão e vinho. É uma mesa, e não um altar: o sacrifício de Cristo foi feito uma vez por todas.'), texto('“Porque todas as vezes que comerdes deste pão e beberdes do cálice estareis anunciando a morte do Senhor, até que ele venha.” (1 Coríntios 11:26)', livro)))]] });
  const pia = I('caPia', 5, 5, 1, 1, () => [P([.05, .05, 0, .9, .9, 26], p => { p.cyl(.5, .5, 0, 9, 3, '#c9bfa8'); p.cyl(.5, .5, 3, 4, 12, STONE); p.cyl(.5, .5, 15, 11, 5, '#e2dac8', '#c9bfa8'); const [a, b] = p.pt(.5, .5, 20); p.oval(a, b, 8, 4, '#7fb6cc'); p.px(a - 4, b - 1, 5, 1, '#d6eef5'); })], { label: 'Pia batismal', verb: 'Olhar', use: [[5, 6, 'ny'], [4, 5, 'px'], [6, 5, 'nx']], acoes: J => [['Olhar a pia batismal', () => J.painel('Pia batismal', el('div', { style: 'display:grid;gap:12px' }, texto('O batismo com água, em nome do Pai, do Filho e do Espírito Santo, é sinal e selo da aliança da graça. Aqui são batizados os que creem e também os filhos deles.'), texto('“Porque a promessa vos pertence a vós, a vossos filhos, e a todos os que estão longe: a quantos o Senhor nosso Deus chamar.” (Atos 2:39)', livro)))]] });
  const consola = [I('caConsole', 13, 3, 2, 1, () => [P([.05, .1, 0, 1.9, .85, 34], p => {
    p.box(.05, .1, 0, 1.9, .5, 32, WOOD, OAK); p.box(.05, .6, 14, 1.9, .32, 4, OAK); p.decal([.05, .61, 32], 'y', art(30, 32, r => { r(0, 0, 30, 32, WOOD); r(3, 2, 24, 9, '#f3ead6'); for (let i = 0; i < 3; i++) r(5, 4 + i * 2, 20, 1, '#9a8f80'); r(2, 12, 26, 3, LINHO); for (let x = 4; x < 27; x += 3) r(x, 12, 1, 2, INK); r(4, 24, 22, 1, DARK); for (let x = 3; x < 27; x += 4) r(x, 26, 2, 6, DARK); })); p.flat(.12, .66, 1.76, .24, 18, LINHO); for (let i = 1; i < 14; i++) p.flat(.12 + i * .125, .66, .04, .14, 18, INK); [.12, 1.74].forEach(x => [21, 25, 29].forEach(z => p.quad([[x, .62, z], [x + .1, .62, z], [x + .1, .62, z + 2], [x, .62, z + 2]], GOLD)));
  })], { label: 'Teclado do órgão', verb: 'Tocar', use: [[12, 3, 'px'], [15, 3, 'nx']], acoes: J => [['Tocar o teclado', () => teclado(J)], ...MUSICAS.map(([n], i) => ['Tocar ' + n, () => tocar(J, i)])] }),
  I('caBanqueta', 13, 4, 2, 1, () => [P([.1, .3, 0, 1.8, .45, 9], p => { p.box(.15, .35, 0, .15, .35, 7, DARK); p.box(1.7, .35, 0, .15, .35, 7, DARK); p.box(.1, .3, 7, 1.8, .45, 2, OAK, lit(OAK, .15)); })], { label: 'Banco do organista', verb: 'Sentar', soft: true, seats: [seat(13, 4, 'ny', 9), seat(14, 4, 'ny', 9)] })];
  const pew = (id, x, y) => I(id, x, y, 5, 1, () => [P([.05, .2, 0, 4.9, .5, 9], p => { p.box(.1, .25, 0, 4.8, .4, 6, DARK); p.box(.05, .2, 6, 4.9, .5, 3, OAK, lit(OAK, .12)); }), P([0, .72, 0, 5, .2, 20], p => {
    p.box(.05, .72, 0, 4.9, .14, 17, WOOD, lit(OAK, .1)); p.decal([.05, .87, 17], 'y', art(78, 17, r => { r(0, 0, 78, 17, WOOD); r(0, 0, 78, 2, OAK); for (let i = 0; i < 5; i++) { r(3 + i * 15, 3, 12, 11, DARK); r(4 + i * 15, 4, 11, 10, lit(WOOD, .1)); } [19, 49].forEach(a => { r(a, 6, 6, 5, WINE); r(a + 1, 7, 4, 1, GOLD); r(a - 1, 11, 8, 2, OAK); }); })); [0, 4.88].forEach(a => p.box(a, .2, 0, .12, .74, 19, DARK, OAK));
  })], { label: 'Banco da igreja', verb: 'Sentar', sentado: true, seats: Array.from({ length: 5 }, (_, i) => seat(x + i, y, 'ny', 9, .5, .45)), acoes: J => [['Orar em silêncio', () => ora(J), false], ['Ler um salmo', () => J.painel('Saltério', el('div', { style: 'display:grid;gap:12px' }, ...['Salmo 23:1', 'Salmo 95:6', 'Salmo 124:8'].map(q => texto(cita(q), livro))))]] });
  const placa = SOLAS.map(([n], i) => { const y = 16 - i * 4; return I('caSola' + i, 0, y, 1, 4, () => [P([0, .4, 6, .06, 3.2, 20], p => p.decal([.05, .45, 25], 'x', art(50, 17, r => { r(0, 0, 50, 17, GOLD); r(1, 1, 48, 15, NAVY); const a = i === 3 ? 'SOLUS' : i === 4 ? 'SOLI DEO' : 'SOLA'; write(r, a, Math.round(25 - a.length * 2), 2, 1, '#ffe3a0'); write(r, n, Math.round(25 - n.length * 2), 9, 1, LINHO); })))], { label: SOLAS[i][1], verb: 'Ler a placa', noSolid: true, noShadow: true, use: [[1, y + 1, 'nx'], [1, y + 2, 'nx']], acoes: J => [['Ler a placa', () => sola(J, i)]] }); });
  const cofre = I('caCofre', 5, 18, 1, 1, () => [P([.15, .2, 0, .7, .6, 22], p => { p.box(.2, .25, 0, .6, .5, 14, WOOD); p.box(.15, .2, 14, .7, .6, 3, OAK, lit(OAK, .15)); p.flat(.35, .45, .3, .08, 17, INK); p.decal([.2, .76, 13], 'y', art(10, 11, r => { r(0, 0, 10, 11, WOOD); r(2, 3, 6, 5, GOLD); r(4, 4, 2, 3, DARK); })); })], { label: 'Cofre de ofertas', verb: 'Ofertar', use: [[6, 18, 'nx'], [4, 18, 'px'], [5, 17, 'py']], acoes: oferta });
  const estante = I('caCatecismo', 13, 18, 2, 1, () => [P([.05, .1, 0, 1.9, .8, 26], p => { [[.15, .2], [1.75, .2], [.15, .7], [1.75, .7]].forEach(([a, b]) => p.box(a, b, 0, .1, .1, 12, DARK)); p.box(.05, .1, 12, 1.9, .8, 3, OAK, lit(OAK, .15)); [[.2, .25, WINE], [.2, .55, NAVY], [.75, .3, '#3f6a4a'], [1.35, .25, WINE], [1.35, .55, '#3f6a4a']].forEach(([a, b, k], i) => { for (let j = 0; j < 1 + i % 3; j++) p.box(a, b, 15 + j * 2, .4, .26, 2, k, lit(k, .2)); }); })], { label: 'Mesa do catecismo', verb: 'Estudar', use: [[13, 17, 'py'], [14, 17, 'py'], [12, 18, 'px'], [15, 18, 'nx']], acoes: J => [['Responder ao Breve Catecismo', () => catecismo(J)]] });
  const corda = I('caSino', 1, 0, 1, 1, () => [P([.3, .3, 0, .4, .4, 106], p => { const [a, b] = p.pt(.5, .5, 0); p.px(a, b - 106, 1, 106, INK); p.px(a + 1, b - 106, 1, 106, '#d9ccb0'); p.px(a - 1, b - 40, 4, 16, WINE); p.px(a - 1, b - 40, 1, 16, '#a8485a'); p.px(a - 1, b - 24, 4, 2, GOLD); p.oval(a + 1, b, 4, 2, '#d9ccb0'); })], { label: 'Corda do sino', verb: 'Tocar o sino', noShadow: true, use: [[1, 1, 'ny'], [2, 0, 'nx']], acoes: J => [['Tocar o sino', () => { const t = performance.now(); if (t < (J.caSino || 0)) return J.diz('O sino ainda está soando.'); J.caSino = t + 3500; sino(J); eu = { ...eu, s: eu.s + 1 }; J.divulga(eu); J.diz('Blém… blém… blém…'); }]] });
  const quadro = I('caQuadro', 16, 0, 2, 1, () => [P([.3, .1, 0, 1.4, .5, 52], p => { p.box(.92, .3, 0, .16, .16, 16, DARK); p.box(.6, .2, 0, .8, .36, 3, DARK); p.box(.3, .28, 16, 1.4, .16, 34, WOOD, OAK); p.decal([.35, .45, 48], 'y', art(21, 31, r => { r(0, 0, 21, 31, '#f7f1e2'); r(0, 0, 21, 7, NAVY); write(r, 'SALMO', 1, 1, 1, '#ffe3a0'); ['100', '23', '95'].forEach((t, i) => write(r, t, Math.round(11 - t.length * 2), 10 + i * 7, 1, INK)); })); })], { label: 'Quadro dos salmos', verb: 'Ver', use: [[16, 1, 'ny'], [17, 1, 'ny']], acoes: J => [['Ver a ordem do culto', () => ordem(J)]] });
  // brass chandelier on a long chain
  const lustre = (id, y) => I(id, 9, y, 1, 1, () => [P([-.6, -.6, 62, 2.2, 2.2, 60], p => { const [a, b] = p.pt(.5, .5, 66); p.px(a, b - 58, 1, 48, '#8a6a2a'); p.oval(a, b, 20, 7, '#8a6a2a'); p.oval(a, b - 1, 18, 5, GOLD); p.px(a - 2, b - 12, 5, 14, GOLD); p.oval(a, b + 4, 5, 4, '#e8bd58'); [[-18, 0], [-10, 5], [0, 7], [10, 5], [18, 0], [-10, -6], [10, -6]].forEach(([x, z]) => { p.px(a + x - 1, b + z - 7, 3, 6, LINHO); p.px(a + x - 1, b + z - 10, 3, 3, '#ffd873'); p.px(a + x, b + z - 9, 1, 1, '#fffbe6'); }); })], { noSolid: true, noShadow: true });
  const items = [orgao, pulpito, mesa, pia, ...consola, ...placa, corda, quadro, cofre, estante, lustre('caLustre', 14), ...[3, 4, 5].map((x, i) => CHAIR('caPresb' + i, x, 2, 'py', WINE, WOOD)), ...[8, 10, 12, 14, 16].flatMap((y, i) => [pew('caE' + i, 3, y), pew('caD' + i, 11, y)])];

  /* ---------- people: all invented ---------- */
  const palavra = J => { const v = J.sorteia(VERSOS); J.falaMorador('caPastor', v[1]); };
  const gente = [
    { id: 'caPastor', nome: 'Pastor Augusto', rota: [[9, 2, 1e6, 's']], atende: [[9, 4], [8, 4], [10, 4]], acoes: J => [['Pedir um versículo', () => palavra(J)], ['Ver a ordem do culto', () => ordem(J)]], look: { age: 'adulto', skin: '#dc9c6c', hair: 'delado', hairColor: '#b9bcc9', beard: 'barba', face: 'redondos', glassesColor: '#d9a832', top: 'blazer', topColor: '#23262e', bottomColor: '#23262e', shoe: 'classico', shoes: '#23262e' },
      falas: { oi: ['Seja bem-vindo à casa do Senhor.', 'A paz! Que bom ter você conosco.'], papo: ['O púlpito fica no centro porque a Palavra fica no centro.', 'Não temos imagens aqui: Deus se dá a conhecer pela sua Palavra.', 'Se está cansado, sente-se. O evangelho começa pelo descanso.', 'O culto começa a cada cinco minutos. Eu nunca tive uma agenda tão cheia.', 'Dúvida não é falta de educação. Pode perguntar.'], sozinho: ['Vejamos, capítulo onze…', 'Bem-vindos!', 'Há lugar nos primeiros bancos. Sempre há.'] } },
    { id: 'caNoemi', nome: 'Dona Noemi', banco: ['caBanqueta', 0], acoes: J => MUSICAS.map(([n], i) => ['Pedir ' + n, () => { J.falaMorador('caNoemi', 'Com prazer!'); tocar(J, i); }]), look: { age: 'velho', height: 'S', skin: '#b87346', hair: 'coque', hairColor: '#eceff1', face: 'redondos', glassesColor: '#d9a832', top: 'trico', topColor: '#7c58ab', bottom: 'longa', bottomColor: '#2f3448', shoe: 'classico', shoes: '#80553a' },
      falas: { oi: ['Olá, querido! Gosta de música?', 'Sente aqui do meu lado, tem lugar.'], papo: ['O Salmo 100 é cantado com esta melodia desde 1551. E ainda não enjoei.', 'O órgão ajuda, mas o instrumento principal é a voz da congregação.', 'Toco aqui há quarenta anos. Só errei uma vez. Por hino.', 'Pode experimentar as teclas, elas não mordem.'], sozinho: ['Lá, si, dó…', 'Este fá está rouco.', 'Vou ensaiar mais uma vez.'] } },
    { id: 'caAbner', nome: 'Seu Abner', ritmo: .8, rota: [[7, 18, 24, 'ne'], [11, 18, 18, 'nw'], [9, 7, 6, 'n']], look: { age: 'velho', height: 'L', skin: '#87502f', hair: 'raspado', hairColor: '#eceff1', beard: 'bigode', top: 'social', topColor: '#fbfcff', bottomColor: '#2f3448', shoe: 'classico', shoes: '#23262e' },
      falas: { oi: ['Bem-vindo! Sou presbítero e abro a porta desde cedo.', 'Entre, entre! Pode sentar onde quiser.'], papo: ['Presbítero cuida das pessoas. Hoje cuido também da porta.', 'Leu as cinco placas embaixo dos vitrais? Contam a Reforma inteira.', 'A igreja reformada vive se reformando pela Palavra.', 'Depois do culto tem café. Quer dizer, teria, se eu tivesse feito.'], sozinho: ['Bom dia, irmãos!', 'Tem lugar aqui na frente.', 'Que luz bonita nos vitrais.'] } },
    { id: 'caEster', nome: 'Ester', banco: ['caD0', 2], look: { age: 'crianca', skin: '#f3bd94', hair: 'cachos', hairColor: '#5a3524', top: 'vestido', topColor: '#3d68b2', shoe: 'classico', shoes: '#8e4a60' },
      falas: { oi: ['Oi! Eu já sei dez perguntas do catecismo!', 'Oi! Pode sentar aqui.'], papo: ['O fim principal do homem é glorificar a Deus e se alegrar nele para sempre. Essa é a primeira!', 'Contei os losangos do vitral. Me perdi no duzentos.', 'A Dona Noemi deixou eu tocar uma tecla. A mais grave!', 'O pastor disse que criança também é da igreja.'], sozinho: ['Pergunta número onze…', 'Será que hoje tem salmo novo?', 'Shhh!'] } }
  ];

  /* ---------- life ---------- */
  let ultimo = '', repete = 0;
  function passo(J) {
    const t = performance.now(); while (fila[0]?.[0] <= t) { const [a, m, s, v] = fila.shift(); if (t - a < 400) nota(J, m, s, v); }
    const a = agora(), k = a.vez + ':' + a.i; if (a.i < 0) { ultimo = k; return; } const c = CULTO[a.i];
    if (k !== ultimo) { const chegando = ultimo === ''; ultimo = k; repete = 0; if (c[2] !== undefined && !chegando) toca(c[2], .7); if (!a.i && !chegando) sino(J); }
    if (t > repete) { repete = t + 4300; J.falaMorador('caPastor', c[1](a.vez % PREGA.length)); }
  }
  // daylight through the tall windows on the left, over the side aisle and the first pews
  function sobre(g, J) { if (J.hora === 'Noite') return; g.save(); for (let i = 0; i < 5; i++) { const y = i * 4 + 1.1, q = [[.1, y, 88], [.1, y + 1.8, 88], [4.4, y + 2.6, 0], [4.4, y + .8, 0]].map(p => J.tela(...p)), l = g.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]); l.addColorStop(0, 'rgba(255,236,180,.26)'); l.addColorStop(1, 'rgba(255,236,180,.05)'); g.fillStyle = l; g.beginPath(); q.forEach(([a, b], j) => j ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); } g.restore(); }
  const boneco = (g, p, how) => { if (p.id !== 'm-caPastor') return false; Avatar.draw(g, p.look, { ...how, y: (how.y || 0) - 14 }); return true; }; // the minister stands on the step of the pulpit
  const ok = d => d && Number.isInteger(d.m) && MUSICAS[d.m] && Number.isInteger(d.k) && Number.isInteger(d.s);
  function recebe(J, { id, dados, saiu }) { if (saiu || !ok(dados)) { visto.delete(id); return; } const v = visto.get(id); visto.set(id, { k: dados.k, s: dados.s }); if (!v) return; if (dados.k > v.k) toca(dados.m, .8); if (dados.s > v.s) sino(J); }
  sala({ n: N, pre: 'Ca', nome: 'Catedral reformada', w: W, d: D, porta: 8, vao: 3, h: 110, fundo, lado, tapete: [DARK, WINE, GOLD], slab: ['#6d675c', '#b3a88f'], floor, items, gente, sobre, passo, boneco, recebe,
    palco: (x, y) => y < 5 && x > 6 && x < 13, // whoever stands at the pulpit is heard in the whole church
    chegou: J => { ultimo = ''; const a = agora(); J.diz(a.i < 0 ? `O próximo culto começa em ${espera(a.falta)}.` : 'O culto está acontecendo. Pode sentar.', 5000); }, saiu: () => { fila = []; ate = 0; visto.clear(); },
    lamps: [[9, 9, 130], [9, 15, 130], [9, 4, 120], [4, 4, 80], [14, 4, 90], [2, 11, 60], [16, 11, 75], [5, 17, 70], [14, 17, 70]] });
})();
}
