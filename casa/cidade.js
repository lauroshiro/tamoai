/* The two shopping streets, with a door for every place that has a roof. The land around them, and where everything lies, is in terras.js.
     6  Rua das Delícias      after the alameda            food and shops
     7  Avenida da Diversão   behind the house             cinema, karaokê, balada, boliche, kart, estádio, museu
   Cidade.PORTAS  door id -> [island it leads to, tile, heading]; Cidade.PAI  island -> the street its door is on.
   To give a new place a door: a line in LOJAS or AVENIDA. jogo.js reads the rest from here. */
const Cidade = (() => {
  const { I, P, art, lit, dim, seeded, C, INK, mix, escreve: write, porta: door, folha: leaf, grao: grain, por: put, parede: wall, arvore: tree, poste: post, banco: bench, canteiro: flowers, onda: wave } = Casa.kit, UP = Casa.UP;
  const { palmeira, pinheiro } = Natureza, f = (v, m = 1) => ((v % m) + m) % m, sim = () => true, PORTAS = {}, PAI = {};
  const FLORES = [['#d9478a', '#f08bb4', '#fff1c4'], ['#e8b53a', '#f28c38', '#fff1c4'], ['#8c79b8', '#c7b3e6', '#f7ecd0'], ['#c4362f', '#f2b13c', '#fff1c4']];

  /* ---------- drawing helpers ---------- */
  const bola = (r, x, y, a, b, c) => { for (let j = -b; j <= b; j++) { const l = Math.round(a * Math.sqrt(Math.max(0, 1 - (j / (b + .5)) ** 2))); r(x - l, y + j, l * 2 + 1, 1, c); } };
  const nome = (r, t, cx, y, s, col) => write(r, t, Math.round(cx - (t.length * 4 - 1) * s / 2), y, s, col);
  const cunha = (r, cx, y, a, b, h, c) => { for (let j = 0; j < h; j++) { const l = Math.round(a + (b - a) * j / h); r(cx - l, y + j, l * 2, 1, c); } }; // half width goes from a to b
  // flat art standing at the back of the street, z px above the ground; clear pixels stay clear
  const painel = (id, x, w, z, h, draw, y = 0) => I(id, x, 0, w, 1, () => [P([0, y, z, w, .004, h], p => p.decal([0, y + .004, z + h], 'y', art(w * 16, h, r => draw(r, w * 16, h))))], { noSolid: true, noShadow: true });
  const tijolo = (r, w, h, a) => { r(0, 0, w, h, a); for (let y = 0; y < h; y += 5) { r(0, y, w, 1, dim(a, .14)); for (let x = (y % 2) * 6; x < w; x += 12) r(x, y, 1, 5, dim(a, .14)); } };
  const tabuas = (r, w, h, a) => { r(0, 0, w, h, a); for (let x = 0; x < w; x += 8) r(x, 0, 1, h, dim(a, .2)); };
  const toldo = (r, x, y, w, a, b) => { for (let i = 0; i < w; i += 8) { const k = (i >> 3) % 2 ? b : a, l = Math.min(8, w - i); r(x + i, y, l, 10, k); r(x + i, y + 7, l, 3, dim(k, .12)); r(x + i + 1, y + 10, l - 2, 1, dim(k, .2)); } };
  const vidro = (r, x, y, w, h, luz = '#ffe3a3') => { r(x - 2, y - 2, w + 4, h + 4, INK); r(x, y, w, h, luz); r(x, y, w, 5, lit(luz, .4)); r(x + 2, y + 2, 2, h * .5, '#ffffff'); r(x - 3, y + h + 2, w + 6, 2, '#efe6d6'); };
  const lampadas = (r, x, y, w) => { for (let i = 0; i < w; i += 6) { r(x + i, y, 3, 3, '#fff1a8'); r(x + i + 1, y + 1, 1, 1, '#ffffff'); } };

  /* ---------- the shop fronts: 10 tiles, door on the two in the middle ---------- */
  // o: parede, letreiro (band), letra, nome, toldo: [a, b], luz, textura, vitrine(r, x, base, k)
  const loja = o => (r, w, h) => {
    (o.textura || ((r, w, h, a) => r(0, 0, w, h, a)))(r, w, h, o.parede); r(0, h - 7, w, 7, dim(o.parede, .28)); r(0, 0, w, 3, lit(o.letreiro, .25)); r(0, 3, w, 20, o.letreiro); r(0, 22, w, 2, dim(o.letreiro, .3)); nome(r, o.nome, w / 2, 5, o.nome.length > 9 ? 2 : 3 - (o.nome.length > 7), o.letra);
    r(w / 2 - 20, h - 58, 40, 58, dim(o.letreiro, .35)); [10, w - 54].forEach((x, k) => { vidro(r, x, h - 44, 44, 30, o.luz); o.vitrine(r, x, h - 14, k); }); [10, w - 54].forEach(x => { r(x, h - 44, 44, 3, 'rgba(38,34,74,.4)'); r(x, h - 41, 2, 27, 'rgba(38,34,74,.3)'); });
  };
  const LOJAS = [
    { id: 'padaria', n: 20, rotulo: 'Padaria', nome: 'PADARIA', h: 88, parede: '#f3e2c0', letreiro: '#8a4a2e', letra: '#ffe6a8', toldo: ['#c98a3c', '#fff6dc'], porta: '#8a4a2e',
      vitrine: (r, x, b, k) => { r(x, b - 3, 44, 3, '#a8673f'); r(x, b - 15, 44, 2, '#a8673f'); for (let i = 0; i < 4; i++) { bola(r, x + 6 + i * 11, b - 7, 4, 3, '#b8702e'); bola(r, x + 6 + i * 11, b - 8, 3, 2, '#e0a050'); if (k) { r(x + 3 + i * 11, b - 20, 7, 5, '#fff6dc'); r(x + 3 + i * 11, b - 20, 7, 2, '#d9478a'); } else { r(x + 3 + i * 11, b - 21, 3, 6, '#d99a4e'); r(x + 7 + i * 11, b - 23, 3, 8, '#c98a3c'); } } } },
    { id: 'sorveteria', n: 21, rotulo: 'Sorveteria', nome: 'SORVETES', h: 88, parede: '#fbd7e0', letreiro: '#e2759f', letra: '#fff6ec', toldo: ['#8fd9c4', '#fffaf0'], porta: '#5fb5a0', luz: '#fff3dc',
      vitrine: (r, x, b) => ['#f08bb4', '#8a5a3a', '#a6e3c4', '#fff1a8', '#c7b3e6'].forEach((c, i) => { r(x + 2 + i * 8, b - 7, 7, 7, '#c9d8d4'); bola(r, x + 5 + i * 8, b - 9, 3, 3, c); r(x + 4 + i * 8, b - 11, 2, 1, '#ffffff'); }) },
    { id: 'japones', n: 22, rotulo: 'Restaurante japonês', nome: 'SUSHI', h: 90, parede: '#5a3524', letreiro: '#23262e', letra: '#ffd9a0', toldo: ['#a3282c', '#8a1f26'], porta: '#3a2018', luz: '#ffe9c4', textura: tabuas,
      vitrine: (r, x, b, k) => { for (let i = 11; i < 44; i += 11) r(x + i, b - 30, 1, 30, '#5a3524'); r(x, b - 15, 44, 1, '#5a3524'); bola(r, x + (k ? 37 : 7), b - 20, 5, 6, '#c4362f'); r(x + (k ? 35 : 5), b - 27, 5, 1, INK); r(x + (k ? 35 : 5), b - 13, 5, 1, INK); for (let i = 0; i < 3; i++) { r(x + 10 + i * 9, b - 5, 7, 4, '#fffaf0'); r(x + 10 + i * 9, b - 7, 7, 3, ['#f28c5a', '#c4362f', '#f2b13c'][i]); } } },
    { id: 'pizzaria', n: 23, rotulo: 'Pizzaria', nome: 'PIZZA', h: 90, parede: '#b5553c', letreiro: '#2f6b4f', letra: '#fff6dc', toldo: ['#c4362f', '#fff6dc'], porta: '#2f6b4f', textura: tijolo,
      vitrine: (r, x, b, k) => { r(x, b - 4, 44, 4, '#fff6dc'); for (let i = 0; i < 44; i += 4) r(x + i, b - 4 + (i / 4 % 2) * 2, 4, 2, '#c4362f'); if (k) { bola(r, x + 22, b - 14, 16, 8, '#6d3a24'); r(x + 6, b - 9, 33, 5, '#6d3a24'); bola(r, x + 22, b - 11, 9, 5, '#1b1614'); r(x + 17, b - 12, 11, 5, '#f2a03c'); } else [10, 30].forEach(i => { bola(r, x + i, b - 9, 8, 4, '#d99a4e'); bola(r, x + i, b - 10, 6, 3, '#f6d05a'); r(x + i - 3, b - 11, 2, 2, '#c4362f'); r(x + i + 2, b - 10, 2, 2, '#c4362f'); }); } },
    { id: 'pet', n: 33, rotulo: 'Pet shop', nome: 'PET SHOP', h: 88, parede: '#bfe3df', letreiro: '#2f7f8f', letra: '#fff6dc', toldo: ['#f2b13c', '#fffaf0'], porta: '#2f7f8f', luz: '#eaf7f2',
      vitrine: (r, x, b, k) => { r(x, b - 3, 44, 3, '#d9a35f'); if (k) { r(x + 6, b - 17, 30, 14, '#8fd3e0'); r(x + 5, b - 18, 32, 2, INK); [[12, '#f28c38'], [22, '#f2cf56'], [29, '#f28c38']].forEach(([i, c], j) => { r(x + i, b - 12 + j * 2, 4, 3, c); r(x + i - 2, b - 11 + j * 2, 2, 1, c); }); } else { bola(r, x + 14, b - 7, 7, 4, '#d9a35f'); bola(r, x + 21, b - 11, 4, 4, '#d9a35f'); r(x + 18, b - 15, 2, 5, '#a8673f'); r(x + 23, b - 11, 1, 1, INK); r(x + 33, b - 8, 7, 5, '#c4362f'); } } },
    { id: 'roupas', n: 34, rotulo: 'Loja de roupas', nome: 'MODA', h: 92, parede: '#d9cbe8', letreiro: '#5b3f7c', letra: '#ffe6f2', toldo: ['#8c79b8', '#fffaf0'], porta: '#5b3f7c', luz: '#fff0f5',
      vitrine: (r, x, b, k) => [[6, '#c4362f'], [19, '#2f7f8f'], [32, '#f2b13c']].forEach(([i, c], j) => { r(x + i + 3, b - 24, 3, 4, '#e9d6c0'); r(x + i, b - 20, 9, 9, c); r(x + i - 1, b - 19, 1, 6, c); r(x + i + 9, b - 19, 1, 6, c); (j + k) % 2 ? cunha(r, x + i + 5, b - 11, 4, 7, 6, dim(c, .2)) : (r(x + i + 1, b - 11, 3, 7, '#35557a'), r(x + i + 5, b - 11, 3, 7, '#35557a')); r(x + i + 3, b - 4, 3, 4, '#8d8373'); }) },
    { id: 'escolinha', n: 37, rotulo: 'Escolinha', nome: 'ESCOLINHA', h: 90, parede: '#ffe08a', letreiro: '#3d68b2', letra: '#fff6dc', toldo: ['#cf4632', '#fffaf0'], porta: '#cf4632', luz: '#d9f0f7',
      vitrine: (r, x, b, k) => { [['#cf4632', 4], ['#3d68b2', 16], ['#4f9e5e', 28]].forEach(([c, i], j) => { r(x + i, b - 11, 11, 11, c); write(r, 'ABC123'[j + k * 3], x + i + 3, b - 8, 1, '#ffffff'); }); r(x + 3, b - 24, 12, 9, '#fffaf0'); bola(r, x + 9, b - 20, 3, 3, '#f2b13c'); r(x + 26, b - 24, 12, 9, '#fffaf0'); r(x + 28, b - 19, 8, 3, '#4f9e5e'); } }
  ];

  /* ---------- the avenue: 12 tiles each, every front drawn by hand ---------- */
  const vao = (r, w, h, c) => r(w / 2 - 20, h - 58, 40, 58, c);
  const cartaz = (r, x, y, a, b) => { r(x - 2, y - 2, 28, 36, C.gold); r(x, y, 24, 32, a); bola(r, x + 12, y + 11, 6, 6, b); r(x + 4, y + 21, 16, 7, dim(b, .25)); r(x + 6, y + 29, 12, 1, '#fffaf0'); };
  const AVENIDA = [
    { id: 'museu', n: 16, rotulo: 'Museu', h: 114, porta: '#5a3524', frente: (r, w, h) => {
      r(0, 0, w, h, '#d9ccb2'); r(0, 0, w, 26, '#cfc0a2'); for (let j = 0; j < 22; j++) r(w / 2 - j * 4.3, 2 + j, j * 8.6, 1, j < 2 ? '#a79b8a' : '#efe6d6'); r(0, 24, w, 3, '#a79b8a'); r(0, 27, w, 13, '#efe6d6'); r(0, 40, w, 2, '#b7ab9a'); nome(r, 'MUSEU', w / 2, 29, 2, '#8a4a2e'); bola(r, w / 2, 16, 5, 5, C.gold); bola(r, w / 2, 16, 2, 2, '#8a4a2e');
      [[19, '#c4562f'], [43, '#3f6f78'], [137, '#5f8d57'], [161, '#8c79b8']].forEach(([x, c]) => { r(x + 2, 48, 9, 26, c); r(x + 4, 54, 5, 5, '#fff1c4'); }); vao(r, w, h, '#a79b8a'); r(0, h - 4, w, 4, '#b7ab9a'); } },
    { id: 'karaoke', n: 25, rotulo: 'Karaokê', h: 94, porta: '#a03f7f', frente: (r, w, h) => {
      r(0, 0, w, h, '#3b2560'); for (let x = 0; x < w; x += 12) r(x, 0, 1, h, '#33205a'); r(0, 0, w, 3, '#ff7ab8'); r(24, 6, w - 48, 24, '#1f1438'); r(24, 6, w - 48, 1, '#6fe0e6'); r(24, 29, w - 48, 1, '#6fe0e6'); nome(r, 'KARAOKE', w / 2, 11, 3, '#ff9fd0'); vao(r, w, h, '#1f1438');
      [10, w - 66].forEach((x, k) => { r(x, 36, 56, 32, INK); r(x + 2, 38, 52, 28, '#5a2f7c'); [0, 1, 2, 3, 4, 5].forEach(i => { const a = 5 + (i * 7 + k * 5) % 15; r(x + 6 + i * 8, 63 - a, 5, a, ['#ff7ab8', '#6fe0e6', '#ffd35c'][i % 3]); }); }); [[14, 12], [w - 20, 14], [8, 22], [w - 12, 24]].forEach(([x, y]) => { r(x, y, 1, 8, '#ffd35c'); r(x, y, 5, 2, '#ffd35c'); r(x - 3, y + 7, 4, 3, '#ffd35c'); }); } },
    { id: 'balada', n: 26, rotulo: 'Balada anos 80', h: 98, porta: '#3a2a5c', frente: (r, w, h) => {
      r(0, 0, w, h, '#171326'); for (let j = 0; j < 28; j++) { const l = Math.round(Math.sqrt(1 - ((27.5 - j) / 28) ** 2) * 28); r(w / 2 - l, 4 + j, l * 2, 1, j > 11 && j % 4 === 3 ? '#8a2f7c' : ['#ffd35c', '#ffc45c', '#ffa65c', '#ff8f7a', '#ff7ab8', '#e86cc6', '#d65fd0'][j >> 2]); } r(0, 32, w, 1, '#ff7ab8'); for (let i = -8; i < 9; i++) for (let y = 0; y < 14; y++) r(w / 2 + i * (6 + y * 1.4), 33 + y, 1, 1, '#c04fd0'); [36, 41, 47].forEach(y => r(0, y, w, 1, '#c04fd0'));
      nome(r, 'BALADA', 36, 12, 2, '#6fe0e6'); nome(r, 'ANOS 80', w - 34, 12, 2, '#ffd35c'); vao(r, w, h, '#0e0b1a'); [8, w - 64].forEach((x, k) => { for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) r(x + i * 8, h - 40 + j * 8, 7, 7, ['#ff7ab8', '#6fe0e6', '#ffd35c', '#8c5fd0', '#2b2146', '#2b2146'][(i * 5 + j * 3 + k) % 6]); }); } },
    { id: 'cinema', n: 12, rotulo: 'Cinema', h: 112, porta: '#8a1f26', frente: (r, w, h) => {
      r(0, 0, w, h, '#a3282c'); for (let x = 0; x < w; x += 10) r(x, 0, 2, h, '#8f2126'); r(0, 0, w, 4, C.gold); r(22, 10, w - 44, 30, '#2b1416'); r(24, 12, w - 48, 26, '#c4362f'); nome(r, 'CINEMA', w / 2, 16, 4, '#fff1c4'); lampadas(r, 24, 9, w - 48); lampadas(r, 24, 38, w - 48);
      [[10, 'HOJE'], [w - 66, 'TEM']].forEach(([x, t]) => { r(x, 52, 56, 14, INK); r(x + 1, 53, 54, 12, '#fffaf0'); nome(r, t, x + 28, 54, 2, '#8a1f26'); }); vao(r, w, h, '#2b1416'); [[12, '#3f6f78', '#ffe08a'], [44, '#5b3f7c', '#ff9fd0'], [w - 68, '#2f6b4f', '#f7ecd0'], [w - 36, '#e8a23a', '#c4362f']].forEach(([x, a, b]) => cartaz(r, x, h - 42, a, b)); } },
    { id: 'boliche', n: 27, rotulo: 'Boliche', h: 94, porta: '#c4362f', frente: (r, w, h) => {
      r(0, 0, w, h, '#2f5f8f'); r(0, 30, w, 4, '#f2b13c'); r(0, 36, w, 2, '#cf4632'); r(0, 0, w, 3, '#f7ecd0'); nome(r, 'BOLICHE', w / 2, 9, 3, '#fff6dc'); vao(r, w, h, '#1f3f60'); [10, w - 66].forEach((x, k) => { vidro(r, x, h - 36, 56, 24, '#f0d9b0'); for (let i = 8; i < 56; i += 8) r(x + i, h - 26, 1, 14, '#d9a35f'); [0, 1, 2, 3].forEach(i => { const X = x + 12 + i * 10; bola(r, X, h - 17, 2, 4, '#fffaf0'); r(X - 1, h - 24, 3, 4, '#fffaf0'); r(X - 1, h - 21, 3, 1, '#c4362f'); }); if (k) bola(r, x + 48, h - 17, 4, 4, '#5b3f7c'); }); } },
    { id: 'kart', n: 28, rotulo: 'Kartódromo', h: 100, porta: '#23262e', frente: (r, w, h) => {
      r(0, 0, w, h, '#d8dce0'); for (let x = 0; x < w; x += 6) for (let j = 0; j < 2; j++) r(x, j * 6, 6, 6, (x / 6 + j) % 2 ? '#fffaf0' : INK); r(0, 12, w, 22, '#cf4632'); nome(r, 'KART', w / 2, 16, 3, '#fffaf0'); [[14, 20], [30, 24], [w - 60, 20], [w - 44, 24]].forEach(([x, y]) => r(x, y, 30, 2, '#ffd35c')); vao(r, w, h, '#343943'); r(0, h - 6, w, 6, '#8d949e');
      [10, w - 62].forEach((x, k) => { r(x, 42, 52, h - 48, '#565b66'); for (let y = 44; y < h - 8; y += 4) r(x, y, 52, 1, '#434955'); const c = k ? '#3d68b2' : '#f2b13c'; r(x + 10, h - 18, 32, 6, c); r(x + 20, h - 23, 9, 5, c); r(x + 30, h - 24, 2, 6, INK); bola(r, x + 14, h - 11, 4, 4, INK); bola(r, x + 38, h - 11, 4, 4, INK); r(x + 13, h - 12, 2, 2, '#a5a9ae'); r(x + 37, h - 12, 2, 2, '#a5a9ae'); }); } },
    { id: 'estadio', n: 29, rotulo: 'Estádio', h: 116, porta: '#2f6b4f', frente: (r, w, h) => {
      r(0, 0, w, h, '#c3c7cc'); r(0, 0, w, 5, '#8d949e'); for (let x = 4; x < w; x += 24) { r(x, 5, 6, h - 5, '#dfe2e5'); r(x + 5, 5, 2, h - 5, '#a5abb5'); } const n = seeded(29); for (let y = 10; y < 26; y += 5) for (let x = 0; x < w; x += 4) { r(x, y, 3, 3, ['#cf4632', '#f2b13c', '#3d68b2', '#fffaf0', '#4f9e5e'][n() * 5 | 0]); r(x, y - 2, 3, 2, ['#f3bd94', '#87502f', '#dc9c6c'][n() * 3 | 0]); } r(0, 27, w, 20, '#2f6b4f'); r(0, 27, w, 1, '#4f9e5e'); r(0, 46, w, 1, '#1f4a36'); nome(r, 'ESTADIO', w / 2, 30, 3, '#fffaf0'); vao(r, w, h, '#565b66');
      r(w / 2 - 20, h - 53, 40, 1, '#8d949e'); [[14, 'GOL'], [w - 58, '3X2']].forEach(([x, t]) => { r(x, 56, 44, 20, INK); r(x + 2, 58, 40, 16, '#1b2a22'); nome(r, t, x + 22, 61, 2, '#ffd35c'); }); r(0, h - 5, w, 5, '#8d949e'); } }
  ];

  const jardim = (r, w, h) => { r(0, 0, w, h, '#cabda9'); for (let y = 8; y < h; y += 8) r(0, y, w, 1, '#b7ab9a'); const n = seeded(w + 9); for (let i = 0; i < w * 1.3; i++) r(n() * w | 0, n() * n() * h | 0, 3, 3, n() < .5 ? '#4f8446' : '#6da159'); r(0, 0, w, 3, '#5f8d57'); };

  /* ---------- building the streets ---------- */
  const entra = (rua, o, x, cara) => { const id = 'porta_' + o.id; PORTAS[id] = [o.n, [o.n * UP + 10, 10], 'ne']; PAI[o.n] = rua; return door(id, x, 0, 'y', 2, cara, { label: o.rotulo, use: [[x, 0, 'ny'], [x + 1, 0, 'ny']] }); };
  // street sign with up to three boards
  const placa = (id, x, y, l, verbos) => I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, 66], p => { const [u, v] = p.pt(.5, .5); p.oval(u, v, 6, 3, '#2d4038'); p.box(.44, .44, 0, .12, .12, 66, '#565b66'); p.box(.41, .41, 66, .18, .18, 3, '#8d949e'); l.forEach(([t, c], i) => Casa.kit.tabuleta(p, .5, .56, 53 - i * 13, t.length * 4 + 5, 9, (r, w, h) => { r(0, 0, w, h, c); write(r, t, 3, 2, 1, '#ffffff'); }, { poste: 0, cor: dim(c, .3), b: 1, e: .14 })); })], { label: 'Placa', verb: 'Ler', brinca: verbos, use: [[x, y + 1, 'ny'], [x + 1, y, 'nx'], [x - 1, y, 'px'], [x, y - 1, 'py']] });
  const grama = (x, y) => Piso.relva(x + 92, y);
  const pedra = (x, y, k) => Piso.pedra(x, y);
  const portuguesa = (x, y, k) => Piso.mosaico(x, y, wave(y, x));

  // 6: shops every 11 tiles, cobbles, Portuguese stone, a garden with tables
  const xl = i => 3 + i * 11, L6 = 82, guarda = Casa.kit.guardaSol;
  const chao6 = (x, y) => { const k = grain(x, y); if (y < 3) return y > 2.82 ? '#e4dccb' : Piso.laje(x, y, 1);
    if (y < 8.4) return Piso.calco(x, y); if (y < 8.6 || y > 13 && y < 13.2) return '#e4dccb'; if (y < 13.2) return portuguesa(x, y, k);
    if (f(x, 22) > 10.4 && f(x, 22) < 12.6) return pedra(x, y, k); return grama(x, y, k); };
  Casa.juntar({ n: 6, nome: 'Rua das Delícias', rua: true, rect: [0, 0, L6, 20], floor: chao6, slab: ['#7a5b46', '#8f8b84'], zones: { delicias: ['Rua das Delícias', '', [6 * UP + 40, 9]] }, zone: () => 'delicias',
    lamps: LOJAS.flatMap((o, i) => [[xl(i) + 1.5, 1, 80], [xl(i) + 7.5, 1, 80]]).concat([4, 18, 46, 60].map(x => [x, 8, 95]), [33, 77].map(x => [x, 16, 85])),
    walls: wall(6, LOJAS.map((o, i) => ({ id: 'fr_' + o.id, ax: 'Y', c: 0, a: xl(i), b: xl(i) + 10, h: o.h, tall: sim, face: loja(o) })).concat([0, ...LOJAS.map((o, i) => xl(i) + 10)].map((a, i) => ({ id: 'jd6_' + i, ax: 'Y', c: 0, a, b: i ? Math.min(L6, a + 1) : 3, h: 34, tall: sim, face: jardim })))),
    items: put(6, [...LOJAS.flatMap((o, i) => [entra(6, o, xl(i) + 4, leaf(o.porta, o.luz || '#ffe3a3')), Telhados.frente(o.id, xl(i), 10, o.h, loja(o), o)]),
      placa('placa6', 2, 6, [['PRACINHA', '#2f7f8f'], ['COMIDA', '#8a4a2e'], ['LOJAS', '#5b3f7c']], ['“Rua das Delícias: padaria, sorvetes, sushi e pizza. Mais adiante, pet shop, moda e escolinha.”']),
      ...[4, 18, 46, 60].map((x, i) => post('po6' + i, x, 8)), ...[33, 77].map((x, i) => post('pg6' + i, x, 17)), ...LOJAS.map((o, i) => flowers('fl6' + i, xl(i) + 1, 0, 3, 1, FLORES[i % 4])),
      ...guarda('gs61', 6, 15, '#c98a3c'), ...guarda('gs62', 17, 15, '#e2759f'), ...guarda('gs63', 28, 15, '#a3282c'), ...guarda('gs64', 40, 15, '#2f6b4f'), bench('bc61', 48, 14, 'ny'), bench('bc63', 72, 14, 'ny'), bench('bc64', 24, 8, 'ny'), bench('bc65', 52, 8, 'ny'),
      ...[[3, 18], [14, 18], [22, 17], [30, 19], [37, 18], [46, 18], [51, 17], [70, 19], [80, 17]].map(([x, y], i) => tree('ar6' + i, x, y, i % 3 === 1 ? 1 : 0)), flowers('fg61', 9, 18, 2, 1, FLORES[1]), flowers('fg62', 42, 17, 3, 2, FLORES[0])]),
    gente: [
      { id: 'nilo', nome: 'Seu Nilo', rota: [[8, 5, 14, 's'], [30, 5, 12, 'n'], [52, 6, 12, 'n'], [30, 10, 9, 'se']], look: { age: 'velho', weight: 'L', skin: '#dc9c6c', hair: 'raspado', hairColor: '#eceff1', beard: 'bigode', head: 'palha', headColor: '#d9a35f', top: 'listrada', topColor: '#2f6b4f', bottomColor: '#5a3524', shoe: 'classico', shoes: '#2b2230' }, falas: { oi: ['Buongiorno! Está sentindo esse cheirinho?', 'Oi! Primeiro o almoço ou primeiro o sorvete?'], papo: ['Eu varro esta rua há anos e nunca sobrou um pão de queijo.', 'A pizza sai ali embaixo do letreiro verde. A fatia em cima do telhado não é de verdade. Eu testei.', 'O pet shop fica depois da pizzaria. Leve a Lani para um banho!', 'Coma sentado, no jardim. É mais gostoso.'], sozinho: ['Que cheirinho bom!', 'Hoje tem fornada!', 'Só mais uma provinha…'] } },
      { id: 'cacau', nome: 'Cacau', ritmo: 1.2, rota: [[72, 4, 8, 'n'], [58, 11, 7, 'sw'], [18, 11, 9, 'n'], [18, 4, 6, 'ne']], look: { age: 'crianca', skin: '#87502f', hair: 'black', hairColor: '#2b2230', head: 'laco', headColor: '#e2759f', top: 'camiseta', topColor: '#ffd35c', bottom: 'saia', bottomColor: '#3d68b2', shoe: 'canoalto', shoes: '#e2759f' }, falas: { oi: ['Oi! Você estuda na escolinha?', 'Eu vou pedir três bolas. TRÊS!'], papo: ['A escolinha é lá no fim da rua, a amarela com o lápis gigante.', 'O sorvete de cima do telhado é de mentira. Que desperdício.', 'Eu desenhei um dinossauro na lousa hoje.'], sozinho: ['Morango, limão e creme!', 'Lá lá lá…', 'Corre que vai derreter!'] } }
    ] });

  // 7: wide avenue closed to cars, palms down the middle, stars on the pavement; the road from the house comes in from below
  const xa = i => 2 + i * 12, L7 = 88, R0 = 41, R1 = 47;
  const chao7 = (x, y) => { const k = grain(x, y), asfalto = Piso.asfalto(x, y);
    if (y < 3) return y > 2.82 ? '#e4dccb' : Piso.laje(x, y);
    if (x > R0 && x < R1 && y > 6) { if (x > R0 + 2.92 && x < R0 + 3.08 && y > 12 && f(y, 2) < 1.1) return '#e6b94f'; if (y > 9 && y < 10.6) return f(x - R0, .9) < .5 ? '#e9e4d8' : asfalto; return asfalto; }
    if (y < 10) { if (y > 5.9 && y < 7.1 && x > 3 && x < 85) return y < 6.05 || y > 6.95 ? '#e4dccb' : Piso.relva(x - 26, y - 20); if ((Math.abs(y - 4.45) < .06 || Math.abs(y - 8.55) < .06) && f(x, 2) < 1.1) return '#e9e4d8'; return asfalto; }
    if (y < 10.2) return '#e4dccb'; if (y < 13) { const u = f(x, 4) - 2, v = y - 11.6, d = Math.hypot(u, v), w = Math.abs(f(Math.atan2(v, u) + 2.3562, 1.2566) - .6283); if (d < .239 / (Math.sin(.6283 - w) * 1 + Math.sin(w) * .4) * 1) return '#f2b13c'; return d < 1.15 ? '#8e4a60' : f(x, 4) < .05 ? '#565b66' : k < .1 ? '#3a3f49' : '#434955'; }
    return y < 13.2 ? '#e4dccb' : Piso.relva(x - 26, y - 20); };
  Casa.juntar({ n: 7, nome: 'Avenida da Diversão', rua: true, rect: [0, 0, L7, 20], floor: chao7, slab: ['#7a5b46', '#8f8b84'], zones: { avenida: ['Avenida da Diversão', '', [7 * UP + 44, 11]] }, zone: () => 'avenida',
    lamps: AVENIDA.flatMap((o, i) => [[xa(i) + 2, 1, 95], [xa(i) + 6, 1, 90], [xa(i) + 10, 1, 95]]).concat([5, 19, 67, 81].map(x => [x, 11, 90]), [[40, 17, 90]]),
    walls: wall(7, AVENIDA.map((o, i) => ({ id: 'fr_' + o.id, ax: 'Y', c: 0, a: xa(i), b: xa(i) + 12, h: o.h, tall: sim, face: o.frente })).concat([[0, 2], [86, 88]].map(([a, b]) => ({ id: 'jd7_' + a, ax: 'Y', c: 0, a, b, h: 34, tall: sim, face: jardim })))),
    items: put(7, [...AVENIDA.flatMap((o, i) => [entra(7, o, xa(i) + 5, leaf(o.porta, '#ffe3a3')), Telhados.frente(o.id, xa(i), 12, o.h, o.frente)]),
      placa('placa7', 48, 14, [['CINEMA', '#a3282c'], ['MUSEU', '#8a4a2e'], ['ESTADIO', '#2f6b4f']], ['“Avenida da Diversão. À esquerda: museu, karaokê e balada. Em frente: cinema. À direita: boliche, kart e estádio.”']),
      ...[6, 14, 22, 30, 38, 50, 58, 66, 74, 82].map((x, i) => palmeira('pa7' + i, x, 6, i % 2 ? 1 : -1)), ...[10, 26, 54, 70].map((x, i) => flowers('fm7' + i, x, 6, 2, 1, FLORES[i])), ...[5, 19, 67, 81].map((x, i) => post('po7' + i, x, 13)), post('po7a', 40, 17),
      ...[9, 24, 57, 72].map((x, i) => bench('bc7' + i, x, 13, 'ny')), ...[[29, 18], [36, 16], [78, 14]].map(([x, y], i) => tree('ar7' + i, x, y, i % 3 === 2 ? 1 : 0)), flowers('fg73', 32, 18, 3, 1, FLORES[0])]),
    gente: [
      { id: 'magda', nome: 'Magda', rota: [[43, 3, 16, 's'], [34, 4, 9, 'n'], [34, 11, 8, 'e'], [52, 11, 8, 'n'], [52, 4, 9, 'n']], look: { age: 'adulto', skin: '#f3bd94', hair: 'chanel', hairColor: '#2b2230', face: 'escuros', glassesColor: '#c4362f', top: 'jaqueta', topColor: '#c4362f', bottom: 'longa', bottomColor: '#23262e', shoe: 'classico', shoes: '#c4362f' }, falas: { oi: ['Ingressos? Hoje é por conta da casa, querido público!', 'Bem-vindo à avenida! Luzes, câmera, pipoca!'], papo: ['O cinema fica no meio, com o letreiro de luzinhas. Impossível errar.', 'As estrelas do chão são de gente famosa. Procure a sua.', 'No karaokê eu fecho a noite. No museu, abro a manhã.', 'Se ouvir um rugido, é só o dinossauro do museu.'], sozinho: ['Hoje tem sessão!', 'Respeitável público!', 'Que noite… ou que dia!'] } },
      { id: 'rafa', nome: 'Rafa', ritmo: 1.7, corre: true, rota: [[80, 4, 9, 'n'], [60, 9], [46, 8, 5, 's'], [60, 11, 6, 'n']], look: { age: 'adolescente', skin: '#b87346', hair: 'cachos', hairColor: '#5a3524', head: 'bone', headColor: '#2f6b4f', top: 'regata', topColor: '#f2b13c', bottom: 'bermuda', bottomColor: '#2f6b4f', shoe: 'corrida', shoes: '#fbfcff' }, falas: { oi: ['E aí! Bora bater um pênalti?', 'Opa! Estou aquecendo.'], papo: ['O estádio é o último prédio, com os refletores no telhado.', 'No kart eu ganho. No boliche eu… participo.', 'Dá para jogar com os amigos, é só todo mundo entrar no mesmo lugar.'], sozinho: ['Gooool!', 'Aquece, aquece!', 'Hoje eu faço um strike.'] } }
    ] });

  /* ---------- the reformed cathedral, facing the square: stone front, then gables, bell tower and weathercock above it ---------- */
  const VITRAL = ['#4f7fb8', '#f0c45a', '#8a4a7a', '#5f9a72'], PEDRA = '#f3eee2', PILAR = '#e2dac8';
  // pointed window: half width a, height h, standing on y
  const ogiva = (r, cx, y, a, h, c) => { const t = Math.round(a * 1.7); r(cx - a, y - h + t, a * 2, h - t, c); for (let j = 0; j < t; j++) { const l = Math.round(a * Math.sqrt(1 - ((t - j) / t) ** 1.7)); r(cx - l, y - h + j, l * 2, 1, c); } };
  const janela = (r, cx, y, a, h) => { ogiva(r, cx, y + 3, a + 4, h + 7, dim(PILAR, .18)); ogiva(r, cx, y + 1, a + 1, h + 2, INK); const t = Math.round(a * 1.7); for (let j = 0; j < h; j++) { const l = j < t ? Math.round(a * Math.sqrt(1 - ((t - j) / t) ** 1.7)) : a; for (let i = -l; i < l; i += 1) { const u = Math.floor((i + j + 60) / 5), v = Math.floor((i - j + 160) / 5); r(cx + i, y - h + j, 1, 1, (i + j + 60) % 5 === 0 || (i - j + 160) % 5 === 0 ? '#3b4250' : lit(VITRAL[(u * 3 + v) % 4], (u + v) % 3 * .12)); } } r(cx - 1, y - h + 3, 2, h - 3, '#3b4250'); };
  const pedras = (r, w, h, x0 = 0, y0 = 0) => { r(x0, y0, w, h, PEDRA); const n = seeded(w * 3 + h); for (let j = 0; j < h; j += 8) { r(x0, y0 + j, w, 1, '#ddd4c0'); for (let i = (j / 8 % 2) * 8; i < w; i += 16) { r(x0 + i, y0 + j, 1, Math.min(8, h - j), '#ddd4c0'); if (n() < .2) r(x0 + i + 2, y0 + j + 2, Math.min(9, w - i - 2), 4, '#ebe4d3'); } } };
  const catedral = (r, w, h) => { const c = w / 2; pedras(r, w, h); r(0, h - 9, w, 9, dim(PILAR, .1)); r(0, h - 9, w, 1, '#fffaf0');
    [0, 34, 70, w - 78, w - 42, w - 8].forEach(x => { r(x, 0, 8, h, PILAR); r(x + 6, 0, 2, h, dim(PILAR, .16)); r(x - 1, h - 14, 10, 14, dim(PILAR, .06)); r(x, 22, 8, 2, '#fffaf0'); });
    [21, 56, w - 57, w - 22].forEach(x => janela(r, x, h - 20, 9, 52)); ogiva(r, c, h, 32, 90, dim(PILAR, .2)); ogiva(r, c, h, 28, 84, PILAR); ogiva(r, c, h, 23, 77, dim(PILAR, .26)); r(c - 19, h - 56, 38, 56, '#5a3524'); r(c - 23, 25, 46, 13, INK); r(c - 22, 26, 44, 11, '#2f3f63'); nome(r, 'SOLI DEO', c, 29, 1, '#f0c45a'); r(0, 0, w, 4, '#fffaf0'); r(0, 4, w, 2, dim(PILAR, .25)); };

  /* ---------- ways out of the first street ---------- */
  Casa.juntar({ n: 0, zones: {}, walls: wall(2, [{ id: 'fr_catedral', ax: 'Y', c: 0, a: 37, b: 51, h: 98, tall: sim, face: catedral }]), items: put(2, [
    entra(2, { id: 'catedral', n: 41, rotulo: 'Catedral reformada' }, 43, leaf('#7a4630', '#f0c45a')), Telhados.frente('catedral', 37, 14, 98, catedral), flowers('fcat1', 38, 0, 4, 1, FLORES[2]), flowers('fcat2', 46, 0, 4, 1, FLORES[0]),
    placa('placa2a', 21, 2, [['DIVERSAO', '#a3282c'], ['LAGO', '#2f7f8f'], ['NEVE', '#5b7fa8']], ['“Avenida da Diversão: cinema, karaokê, balada, boliche, kart, estádio e museu. No fim dela, o lago. Atrás, a neve!”']), placa('placa2b', 21, 18, [['PARQUE', '#c4362f'], ['ZOO', '#4f8446'], ['PRAIA', '#d98a34']], ['“Sul: parque de diversões, zoológico, orla e praia. Siga a rua até o mar!”']), placa('placa2c', 90, 8, [['DELICIAS', '#8a4a2e'], ['LOJAS', '#5b3f7c']], ['“Rua das Delícias: padaria, sorveteria, japonês, pizzaria, pet shop, moda e escolinha.”'])]) });
  PAI[40] = 42; // the tree house is up a ladder, inside the wood
  /* ---------- the buildings behind the fronts: where each one stands (tiles seen from the square) and what is on its roof ---------- */
  const PREDIOS = [...AVENIDA.map((o, i) => ({ id: o.id, x: xa(i) - 26, y: -20, w: 12, h: o.h, cor: { museu: '#cfc0a2', karaoke: '#3b2560', balada: '#2b2440', cinema: '#8f2126', boliche: '#2f5f8f', kart: '#c3c7cc', estadio: '#b4b9c0' }[o.id], teto: { estadio: '#4f9e5e', kart: '#565b66', karaoke: '#5a4a7c', balada: '#4a4260', museu: '#e2d8c2' }[o.id] })),
    ...LOJAS.map((o, i) => ({ id: o.id, x: 92 + xl(i), y: 0, w: 10, h: o.h, cor: o.parede, teto: mix(o.parede, '#8d8373', .55) })), { id: 'jogos', x: 77, y: 0, w: 14, h: 92, cor: '#3b2560', teto: '#5a4a7c' }, { id: 'burger', x: 54, y: 0, w: 16, h: 100, cor: '#7a2f5c', teto: '#c98aa8' }, { id: 'biblioteca', x: 22, y: 0, w: 14, h: 86, cor: '#d9ccb2', teto: '#7f9a86' }, { id: 'catedral', x: 37, y: 0, w: 14, h: 98, cor: PEDRA }];
  // roofs and side walls are drawn in telhados.js
  const corpo = (id, x, y, w, d, o) => I(id, x, y, w, d, () => [P([0, 0, 0, w, d, o.h + (o.id === 'catedral' ? 54 : 22)], p => Telhados.corpo(p, o, w, d))], { noShadow: true, predio: true, alto: o.h, liso: !!o.x0 });
  // the ones on the square stand on the lawn of the avenue
  Casa.juntar({ n: 0, zones: {}, walls: [], items: put(7, PREDIOS.filter(o => !o.y && o.x < 62).map(o => corpo('pd7_' + o.id, o.x + 26, 15, Math.min(o.w, 62 - o.x), 5, { ...o, W: o.w, x0: 0, fundo: 5 }))) });
  return { PORTAS, PAI, PREDIOS, corpo, loja, entra, letreiro: nome, vidro, toldo };
})();
