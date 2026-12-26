/* Stones, plants of the ground and street lamps, in the same hand as the trees (arvores.js, loaded before).
     Mato.em(tipo, semente, o)   a drawing for P() in a piece one tile wide; equal ones share the picture
     Mato.flores(p, w, d, cores, semente)   a flower bed w by d tiles, with a stone edge
     Mato.tora(p, a, b, r, semente, oca)    a log from point a to point b of the sheet, r pixels thick
     Mato.rochedo(p, l, o)       a pile of rocks: [x, y, half width, height, seed], from the back to the front
     Mato.cogumelo(p, x, y, h, cor)
     Mato.PEDRA, Mato.NEVE       the tones of stone and snow, for the mountains */
const Mato = (() => {
  const { Tela, R, cores, sorte, liso, acaso, lamina, madeira, capim } = Arvores.oficina, { sin, cos, max, min, round, floor, ceil, abs, sqrt, hypot, PI } = Math;
  const PEDRA = cores('2b2b3f 484b60 6a6e80 8c919b b0b4b5 d2d2c8 efede0'), AREIA = cores('3c2a33 6a4a45 957058 b8946d d3b389 e8d0a6 f7ead0'), FERRO = cores('141a26 212c38 33434d 4a5e65 6b8286 97aeab d0dcd2'), VIDRO = cores('26343e 3b505a 57717a 7b979c a3bbbb c9d8d3 eaf1ea'), LUZ = cores('8a4f22 c98330 eeb544 fad468 fde894 fff5c8 ffffff'), TERRA = cores('2b1c22 40292a 583a32 734d3e 8f6650 a98265 c5a280'), CHAPEU = cores('45162a 74202f a8332f d24f38 ea7a50 f7ab7c fcd9b4');
  const HEX = c => typeof c === 'string' ? c : '#' + (Array.isArray(c) ? c : [c & 255, c >> 8 & 255, c >> 16 & 255]).map(v => v.toString(16).padStart(2, '0')).join('');
  const BORDA = [0, 1, 2, 2, 3, 4, 5].map(i => PEDRA[i]);
  const tom = (r, t) => r[max(0, min(6, round(t)))];
  /* one rock: planes that cut each other, each with one tone, a light line where they meet */
  function rocha(s, cx, by, A, H, seed, r = PEDRA, { musgo = 0, neve = 0 } = {}) {
    const n = sorte(seed * 13 + 5), P = [[n(-.12, .12), n(-.22, .02), H]], m = 6 + floor(n() * 3), g = n() * 6.28;
    for (let i = 0; i < m; i++) { const a = g + i / m * 6.283 + n(-.25, .25), k = n(1.5, 3), d = A * n(.82, 1.04); P.push([-cos(a) * k, -sin(a) * k, d * k]); if (n() < .75) { const q = n(.45, .95), b = a + n(-.35, .35); P.push([-cos(b) * q, -sin(b) * q, H * n(.78, .95) + A * q * n(.28, .5)]); } }
    const lum = P.map(([a, b]) => { const h = hypot(a, b, 1); return .35 + 4.1 * max(0, (a * .62 + b * -.12 + .8) / h); }), qual = (u, v) => { let z = 1e9, k = 0; P.forEach(([a, b, c], i) => { const q = a * u + b * v + c; if (q < z) { z = q; k = i; } }); return [z, k]; };
    for (let v = -A * 1.1; v <= A * 1.1; v += .5) for (let u = -ceil(A * 1.1); u <= A * 1.1; u++) {
      const [z, k] = qual(u, v); if (z <= 0) continue; const viz = qual(u - 1, v)[1], cima = qual(u, v - 1.5)[1], x = floor(cx + u), y0 = floor(by + v * .5), y = floor(by + v * .5 - z), gr = liso((u + seed * 9) / 2.6, (v * .5 - z) / 2.2, seed); let t = lum[k] + (gr - .5) * .9;
      if (viz !== k && lum[viz] > lum[k] + .5 || cima !== k && lum[cima] > lum[k] + .4) t = max(t, min(5, lum[cima !== k ? cima : viz])) + .5; if (liso((u - z * .4) / 5 + seed, (v + z) / 7, seed + 3) < .13) t -= 1.3;
      let c = tom(r, min(5, t)); if (neve && z > H * (.62 - .2 * neve) + (gr - .5) * 6 && lum[k] > 2.6) c = tom(R.neve, 1.2 + lum[k] * .8); else if (musgo && z > H * .5 + (gr - .5) * 5 && liso((u + seed) / 4.5, v / 6 + seed, seed + 6) > .62 - musgo * .3) c = tom(R.musgo, lum[k] * .8 - .3 + (gr - .5) * 2);
      for (let j = y; j <= y0; j++) s.px(x, j, c); // the front covers what is behind
    }
  }
  const pe = (s, x0, x1, y, seed, frio) => capim(s, x0, x1, y, seed, frio ? R.neve.slice(1) : R.relva);
  const pedra = (seed, { k = 1, musgo = .5, neve = 0 } = {}) => { const s = new Tela(ceil(48 * k) | 1, ceil(40 * k)), x = s.w / 2, y = s.h - 8 * k, n = sorte(seed + 4), l = n() < .5 ? -1 : 1, o = { musgo, neve }; if (n() < .7) rocha(s, x - l * 9 * k, y - 3 * k, 6.5 * k, 8 * k, seed + 20, PEDRA, o); rocha(s, x + l * 1.5 * k, y - k, 11 * k, 15 * k * n(.85, 1.15), seed, PEDRA, o); rocha(s, x - l * 10 * k, y + 3 * k, 5 * k, 5.5 * k, seed + 40, PEDRA, o); pe(s, x - 17 * k, x + 17 * k, y + 5 * k, seed, neve); return [s, x, y]; };
  /* fern: arched stems with leaflets that shrink to the tip */
  function samambaia(seed) {
    const s = new Tela(57, 42), x = 28, y = 34, n = sorte(seed), r = R.mata, L = [[-2.55, 21], [-.6, 21], [-2.2, 22], [-.95, 22], [-1.85, 19], [-1.25, 19], [-2.95, 17], [-.2, 17]];
    for (const [a0, l] of L) { const a = a0 + n(-.12, .12); let X = x, Y = y, vx = cos(a), vy = sin(a); const T = vx < 0 ? 4 : 3;
      for (let i = 0; i < l; i++) { X += vx; Y += vy; vy += .062; const m = hypot(vx, vy); vx /= m; vy /= m; const w = 6.2 * sin(min(1, (i + 3) / l) * PI * .93) + .6; if (i % 2 === 0 && i > 1) for (const d of [1, -1]) { const q = lamina(X, Y, Math.atan2(vy, vx) + d * 1.12, w, .9), t = T - (d * (vx < 0 ? -1 : 1) > 0 ? 1 : 0) - (vy > .6 ? 1 : 0); q.forEach(p => s.px(p[0], p[1] + 1, r[max(0, t - 2)])); q.forEach(p => s.px(p[0], p[1], r[max(1, t)])); } s.px(X, Y, r[min(6, T + 1)]); } }
    return [s, x, y + 2];
  }
  /* cattail: long bent blades, brown heads */
  function junco(seed) {
    const s = new Tela(43, 52), x = 21, y = 46, n = sorte(seed), r = R.folha; const l = Array.from({ length: 13 }, (_, i) => [n(-9, 9), n(-3, 3), n(17, 33), n(-.3, .3), i]).sort((a, b) => a[1] - b[1]);
    for (const [dx, dy, h, q, i] of l) { const T = 2 + floor(n() * 2.6), espiga = i % 3 === 0; for (let k = 0; k < h; k++) { const u = k / h, X = x + dx + (espiga ? q * 5 : q * 18) * u * u, Y = y + dy - k + (espiga ? 0 : u * u * 4), w = espiga ? 1 : u < .7 ? 2 : 1; s.px(X, Y, r[min(6, T + (u > .6))]); if (w > 1) s.px(X + 1, Y, r[max(0, T - 1)]); }
      if (espiga) { const X = floor(x + dx + q * 5), Y = floor(y + dy - h); s.px(X, Y - 3, R.casca[5]); s.rect(X - 1, Y - 2, 3, 8, R.casca[2]); s.rect(X - 1, Y - 1, 1, 6, R.casca[4]); s.rect(X + 1, Y - 1, 1, 6, R.casca[1]); } }
    return [s, x, y];
  }
  function umCogumelo(s, x, y, h, r) { const w = max(4, round(h * .85)), t = max(3, round(h * .55)); s.rect(x - 2, y - h, 4, h, R.clara[5]); s.rect(x + 1, y - h, 1, h, R.clara[3]); s.rect(x - 2, y - 1, 4, 1, R.clara[2]); s.rect(x - w + 2, y - h - 1, w * 2 - 3, 2, R.clara[3]); s.rect(x - 2, y - h, 4, 1, R.clara[2]);
    for (let j = 0; j <= t; j++) { const q = 1 - j / t, a = round(w * sqrt(max(0, 1 - q * q)) + .4); for (let i = -a; i <= a; i++) s.px(x + i, y - h - 1 - (t - j), tom(r, 4.2 - 1.6 * (i / w) - 1.7 * (j / t))); }
    [[-.45, .55], [.3, .35], [.05, .8], [.62, .75]].forEach(([a, b], i) => { s.rect(round(x + a * w), round(y - h - 1 - t + b * t), i < 2 ? 2 : 1, i ? 1 : 2, R.clara[6]); }); }
  const TINTAS = { '#e0a04a': R.ambar, '#a06ac0': cores('2f2050 503377 7a51a4 a274c6 c49ddf e0c6ee f6ebfa') }, chapeu = k => TINTAS[k] || CHAPEU;
  const cogumelos = seed => { const s = new Tela(37, 34), n = sorte(seed); umCogumelo(s, 11, 20, 9, CHAPEU); umCogumelo(s, 26, 23, 6, R.ambar); umCogumelo(s, 16, 28, 7, CHAPEU); pe(s, 6, 31, 31, seed); return [s, 18, 25]; };
  /* flower bed: rough stones around dark soil, leaves first, then the flowers from the back to the front */
  function flores(p, w, d, cor, seed) {
    const s = new Tela(620, 500), n = sorte(seed + 1), em = (x, y, z = 0) => p.pt(x, y, z), fundo = []; p.box(.1, .1, 0, w - .2, d - .2, 3, '#40292a', '#40292a');
    for (let i = 0; i < w * d * 60; i++) { const [X, Y] = em(.15 + n() * (w - .3), .15 + n() * (d - .3), 3); s.rect(X, Y, 2, 1, TERRA[1 + floor(n() * 3)]); }
    const borda = (x0, y0, x1, y1) => { const m = round(hypot(x1 - x0, y1 - y0) * 4); for (let i = 0; i <= m; i++) { const [X, Y] = em(x0 + (x1 - x0) * i / m, y0 + (y1 - y0) * i / m); fundo.push([X, Y, i]); } };
    borda(.12, .12, w - .12, .12); borda(.12, .12, .12, d - .12); const tras = fundo.splice(0); tras.sort((a, b) => a[1] - b[1]).forEach(([X, Y], i) => rocha(s, X, Y, 2.8, 3.8, seed + i * 7, BORDA));
    const q = Array.from({ length: round(w * d * 15) }, () => [.24 + n() * (w - .48), .24 + n() * (d - .48), n(), n()]).sort((a, b) => a[0] + a[1] - b[0] - b[1]), r = R.mata;
    q.forEach(([a, b, k, c], i) => { const [X, Y] = em(a, b, 3), h = 5 + floor(k * 6); for (const o of [-2.2, -.95, -1.57]) { const f = lamina(X, Y, o + (c - .5) * .5, h * .85, 1.3); f.forEach(z => s.px(z[0] + 1, z[1], r[1])); f.forEach(z => s.px(z[0], z[1], r[o < -2 ? 4 : o > -1 ? 2 : 3])); }
      if (i % 5 === 4) return; const t = mistura(cor[floor(c * cor.length)]), x = round(X), y = round(Y - h - 1); if (k > .35) { s.rect(x - 1, y - 2, 3, 5, t[1]); s.rect(x - 2, y - 1, 5, 3, t[1]); s.rect(x - 1, y - 2, 2, 2, t[3]); s.rect(x - 2, y - 1, 2, 2, t[3]); s.rect(x + 1, y - 1, 1, 2, t[2]); s.px(x - 1, y - 2, t[4]); s.px(x, y, R.ouro[5]); } else { s.rect(x - 1, y - 1, 3, 3, t[1]); s.rect(x - 1, y - 1, 2, 2, t[3]); s.px(x, y, R.ouro[4]); } });
    borda(.12, d - .12, w - .12, d - .12); borda(w - .12, .12, w - .12, d - .12); fundo.sort((a, b) => a[1] - b[1]).forEach(([X, Y], i) => rocha(s, X, Y + 1, 2.9, 4, seed + 90 + i * 7, BORDA, { musgo: .25 })); p.g.drawImage(s.canvas(), 0, 0);
  }
  // five tones around one colour: shade to purple, light to cream
  const mistura = c => { const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), m = (q, t) => cores(v.map((a, i) => round(a + (q[i] - a) * t).toString(16).padStart(2, '0')).join(''))[0]; return [m([42, 28, 62], .65), m([52, 32, 78], .42), m([60, 40, 90], .2), m(v, 0), m([255, 246, 220], .45)]; };
  /* log: bark along the wood, rings on the cut end */
  function tora(p, a, b, r, seed, oca) {
    const s = new Tela(620, 500), n = sorte(seed), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + .3]; madeira(s, [[...a, r], [...m, r * 1.02], [...b, r]], R.casca, seed); const dx = b[0] - a[0], dy = b[1] - a[1];
    for (let i = 0; i < hypot(dx, dy) * 1.2; i++) { const u = n(.05, .85), w = n(-1, .15); const X = a[0] + dx * u, Y = a[1] + dy * u + w * r; if (liso(u * 9 + seed, w * 2, seed) > .5) { s.rect(X, Y, 2, 1, R.musgo[2 + floor(n() * 2.4)]); } }
    const rx = r * .8, ry = r * 1.02; for (let j = -ceil(ry); j <= ry; j++) for (let i = -ceil(rx); i <= rx; i++) { const q = hypot(i / rx, j / ry); if (q > 1) continue; s.px(b[0] + i, b[1] + j, q > .84 ? R.casca[2] : oca && q < .7 ? (q > .56 && i > 0 ? R.casca[1] : R.casca[0]) : (floor(q * r * .9 + liso(i / 3, j / 3, seed)) % 2 ? R.casca[5] : R.casca[4])); } p.g.drawImage(s.canvas(), 0, 0);
  }
  function toco(p, a, b, r, h, seed) { const s = new Tela(620, 500), n = sorte(seed); [[-1.35, .35], [1.3, .3], [-.5, .75], [.6, .7]].forEach(([u, v], i) => madeira(s, [[a + u * r * .5, b - h * .45, r * .45], [a + u * r * .95, b - 2 + v * r * .4, r * .3], [a + u * r * 1.35, b + v * r * .7, r * .14]], R.casca, seed + i, u > 1 ? -1 : 0)); madeira(s, [[a, b, r * 1.05], [a, b - h * .5, r * .95], [a, b - h, r]], R.casca, seed);
    for (let j = -ceil(r * .5); j <= r * .5; j++) for (let i = -ceil(r); i <= r; i++) { const q = hypot(i / r, j / (r * .5)); if (q <= 1) s.px(a + i, b - h + j, q > .86 ? R.casca[3] : floor(q * r * .5 + liso(i / 4, j / 2, seed) * 1.2) % 2 ? R.casca[6] : R.casca[5]); } Arvores.oficina.musgo(s, a - r, b - h * .7, r, h * .8, seed); p.g.drawImage(s.canvas(), 0, 0); }
  /* street lamp: stepped iron foot, fluted post with rings, a lantern of glass under a small roof */
  function poste(seed, { neve = 0, apagado = 0 } = {}) {
    const s = new Tela(35, 86), x = 17, y = 80, F = FERRO, fer = (X, Y, w, h, t = 0) => { for (let i = 0; i < w; i++) { const u = w > 1 ? i / (w - 1) : .5; s.rect(X + i, Y, 1, h, tom(F, (u < .14 ? 3.4 : u < .42 ? 4.6 : u < .66 ? 2.9 : 1.6) + t)); } s.rect(X, Y, w, 1, tom(F, 4.6 + t)); s.rect(X, Y + h - 1, w, 1, tom(F, 1 + t)); };
    for (let j = 0; j < 3; j++) s.rect(x - 7 + j, y - 1 + j, 15 - j * 2, 1, F[1]); fer(x - 7, y - 4, 15, 4); fer(x - 5, y - 8, 11, 4); fer(x - 4, y - 16, 9, 8, -.3); s.rect(x - 1, y - 14, 1, 5, F[1]); s.rect(x + 2, y - 14, 1, 5, F[1]); fer(x - 3, y - 18, 7, 3); fer(x - 2, y - 53, 4, 35, -.2); fer(x - 3, y - 30, 6, 3); fer(x - 3, y - 48, 6, 2);
    [-1, 1].forEach(l => { for (let i = 0; i < 6; i++) { const Y = round(y - 47 - (i / 5) ** 2 * 4); s.rect(x + (l < 0 ? -3 - i : 2 + i), Y, 1, 2, F[l < 0 ? 4 : 2]); } s.rect(x + (l < 0 ? -9 : 8), y - 53, 1, 3, F[3]); }); // arms that hold the lantern
    fer(x - 5, y - 56, 10, 3); for (let j = 0; j < 14; j++) { const w = 4 + floor(j * .2), Y = y - 57 - j; s.rect(x - w - 1, Y, w * 2 + 2, 1, F[1]); for (let i = -w; i < w; i++) { const d = hypot((i + 1.5) / 5, (j - 5) / 7.5); s.px(x + i, Y, apagado ? tom(VIDRO, 2.2 + j * .12 + (i < -1 ? 1.6 : 0) + (i + j === 7 || i + j === 6 ? 2 : 0) - (i > 1 ? .9 : 0)) : tom(LUZ, 5.7 - 2.7 * d - (i > 1 ? .7 : 0))); } s.px(x - 1, Y, apagado ? VIDRO[1] : tom(LUZ, 2)); s.px(x - w - 1, Y, F[4]); }
    s.rect(x - 1, y - 63, 2, 5, apagado ? VIDRO[6] : LUZ[6]); fer(x - 8, y - 73, 16, 3); fer(x - 6, y - 76, 12, 3, .2); fer(x - 4, y - 78, 8, 2, .2); fer(x - 1, y - 82, 3, 4, .6);
    if (neve) { const N = R.neve; s.rect(x - 8, y - 74, 16, 2, N[4]); s.rect(x - 6, y - 77, 12, 2, N[5]); s.rect(x - 4, y - 79, 8, 2, N[5]); s.rect(x + 2, y - 73, 5, 1, N[2]); s.px(x - 7, y - 72, N[4]); s.px(x - 3, y - 72, N[4]); s.rect(x - 7, y - 5, 15, 2, N[4]); s.rect(x - 5, y - 9, 4, 1, N[4]);
      const c = CHAPEU; [[-1, -7], [1, 1]].forEach(([l, i]) => { s.rect(x + i, y - 45, 6, 5, c[2]); s.rect(x + i + 1, y - 44, 3, 2, c[4]); s.rect(x + (l < 0 ? -5 : 2), y - 40, 3, 7, c[l < 0 ? 3 : 2]); }); s.rect(x - 2, y - 45, 4, 4, c[4]); s.rect(x - 1, y - 44, 2, 1, c[5]); }
    return [s, x, y];
  }
  function lavanda(seed) { const s = new Tela(41, 34), n = sorte(seed), L = ['#5d4a96', '#7e68bb', '#a18fd6', '#c6b8ec'].map(c => cores(c.slice(1))[0]); Array.from({ length: 34 }, () => [n(-13, 13), n(-4, 4), n(9, 17), n(-.3, .3), n()]).sort((a, b) => a[1] - b[1]).forEach(([dx, dy, h, q, k]) => { for (let j = 0; j < h; j++) { const X = 20 + dx + q * j, Y = 28 + dy - j; if (k < .55 && j > h * .5) { s.rect(X, Y, 2, 1, L[min(3, floor((j / h - .5) * 5) + (k < .2))]); } else s.px(X, Y, R.relva[1 + floor(k * 3)]); } }); return [s, 20, 28]; }
  /* bamboo: jointed canes and hanging leaves */
  function bambu(seed) { const s = new Tela(57, 78), x = 28, y = 72, n = sorte(seed), r = R.folha; for (let i = 0; i < 8; i++) { const u = -13 + i * 3.6 + n(-1, 1), h = 40 + n() * 25, v = i % 2 * 4, q = n(-.07, .07), t = i % 2 ? 4 : 3; for (let z = 0; z < h; z++) { const X = floor(x + u + q * z), Y = y - v - z, no = z % 9 === 0; s.px(X, Y, r[no ? 6 : min(6, t + 1)]); s.px(X + 1, Y, r[no ? 5 : t]); s.px(X + 2, Y, r[no ? 2 : t - 2]); }
      for (let j = 0; j < 5; j++) { const z = h - 2 - j * 7, X = x + u + q * z, l = j % 2 ? 1 : -1; for (const o of [.35, .8]) { const f = lamina(X + 1, y - v - z, l > 0 ? o : PI - o, 9, 1.4); f.forEach(p => s.px(p[0], p[1] + 1, r[1])); f.forEach(p => s.px(p[0], p[1], r[l < 0 ? 4 : 3])); } } } return [s, x, y]; }
  const TIPOS = { pedra, samambaia, junco, cogumelos, poste, bambu, lavanda }, VARIA = { pedra: 7, samambaia: 4, junco: 4, cogumelos: 1, poste: 1, bambu: 4, lavanda: 4 }, prontas = {};
  const uma = (tipo, seed, o) => { const v = abs(floor(seed)) % VARIA[tipo] + 1, id = tipo + v + JSON.stringify(o); return prontas[id] ||= (([s, x, y]) => [s.canvas(), round(x), round(y)])(TIPOS[tipo](v, o)); };
  const em = (tipo, seed = 1, o = {}) => Object.assign(p => { const [a, b] = p.pt(.5, .5).map(round), [c, x, y] = uma(tipo, seed, o); p.g.drawImage(c, a - x, b - y + 1); }, { chave: 'm' + tipo + abs(floor(seed)) % VARIA[tipo] + JSON.stringify(o) });
  const rochedo = (p, l, o = {}) => { const s = new Tela(620, 500); l.forEach(([x, y, a, h, k]) => rocha(s, x, y, a, h, k, o.areia ? AREIA : PEDRA, o)); p.g.drawImage(s.canvas(), 0, 0); };
  const cogumelo = (p, x, y, h, k) => { const [a, b] = p.pt(x, y).map(round), s = new Tela(40, 40); umCogumelo(s, 20, 34, h, chapeu(k)); p.g.drawImage(s.canvas(), a - 20, b - 34); };
  // light around a lantern, added over the dark of the night
  let luzinha; const brilho = () => { if (!luzinha) { luzinha = Casa.cv(96, 96); const g = luzinha.getContext('2d'); for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) { const d = hypot(x - 47.5, y - 47.5), v = abs(x - 47.5) < 5 && abs(y - 47.5) < 8 ? .6 : [.34, .25, .19, .14, .1, .07, .045, .025][floor(d / 6)] || 0; if (v) { g.fillStyle = `rgba(255,190,96,${v})`; g.fillRect(x, y, 1, 1); } } } return luzinha; };
  // the lamp as an item: lit from the end of the afternoon on, glass and iron only by day
  const lampiao = (o = {}) => on => [Casa.kit.P([.38, .38, 0, .24, .24, 82], em('poste', 1, on === 'dia' ? { ...o, apagado: 1 } : o))], LAMPIAO = { luz: 64, mostra: J => J.hora !== 'Noite' && J.hora !== 'Tardezinha' && 'dia' };
  return { lampiao, LAMPIAO, brilho, em, flores, tora, toco, rochedo, cogumelo, PEDRA: PEDRA.map(HEX), NEVE: R.neve.map(HEX) };
})();
