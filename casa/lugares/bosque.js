// Bosque (ilha 42): a árvore gigante com a casa em cima (ilha 40, com senha), o esquilo escondido, riacho com ponte, clareira e bichos
Casa.PLACES[42] = { rect: [0, 0, 32, 20], floor: () => '#4f8048', zone: () => 'bosque', precisa: Lugares.junto('natureza').then(ok => {
  delete Casa.PLACES[42]; if (!ok) return;
  const n = 42, { I, P, seat, ponha, INK, dim, lit, escreve, seeded } = Casa.kit, N = Natureza, itens = [];
  const CASCA = '#7a5638', FOLHA = ['#2f6b45', '#437f4c', '#5f9c57', '#86b868'], VERM = '#d8433a', OURO = '#f2b13c', CREME = '#fffaf0', MAD = '#a8673f', TELHA = '#c4573d';
  const escuro = J => J.hora === 'Noite' || J.hora === 'Tardezinha', ret = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };

  /* ---------- the giant tree; the house on top is lugares/arvore.js, and J.viaja asks for the password ---------- */
  // lobes of the crown in the sheet of the piece: behind the house, and in front of its roof
  const lobos = l => l.map(([x, y, w, h, k]) => [310 + x, 262 + y, w, h, k]), ATRAS = lobos([[-86, -166, 52, 30, -.1], [86, -164, 54, 30, -.35], [0, -206, 88, 40, 0], [-54, -196, 54, 34, .05], [56, -196, 54, 34, -.15]]), FRENTE = lobos([[-106, -146, 36, 21, -.05], [106, -144, 38, 22, -.3], [-80, -186, 38, 22, .1], [82, -188, 38, 22, -.1], [-26, -222, 48, 24, .1], [36, -224, 44, 22, 0], [2, -236, 32, 16, .25]]);
  itens.push(I('boArvore', 14, 3, 4, 4, on => [P([.1, .1, 0, 3.8, 3.8, 250], p => {
    const [a, b] = p.pt(2, 2).map(Math.round), s = seeded(42);
    [[-70, 8, 9], [-42, 23, 10], [4, 29, 11], [44, 21, 10], [70, 5, 9]].forEach(([x, y, w], i) => Arvores.tronco(p, [[[310 + x * .2, 262 - 40, 17], [310 + x * .55, 262 + y * .4 - 8, w * 1.15], [310 + x, 262 + y, w * .75], [310 + x * 1.12, 262 + y + 2, w * .4]]], 20 + i, x > 40 ? -1 : 0));
    Arvores.copa(p, ATRAS, 'folha', 5, 11, 10, 130); Arvores.tronco(p, [[[310, 272, 38], [306, 240, 29], [313, 190, 26], [308, 90, 28]], [[310 - 18, 172, 10], [310 - 46, 140, 8], [310 - 74, 108, 5]], [[310 + 18, 176, 10], [310 + 50, 144, 8], [310 + 78, 112, 5]]], 3);
    for (let i = 0; i < 26; i++) p.px(a - 30 + s() * 18, b + 8 - s() * 40, 4, 2, i % 2 ? '#7ea35a' : '#5f8a4a');
    // porta da fada
    { const x = a + 15, y = b + 2; p.oval(x, y - 12, 7, 8, INK); p.px(x - 7, y - 12, 14, 13, INK); p.oval(x, y - 12, 5, 6, on ? '#ffd98a' : VERM); p.px(x - 5, y - 12, 10, 12, on ? '#ffd98a' : VERM); p.px(x + 2, y - 7, 2, 2, OURO); p.px(x - 8, y + 1, 17, 2, '#a79b8a'); }
    // a casa
    p.box(.2, .2, 98, 3.6, 3.6, 6, dim(MAD, .1), '#c9955c'); for (let i = 1; i < 9; i++) p.quad([[.2 + i * .4, .2, 104.2], [.24 + i * .4, .2, 104.2], [.24 + i * .4, 3.8, 104.2], [.2 + i * .4, 3.8, 104.2]], '#a87542');
    p.box(.8, .6, 104, 2.4, 2.3, 40, '#c48a52', '#c48a52'); for (let i = 1; i < 6; i++) { p.quad([[.8, 2.91, 104 + i * 6.6], [3.2, 2.91, 104 + i * 6.6], [3.2, 2.91, 105 + i * 6.6], [.8, 2.91, 105 + i * 6.6]], '#a87040'); p.quad([[3.21, .6, 104 + i * 6.6], [3.21, 2.9, 104 + i * 6.6], [3.21, 2.9, 105 + i * 6.6], [3.21, .6, 105 + i * 6.6]], '#8d5a34'); }
    const V = on ? '#ffe08a' : '#a9dbe6', fy = (x0, x1, z0, z1, k, y = 2.93) => p.quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], k), fx = (y0, y1, z0, z1, k, x = 3.23) => p.quad([[x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]], k);
    fy(1, 1.7, 104, 132, INK); fy(1.06, 1.64, 104, 130, VERM, 2.94); fy(1.5, 1.57, 116, 118, OURO, 2.95); fy(2.1, 2.95, 114, 131, INK); fy(2.17, 2.88, 116, 129, V, 2.94); fy(2.49, 2.56, 116, 129, CREME, 2.95); fy(2.17, 2.88, 122, 123, CREME, 2.95);
    fx(1.1, 2.3, 113, 132, INK); fx(1.18, 2.22, 115, 130, V, 3.24); fx(1.67, 1.74, 115, 130, CREME, 3.25); fx(1.18, 2.22, 122, 123, CREME, 3.25); fx(1.05, 2.35, 109, 113, '#4f9e5e', 3.26); [1.2, 1.55, 1.9, 2.2].forEach((y, i) => fx(y, y + .1, 112, 115, [VERM, OURO, '#e58bab', CREME][i], 3.27));
    for (let i = 0; i < 6; i++) { const u = i / 6, v = (i + 1) / 6, k = i % 2 ? TELHA : lit(TELHA, .1), q = (u, x) => [x ? 3.5 - u * 1.5 : .5 + u * 1.5, 142 + u * 30]; const [r0, z0] = q(u, 1), [r1, z1] = q(v, 1), [l0] = q(u), [l1] = q(v); p.quad([[l0, .3, z0], [l1, .3, z1], [l1, 3.2, z1], [l0, 3.2, z0]], lit(k, .12)); p.quad([[r0, .3, z0], [r1, .3, z1], [r1, 3.2, z1], [r0, 3.2, z0]], dim(k, .08)); }
    p.quad([[.8, 3.15, 143], [3.2, 3.15, 143], [2, 3.15, 169]], '#b87a4d'); p.quad([[.5, 3.22, 140], [.75, 3.22, 140], [2, 3.22, 168], [2, 3.22, 173]], '#8a4a2e'); p.quad([[3.5, 3.22, 140], [3.25, 3.22, 140], [2, 3.22, 168], [2, 3.22, 173]], '#8a4a2e'); { const [x, y] = p.pt(2, 3.2, 152).map(Math.round); p.oval(x, y, 5, 5, INK); p.oval(x, y, 3, 3, V); }
    [.3, 1, 1.75, 2.4, 3.05, 3.65].forEach((x, i) => (i === 1) || p.box(x, 3.62, 104, .1, .1, 13, CREME)); p.quad([[1.8, 3.7, 114], [3.7, 3.7, 114], [3.7, 3.7, 116], [1.8, 3.7, 116]], CREME); p.quad([[.3, 3.7, 114], [1, 3.7, 114], [1, 3.7, 116], [.3, 3.7, 116]], CREME); [.3, .95, 1.6, 2.25, 2.9].forEach(y => p.box(3.65, y, 104, .1, .1, 13, CREME)); p.quad([[3.75, .3, 114], [3.75, 3.7, 114], [3.75, 3.7, 116], [3.75, .3, 116]], '#e5d6bb');
    // escada de corda e placa
    [1.05, 1.68].forEach(x => p.quad([[x, 3.85, 0], [x + .06, 3.85, 0], [x + .06, 3.85, 104], [x, 3.85, 104]], '#e5cd9a')); for (let i = 0; i < 13; i++) p.quad([[1, 3.86, 4 + i * 8], [1.78, 3.86, 4 + i * 8], [1.78, 3.86, 7 + i * 8], [1, 3.86, 7 + i * 8]], i % 2 ? '#c9854a' : MAD);
    // bandeirinhas, lanterna e coruja
    for (let i = 0; i <= 34; i++) { const [x, y] = p.pt(.3 + i * .1, 3.8, 98 - Math.sin(i / 34 * Math.PI) * 7).map(Math.round); p.px(x, y, 2, 1, INK); if (i % 5 === 2) { p.px(x - 2, y + 1, 6, 3, [VERM, OURO, '#2f9c95', '#e58bab'][i % 4]); p.px(x - 1, y + 4, 4, 2, [VERM, OURO, '#2f9c95', '#e58bab'][i % 4]); } }
    { const [x, y] = p.pt(3.75, 3.7, 116).map(Math.round); p.px(x - 3, y - 9, 7, 9, INK); p.px(x - 2, y - 8, 5, 7, on ? '#fff1a8' : '#d9c48a'); }
    Arvores.copa(p, FRENTE, 'folha', 9, 11, 10, 130);
    if (on) { const x = a - 74, y = b - 134; Bichos.pinta(p.g, 'coruja', x, y, 0); }
  })], { label: 'Casa na árvore', verb: 'Subir', mostra: escuro, copa: 120, use: [[15, 7, 'ny'], [16, 7, 'ny'], [14, 7, 'ny'], [17, 7, 'ny'], [18, 5, 'nx'], [18, 4, 'nx'], [18, 6, 'nx']], acoes: J => [['Subir pela escada de corda', () => J.viaja(40)], ['Bater na porta da fada', () => { J.bip(660, .06, 'square', .03); J.bip(660, .06, 'square', .03, .14); J.diz(J.sorteia(['Toc, toc… Uma vozinha responde: “hoje não, estou de pijama!”', 'A portinha abriu um dedo e fechou de novo.', 'Tem um capacho minúsculo. Está escrito: limpe as asas.'])); }], ['Abraçar a árvore', () => J.anuncia(J.sorteia(['Abraço de árvore é o melhor abraço.', 'Ela deve ter uns trezentos anos!', 'Precisa de umas cinco pessoas para dar a volta.']))]] }));

  /* ---------- trees all around ---------- */
  const carvalho = (id, x, y, q = 0) => { const t = q ? 'dourada' : 'carvalho'; return I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, Arvores.alto(t)], Arvores.em(t, x * 7 + y * 3))], { label: 'Árvore', copa: 46 }); };
  const betula = (id, x, y) => I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, Arvores.alto('betula')], Arvores.em('betula', x * 3 + y))], { label: 'Bétula', copa: 22 });
  const T = [[0, 0, 0], [2, 0, 1], [4, 1, 0], [6, 0, 2], [8, 0, 1], [10, 1, 0], [12, 0, 1], [19, 0, 1], [21, 1, 0], [27, 0, 1], [29, 0, 0], [31, 1, 2], [31, 4, 0], [0, 2, 1], [1, 4, 0], [0, 6, 2], [0, 8, 0], [1, 10, 1], [0, 13, 0], [0, 16, 1], [2, 18, 0], [5, 19, 1], [9, 19, 0], [12, 18, 1], [29, 18, 1], [31, 16, 0], [31, 11, 2], [27, 19, 0], [4, 4, 3], [8, 4, 1], [10, 8, 2], [5, 8, 0], [12, 14, 2], [30, 3, 3], [21, 4, 2], [3, 14, 2]];
  T.forEach(([x, y, k], i) => itens.push(k === 0 ? N.pinheiro('boPi' + i, x, y, { alto: 82 + i * 7 % 30, cor: ['#2f6b4f', '#2a5f48', '#3a7550'][i % 3] }) : k === 2 ? betula('boBe' + i, x, y) : carvalho('boCa' + i, x, y, k === 3)));

  /* ---------- the stream, the little bridge and the waterfall ---------- */
  const meio = y => 24 + Math.sin(y * .55 + .4) * .8, PY = 9, rio = (x, y) => Math.abs(x - meio(y)) / 1.25;
  const naPonte = (x, y) => x >= 21 && x < 27 && y >= PY && y < PY + 2, trilho = y => y === PY - 1 || y === PY + 2;
  for (let y = 2; y < 20; y++) { if (naPonte(24, y) || trilho(y)) continue; let a = -1, c = 0; for (let x = 20; x < 29; x++) if (rio(x + .5, y + .5) < 1.2) { if (a < 0) a = x; c = x + 1; } itens.push(I('boAgua' + y, a, y, c - a, 1, () => [P([0, 0, 0, 1, 1, 1], () => {})], { label: 'Riacho', noShadow: true })); }
  const corrimao = (id, y, d) => I(id, 22, y, 4, 1, () => [P([0, d, 0, 4, .14, 26], p => { for (let i = 0; i < 5; i++) { const z = Math.sin(i / 4 * Math.PI) * 5; p.box(.02 + i * .96, d, 0, .13, .13, 17 + z, CASCA); } for (let i = 0; i < 16; i++) { const z = 15 + Math.sin((i + .5) / 16 * Math.PI) * 5; p.box(i * .25, d, z, .25, .14, 3, MAD, '#c9955c'); } })], { label: 'Ponte', noShadow: true });
  itens.push(corrimao('boPonte1', PY - 1, .84), corrimao('boPonte2', PY + 2, .02));
  itens.push(I('boQueda', 22, 0, 4, 2, (on, fr) => [P([.05, .05, 0, 3.9, 1.9, 66], p => {
    const s = seeded(9), alto = p.pt(2, .7).map(Math.round), pe = (u, v, a, h, k) => [alto[0] + u, alto[1] + v, a, h, k]; Mato.rochedo(p, [pe(0, -8, 32, 58, 3), pe(-21, -10, 20, 44, 5), pe(23, -2, 21, 46, 8), pe(-31, -2, 15, 26, 6), pe(36, 8, 15, 27, 11), pe(-26, 10, 11, 14, 4), pe(30, 23, 11, 15, 9)], { musgo: 1 }); p.quad([[1.45, 1.02, 0], [2.65, 1.02, 0], [2.65, 1.02, 46], [1.45, 1.02, 46]], '#58abc0'); for (let i = 0; i < 16; i++) { const x = 1.5 + s() * 1.05, z = (s() * 46 + 46 - fr * 11.5) % 40; p.quad([[x, 1.03, z], [x + .07, 1.03, z], [x + .07, 1.03, z + 7], [x, 1.03, z + 7]], '#e8f8fb'); } p.flat(1.35, 1, 1.4, .95, .5, '#4a9fb6'); for (let i = 0; i < 9; i++) { const [a, b] = p.pt(1.45 + i * .14, 1.15 + (i * 5 + fr * 3) % 4 * .1, 1); p.oval(a, b - (i + fr) % 3, 3, 2, '#ffffff'); }
  })], { label: 'Cachoeirinha', verb: 'Escutar', anim: 4, always: true, use: [[21, 3, 'ny'], [26, 2, 'nx'], [27, 2, 'nx'], [26, 3, 'nx']], brinca: ['Chuááá… dá até sono.', 'Água geladinha, direto da pedra!', 'Se fechar os olhos, parece aplauso.'] }));

  /* ---------- the squirrel hides in one of the bushes ---------- */
  const MOITA = [[3, 6], [7, 2], [6, 12], [11, 11], [19, 14], [12, 3], [19, 8], [28, 7], [30, 15], [27, 16], [4, 16], [14, 16]]; let alvo = -1, achou = 0, fuga = null;
  const novoAlvo = () => { let i; do i = Math.random() * MOITA.length | 0; while (i === alvo); alvo = i; };
  const procurar = (J, i) => {
    if (alvo < 0) novoAlvo(); J.bip(180, .12, 'sawtooth', .02); J.bip(240, .1, 'sawtooth', .02, .1);
    if (i === alvo) { const T = Date.now(); fuga = { i, t: T }; J.divulga({ e: [i, T] }); novoAlvo(); achou++; J.anuncia('Achei o Paçoca!'); [660, 880, 1100].forEach((f, k) => J.bip(f, .1, 'triangle', .05, .25 + k * .1)); return J.ganha(9, J.sorteia(['O esquilo deixou 9 moedas e correu para outra moita.', 'Ele guinchou, largou 9 moedas e sumiu de novo.'])); }
    const d = Math.hypot(MOITA[i][0] - MOITA[alvo][0], MOITA[i][1] - MOITA[alvo][1]); J.diz(d < 6 ? 'Quente! Ouvi um barulhinho bem perto daqui.' : d < 13 ? 'Morno. Tem casca de noz no chão.' : 'Frio, frio. Só folhas por aqui.');
  };
  MOITA.forEach(([x, y], i) => itens.push(I('boMoita' + i, x, y, 1, 1, () => [P([.08, .08, 0, .84, .84, 34], Arvores.em(i % 3 ? 'moita' : 'florida', i))], { copa: 18, label: 'Moita', verb: 'Procurar o esquilo', acoes: J => [['Procurar o esquilo', () => procurar(J, i)]], use: [[x, y + 1, 'ny'], [x + 1, y, 'nx'], [x - 1, y, 'px'], [x, y - 1, 'py']] })));

  /* ---------- things to touch ---------- */
  const cogumelo = Mato.cogumelo;
  const cogs = (id, x, y, o) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 20], Mato.em('cogumelos'))], { label: 'Cogumelos', soft: true, ...o });
  // roda de cogumelos na clareira
  itens.push(I('boRoda', 27, 9, 4, 4, on => [P([0, 0, 0, 4, 4, 2], p => { p.oval(...p.pt(2, 2), 40, 20, on ? '#8fd08a' : '#76ad62'); p.oval(...p.pt(2, 2), 30, 15, on ? '#b5e8a0' : '#86bb6c'); }), ...Array.from({ length: 10 }, (_, i) => { const w = i * .628, x = 2 + Math.cos(w) * 1.6, y = 2 + Math.sin(w) * 1.6; return P([x - .15, y - .15, 0, .3, .3, 15], p => cogumelo(p, x, y, 6 + i % 3 * 2, ['#d8433a', '#e0a04a', '#a06ac0'][i % 3])); })], { label: 'Roda de cogumelos', verb: 'Fazer um pedido', mostra: escuro, noSolid: true, noShadow: true, use: [[28, 10, 'py'], [29, 10, 'py'], [28, 11, 'py'], [29, 11, 'py']], acoes: J => [['Fazer um pedido', () => { J.anuncia(J.sorteia(['Eu quero… pão de queijo infinito!', 'Eu quero falar com os esquilos.', 'Eu quero que a sexta dure três dias.', 'Pedi, mas não conto. Senão não vale!'])); [523, 659, 784, 1047].forEach((f, i) => J.bip(f, .3, 'sine', .04, i * .12)); }], ['Cantar na roda', () => J.anuncia(J.sorteia(['Roda, roda, roda!', 'Um passo para lá, um cogumelo para cá.']))]] }));
  itens.push(cogs('boCog1', 11, 6), cogs('boCog2', 2, 11), cogs('boCog3', 19, 17), cogs('boCog4', 30, 6));
  const samambaia = (id, x, y) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 24], Mato.em('samambaia', x + y * 3))], { label: 'Samambaia', soft: true, noShadow: true });
  [[7, 6], [13, 8], [18, 2], [2, 8], [9, 13], [21, 13], [27, 13], [30, 10], [6, 17], [17, 1], [26, 5], [10, 16], [20, 13]].forEach(([x, y], i) => itens.push(samambaia('boSam' + i, x, y)));
  const pedra = (id, x, y, s = 1) => I(id, x, y, 1, 1, () => [P([.15, .15, 0, .7, .7, 20], Mato.em('pedra', x + y * 3, { musgo: 1 }))], { label: 'Pedra com musgo' }); itens.push(pedra('boPed1', 21, 6, .8), pedra('boPed2', 26, 13, .9), pedra('boPed3', 21, 17), pedra('boPed4', 13, 11, .8));
  itens.push(I('boBalanco', 19, 5, 1, 1, () => [P([.05, .05, 0, .9, .9, 130], p => { const [a, b] = p.pt(.5, .5).map(Math.round); [-8, 8].forEach((d, i) => { for (let z = 10; z < 128; z++) p.px(a + d, b + d * .5 - z, 1, 1, z % 5 < 3 ? '#e5cd9a' : '#b89a62'); }); p.box(.18, .32, 9, .66, .36, 3, MAD, '#d9a35f'); })], { label: 'Balanço', verb: 'Balançar', seats: [seat(19, 5, 'px', 11)] }));
  itens.push(N.tronco('boTr1', 6, 9, 'py'), N.tronco('boTr2', 8, 10, 'nx'), N.tronco('boTr3', 28, 13, 'ny'), N.tronco('boTr4', 18, 12, 'nx'));
  itens.push(I('boToco', 5, 10, 1, 1, () => [P([.1, .1, 0, .8, .8, 20], p => { const [a, b] = p.pt(.5, .5).map(Math.round); Mato.toco(p, a, b + 1, 11, 12, 5); })], { label: 'Mesa dos esquilos', verb: 'Deixar uma noz', use: [[5, 11, 'ny'], [4, 10, 'px']], brinca: ['Você deixou uma noz. Quando piscou, ela sumiu.', 'Tem um guardanapinho dobrado aqui.', 'Alguém roeu as beiradas da mesa.'] }));
  itens.push(I('boTronco', 9, 5, 1, 2, on => [P([.05, .05, 0, .9, 1.9, 26], p => { const [a, b] = p.pt(.5, 1.9).map(Math.round), [c, d] = p.pt(.5, .1).map(Math.round); Mato.tora(p, [c, d - 9], [a, b - 9], 12, 4, true); if (on) { [-3, 3].forEach(q => p.px(a + q - 1, b - 10, 2, 2, OURO)); } })], { label: 'Tronco oco', verb: 'Espiar', mostra: escuro, use: [[9, 7, 'ny'], [8, 6, 'px'], [10, 6, 'nx']], brinca: ['Tem alguém dormindo aí dentro. Ronca fininho.', 'Eco! Eco… eco…', 'Um bilhete: “Volto já. Assinado, Tatu.”'] }));
  itens.push(I('boPlaca', 14, 13, 1, 1, () => [P([.3, .3, 0, .4, .4, 48], p => { p.box(.42, .42, 0, .16, .16, 44, '#6d4c3a', '#8a5a38'); [['CASA', 33, .5, '#e9c48a'], ['PONTE', 20, .66, '#d9a35f']].forEach(([t, z, x, c]) => Casa.kit.tabuleta(p, x, .58, z, 30, 9, (r, w, h) => { r(0, 0, w, h, c); r(0, 4, w, 1, dim(c, .1)); escreve(r, t, (w - t.length * 4) >> 1, 2, 1, INK); }, { poste: 0, cor: '#8a6038', b: 1 })); })], { label: 'Placa', verb: 'Ler', use: [[14, 14, 'ny'], [15, 13, 'nx']], brinca: ['Em frente: casa na árvore. À direita: ponte e roda de cogumelos.', 'A casa na árvore tem senha: é o nome do sapo do Téo, que mora na pracinha.', 'Procura-se: Paçoca, esquilo. Costuma se esconder nas moitas.'] }));
  itens.push(N.poste('boPo1', 14, 9), N.poste('boPo2', 19, 16), N.poste('boPo4', 27, 8), N.poste('boPo5', 7, 13));
  itens.push(I('boSaida', 16, 19, 2, 1, () => [P([.05, .1, 0, 1.9, .85, 1], p => { for (let i = 0; i < 4; i++) p.flat(.08 + i * .47, .15, .4, .72, 1, i % 2 ? '#8a5a3a' : MAD); })], { label: 'Saída', verb: 'Sair', saida: true, noSolid: true, noShadow: true, use: [[16, 19, 'py'], [17, 19, 'py']] }));

  /* ---------- ground ---------- */
  const perto = (x, y, l) => { let m = 9; for (let i = 1; i < l.length; i++) { const [a, b] = l[i - 1], [c, d] = l[i], q = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * q, y - b - (d - b) * q)); } return m; };
  const TR = [[[17, 21], [17, 16], [16.4, 12], [16, 7.6]], [[16.4, 10.6], [20, 10], [28, 10], [29, 11]], [[16.4, 12], [11, 13], [7, 11.5], [4, 12.5]], [[7, 11.5], [7, 7.5], [4.5, 6]]];
  const chao = (x, y) => {
    const k = N.grao(Math.floor(x * 16), Math.floor(y * 16));
    if (naPonte(x, y) && x >= 21.9 && x < 26.1) { const v = x * 3 % 1; return v < .12 ? '#5d3a28' : y < PY + .06 || y > PY + 1.94 ? '#7a4c33' : k < .12 ? '#b8794a' : Math.floor(x * 3) % 2 ? '#a8673f' : '#b07046'; }
    const r = y > 1 ? Terras.rio(x + Terras.MUNDO[n][0], y + Terras.MUNDO[n][1]) : 9; if (r < .12) { if (y > PY + 2 && y < PY + 2.5 && x > 22 && x < 26) return '#2c6f7d'; return Mar.doce(.12 - r, x + Terras.MUNDO[n][0], y + Terras.MUNDO[n][1]); }
    if (r < .75) return k < .2 ? '#b8a27a' : '#c9b48a';
    const t = Math.min(...TR.map(l => perto(x, y, l))) + Math.sin(x * 2.3) * .07 + Math.sin(y * 2.9) * .07; if (t < 1) return k > .97 ? '#d08a3c' : Piso.terra(x + Terras.MUNDO[n][0], y + Terras.MUNDO[n][1], 1); if (t < 1.18) return k < .4 ? '#6f6a42' : Piso.relva(x + 90, y - 40);
    if (Math.hypot(x - 16, y - 5) < 3.4) return k < .12 ? '#6d5a3a' : k > .94 ? '#c98a3c' : '#5a7440';
    return k > .992 ? ['#e0a04a', '#c9663a', '#b07a3a'][Math.floor(x * 5) % 3] : Piso.relva(x + 90, y - 40);
  };

  /* ---------- animals: the shared clock says where they are ---------- */
  const esquilo = (g, X, Y, l, t) => Bichos.pinta(g, 'esquilo', X, Y, Math.floor(t * 9) % 2, l <= 0);
  const veado = (g, X, Y, l, come, fr) => Bichos.pinta(g, come ? 'veadoCome' : 'veado', X, Y, fr, l <= 0);
  const coelho = (g, X, Y, l, h) => { ret(g, X - 7, Y, 14, 1, 'rgba(30,40,25,.35)'); Bichos.pinta(g, 'coelho2', X, Y - h, h > 1 ? 1 : 0, l <= 0); };
  const correr = ({ i, t }) => { const u = (Date.now() - t) / 2600; if (!(u >= 0 && u < 1) || !MOITA[i]) return []; const [x0, y0] = MOITA[i], d = Math.hypot(16 - x0, 5 - y0) || 1, v = Math.min(d - 2, 7) * u, x = x0 + .5 + (16 - x0) / d * v, y = y0 + .5 + (5 - y0) / d * v; return [{ x, y, z: 0, h: 30, r: 14, pinta: (g, X, Y) => { g.globalAlpha = u > .85 ? (1 - u) / .15 : 1; esquilo(g, X, Y - Math.abs(Math.sin(u * 22)) * 7 - (u < .15 ? 14 : 0), (16 - x0) - (5 - y0), u * 2.6); g.globalAlpha = 1; } }]; };
  const VOLTA = [[29, 15], [30, 12], [28, 6], [30, 5], [27, 3], [28, 8], [30, 11]], anda = (l, t, passo, para) => { const q = passo + para, k = Math.floor(t / q), u = Math.min(1, t % q / passo), [a, b] = l[(k % l.length + l.length) % l.length], [c, d] = l[((k + 1) % l.length + l.length) % l.length]; return { x: a + (c - a) * u + .5, y: b + (d - b) * u + .5, u, l: (c - a) - (d - b) }; };
  const COE = [[3, 9], [8, 8], [9, 11], [11, 9], [8, 7], [5, 7]];
  const bichos = J => {
    const t = Date.now() / 1000, l = [], v = anda(VOLTA, t, 9, 14), c = anda(COE, t + 5, 3, 6);
    l.push({ x: v.x, y: v.y, z: 0, h: 50, r: 24, pinta: (g, X, Y) => { ret(g, X - 13, Y - 1, 27, 2, 'rgba(30,40,25,.35)'); veado(g, X, Y - (v.u < 1 ? Math.abs(Math.sin(t * 7)) * 1.6 : 0), v.l, v.u >= 1 && t % 6 > 2.2, v.u < 1 ? Math.floor(t * 5) % 2 : Math.floor(t * 2) % 4); } });
    l.push({ x: c.x, y: c.y, z: 0, h: 24, r: 12, pinta: (g, X, Y) => coelho(g, X, Y, c.l, c.u < 1 ? Math.abs(Math.sin(c.u * 12.56)) * 7 : 0) });
    if (alvo >= 0 && t % 7 < .7) { const [x, y] = MOITA[alvo]; l.push({ x: x + .55, y: y + .55, z: 0, h: 34, r: 16, pinta: (g, X, Y) => { const q = J.calmo ? 0 : Math.round(Math.sin(t * 40)); ret(g, X - 9 + q, Y - 21, 4, 2, FOLHA[3]); ret(g, X + 5 - q, Y - 23, 4, 2, FOLHA[3]); ret(g, X - 1, Y - 25 + q, 3, 2, FOLHA[2]); } }); }
    if (fuga) l.push(...correr(fuga)); J.outros().forEach(o => { const e = o.dados?.e; if (Array.isArray(e) && Number.isInteger(e[0]) && MOITA[e[0]] && Number.isFinite(e[1])) l.push(...correr({ i: e[0], t: e[1] })); });
    return l;
  };
  const voam = Array.from({ length: 26 }, (_, i) => { const s = seeded(i * 5 + 8); return [1 + s() * 29, 2 + s() * 16, s() * 6, .4 + s() * .5]; });

  Casa.juntar({
    n, nome: 'Bosque', rect: [0, 0, 32, 20], entrada: [17, 18, 'ne'], slab: ['#5d4a35', '#4f8048'], floor: chao, walls: [], zones: { bosque: ['Bosque', '', [n * Casa.UP + 16, 12]] }, zone: () => 'bosque',
    lamps: [[14, 9, 95], [19, 16, 90], [27, 8, 80], [7, 13, 90], [16, 6, 120], [29, 11, 70]], items: ponha(n, itens), coisas: bichos,
    passo: J => { if (alvo < 0) novoAlvo(); if (fuga && Date.now() - fuga.t > 3500) { fuga = null; J.divulga(null); } }, saiu: J => { if (fuga) J.divulga(null); fuga = null; },
    // perto da árvore a vista sobe, para a casa aparecer
    olha: J => { const x = J.x, y = J.y, k = Math.max(0, Math.min(1, (8.5 - Math.hypot(x - 16, y - 6)) / 5)); return k ? [0, -78 * k * k * (3 - 2 * k)] : null; },
    sobre: (g, J) => {
      const t = J.calmo ? 0 : performance.now() / 1000, noite = J.hora === 'Noite' || J.hora === 'Tardezinha';
      if (noite) { // janelas acesas por cima do escuro
        const vidro = (f, a, b, z0, z1) => { const [X0, Y0] = J.tela(...f(a), z0), [X1, Y1] = J.tela(...f(b), z0), w = Math.max(1, Math.round(X1 - X0)); for (let i = 0; i < w; i++) { const m = Math.abs(i - w / 2) < 1; g.fillRect(Math.round(X0) + i, Math.round(Y0 + (Y1 - Y0) * i / w - (z1 - z0)), 1, m ? 0 : z1 - z0); } };
        g.fillStyle = '#ffd36b'; g.globalAlpha = .85; vidro(v => [16.17 + v, 5.94], 0, .71, 116, 129); vidro(v => [17.24, 5.22 - v], 0, 1.04, 115, 130); g.globalAlpha = 1;
      }
      if (!noite) [[6, 10, 46], [13, 12, 34], [29, 11, 54], [19, 9, 30]].forEach(([x, y, w], i) => { const [X, Y] = J.tela(x, y, 0); g.globalAlpha = .07 + (J.calmo ? 0 : Math.sin(t * .5 + i * 2) * .02); g.fillStyle = '#fff6c0'; for (let q = 0; q < 170; q += 2) g.fillRect(Math.round(X - w / 2 + q * .45), Y - q, w - Math.floor(q / 9), 2); });
      voam.forEach(([x, y, f, v], i) => { if (!noite && i > 9) return; const [X, Y] = J.tela(x + Math.sin(t * v + f) * 1.4, y + Math.cos(t * v * .8 + f) * 1.2, 18 + Math.sin(t * v * 2 + f) * 9).map(Math.round); if (noite) { const b = Math.sin(t * v * 3 + f); if (b < 0 && !J.calmo) return; g.globalAlpha = .1 + .22 * Math.abs(b); g.fillStyle = '#e8f58a'; g.fillRect(X - 3, Y - 3, 7, 7); g.globalAlpha = .5 + .5 * Math.abs(b); g.fillStyle = '#fbffc4'; g.fillRect(X - 1, Y - 1, 2, 2); } else { const a = Math.floor(t * 8 + i) % 2 ? 3 : 1, k = ['#f7d65a', '#e58bab', '#8fc3f0', '#ffffff'][i % 4]; g.globalAlpha = 1; g.fillStyle = k; g.fillRect(X - a, Y - 2, a, 4); g.fillRect(X + 1, Y - 2, a, 4); g.fillStyle = INK; g.fillRect(X, Y - 2, 1, 5); } }); g.globalAlpha = 1;
    },
    gente: [
      { id: 'boMarlene', nome: 'Marlene', rota: [[18, 14, 14, 'sw'], [18, 10, 9, 'nw'], [12, 12, 10, 'e'], [15, 15, 7, 'se']], look: { age: 'adulto', skin: '#a86a42', hair: 'rabo', hairColor: '#4a2f22', head: 'palha', headColor: '#c9a86a', top: 'xadrez', topColor: '#4f7a45', bottom: 'calca', bottomColor: '#6d5a3a', shoe: 'bota', shoes: '#5a3524' }, falas: { oi: ['Bem-vindo ao bosque! Pise macio, tem bicho dormindo.', 'Oi! Eu cuido daqui. Na verdade, são as árvores que cuidam de mim.'], papo: ['Quer subir na casa da árvore? Precisa da senha. Quem sabe é o Téo, da pracinha: é o nome do sapo dele.', 'O Paçoca se esconde nas moitas. Quando uma delas balança, corre lá!', 'De noite aparecem os vaga-lumes e uma coruja no galho grande.', 'Depois da ponte tem uma roda de cogumelos. Peça algo bonito.'], sozinho: ['Que cheirinho de terra molhada.', 'Paçoca, devolve a minha noz!', 'Bom dia, dona árvore.'] } },
      { id: 'boIuri', nome: 'Iuri', rota: [[29, 12, 11, 'nw'], [27, 6, 8, 's'], [22, 10, 9, 'sw'], [28, 8, 6, 's']], look: { age: 'crianca', skin: '#dc9c6c', hair: 'curto', hairColor: '#7a4a28', head: 'bone', headColor: '#d8433a', top: 'listrada', topColor: '#f2b13c', bottom: 'bermuda', bottomColor: '#35557a', shoe: 'bota', shoes: '#80553a' }, falas: { oi: ['Shhh! O veadinho está comendo.', 'Você também veio ver a roda de cogumelos?'], papo: ['Eu pedi um dragão. Veio um coelho. Serve.', 'Tem uma porta bem pequena no tronco da árvore gigante. Bate lá!', 'Se jogar uma folha da ponte, ela chega no mar. Eu acho.'], sozinho: ['Um, dois, três… dez cogumelos!', 'Oi, coelhinho!', 'Vou construir um barco de folha.'] } }
    ]
  });
}) };
