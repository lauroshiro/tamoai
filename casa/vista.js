/* A vista dos apartamentos: um cenário em pixel art atrás do apartamento, com céu, horizonte e a cidade lá embaixo.
     Um lugar com paisagem: [prédio, andar a partir de 0, final a partir de 0] em Casa.PLACES ganha a vista no lugar do céu liso.
     El Meridiano olha para o mar, com o Hanami e as cerejeiras; o Royal Parc, para a serra com neve, com a catedral, o parque e as lojas.
     O horário muda céu, cores e luzes (HORAS). Quanto mais alto o andar, menor e mais longe a cidade; do 8º em diante passam nuvens embaixo.
     O final anda com o cenário para o lado, então cada apartamento vê um pedaço.
     Vista.pinta(g, cam, view, n, lugar, hora)   antes do piso
     Vista.fora(g, cam, n, lugar)                depois de escurecer: o cenário de novo, em volta do apartamento, com as cores certas da hora */
const Vista = (() => {
  const UP = Casa.UP, { round, floor, ceil, min, max, abs, sin, PI } = Math, FOLGA = 70, calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); }, dim = (c, t) => mix(c, '#2a2550', t), lit = (c, t) => mix(c, '#fff6dc', t);
  const sorte = s => () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, ruido = (x, s) => { const f = i => { const v = sin(i * 127.1 + s * 311.7) * 43758.5453; return v - floor(v); }, i = floor(x), t = x - i, u = t * t * (3 - 2 * t); return f(i) * (1 - u) + f(i + 1) * u; };
  // sky from top to horizon; tom multiplies the day colours of the city, nevoa is the air in front of what is far; acesas: how many windows are lit
  const HORAS = [
    { ceu: ['#7fb2e3', '#93bfe9', '#aecbec', '#cbd4ec', '#e6d6e2', '#fbdccd', '#ffe6bd'], tom: '#fff0e4', nevoa: '#f3dcd8', astro: ['#fffbe0', '#ffedb0', .24, .34, 9], nuvem: ['#ffffff', '#ffe9dc', '#e9cfd9'], mar: ['#8fbfd6', '#69a5c6', '#4b8bb2'], brilho: '#fff0c4', acesas: .06 },
    { ceu: ['#4a9ade', '#5ba8e5', '#72b6ea', '#8cc5ef', '#a9d4f2', '#c5e3f5', '#ddf0f7'], tom: '#ffffff', nevoa: '#cfe6f2', nuvem: ['#ffffff', '#eaf4fb', '#c6dcec'], mar: ['#7cc3dc', '#4ba3c6', '#3388b0'], brilho: '#e6f7fb', acesas: 0 },
    { ceu: ['#5a5fae', '#7f6cb9', '#ab78ba', '#d684ae', '#f3959b', '#ffb082', '#ffd07c'], tom: '#ffc09c', nevoa: '#f09a90', astro: ['#fff3c0', '#ffd27a', .72, .07, 14], nuvem: ['#ffd9ae', '#f7a08f', '#b974a6'], mar: ['#e79a92', '#a9739f', '#6d5b97'], brilho: '#ffe09a', acesas: .4, lamp: 1 },
    { ceu: ['#10163a', '#141c47', '#1a2555', '#223064', '#2d3e75', '#3b4e86', '#4f6296'], tom: '#5a68a8', nevoa: '#35467c', astro: ['#fdf8e4', '#e4e3d8', .76, .14, 10], lua: 1, nuvem: ['#4a5a92', '#36457c', '#2a3668'], mar: ['#3a4f86', '#253768', '#1b2954'], brilho: '#e9e6cf', acesas: .62, lamp: 1, estrelas: 1 }];
  const folha = (w, h) => { const c = Casa.cv(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g, (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(round(x), round(y), round(w), round(h)); }]; };

  /* ---------- sky ---------- */
  function ceu(W, H, hz, q) {
    const [c, g, r] = folha(W, H), n = sorte(77), T = 4, B = q.ceu.length - 1; // bands that melt into each other by dithering
    for (let y = 0; y < H; y += 2) { const v = min(B - .001, max(0, y / hz) ** .9 * B), i = floor(v), t = v - i; r(0, y, W, 2, q.ceu[i]); g.fillStyle = q.ceu[i + 1]; const l = y / 2, o = l % 2 * 2; if (t > .82) g.fillRect(0, y, W, 2); else if (t > .28) for (let x = 0; x < W; x += T) { if (t > .46 || o) g.fillRect(x + (t > .46 ? o : l % 4 === 1 ? 0 : 2), y, 2, 2); if (t > .64 && !o) g.fillRect(x + 2, y, 2, 2); } }
    if (q.estrelas) for (let i = 0; i < W * hz / 620; i++) { const x = floor(n() * W), y = floor(n() ** 1.4 * hz * .82), b = n(); r(x, y, 1, 1, b < .6 ? '#8f9dce' : '#e8ecff'); if (b > .94) { r(x - 1, y, 3, 1, '#b9c4ec'); r(x, y - 1, 1, 3, '#b9c4ec'); r(x, y, 1, 1, '#ffffff'); } }
    if (q.astro) { const [a, b, u, v, R] = q.astro, X = round(FOLGA + (W - 2 * FOLGA) * u), Y = q.lua ? round(FOLGA + 20 + (hz - FOLGA) * v) : round(hz - R - hz * v), disco = (R, cor) => { g.fillStyle = cor; for (let j = -R; j <= R; j++) { const l = round(Math.sqrt(R * R - j * j + R * .6)); g.fillRect(X - l, Y + j, 2 * l + 1, 1); } };
      g.globalAlpha = q.lua ? .1 : .2; disco(round(R * 2.6), b); disco(round(R * 1.7), b); g.globalAlpha = 1; disco(R, b); disco(R - 2, a); if (q.lua) [[-4, -3, 4, 3], [2, 1, 5, 4], [-3, 4, 3, 2], [3, -5, 2, 2]].forEach(([x, y, w, h]) => r(X + x, Y + y, w, h, '#cfd0cc')); q.sol = X; }
    return c;
  }
  // a cloud: flat below, puffs on top, light from above and shade underneath
  function nuvem(g, x, y, w, cor, s) {
    const n = sorte(s * 97 + 5), l = []; for (let i = 0, a = 0; a < w; i++) { const R = max(3, w * (.1 + n() * .1) * (1 - abs(a / w - .5) * 1.1)); l.push([a, R]); a += R * 1.1; }
    [[2, 0], [0, 0], [1, .42]].forEach(([k, d]) => l.forEach(([a, R]) => { g.fillStyle = cor[k]; const e = R * (k === 1 ? .82 : 1); for (let j = -ceil(e); j <= 0; j++) { const m = floor(Math.sqrt(max(0, e * e - j * j))); if (!m || k === 0 && j > -e * .3 || k === 1 && j < -e * .62) continue; g.fillRect(round(x + a - m), round(y + j - (k ? 0 : 1)), 2 * m, 1); } }));
    g.fillStyle = cor[2]; g.fillRect(round(x + 3), round(y), round(w - 4), 1); g.fillRect(round(x + w * .2), round(y + 1), round(w * .5), 1);
  }
  function nuvens(W, hz, q, s, baixas) {
    const [c, g] = folha(W, hz + 40), n = sorte(s + 3), N = ceil(W / (baixas ? 190 : 105)); for (let i = 0; i < N; i++) { const t = n(), w = baixas ? 60 + n() * 70 : 22 + t * 62; nuvem(g, (i + n() * .6) * W / N, baixas ? 12 + n() * 24 : hz * (.86 - t * .66), min(w, W / N * 1.3), q.nuvem, s + i * 7); } return c;
  }

  /* ---------- far away ---------- */
  // mountains: each peak has a lit side and a side in shade, split by a broken ridge; snow above, rock and pines below
  function serra(g, W, hz, picos, neve, cores) {
    const [cl, sm, rl, rs] = cores; for (let x = 0; x < W; x++) {
      let y = 0, d = null; for (const p of picos) { const e = abs(x - p[0]), v = p[1] - e * p[2] - (ruido(x / 7, p[0]) - .5) * 7 - (ruido(x / 2.3, p[0] + 9) - .5) * 3; if (v > y) { y = v; d = p; } } if (!d) continue;
      for (let j = 0; j < y; j++) { const alt = y - j, aresta = d[0] + (ruido(j / 5, d[0]) - .5) * 13 + (ruido(j / 1.7, d[0] + 3) - .5) * 4 + j * .1, clara = x < aresta, quebra = ruido((x + j * (clara ? .9 : -.9)) / 4.5, d[0] + 5) + (ruido((x * .6 - j) / 5, d[0] + 8) - .5) * .5 + .18, frio = (d[1] - y + j) / d[1] < neve + (ruido(x / 4, d[0] + 1) - .5) * .28; g.fillStyle = frio ? clara ? quebra > 1.02 ? sm : cl : quebra > 1 ? mix(sm, cl, .45) : sm : clara ? quebra > .9 ? rs : rl : quebra > .95 ? rl : rs; g.fillRect(x, hz - y + j, 1, 1); if (alt < 0) break; } }
  }
  function matinha(g, W, y, s, cores, alto = 9) { for (let x = -3; x < W; x += 4) { const h = alto * (.6 + ruido(x / 9, s) * .8), o = round(ruido(x, s + 2) * 2); for (let j = 0; j < h; j++) { const w = 1 + floor(j / h * 4); g.fillStyle = cores[0]; g.fillRect(x + o - w, round(y - h + j), 2 * w, 1); g.fillStyle = cores[1]; g.fillRect(x + o - w, round(y - h + j), max(1, w - (j % 3 ? 0 : 1)), 1); } } }
  function mar(g, W, y0, y1, q, s) {
    const n = sorte(s), h = y1 - y0; for (let y = y0; y < y1; y++) { const t = (y - y0) / h; g.fillStyle = mix(q.mar[t < .5 ? 0 : 1], q.mar[t < .5 ? 1 : 2], t < .5 ? t * 2 : t * 2 - 1); g.fillRect(0, y, W, 1); }
    for (let i = 0; i < W * h / 42; i++) { const t = n() ** 1.3, y = floor(y0 + 1 + t * (h - 1)), w = 2 + floor(t * 11 * n() + 1); g.fillStyle = n() < .5 ? mix(q.mar[0], q.brilho, .3) : mix(q.mar[2], q.mar[1], .3); g.fillRect(floor(n() * W), y, w, 1); }
    if (q.sol) for (let y = y0; y < y1; y++) for (let i = 0; i < 3; i++) if (n() < .72) { const L = 4 + (y - y0) * .28, x = q.sol + (n() - .5) * 2 * L, w = 2 + n() * 6; g.fillStyle = n() < .6 ? q.brilho : mix(q.brilho, q.mar[0], .5); g.fillRect(round(x - w / 2), y, round(w), 1); }
  }

  /* ---------- the city: every piece stands on (x, y), in day colours; lights go to the list luz ---------- */
  function cidade(W, H, q, e, s) {
    const [c, g, r] = folha(W, H), [cl, gl] = folha(W, H), luz = { push(l) { acende(gl, l); } }, tapa = (x, y, w, h) => gl.clearRect(round(x), round(y), round(w), round(h)), n = sorte(s + 41), E = v => max(1, round(v * e)), acesa = () => n() < q.acesas;
    const vidro = (x, y, w, h, morna = '#ffd98a') => { r(x, y, w, h, '#5f8298'); r(x, y, w, max(1, round(h * .4)), '#8fb4c4'); if (acesa()) luz.push([x, y, w, h, morna]); };
    const arvore = (x, y, tipo, k, v) => { const a = v ?? floor(n() * 6), K = max(.16, round(k * e * 20) / 20), pt = () => [round(x), round(y)]; Arvores.pinta({ g, pt }, tipo, a, K); gl.globalCompositeOperation = 'destination-out'; Arvores.pinta({ g: gl, pt }, tipo, a, K); gl.globalCompositeOperation = 'source-over'; if (K < .4) for (let i = 0; i < 4; i++) { const w = 5 + floor(n() * 5), u = x - 6 + i * 3; r(u, y - 2 - i % 2, w, 4, i % 2 ? '#5f9a55' : '#4f8a4c'); r(u + 1, y - 3 - i % 2, w - 3, 1, '#86bd6a'); } }, sombra = (x, y, w) => { g.fillStyle = 'rgba(38,48,70,.22)'; g.fillRect(round(x - w / 2), round(y - 1), round(w), 2); g.fillRect(round(x - w / 2 + 2), round(y + 1), round(w - 4), 1); };
    // a block with a front, a side in shade and a roof with some thickness
    const bloco = (x, y, w, h, p, cor, teto) => { tapa(x, y - h - 2, w + p + 1, h + 2); sombra(x + (w + p) / 2, y + 1, w + p + 4); r(x, y - h, w, h, cor); r(x, y - h, 1, h, lit(cor, .35)); r(x + w, y - h + 1, p, h - 1, dim(cor, .3)); r(x, y - 2, w + p, 2, dim(cor, .22)); r(x - 1, y - h - 2, w + p + 2, 3, teto); r(x - 1, y - h - 2, w + 1, 1, lit(teto, .4)); r(x + w + 1, y - h - 2, p, 3, dim(teto, .25)); };
    const loja = (x, y, cor, toldo, t) => { const w = E(38 + t % 3 * 5), h = E(22 + t % 2 * 7), p = E(7), f = E(4); bloco(x, y, w, h, p, cor, dim(cor, .35)); r(x + E(3), y - h + E(3), w - E(6), f, dim(cor, .5)); for (let i = x + E(5); i < x + w - E(6); i += 3) r(i, y - h + E(3) + round(f / 2), 2, 1, '#fff0c8'); if (q.lamp) luz.push([x + E(3), y - h + E(3), w - E(6), f, '#ff9fb0', .5]);
      const m = floor((w - E(6)) / 3), b = y - E(9); for (let i = 0; i < 3; i++) i === 1 ? r(x + E(3) + m, y - E(10), m - 1, E(10), dim(cor, .55)) : vidro(x + E(3) + m * i, b, m - 1, E(7)); if (h > E(26)) for (let i = 0; i < 4; i++) vidro(x + E(4) + i * round((w - E(6)) / 4), y - h + E(9), E(5), E(5)); for (let i = 0; i < w; i++) r(x + i, b - E(4) + (i % 4 > 1 ? 0 : 0), 1, E(3), floor(i / 3) % 2 ? '#fff4e0' : toldo); r(x, b - E(1), w, 1, dim(toldo, .4)); r(x + E(5), y - h - 2 - E(3), E(7), E(3), '#aab3bd'); r(x + E(5), y - h - 2 - E(3), E(7), 1, '#dfe5ea'); return w + p; };
    const predio = (x, y, and, cor, faixa, col = 4) => { const a = E(8), w = E(8) * col + E(3), h = a * and + E(5), p = E(11); bloco(x, y, w, h, p, cor, faixa); for (let i = 0; i < and; i++) { r(x, y - h + a * (i + 1) - 1, w, 1, dim(cor, .16)); r(x + w, y - h + a * (i + 1) - 1, p, 1, dim(cor, .42)); for (let k = 0; k < col; k++) vidro(x + E(3) + k * E(8), y - h + a * i + E(2.5), E(5), a - E(3.5)); r(x + w + E(2), y - h + a * i + E(2.5), E(3), a - E(3.5), '#4d6c84'); r(x + w + E(7), y - h + a * i + E(2.5), E(2), a - E(3.5), '#4d6c84'); } r(x + E(5), y - h - 2 - E(6), E(9), E(6), dim(cor, .1)); r(x + E(12), y - h - 2 - E(6), E(3), E(6), dim(cor, .35)); r(x + w - E(6), y - h - 2 - E(12), 1, E(12), '#6d7684'); return w + p; };
    const moderna = (x, y, cor, v) => { const w = E(34), h = E(15), p = E(12), w2 = E(22), T = '#4b5262'; bloco(x, y, w, h, p, cor, T); if (v % 3) { const X = x + (v % 2 ? 0 : w - w2), Y = y - h - 2; r(X, Y - h, w2, h, lit(cor, .12)); r(X + w2, Y - h, p, h, dim(cor, .3)); r(X - 2, Y - h - 2, w2 + p + 4, 3, T); r(X - 2, Y - h - 2, w2 + 2, 1, lit(T, .35)); vidro(X + E(3), Y - h + E(4), E(7), E(8)); vidro(X + E(12), Y - h + E(4), E(7), E(8)); }
      r(x + E(12), y - h + 1, E(6), h - 1, '#8a5a3c'); for (let i = 1; i < E(6); i += 2) r(x + E(12) + i, y - h + 1, 1, h - 1, '#a8714c'); vidro(x + E(3), y - E(12), E(7), E(10)); vidro(x + E(21), y - E(12), E(10), E(10)); r(x - E(26), y + E(3), E(22), E(6), '#e9e4d6'); r(x - E(25), y + E(4), E(20), E(4), '#58bcd6'); r(x - E(22), y + E(5), E(6), 1, '#c9f0f6'); return w + p; };
    const igreja = (x, y) => { const T = '#8b4a3c', C = '#eee3cf', w = E(40), h = E(24), p = E(12); bloco(x, y, w, h, p, C, T); for (let i = 0; i < E(13); i++) { r(x - 1 + i * .8, y - h - 2 - i, w + p + 2 - i * 1.6, 1, i % 3 ? T : lit(T, .16)); } for (let i = 0; i < 3; i++) vidro(x + E(16) + i * E(8), y - E(18), E(4), E(11), '#ffcf7a'); const X = x - E(5), L = E(16), A = E(52); r(X, y - A, L, A, C); r(X, y - A, 1, A, lit(C, .5)); r(X + L, y - A + 1, E(5), A - 1, dim(C, .3)); r(X - 1, y - A - 2, L + E(5) + 2, 3, '#d8c6a4'); r(X - 1, y - E(32), L + E(5) + 2, 2, '#d8c6a4'); for (let i = 0; i < E(22); i++) { const m = (L + E(5)) * (1 - i / E(22)) / 2; r(X + (L + E(5)) / 2 - m, y - A - 3 - i, m, 1, lit(T, .14)); r(X + (L + E(5)) / 2, y - A - 3 - i, m, 1, dim(T, .24)); } r(X + (L + E(5)) / 2 - 1, y - A - 4 - E(28), 1, E(7), '#e8c667'); r(X + (L + E(5)) / 2 - 3, y - A - 2 - E(27), 5, 1, '#e8c667'); r(X + E(4), y - E(46), E(8), E(8), '#fff8e2'); r(X + E(4), y - E(46), E(8), 1, '#8a6a48'); r(X + E(8), y - E(44), 1, E(3), '#4b3a34'); r(X + E(8), y - E(42), E(3), 1, '#4b3a34'); if (q.lamp) luz.push([X + E(4), y - E(46) + 1, E(8), E(8) - 1, '#fff0b8']); vidro(X + E(6), y - E(26), E(5), E(11), '#ffcf7a'); r(X + E(5), y - E(11), E(6), E(11), '#6d4531'); };
    const roda = (x, y) => { const R = E(27), X = x, Y = y - E(33), t = (a, d, cor, w = 1) => r(X + Math.cos(a) * d, Y + sin(a) * d, w, w, cor); for (let i = 0; i <= E(33); i++) { r(X - i * .42, Y + i, 2, 1, '#c9d2de'); r(X + i * .42, Y + i, 2, 1, '#8f9bb0'); } for (let a = 0; a < 2 * PI; a += .8 / R) { t(a, R, '#f2f5f8'); t(a, R - 3, '#b9c4d4'); } for (let k = 0; k < 10; k++) { const a = k * PI / 5 + .2; for (let d = 0; d < R; d++) t(a, d, '#ccd5e0'); const gx = X + Math.cos(a) * R, gy = Y + sin(a) * R, cor = ['#e2574c', '#f2b13c', '#4f9e5e', '#3d8fc4', '#c86aa8'][k % 5]; r(gx - E(3), gy, E(6), E(5), cor); r(gx - E(3), gy, E(6), 1, lit(cor, .5)); r(gx - E(3), gy + E(5) - 1, E(6), 1, dim(cor, .35)); if (q.lamp) luz.push([round(gx) - 1, round(gy) - 1, 2, 2, '#ffe08a']); } r(X - 2, Y - 2, 5, 5, '#e2574c'); };
    const poste = (x, y) => { const h = E(17); r(x, y - h, 1, h, '#4a5468'); r(x - 1, y - h - 2, 3, 3, '#e9e2c8'); r(x - 1, y - h - 3, 3, 1, '#4a5468'); if (q.lamp) luz.push([x - 1, y - h - 2, 3, 3, '#ffe9a8', 1, E(13)]); };
    // ground: strips of grass with tufts, a road with its lane, a stone path
    const relva = (y0, y1, a, b) => { for (let y = round(y0); y < y1; y++) { const t = (y - y0) / max(1, y1 - y0); r(0, y, W, 1, mix(a, b, t)); } for (let i = 0; i < W * (y1 - y0) / 26; i++) { const y = floor(y0 + n() * (y1 - y0)), w = 2 + floor(n() * 5); r(n() * W, y, w, 1, n() < .5 ? lit(a, .16) : dim(b, .1)); } };
    const rua = (y, h) => { r(0, y - 3, W, 3, '#cfc6b4'); r(0, y - 3, W, 1, '#e6decd'); r(0, y, W, h, '#5c6273'); r(0, y, W, 1, '#474c5e'); for (let i = 0; i < W * h / 40; i++) r(n() * W, y + 1 + n() * (h - 2), 2, 1, n() < .5 ? '#666c7e' : '#535969'); for (let x = -s % 17; x < W; x += E(17)) r(x, y + h / 2, E(8), 1, '#f1e3b4'); r(0, y + h, W, 3, '#cfc6b4'); r(0, y + h, W, 1, '#e6decd'); };
    const carro = (x, y, cor) => { const w = E(17), h = E(4); r(x + 1, y + 1, w - 1, 1, '#3d4152'); r(x, y - h, w, h, cor); r(x, y - h, w, 1, lit(cor, .4)); r(x + E(4), y - h - E(3), E(9), E(3), '#7ea3b8'); r(x + E(4), y - h - E(3) - 1, E(9), 1, lit(cor, .2)); r(x + E(2), y - 1, E(3), 2, '#2c3040'); r(x + w - E(5), y - 1, E(3), 2, '#2c3040'); if (q.lamp) { luz.push([x + w - 1, y - h + 1, 1, 2, '#fff2c0', 1, 6]); luz.push([x, y - h + 1, 1, 2, '#ff6b5c']); } };
    return { c, g, r, n, E, luz: cl, arvore, loja, predio, moderna, igreja, roda, poste, relva, rua, carro, sombra };
  }
  // one light: [x, y, w, h, colour, strength, radius of the glow]
  function acende(g, [x, y, w, h, cor, a = 1, R]) {
    if (R) [[R, .1], [R * .62, .13], [R * .3, .22]].forEach(([d, t]) => { g.fillStyle = `rgba(255,200,115,${t})`; for (let j = -floor(d); j <= d; j++) { const l = floor(Math.sqrt(d * d - j * j)); g.fillRect(x + 1 - l, y + 1 + j, 2 * l, 1); } });
    g.globalAlpha = a; g.fillStyle = cor; g.fillRect(x, y, w, h); if (h > 3 && a === 1) { g.fillStyle = '#fff3cf'; g.fillRect(x, y, w, 1); } g.globalAlpha = 1;
  }
  // the colours of the hour over one layer, and then its lights
  function tinge(o, q, ar) {
    const { c, g } = o; g.globalCompositeOperation = 'source-atop'; if (ar) { g.globalAlpha = ar; g.fillStyle = '#cfe0ec'; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; }
    const [m, h] = folha(c.width, c.height); h.drawImage(c, 0, 0); h.globalCompositeOperation = 'multiply'; h.fillStyle = q.tom; h.fillRect(0, 0, c.width, c.height); h.globalCompositeOperation = 'destination-in'; h.drawImage(c, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-atop';
    if (ar) { g.globalAlpha = ar * 1.5; g.fillStyle = q.nevoa; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; } g.globalCompositeOperation = 'source-over';
    if (o.luz) g.drawImage(o.luz, 0, 0);
    return c;
  }

  /* ---------- the whole view of one apartment ---------- */
  function faz([p, k, j], hora, vw, vh) {
    const q = { ...HORAS[hora] }, W = vw + 2 * FOLGA, H = vh + 2 * FOLGA, hz = round(FOLGA + vh * ((vh > vw ? .48 + p * .08 : .4 + p * .03) + .008 * k)), e = 1.12 - .055 * k, s = p * 100 + k * 9 + j * 31 + 7, anda = j * 137 + k * 23, camadas = [];
    camadas.push([ceu(W, H, hz, q), 0], [nuvens(W, hz, q, s), .03, 1.4]);
    { const [c, g, r] = folha(W, H), P = p ? [[-60, 74, .8], [40, 96, .95], [128, 70, .8], [215, 118, 1], [300, 82, .85], [392, 104, .95], [480, 72, .8], [566, 112, 1], [660, 88, .9], [760, 104, .95], [860, 78, .8], [960, 110, 1], [1060, 86, .9]] : [[-40, 20, .4], [36, 30, .5], [100, 18, .4], [700, 26, .45], [790, 38, .5], [880, 22, .4], [1000, 34, .5]], f = p ? .82 : 1; // the range, or the hills of an island far out at sea
      const picos = P.flatMap(([x, h, i]) => [[x - anda % 300, h * f, i]]); serra(g, W, hz + 2, picos, p ? .62 : 0, p ? ['#f6fafd', '#b4c8e0', '#97a5ba', '#6d7b98'] : ['#8fb09a', '#6d9088', '#8fb09a', '#6d9088']); if (p) { matinha(g, W, hz + 3, s, ['#3f6658', '#5d8a70'], 13); r(0, hz + 2, W, H, '#7fae6b'); }
      const cam = tinge({ c, g }, q, p ? .16 : .3); if (!p) mar(g, W, hz, hz + round(74 * e) + 6, q, s); camadas.push([cam, .05]); }
    const o = cidade(W, H, q, e, s), { E, n, r } = o, gira = (l, i) => l[((i % l.length) + l.length) % l.length], CASCA = ['#e9d8bd', '#c96b5c', '#7fa9b8', '#e3b461', '#8f7fb4', '#d9927a', '#86a878', '#d7dde2'], TOLDO = ['#c94f4a', '#3f8f86', '#d98a3a', '#4d6fae', '#a8527e'];
    let y = hz + (p ? 6 : round(74 * e));
    if (p) { // the park at the foot of the range, then shops, the cathedral and the avenue
      o.relva(hz + 3, y + E(52), '#8fbf74', '#74ab5e'); const lx = round(W * .5 - anda % 160 + 60), ly = y + E(13); for (let i = -E(9); i <= E(9); i++) { const m = E(58) * Math.sqrt(1 - (i / (E(9) + 1)) ** 2); r(lx - m - 2, ly + i, 2 * m + 4, 1, '#d8cba6'); r(lx - m, ly + i, 2 * m, 1, i < -E(4) ? '#5aa7c4' : '#6fbcd4'); } for (let i = 0; i < 16; i++) r(lx + (n() - .5) * E(84), ly + (n() - .5) * E(12), 5, 1, '#b5e2ec');
      for (let x = -20; x < W + 20; x += E(15)) if (abs(x - lx) > E(66)) { const a = y + n() * E(9); o.arvore(x + n() * 6, a, n() < .3 ? 'pinheiro' : n() < .2 ? 'ipe' : 'sombra', .27); }
      o.roda(lx + E(96), y + E(24)); if (W > 420) o.roda(lx - E(330), y + E(24)); y += E(50); let i = j * 3 + k, x = -E(30) - anda % 60, feita = false;
      while (x < W) { if (!feita && x > W * .3 - anda % 90) { o.igreja(x + E(10), y); x += E(70); feita = true; continue; } const t = i++; if (t % 5 === 2) x += o.predio(x, y, 4 + t % 3, gira(CASCA, t * 3), '#5b6b80', 3) + E(4); else if (t % 5 === 4) { o.arvore(x + E(12), y + 1, gira(['ipe', 'sombra'], t), .42); x += E(25); } else x += o.loja(x, y, gira(CASCA, t), gira(TOLDO, t), t) + E(3); }
    } else { // sand, the lawns of Hanami with its houses among cherry trees, and the avenue
      for (let b = 0; b < E(9); b++) for (let x = 0; x < W; x += 2) { const m = ruido(x / 26, s) * 6; if (b >= m - 2) r(x, y - 6 + b, 2, 1, b < m ? '#f3fbfb' : b < m + 4 ? '#f2e2b6' : '#e6d09a'); }
      y += E(3); o.relva(y, y + E(56), '#8cc06c', '#70a957'); const casas = []; for (let x = -E(20) - anda % 70, i = j * 2 + k; x < W; i++) { casas.push([x + E(28), i]); x += E(104) + n() * E(16); }
      for (let x = -10; x < W + 20; x += E(19)) o.arvore(x + n() * 8, y + E(5) + n() * E(6), n() < .55 ? 'cerejeira' : n() < .5 ? 'pinheiro' : 'sombra', .3); casas.forEach(([x, i]) => { o.moderna(x, y + E(34), gira(['#f4ecdc', '#ece2cf', '#dcdfe2', '#e8d5bf'], i), i); o.arvore(x + E(60), y + E(40), 'cerejeira', .46); o.arvore(x - E(34), y + E(31), i % 2 ? 'cerejeira' : 'sombra', .36); }); y += E(52);
    }
    const alt = E(17); o.rua(y + 3, alt); [0, 1, 2, 3].forEach(i => o.carro((i * 173 + anda * 3) % W, y + 3 + (i % 2 ? alt - 2 : E(8)), ['#c94f4a', '#f1efe8', '#4d7fae', '#e3b04b'][i])); for (let x = E(20) - anda % 40; x < W; x += E(58)) o.poste(round(x), y + 1); y += alt + 6; camadas.push([tinge(o, q, .1), .09]);
    // the trees and roofs right below the building, row after row down to the edge of the window
    const f = cidade(W, H, q, e, s + 5), m = p ? ['sombra', 'ipe', 'sombra', 'pinheiro', 'sombra', 'cerejeira'] : ['cerejeira', 'sombra', 'ipe', 'cerejeira', 'pinheiro', 'sombra']; f.relva(y, H, '#79b15c', '#4f8748'); let fila = 0;
    for (let b = y + E(30), t = .52; b < H + E(70); b += f.E(26 + fila * 3), t = min(.95, t + .07), fila++) { const passo = f.E(50 * t + 12); if (fila % 3 === 1) { let x = -E(20) - (anda * 3 + fila * 50) % 90, i = fila + j; while (x < W) { if (i++ % 3) { f.arvore(x + passo / 2, b, gira(m, i * 5 + fila), t); x += passo; } else x += (p ? f.loja(x, b - 4, gira(CASCA, i + fila), gira(TOLDO, i), i) : f.moderna(x + f.E(26), b - 4, gira(['#f4ecdc', '#e8d5bf', '#dcdfe2'], i), i) + f.E(26)) + f.E(6); } } else { for (let x = -passo * (fila % 2 ? .5 : 1), i = 0; x < W + passo; x += passo * (.8 + f.n() * .4), i++) f.arvore(x, b + f.n() * 8, gira(m, floor(f.n() * 6)), t * (.9 + f.n() * .2)); for (let x = E(44) + fila * 13; x < W; x += E(150)) f.poste(round(x), b + 6); } }
    camadas.push([tinge(f, q, 0), .15]); if (k > 6) camadas.push([nuvens(W, 40, { nuvem: q.nuvem }, s + 60, true), .2, 3, hz + round(58 * e) + (9 - k) * 12]);
    return camadas;
  }

  /* ---------- on the screen ---------- */
  let chave = '', larg = 0, alto = 0, feita = null, tela = null, hora = 1; const passo = v => ceil(v / 80) * 80;
  function pinta(g, cam, view, n, L, h) {
    const W = passo(view.w), H = passo(view.h), k = [L.paisagem, n, h, W, H].join('|'); if (chave !== k) { chave = k; hora = h; larg = W; alto = H; feita = faz(L.paisagem, h, W, H); tela = Casa.cv(1, 1); }
    if (tela.width !== view.w || tela.height !== view.h) { tela.width = view.w; tela.height = view.h; }
    const [, , a, b] = L.rect, [mx, my] = Casa.toScreen(n * UP + a / 2, b / 2), dx = cam.x + view.w / 2 - mx, dy = cam.y + view.h / 2 - my, t = tela.getContext('2d'), agora = calmo ? 0 : performance.now() / 1000, prende = v => max(-FOLGA + 2, min(FOLGA - 2, v)); t.imageSmoothingEnabled = false;
    // what is near slides more than what is far, and the clouds drift
    for (const [c, f, vento, y = 0] of feita) { const X = round(-FOLGA - prende(dx * f) - (larg - view.w) / 2), Y = round(-FOLGA - prende(dy * f * .5) + y); if (!vento) t.drawImage(c, X, Y); else { const u = round(agora * vento) % c.width; t.drawImage(c, X + u, Y); t.drawImage(c, X + u - c.width, Y); } }
    g.drawImage(tela, 0, 0);
  }
  function fora(g, cam, n, L) {
    if (!tela) return; const [, , a, b] = L.rect, em = (x, y, z) => { const [u, v] = Casa.toScreen(n * UP + x, y, z); return [round(u - cam.x), round(v - cam.y)]; }; g.save(); g.beginPath(); g.rect(0, 0, tela.width, tela.height);
    [[-.2, -.2, 66], [a, -.2, 66], [a + .1, 0, -12], [a + .1, b + .1, -12], [0, b + .1, -12], [-.2, b, 66]].forEach((q, i) => i ? g.lineTo(...em(...q)) : g.moveTo(...em(...q))); g.closePath(); g.clip('evenodd'); g.drawImage(tela, 0, 0); g.restore();
  }
  return { pinta, fora, faz, HORAS };
})();
