/* Lago: pescaria com coleção de vinte e dois achados: dezesseis comuns e seis criaturas que só aparecem depois de `pede` achados. Precisa de arcade.js.
   Lago(Arcade) devolve { criar, PEIXES, sorteia }. No fim do arquivo está o cenário (ilha 30).
   Sem turnos: cada pessoa pesca a sua, e quem está com a pescaria aberta vê as linhas, os sustos e os peixes dos outros. */
const Lago = A => {
  const { INK, PAPEL, OURO, num, int, mistura, tela } = A;
  /* id, nome, cm menor e maior, lugar preferido (0 raso, 1 fundo), quanto aparece, briga (0 a 1), moedas, noite (vezes que aparece mais à noite),
     desenho: c comprimento, h altura, cor, barriga, detalhe, rabo, nadadeira */
  const PEIXES = [
    { id: 'lambari', nome: 'Lambari', cm: [6, 14], onde: .1, peso: 10, briga: .12, vale: 1, d: { c: 26, h: 8, cor: '#a9bfd4', bar: '#f1f4f7', det: 'faixa', dc: '#6f8cab', nad: '#e2844a' } },
    { id: 'acara', nome: 'Acará', cm: [10, 22], onde: .2, peso: 9, briga: .2, vale: 1, d: { c: 28, h: 15, cor: '#7f9a5c', bar: '#dcd08c', det: 'listras', dc: '#4c6640', nad: '#c98a3c' } },
    { id: 'tilapia', nome: 'Tilápia', cm: [18, 45], onde: .3, peso: 9, briga: .3, vale: 2, d: { c: 34, h: 15, cor: '#8d96a5', bar: '#e6dccb', det: 'listras', dc: '#6c7587', nad: '#a8788a' } },
    { id: 'piranha', nome: 'Piranha', cm: [15, 32], onde: .5, peso: 6, briga: .5, vale: 3, d: { c: 30, h: 18, cor: '#66728f', bar: '#e0554a', det: 'pintas', dc: '#4d5872', nad: '#b0472a', dente: 1 } },
    { id: 'traira', nome: 'Traíra', cm: [25, 60], onde: .25, peso: 6, briga: .5, vale: 3, d: { c: 40, h: 11, cor: '#6d5a3a', bar: '#cbb385', det: 'manchas', dc: '#4b3d28', nad: '#5c4b30', dente: 1 } },
    { id: 'carpa', nome: 'Carpa', cm: [30, 80], onde: .45, peso: 6, briga: .45, vale: 3, d: { c: 40, h: 15, cor: '#f3ece0', bar: '#ffffff', det: 'nuvens', dc: '#e2673a', nad: '#f5c9ad', bigode: 1 } },
    { id: 'pacu', nome: 'Pacu', cm: [25, 60], onde: .6, peso: 5, briga: .55, vale: 4, d: { c: 36, h: 20, cor: '#5a5f74', bar: '#e9b85a', det: '', dc: '#5a5f74', nad: '#e2844a' } },
    { id: 'bagre', nome: 'Bagre', cm: [30, 85], onde: .7, peso: 5, briga: .5, vale: 3, noite: 3, d: { c: 42, h: 11, cor: '#5b5148', bar: '#c9b99c', det: '', dc: '#5b5148', nad: '#473f38', bigode: 3 } },
    { id: 'tucunare', nome: 'Tucunaré', cm: [30, 75], onde: .65, peso: 4, briga: .7, vale: 5, d: { c: 42, h: 15, cor: '#c9a93a', bar: '#f6e6a8', det: 'barras', dc: '#4b5a2e', nad: '#c0463a', olho: 1 } },
    { id: 'pintado', nome: 'Pintado', cm: [50, 130], onde: .85, peso: 3, briga: .72, vale: 6, noite: 2.5, d: { c: 48, h: 11, cor: '#a5a9b4', bar: '#f4f1ea', det: 'pintas', dc: '#2f3448', nad: '#7d8496', bigode: 3 } },
    { id: 'tambaqui', nome: 'Tambaqui', cm: [40, 100], onde: .8, peso: 3, briga: .75, vale: 6, d: { c: 42, h: 22, cor: '#7a8450', bar: '#2f3324', det: 'escamas', dc: '#656e42', nad: '#2f3324' } },
    { id: 'dourado', nome: 'Dourado', cm: [40, 110], onde: .75, peso: 2.4, briga: .85, vale: 8, d: { c: 46, h: 15, cor: '#f0b93a', bar: '#ffe9a8', det: 'fios', dc: '#c98a22', nad: '#e2673a' } },
    { id: 'pirarucu', nome: 'Pirarucu', cm: [120, 260], onde: 1, peso: 1.2, briga: 1, vale: 10, d: { c: 50, h: 14, cor: '#5f6d5c', bar: '#b9c0a8', det: 'rabo', dc: '#cf4632', nad: '#8e2f2a' } },
    { id: 'pixel', nome: 'Peixe-pixel', cm: [8, 8], onde: .9, peso: .7, briga: .9, vale: 10, noite: 2, d: { c: 26, h: 14, cor: '#7ed0c0', bar: '#ff8ac2', det: 'pixel', dc: '#f2cf56', nad: '#7c58ab' } },
    { id: 'bota', nome: 'Bota velha', cm: [28, 28], onde: .35, peso: 3.2, briga: .1, vale: 0, objeto: 1 },
    { id: 'garrafa', nome: 'Garrafa', cm: [24, 24], onde: .55, peso: 1.8, briga: .08, vale: 2, objeto: 1 },
    // criaturas: pede = quantos achados diferentes acordam cada uma; braco = cor dos tentáculos que saem da água na briga; tinta = espirra tinta
    { id: 'lula', nome: 'Lula gigante', cm: [400, 900], onde: .8, peso: 4, briga: .6, vale: 8, pede: 4, fem: 1, braco: '#e2684f', tinta: 1 },
    { id: 'polvo', nome: 'Polvo de cartola', curto: 'Polvo', cm: [150, 400], onde: .6, peso: 3.5, briga: .55, vale: 7, pede: 6, braco: '#9a62b8', tinta: 1 },
    { id: 'bau', nome: 'Caranguejo-baú', curto: 'Caranguejo', cm: [90, 200], onde: .4, peso: 3.5, briga: .5, vale: 10, pede: 8 },
    { id: 'lanterna', nome: 'Lula-lanterna', curto: 'Lanterna', cm: [300, 700], onde: .9, peso: 3.5, briga: .65, vale: 9, noite: 2.5, pede: 10, fem: 1, braco: '#3d7fb8', tinta: 1 },
    { id: 'serpente', nome: 'Serpente do lago', curto: 'Serpente', cm: [900, 1500], onde: 1, peso: 3.5, briga: .75, vale: 10, pede: 12, fem: 1 },
    { id: 'rainha', nome: 'Lula-rainha', cm: [1200, 1900], onde: 1, peso: 3, briga: .85, vale: 12, pede: 14, fem: 1, braco: '#d9489a', tinta: 1 }
  ];
  const FEM = ['tilapia', 'piranha', 'traira', 'carpa', 'bota', 'garrafa'], um = f => f.fem || FEM.includes(f.id) ? 'uma' : 'um';
  const RECADOS = ['Vale um abraço em quem estiver mais perto.', 'Quem achar isto deve um sorvete ao lago.', 'Socorro, estou presa na pracinha. Tem pipoca, está tudo bem.', 'O maior peixe mora onde a linha quase não chega.', 'Aprendi a nadar escrevendo este bilhete.'];
  // acha(f): quantos f a pessoa já pegou; n: tamanho da coleção. Criatura que falta aparece três vezes mais
  function sorteia(d, noite, r = Math.random, n = 0, acha = () => 1) {
    const p = PEIXES.map(f => (f.pede > n ? 0 : f.pede && !acha(f) ? 3 : 1) * f.peso * Math.exp(-(((f.onde - d) / .24) ** 2)) * (noite && f.noite || 1)); let k = r() * p.reduce((a, b) => a + b, 0), i = 0; while (i < p.length - 1 && (k > p[i] || !p[i])) k -= p[i++]; while (!p[i]) i--;
    const f = PEIXES[i], u = (r() + r()) / 2; return { i, cm: Math.round(f.cm[0] + (f.cm[1] - f.cm[0]) * u) };
  }

  /* dificuldade de 0 a 1, só pelo tamanho do bicho que está na linha: 6 cm dá 0 e 19 m dá 1, em escala de proporção
     (dobrar de tamanho pesa sempre igual). Bota e garrafa não brigam. `briga` na tabela só decide o jeito dos arranques. */
  const dificil = ({ i, cm }) => PEIXES[i].objeto ? 0 : num(Math.log(cm / 6) / Math.log(1900 / 6), 0, 1);
  const PORTES = [[0, 'pequeno', '#4f9e5e'], [.3, 'médio', '#3d68b2'], [.42, 'grande', '#d98a2b'], [.6, 'enorme', '#cf4632'], [.75, 'gigante', '#7c3f9a']], porte = d => PORTES.reduce((a, b) => d >= b[0] ? b : a);

  /* ---------- desenho dos peixes, 56x32, olhando para a esquerda ---------- */
  function criatura(f, r, ponto) {
    const bola = (cx, cy, rx, ry, cor) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + .4)) ** 2))); r(cx - w, cy + y, w * 2 + 1, 1, cor); } }, olho = (x, y, q = 2) => { bola(x, y, q, q, '#ffffff'); r(x - 1, y, 2, q, INK); };
    const braco = (x0, y0, x1, y1, onda, cor, claro) => { const n = 26; for (let i = 0; i <= n; i++) { const u = i / n, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * 7 + onda) * 2.2 * u), w = u < .55 ? 3 : 2; r(x, y, 2, w, cor); if (i % 4 === 2) ponto(x, y + w - 1, claro); } };
    if (f.id === 'polvo') {
      [[22, 21, 4, 18], [23, 23, 7, 27], [27, 24, 18, 29], [33, 24, 36, 29], [37, 23, 47, 28], [38, 21, 52, 20]].forEach(([a, b, c, d], i) => braco(a, b, c, d, i, i % 2 ? '#8650a6' : '#9a62b8', '#e5b8e8')); bola(30, 16, 11, 8, '#9a62b8'); bola(28, 13, 7, 4, '#b27fd0'); olho(25, 17); olho(33, 17); r(27, 21, 5, 1, INK); r(24, 7, 14, 2, '#2b2a3c'); r(27, 1, 9, 6, '#2b2a3c'); r(27, 5, 9, 2, '#d8433a'); return;
    }
    if (f.id === 'bau') {
      [[17, 25, 11, 29], [20, 26, 16, 30], [38, 26, 42, 30], [41, 25, 47, 29]].forEach(([a, b, c, d]) => { for (let i = 0; i < 8; i++) r(Math.round(a + (c - a) * i / 7), Math.round(b + (d - b) * i / 7), 2, 2, '#c4452f'); }); r(8, 17, 9, 3, '#c4452f'); r(40, 17, 9, 3, '#c4452f'); bola(7, 12, 5, 5, '#e2583c'); bola(49, 12, 5, 5, '#e2583c'); r(5, 6, 3, 6, '#cfe6ea'); r(49, 6, 3, 6, '#cfe6ea'); r(5, 6, 3, 6, 'rgba(0,0,0,.01)');
      bola(28, 23, 15, 5, '#e2583c'); bola(28, 25, 10, 2, '#f7b28c'); r(16, 8, 25, 11, '#8a5a34'); r(16, 3, 25, 6, '#a8673f'); r(18, 2, 21, 1, '#a8673f'); [18, 37].forEach(x => r(x, 2, 2, 17, '#f2b13c')); r(16, 9, 25, 1, '#4d2f1c'); r(26, 8, 5, 5, '#f2b13c'); r(28, 10, 1, 2, INK); r(20, 7, 16, 1, '#ffe08a'); olho(23, 21); olho(33, 21); return;
    }
    if (f.id === 'serpente') {
      for (let i = 0; i <= 90; i++) { const u = i / 90, x = 12 + u * 40, y = 21 + Math.sin(u * 11 + 2.6) * 6 * (1 - u * .35), w = Math.round(4.4 - u * 3); bola(Math.round(x), Math.round(y), w, w, '#3f9a7a'); if (i % 9 < 2 && u < .9) r(Math.round(x), Math.round(y) - w - 2, 2, 3, '#f2b13c'); } for (let i = 0; i <= 90; i += 2) { const u = i / 90; ponto(Math.round(12 + u * 40), Math.round(23 + Math.sin(u * 11 + 2.6) * 6 * (1 - u * .35)), '#d9f0a8'); }
      r(11, 11, 5, 10, '#3f9a7a'); bola(11, 9, 6, 4, '#3f9a7a'); bola(6, 11, 4, 2, '#58b890'); r(3, 12, 7, 1, '#1f5a48'); ponto(3, 10, INK); r(12, 2, 2, 4, '#f2b13c'); r(16, 3, 2, 4, '#f2b13c'); olho(10, 8, 1); r(17, 9, 4, 3, '#f2b13c'); return;
    }
    const [cor, claro, nad, luz] = { lula: ['#e2684f', '#f7a98a', '#c04a3a', ''], lanterna: ['#3d7fb8', '#8fd0e8', '#2c5c94', '#d9ff8a'], rainha: ['#d9489a', '#f7a0cc', '#a82f7a', '#ffe08a'] }[f.id];
    [[7, 0], [11, 2], [15, 1], [19, 3], [23, 4], [27, 2]].forEach(([y, o], i) => braco(20, 13 + i, i % 5 ? 5 : 1, y, o, i % 2 ? nad : cor, claro));
    for (let x = 0; x < 12; x++) r(43 + x, 16 - Math.round((x < 5 ? x * 2 : (12 - x) * 1.45)), 1, Math.round((x < 5 ? x * 2 : (12 - x) * 1.45)) * 2 + 1, nad);
    for (let x = 0; x < 28; x++) { const h = Math.round(8 * Math.sqrt(1 - (x / 28) ** 2.4)); r(24 + x, 16 - h, 1, h * 2 + 1, cor); r(24 + x, 16 - h, 1, Math.max(1, Math.round(h * .5)), claro); } bola(22, 16, 5, 6, cor); olho(21, 15, 3);
    for (let i = 0; i < 9; i++) r(28 + i * 5 % 19, 15 + i * 7 % 7, 2, 1, luz || nad); if (f.id === 'lanterna') [[4, 7], [3, 27], [8, 14]].forEach(([x, y]) => bola(x, y, 2, 2, luz)); if (f.id === 'rainha') { r(29, 5, 12, 3, '#f2b13c'); [29, 34, 39].forEach(x => { r(x, 1, 2, 5, '#f2b13c'); ponto(x, 1, '#ffffff'); }); [31, 37].forEach(x => r(x, 6, 2, 1, '#d8433a')); }
  }
  const guardados = {};
  function figura(i, sombra) {
    const k = i + (sombra || ''); if (guardados[k]) return guardados[k]; const f = PEIXES[i], c = tela(56, 32), g = c.getContext('2d'), ponto = (x, y, cor) => { g.fillStyle = cor; g.fillRect(x, y, 1, 1); }, r = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    if (f.id === 'bota') { r(20, 5, 12, 16, '#6d4c3a'); r(16, 17, 16, 7, '#6d4c3a'); r(12, 19, 6, 5, '#7f5a45'); r(12, 24, 20, 2, '#3a2a24'); r(20, 5, 12, 3, '#8a6248'); [10, 13, 16].forEach(y => r(20, y, 5, 1, '#e5cdae')); r(27, 10, 3, 3, '#4b3428'); r(29, 6, 2, 8, '#558f5a'); r(31, 12, 2, 6, '#3f7a4f'); }
    else if (f.id === 'garrafa') { r(14, 11, 24, 11, '#5fae8b'); r(38, 13, 4, 7, '#5fae8b'); r(42, 14, 5, 5, '#4a9478'); r(47, 14, 3, 5, '#b88a55'); r(17, 14, 15, 5, '#f3ece0'); r(19, 15, 9, 1, '#8a7a64'); r(19, 17, 6, 1, '#8a7a64'); r(15, 12, 20, 1, '#b5ead2'); }
    else if (f.pede) criatura(f, r, ponto);
    else {
      const D = f.d, x0 = 28 - Math.round(D.c / 2) - 2, L = D.c * .82, cy = 16, H = D.h / 2;
      const alt = u => H * Math.pow(Math.sin(Math.PI * Math.pow(Math.min(1, u * .94 + .03), .72)), .75);
      // rabo e nadadeiras
      for (let x = 0; x < D.c * .24; x++) { const q = Math.round(H * .3 + x / (D.c * .24) * H * .75), X = Math.round(x0 + L - 2 + x); for (let y = -q; y <= q; y++) if (Math.abs(y) > (x - D.c * .1) * .8 || x < D.c * .1) ponto(X, cy + y, D.det === 'rabo' ? D.dc : D.nad); }
      for (let x = 0; x < L * .36; x++) { const X = Math.round(x0 + L * .38 + x), a = Math.round(alt((L * .38 + x) / L)), q = Math.round((1 - x / (L * .36)) * H * .55) + 1; for (let y = 0; y < q; y++) { ponto(X, cy - a - y, D.nad); if (x > L * .16) ponto(X, cy + a + y - 1, D.nad); } }
      for (let x = 0; x < L; x++) {
        const u = x / L, a = Math.max(1, Math.round(alt(u)));
        for (let y = -a; y < a; y++) {
          const v = y / a; let cor = v > .35 ? D.bar : v < -.6 ? mistura(D.cor, '#2a2350', .22) : D.cor;
          if (D.det === 'listras' && v < .5 && u > .3 && Math.floor(u * 13) % 3 === 0) cor = D.dc; if (D.det === 'barras' && v < .3 && [.38, .56, .74].some(q => Math.abs(u - q) < .035)) cor = D.dc; if (D.det === 'faixa' && Math.abs(v) < .2 && u > .28) cor = D.dc;
          if (D.det === 'pintas' && u > .28 && v < .3 && (x * 7 + y * 5) % 11 === 0) cor = D.dc; if (D.det === 'manchas' && v < .4 && u > .25 && Math.sin(x * .9) * Math.cos(y * 1.1 + x * .3) > .45) cor = D.dc; if (D.det === 'nuvens' && v < .5 && Math.sin(x * .42 + 1) + Math.cos(y * .7 + x * .2) > .7) cor = D.dc;
          if (D.det === 'escamas' && v < .35 && (x + (y & 1) * 2) % 4 === 0) cor = D.dc; if (D.det === 'fios' && v < .4 && u > .28 && (y + 20) % 3 === 0) cor = D.dc; if (D.det === 'rabo' && u > .5 && (x + y * 3 + 60) % 7 < (u - .4) * 7) cor = D.dc; if (D.det === 'pixel') cor = [D.cor, D.bar, D.dc][(Math.floor(x / 3) + Math.floor((y + 20) / 3)) % 3];
          ponto(Math.round(x0 + x), cy + y, cor);
        }
      }
      const g0 = Math.round(x0 + L * .27); for (let y = -Math.round(alt(.27) * .6); y < alt(.27) * .6; y++) ponto(g0 + (Math.abs(y) < 3 ? 1 : 0), cy + y, mistura(D.cor, '#2a2350', .35));
      const nx = Math.round(x0 + L * .36); for (let k = 0; k < 5; k++) r(nx + k, cy + 1, 1, 1 + (k >> 1), D.nad);
      const ex = Math.round(x0 + L * .13), ey = cy - Math.max(1, Math.round(alt(.13) * .4)); r(ex, ey - 1, 3, 3, '#ffffff'); r(ex, ey, 2, 2, INK); if (D.olho) { const X = Math.round(x0 + L * .9); r(X - 1, cy - 2, 4, 4, '#ffe9a8'); r(X, cy - 1, 2, 2, INK); }
      if (D.dente) { r(x0 + 1, cy + 2, 4, 1, INK); ponto(x0 + 2, cy + 3, '#ffffff'); ponto(x0 + 4, cy + 3, '#ffffff'); } else r(x0 + 1, cy + 1, 3, 1, mistura(D.cor, '#1d2130', .5)); if (D.bigode) for (let k = 0; k < D.bigode + 1; k++) { const X = x0 + 1 - k; ponto(X, cy + 2 + k, INK); ponto(X + 3, cy + 3 + k, INK); if (D.bigode > 1) ponto(X, cy - k, INK); }
    }
    // contorno de um pixel; a sombra é a mesma figura chapada
    const im = g.getImageData(0, 0, 56, 32), cheio = (x, y) => x >= 0 && y >= 0 && x < 56 && y < 32 && im.data[(y * 56 + x) * 4 + 3] > 0;
    for (let y = 0; y < 32; y++) for (let x = 0; x < 56; x++) if (!cheio(x, y) && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) ponto(x, y, INK); if (sombra) { g.globalCompositeOperation = 'source-in'; g.fillStyle = sombra; g.fillRect(0, 0, 56, 32); }
    return guardados[k] = c;
  }

  const FASES = ['calmo', 'forca', 'voa', 'espera', 'belisca', 'fisgada', 'briga', 'pegou', 'escapou'];
  const CEU = { 'Manhã': ['#a9cbe8', '#ffd8c4', '#5f9ec4', '#24506e'], Dia: ['#8fcbe8', '#dff1f2', '#4fa3c7', '#1d5876'], Tardezinha: ['#b894dc', '#ffc08f', '#7a7fbf', '#2f3c72'], Noite: ['#232c58', '#4a5f94', '#2d4c7c', '#121f40'] };

  const medida = c => c >= 300 ? (c / 100).toFixed(1).replace('.', ',') + ' m' : c + ' cm';
  function criar(amb, { hora = () => 'Dia' } = {}) {
    const { som } = amb, col = (() => { const v = amb.ler('peixes', {}), o = {}; for (const f of PEIXES) { const q = v?.[f.id]; if (Array.isArray(q) && int(q[0], 1, 1e6) && Number.isFinite(q[1])) o[f.id] = [q[0], q[1]]; } return o; })();
    let fase = 'calmo', tinta = 0, acordou = '', t = 0, T = 0, forca = 0, d = 0, alvo = null, segura = false, tensao = 0, puxou = 0, arranque = 0, prox = 0, dif = 0, vem = 0, toques = 0, nota = '', total = 0, ultimo = null, novo = false, livro = false, bip = 0, recado = 0;
    const outros = new Map(), nada = Array.from({ length: 7 }, (_, i) => ({ i: [0, 2, 1, 5, 6, 9, 3][i], x: Math.random(), y: .15 + i * .11, v: (.018 + Math.random() * .03) * (i % 2 ? 1 : -1) }));
    const aviso = () => .72 - dif * .36, frouxa = () => .05 + dif * .1; // abaixo disto a linha está frouxa e o bicho foge
    const vai = f => { fase = f; t = 0; }, meus = () => Object.keys(col).length;
    { const f = PEIXES.find(f => f.pede <= meus() && !col[f.id]); if (f) nota = `${f.nome} à solta no lago!`; }
    const lancaLinha = () => { d = .5 - .5 * Math.cos(forca * Math.PI); vai('voa'); nota = ''; som.nota(500, .25, 'triangle', .05, 0, 180); };
    const escapa = s => { nota = s; vai('escapou'); som.nota(220, .3, 'square', .04, 0, 110); };
    function pegou() {
      const f = PEIXES[alvo.i], antes = col[f.id]; novo = !antes; col[f.id] = [(antes?.[0] || 0) + 1, Math.max(antes?.[1] || 0, alvo.cm)]; amb.guardar('peixes', col); total++; ultimo = [alvo.i, alvo.cm, total]; tinta = 0; const nova = novo && PEIXES.find(f => f.pede === meus() && !col[f.id]); acordou = nova ? nova.nome : ''; vai('pegou'); if (nova) [110, 98, 82].forEach((q, i) => som.nota(q, .4, 'sawtooth', .04, .5 + i * .3, q * .8)); som.festa(); recado = Math.random() * RECADOS.length | 0;
      amb.avisar((f.objeto ? `Pesquei uma ${f.nome.toLowerCase()}!` : `Pesquei ${um(f)} ${f.nome} de ${medida(alvo.cm)}!`) + (acordou ? ` E acordei ${um(nova)} ${nova.nome}!` : '')); amb.resultado({ jogo: 'lago', pontos: f.vale + (novo ? 2 : 0), texto: `${f.nome}, ${medida(alvo.cm)}` + (novo ? ', novo na coleção' : '') });
      if (novo && meus() === PEIXES.length) amb.avisar('Completei a coleção do lago!');
    }
    function aperta() {
      if (livro) { livro = false; return; } segura = true;
      if (fase === 'calmo' || ((fase === 'pegou' || fase === 'escapou') && t > .5)) { vai('forca'); forca = 0; } else if (fase === 'espera') { if (t > .4) { nota = 'Linha recolhida.'; vai('calmo'); segura = false; } } else if (fase === 'belisca') escapa('Cedo demais! Espere a boia afundar.');
      else if (fase === 'fisgada') { vai('briga'); tensao = .3; puxou = .25; arranque = 0; vem = 0; prox = .9; som.nota(700, .1); }
    }
    const solta = () => { if (!segura) return; segura = false; if (fase === 'forca') lancaLinha(); };
    return {
      get briga() { return { fase, tensao, puxou, arranque, vem, dif, alvo }; }, prova(i, cm) { alvo = { i, cm }; dif = dificil(alvo); vai('fisgada'); }, solto: true, titulo: 'Pescaria. Segure para lançar, solte, e puxe quando a boia afundar.',
      estado: () => ({ f: FASES.indexOf(fase), d: Math.round(d * 100), p: ultimo }),
      vale: j => int(j.f, 0, 8) && int(j.d, 0, 100) ? { f: j.f, d: j.d / 100, p: Array.isArray(j.p) && int(j.p[0], 0, PEIXES.length - 1) && int(j.p[1], 1, 2000) && int(j.p[2], 1, 1e6) ? j.p.slice(0, 3) : null } : null,
      chega(id, p) { const a = outros.get(id); if (!a && outros.size >= 6) return; const mostra = a && p.j.p && p.j.p[2] !== a.j.p?.[2] ? 5 : a?.mostra || 0; outros.set(id, { ...p, mostra, d: a?.d ?? p.j.d }); }, sai(id) { outros.delete(id); },
      passo(dt) {
        t += dt; T += dt; tinta = Math.max(0, tinta - dt); outros.forEach(o => { o.mostra = Math.max(0, o.mostra - dt); o.d += (o.j.d - o.d) * Math.min(1, dt * 4); }); for (const n of nada) { n.x += n.v * dt; if (n.x < -.15 || n.x > 1.15) n.v *= -1, n.x = Math.min(1.14, Math.max(-.14, n.x)); }
        if (fase === 'forca') forca = 1 - Math.abs(1 - (t / 1.1) % 2); if (fase === 'voa' && t > .7) { vai('espera'); prox = 1.6 + Math.random() * 4; alvo = sorteia(d, hora() === 'Noite', Math.random, meus(), f => col[f.id]?.[0] || 0); dif = dificil(alvo); toques = Math.random() * (2.5 + dif * 2) | 0; som.chiado(.18, 900, .07); }
        if (fase === 'espera' && t > prox) { if (toques > 0) { vai('belisca'); toques--; som.nota(900, .04, 'triangle', .04); } else { vai('fisgada'); som.nota(880, .12); som.nota(1180, .16, 'square', .05, .12); } }
        if (fase === 'belisca' && t > .5) { vai('espera'); prox = .7 + Math.random() * 1.8; } if (fase === 'fisgada' && t > 1.3 - dif * .45) escapa('Escapou! Toque assim que a boia afundar.');
        if (fase === 'briga') {
          // quanto maior: a linha estica mais depressa, o bicho chega mais devagar, foge com menos folga e dá arranques mais fortes e mais seguidos.
          // todo arranque avisa antes (vem), para dar tempo de soltar
          const f = PEIXES[alvo.i], b = f.briga, D = dif; prox -= dt; vem = !arranque && D > .12 && prox < aviso() ? 1 : 0;
          if (prox < 0) { arranque = arranque || D <= .12 ? 0 : 1; prox = arranque ? .3 + D * .45 + b * .2 : 1.55 - D * .55 + Math.random() * 1.3; if (arranque) { som.nota(150, .18, 'sawtooth', .035, 0, 90); if (f.tinta && !tinta && Math.random() < .6) { tinta = 1.4; som.chiado(.25, 500, .08); } } }
          tensao += dt * (segura ? .36 + D * .42 + arranque * (.45 + D * 1.05) : -.85 + arranque * D * .35); tensao = Math.max(0, tensao); puxou += dt * (segura ? .36 - D * .17 - arranque * D * .1 : tensao < frouxa() ? -.1 - D * .08 : -.02 - D * .012);
          bip -= dt; if (segura && bip < 0) { bip = .09; som.nota(240 + tensao * 420, .03, 'square', .02); } if (tensao >= 1) escapa('A linha arrebentou! Solte quando ela ficar vermelha.'); else if (puxou <= 0) escapa('Ele fugiu! Puxe um pouco mais.'); else if (puxou >= 1) pegou();
        }
      },
      aviso() {
        if (livro) return `Coleção: ${meus()} de ${PEIXES.length} achados.`; const f = alvo && PEIXES[alvo.i];
        return { calmo: nota ? nota + ' Segure para lançar de novo.' : 'Segure para dar força e solte para lançar. Mais longe, mais fundo.', forca: 'Solte para lançar!', voa: 'Lá vai…', espera: 'Espere a boia afundar.', belisca: 'Só beliscou… calma!', fisgada: 'Afundou! Toque agora!', briga: vem || arranque ? 'Ele vai puxar! Solte!' : 'Segure para puxar e solte quando a linha ficar vermelha.' + (dif > .3 ? ' Não deixe a linha frouxa.' : ''), escapou: nota,
          pegou: f && (f.id === 'garrafa' ? 'Tinha um bilhete: “' + RECADOS[recado] + '”' : f.objeto ? 'Uma bota velha. O lago agradece a limpeza.' : `${f.nome}, ${medida(alvo.cm)}!` + (novo ? ' Novo na coleção.' : col[f.id]?.[1] === alvo.cm && col[f.id][0] > 1 ? ' O maior que você já pegou.' : '')) + (acordou ? ` Algo enorme se mexeu no fundo: ${acordou} à solta!` : '') }[fase];
      },
      botoes: () => [{ id: 'livro', texto: `Coleção ${meus()}/${PEIXES.length}`, on: livro }],
      acao(id) { if (id === 'livro') livro = !livro; }, aperta, move() {}, solta, larga: solta,
      tecla(c, on, rep) { if (c === 'Space' || c === 'Enter') { if (!rep) on ? aperta() : solta(); return true; } if (c === 'KeyC' && on) { livro = !livro; return true; } return false; }, pintar
    };

    /* ---------- cena: pessoas no píer à esquerda, água em corte à direita ---------- */
    function pintar(p) {
      const W = p.W, H = p.H, [c0, c1, a0, a1] = CEU[hora()] || CEU.Dia, noite = hora() === 'Noite', ag = Math.round(Math.max(H * .46, Math.min(H * .56, 76))), px0 = Math.round(W * .3), e = W > 260 && H > 190 ? 2 : 1.25; if (livro) return caderno(p);
      for (let i = 0; i < 8; i++) p.px(0, ag * i / 8, W, ag / 8 + 1, mistura(c0, c1, i / 7)); if (noite) for (let i = 0; i < 30; i++) p.px(i * 71 % W, i * 37 % (ag * .6), 1, 1, '#fff3c9');
      p.disco(W * .78, ag * .32, 11, 11, noite ? '#fff3c9' : '#ffe9a0'); if (noite) p.disco(W * .78 + 5, ag * .32 - 3, 9, 9, mistura(c0, c1, .3)); else p.disco(W * .78 - 2, ag * .32 - 2, 7, 7, '#fff6cf');
      for (let i = 0; i < 3; i++) { const x = (i * .41 + T * .006) % 1.3 * W - 30, y = ag * (.16 + i * .1), k = noite ? '#3d4d80' : '#ffffff'; p.disco(x, y, 14, 4, k); p.disco(x + 9, y - 3, 8, 5, k); p.disco(x - 8, y - 2, 6, 4, k); }
      const morro = (h, f, k) => { for (let x = 0; x < W; x++) { const y = ag - h - Math.sin(x * f + h) * h * .35 - Math.sin(x * f * 2.7) * h * .12; p.px(x, y, 1, ag - y, k); } }; morro(ag * .3, .021, mistura('#6d9a86', c1, noite ? .1 : .45).replace('#', '#')); morro(ag * .17, .034, noite ? '#23463f' : '#558f6a');
      for (let i = 0; i < W / 11; i++) { const x = i * 11 + i * 7 % 5, h = 9 + i * 13 % 9; for (let k = 0; k < 3; k++) p.forma([[x, ag - h - 4 + k * 4], [x + 3 + k * 1.5, ag - h + 4 + k * 4], [x - 3 - k * 1.5, ag - h + 4 + k * 4]], noite ? '#1b3833' : i % 3 ? '#3f7a4f' : '#4c8a58'); }
      // água e fundo
      const fundoY = x => ag + (H - ag) * (.42 + .5 * num((x - px0) / (W - px0), 0, 1)) + Math.sin(x * .13) * 2;
      for (let i = 0; i < 9; i++) p.px(0, ag + (H - ag) * i / 9, W, (H - ag) / 9 + 1, mistura(a0, a1, i / 8)); for (let i = 0; i < 4; i++) { const x = W * (.35 + i * .18) + Math.sin(T * .3 + i) * 6; p.forma([[x, ag], [x + 9, ag], [x - 14, H], [x - 34, H]], mistura(a0, a1, .3 + i * .05)); }
      for (let i = 0; i < 9; i++) p.px(0, ag + (H - ag) * i / 9 + 1, 0, 0, a0); for (let x = 0; x < W; x += 1) { const y = fundoY(x); p.px(x, y, 1, H - y, noite ? '#3a3a4a' : '#8a7550'); p.px(x, y, 1, 2, noite ? '#4d4c58' : '#b09a6c'); if (x % 23 === 7) for (let k = 0; k < 12; k++) p.px(x + Math.sin(T * 1.6 + k * .5 + x) * (k * .16), y - k, 2, 1, k % 3 ? '#3f7a4f' : '#558f5a'); if (x % 37 === 20) p.disco(x, y + 1, 5, 3, noite ? '#565566' : '#a39a86'); }
      const xe = q => px0 + 14 + (W - px0 - 26) * (.08 + q * .9), sombra = mistura(a0, a1, .75);
      nada.forEach(n => { const x = px0 + n.x * (W - px0), y = ag + 14 + n.y * (H - ag) * .75; if (y < fundoY(x) - 6) peixe(p, n.i, x, y, .5 + PEIXES[n.i].cm[1] / 260, n.v > 0, sombra); });
      for (let x = 0; x < W; x += 6) p.px(x + Math.sin(T * 1.4 + x) * 2, ag + (x / 6 % 2), 4, 1, mistura(a0, '#ffffff', .55));
      // píer
      const pw = px0 + 6, madeira = noite ? '#5b4436' : '#a8673f'; [6, pw * .5, pw - 5].forEach(x => { p.px(x, ag - 4, 4, Math.max(8, fundoY(x) - ag + 6), INK); p.px(x + 1, ag - 4, 2, Math.max(8, fundoY(x) - ag + 6), mistura(madeira, '#1d2130', .3)); }); p.px(0, ag - 9, pw, 7, INK); p.px(0, ag - 8, pw - 1, 4, madeira); p.px(0, ag - 8, pw - 1, 1, mistura(madeira, '#fff6e0', .35)); for (let x = 8; x < pw; x += 9) p.px(x, ag - 8, 1, 4, INK);
      // outras pessoas, atrás de mim, e a linha de cada uma
      let k = 0; for (const o of outros.values()) { const x = pw - 34 * e * .8 - k * 19 * e, y = ag - 8, f = FASES[o.j.f], corda = ['voa', 'espera', 'belisca', 'fisgada', 'briga'].includes(f); if (corda) linhaDe(p, x + 14 * e, y - 26 * e, xe(o.d), ag, f, '#e58bab', k); p.boneco(o.look, x, y, e, 'e'); vara(p, x, y, e, f === 'briga' ? 1 : 0); if (o.mostra && o.j.p) peixe(p, o.j.p[0], x + 6, y - 58 * e, .55, true); p.etiqueta(o.nome + (o.mostra && o.j.p ? `: ${PEIXES[o.j.p[0]].nome}` : ''), x, Math.max(8, y - 50 * e - k % 2 * 10), { tam: 12, fundo: '#ffe7b3' }); k++; }
      const x = pw - 12 * e, y = ag - 8, mx = x + 16 * e, my = y - (fase === 'forca' ? 34 : 28) * e; if (fase === 'voa') { const u = Math.min(1, t / .7), bx = mx + (xe(d) - mx) * u, by = my + (ag - my) * u - Math.sin(u * Math.PI) * ag * .3; p.linha(mx, my, bx, by, '#ffffff'); boia(p, bx, by); } else if (['espera', 'belisca', 'fisgada', 'briga'].includes(fase)) linhaDe(p, mx, my, xe(d), ag, fase, '#ffffff', 9);
      p.boneco(amb.eu.look, x, y, e, 'e'); vara(p, x, y, e, fase === 'briga' ? 1 : fase === 'forca' ? -1 : 0);
      if (fase === 'fisgada') { p.etiqueta('!', xe(d), ag - 24, { tam: 26, titulo: true, fundo: OURO }); }
      if (fase === 'forca') barra(p, W * .5, ag * .55, W * .42, forca, 'Distância', OURO);
      if (tinta > 0) { const q = Math.min(1, tinta / .5), g = p.g; g.globalAlpha = q; [[.5, .72, 20], [.62, .6, 13], [.42, .86, 14], [.7, .82, 17], [.56, .9, 10], [.8, .68, 9]].forEach(([a, b, c], i) => p.disco(W * a, H * b + (1.4 - tinta) * 8, c * (1 + i % 2 * .2), c * .8, '#1d1a33')); g.globalAlpha = 1; }
      if (fase === 'briga' && PEIXES[alvo.i].braco) for (let k = 0; k < 3; k++) { const c = PEIXES[alvo.i].braco, X = xe(d) + (k - 1) * 17 - puxou * (xe(d) - mx) * .8, h = 20 + k * 5 % 9 + Math.sin(T * 3 + k * 2) * 6; for (let i = 0; i < h; i++) { const w = Math.max(2, Math.round(6 - i / h * 4)), x = X + Math.sin(i * .16 + T * 4 + k * 2) * i * .3; p.px(x - w / 2 - 1, ag + 2 - i, w + 2, 1, INK); p.px(x - w / 2, ag + 2 - i, w, 1, c); if (i % 5 === 2) p.px(x - w / 2, ag + 2 - i, 2, 1, '#fff0e0'); } p.disco(X, ag + 2, 8, 2, '#ffffff'); }
      if (fase === 'briga') { barra(p, W * .38, 14 + 14 / p.k, W * .56, tensao, vem || arranque ? 'Solte!' : 'Linha', tensao > .72 || arranque ? '#cf4632' : tensao > .45 ? OURO : tensao < frouxa() ? '#a9bfd4' : '#4f9e5e'); barra(p, W * .38, 14 + 58 / p.k, W * .56, puxou, 'Peixe ' + porte(dif)[1], porte(dif)[2]); if (vem || arranque) p.etiqueta('!', xe(d) - puxou * (xe(d) - mx) * .8, ag - 24, { tam: 26, titulo: true, fundo: arranque ? '#ff8a6b' : OURO }); }
      if (fase === 'pegou') { const f = PEIXES[alvo.i], u = Math.min(1, t * 4), w = Math.min(W - 16, 150), h = Math.min(H - 14, 96), cx = (W - w) / 2, cy = H * .5 - h / 2 + (1 - u) * 12; p.caixa(cx, cy, w, h); const s = Math.max(1, Math.floor(Math.min((w - 12) / 56, (h - 40 / p.k) / 32) * 2) / 2); p.px(cx + 5, cy + 5, w - 10, h - 10 - 38 / p.k, '#cfe6ea'); p.g.drawImage(figura(alvo.i), Math.round(W / 2 - 28 * s), Math.round(cy + (h - 38 / p.k) / 2 - 16 * s), 56 * s, 32 * s); p.texto(f.nome, W / 2, cy + h - 30 / p.k, { tam: 22, titulo: true, lado: 'center' }); p.texto(f.objeto ? 'não é peixe, mas conta' : medida(alvo.cm), W / 2, cy + h - 11 / p.k, { tam: 14, lado: 'center' }); if (novo) p.etiqueta('Novo!', cx + w - 14, cy + 2, { tam: 16, titulo: true, fundo: OURO }); }
    }
    function barra(p, x, y, w, v, s, cor) { const h = 14 / p.k; p.texto(s, x, y - 10 / p.k, { tam: 13, cor: '#fffaf0' }); const l = p.largura(s, 13); p.caixa(x - 3 / p.k, y - 19 / p.k, l + 6 / p.k, 18 / p.k, PAPEL); p.texto(s, x, y - 10 / p.k, { tam: 13 }); p.caixa(x, y, w, h + 4 / p.k); p.g.fillStyle = cor; p.g.fillRect(x + 2 / p.k, y + 2 / p.k, (w - 4 / p.k) * num(v, 0, 1), h); }
    function peixe(p, i, x, y, s, dir, sombra) { const g = p.g, c = figura(i, sombra); g.save(); g.translate(Math.round(x), Math.round(y)); if (dir) g.scale(-1, 1); g.drawImage(c, Math.round(-28 * s), Math.round(-16 * s), Math.round(56 * s), Math.round(32 * s)); g.restore(); }
    function vara(p, x, y, e, modo) { const a = [x + 6 * e, y - 13 * e], b = modo > 0 ? [x + 12 * e, y - 34 * e] : modo < 0 ? [x - 12 * e, y - 36 * e] : [x + 16 * e, y - 28 * e]; p.linha(a[0], a[1], b[0], b[1], INK, 2); p.linha(a[0], a[1], b[0], b[1], '#c98a3c'); }
    function boia(p, x, y) { p.disco(x, y, 3.5, 3.5, INK); p.disco(x, y - .5, 2.5, 2.5, '#fffaf0'); p.px(x - 2, y - 3, 5, 3, '#cf4632'); }
    function linhaDe(p, x0, y0, x1, ag, f, cor, k) {
      const por = f === 'briga', sx = por ? x1 + Math.sin(T * 5 + k) * 6 * (1 - puxou * .5) - (k === 9 ? puxou * (x1 - x0) * .8 : 0) : x1, sy = ag + (f === 'fisgada' ? 7 : f === 'belisca' ? 2 + Math.sin(T * 22) * 2 : por ? 4 : Math.sin(T * 2.2 + k) * 1), n = 14; let a = x0, b = y0;
      for (let i = 1; i <= n; i++) { const u = i / n, x = x0 + (sx - x0) * u, y = y0 + (sy - y0) * u + (por ? 0 : Math.sin(u * Math.PI) * 10); p.linha(a, b, x, y, cor); a = x; b = y; } const fy = Math.min(ag + 14 + (p.H - ag) * .5 * num((x1 - p.W * .3) / (p.W * .7), 0, 1), p.H - 14); p.linha(sx, sy, sx, fy, cor === '#ffffff' ? '#cfe6ea' : cor); p.px(sx - 1, fy, 3, 2, '#e0554a'); if (por) p.disco(sx, ag + 1, 7 + Math.sin(T * 14) * 2, 2, '#ffffff'); if (!por || puxou < .9) boia(p, sx, sy);
      if (k === 9 && alvo && ['espera', 'belisca', 'fisgada', 'briga'].includes(f)) { const perto = f === 'espera' ? num(1 - (prox - t) / 1.6, 0, 1) : 1; if (perto > 0) peixe(p, PEIXES[alvo.i].objeto ? 0 : alvo.i, sx + (1 - perto) * 60 + 13, fy + 3 + Math.sin(T * 3) * 2, Math.min(2.4, .6 + (PEIXES[alvo.i].objeto ? 10 : alvo.cm) / 400), false, '#17324a'); }
    }
    function caderno(p) {
      const W = p.W, H = p.H, C = W > H * 1.35 ? 8 : 4, L = Math.ceil(PEIXES.length / C), w = (W - 8) / C, h = (H - 8) / L; p.px(0, 0, W, H, '#c9a26a'); p.px(3, 3, W - 6, H - 6, PAPEL);
      PEIXES.forEach((f, i) => { const x = 4 + i % C * w, y = 4 + (i / C | 0) * h, q = col[f.id], s = Math.max(.5, Math.floor(Math.min((w - 6) / 56, (h - 40 / p.k) / 30) * 4) / 4); p.g.fillStyle = q ? f.pede ? '#f7e3b0' : '#dcecec' : f.pede ? '#d3cbe0' : '#e4dac6'; p.g.fillRect(x + 1, y + 1, w - 2, h - 2); p.g.drawImage(figura(i, q ? '' : '#a89b87'), Math.round(x + w / 2 - 28 * s), Math.round(y + (h - 34 / p.k) / 2 - 16 * s), 56 * s, 32 * s); p.texto(q ? p.largura(f.nome, 13) > w - 4 && f.curto || f.nome : f.pede > meus() ? `Junte ${f.pede}` : '???', x + w / 2, y + h - 25 / p.k, { tam: 13, lado: 'center', max: w - 2 }); if (q) p.texto(f.objeto ? `${q[0]}x` : medida(q[1]), x + w / 2, y + h - 10 / p.k, { tam: 12, lado: 'center', cor: '#5c5245' }); });
    }
  }
  return { criar, PEIXES, sorteia, dificil, porte, figura };
};
if (typeof module !== 'undefined') module.exports = Lago;

