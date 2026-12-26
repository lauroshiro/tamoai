/* The sea of the game, drawn by code: a swell in five tones that goes under the edge of the land, shallow water over it, and breakers along the beach.
     Mar.cor(f, X, Y)           colour of the shallow water f tiles away from the land, see-through, or null where only the open sea shows
     Mar.doce(f, X, Y)          the same for the pond and the rivers, f tiles from the bank
     Mar.pinta(g, X, Y, w, h, t)   the open sea in a view of w by h pixels with its corner at X, Y; t in milliseconds
     Mar.ondas(g, X, Y, w, h, t)   the breakers of the beach, over the ground; t null keeps them still
     Mar.corrente(g, X, Y, w, h, t)   the glints that go down the rivers
     Mar.FUNDO                  the plain colour of the deep, for maps */
const Mar = (() => {
  const { sin, cos, PI, floor, round, max, min } = Math, W = 256, H = 128, N = 20, TOM = ['#256b8c', '#2b7898', '#3286a5', '#419ab4', '#69b7c6'], FUNDO = '#2b7898', G4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const trama = (x, y) => (G4[(floor(y) & 3) * 4 + (floor(x) & 3)] + .5) / 16, acaso = (a, b) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); };
  // plane waves that close on the sheet and on the loop: [turns across, turns down, turns in time, height, phase]
  const VAGAS = [[1, 3, 1, 1, 0], [2, 4, 1, .8, 2.1], [-1, 4, 1, .7, 4.4], [3, 6, 2, .5, 1.2], [-3, 7, 2, .45, 5.1], [5, 9, 2, .34, 3.3], [-6, 11, 3, .3, .7], [8, 5, 2, .22, 2.6]], folhas = [];
  function folha(k) {
    if (folhas[k]) return folhas[k]; const c = Casa.cv(W, H), g = c.getContext('2d'), m = g.createImageData(W, H), d = new Uint32Array(m.data.buffer), T = TOM.map(q => (255 << 24 | parseInt(q.slice(5, 7), 16) << 16 | parseInt(q.slice(3, 5), 16) << 8 | parseInt(q.slice(1, 3), 16)) >>> 0), S = Float32Array.from({ length: 1024 }, (_, i) => sin(i / 512 * PI));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let a = 0; for (const [u, v, w, h, f] of VAGAS) a += h * S[floor((u * x / W + v * y / H + w * k / N) * 1024 + f * 163 + 8192) & 1023]; const q = a + (trama(x, y) - .5) * .5; d[y * W + x] = T[a > 2.35 ? 4 : q > 1.45 ? 3 : q > .1 ? 2 : q > -1.5 ? 1 : 0]; }
    g.putImageData(m, 0, 0); return folhas[k] = c;
  }
  function pinta(g, X, Y, w, h, t) { const c = folha(floor(t / 170) % N); for (let i = floor(X / W); i * W < X + w; i++) for (let j = floor(Y / H); j * H < Y + h; j++) g.drawImage(c, i * W - X, j * H - Y); }
  // from the sand to the deep; the last two digits are how much it covers
  const RASO = ['#c3efe0e6', '#94dfd6d9', '#6accced0', '#52b7c3b8', '#419fb58c', '#3a90ab50'], FIM = [.35, 1, 1.9, 3, 4.1, 5.2];
  function cor(f, X, Y) { const q = f + (trama((X - Y) * 16 + 4096, (X + Y) * 8 + 4096) - .5) * .55 + (sin(X * 1.3 + sin(Y * 1.9)) + sin(X * .47 - Y * .8)) * .16, i = FIM.findIndex(v => q < v); return i < 0 ? null : RASO[i]; }
  // still water, greener and calmer: the pond, the brook, the rivers. It never ends, so the swell only shows through
  const DOCE = ['#dcf1e4', '#8fd3c8e6', '#62b9b8dc', '#459fabd0', '#358a9ec4', '#2b7890b8'], ATE = [.13, .42, .95, 1.8, 3, 99];
  function doce(f, X, Y) { if (f < ATE[0]) return DOCE[0]; const q = max(ATE[0], f + (trama((X - Y) * 16 + 4096, (X + Y) * 8 + 4096) - .5) * .4 * min(1, f) + (sin(X * 1.3 + sin(Y * 1.9)) + sin(X * .7 - Y * 1.1)) * .1 * min(1, f)); return DOCE[ATE.findIndex(v => q < v)] || DOCE[1]; }
  /* the line of the water for every column of pixels: linha[sx] is the row where the sand of the seafront ends */
  let linha = null, x0 = 0, pe = null; const SUL = 40;
  function mede() { const a = (-26 - 56) * 16, b = (174 - 52) * 16; x0 = a; linha = new Float32Array(b - a); pe = new Float32Array(b - a); for (let i = 0; i < b - a; i++) { let y = SUL + 14; for (let k = 0; k < 12; k++) y = SUL + Terras.mar((i + a) / 16 + y); linha[i] = ((i + a) / 16 + 2 * y) * 8; pe[i] = (i + a) / 16 + y; } }
  const ESP = [['#ffffff', []], ['#d9f6f0', []], ['#a5e2dc', []]], CICLO = 5200;
  function ondas(g, X, Y, w, h, t) {
    if (!linha) mede(); const n = linha.length, perto = sx => { const y = linha[max(0, min(n - 1, round(sx - x0)))]; return y > Y - 130 && y < Y + h + 130; }; let viu = false;
    if (!Array.from({ length: 9 }, (_, i) => X - 80 + (w + 160) * i / 8).some(perto)) return; const L = ESP.map(() => new Path2D()); // no beach in sight
    for (let v = 0; v < 3; v++) { // three breakers, one after the other; each comes in, climbs the sand and thins away
      const e0 = t === null ? [.3, .55, .8][v] : (t / CICLO + v / 3) % 1;
      for (let sx = max(floor(X) - 80, x0); sx < X + w + 80; sx++) {
        const i = sx - x0; if (i >= n) break; const wx = pe[i]; if (wx < -26 || wx > 174) continue;
        const e = e0 + sin(wx * .37 + v * 2) * .035 + sin(wx * .11 + v) * .05; if (e < 0 || e > 1) continue; // it does not reach the sand all at once
        const vem = e < .72, o = vem ? 3.4 - 3.75 * (e / .72) ** .9 : -.35 + (e - .72) / .28 * .5, som = (vem ? min(1, e * 4) : 1 - (e - .72) / .28) * min(1, (wx + 26) / 3, (174 - wx) / 3), r = sin(sx * .21 + v * 9) + sin(sx * .083 + v) + acaso(sx >> 1, v) * .9;
        const px = sx - round(o * 16), py = round(linha[i] + o * 8 + r * .8); if (px < X - 1 || px > X + w || py < Y - 24 || py > Y + h) continue; viu = true;
        const g1 = round((vem ? 1 + 2.4 * (e / .72) : 2) * som + (r > .9 ? 1 : 0)), a = px - X, b = py - Y; if (g1 < 1) continue; if (som < .5 && acaso(sx >> 2, v + 7) > som * 2) continue;
        L[0].rect(a, b, 1, g1); if (vem && e > .2) L[2].rect(a, b - 2, 1, 1); // the lit back of the wave
        const renda = vem ? 5 * (e / .72) : 9 * som, z = acaso(sx >> 1, 3 + v), z2 = acaso(sx >> 2, 5 + v); if (z < .62) L[1].rect(a, b + g1, 1, max(1, round(renda * z * .7))); if (e > .4 && z2 > .5) L[1].rect(a, b + g1 + 3 + round(z * renda), 1, 1); if (e > .5 && z2 < .3) L[2].rect(a, b + g1 + 5 + round(z2 * 14), 1, 2);
      }
    }
    if (viu) [2, 1, 0].forEach(i => { g.fillStyle = ESP[i][0]; g.fill(L[i]); });
  }
  /* the current: short glints that go down every river, from the spring to the mouth, always inside the bed */
  let fios = null;
  function nasce() {
    const L = []; let c = null; Terras.RIOS.forEach(([p, q]) => { if (!c || c.at(-1)[0] !== p[0] || c.at(-1)[1] !== p[1]) L.push(c = [p]); c.push(q); });
    fios = L.map(l => { const s = [0]; l.slice(1).forEach((q, i) => s.push(s[i] + Math.hypot(q[0] - l[i][0], q[1] - l[i][1]))); return { l, s, n: floor(s.at(-1) * 1.5) }; });
  }
  function corrente(g, X, Y, w, h, t) {
    if (!fios) nasce(); g.fillStyle = '#b9e8e4';
    fios.forEach(({ l, s, n }, f) => { const T = s.at(-1); for (let k = 0; k < n; k++) {
      const r = acaso(k, f + 1), at = (k / n * T + t / 1000 * (.7 + r * .25)) % T, lado = acaso(k, f + 9) * 1.5 - .75, fio = 3 + floor(acaso(k, f + 5) * 7);
      for (let i = 0; i < fio; i++) { // each glint bends with the bank
        const q = at - i * .09; if (q < 0) break; let j = 1; while (j < s.length - 1 && s[j] < q) j++; const u = (q - s[j - 1]) / (s[j] - s[j - 1]), a = l[j - 1], b = l[j], m = s[j] - s[j - 1], R = (a[2] + (b[2] - a[2]) * u) * lado, x = a[0] + (b[0] - a[0]) * u - (b[1] - a[1]) / m * R, y = a[1] + (b[1] - a[1]) * u + (b[0] - a[0]) / m * R, px = round((x - y) * 16 - X), py = round((x + y) * 8 - Y);
        if (px < 0 || py < 0 || px > w || py > h) break; if (Terras.rio(x, y) > -.25 || Terras.seco(x, y)) continue; g.fillRect(px, py, 2, 1);
      } } });
  }
  return { cor, doce, pinta, ondas, corrente, FUNDO };
})();
