/* O lado de fora das casas do condomínio Hanami: porta, janelas, acabamento, entrada, flores e chaminé.
     Uma fachada guardada (campo f do lote) é
       [lugar da porta 0 a 6, modelo da porta, janelas, modelo da janela, acabamento do térreo, acabamento de cima, entrada, flores, chaminé]
     janelas são 25 algarismos (0 ou 1), um por vão de meio metro: 8 da frente, 6 do lado, 5 da frente de cima e 6 do lado de cima.
     null é a fachada da 3.0. O tipo de telhado (r) e as cores (cor) continuam nos campos deles.
     Fachada.abre(guardada) -> aberta; Fachada.fecha(aberta) -> guardada; Fachada.custo(antes, depois, temCima) -> { total, linhas }
     Fachada.pinta.* desenham cada face; Fachada.editor(o) -> elemento com a prancheta. Os preços ficam em PRECOS. */
const Fachada = (() => {
  const { lit, dim, mix, INK } = Casa.kit, CAIXILHO = '#fffaf0', H = 58, H2 = 48;
  const FACES = { frente: [0, 8, H], lado: [8, 6, H], cima: [14, 5, H2], ladoCima: [19, 6, H2] }; // first place in the row of digits, how many, height in px
  const PORTAS = ['Clássica', 'De vidro', 'Ripada', 'Em arco'], JANELAS = ['Clássica', 'Em arco', 'Do chão ao teto', 'Redonda'], ACABA = ['Reboco', 'Tijolinho', 'Madeira', 'Base de pedra', 'Ripado de luxo'], ENTRADAS = ['Nenhuma', 'Marquise', 'Toldo', 'Varandinha', 'Garagem coberta'], TELHADOS = [['Duas águas', 1], ['Quatro águas', 2], ['Plano', 0], ['Laje preta', 3]];
  const PRECOS = { mudarPorta: 100, porta: 150, janela: 70, trocarJanela: 40, acabamento: [300, 900, 800, 600, 1800], entrada: [0, 250, 120, 900, 3000], laje: 2500, flores: 10, chamine: 500 };

  /* ---------- opening and saving ---------- */
  const ate = (v, m) => Number.isInteger(v) && v >= 0 && v <= m, limpa = f => { f.j[f.d] = f.j[f.d + 1] = f.j[22] = f.j[23] = 0; return f; }; // the front door and the door of the terrace keep their places
  const abre = g => !Array.isArray(g) || g.length !== 9 || !ate(g[0], 6) || typeof g[2] !== 'string' || !/^[01]{25}$/.test(g[2]) || ![1, 3].every(i => ate(g[i], 3)) || ![4, 5, 6].every(i => ate(g[i], 4)) || !ate(g[7], 1) || !ate(g[8], 1) ? { d: 3, m: 0, j: Array.from('0100001000100001010000000', Number), g: 0, a: [0, 0], e: 0, x: 1, h: 0 }
    : limpa({ d: g[0], m: g[1], j: Array.from(g[2], Number), g: g[3], a: [g[4], g[5]], e: g[6], x: g[7], h: g[8] });
  const fecha = f => [f.d, f.m, f.j.join(''), f.g, f.a[0], f.a[1], f.e, f.x, f.h], copia = f => ({ ...f, j: [...f.j], a: [...f.a] }), PADRAO = abre(null);

  /* ---------- the faces, in px: r(x, y, w, h, colour) ---------- */
  const LAJE = '#30353d', NOITE = '#262a31', LUZ = '#ffe9a8', RIPA = ['#8c4a30', '#7a3e28', '#5a2c1c'];
  function acaba(r, w, h, cor, k, painel) {
    r(0, 0, w, h, cor);
    if (k === 4) { r(0, 0, w, 3, '#fff0c0'); r(0, h - 3, w, 3, dim(cor, .35)); if (!painel) return; const a = Math.max(0, painel[0]), b = Math.min(w, painel[1]); for (let x = a; x < b; x++) r(x, 0, 1, h, RIPA[(x - a) % 3]); r(a - 1, 0, 1, h, '#4d2519'); r(b, 0, 1, h, '#4d2519'); for (let y = 24; y < h - 8; y += 26) r(a, y, b - a, 1, '#4d2519'); r(a, 0, b - a, 2, '#fff0c0'); return; }
    if (k === 1) for (let y = 3, l = 0; y < h; y += 5, l++) { r(0, y, w, 1, dim(cor, .22)); for (let x = l % 2 * 5; x < w; x += 10) { r(x, y, 1, 5, dim(cor, .22)); if ((x * 7 + l * 13) % 5 === 0) r(x + 1, y + 1, 9, 4, dim(cor, .09)); } }
    if (k === 2) for (let y = 3, l = 0; y < h; y += 6, l++) { r(0, y, w, 1, lit(cor, .3)); r(0, y + 5, w, 1, dim(cor, .3)); for (let x = 20 + l * 37 % 50; x < w; x += 54) r(x, y, 1, 6, dim(cor, .3)); }
    r(0, 0, w, 3, lit(cor, .4)); if (k !== 3) return void r(0, h - 7, w, 7, dim(cor, .25));
    r(0, h - 20, w, 20, '#7d7a74'); for (let l = 0; l < 3; l++) for (let x = -(l * 5 % 9), i = 0; x < w; i++) { const c = 9 + (i * 5 + l * 3) % 6; r(x + 1, h - 19 + l * 7, c - 1, 5, ['#a8a49a', '#97938a', '#b7b2a6'][(i * 2 + l) % 3]); r(x + 1, h - 19 + l * 7, c - 1, 1, '#c9c4b8'); x += c; } r(0, h - 21, w, 2, '#d9d2c4');
  }
  const VIDRO = '#ffe3a3', CLARO = '#fff3cf';
  function janela(r, x, w, h, g, cor) { // one opening, from x to x + w
    const y = Math.round(h * .3) + 1, a = 20;
    if (g === 2) { const t = 9, b = h - 9; r(x - 2, t - 2, w + 4, b - t + 4, INK); r(x, t, w, b - t, VIDRO); r(x, t, w, 6, CLARO); for (let i = 12; i < w - 4; i += 12) r(x + i, t, 1, b - t, INK); r(x, b - 12, w, 1, INK); r(x + 2, t + 2, 2, 14, '#ffffff'); r(x - 3, b + 2, w + 6, 2, CAIXILHO); return; }
    if (g === 1) { const n = Math.min(6, w >> 2); for (let i = 0; i < n; i++) { const q = Math.round(n - Math.sqrt(n * n - (n - i) * (n - i))); r(x + q - 2, y - 6 + i, w - q * 2 + 4, 1, INK); if (i > 1) r(x + q, y - 6 + i, w - q * 2, 1, CLARO); } r(x - 2, y - 6 + n, w + 4, a + 8 - n, INK); r(x, y - 6 + n, w, a + 6 - n, VIDRO); }
    else { r(x - 2, y - 2, w + 4, a + 4, INK); r(x, y, w, a, VIDRO); r(x, y, w, 4, CLARO); }
    for (let i = 12; i < w - 4; i += 12) r(x + i, g === 1 ? y - 4 : y, 1, g === 1 ? a + 4 : a, INK); r(x, y + (a >> 1), w, 1, INK); r(x + 2, y + 2, 2, a * .4, '#ffffff'); r(x - 3, y + a + 2, w + 6, 3, CAIXILHO);
  }
  const redonda = (r, x, h) => { const y = Math.round(h * .3) + 11, R = 8; for (let i = -R - 2; i <= R + 2; i++) { const q = Math.round(Math.sqrt((R + 2.4) ** 2 - i * i)); r(x - q, y + i, q * 2, 1, INK); } for (let i = -R; i <= R; i++) { const q = Math.round(Math.sqrt((R + .3) ** 2 - i * i)); r(x - q, y + i, q * 2, 1, i < -3 ? CLARO : VIDRO); } r(x, y - R, 1, R * 2 + 1, INK); r(x - R, y, R * 2, 1, INK); r(x - 5, y - 5, 2, 3, '#ffffff'); };
  const flores = (r, x, w, y) => { r(x - 2, y, w + 4, 4, '#8a5a3a'); for (let i = 0; i * 4 < w; i++) r(x + i * 4 - 1, y - 3 - i % 2, 3, 3, ['#d9478a', '#f2b13c', '#fffaf0'][i % 3]); for (let i = 0; i * 4 < w; i++) r(x + i * 4, y - 1, 3, 1, '#4f8446'); };
  function janelas(r, f, face, ocupa) { // neighbours join into one wide window
    const [de, n, h] = FACES[face], tem = i => i >= 0 && i < n && f.j[de + i], preso = i => i < 0 || i >= n || ocupa(i);
    for (let i = 0; i < n; i++) {
      if (!tem(i)) continue; if (f.g === 3) { redonda(r, i * 16 + 8, h); continue; } if (tem(i - 1)) continue; let b = i; while (tem(b + 1)) b++;
      const x = i * 16 + (preso(i - 1) ? 3 : -4), w = (b + 1) * 16 - (preso(b + 1) ? 3 : -4) - x; janela(r, x, w, h, f.g); if (f.x && face === 'frente' && f.g < 2) flores(r, x, w, Math.round(h * .3) + 24);
    }
  }
  const arco = i => [9, 6, 4, 3, 2, 1, 1][i] || 0;
  const vao = (r, f, cor) => { const x = f.d * 16 - 1; if (f.m === 3) { for (let i = 0; i < 50; i++) { const q = arco(i); r(x + q, H - 50 + i, 34 - q * 2, 1, cor); } for (let i = 3; i < 50; i++) { const q = arco(i - 3); r(x + 3 + q, H - 50 + i, 28 - q * 2, 1, '#2b2230'); } } else { r(x, H - 50, 34, 50, cor); r(x + 3, H - 47, 28, 47, '#2b2230'); } };
  const ripado = f => { const x = Math.max(0, Math.min(64, f.d * 16 - 16)); return [x, x + 64]; }; // four places wide, always holding the door
  const semPorta = f => { const j = [...f.j]; j[f.d] = j[f.d + 1] = 1; return { ...f, j, x: 0 }; };
  const pinta = {
    frente(r, f, cor) { acaba(r, 128, H, cor, f.a[0], ripado(f)); vao(r, f, CAIXILHO); janelas(r, f, 'frente', i => i === f.d || i === f.d + 1); const x = f.d * 16; r(x > 12 ? x - 8 : x + 37, H - 34, 4, 7, INK); r(x > 12 ? x - 7 : x + 38, H - 33, 2, 5, '#ffe08a'); },
    // the back of the ground floor: the windows of the front, and one more where the door would be
    fundos(r, f, cor) { acaba(r, 128, H, cor, f.a[0]); janelas(r, semPorta(f), 'frente', () => false); },
    lado(r, f, cor) { acaba(r, 96, H, cor, f.a[0]); janelas(r, f, 'lado', () => false); },
    cima(r, f, cor) { acaba(r, 80, H2, cor, f.a[1], ripado(f)); janelas(r, f, 'cima', () => false); },
    ladoCima(r, f, cor) { acaba(r, 96, H2, cor, f.a[1]); r(52, 8, 22, H2 - 8, INK); r(54, 10, 18, H2 - 10, VIDRO); r(62, 10, 2, H2, INK); janelas(r, f, 'ladoCima', i => i === 3 || i === 4); },
    // the same openings while the walls are still bricks
    buracos(r, f, face) { if (face === 'fundos') { f = semPorta(f); } const [de, n, h] = FACES[face] || FACES.frente; if (face === 'frente') vao(r, f, '#5a3524'); for (let i = 0; i < n; i++) if (f.j[de + i]) { r(i * 16 - 2, h * .3, 20, 21, '#5a3524'); r(i * 16, h * .3 + 2, 16, 17, '#2b2230'); } },
    // the leaf, 32 x 54, standing in front of the opening
    porta: (f, cor) => (r, w, h) => {
      const x = 2, y = h - 46, L = 28, A = 46; if (f.m === 1) { r(x, y, L, A, INK); [x + 1, x + 15].forEach(a => { r(a, y + 1, 12, A - 2, cor); r(a + 2, y + 3, 8, A - 8, '#bfe3ea'); r(a + 3, y + 4, 2, 14, '#ffffff'); }); r(x + 12, y + 20, 1, 8, '#ffe3a3'); r(x + 15, y + 20, 1, 8, '#ffe3a3'); return; }
      if (f.m === 2) { r(x, y, L, A, cor); for (let i = 2; i < L; i += 4) r(x + i, y, 1, A, dim(cor, .3)); for (let i = 3; i < L; i += 4) r(x + i, y, 1, A, lit(cor, .18)); r(x + L - 6, y + 8, 2, 30, '#e8e4da'); return; }
      if (f.m === 3) { for (let i = 0; i < A; i++) { const q = arco(i); r(x + q, y + i, L - q * 2, 1, cor); } for (let i = 3; i < 16; i++) { const q = arco(i - 3) + 4; r(x + q, y + i, L - q * 2, 1, '#ffe3a3'); } r(x + 13, y + 1, 2, A, dim(cor, .3)); r(x + 4, y + 20, 7, 21, dim(cor, .16)); r(x + 17, y + 20, 7, 21, dim(cor, .16)); r(x + 11, y + 24, 1, 5, '#ffe08a'); r(x + 16, y + 24, 1, 5, '#ffe08a'); return; }
      r(x, y, L, A, cor); r(x, y, L, 1, lit(cor, .3)); r(x + 13, y, 1, A, dim(cor, .4)); [x + 3, x + 16].forEach(a => { r(a, y + 4, 8, 15, dim(cor, .3)); r(a + 1, y + 5, 6, 13, '#ffe3a3'); r(a, y + 24, 8, 17, dim(cor, .18)); r(a + 1, y + 25, 6, 15, lit(cor, .1)); }); r(x + 11, y + 21, 1, 5, '#ffe08a'); r(x + 15, y + 21, 1, 5, '#ffe08a');
    }
  };
  // for a house that turns its back to the camera: a pen and a piece [box, draw] with y mirrored inside 0..T
  const virado = (p, T) => ({ vira: p, T, pt: (x, y, z) => p.pt(x, T - y, z), px: (...a) => p.px(...a), oval: (...a) => p.oval(...a), fill: (...a) => p.fill(...a), quad: (q, c) => p.quad(q.map(([x, y, z]) => [x, T - y, z]), c), flat: (x, y, w, d, z, c) => p.flat(x, T - y - d, w, d, z, c), box: (x, y, z, w, d, h, ...c) => p.box(x, T - y - d, z, w, d, h, ...c) });
  const viraPeca = T => ([[x, y, z, w, d, h], f]) => [[x, T - y - d, z, w, d, h], p => f(virado(p, T))];
  // a black slab with a line of light under its edge
  const laje = (p, x, y, z, w, d, h) => { if (p.vira) return laje(p.vira, x, p.T - y - d, z, w, d, h); p.box(x, y, z, w, d, h, LAJE, NOITE); p.quad([[x, y + d + .01, z], [x + w, y + d + .01, z], [x + w, y + d + .01, z + 2], [x, y + d + .01, z + 2]], LUZ); p.quad([[x + w + .01, y, z], [x + w + .01, y + d, z], [x + w + .01, y + d, z + 2], [x + w + .01, y, z + 2]], LUZ); };
  // the roof of the luxury house over x0..x1; jardim = planted, under a pergola
  function telhado(p, x0, x1, z, D, jardim) {
    const w = x1 - x0; if (!jardim) { laje(p, x0 - .35, -.3, z, w + .7, D + .65, 12); p.flat(x0 - .1, 0, w + .2, D + .1, z + 12, '#2f343c'); for (let i = 0, n = Math.floor(w / 1.7); i < n; i++) p.box(x0 + .7 + i * 1.6, 1.4, z + 12, .9, 2.8, 1, '#3f4b58', '#4d6272'); return; }
    laje(p, x0, -.3, z, w + .3, D + .65, 12); p.flat(x0 + .25, 0, w - .2, D, z + 12, '#4f8446'); for (let i = 0; i < 46; i++) { const [a, b] = p.pt(x0 + .35 + (i * .617) % (w - .5), .15 + (i * 1.33) % (D - .4), z + 12); p.px(a, b - i % 3, 3, 3, ['#6da159', '#83b468', '#3f7a4f'][i % 3]); } vigas(p, x0 + .1, w, D, z + 12);
  }
  const vigas = (p, x, w, D, z) => { p.box(x, .1, z, w, .3, 20, LAJE, NOITE); p.box(x, D - .35, z, .2, .3, 20, LAJE, NOITE); p.box(x + w - .2, D - .35, z, .2, .3, 20, LAJE, NOITE); for (let a = x; a <= x + w - .2; a += (w - .2) / 3 - .001) p.box(a, .1, z + 20, .2, D - .15, 4, '#c9b48f', '#e6d6b4'); };
  // the covered garage at the corner of the lot: ground, pillar and slab, in tiles from its own corner (3 x 5, the car in the middle)
  const garagem = () => [
    [[0, 1, -1, 3, 4, 1], p => { p.flat(0, 1, 3, 4, 0, '#b7a595'); for (let i = 1; i < 8; i++) p.flat(0, 1 + i / 2, 3, .04, 0, '#958275'); for (let i = 1; i < 6; i++) p.flat(i / 2, 1, .04, 4, 0, '#a59283'); }],
    [[2.45, 4.35, 0, .45, .5, 58], p => p.box(2.45, 4.35, 0, .45, .5, 58, '#e3c98c', '#d9ccb4')],
    [[-.2, 0, 58, 3.3, 5.1, 40], p => { laje(p, -.2, 0, 58, 3.3, 5.1, 12); p.flat(.1, .3, 2.7, 4.5, 70, '#4f8446'); for (let i = 0; i < 60; i++) { const [a, b] = p.pt(.2 + (i * .617) % 2.4, .4 + (i * 1.33) % 4.2, 70); p.px(a, b - i % 3, 3, 3, ['#6da159', '#83b468', '#3f7a4f'][i % 3]); } p.box(.1, .2, 70, .25, 4.6, 16, LAJE, NOITE); p.box(2.6, .2, 70, .25, .3, 16, LAJE, NOITE); p.box(2.6, 4.5, 70, .25, .3, 16, LAJE, NOITE); for (let y = .5; y < 4.7; y += 1.3) p.box(.1, y, 86, 2.75, .22, 4, '#c9b48f', '#e6d6b4'); }]
  ];
  // what stands out of the wall over the door: pieces [box, draw] in tiles of the house, whose front is at y = D
  function entrada(f, D, cor) {
    const x = Math.max(0, f.d - .3), x1 = Math.min(8, f.d + 2.3), w = x1 - x;
    if (f.e === 1) return [[[x, D, 50, w, .9, 5], p => { p.box(x, D, 50, w, .9, 4, '#5b6474', '#8d95a3'); p.box(x, D + .86, 50, w, .05, 4, CAIXILHO); }]];
    if (f.e === 2) return [[[x, D, 42, w, .9, 14], p => { const n = Math.round(w * 4); for (let i = 0; i < n; i++) { const a = x + w * i / n, b = x + w * (i + 1) / n, c = i % 2 ? CAIXILHO : cor; p.quad([[a, D, 55], [b, D, 55], [b, D + .85, 47], [a, D + .85, 47]], c); p.quad([[a, D + .85, 47], [b, D + .85, 47], [b, D + .85, 43], [a, D + .85, 43]], dim(c, .12)); } }]];
    if (f.e === 3) return [[[x, D, 48, w, 1, 12], p => { p.box(x, D, 49, w, .98, 3, CAIXILHO, '#e4dccb'); p.quad([[x, D, 58], [x1, D, 58], [x1, D + 1, 52], [x, D + 1, 52]], cor); p.quad([[x, D + .5, 55.4], [x1, D + .5, 55.4], [x1, D + .56, 55], [x, D + .56, 55]], dim(cor, .25)); p.fill([p.pt(x1, D, 58), p.pt(x1, D + 1, 52), p.pt(x1, D, 52)], CAIXILHO); }], ...[x + .04, x1 - .16].map(a => [[a, D + .84, 0, .12, .12, 49], p => { p.box(a - .04, D + .8, 0, .2, .2, 3, '#d9d2c4', CAIXILHO); p.box(a, D + .84, 3, .12, .12, 46, CAIXILHO); }])];
    if (f.e === 4) return [[[x, D, 52, w, .9, 8], p => laje(p, x, D, 52, w, .9, 7)]]; return [];
  }

  /* ---------- what a change costs: only what is new, taking away is free ---------- */
  function custo(a, b, temCima, ra = 1, rb = 1) {
    const linhas = [], soma = (q, t, p) => { if (q) linhas.push([t, p]); }, nova = b.j.filter((v, i) => v && !a.j[i] && (temCima || i < 14)).length, fica = b.j.filter((v, i) => v && a.j[i] && (temCima || i < 14)).length;
    soma(a.m !== b.m, 'porta nova', PRECOS.porta); soma(a.d !== b.d, 'porta em outro lugar', PRECOS.mudarPorta); soma(nova, nova === 1 ? '1 janela' : nova + ' janelas', nova * PRECOS.janela); soma(a.g !== b.g && fica, fica === 1 ? 'trocar 1 janela' : 'trocar ' + fica + ' janelas', fica * PRECOS.trocarJanela);
    soma(a.a[0] !== b.a[0], 'acabamento' + (temCima ? ' do térreo' : ''), PRECOS.acabamento[b.a[0]]); soma(temCima && a.a[1] !== b.a[1], 'acabamento de cima', PRECOS.acabamento[b.a[1]]); soma(b.e && a.e !== b.e, ENTRADAS[b.e].toLowerCase(), PRECOS.entrada[b.e]); soma(b.x && !a.x, 'flores', PRECOS.flores); soma(b.h && !a.h, 'chaminé', PRECOS.chamine); soma(rb === 3 && ra !== 3, 'laje preta', PRECOS.laje);
    return { total: linhas.reduce((s, l) => s + l[1], 0), linhas };
  }

  /* ---------- ready-made looks: [name, saved facade, roof, colours of wall, roof and door] ---------- */
  const MODELOS = [
    ['Clássica', fecha(PADRAO), 1, ['#f3e8d2', '#a8462f', '#7a4630']], ['Moderna de luxo', [2, 2, '10000111' + '011100' + '10001' + '110000', 2, 4, 4, 4, 0, 0], 3, ['#f3e8d2', '#5b6474', '#7a4630']], ['Moderna', [5, 2, '11110000' + '011110' + '11110' + '110000', 2, 0, 2, 1, 0, 0], 0, ['#fffaf0', '#5b6474', '#23262e']], ['Chalé', [3, 3, '01000010' + '010010' + '01010' + '010001', 1, 3, 2, 3, 1, 1], 1, ['#a9744f', '#7a4c33', '#2f6b4f']],
    ['Tijolinho', [1, 0, '00001010' + '010010' + '01010' + '010001', 0, 1, 1, 2, 1, 1], 2, ['#b5654a', '#5b6474', '#2f7f8f']], ['Praia', [3, 1, '11000011' + '011110' + '11011' + '111000', 0, 2, 2, 3, 1, 0], 2, ['#bfe0dc', '#3d5a8a', '#e8a93a']]
  ];

  /* ---------- the board ---------- */
  // o: { atual: { f, r, cor }, rascunho, temCima, CORES, retrato(v) -> canvas, din, moedas(), guarda(d), aplica(d, custo) -> Promise }
  function editor(o) {
    const el = (t, txt, css) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (css) e.style.cssText = css; return e; }, bt = (t, f, css = '') => { const b = el('button', t, 'min-height:44px;padding:6px 12px;' + css); b.type = 'button'; b.onclick = f; return b; }, FORTE = 'background:#1d2130;color:#fff;font-weight:700';
    const dupla = d => ({ f: copia(d.f), r: d.r, cor: { ...d.cor } }), chave = d => JSON.stringify([fecha(d.f), d.r, d.cor.p, d.cor.t, d.cor.d]); let d = dupla(o.rascunho || o.atual), volta = [], usa = 'janela', ocupado = false, cursor = null; const lembra = () => { volta.push(dupla(d)); if (volta.length > 60) volta.shift(); };
    const raiz = el('div'), fixo = el('div'), meio = el('div', '', 'display:grid;gap:8px'), dir = el('div'), foto = el('div'), barra = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px'), aviso = el('p', '', 'margin:0;min-height:1.4em;line-height:1.3'), conta = el('div', '', 'display:grid;gap:8px'), opcoes = el('div', '', 'display:grid;gap:12px'), modelos = el('div', '', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px'); aviso.setAttribute('aria-live', 'polite');
    const LW = 240, LH = o.temCima ? 116 : 66, chao = LH - H - 4, POS = { frente: [4, chao], lado: [140, chao], ...(o.temCima ? { cima: [4, 4], ladoCima: [140, 4] } : {}) }, tela = el('canvas', '', 'width:100%;display:block;image-rendering:pixelated;cursor:pointer;touch-action:manipulation;border:2px solid #1d2130'), g = tela.getContext('2d'); tela.width = LW * 2; tela.height = LH * 2; tela.tabIndex = 0; tela.setAttribute('role', 'application');
    foto.className = 'foto'; fixo.append(foto); meio.append(barra, tela, aviso, conta); dir.append(el('h3', 'Começar de um modelo', 'margin:0;font-size:18px'), modelos, opcoes); Planta.duasPartes(raiz, fixo, dir, meio);
    const livre = (face, i) => !(face === 'frente' && (i === d.f.d || i === d.f.d + 1) || face === 'ladoCima' && (i === 3 || i === 4));
    function prancha() {
      g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#cfe3ea'; g.fillRect(0, 0, LW, LH); g.fillStyle = '#6da159'; g.fillRect(0, LH - 4, LW, 4);
      for (const k in POS) { const [x, y] = POS[k], [de, n, h] = FACES[k], r = (a, b, w, q, c) => { g.fillStyle = c; g.fillRect(a, b, w, q); }; g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, n * 16, h); g.clip(); pinta[k](r, d.f, d.cor.p); if (k === 'frente') { g.translate(d.f.d * 16, H - 54); pinta.porta(d.f, d.cor.d)(r, 32, 54); g.translate(-d.f.d * 16, 54 - H); }
        if (usa === 'janela') for (let i = 0; i < n; i++) if (!d.f.j[de + i] && livre(k, i)) { const Y = Math.round(h * .3) + 11; g.fillStyle = 'rgba(29,33,48,.12)'; g.fillRect(i * 16 + 2, Y - 8, 12, 16); g.fillStyle = 'rgba(29,33,48,.55)'; g.fillRect(i * 16 + 6, Y - .5, 5, 1); g.fillRect(i * 16 + 8, Y - 2.5, 1, 5); } if (cursor && cursor[0] === k) { g.strokeStyle = '#c4362f'; g.lineWidth = 2; g.strokeRect(cursor[1] * 16 + 1, 1, 14, h - 2); } g.restore(); }
    }
    function toca(face, i) {
      if (usa === 'porta') { if (face !== 'frente') return 'A porta fica na frente, no térreo.'; const p = Math.max(0, Math.min(6, i > d.f.d + 1 ? i - 1 : i)); if (p === d.f.d) return 'A porta já está aí. Toque em outro ponto da frente.'; lembra(); d.f.d = p; limpa(d.f); return ''; }
      if (!livre(face, i)) return face === 'frente' ? 'Aí é a porta. Para mudar de lugar, use Porta.' : 'Aí é a porta do terraço.'; lembra(); const k = FACES[face][0] + i; d.f.j[k] = d.f.j[k] ? 0 : 1; return '';
    }
    tela.onclick = e => { if (ocupado) return; const q = tela.getBoundingClientRect(), x = (e.clientX - q.left - tela.clientLeft) / tela.clientWidth * LW, y = (e.clientY - q.top - tela.clientTop) / tela.clientHeight * LH; cursor = null; for (const k in POS) { const [a, b] = POS[k], [, n, h] = FACES[k]; if (x >= a && x < a + n * 16 && y >= b && y < b + h) return tudo(toca(k, Math.floor((x - a) / 16))); } };
    tela.onkeydown = e => { const L = Object.keys(POS), s = { ArrowLeft: -1, ArrowRight: 1 }[e.key], v = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (!s && !v && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); if (ocupado) return; if (!cursor) cursor = ['frente', 0]; else if (v) { const k = L[(L.indexOf(cursor[0]) + v + L.length) % L.length]; cursor = [k, Math.min(cursor[1], FACES[k][1] - 1)]; } else if (s) cursor[1] = Math.max(0, Math.min(FACES[cursor[0]][1] - 1, cursor[1] + s)); else return tudo(toca(...cursor)); const nome = { frente: 'Frente', lado: 'Lado', cima: 'Frente de cima', ladoCima: 'Lado de cima' }; aviso.textContent = `${nome[cursor[0]]}, vão ${cursor[1] + 1}${d.f.j[FACES[cursor[0]][0] + cursor[1]] ? ', com janela' : ''}.`; prancha(); };
    const escolha = (t, l, at, f, preco) => { const s = el('div', '', 'display:grid;gap:6px'), q = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px'); s.append(el('strong', t)); l.forEach(([n, v]) => { const b = bt(n, () => { if (v === at) return; lembra(); f(v); tudo(); }, v === at ? FORTE : ''); b.setAttribute('aria-pressed', v === at); if (preco?.(v) && v !== at) b.append(el('small', ' ' + preco(v))); q.append(b); }); s.append(q); return s; }, num = l => l.map((n, i) => [n, i]);
    const cores = (t, k) => { const s = el('div', '', 'display:grid;gap:6px'), q = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px'); s.append(el('strong', t)); o.CORES[k].forEach(c => { const b = bt('', () => { if (d.cor[k] === c) return; lembra(); d.cor[k] = c; tudo(); }, `width:40px;padding:0;background:${c};` + (d.cor[k] === c ? 'box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px #1d2130' : '')); b.setAttribute('aria-label', t + ' ' + c); b.setAttribute('aria-pressed', d.cor[k] === c); q.append(b); }); s.append(q); return s; };
    function tudo(recado) {
      const c = custo(o.atual.f, d.f, o.temCima, o.atual.r, d.r), mudou = chave(d) !== chave(o.atual), falta = c.total - o.moedas(); o.guarda(mudou ? dupla(d) : null); foto.replaceChildren(o.retrato(d)); prancha();
      barra.replaceChildren(...[['janela', 'Janelas'], ['porta', 'Porta']].map(([k, t]) => { const b = bt(t, () => { usa = k; tudo(); }, usa === k ? FORTE : ''); b.setAttribute('aria-pressed', usa === k); return b; })); const z = bt('Desfazer', () => { d = volta.pop(); tudo(); }); z.disabled = !volta.length; barra.append(z);
      aviso.textContent = recado || (usa === 'janela' ? 'Toque na parede para pôr ou tirar uma janela. Vizinhas viram um janelão.' : 'Toque na frente da casa para mudar a porta de lugar.'); aviso.style.fontWeight = recado ? 700 : 400; tela.setAttribute('aria-label', 'Fachada: frente à esquerda, lado à direita. Setas escolhem o vão, Enter usa a ferramenta.');
      conta.replaceChildren(el('p', mudou ? 'Esta mudança: ' + (c.total ? o.din(c.total) : 'de graça') : 'A fachada de hoje', 'margin:0;font-size:20px;font-weight:700')); const l = el('div', '', 'display:flex;flex-wrap:wrap;gap:8px'), ok = bt(c.total ? 'Construir por ' + o.din(c.total) : 'Guardar a fachada', async () => { if (ocupado) return; ocupado = true; ok.disabled = true; const foi = await o.aplica(dupla(d), c).catch(() => false); ocupado = false; if (!foi && raiz.isConnected) tudo(); }, FORTE); ok.disabled = !mudou || falta > 0; if (ok.disabled) ok.style.opacity = .5; l.append(ok); if (mudou) l.append(bt('Voltar à de hoje', () => { lembra(); d = dupla(o.atual); tudo(); })); conta.append(l); if (c.linhas.length) conta.append(el('p', c.linhas.map(l => `${l[0]} (${l[1]})`).join(', ').replace(/^./, m => m.toUpperCase()) + '.', 'margin:0')); conta.append(el('p', 'Você tem ' + o.din(o.moedas()) + '.' + (falta > 0 ? ' Faltam ' + o.din(falta) + '. O desenho fica guardado.' : ''), 'margin:0'));
      const A = PRECOS.acabamento, f = d.f; opcoes.replaceChildren(escolha('Porta', num(PORTAS), f.m, v => { f.m = v; }, () => PRECOS.porta), escolha('Janelas', num(JANELAS), f.g, v => { f.g = v; }), escolha(o.temCima ? 'Acabamento do térreo' : 'Acabamento', num(ACABA), f.a[0], v => { f.a[0] = v; }, v => A[v]), ...(o.temCima ? [escolha('Acabamento de cima', num(ACABA), f.a[1], v => { f.a[1] = v; }, v => A[v])] : []), escolha('Entrada', num(ENTRADAS), f.e, v => { f.e = v; }, v => PRECOS.entrada[v]),
        escolha('Flores nas janelas da frente', [['Com', 1], ['Sem', 0]], f.x, v => { f.x = v; }, v => v && PRECOS.flores), escolha('Chaminé', [['Com', 1], ['Sem', 0]], f.h, v => { f.h = v; }, v => v && PRECOS.chamine), escolha('Telhado', TELHADOS, d.r, v => { d.r = v; }, v => v === 3 && PRECOS.laje), cores('Cor das paredes', 'p'), cores('Cor do telhado', 't'), cores('Cor da porta', 'd'));
    }
    MODELOS.forEach(([nome, g0, r, [p, t, dd]]) => { const m = () => { const f = abre(g0); if (!o.temCima) { f.a[1] = o.atual.f.a[1]; for (let i = 14; i < 25; i++) f.j[i] = o.atual.f.j[i]; } return { f, r, cor: { ...o.atual.cor, p, t, d: dd } }; }, q = custo(o.atual.f, m().f, o.temCima, o.atual.r, r).total, b = bt('', () => { lembra(); d = m(); tudo(nome + ' na prancheta. Mude o que quiser antes de construir.'); }, 'padding:4px;display:grid;gap:2px;text-align:left;align-content:start'), i = o.retrato(m()); i.style.border = 0; b.append(i, el('strong', nome), el('small', q ? o.din(q) : 'De graça')); modelos.append(b); });
    tudo(o.rascunho ? 'Seu desenho estava guardado. Continue de onde parou.' : ''); return raiz;
  }
  return { telhado, garagem, viraPeca, PRECOS, MODELOS, PADRAO, FACES, abre, fecha, custo, pinta, entrada, editor };
})();
