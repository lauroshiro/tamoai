/* A Avenida dos Ipês (ilhas 87 a 89, entre a cidade e a Rua dos Bordos) e os dois prédios de apartamentos para alugar.
     Condominios.PREDIOS  [{ id, n: ilha do saguão, nome, rua: ilha da frente, x: canto da frente, cor... }], na ordem de Aluguel.PRECO
     Condominios.SAIDA(p) -> [ilha, casa, direção] na calçada do prédio p
   O terreno e o asfalto são de terras.js; os contratos, os preços e os apartamentos por dentro, de aluguel.js.
   Um prédio tem o térreo (T pixels) e dez andares de A pixels, com quatro apartamentos por andar: quatro janelas com varanda. */
const Condominios = (() => {
  const { I, P, lit, dim, INK, seeded, seat, plant, porta, folha, por, parede, arvore, poste, banco, canteiro, escreve, muro, ponha } = Casa.kit, UP = Casa.UP;
  const art = (w, h, f) => Casa.kit.art(w, h, r => f(r, w, h));
  const ANDARES = 10, POR_ANDAR = 4, W = 12, T = 88, A = 22, H = T + ANDARES * A + 8;
  const PREDIOS = [
    { id: 'ipes', n: 85, nome: 'El Meridiano', letreiro: 'EL MERIDIANO', onde: 'na Avenida dos Ipês', rua: 88, x: 14, atras: 87, y: 14, d: 6, cor: '#e9d9c3', faixa: '#b5654a', letra: '#ffe9c0', guarda: '#d98f6a', teto: '#b9a68e' },
    { id: 'central', n: 86, nome: 'Royal Parc', letreiro: 'ROYAL PARC', onde: 'no centro, atrás da pracinha', rua: 57, x: 72, atras: 53, y: 15, d: 5, cor: '#c9d6dc', faixa: '#2f4f6f', letra: '#ffe08a', guarda: '#7fb4c8', teto: '#8d9aa3' }
  ];
  const ACESA = ['#ffd98a', '#ffd77a', '#fff6d0'], APAGADA = ['#3c5468', '#465f68', '#35495f'];

  /* ---------- the towers ---------- */
  // one apartment seen from the street: 48 px, a glass door to the balcony and a small window
  const apartamento = (r, x, y, n, o) => { const luz = n() < .42 ? ACESA[n() * 3 | 0] : APAGADA[n() * 3 | 0], l2 = n() < .3 ? ACESA[n() * 3 | 0] : APAGADA[n() * 3 | 0];
    r(x + 7, y + 3, 22, 17, INK); r(x + 8, y + 4, 9, 15, luz); r(x + 19, y + 4, 9, 15, luz); r(x + 8, y + 4, 9, 2, lit(luz, .25)); r(x + 19, y + 4, 9, 2, lit(luz, .25)); if (n() < .5) r(x + 8, y + 4, 3, 15, '#f3ece0'); if (n() < .35) r(x + 25, y + 4, 3, 15, '#f3ece0');
    r(x + 34, y + 5, 9, 10, INK); r(x + 35, y + 6, 7, 8, l2); r(x + 33, y + 15, 11, 1, lit(o.cor, .5)); };
  const fachada = o => (r, w, h) => { const n = seeded(o.n * 13); r(0, 0, w, h, o.cor); r(0, 0, w, 8, o.faixa); r(0, 7, w, 1, dim(o.faixa, .3));
    for (let k = 0; k < ANDARES; k++) { const y = 8 + k * A; for (let i = 0; i < POR_ANDAR; i++) apartamento(r, i * 48, y, n, o); r(0, y + A - 1, w, 1, dim(o.cor, .16)); }
    [0, 48, 96, 144, w - 3].forEach(x => { r(x, 8, 3, h - 8 - T, o.faixa); r(x + 2, 8, 1, h - 8 - T, dim(o.faixa, .25)); });
    const b = h - T; r(0, b, w, T, dim(o.cor, .1)); r(0, b, w, 21, o.faixa); r(0, b, w, 2, lit(o.faixa, .3)); r(0, b + 20, w, 2, dim(o.faixa, .35)); escreve(r, o.letreiro, Math.round((w - (o.letreiro.length * 4 - 1) * 2) / 2), b + 8, 2, o.letra);
    for (let y = b + 29; y < h; y += 9) r(0, y, w, 1, dim(o.cor, .2)); [8, w - 68].forEach(x => { r(x, h - 46, 60, 36, INK); r(x + 2, h - 44, 56, 32, '#ffe9b8'); [18, 37].forEach(q => r(x + q, h - 44, 2, 32, INK)); r(x + 6, h - 26, 9, 14, '#8a5a3a'); r(x + 7, h - 34, 7, 9, '#5f8d57'); r(x + 23, h - 22, 12, 10, o.faixa); r(x + 42, h - 38, 12, 9, '#7fb4c8'); }); r(w / 2 - 20, h - 58, 40, 58, dim(o.faixa, .35)); r(0, h - 5, w, 5, '#8d8373'); };
  // what stands out of the front: a balcony per apartment and the canopy over the door
  const relevo = o => I('rl_' + o.id, o.x, 0, W, 1, () => [P([0, .04, 0, W, .55, H], p => {
    p.box(4.2, .04, 55, 3.6, .55, 4, o.faixa, lit(o.faixa, .2));
    for (let k = 0; k < ANDARES; k++) for (let i = 0; i < POR_ANDAR; i++) { const z = T + k * A, x = i * 3 + .3, n = seeded(o.n * 100 + k * 4 + i); p.box(x, .04, z, 1.75, .5, 2, '#d9d2c4', '#f3eee2'); if (n() < .45) { const [a, b] = p.pt(x + .25 + n() * 1.1, .3, z + 2); p.px(a - 2, b - 4, 4, 4, '#b5654a'); p.oval(a, b - 6, 4, 3, n() < .5 ? '#5f8d57' : '#4f8446'); if (n() < .5) p.px(a - 1, b - 8, 2, 2, '#e2759f'); }
      p.quad([[x, .54, z + 2], [x + 1.75, .54, z + 2], [x + 1.75, .54, z + 9], [x, .54, z + 9]], o.guarda); p.quad([[x + 1.75, .04, z + 2], [x + 1.75, .54, z + 2], [x + 1.75, .54, z + 9], [x + 1.75, .04, z + 9]], dim(o.guarda, .2)); p.quad([[x, .54, z + 8], [x + 1.75, .54, z + 8], [x + 1.75, .54, z + 9], [x, .54, z + 9]], '#fffaf0'); }
  })], { noSolid: true, noShadow: true, liso: true, fachada: ['torre', H, fachada(o), { letra: o.letra }] });
  const corpo = o => I('pd_' + o.id, o.x, o.y, W, o.d, () => [P([0, 0, 0, W, o.d, H + 40], p => { const D = o.d;
    p.box(0, 0, 0, W, D, H, o.cor, o.teto); p.decal([W, 0, H], 'x', art(D * 16, H, (r, w, h) => { const n = seeded(o.n * 7), c = dim(o.cor, .14); r(0, 0, w, h, c); r(0, 0, w, 8, dim(o.faixa, .14)); r(0, h - T, w, 21, dim(o.faixa, .14)); for (let k = 0; k < ANDARES; k++) { const y = 8 + k * A; r(0, y + A - 1, w, 1, dim(c, .14)); for (let x = 10; x + 14 < w; x += 26) { const l = n() < .35 ? ACESA[0] : APAGADA[n() * 3 | 0]; r(x, y + 4, 14, 13, INK); r(x + 1, y + 5, 12, 11, l); r(x + 6, y + 5, 2, 11, INK); r(x - 1, y + 17, 16, 1, lit(c, .4)); } } for (let y = h - T + 29; y < h; y += 9) r(0, y, w, 1, dim(c, .12)); r(0, h - 5, w, 5, '#7d7465'); }));
    // the roof: a low wall around, the water tank, the lift house and a little garden
    const z = H; p.flat(.25, .25, W - .5, D - .5, z, dim(o.teto, .08)); [[0, 0, W, .2], [0, 0, .2, D]].forEach(q => p.box(q[0], q[1], z, q[2], q[3], 7, o.faixa, lit(o.faixa, .3)));
    p.box(1, .8, z, 2.6, 2, 24, o.cor, o.teto); p.box(1.4, 1.1, z + 24, 1.7, 1.3, 11, '#7fa3b5', '#a9c6d2'); p.box(8.4, 1, z, 1.4, 1.1, 9, '#c9d0d8', '#e6eaee'); p.box(6.2, 1, z, 1.4, 1.1, 9, '#c9d0d8', '#e6eaee'); p.box(5, D - 1.6, z, 4.6, .8, 5, '#8a5a3a', '#5f8d57'); for (let i = 0; i < 6; i++) { const [a, b] = p.pt(5.4 + i * .75, D - 1.2, z + 6); p.oval(a, b - 2, 5, 4, i % 2 ? '#6fa15a' : '#4f8446'); }
    [[0, D - .2, W, .2], [W - .2, 0, .2, D]].forEach(q => p.box(q[0], q[1], z, q[2], q[3], 7, o.faixa, lit(o.faixa, .3)));
  })], { noShadow: true, predio: true, alto: H + 24 });
  const PORTAS = {}; PREDIOS.forEach(o => {
    const x = o.x + 5, id = 'porta_' + o.id; PORTAS[id] = o.n; Cidade.PORTAS[id] = [o.n, [o.n * UP + 7, 8], 'ne']; Cidade.PAI[o.n] = o.rua;
    Casa.juntar({ n: 0, zones: {}, walls: parede(o.rua, [{ id: 'fr_' + o.id, ax: 'Y', c: 0, a: o.x, b: o.x + W, h: H, tall: () => true, face: fachada(o) }]), items: [...por(o.atras, [corpo(o)]), ...por(o.rua, [porta(id, x, 0, 'y', 2, folha(o.faixa, '#fff3d0'), { label: o.nome, use: [[x, 0, 'ny'], [x + 1, 0, 'ny']] }), relevo(o),
      canteiro('cdF1' + o.id, o.x, 0, 4, 1, [['#d9478a', '#f08bb4', '#fff1c4'], ['#8c79b8', '#c7b3e6', '#f7ecd0']][o.n % 2]), canteiro('cdF2' + o.id, o.x + 8, 0, 4, 1, ['#e8b53a', '#f28c38', '#fff1c4']), poste('cdP1' + o.id, o.x - 1, 1), poste('cdP2' + o.id, o.x + W, 1)])] });
    Casa.PLACES[o.rua].lamps.push([o.x - 1, 1, 90], [o.x + W, 1, 90], [x + 1, 1, 85]);
  });

  /* ---------- the avenue: ipês in the middle, hedges on both sides, the gate of the Rua dos Bordos at the end ---------- */
  const olha = (x, y) => [[x, y + 1, 'ny'], [x + 1, y, 'nx'], [x - 1, y, 'px'], [x, y - 1, 'py']];
  // a clipped hedge with an iron fence on top; along y when dy is given
  const sebe = (id, x, y, n, dy) => I(id, x, y, dy ? 1 : n, dy ? n : 1, () => [P(dy ? [.2, 0, 0, .6, n, 34] : [0, .2, 0, n, .6, 34], p => { const q = seeded(x * 7 + y * 3 + n), B = (a, b, z, l, e, h, c, t) => dy ? p.box(b, a, z, e, l, h, c, t) : p.box(a, b, z, l, e, h, c, t);
    for (let i = 0; i * .5 < n; i++) B(i * .5, .47, 16, .06, .06, 16, '#3a4048'); B(0, .47, 28, n, .06, 2, '#4a515b'); B(0, .2, 0, n, .6, 17, '#4c8046', '#6da159');
    for (let i = 0; i < n * 26; i++) { const a = q() * n, z = q() * 17, topo = q() < .4, [X, Y] = topo ? p.pt(...(dy ? [.2 + q() * .6, a] : [a, .2 + q() * .6]), 17) : p.pt(...(dy ? [.8, a] : [a, .8]), z); p.px(X, Y, 2, 1, topo ? q() < .5 ? '#8cbc6c' : '#5c914e' : q() < .5 ? '#5f9552' : '#3b6a3c'); }
  })], { noShadow: true });
  const pilar = (id, x, y, h = 78, c = '#b5654a') => I(id, x, y, 1, 1, () => [P([.12, .12, 0, .76, .76, h + 8], p => { p.box(.2, .2, 0, .6, .6, h, c, '#e4dccb'); for (let z = 6; z < h; z += 6) { p.quad([[.2, .8, z], [.8, .8, z], [.8, .8, z + 1], [.2, .8, z + 1]], dim(c, .2)); p.quad([[.8, .2, z], [.8, .8, z], [.8, .8, z + 1], [.8, .2, z + 1]], dim(c, .35)); } p.box(.1, .1, h, .8, .8, 4, '#e4dccb', '#fffaf0'); })], { noShadow: true });
  // the beam over the street, with the name turned to who comes from the town
  const viga = (id, x, y, n, t) => I(id, x, y, 1, n, () => [P([.3, 0, 58, .4, n, 20], p => { p.box(.3, 0, 58, .4, n, 18, '#e4dccb', '#fffaf0'); p.decal([.7, 0, 76], 'x', art(n * 16, 18, (r, w, h) => { r(0, 0, w, h, '#2f6b4f'); r(0, 0, w, 1, '#5f9a72'); r(0, h - 1, w, 1, '#1f4a36'); escreve(r, t, Math.round((w - (t.length * 4 - 1) * 2) / 2), 4, 2, '#ffe9c0'); })); })], { noSolid: true, noShadow: true, vazado: true });
  const guarita = (id, x, y) => I(id, x, y, 2, 1, () => [P([0, 0, 0, 2, 1, 52], p => { p.box(.1, .08, 0, 1.8, .84, 38, '#efe4d0'); p.quad([[.3, .92, 16], [1.7, .92, 16], [1.7, .92, 32], [.3, .92, 32]], INK); p.quad([[.36, .92, 17], [1.64, .92, 17], [1.64, .92, 31], [.36, .92, 31]], '#9fd0e2'); p.quad([[.9, .92, 17], [.98, .92, 17], [.98, .92, 31], [.9, .92, 31]], INK); p.quad([[1.9, .2, 16], [1.9, .8, 16], [1.9, .8, 32], [1.9, .2, 32]], '#8cbccf'); p.box(-.08, -.06, 38, 2.16, 1.12, 5, '#b5654a', '#c97b5c'); p.box(.1, .08, 0, 1.8, .84, 3, '#8d8373'); })],
    { noShadow: true, label: 'Guarita', verb: 'Dar bom-dia', brinca: ['“Bom dia! Pode entrar, a cancela fica aberta.”', '“Visita? Fique à vontade. A Rua dos Bordos é logo ali.”', 'O rádio da guarita está tocando baixinho.'], use: [[x, y + 1, 'ny'], [x + 1, y + 1, 'ny'], [x, y - 1, 'py'], [x + 1, y - 1, 'py']] });
  // the barrier stays up, leaning on its post
  const cancela = (id, x, y) => I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, 66], p => { p.box(.34, .34, 0, .32, .32, 18, '#e8b53a', '#ffd35c'); for (let i = 0; i < 8; i++) { const [a, b] = p.pt(.5, .5, 16 + i * 6); p.px(a - 1 + (i >> 1), b - 6, 3, 6, i % 2 ? '#fffaf0' : '#c4362f'); } })], { noShadow: true });
  const portao = (id, x, y) => I(id, x, y, 4, 1, () => [P([0, .3, 0, 4, .4, 60], p => { [0, 3.5].forEach(a => { p.box(a, .3, 0, .5, .4, 48, '#b5654a', '#e4dccb'); p.box(a - .04, .26, 48, .58, .48, 3, '#e4dccb', '#fffaf0'); }); for (let i = 0; i < 12; i++) p.box(.6 + i * .24, .47, 2, .07, .06, 38, '#3a4048'); p.box(.5, .46, 8, 3, .08, 2, '#4a515b'); p.box(.5, .46, 34, 3, .08, 2, '#4a515b'); Casa.kit.tabuleta(p, 2, .56, 17, 36, 12, (r, w, h) => { r(0, 0, w, h, '#fffaf0'); escreve(r, 'EM BREVE', 3, 4, 1, '#2f6b4f'); }, { poste: 0, cor: '#2f6b4f', b: 1, e: .1 }); })],
    { noShadow: true, label: 'Portão fechado', verb: 'Espiar', brinca: ['“Futuro condomínio. Em breve.”', 'Só mato e uma placa. Por enquanto.'], use: [0, 1, 2, 3].map(i => [x + i, y - 1, 'py']) });
  const placa = (id, x, y, t, s) => I(id, x, y, 1, 1, () => [P([.35, .35, 0, .3, .3, 62], p => { const [a, b] = p.pt(.5, .5); p.oval(a, b, 4, 2, '#2d4038'); p.box(.44, .44, 0, .12, .12, 58, '#565b66'); p.box(.41, .41, 58, .18, .18, 3, '#8d949e'); Casa.kit.tabuleta(p, .5, .56, 44, t.length * 4 + 5, 10, (r, w, h) => { r(0, 0, w, h, '#2f6b4f'); escreve(r, t, 3, 3, 1, '#ffffff'); }, { poste: 0, cor: '#245340', b: 1, e: .12 }); })], { label: 'Placa da avenida', verb: 'Ler', brinca: [s], use: olha(x, y) });
  const pos = [3, 23, 33, 43], ipes = [6, 9, 12, 15, 23, 26, 29, 32, 40, 42];
  Casa.juntar({ n: 0, zones: {}, walls: [], items: [
    ...por(87, [...[0, 5, 10, 15].map((y, i) => sebe('cdSn' + i, 0, y, 5, 1)), ...[1, 5, 9].map((x, i) => sebe('cdN' + i, x, 19, 4)), sebe('cdN3', 27, 19, 4)]),
    ...por(88, [pilar('cdPa', 0, 0), pilar('cdPb', 0, 13), viga('cdViga', 0, 1, 12, 'RUA DOS BORDOS'), guarita('cdGuarita', 0, 6), cancela('cdCa', 0, 3), cancela('cdCb', 0, 9), sebe('cdSm0', 0, 14, 3, 1), sebe('cdSm1', 0, 17, 3, 1), ...ipes.map((x, i) => arvore('cdI' + i, x, 6, 1)),
      ...[[1, 4], [5, 4], [9, 1], [14, 4], [18, 4], [22, 4], [26, 4], [34, 5], [39, 5]].map(([x, n], i) => sebe('cdS' + i, x, 13, n)), portao('cdPortao', 10, 13), ...pos.map((x, i) => poste('cdPo' + i, x, 12)), poste('cdPo4', 5, 1), banco('cdB0', 8, 1, 'py'), banco('cdB1', 28, 1, 'py'), placa('cdPlaca', 43, 2, 'AV DOS IPES', '“Avenida dos Ipês. El Meridiano, Geep e, no fim, a Rua dos Bordos.”')]),
    ...por(89, [0, 5, 10, 15].map((y, i) => sebe('cdSs' + i, 0, y, 5, 1)))
  ] });
  Casa.PLACES[88].lamps.push(...pos.map(x => [x, 12, 90]), [5, 1, 90], [1, 6, 70]);
  /* ---------- the lobbies ---------- */
  const SAIDA = p => { const o = PREDIOS[p]; return [o.rua, [o.rua * UP + o.x + 5, 1], 'sw']; };
  PREDIOS.forEach((o, p) => {
    const n = o.n, k = 'sg' + p, F = o.faixa, claro = p ? '#dfe7ea' : '#f3e8d6';
    const elevador = I(k + 'Elev', 6, 0, 2, 1, () => [P([0, 0, 0, 2, .1, 62], p2 => p2.decal([0, .1, 60], 'y', art(32, 60, (r, w, h) => { r(0, 0, w, h, '#6a6f77'); r(3, 10, 26, h - 10, '#c9d0d8'); r(3, 10, 12, h - 10, '#dfe4e9'); r(15, 10, 2, h - 10, INK); r(5, 14, 2, h - 20, '#ffffff'); r(20, 14, 2, h - 20, '#e6eaee'); r(9, 2, 14, 6, INK); r(12, 3, 2, 4, '#ffb347'); r(15, 3, 5, 4, '#ffb347'); })))], { label: 'Elevador', verb: 'Chamar', noSolid: true, noShadow: true, acoes: () => Aluguel.elevador(p), use: [[6, 0, 'ny'], [7, 0, 'ny']] });
    const caixas = I(k + 'Correio', 9, 0, 3, 1, () => [P([0, 0, 14, 3, .12, 36], q => q.decal([0, .12, 48], 'y', art(48, 32, (r, w, h) => { r(0, 0, w, h, dim(F, .2)); for (let a = 0; a < 8; a++) for (let b = 0; b < 5; b++) { r(1 + a * 6, 1 + b * 6, 5, 5, '#d9a832'); r(1 + a * 6, 1 + b * 6, 5, 1, '#f2cf7a'); r(3 + a * 6, 4 + b * 6, 1, 1, INK); } })))], { label: 'Caixas de correio', verb: 'Olhar', noSolid: true, noShadow: true, brinca: ['Quarenta caixinhas, uma para cada apartamento.', 'Conta de luz, folheto de pizza, cartão-postal da praia.'], use: [[9, 0, 'ny'], [10, 0, 'ny'], [11, 0, 'ny']] });
    const balcao = I(k + 'Balcao', 1, 2, 1, 4, () => [P([.05, .05, 0, .85, 3.9, 22], q => { q.box(.05, .05, 0, .8, 3.9, 18, F); q.box(0, 0, 18, .92, 4, 2, '#fffaf0', '#f3eee2'); q.box(.3, .5, 20, .3, .5, 5, INK, '#5d626b'); const [a, b] = q.pt(.5, 3.2, 20); q.px(a - 2, b - 5, 4, 5, '#8fd0de'); q.oval(a, b - 8, 4, 3, '#d9478a'); })], { label: 'Portaria', verb: 'Perguntar', acoes: () => Aluguel.portaria(p), use: [2, 3, 4, 5].map(y => [2, y, 'nx']) });
    const sofa = (id, x, y, dir) => { const Y = dir === 'ny'; return I(id, x, y, Y ? 3 : 1, Y ? 1 : 3, () => [P(Y ? [0, .1, 0, 3, .85, 22] : [.1, 0, 0, .85, 3, 22], q => { if (Y) { q.box(.05, .1, 2, 2.9, .65, 7, F, lit(F, .25)); q.box(.05, .75, 2, 2.9, .2, 19, dim(F, .1)); } else { q.box(.75, .05, 2, .2, 2.9, 19, dim(F, .1)); q.box(.1, .05, 2, .65, 2.9, 7, F, lit(F, .25)); } })], { label: 'Sofá', verb: 'Sentar', seats: [0, 1, 2].map(i => Y ? seat(x + i, y, 'ny', 9) : seat(x, y + i, 'nx', 9)) }); };
    const mesinha = I(k + 'Mesa', 10, 4, 2, 2, () => [P([.2, .2, 0, 1.6, 1.6, 12], q => { q.box(.3, .3, 0, 1.4, 1.4, 7, '#8a5a3a', '#a8673f'); q.box(.2, .2, 7, 1.6, 1.6, 2, '#c9d8d4', '#e6f0ee'); q.box(.6, .6, 9, .7, .5, 1, '#e8a93a'); })], { label: 'Revistas', verb: 'Folhear', brinca: ['“Como pagar aluguel cantando.” Hum.', '“Dez plantas que sobrevivem a você.”'], use: olha(11, 5).slice(0, 2) });
    const saida = I(k + 'Saida', 7, 9, 2, 1, () => [P([.1, .15, -1, 1.8, .8, 1], q => { q.flat(.1, .15, 1.8, .8, 0, dim(F, .2)); q.flat(.2, .25, 1.6, .6, 0, F); })], { label: 'Saída', saida: true, use: [[7, 9, 'py'], [8, 9, 'py']] });
    const face = (r, w, h) => { r(0, 0, w, h, claro); r(0, 0, w, 4, '#fffaf0'); r(0, h - 26, w, 26, F); r(0, h - 27, w, 2, '#fffaf0'); r(0, h - 5, w, 5, dim(F, .3)); };
    const porteiro = p ? { id: 'sgNeide', nome: 'Neide', look: { age: 'adulto', skin: '#a5683f', hair: 'chanel', hairColor: '#2b2230', top: 'blazer', topColor: '#2f4f6f', bottom: 'jeans', bottomColor: '#2b2230', shoe: 'classico', shoes: '#23262e' } } : { id: 'sgOdair', nome: 'Odair', look: { age: 'adulto', skin: '#dc9c6c', hair: 'franja', hairColor: '#5a3524', beard: 'cavanhaque', beardColor: '#5a3524', top: 'camiseta', topColor: '#b5654a', bottom: 'jeans', bottomColor: '#3d4a63', shoe: 'classico', shoes: '#5a3524' } };
    Casa.juntar({ n, nome: o.nome, rect: [0, 0, 14, 10], entrada: [7, 8, 'ne'], slab: [dim(F, .4), '#e4dccb'], zones: { [k]: [o.nome, '', [n * UP + 6, 6]] }, zone: () => k, lamps: [[3, 3, 100], [10, 3, 100], [7, 7, 100]],
      floor: (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b; if (x > 5.7 && x < 9.3 && y > 1) return x < 5.86 || x > 9.14 ? dim(F, .3) : lit(F, .12); return u < .05 || v < .05 ? '#c9bfae' : (a + b) % 2 ? '#efe8dc' : '#e2d8c8'; },
      walls: muro(n, [{ id: k + 'Fundo', ax: 'Y', c: 0, a: 0, b: 14, h: 70, tall: () => true, face }, { id: k + 'Lado', ax: 'X', c: 0, a: 0, b: 10, h: 70, tall: () => true, face }]),
      items: ponha(n, [elevador, caixas, balcao, sofa(k + 'Sofa', 12, 3, 'nx'), mesinha, saida, I(k + 'V1', 4, 0, 1, 1, () => plant('#c4562f', true)), I(k + 'V2', 12, 1, 1, 1, () => plant('#fffaf0', true)), I(k + 'V3', 1, 8, 1, 1, () => plant('#c4562f', true))]),
      gente: [{ ...porteiro, rota: [[3, 3, 14, 'sw'], [4, 6, 8, 's'], [3, 5, 10, 'sw']], falas: { oi: ['Bem-vindo! Procurando apartamento?', 'Oi! O elevador é logo ali no fundo.'], papo: ['São dez andares, com quatro apartamentos em cada um.', ...(p ? ['Já foi no andar de lazer? Tem piscina, academia e área kids. É só chamar o elevador.'] : []), 'O painel do elevador mostra o que está vago e o que já tem morador.', 'O aluguel vale para uma pessoa por vez, e cada conta aluga um apartamento só.', 'Os móveis que você compra nas lojas vão para o seu apartamento. Eles são seus, não do prédio.'], sozinho: ['Dez andares… ainda bem que tem elevador.', 'Encomenda para o 72.', 'Que movimento hoje!'] } }] });
  });
  // the leisure floor of Royal Parc (lugares/lazer.js), up the same lift
  const LAZER = 84; Cidade.PAI[LAZER] = 86; Cidade.PORTAS.lzElev = [86, [86 * UP + 6, 1], 'sw', true];
  return { LAZER, PREDIOS, ANDARES, POR_ANDAR, SAIDA };
})();