if (typeof Casa !== 'undefined') {
  const n = 30, { I, P, seat, lit, dim, seeded, ponha, INK } = Casa.kit;
  let mesa; const M = () => mesa ||= Arcade.mesa('lago', 'Pescaria', (a, op) => Lago(Arcade).criar(a, op), r => r.pontos);
  const pesca = J => [['Pescar', () => M().abrir(J, { hora: () => J.hora })], ['Ver a coleção', () => { const v = J.lembra('peixes', {}), q = Object.keys(v || {}).length; J.diz(q ? `Você já achou ${q} de 22. O caderno está na pescaria, em Coleção.` : 'A sua coleção ainda está vazia. O primeiro costuma ser um lambari.'); }]];
  // água: borda irregular em volta de duas elipses; o píer entra por y alto
  const agua = (x, y) => { const a = Math.atan2(y - 7, x - 13), k = 1 + Math.sin(a * 3 + 1) * .05 + Math.sin(a * 7) * .025; return Math.min(Math.hypot((x - 12.5) / 10.5, (y - 7) / 5.6), Math.hypot((x - 19) / 6, (y - 8.4) / 4.6)) / k; };
  const PX = 12, PY = 7, pier = (x, y) => (x >= PX && x < PX + 2 && y >= PY && y < 14) || (x >= PX - 1 && x < PX + 3 && y >= PY && y < PY + 2), itens = [];
  // o que é água não se pisa: faixas vazias, uma por linha
  let f = 0; for (let y = 0; y < 14; y++) for (let x = 0, a = -1; x <= 28; x++) { const m = x < 28 && agua(x + .5, y + .5) < 1.02 && !pier(x, y); if (m && a < 0) a = x; if (!m && a >= 0) { itens.push(I('lagAgua' + f++, a, y, x - a, 1, () => [P([0, 0, 0, 1, 1, 1], () => {})], { label: 'Lago', noShadow: true })); a = -1; } }
  const vara = (id, x, y, dir, o) => I(id, x, y, 1, 1, () => [P([.3, .2, 0, .5, .5, 40], p => { const [a, b] = p.pt(.5, .4).map(Math.round), s = o; p.box(.35, .3, 0, .3, .3, 7, '#6d4c3a'); for (let i = 0; i < 26; i++) p.px(a + s * i * .55, b - 6 - i, 2, 2, INK); for (let i = 0; i < 26; i++) p.px(a + s * i * .55, b - 6 - i, 1, 1, '#c98a3c'); for (let i = 0; i < 24; i++) p.px(a + s * (14 + i * .3), b - 31 + i, 1, 1, '#ffffff'); p.px(a + s * 21 - 1, b - 8, 3, 3, '#cf4632'); })], { label: 'Vara de pescar', verb: 'Pescar', acoes: pesca, use: [dir], noShadow: true });
  itens.push(vara('lagVara1', PX - 1, PY, [PX, PY, 'nx'], -1), vara('lagVara2', PX + 2, PY, [PX + 1, PY, 'px'], 1), vara('lagVara3', PX + 2, PY + 1, [PX + 1, PY + 1, 'px'], 1));
  itens.push(I('lagBalde', PX - 1, PY + 1, 1, 1, () => [P([.2, .2, 0, .6, .6, 16], p => { p.cyl(.5, .5, 0, 7, 9, '#7d8496', '#4fa3c7'); const [a, b] = p.pt(.5, .5, 9); p.px(a - 3, b - 3, 3, 5, '#a9bfd4'); p.px(a - 4, b - 5, 5, 2, '#a9bfd4'); p.px(a + 2, b - 1, 2, 1, '#ffffff'); })], { label: 'Balde', verb: 'Olhar', use: [[PX, PY + 1, 'nx']], brinca: ['Um lambari olha para você. Você olha para o lambari.', 'Só água e uma folha.', 'Alguém escreveu no balde: não é aquário.'] }));
  const arvore = (id, x, y, kind = 0) => I(id, x, y, 1, 1, () => [P([.3, .3, 0, .4, .4, 78], p => { const [a, b] = p.pt(.5, .5).map(Math.round), r = seeded(x * 13 + y * 5 + 7); p.oval(a, b, 8, 4, '#5d4a35'); p.px(a - 3, b - 24, 6, 24, '#6d4c3a'); p.px(a + 1, b - 24, 2, 24, '#543a2c');
    if (kind) { [[0, -34, 20, 13], [-10, -44, 12, 9], [10, -46, 13, 9], [0, -56, 13, 9]].forEach(([i, j, w, h]) => p.oval(a + i, b + j, w, h, '#4c7f45')); [[-3, -38, 14, 8], [8, -49, 9, 6], [-3, -58, 9, 6]].forEach(([i, j, w, h]) => p.oval(a + i, b + j, w, h, '#6da159')); for (let i = 0; i < 22; i++) p.px(a - 16 + r() * 32, b - 30 - r() * 30, 3, 2, r() < .3 ? '#f2b13c' : '#8bbf6a'); }
    else for (let k = 0; k < 4; k++) { const w = 19 - k * 4, t = b - 18 - k * 13; for (let i = 0; i < 18; i++) { const q = Math.round(w * (1 - i / 18)); p.px(a - q, t - i, q * 2, 1, i < 3 ? '#285040' : '#35674d'); p.px(a - q, t - i, Math.max(1, q * .5), 1, '#4c8a58'); } } })], { label: kind ? 'Árvore' : 'Pinheiro' });
  [[1, 1, 0], [3, 0, 0], [0, 5, 0], [1, 10, 1], [26, 1, 0], [24, 0, 0], [27, 6, 0], [26, 12, 1], [7, 0, 0], [18, 0, 0], [0, 15, 0], [27, 16, 0], [21, 15, 1]].forEach(([x, y, k], i) => itens.push(arvore('lagArv' + i, x, y, k)));
  const pedra = (id, x, y, s = 1) => I(id, x, y, 1, 1, () => [P([.15, .15, 0, .7, .7, 14], p => { const [a, b] = p.pt(.5, .5).map(Math.round); p.oval(a, b - 3, 11 * s, 7 * s, INK); p.oval(a, b - 3, 10 * s, 6 * s, '#8d8f98'); p.oval(a - 2, b - 5, 7 * s, 4 * s, '#b4b6bd'); p.px(a + 3, b - 1, 4, 1, '#5f8d57'); })], { label: 'Pedra' });
  itens.push(pedra('lagPed1', 3, 12), pedra('lagPed2', 22, 13), pedra('lagPed3', 9, 13, .7));
  const junco = (id, x, y) => I(id, x, y, 1, 1, () => [P([.2, .2, 0, .6, .6, 30], p => { const r = seeded(x * 9 + y * 31); for (let i = 0; i < 9; i++) { const [a, b] = p.pt(.2 + r() * .6, .2 + r() * .6).map(Math.round), h = 12 + r() * 13 | 0; p.px(a, b - h, 1, h, '#4f8446'); if (i % 2) { p.px(a - 1, b - h - 5, 3, 6, INK); p.px(a, b - h - 4, 1, 4, '#8a4a2e'); } else p.px(a + 1, b - h + 3, 1, h - 3, '#6da159'); } })], { label: 'Taboa', soft: true });
  itens.push(junco('lagJun1', 5, 12), junco('lagJun2', 18, 13), junco('lagJun3', 25, 9), junco('lagJun4', 2, 4), junco('lagJun5', 16, 13));
  const banco = (id, x, y) => I(id, x, y, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 9], p => { [[.2, .25], [1.6, .25], [.2, .65], [1.6, .65]].forEach(([a, b]) => p.box(a, b, 0, .14, .12, 6, '#543a2c')); p.box(.05, .15, 6, 1.9, .7, 3, '#a8673f'); p.quad([[.1, .5, 9], [1.9, .5, 9], [1.9, .53, 9], [.1, .53, 9]], '#6d4c3a'); })], { label: 'Banco', verb: 'Sentar', seats: [seat(x, y, 'ny', 9), seat(x + 1, y, 'ny', 9)] });
  itens.push(banco('lagBan1', 6, 14), banco('lagBan2', 17, 15));
  itens.push(I('lagBarraca', 8, 16, 3, 1, () => [P([.05, .1, 0, 2.9, .8, 17], p => { p.box(.05, .1, 0, 2.9, .8, 15, '#8a4a2e', '#e9c48a'); for (let i = 1; i < 6; i++) p.quad([[i * .5, .9, 1], [i * .5 + .03, .9, 1], [i * .5 + .03, .9, 14], [i * .5, .9, 14]], '#543a2c'); const [a, b] = p.pt(1.6, .5, 15).map(Math.round); p.px(a - 10, b - 6, 8, 6, INK); p.px(a - 9, b - 5, 6, 4, '#4f9e5e'); p.px(a + 4, b - 8, 5, 8, INK); p.px(a + 5, b - 7, 3, 6, '#e0554a'); }), P([.05, .1, 17, 2.9, .8, 50], p => { [[.1, .15], [2.75, .15], [.1, .8], [2.75, .8]].forEach(([a, b]) => p.box(a, b, 17, .1, .1, 28, '#6d4c3a')); for (let i = 0; i < 6; i++) p.quad([[-.1 + i * .52, -.1, 50], [-.1 + (i + 1) * .52, -.1, 50], [-.1 + (i + 1) * .52, 1.1, 42], [-.1 + i * .52, 1.1, 42]], i % 2 ? '#f3ece0' : '#2f9c95'); for (let i = 0; i < 6; i++) p.quad([[-.1 + i * .52, 1.1, 42], [-.1 + (i + 1) * .52, 1.1, 42], [-.1 + (i + 1) * .52, 1.1, 37], [-.1 + i * .52, 1.1, 37]], i % 2 ? '#cfc3ae' : '#22756f'); })],
    { label: 'Barraca do lago', verb: 'Pedir', use: [[8, 17, 'ny'], [9, 17, 'ny'], [10, 17, 'ny']], loja: [{ nome: 'Peixe na brasa', preco: 9, tipo: 'peixe', frase: 'Esse você não precisou pescar.' }, { nome: 'Água de coco', preco: 5, tipo: 'coco', frase: 'Geladinha!' }, { nome: 'Pão de queijo', preco: 4, tipo: 'paodequeijo', frase: 'Quentinho. Os peixes também querem.' }] }));
  itens.push(I('lagPlaca', 15, 15, 1, 1, () => [P([.3, .3, 0, .4, .4, 44], p => { p.box(.42, .42, 0, .14, .14, 34, '#6d4c3a'); const [a, b] = p.pt(.5, .5, 20).map(Math.round); p.px(a - 15, b - 20, 30, 19, INK); p.px(a - 14, b - 19, 28, 17, '#e9c48a'); Casa.kit.escreve((x, y, w, h, c) => p.px(a - 11 + x, b - 16 + y, w, h, c), 'LAGO', 3, 0, 1, INK); p.oval(a, b - 7, 7, 3, '#3d68b2'); p.px(a + 6, b - 10, 3, 6, '#3d68b2'); p.px(a - 5, b - 8, 1, 1, '#ffffff'); })], { label: 'Placa', verb: 'Ler', use: [[15, 16, 'ny'], [14, 15, 'px']], brinca: ['Regra do lago: devolva a bota onde a encontrou. Mentira, leve embora.', 'No raso mora o lambari. No fundo, dizem que mora um pirarucu.', 'De noite o bagre acorda.', 'Quanto maior o peixe, mais ele briga. Quando aparecer um !, solte a linha.', 'Cuidado: quem junta 4 achados na coleção acorda a lula gigante.', 'Dizem que há seis criaturas no fundo. Uma delas usa cartola.'] }));
  itens.push(I('lagSaida', 12, 19, 2, 1, () => [P([.1, .1, 0, 1.8, .8, 1], p => { for (let i = 0; i < 4; i++) p.flat(.12 + i * .46, .15, .38, .7, 1, i % 2 ? '#8a4a2e' : '#a8673f'); })], { label: 'Saída', verb: 'Sair', saida: true, noSolid: true, noShadow: true, use: [[12, 19, 'py'], [13, 19, 'py']] }));
  const S = (x, y) => (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1 + 1) % 1;
  const chao = (x, y) => {
    const r = S(Math.floor(x * 16), Math.floor(y * 16));
    if (pier(x, y)) { const v = (y >= PY + 2 ? y : x) * 2.5 % 1; return v < .1 ? '#543a2c' : y < PY + .06 || x < PX - 1 + .06 ? '#6d4c3a' : r < .12 ? '#b87a4c' : '#a8673f'; }
    const a = agua(x, y); if (a < 1) { const o = Math.sin(x * 2.1 + Math.sin(y * 1.7) * 1.4) + Math.sin(y * 3.1 + x * .8); if (a > .965) return '#d9efe6'; if (y > PY && (pier(x - .35, y - .2) || pier(x - .2, y - .35))) return '#2c6f8d'; return o > 1.62 ? '#a5dbe0' : a > .84 ? (r < .1 ? '#7cc4cf' : '#66b7c9') : a > .55 ? (r < .06 ? '#5aaec7' : '#4a9fc0') : r < .05 ? '#4796b8' : '#3b8bb0'; }
    if (a < 1.1) return r < .15 ? '#c9b07c' : '#dcc592'; const c = Math.abs(x - 13 - Math.sin(y * .9) * .5); if (y > 13.4 && c < 1.15) return r < .18 ? '#bfa06a' : '#d3b680'; if (y > 16.8 && y < 18.4 && x > 5 && x < 23) return r < .18 ? '#bfa06a' : '#d3b680';
    return r < .05 ? '#8bbf6a' : r > .992 ? '#fff1c4' : r > .985 ? '#ff8a9c' : (Math.floor(x) + Math.floor(y)) % 2 ? '#64a052' : '#6aa857';
  };
  // patos, barquinho e peixe que pula, pelo relógio
  const ret = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const pato = (g, X, Y, l, filho) => { const s = l < 0 ? -1 : 1, q = (x, y, w, h, c) => ret(g, s > 0 ? X + x : X - x - w, Y + y, w, h, c), k = filho ? '#f2cf56' : '#fffaf0'; if (filho) { q(-4, -5, 8, 5, INK); q(-3, -4, 6, 3, k); q(1, -8, 5, 5, INK); q(2, -7, 3, 3, k); q(6, -6, 1, 1, '#ea9a3e'); return; } q(-8, -7, 15, 7, INK); q(-7, -6, 13, 5, k); q(-5, -4, 7, 2, '#cfc3ae'); q(3, -14, 7, 9, INK); q(4, -13, 5, 8, k); q(7, -12, 1, 2, INK); q(9, -11, 3, 2, '#ea9a3e'); };
  const vivos = () => { const t = Date.now() / 1000, l = []; [0, 1, 2, 3].forEach(i => { const w = t * .12 - (i && .16 + i * .24), x = 7 + Math.cos(w) * 2.6, y = 6.4 + Math.sin(w) * 2.2, dx = -Math.sin(w) * 2.6, dy = Math.cos(w) * 2.2; l.push({ x, y, z: 0, h: 14, r: 9, pinta: (g, X, Y) => { ret(g, X - 9, Y, 18, 1, '#d9efe6'); pato(g, X, Y + Math.round(Math.sin(t * 2 + i)), dx - dy, i > 0); } }); });
    { const w = t * .05, x = 19 + Math.cos(w) * 2.4, y = 7 + Math.sin(w) * 1.8; l.push({ x, y, z: 0, h: 34, r: 14, pinta: (g, X, Y) => { Y += Math.round(Math.sin(t * 1.3)); ret(g, X - 15, Y - 5, 30, 7, INK); ret(g, X - 13, Y - 4, 26, 5, '#cf4632'); ret(g, X - 13, Y - 4, 26, 1, '#ff8a6b'); ret(g, X - 1, Y - 34, 2, 30, INK); for (let i = 0; i < 24; i++) { ret(g, X + 2, Y - 32 + i, Math.round(i * .5) + 2, 1, INK); ret(g, X + 2, Y - 32 + i, Math.round(i * .5), 1, '#fffaf0'); ret(g, X - 2 - Math.round(i * .3), Y - 30 + i, Math.round(i * .3), 1, '#f2cf56'); } ret(g, X - 17, Y + 2, 34, 1, '#d9efe6'); } }); }
    { const k = Math.floor(t / 7), u = t % 7 / .9; if (u < 1) { const x = 9 + S(k, 1) * 9, y = 3 + S(k, 2) * 3; l.push({ x, y, z: 0, h: 30, r: 8, pinta: (g, X, Y) => { const h = Math.sin(u * Math.PI) * 22, x = X + (u - .5) * 22; ret(g, X - 14, Y, 7, 1, '#ffffff'); if (u > .8) ret(g, X + 7, Y, 7, 1, '#ffffff'); ret(g, x - 5, Y - h - 3, 10, 5, INK); ret(g, x - 4, Y - h - 2, 8, 3, '#a9bfd4'); ret(g, x - 7, Y - h - 3, 3, 5, INK); ret(g, x + 2, Y - h - 2, 1, 1, INK); } }); } }
    // a lula gigante dá um alô de tempos em tempos
    { const k = Math.floor(t / 24), u = t % 24; if (u < 7) { const s = Math.min(1, u / 1.2, (7 - u) / 1.2), cx = 17 + S(k, 5) * 3, cy = 5 + S(k, 6) * 2; [[-1.2, .3, 26], [0, -.3, 40], [1.1, .4, 31]].forEach(([dx, dy, H], j) => l.push({ x: cx + dx, y: cy + dy, z: 0, h: 50, r: 18, pinta: (g, X, Y) => { const h = Math.round(H * s); ret(g, X - 9, Y, 18, 1, '#d9efe6'); ret(g, X - 6, Y + 2, 12, 1, '#d9efe6'); for (let i = 0; i < h; i++) { const w = Math.max(3, Math.round(8 - i / H * 5)), x = X + Math.sin(i * .11 + t * 2 + j * 2) * i * .22; ret(g, x - w / 2 - 1, Y - i, w + 2, 1, INK); ret(g, x - w / 2, Y - i, w, 1, '#e2684f'); ret(g, x - w / 2, Y - i, 1, 1, '#f7a98a'); if (i % 6 === 3) ret(g, x + w / 2 - 3, Y - i, 2, 2, '#ffd9c4'); } } })); } }
    return l; };
  Casa.juntar({
    n, nome: 'Lago', rect: [0, 0, 28, 20], entrada: [13, 18, 'ne'], slab: ['#5d4a35', '#4f8446'], precisa: Lugares.junto('arcade'), zones: { lago: ['Lago', '', [n * Casa.UP + 13, 15]] }, zone: () => 'lago', floor: chao, lamps: [[9, 16, 90], [13, 8, 80], [15, 15, 70], [20, 16, 60], [5, 15, 60]], walls: [],
    items: ponha(n, itens), coisas: vivos, saiu: J => mesa?.fecha(J), recebe: (J, p) => mesa?.recebe(J, p),
    gente: [
      { id: 'lagTiao', nome: 'Tião', rota: [[12, 9, 16, 'ne'], [12, 12, 5, 'w'], [13, 14, 8, 'ne']], look: { age: 'velho', skin: '#b87346', hair: 'raspado', hairColor: '#b9bcc9', beard: 'cheia', head: 'palha', headColor: '#e5cdae', top: 'listrada', topColor: '#2f9c95', bottom: 'bermuda', bottomColor: '#80553a' }, falas: { oi: ['Psiu… assim você espanta o peixe.', 'Chegou cedo! O lago também acorda cedo.'], papo: ['Boia tremendo não é peixe. Boia sumindo é peixe.', 'Quando a linha ficar vermelha, solta. Peixe também cansa.', 'Já vi um pirarucu aqui. Ninguém acredita. Você acredita?', 'Peixe miúdo no raso, peixe graúdo no fundo.', 'Junte 4 achados diferentes e a lula gigante acorda. Eu avisei!', 'Quando ela espirrar tinta, não se assuste. Olhe a linha e puxe com calma.'], sozinho: ['Hoje eles estão espertos…', 'Vem, vem, vem…', 'Era uma folha.'] } },
      { id: 'lagNina', nome: 'Nina', rota: [[7, 17, 9, 'e'], [18, 17, 7, 'nw'], [14, 16, 6, 'ne']], look: { age: 'crianca', skin: '#87502f', hair: 'trancas', hairColor: '#2b2230', top: 'estampada', topColor: '#f2cf56', bottom: 'bermuda', bottomColor: '#3d68b2' }, falas: { oi: ['Oi! Eu dei nome para todos os patos.', 'Você viu o peixe pular?'], papo: ['O pato grande é o Farofa. Os pequenos são Arroz, Feijão e Ovo.', 'Eu achei uma garrafa com um bilhete! Dizia para eu dividir o sorvete.', 'Eu vi um tentáculo! Ele me deu tchau.', 'Existe um peixe quadrado. É sério. Ele aparece mais de noite.'], sozinho: ['Farofaaa!', 'Quá! Quá!'] } }
    ]
  });
}
