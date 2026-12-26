/* Roofs and side walls of every shop and public building.
   Telhados.corpo(p, o, w, d)  draws the whole body with a pen of casa.js: o = { id, h, cor, teto, x0, W, fundo }.
   A building cut by the border of an island is drawn in parts: W is its full width, x0 where this part starts, fundo its depth.
   Each building has a line in CARA: the roof (forma), what covers it (pele), the side wall (lado) and what stands on top (em).
   Local axes as in casa.js: the front is at y = D, the side that shows is x = W. */
const Telhados = (() => {
  const { INK, mix, art, seeded } = Casa.kit;
  const FRIO = '#2b2a4e', SOL = '#ffeec4', dk = (c, t) => mix(c, FRIO, t), lt = (c, t) => mix(c, SOL, t);
  const ramp = c => [dk(c, .52), dk(c, .34), dk(c, .17), c, lt(c, .2), lt(c, .42)]; // cool shadows, warm light
  const num = c => 255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16);
  const acaso = (a, b, s = 0) => { let v = Math.imul(a * 374761393 + b * 668265263 + s * 1274126177 | 0, 1103515245); v = Math.imul(v ^ v >>> 13, 1274126177); return ((v ^ v >>> 16) >>> 0) / 4294967296; };
  const f = (v, m) => ((v % m) + m) % m, lim = (v, a, b) => v < a ? a : v > b ? b : v;

  /* ---------- coverings: (a, b) = pixels along the eave and down the slope; they answer a step of the ramp, 0 to 5 ---------- */
  const PELES = {
    // round clay tiles
    colonial: (a, b) => { const l = Math.floor(b / 7), y = f(b, 7), c = Math.floor(a / 6), x = Math.floor(f(a, 6)), q = acaso(c, l, 1), v = [1, 2, 4, 4, 3, 2][x]; if (y > 5.9) return x === 0 || x === 5 ? 0 : 1; if (y < 1 && x > 1 && x < 5) return 5; return lim(v + (q > .86 ? 1 : q < .2 ? -1 : 0), 0, 5); },
    // flat slates, each row shifted by half a slate
    ardosia: (a, b) => { const l = Math.floor(b / 6), y = f(b, 6), u = a + (l % 2 ? 5 : 0), c = Math.floor(u / 9), x = f(u, 9), q = acaso(c, l, 2); if (y > 4.9) return 1; if (x < 1) return 1; return (q > .8 ? 4 : q < .22 ? 2 : 3) + (y < 1 && q > .4 ? 1 : 0); },
    // fish scales
    escama: (a, b) => { const l = Math.floor(b / 6), y = f(b, 6), u = a + (l % 2 ? 4 : 0), x = f(u, 8) - 3.5, q = acaso(Math.floor(u / 8), l, 3), e = 5.4 - x * x * .3; if (y > e) return y > e + 1.4 ? 2 : 0; if (y > e - 1.3) return 4; return q > .75 ? 4 : q < .2 ? 2 : 3; },
    // standing seam metal
    chapa: (a, b) => { const x = f(a, 11), c = Math.floor(a / 11); if (x < 1) return 5; if (x < 2) return 1; const q = acaso(c, 0, 4); return (q > .7 ? 4 : 3) - (x > 9 ? 1 : 0) - (acaso(a | 0, Math.floor(b / 9), 5) > .93 ? 1 : 0); },
    // dark japanese tiles: round ribs over flat pans
    kawara: (a, b) => { const x = f(a, 9), y = f(b, 6); if (x < 4) return x < 1 ? 1 : x < 2 ? 4 : x < 3 ? 5 : 3; return y > 4.9 ? 0 : y > 3.9 ? 2 : x > 7 ? 1 : 2; },
    // gravel over tar
    brita: (a, b) => { const q = acaso(a | 0, b | 0, 6), m = acaso(a >> 4, b >> 3, 7); return q > .93 ? 5 : q > .8 ? 4 : q < .1 ? 2 : m > .82 ? 2 : 3; },
    // rolls of roofing felt, with a few stains
    manta: (a, b) => { const y = f(b, 13), l = Math.floor(b / 13); if (y < 1) return 1; if (y < 2) return 4; if (f(a + l * 37, 74) < 1) return 2; return acaso(a >> 3, b >> 2, 8) > .9 ? 2 : acaso(a | 0, b | 0, 9) > .97 ? 4 : 3; },
    // wooden deck
    deck: (a, b) => { const y = f(b, 5), l = Math.floor(b / 5); if (y < 1) return 1; if (f(a + l * 23, 48) < 1) return 1; const q = acaso(l, Math.floor((a + l * 23) / 48), 10); return (q > .7 ? 4 : q < .25 ? 2 : 3) + (acaso(a >> 2, b | 0, 11) > .9 ? -1 : 0); },
    // living roof
    jardim: (a, b) => { const q = acaso(a | 0, b | 0, 12), m = acaso(a >> 3, b >> 2, 13); return q > .95 ? 5 : m > .7 ? (q > .5 ? 4 : 3) : m < .25 ? (q > .5 ? 2 : 1) : q > .8 ? 4 : q < .15 ? 2 : 3; },
    // glass in a metal grid
    vidro: (a, b) => f(a, 12) < 1 || f(b, 12) < 1 ? 0 : f(a + b, 40) < 7 ? 5 : f(a + b, 40) < 10 ? 4 : 3
  };

  // fills the parallelogram O + s.U + t.V pixel by pixel. fn(a, b, s, t, x, y, z) answers a packed colour, or 0 for nothing
  function plano(p, O, U, V, fn) {
    const o = p.pt(...O), at = v => { const q = p.pt(O[0] + v[0], O[1] + v[1], O[2] + v[2]); return [q[0] - o[0], q[1] - o[1]]; }, [ux, uy] = at(U), [vx, vy] = at(V), D = ux * vy - uy * vx; if (Math.abs(D) < 1) return;
    const X = [0, ux, vx, ux + vx], Y = [0, uy, vy, uy + vy], x0 = Math.floor(o[0] + Math.min(...X)), y0 = Math.floor(o[1] + Math.min(...Y)), w = Math.ceil(o[0] + Math.max(...X)) - x0 + 1, h = Math.ceil(o[1] + Math.max(...Y)) - y0 + 1;
    const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), q = new Uint32Array(im.data.buffer), la = Math.max(Math.abs(ux), Math.abs(uy)), lb = Math.max(Math.abs(vx), Math.abs(vy));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = x0 + i + .5 - o[0], y = y0 + j + .5 - o[1], s = (x * vy - y * vx) / D, t = (ux * y - uy * x) / D; if (s < 0 || t < 0 || s >= 1 || t >= 1) continue;
      const k = fn(s * la, t * lb, s, t, O[0] + s * U[0] + t * V[0]); if (k) q[j * w + i] = k;
    }
    g.putImageData(im, 0, 0); p.g.drawImage(c, x0, y0);
  }

  /* ---------- side walls: r(x, y, w, h, colour), y from the top ---------- */
  const PAREDES = {
    reboco: (r, w, h, c, n) => { r(0, 0, w, h, c); for (let i = 0; i < w * h / 90; i++) r(n() * w | 0, n() * h | 0, 2 + n() * 5 | 0, 1, n() < .5 ? dk(c, .07) : lt(c, .12));
      for (let k = 0; k < 2; k++) { const x = 6 + n() * (w - 26) | 0, y = h * (.35 + n() * .5) | 0; for (let j = 0; j < 4; j++) { const a = [3, 0, 1, 4][j]; for (let i = a; i < 15 - a; i += 6) { r(x + i, y + j * 4, 5, 3, '#a8604a'); r(x + i, y + j * 4 + 2, 5, 1, '#8a4a3e'); } } } }, // a few bare bricks
    tijolo: (r, w, h, c, n) => { r(0, 0, w, h, dk(c, .3)); for (let y = 0, l = 0; y < h; y += 5, l++) for (let x = l % 2 ? -5 : 0; x < w; x += 10) { const q = n(), k = q > .82 ? lt(c, .16) : q < .2 ? dk(c, .16) : c; r(Math.max(0, x), y, x < 0 ? 4 : Math.min(9, w - x), 4, k); r(Math.max(0, x), y + 3, x < 0 ? 4 : Math.min(9, w - x), 1, dk(k, .12)); } },
    ripas: (r, w, h, c, n) => { for (let x = 0; x < w; x += 7) { const q = n(), k = q > .7 ? lt(c, .1) : q < .3 ? dk(c, .1) : c; r(x, 0, 7, h, k); r(x, 0, 1, h, dk(c, .34)); r(x + 1, 0, 1, h, lt(k, .16)); for (let i = 0; i < h / 22; i++) r(x + 2 + (n() * 4 | 0), n() * h | 0, 1, 5 + n() * 12 | 0, dk(k, .13)); } },
    pedra: (r, w, h, c, n) => { r(0, 0, w, h, dk(c, .22)); for (let y = 0, l = 0; y < h; y += 9, l++) for (let x = l % 2 ? -9 : 0; x < w; x += 18) { const q = n(), k = q > .75 ? lt(c, .2) : q < .25 ? dk(c, .09) : c, a = Math.max(0, x), b = Math.min(w, x + 17); r(a, y, b - a, 8, k); r(a, y, b - a, 1, lt(k, .25)); r(a, y + 7, b - a, 1, dk(k, .1)); } },
    placas: (r, w, h, c, n) => { r(0, 0, w, h, c); for (let y = 0; y < h; y += 20) for (let x = 0; x < w; x += 24) { const k = n() < .3 ? lt(c, .08) : n() < .3 ? dk(c, .07) : c; r(x, y, 24, 20, k); r(x, y, 24, 1, dk(c, .26)); r(x, y + 1, 24, 1, lt(c, .16)); r(x, y, 1, 20, dk(c, .26)); r(x + 2, y + 3, 1, 1, dk(c, .3)); r(x + 21, y + 3, 1, 1, dk(c, .3)); } },
    onda: (r, w, h, c, n) => { for (let x = 0; x < w; x += 4) { r(x, 0, 1, h, dk(c, .24)); r(x + 1, 0, 1, h, c); r(x + 2, 0, 1, h, lt(c, .2)); r(x + 3, 0, 1, h, dk(c, .08)); } for (let y = 24; y < h; y += 30) r(0, y, w, 1, dk(c, .34)); for (let i = 0; i < 5; i++) r(n() * w | 0, 24 + n() * (h - 40) | 0, 1, 6 + n() * 14 | 0, '#8a5a44'); }
  };
  // real windows: deep frame, sill, cold glass with the sky on it. t: 'reta', 'arco', 'larga', 'redonda', 'veneziana'
  const janela = (r, x, y, w, h, t, pau, v = 0) => {
    const D = dk(pau, .45), arc = t === 'arco' ? w / 2 | 0 : 0, meia = j => j < arc ? Math.round(w / 2 * Math.sqrt(1 - ((arc - j) / arc) ** 2)) : w / 2, G = v ? ['#a8763f', '#e3ab58', '#ffd98a'] : ['#33485f', '#4a6a80', '#86aab4'];
    for (let j = -2; j < h + 2; j++) { const l = arc ? meia(lim(j + 1, 1, h)) + 2 : w / 2 + 2; r(x + w / 2 - l, y + j, l * 2, 1, j < 0 && !arc ? lt(pau, .25) : pau); }
    for (let j = 0; j < h; j++) { const l = meia(j + (arc ? 1 : 0)); r(x + w / 2 - l, y + j, l * 2, 1, j < 3 + arc * .5 ? dk(G[0], .35) : j < h * .55 ? G[0] : G[1]); }
    for (let j = 0; j < h - 6; j++) { const a = x + w - 4 - (j >> 1); if (a > x + 1) r(a - 3, y + 4 + j, 2, 1, G[2]); }
    r(x + (w >> 1) - 1, y, 2, h, pau); r(x + (w >> 1) + 1, y + 1, 1, h - 1, D); for (let j = Math.max(9, arc); j < h - 4; j += 11) { r(x, y + j, w, 1, pau); r(x, y + j + 1, w, 1, D); }
    r(x - 4, y + h + 1, w + 8, 3, lt(pau, .35)); r(x - 4, y + h + 4, w + 8, 1, D); r(x - 2, y + h + 5, w + 4, 1, 'rgba(43,42,78,.25)');
    if (t === 'veneziana') [x - 10, x + w + 3].forEach(a => { r(a, y - 1, 7, h + 2, D); r(a, y - 1, 6, h + 1, pau); for (let j = 1; j < h - 1; j += 3) r(a + 1, y + j, 4, 1, D); });
  };
  const hera = (r, x, topo, h, n, larga = 15) => { for (let i = 0; i < 240; i++) { const j = n(), y = topo + (1 - j * j) * (h - topo - 2), a = x + (n() + n() - 1) * larga * (.35 + (y - topo) / (h - topo) * .7); if (a < 0) continue; const k = ['#24503f', '#2f6a45', '#468a4a', '#79ab52'][Math.min(3, n() * 3.4 | 0)]; r(a | 0, y | 0, 3, 2, k); r((a | 0) + 1, (y | 0) + 2, 1, 1, '#24503f'); } };
  const cano = (r, x, h, c) => { r(x, 0, 3, h - 3, c); r(x, 0, 1, h - 3, lt(c, .35)); r(x + 2, 0, 1, h - 3, dk(c, .35)); for (let y = 12; y < h; y += 26) r(x - 1, y, 5, 2, dk(c, .3)); r(x - 3, h - 5, 5, 3, dk(c, .15)); };
  const lampada = (r, x, y) => { r(x, y - 2, 5, 2, '#2f3440'); r(x - 1, y, 7, 1, '#2f3440'); r(x, y + 1, 5, 5, '#ffd77a'); r(x + 1, y + 2, 2, 2, '#fff6d0'); r(x, y + 6, 5, 1, '#2f3440'); };

  // the side of the building, up to z(y): the gable, or a straight line
  function lado(p, o, W, D, sobe, k) {
    const h = o.h, alto = Math.ceil(Math.max(0, ...Array.from({ length: 33 }, (_, i) => sobe(i / 32)))), w = D * 16, H = h + alto, n = seeded(o.id.length * 97 + h * 13 + 7); for (let i = 0; i < 5; i++) n();
    const c = dk(k.cor || o.cor, .1), pau = k.pau || '#d9ccb2', t = k.janela || 'reta';
    const c0 = art(w, H, (r, g) => {
      PAREDES[k.lado || 'reboco'](r, w, H, c, n);
      const base = k.base || '#8d8579'; r(0, H - 12, w, 12, dk(base, .18)); for (let x = 0; x < w; x += 13) { r(x, H - 11, 12, 10, n() < .4 ? dk(base, .08) : base); r(x, H - 11, 12, 1, lt(base, .25)); } r(0, H - 13, w, 1, dk(c, .4));
      const J = [[w * .2 | 0, 18], [w * .62 | 0, 18]], y = H - Math.min(62, h * .66 | 0), a = t === 'larga' ? 0 : 1;
      if (a) J.forEach(([x, l], i) => janela(r, x, y, l, 28, t, pau, k.acesa === i)); else janela(r, w * .18 | 0, y + 4, w * .62 | 0, 20, t, pau, k.acesa === 0);
      if (h > 88) { r(0, y - 10, w, 3, lt(c, .3)); r(0, y - 7, w, 1, dk(c, .3)); }
      if (alto > 14) { const m = w / 2 | 0, Y = alto + 1; r(m - 6, Y - 6, 12, 12, pau); r(m - 5, Y - 5, 10, 10, '#33485f'); r(m - 5, Y - 5, 10, 3, dk('#33485f', .4)); r(m - 1, Y - 5, 1, 10, pau); r(m - 5, Y, 10, 1, pau); r(m - 7, Y + 6, 14, 2, lt(pau, .3)); }
      (k.enfeite || []).forEach(e => e === 'hera' ? hera(r, w - 12, H - h * .8, H, n) : e === 'cano' ? cano(r, 5, H, '#7d8590') : e === 'lampada' ? lampada(r, (w >> 1) + 1, y - 2) : e(r, w, H, y, n));
      for (let x = 0; x < 3; x++) r(x, 0, 1, H, `rgba(255,238,196,${.24 - x * .07})`); // light on the corner
      for (let i = 0; i < 5; i++) for (let x = 0; x < w; x++) { const z = alto - Math.round(sobe(x / w)); r(x, z + i, 1, 1, `rgba(43,42,78,${.42 - i * .07})`); } // shade of the eaves
      for (let x = 0; x < w; x++) g.clearRect(x, 0, 1, Math.max(0, alto - Math.round(sobe((x + .5) / w))));
    }); p.decal([W, 0, H], 'x', c0);
  }

  /* ---------- things on the roofs ---------- */
  const EM = {
    chamine: (p, x, y, z, a = 26, c = '#9a5442') => { p.box(x, y, z, .8, .8, a, c, '#2a1d22'); const [X, Y] = p.pt(x, y + .8, z), n = seeded(a * 31 + 5); for (let j = 3, l = 0; j < a - 3; j += 4, l++) for (let i = 0; i < 12; i++) { const yy = Y - j + (i >> 1); p.px(X + i, yy, 1, 1, dk(c, .3)); p.px(X + 24 - i, yy, 1, 1, dk(c, .5)); if ((i + l * 3) % 6 === 2) { p.px(X + i, yy + 1, 1, 3, dk(c, .3)); p.px(X + 24 - i, yy + 1, 1, 3, dk(c, .5)); } } p.box(x - .1, y - .1, z + a, 1, 1, 4, dk(c, .1), '#2a1d22'); p.box(x + .15, y + .15, z + a + 4, .5, .5, 5, '#b5714f', '#1d1519'); },
    ar: (p, x, y, z) => { p.box(x + .05, y + .05, z, 1.3, 1, 2, '#4a4f5c'); p.box(x, y, z + 2, 1.4, 1.1, 11, '#aeb4b8', '#d5d8d5'); const [X, Y] = p.pt(x + .7, y + .55, z + 13); p.oval(X, Y, 9, 5, '#6d7480'); p.oval(X, Y, 8, 4, '#3c4250'); p.px(X - 7, Y, 14, 1, '#8d949e'); p.px(X - 1, Y - 4, 2, 8, '#8d949e'); p.px(X - 2, Y - 1, 4, 2, '#c3c7cc'); const [a, b] = p.pt(x, y + 1.1, z + 12); for (let j = 1; j < 9; j += 2) for (let i = 3; i < 19; i++) p.px(a + i, b + j + (i >> 1), 1, 1, '#717886'); },
    duto: (p, x, y, z, l) => { for (let i = .4; i < l; i += 1.6) p.box(x + i, y + .1, z, .12, .5, 5, '#4a4f5c'); p.box(x, y, z + 5, l, .7, 8, '#98a0a6', '#c5cac9'); for (let i = 0; i < l; i += .8) p.quad([[x + i, y + .71, z + 5], [x + i + .06, y + .71, z + 5], [x + i + .06, y + .71, z + 13], [x + i, y + .71, z + 13]], '#717886'); for (let i = .8; i < l; i += .8) p.flat(x + i, y, .06, .7, z + 13, '#98a0a6'); p.box(x + l - .7, y, z, .7, .7, 13, '#8a9198', '#c5cac9'); },
    exaustor: (p, x, y, z) => { const [X, Y] = p.pt(x, y, z); p.px(X - 3, Y - 6, 6, 6, '#7d8590'); p.oval(X, Y - 9, 6, 5, '#59606c'); for (let i = -5; i < 6; i += 2) p.px(X + i, Y - 12 + Math.abs(i >> 1), 1, 7 - Math.abs(i), i < 0 ? '#e1e4e0' : '#9aa1a8'); p.px(X - 2, Y - 14, 4, 1, '#e1e4e0'); },
    // four faces of glass
    piramide: (p, x, y, z, w = 2.4, d = 2, a = 16) => { p.box(x - .1, y - .1, z, w + .2, d + .2, 3, '#4a4f5c', '#5d6470'); const T = [x + w / 2, y + d / 2, z + a + 3], q = (A, B, c) => p.quad([A, B, T, T], c), z3 = z + 3; q([x, y, z3], [x + w, y, z3], '#6f98a8'); q([x, y, z3], [x, y + d, z3], '#cfe7e4'); q([x, y + d, z3], [x + w, y + d, z3], '#8fbfc8'); q([x + w, y, z3], [x + w, y + d, z3], '#53788c'); const s = p.pt(...T), risco = (a, b, c) => { const n = Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1])) | 0; for (let i = 0; i <= n; i++) p.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 1, 1, c); };
      [[x, y + d], [x + w, y + d], [x + w, y], [x + w / 2, y + d], [x + w, y + d / 2]].forEach(([a, b]) => risco(p.pt(a, b, z3), s, '#e8ece6')); const m = v => [v[0] + (T[0] - v[0]) * .45, v[1] + (T[1] - v[1]) * .45, z3 + a * .45]; risco(p.pt(...m([x, y + d])), p.pt(...m([x + w, y + d])), '#e8ece6'); risco(p.pt(...m([x + w, y + d])), p.pt(...m([x + w, y])), '#b9c6c6'); },
    // solar panels leaning to the front
    solar: (p, x, y, z, n = 3) => { for (let i = 0; i < n; i++) { const a = x + i * 1.25; p.quad([[a, y, z + 12], [a, y + 1.5, z + 3], [a, y + 1.5, z], [a, y, z]], '#4a4f5c'); p.quad([[a + 1.15, y, z + 12], [a + 1.15, y + 1.5, z + 3], [a + 1.15, y + 1.5, z], [a + 1.15, y, z]], '#3c4250'); plano(p, [a, y, z + 12], [1.15, 0, 0], [0, 1.5, -9], (u, v, s, t) => num(s < .06 || t < .04 || s > .95 || t > .96 ? '#c3c9c8' : f(u, 6) < 1 || f(v, 7) < 1 ? '#5a7a9c' : (u + v) % 34 < 6 ? '#4d6f9a' : '#263c63')); } },
    // wooden water tank on legs
    caixa: (p, x, y, z, c = '#8f6a4c') => { [[0, 0], [1.1, 0], [0, 1.1], [1.1, 1.1]].forEach(([a, b]) => p.box(x + a, y + b, z, .12, .12, 12, '#4a3a36')); const [X, Y] = p.pt(x + .6, y + .6, z + 12); p.cyl(x + .6, y + .6, z + 12, 14, 22, c); for (let i = -13; i < 14; i += 4) p.px(X + i, Y - 21, 1, 24 - Math.abs(i) / 3 | 0, dk(c, .3)); [4, 16].forEach(j => { for (let i = -14; i < 14; i++) p.px(X + i, Y - j + Math.round(6 * Math.sqrt(1 - (i / 14.5) ** 2)), 1, 1, '#4a4f5c'); }); for (let j = 0; j < 14; j++) { const l = Math.round(16 * (1 - j / 14)); p.oval(X, Y - 22 - j, l, Math.max(1, l >> 1), j < 2 ? '#3f4a52' : '#5d6a70'); } for (let j = 0; j < 12; j++) p.px(X - 11 + j * .8, Y - 23 - j, 4, 1, '#8a979a'); },
    // small tower with a pointed cap, in the middle of the ridge
    torrinha: (p, x, y, z, o = {}) => { const c = o.c || '#e9dfc9', t = o.t || '#56606e', s = 1.3, h = o.h || 22; p.box(x, y, z, s, s, h, c, t); const [X, Y] = p.pt(x, y + s, z + h), R = ramp(t); for (let i = 5; i < 16; i++) { const m = Math.abs(i - 10) < 3 ? 0 : 2; p.px(X + i, Y + 5 + m + (i >> 1), 1, 11 - m, '#3a3347'); p.px(X + 41 - i, Y + 5 + m + (i >> 1), 1, 11 - m, '#2d2839'); }
      if (o.sino) { p.px(X + 8, Y + 13, 5, 4, '#d9a83e'); p.px(X + 7, Y + 17, 7, 1, '#a8742a'); } if (o.relogio) { p.oval(X + 11, Y + 15, 6, 6, '#fff3d6'); p.px(X + 11, Y + 11, 1, 4, INK); p.px(X + 11, Y + 15, 3, 1, INK); }
      p.box(x - .15, y - .15, z + h, s + .3, s + .3, 3, lt(c, .3)); const T = [x + s / 2, y + s / 2, z + h + 26], a = x - .2, b = x + s + .2, u = y - .2, v = y + s + .2, e = z + h + 3; p.quad([[a, v, e], [b, v, e], T, T], R[4]); p.quad([[b, u, e], [b, v, e], T, T], R[2]); for (let k = 1; k < 6; k++) { const q = k / 6, m = (A, B, C) => [A + (T[0] - A) * q, B + (T[1] - B) * q, C + (T[2] - C) * q], A = p.pt(...m(a, v, e)), B = p.pt(...m(b, v, e)), n = B[0] - A[0] | 0; for (let i = 0; i < n; i++) { p.px(A[0] + i, A[1] + (i >> 1), 1, 1, R[2]); p.px(B[0] + n - i, A[1] + (i >> 1), 1, 1, R[1]); } } const [tx, ty] = p.pt(...T); p.px(tx - 1, ty - 7, 2, 8, '#d9a83e'); p.px(tx - 2, ty - 5, 4, 2, '#ffe08a'); },
    // dormer on the front slope: y is its front
    trapeira: (p, x, y, z, R, c = '#efe5d0', lu = 0) => { const w = 1.5, h = 13, t = .9; p.quad([[x + w, y, z], [x + w, y - 1.4, z + 11], [x + w, y - 1.4, z + h], [x + w, y, z + h]], dk(c, .28)); p.quad([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x + w / 2, y, z + h + 9], [x, y, z + h]], c); const [X, Y] = p.pt(x, y, z + h); for (let i = 6; i < 18; i++) p.px(X + i, Y + 1 + (i >> 1), 1, 11, i === 11 || i === 12 ? c : lu ? '#ffd98a' : i < 11 ? '#4a6a80' : '#33485f');
      p.quad([[x - .1, y + .1, z + h - 1], [x + w / 2, y + .1, z + h + 10], [x + w / 2, y - 2, z + h + 10], [x - .1, y - 1.4, z + h - 1]], R[4]); p.quad([[x + w + .1, y + .1, z + h - 1], [x + w / 2, y + .1, z + h + 10], [x + w / 2, y - 2, z + h + 10], [x + w + .1, y - 1.4, z + h - 1]], R[2]); const A = p.pt(x - .1, y + .1, z + h - 1), B = p.pt(x + w / 2, y + .1, z + h + 10), C = p.pt(x + w + .1, y + .1, z + h - 1); [[A, B], [B, C]].forEach(([a, b]) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) | 0; for (let i = 0; i <= n; i++) p.px(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 2, 2, '#f7efdc'); }); },
    vaso: (p, x, y, z, s = 1) => { p.box(x, y, z, .6, .6, 6, '#9a5a44', '#4a3328'); const [X, Y] = p.pt(x + .3, y + .3, z + 6), n = seeded(Math.round(x * 77 + y * 31) + 9); n(); ['#24503f', '#2f6a45', '#468a4a', '#79ab52'].forEach((c, q) => { for (let i = 0; i < 26 - q * 5; i++) { const a = n() * 6.28, m = Math.sqrt(n()) * (9 - q) * s; p.px(X + Math.cos(a) * m - q * .6, Y - 7 * s + Math.sin(a) * m * .9 - q * 1.4, 3 - (q > 2), 2, c); } }); },
    // pergola with vines
    pergola: (p, x, y, z, w, d) => { const c = '#8a5a3c', a = 20; [[0, 0], [w, 0], [0, d], [w, d]].forEach(([i, j]) => p.box(x + i, y + j, z, .14, .14, a, c)); const n = seeded(w * 91 + 5); for (let i = -.2; i < w + .3; i += .6) p.box(x + i, y - .3, z + a + 2, .12, d + .8, 2, c, lt(c, .3)); p.box(x - .2, y + d, z + a, w + .5, .14, 3, c, lt(c, .3)); ['#24503f', '#2f6a45', '#468a4a', '#79ab52'].forEach((k, q) => { for (let i = 0; i < 60 - q * 13; i++) { const [X, Y] = p.pt(x + n() * n() * w, y + n() * d, z + a + 4 + q); p.px(X, Y, 3, 2, k); } }); },
    mesa: (p, x, y, z, c = '#c4553f') => { const [X, Y] = p.pt(x, y, z); [[-13, 1], [11, 2]].forEach(([a, b]) => { p.oval(X + a, Y + b, 3, 2, '#5a3f34'); p.px(X + a - 3, Y + b - 6, 6, 5, '#a8714a'); p.oval(X + a, Y + b - 6, 3, 2, '#c98f5e'); }); p.px(X - 1, Y - 30, 2, 30, '#e6dccb'); p.oval(X, Y - 9, 8, 4, '#d9ccb2'); for (let j = 0; j < 10; j++) { const l = Math.round(3 + j * 1.5); for (let i = -l; i < l; i++) p.px(X + i, Y - 34 + j, 1, 1, Math.floor((i / l + 1) * 3) % 2 ? i > l * .2 ? dk(c, .2) : c : i > l * .2 ? '#d9ccb2' : '#fbf3e0'); } },
    antena: (p, x, y, z) => { const [X, Y] = p.pt(x, y, z); p.px(X, Y - 34, 1, 34, '#565d69'); [[-8, 30, 17], [-6, 25, 13], [-4, 20, 9]].forEach(([a, b, c]) => p.px(X + a, Y - b, c, 1, '#7d8590')); },
    parabolica: (p, x, y, z) => { const [X, Y] = p.pt(x, y, z); p.px(X - 1, Y - 8, 3, 8, '#565d69'); p.oval(X, Y - 14, 10, 8, '#8d949e'); p.oval(X - 1, Y - 15, 9, 7, '#dfe2de'); p.oval(X - 2, Y - 15, 6, 5, '#b9bfc2'); p.px(X - 8, Y - 17, 7, 1, '#565d69'); p.px(X - 9, Y - 18, 2, 3, '#c4553f'); },
    casinha: (p, x, y, z, c = '#b9ad9b') => { p.box(x, y, z, 2, 1.6, 22, c, dk(c, .25)); p.box(x - .1, y - .1, z + 22, 2.2, 1.8, 3, dk(c, .2), dk(c, .06)); const [X, Y] = p.pt(x, y + 1.6, z); for (let i = 9; i < 21; i++) p.px(X + i, Y - 17 + (i >> 1), 1, 17, i < 10 || i > 19 ? '#3c3440' : '#6a4a42'); p.px(X + 18, Y, 1, 2, '#e0b45c'); },
    luzes: (p, x, y, z, l, cor = ['#ffd77a']) => { const a = 22; for (let i = 0; i <= l; i += l / 2) p.box(x + i, y, z, .1, .1, a, '#3a3347'); for (let k = 0; k < 2; k++) for (let i = 0; i <= 24; i++) { const [X, Y] = p.pt(x + l / 2 * (k + i / 24), y, z + a - Math.sin(i / 24 * 3.1416) * 7); p.px(X, Y, 2, 1, '#3a3347'); if (i % 4 === 2) { p.px(X, Y + 1, 2, 3, cor[(i / 4 | 0) % cor.length]); p.px(X, Y + 1, 1, 1, '#fff6d0'); } } }
  };

  /* ---------- roof shapes ---------- */
  // corte: this part of the building, in tiles along x
  function telha(p, R, pele, O, U, V, corte, molde, giro = 0) {
    const C = R.map(num), fn = PELES[pele];
    plano(p, O, U, V, (a, b, s, t, x) => { if (x < corte[0] || x >= corte[1] || molde && !molde(s, t)) return 0; return C[lim(fn(a, b) + giro, 0, 5)]; });
  }
  // a line of ridge tiles between two points
  const cumeeira = (p, A, B, R, g = 3) => { const a = p.pt(...A), b = p.pt(...B), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) | 0; for (let i = 0; i <= n; i++) { const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n); p.px(x, y - g + 1, 1, g + 1, R[i % 7 === 0 ? 1 : 3]); p.px(x, y - g, 1, 1, R[i % 7 === 0 ? 3 : 5]); p.px(x, y + 2, 1, 1, R[1]); } };
  const FORMAS = {
    duas: (p, k, R, W, D, h, corte, fim) => { const m = D / 2, s = k.sobe || Math.round(m * 8), z = h - 2; telha(p, R, k.pele, [0, m, z + s], [W, 0, 0], [0, -m, -s], corte, null, -1); telha(p, R, k.pele, [0, m, z + s], [W, 0, 0], [0, m, -s], corte); const e = Math.min(W + (fim ? .12 : 0), corte[1] + .12);
      if (fim) [[m, D], [m, 0]].forEach(([a, b], i) => { p.quad([[W + .14, a, z + s + 1], [W + .14, b, z + 1], [W + .14, b, z - 4], [W + .14, a, z + s - 4]], i ? dk(k.beira || '#efe5d0', .16) : k.beira || '#efe5d0'); }); cumeeira(p, [corte[0], m, z + s], [e, m, z + s], R); return y => z + s * (1 - Math.abs(y - m) / m); },
    quatro: (p, k, R, W, D, h, corte, fim) => { const m = D / 2, s = k.sobe || Math.round(m * 8), z = h - 2, q = k.ponta || m, C = R.map(num); const meio = (u, t) => u * W >= q * (1 - t) && u * W <= W - q * (1 - t), ponta = (u, t) => Math.abs(u - .5) <= t / 2; telha(p, R, k.pele, [0, m, z + s], [W, 0, 0], [0, -m, -s], corte, meio, -1); telha(p, R, k.pele, [q, 0, z + s], [0, D, 0], [-q, 0, -s], corte, ponta, 1);
      telha(p, R, k.pele, [0, m, z + s], [W, 0, 0], [0, m, -s], corte, meio);
      if (fim) { telha(p, R, k.pele, [W - q, 0, z + s], [0, D, 0], [q, 0, -s], [-9, 99], ponta, -1); cumeeira(p, [W - q, m, z + s], [W, D, z], R, 2); }
      cumeeira(p, [Math.max(q, corte[0]), m, z + s], [Math.min(W - q, corte[1]), m, z + s], R); return () => z + s; },
    arco: (p, k, R, W, D, h, corte, fim) => { const s = k.sobe || 26, z = h - 2, N = 12, Y = i => D / 2 - Math.cos(i / N * Math.PI) * D / 2, Z = i => z + Math.sin(i / N * Math.PI) * s, C = R.map(num); for (let i = 0; i < N; i++) { const lum = [2, 3, 4, 5, 5, 4, 4, 3, 3, 2, 2, 1][i]; plano(p, [0, Y(i), Z(i)], [W, 0, 0], [0, Y(i + 1) - Y(i), Z(i + 1) - Z(i)], (a, b, u, t, x) => { if (x < corte[0] || x >= corte[1]) return 0; const q = f(a, 22); return C[q < 1 ? lim(lum + 1, 0, 5) : q < 2 ? lim(lum - 2, 0, 5) : lum]; }); }
      if (fim) for (let i = 0; i < N; i++) p.quad([[W + .1, Y(i), Z(i) + 1], [W + .1, Y(i + 1), Z(i + 1) + 1], [W + .1, Y(i + 1), Z(i + 1) - 4], [W + .1, Y(i), Z(i) - 4]], k.beira || '#d9dcd6'); return y => z + s; },
    // saw teeth: gentle slope up to a wall of glass that looks to the side
    serra: (p, k, R, W, D, h, corte, fim) => { const n = k.dentes || 4, l = W / n, s = k.sobe || 22, z = h - 3, C = R.map(num), G = ['#2f4458', '#3f5d74', '#5f8a9c', '#7fabb6', '#b9d9d8', '#e6f3ec'].map(num); for (let i = 0; i < n; i++) { const a = i * l; plano(p, [a, 0, z], [l, 0, s], [0, D, 0], (u, v, q, t, x) => x < corte[0] || x >= corte[1] ? 0 : C[lim(PELES[k.pele](v, u), 0, 5)]);
        if (a + l > corte[0] && a + l <= corte[1] + .01) { plano(p, [a + l, D, z + s], [0, -D, 0], [0, 0, -s], (u, v) => v < 3 ? C[1] : f(u, 16) < 1.5 || Math.abs(v - s * .55) < .8 ? num('#e4e2d6') : G[f(u + v, 46) < 8 ? 5 : f(u + v, 46) < 12 ? 4 : v > s * .55 ? 3 : 2]); const q = (y0, y1) => p.quad([[a, y0, z], [a + l, y0, z + s], [a + l, y0, z]], y1); q(D, dk(k.beira || '#d9ccb2', .05)); }
      } return () => z; },
    reto: (p, k, R, W, D, h, corte, fim, o) => { const z = h - 8, C = R.map(num), m = k.mureta || o.cor, T = ramp(m); plano(p, [0, 0, z], [W, 0, 0], [0, D, 0], (a, b, s, t, x) => { if (x < corte[0] || x >= corte[1]) return 0; const v = PELES[k.pele](a, b); return C[lim(v - (b < 9 || a < 14 - b * .1 ? 1 : 0), 0, 5)]; }); // the wall behind and on the left throws a shade
      const w = corte[1] - corte[0]; p.box(corte[0], 0, z, w, .3, 8, T[3], T[5]); if (corte[0] === 0) p.box(0, .3, z, .3, D - .3, 8, T[2], T[5]); return () => z; }
  };
  // the parapet in front of what stands on a flat roof
  const mureta = (p, k, W, D, h, corte, fim, o) => { const T = ramp(k.mureta || o.cor), z = h - 8; if (fim) p.box(W - .3, .3, z, .3, D - .3, 8, T[3], T[5]); p.box(corte[0], D - .3, z, corte[1] - corte[0], .3, 8, T[3], T[5]); if (fim) p.quad([[W + .08, 0, h], [W + .08, D, h], [W + .08, D, h - 3], [W + .08, 0, h - 3]], T[4]); };

  const faixa = c => (r, w, H, y) => { r(0, y + 42, w, 4, c); r(0, y + 46, w, 1, dk(c, .3)); };
  /* ---------- the look of each building. em: (p, h, put) things from the back to the front; put(x) says if x is in this part ---------- */
  const CARA = {
    padaria: { forma: 'duas', pele: 'colonial', teto: '#c06a45', lado: 'reboco', janela: 'veneziana', pau: '#7a4a36', acesa: 1, enfeite: ['lampada'], em: (p, z) => [[8, () => EM.chamine(p, 8, 1.6, z(1.6) - 6, 30)]] },
    sorveteria: { forma: 'quatro', pele: 'escama', teto: '#b9798c', lado: 'ripas', cor: '#e8d3d2', pau: '#fbf3e4', enfeite: ['cano'], em: (p, z) => [[4.4, () => EM.torrinha(p, 4.4, 2.3, z() - 6, { c: '#f4e7dc', t: '#7fa79d', h: 14 })]] },
    japones: { forma: 'quatro', pele: 'kawara', teto: '#4c5870', sobe: 30, ponta: 2.2, lado: 'ripas', cor: '#6a4a3e', pau: '#33262c', janela: 'larga', acesa: 0 },
    pizzaria: { forma: 'reto', pele: 'deck', teto: '#a8714a', mureta: '#a8573f', lado: 'tijolo', cor: '#a8573f', pau: '#e9dcc0', janela: 'arco', enfeite: ['lampada'], em: (p, z) => [[1, () => EM.chamine(p, 1, 1, z(), 32)], [3, () => EM.pergola(p, 3, 1, z(), 3.6, 2.2)], [7.6, () => EM.mesa(p, 8, 2.4, z(), '#b8473a')], [8.7, () => EM.vaso(p, 8.8, .6, z())], [.6, () => EM.vaso(p, .7, 4.2, z(), .8)]] },
    pet: { forma: 'duas', pele: 'ardosia', teto: '#5f8a8c', lado: 'ripas', cor: '#cfdcd2', pau: '#4c7274', enfeite: ['hera'], em: (p, z, R) => [[1.4, () => EM.trapeira(p, 1.2, 4.6, z(4.6), R)], [7.2, () => EM.trapeira(p, 7.4, 4.6, z(4.6), R, '#efe5d0', 1)]] },
    roupas: { forma: 'serra', pele: 'chapa', teto: '#8d86a6', dentes: 4, lado: 'placas', cor: '#c4b9d6', pau: '#4e4468', janela: 'larga', beira: '#cfc4de' },
    escolinha: { forma: 'duas', pele: 'colonial', teto: '#a8503f', lado: 'tijolo', cor: '#d2a65c', pau: '#fbf3e4', janela: 'reta', acesa: 0, base: '#8b8f96', enfeite: ['hera'], em: (p, z) => [[4.2, () => EM.torrinha(p, 6.6, 2.35, z(3) - 8, { c: '#f1e6cf', t: '#4f6a86', h: 20, sino: 1 })]] },
    brinquedos: { forma: 'quatro', pele: 'escama', teto: '#567ea3', lado: 'ripas', cor: '#a9cbd6', pau: '#fbf3e4', janela: 'arco', acesa: 1, em: (p, z, R) => [[1, () => EM.trapeira(p, 7, 5, z(5) - 20, R, '#f4e7cc', 1)]] },
    museu: { forma: 'quatro', pele: 'chapa', teto: '#6f9c8c', sobe: 20, ponta: 2, lado: 'pedra', pau: '#f1e8d4', em: (p, z) => [[4.7, () => EM.piramide(p, 4.6, 2, z() - 5, 2.8, 2, 20)]] },
    karaoke: { forma: 'reto', pele: 'manta', teto: '#5d5478', lado: 'placas', pau: '#8f7fb8', em: (p, z) => [[1, () => EM.ar(p, 1, .9, z())], [3, () => EM.duto(p, 2.8, 1.1, z(), 5)], [9, () => EM.parabolica(p, 9.6, 1.6, z())], [8, () => EM.exaustor(p, 8.6, 3.6, z())], [1.4, () => EM.exaustor(p, 1.6, 3.8, z())]] },
    balada: { forma: 'reto', pele: 'deck', teto: '#6a5668', mureta: '#3a3357', lado: 'tijolo', cor: '#4a4066', pau: '#8f7fb8', em: (p, z) => [[1, () => EM.casinha(p, .8, .6, z(), '#5a5078')], [4, () => EM.luzes(p, 3.4, .8, z(), 7.6, ['#ffd77a', '#ff9fc4', '#8fe0e0'])], [8, () => EM.mesa(p, 8.4, 2.4, z(), '#8c5fa8')], [10, () => EM.vaso(p, 10.7, 1.2, z(), 1.1)], [10.5, () => EM.mesa(p, 10.4, 4, z(), '#4f8f96')], [1, () => EM.vaso(p, 1, 4.3, z())]] },
    cinema: { forma: 'arco', pele: 'chapa', teto: '#9c5a58', beira: '#e0b45c', sobe: 24, lado: 'tijolo', cor: '#8a3a38', pau: '#e9dcc0', em: (p, z) => [[8, () => EM.exaustor(p, 9, 3, z() - 1)], [9, () => EM.exaustor(p, 10.4, 3, z() - 1)], [2, () => EM.exaustor(p, 1.8, 3, z() - 1)]] },
    boliche: { forma: 'reto', pele: 'brita', teto: '#8d8f98', lado: 'placas', pau: '#d8dde0', em: (p, z) => [[1, () => EM.solar(p, 1.2, .8, z(), 3)], [6.6, () => EM.caixa(p, 9.4, .8, z())], [6, () => EM.duto(p, 5.6, 1.2, z(), 3)], [7, () => EM.ar(p, 7, 3, z())]] },
    kart: { forma: 'serra', pele: 'chapa', teto: '#7d8894', dentes: 4, sobe: 24, lado: 'onda', cor: '#b9bfc2', pau: '#4a4f5c', beira: '#c9cdca' },
    jogos: { forma: 'reto', pele: 'manta', teto: '#5a5a7c', lado: 'placas', cor: '#4b3a72', pau: '#8f7fb8', janela: 'larga', em: (p, z) => [[1, () => EM.casinha(p, 1, .7, z(), '#6a5c92')], [4.4, () => EM.piramide(p, 4.6, 1, z(), 2.8, 2.4, 18)], [8.4, () => EM.duto(p, 8.4, 1, z(), 4.4)], [9, () => EM.ar(p, 9, 3, z())], [12, () => EM.antena(p, 12.4, 3.6, z())], [2.5, () => EM.exaustor(p, 2.4, 4, z())]] },
    burger: { forma: 'quatro', pele: 'ardosia', teto: '#8a4f6c', sobe: 24, lado: 'tijolo', cor: '#96486a', pau: '#f4e3cc', janela: 'reta', acesa: 1, em: (p, z) => [[4.4, () => EM.chamine(p, 4.2, 1.7, z() - 10, 24, '#8a5348')], [11, () => EM.exaustor(p, 10.6, 2.5, z())], [12, () => EM.exaustor(p, 12, 2.5, z())]] },
    biblioteca: { forma: 'quatro', pele: 'chapa', teto: '#6b9684', lado: 'pedra', pau: '#f1e8d4', janela: 'arco', acesa: 0, enfeite: ['hera'], em: (p, z) => [[6.2, () => EM.torrinha(p, 6.4, 1.9, z() - 6, { c: '#e9dfc9', t: '#4f7a6c', h: 16 })]] },
    meloy: { forma: 'duas', pele: 'chapa', teto: '#7f9a80', lado: 'onda', cor: '#cfd6cc', pau: '#4f6a52', janela: 'larga', beira: '#e6e9df', em: (p, z) => [[2, () => EM.exaustor(p, 2, 3, z(3) + 2)], [4, () => EM.exaustor(p, 6, 3, z(3) + 2)], [9, () => EM.exaustor(p, 10, 3, z(3) + 2)]] },
    topstop: { forma: 'serra', pele: 'chapa', teto: '#b08a5c', dentes: 3, lado: 'ripas', cor: '#c49a6c', pau: '#4a3a36', janela: 'larga', acesa: 0, beira: '#e0cda8' },
    carros: { forma: 'reto', pele: 'brita', teto: '#9aa1a6', lado: 'placas', pau: '#4a5a68', janela: 'larga', em: (p, z) => [[1, () => EM.solar(p, .9, .8, z(), 4)], [6.5, () => EM.ar(p, 7, 1, z())], [7, () => EM.exaustor(p, 8.6, 3.6, z())]] },
    faculdade: { forma: 'quatro', pele: 'colonial', teto: '#a35a4c', lado: 'pedra', pau: '#8a4a55', janela: 'arco', acesa: 1, em: (p, z) => [[5, () => EM.torrinha(p, 5.4, 1.8, z() - 6, { c: '#efe5d0', t: '#7c4a55', h: 22, relogio: 1 })]] },
    coworking: { forma: 'reto', pele: 'jardim', teto: '#5f9150', mureta: '#aeb8ba', lado: 'placas', pau: '#3f5560', janela: 'larga', acesa: 0, em: (p, z) => [[5.6, () => plano(p, [5, .5, z() + .5], [4.4, 0, 0], [0, 4, 0], (a, b) => num(ramp('#b0825a')[PELES.deck(a, b)]))], [1, () => EM.vaso(p, 1, .8, z(), 1.2)], [2, () => EM.vaso(p, 3, 1.1, z(), 1)], [6.4, () => EM.mesa(p, 6.6, 1.7, z(), '#4f8f96')], [8, () => EM.mesa(p, 8.4, 3.2, z(), '#d9a04a')], [1.6, () => EM.vaso(p, 1.8, 3.2, z(), 1)], [4, () => EM.vaso(p, 3.8, 3.7, z(), .9)]] }
  };

  // the big sign over the front, a solid from volumes.js
  const LETREIRO = { padaria: 'padaria', sorveteria: 'sorveteria', japones: 'japones', pizzaria: 'pizzaria', pet: 'pet', roupas: 'roupas', escolinha: 'escolinha', brinquedos: 'brinquedos', karaoke: 'karaoke', balada: 'balada', cinema: 'cinema', boliche: 'boliche', kart: 'kart', estadio: 'estadio', topstop: 'topstop', carros: 'carros', faculdade: 'faculdade', coworking: 'coworking' };
  const letreiro = (p, o, W, D, corte) => { const n = LETREIRO[o.id], x = W / 2; if (n && x >= corte[0] && x < corte[1]) { p.box(x - 1.1, D - .85, o.h - 6, 2.2, .7, 6, '#5d6470', '#7d8590'); Volumes.em(p, n, x, D - .5, o.h); } };
  /* the stadium: the pitch sunk between stands, a roof over the back one */
  function estadio(p, o, W, D) {
    const h = o.h, z = h - 14, G = ramp('#4f8f56').map(num), n = seeded(29), gente = ['#c4553f', '#e0a83e', '#456fa8', '#efe5d0', '#4f8f5a', '#2f3448'], pele = ['#e8b48c', '#8a5638', '#c98a60', '#f3cba4'];
    plano(p, [0, 0, z], [W, 0, 0], [0, D, 0], (a, b, s, t) => { const x = s * W, y = t * D, L = 1.1, l = (u, v) => Math.abs(u - v) < .045, dentro = x > 2 && x < W - 1.2 && y > 1.8 && y < D - .7, m = (W + .8) / 2, c = (D + 1.1) / 2; if (dentro && (l(x, 2.05) || l(x, W - 1.25) || l(y, 1.85) || l(y, D - .75) || l(x, m) || Math.abs(Math.hypot(x - m, (y - c)) - .75) < .05 || (l(x, 3.1) || l(x, W - 2.3)) && y > 2.6 && y < D - 1.5 || (l(y, 2.6) || l(y, D - 1.5)) && (x < 3.1 || x > W - 2.3))) return num('#f4f1e0'); const q = acaso(a | 0, b | 0, 3); return G[lim((Math.floor(x / 1.1) % 2 ? 3 : 4) + (q > .92 ? 1 : q < .1 ? -1 : 0), 0, 5)]; });
    const arq = (x, y, w, d, k) => { p.box(x, y, z, w, d, k, '#a3a8ab', '#c3c7c4'); };
    [[0, 0, 12], [0, .5, 8], [0, 1, 4]].forEach(([x, y, k]) => { arq(x, y, W, .5, k); for (let i = 1.4; i < W - .3; i += .36) { const [X, Y] = p.pt(i, y + .25, z + k); if (n() < .82) { p.px(X - 2, Y - 5, 4, 5, gente[n() * 6 | 0]); p.px(X - 1, Y - 8, 3, 3, pele[n() * 4 | 0]); } } });
    [[0, 12], [.45, 8], [.9, 4]].forEach(([x, k]) => { arq(x, 1.5, .45, D - 1.5, k); for (let i = 2; i < D - .3; i += .36) { const [X, Y] = p.pt(x + .22, i, z + k); if (n() < .8) { p.px(X - 2, Y - 5, 4, 5, gente[n() * 6 | 0]); p.px(X - 1, Y - 8, 3, 3, pele[n() * 4 | 0]); } } });
    for (let i = .5; i < W; i += 2.2) p.box(i, .05, z + 12, .12, .12, 24, '#5d6470'); telha(p, ramp('#c9cdc8'), 'chapa', [-.1, -.3, z + 42], [W + .2, 0, 0], [0, 1.7, -8], [-1, 99]); p.quad([[-.1, 1.4, z + 34], [W + .1, 1.4, z + 34], [W + .1, 1.4, z + 31], [-.1, 1.4, z + 31]], '#c4553f'); p.quad([[W + .1, -.3, z + 42], [W + .1, 1.4, z + 34], [W + .1, 1.4, z + 31], [W + .1, -.3, z + 39]], '#8e3a34');
    const T = ramp(o.cor); p.box(W - .3, 0, z, .3, D, 14, T[3], T[5]); p.box(0, D - .3, z, W, .3, 14, T[3], T[5]);
  }
  /* the cathedral: steep slate roof, buttresses and stained glass on the side */
  function catedral(p, o, W, D) {
    const h = o.h, m = W / 2, s = 52, R = ramp('#5d6880'), corte = [-9, 99]; p.box(0, 0, 0, W, D, h, o.cor);
    p.decal([W, 0, h], 'x', art(D * 16, h, (r, g) => { const w = D * 16, c = dk(o.cor, .16), n = seeded(41); PAREDES.pedra(r, w, h, c, n); r(0, h - 12, w, 12, dk(c, .14)); r(0, h - 13, w, 1, lt(c, .4)); r(0, 6, w, 3, lt(c, .35)); r(0, 9, w, 2, dk(c, .3)); const V = ['#3f6ea3', '#d9a83e', '#8a3f62', '#4f8f6a', '#c4553f'];
      [w * .27 | 0, w * .73 | 0].forEach(x => { for (let j = 0; j < 58; j++) { const l = j < 14 ? Math.round(9 * Math.sqrt(1 - ((14 - j) / 14) ** 1.7)) : 9; r(x - l - 3, 20 + j, l * 2 + 6, 1, lt(c, .3)); } for (let j = 0; j < 56; j++) { const l = j < 14 ? Math.round(9 * Math.sqrt(1 - ((14 - j) / 14) ** 1.7)) : 9; r(x - l, 23 + j, l * 2, 1, '#2d2839'); } for (let y = 0; y < 52; y += 6) for (let i = -7; i < 7; i += 5) { const a = y < 12 ? Math.abs(i + 2) < y * .7 : 1; if (a) { const k = V[n() * 5 | 0]; r(x + i, 26 + y, 4, 5, k); r(x + i, 26 + y, 2, 1, lt(k, .5)); } } r(x - 13, 81, 26, 3, lt(c, .45)); r(x - 13, 84, 26, 1, dk(c, .4)); });
      [0, (w >> 1) - 5, w - 10].forEach(x => { r(x, 14, 10, h - 14, lt(c, .12)); r(x, 14, 1, h - 14, lt(c, .5)); r(x + 8, 14, 2, h - 14, dk(c, .22)); r(x - 1, 12, 12, 3, lt(c, .5)); r(x - 1, 48, 12, 3, lt(c, .4)); r(x - 1, h - 16, 12, 16, lt(c, .06)); }); }));
    telha(p, R, 'ardosia', [m, 0, h + s], [0, D, 0], [-m, 0, -s], corte, null, 1); telha(p, R, 'ardosia', [m, 0, h + s], [0, D, 0], [m + .15, 0, -s - 1], corte, null, -1); cumeeira(p, [m, 0, h + s], [m, D, h + s], R, 3);
    p.decal([0, D, h + s], 'y', art(W * 16, s, (r, g) => { PAREDES.pedra(r, W * 16, s, o.cor, seeded(7)); r(W * 8 - 26, 0, 52, s, dk(o.cor, .12)); for (let x = 0; x < W * 16; x++) g.clearRect(x, 0, 1, Math.max(0, Math.round(s * Math.abs(x + .5 - W * 8) / (W * 8)))); }));
    const borda = (A, B, c, l) => p.quad([A, B, [B[0], B[1] + .3, B[2]], [A[0], A[1] + .3, A[2]]], c), Q = [[0, D, h], [m, D, h + s], [W, D, h]]; borda(Q[0], Q[1], '#fbf5e6'); borda(Q[1], Q[2], '#cfc7b6'); [[Q[0], Q[1]], [Q[1], Q[2]]].forEach(([a, b]) => p.quad([[a[0], D + .3, a[2]], [b[0], D + .3, b[2]], [b[0], D + .3, b[2] - 5], [a[0], D + .3, a[2] - 5]], '#efe8d8'));
    Volumes.em(p, 'torre', m, D - 1.55, h - 8);
  }

  // the ink line of the second part of a cut building: none along the cut, so the two parts read as one
  function contorno(p, de) {
    const { width: w, height: h } = p.g.canvas, im = p.g.getImageData(0, 0, w, h), d = new Uint32Array(im.data.buffer), v = d.slice(), t = num(INK) >>> 0, a = Math.max(1, Math.ceil(de));
    for (let y = 1; y < h - 1; y++) for (let x = a; x < w - 1; x++) { const i = y * w + x; if (!v[i] && (v[i - 1] || v[i + 1] || v[i - w] || v[i + w])) d[i] = t; }
    p.g.putImageData(im, 0, 0);
  }
  /* ---------- fronts with volume. A list per front: things that stand out of the wall, taken from its own drawing ----------
     { t: 'caixa', x, y, w, h, e, letras: [colours] }   a slab e px thick; letters of those colours stand 2 px further out
     { t: 'toldo', x, y, w, cores: [a, b], e }          an awning
     { t: 'forma', x, y, w, h, e, dentro(i, j) }        any outline, the same way as caixa
     { t: 'coluna', x, r, z0, z1, e, cor }              a round column. x and y as in the drawing of the front (px, from the top); x < 0 counts from the right */
  const ENTRA = 1 / 16, NOITE = 'rgba(38,34,74,';
  function relevo(p, W, H, face, lista) {
    const w = W * 16, A = art(w, H, r => face(r, w, H)), g = A.getContext('2d'), px = (x, y) => { const d = g.getImageData(lim(x, 0, w - 1), lim(y, 0, H - 1), 1, 1).data; return '#' + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, '0')).join(''); };
    const Y = .06, recorta = (x, y, a, b) => art(a, b, (r, q) => q.drawImage(A, -x, -y));
    // a silhouette in one colour, n steps towards the street
    const empurra = (img, x, y, n, claro, escuro) => { const c = img.getContext('2d'), m = c.getImageData(0, 0, img.width, img.height), d = m.data, a = img.width, b = img.height, on = (i, j) => i >= 0 && j >= 0 && i < a && j < b && d[(j * a + i) * 4 + 3] > 0, K = num(claro), E = num(escuro), s = art(a, b, (r, q) => { const o = q.createImageData(a, b), u = new Uint32Array(o.data.buffer); for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) if (on(i, j)) u[j * a + i] = !on(i, j - 1) ? K : E; q.putImageData(o, 0, 0); });
      for (let k = 0; k < n; k++) p.decal([x / 16, Y + k * ENTRA, H - y], 'y', s); };
    [...lista].sort((a, b) => (a.e || 5) - (b.e || 5)).forEach(o => { const { t, y = 0, e = 5 } = o, x = o.x < 0 ? w + o.x : o.x, F = Y + e * ENTRA;
      if (t === 'caixa') { const c = o.cor || px(x + 2, y + 5), x0 = x / 16, x1 = (x + o.w) / 16, z1 = H - y, z0 = z1 - o.h;
        p.quad([[x0 + .1, Y, z0 - e * .8], [x1, Y, z0 - e * .8], [x1, Y, z0], [x0 + .1, Y, z0]], NOITE + '.34)'); // shade on the wall
        p.flat(x0, Y, o.w / 16, e * ENTRA, z1, lt(c, .38)); p.quad([[x1, Y, z0], [x1, F, z0], [x1, F, z1], [x1, Y, z1]], dk(c, .36));
        const im = recorta(x, y, o.w, o.h); p.decal([x0, F, z1], 'y', im); for (let i = 0; i < o.w; i++) { const [a, b] = p.pt(x0, F, z1); p.px(a + i, b + (i >> 1), 1, 1, lt(c, .5)); p.px(a + i, b + o.h - 1 + (i >> 1), 1, 1, dk(c, .4)); }
        if (o.letras) { const L = o.letras.map(num), so = art(o.w, o.h, (r, q) => { q.drawImage(im, 0, 0); const m = q.getImageData(0, 0, o.w, o.h), u = new Uint32Array(m.data.buffer); for (let i = 0; i < u.length; i++) if (!L.includes(u[i] | 0)) u[i] = 0; q.putImageData(m, 0, 0); }), cor = o.letras[0], v = num(cor), lado = ((v & 255) + (v >> 8 & 255) + (v >> 16 & 255)) < 330 ? lt(cor, .3) : dk(cor, .55), Y1 = F; for (let k = 0; k < 3; k++) p.decal([x0, Y1 + k * ENTRA, z1], 'y', tinge(so, k < 2 ? lado : null)); }
      } else if (t === 'forma') { const im = art(o.w, o.h, (r, q) => { q.drawImage(A, -x, -y); for (let j = 0; j < o.h; j++) for (let i = 0; i < o.w; i++) if (!o.dentro(i, j)) q.clearRect(i, j, 1, 1); }), c = o.cor || px(x + (o.w >> 1), y + 2); empurra(im, x, y, e, lt(c, .35), dk(c, .4)); p.decal([x / 16, F, H - y], 'y', im); }
      else if (t === 'coluna') { const c = o.cor || '#efe6d6', cx = x / 16, z0 = o.z0 || 0; const [a, b] = p.pt(cx, Y + (e + o.r) * ENTRA * .5, z0), h = o.z1 - z0, R = [.3, .12, 0, 0, -.2, 0, .06, .16, .26, .38], tom = i => { const v = R[Math.min(9, (i + o.r) / (2 * o.r) * 10 | 0)]; return v < 0 ? lt(c, .4) : dk(c, v); };
        for (let i = -o.r; i < o.r; i++) { const s = Math.round(Math.sqrt(1 - ((i + .5) / o.r) ** 2) * o.r * .5); p.px(a + i, b - h, 1, h + s, tom(i)); if (i % 3 === 0) p.px(a + i, b - h + 6, 1, h - 12 + s, dk(c, .1)); }
        [[0, 4, 2], [h - 5, 5, 3]].forEach(([z, q, l]) => { const s = (o.r + l) / 16; p.box(cx - s / 1.4, Y + (e + o.r) * ENTRA * .5 - s / 1.4, z0 + z, s * 1.4, s * 1.4, q, dk(c, .04), lt(c, .4)); }); }
      else if (t === 'toldo') { const [A1, B1] = o.cores, n = Math.round(o.w / 8), z1 = H - y, cai = o.cai || 9, z2 = z1 - cai, at = i => (x + Math.min(o.w, i * 8)) / 16; p.quad([[x / 16 + .1, Y, z2 - 14], [(x + o.w) / 16, Y, z2 - 14], [(x + o.w) / 16, Y, z1], [x / 16 + .1, Y, z1]], NOITE + '.36)');
        const lado = (x + o.w) / 16; p.quad([[lado, Y, z1], [lado, F, z2], [lado, F, z2 - 4], [lado, Y, z2 - 4]], dk(B1, .42));
        for (let i = 0; i < n; i++) { const c = i % 2 ? B1 : A1; p.quad([[at(i), Y, z1], [at(i + 1), Y, z1], [at(i + 1), F, z2], [at(i), F, z2]], lt(c, .12)); const [a, b] = p.pt(at(i), F, z2); for (let j = 0; j < 8 && at(i) * 16 + j < x + o.w; j++) { const s = j < 1 || j > 6 ? 4 : 5; p.px(a + j, b + (j >> 1), 1, s, dk(c, .16)); p.px(a + j, b + (j >> 1), 1, 1, lt(c, .3)); p.px(a + j, b + (j >> 1) + s - 1, 1, 1, dk(c, .34)); } } }
    });
  }
  const tinge = (im, c) => c ? art(im.width, im.height, (r, q) => { q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = c; q.fillRect(0, 0, im.width, im.height); }) : im;
  // what stands out in each front. w, h: size of the drawing
  const porta = (w, h, c) => [{ t: 'caixa', x: w / 2 - 22, y: h - 56, w: 5, h: 56, e: 4, cor: c }, { t: 'caixa', x: w / 2 + 17, y: h - 56, w: 5, h: 56, e: 4, cor: c }, { t: 'caixa', x: w / 2 - 24, y: h - 58, w: 48, h: 4, e: 8, cor: c }];
  const soleira = (x, y, w, c = '#e4dac6') => ({ t: 'caixa', x: x - 4, y, w: w + 8, h: 3, e: 5, cor: c });
  const ogivaIn = (w, h, a) => (i, j) => { const u = Math.abs(i - w / 2 + .5), f = (b, H) => { const y = j - (h - H), t = b * 1.7; return y >= 0 && u < (y < t ? b * Math.sqrt(1 - ((t - y) / t) ** 1.7) : b); }; return f(w / 2, h) && !f(a, h - (w / 2 - a) * 1.4); };
  const RELEVO = {
    loja: (w, h, o) => [{ t: 'caixa', x: 0, y: 0, w, h: 24, e: 5, letras: [o.letra] }, ...porta(w, h, dk(o.letreiro, .12)), ...[10, w - 54].map(x => soleira(x, h - 12, 44)), { t: 'toldo', x: 6, y: 30, w: 52, cores: o.toldo, e: 11 }, { t: 'toldo', x: w - 58, y: 30, w: 52, cores: o.toldo, e: 11 }, { t: 'caixa', x: 0, y: h - 6, w: w / 2 - 22, h: 6, e: 2 }, { t: 'caixa', x: w / 2 + 22, y: h - 6, w: w / 2 - 22, h: 6, e: 2 }],
    museu: (w, h) => [...[14, 38, 62, w - 62, w - 38, w - 14].map(x => ({ t: 'coluna', x, r: 5, z0: 4, z1: h - 42, e: 9, cor: '#efe6d6' })), { t: 'caixa', x: 0, y: h - 4, w: w / 2 - 20, h: 4, e: 13, cor: '#c3b7a2' }, { t: 'caixa', x: w / 2 + 20, y: h - 4, w: w / 2 - 20, h: 4, e: 13, cor: '#c3b7a2' }, { t: 'caixa', x: 0, y: 26, w, h: 16, e: 13, cor: '#efe6d6', letras: ['#8a4a2e'] }, { t: 'forma', x: 0, y: 0, w, h: 26, e: 13, cor: '#e6dcc8', dentro: (i, j) => Math.abs(i - w / 2 + .5) < (j + 1) * w / 52 }],
    karaoke: (w, h) => [{ t: 'caixa', x: 24, y: 6, w: w - 48, h: 24, e: 7, letras: ['#ff9fd0'] }, ...[10, w - 66].map(x => ({ t: 'caixa', x, y: 36, w: 56, h: 32, e: 4, cor: '#5a4a86' })), ...porta(w, h, '#6a4a94')],
    balada: (w, h) => [...[8, w - 64].map(x => ({ t: 'caixa', x, y: h - 41, w: 56, h: 33, e: 4, cor: '#3a3357' })), ...porta(w, h, '#3a3357'), { t: 'forma', x: w / 2 - 28, y: 4, w: 56, h: 28, e: 5, cor: '#c25a8c', dentro: (i, j) => Math.abs(i - 27.5) < Math.round(Math.sqrt(1 - ((27.5 - j) / 28) ** 2) * 28) }],
    cinema: (w, h) => [{ t: 'caixa', x: 22, y: 8, w: w - 44, h: 34, e: 7, cor: '#c4362f', letras: ['#fff1c4'] }, ...[10, w - 66].map(x => ({ t: 'caixa', x, y: 52, w: 56, h: 14, e: 5, cor: '#e6dcc8' })), ...[12, 44, w - 68, w - 36].map(x => ({ t: 'caixa', x: x - 2, y: h - 44, w: 28, h: 36, e: 3, cor: '#d9a83e' })), ...porta(w, h, '#7c2226')],
    boliche: (w, h) => [{ t: 'caixa', x: w / 2 - 50, y: 4, w: 100, h: 24, e: 7, letras: ['#fff6dc'] }, { t: 'caixa', x: 0, y: 30, w, h: 4, e: 3 }, ...[10, w - 66].map(x => soleira(x, h - 10, 56)), ...porta(w, h, '#24466e')],
    kart: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 34, e: 7, cor: '#cf4632', letras: ['#fffaf0'] }, ...porta(w, h, '#5d6470'), ...[10, w - 62].map(x => ({ t: 'caixa', x: x - 3, y: 41, w: 58, h: 4, e: 6, cor: '#8d949e' }))],
    estadio: (w, h) => [{ t: 'caixa', x: 0, y: 27, w, h: 20, e: 8, letras: ['#fffaf0'] }, ...[14, w - 58].map(x => ({ t: 'caixa', x, y: 56, w: 44, h: 20, e: 6, cor: '#343943' })), ...[4, w - 12].map(x => ({ t: 'caixa', x, y: 47, w: 7, h: h - 47, e: 5, cor: '#d3d6d6' })), ...porta(w, h, '#4a505c')],
    jogos: (w, h) => [{ t: 'caixa', x: w / 2 - 34, y: 5, w: 68, h: 24, e: 7, cor: '#4b3a72', letras: ['#ffd35c'] }, ...[14, 146].map(x => ({ t: 'caixa', x: x - 1, y: h - 40, w: 50, h: 36, e: 4, cor: '#5a4a86' })), ...porta(w, h, '#4b3a72')],
    biblioteca: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 20, e: 7, cor: '#2f6b5d', letras: ['#f7ecd0'] }, ...[10, 38, 150, 178].map(x => soleira(x, 67, 34)), ...[86, 138].map(x => ({ t: 'coluna', x, r: 4, z0: 0, z1: h - 20, e: 6, cor: '#efe6d6' }))],
    burger: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 34, e: 7, cor: '#7a2f5d', letras: ['#fff3dc', '#f0b93a'] }, { t: 'toldo', x: 4, y: 40, w: 96, cores: ['#e2759f', '#fff3dc'], e: 11 }, { t: 'toldo', x: 156, y: 40, w: 96, cores: ['#e2759f', '#fff3dc'], e: 11 }, ...[12, 58, 158, 204].map(x => soleira(x, h - 11, 36)), ...porta(w, h, '#7a2f5d')],
    catedral: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 7, e: 8, cor: '#efe8d8' }, ...[0, 34, 70, w - 78, w - 42, w - 8].map(x => ({ t: 'caixa', x, y: 7, w: 8, h: h - 7, e: 6, cor: '#e2dac8' })), ...[21, 56, w - 57, w - 22].map(x => soleira(x - 10, h - 18, 20, '#efe8d8')), { t: 'forma', x: w / 2 - 32, y: h - 90, w: 64, h: 90, e: 8, cor: '#d9d0bc', dentro: ogivaIn(64, 90, 22) }, { t: 'caixa', x: w / 2 - 23, y: 25, w: 46, h: 13, e: 10, cor: '#2f3f63', letras: ['#f0c45a'] }],
    meloy: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 41, e: 7, cor: '#4f8f35', letras: ['#fffaf0'] }, ...[10, w - 76].map(x => soleira(x, h - 10, 66)), ...porta(w, h, '#2f6b22')],
    faculdade: (w, h) => [{ t: 'caixa', x: 0, y: 0, w, h: 8, e: 9, cor: '#7a2a3c' }, { t: 'caixa', x: w / 2 - 62, y: 12, w: 124, h: 20, e: 9, cor: '#7a2a3c', letras: ['#ffe08a'] }, ...[w / 2 - 45, w / 2 - 29, w / 2 + 29, w / 2 + 45].map(x => ({ t: 'coluna', x, r: 4, z0: 0, z1: h - 32, e: 8, cor: '#f1e8d6' })), ...[12, w - 48].map(x => soleira(x, h - 19, 36)), ...porta(w, h, '#7a2a3c')]
  };
  // the item that goes with a front: same place and size as its wall
  const frente = (id, x, W, H, face, o = {}) => Casa.kit.I('rl_' + id, x, 0, W, 1, () => [Casa.kit.P([0, .06, 0, W, .5, H], p => relevo(p, W, H, face, (RELEVO[id] || RELEVO.loja)(W * 16, H, o)))], { noSolid: true, noShadow: true, liso: true, fachada: [id, H, face, o] });
  // a sign board on its post, turned to the street like everything else. (x, y) in tiles, z up to its lower edge, w x h in px
  const tabuleta = (p, x, y, z, w, h, pinta, o = {}) => { const c = o.cor || '#8a6248', e = o.e || .16, x0 = x - w / 32, b = o.b ?? 2; if (o.poste !== 0) (o.dois ? [-w / 42, w / 42 - .1] : [-.06]).forEach(a => { p.box(x + a, y - .05, 0, .13, .13, z + (o.dois ? h : 0) * .4, o.poste || '#6a4f40'); }); p.box(x0 - b / 16, y, z - b, (w + b * 2) / 16, e, h + b * 2, c, lt(c, .35)); p.decal([x0, y + e, z + h], 'y', art(w, h, r => pinta(r, w, h))); };

  function corpo(p, o, w, d) {
    const h = o.h, W = o.W || w, D = o.fundo || d, x0 = o.x0 || 0, corte = [x0, x0 + w], fim = x0 + w >= W - .01, k = CARA[o.id] || { forma: 'reto', pele: 'brita', lado: 'placas' }, R = ramp(k.teto || o.teto || '#8d8f98');
    // from here on the pen counts from the corner of the whole building
    const ox = p.ox, oy = p.oy; p.ox -= x0 * 16 + (d - D) * 16; p.oy += -x0 * 8 + (d - D) * 8;
    if (o.id === 'catedral') catedral(p, o, W, D); else {
      p.box(x0, 0, 0, w, D, h - 8, o.cor, dk(o.cor, .3));
      const m = D / 2, s = k.sobe || (k.forma === 'arco' ? 26 : Math.round(m * 8)), sobe = k.forma === 'duas' ? q => s * (1 - Math.abs(q - .5) * 2) - 2 : k.forma === 'arco' ? q => Math.sqrt(Math.max(0, 1 - (q * 2 - 1) ** 2)) * s - 2 : () => 0;
      if (o.id === 'estadio') { estadio(p, o, W, D); if (fim) lado(p, o, W, D, sobe, { lado: 'placas', pau: '#5d6470', janela: 'larga' }); letreiro(p, o, W, D, corte); }
      else { const reto = k.forma === 'reto'; if (fim && !reto && k.forma !== 'serra') lado(p, o, W, D, sobe, k); const z = FORMAS[k.forma](p, k, R, W, D, h, corte, fim, o); if (k.em) k.em(p, z, R).forEach(([x, fn]) => { if (x >= corte[0] && x < corte[1]) fn(); }); if (reto && Volumes.L[LETREIRO[o.id]]) letreiro(p, o, W, D, corte); if (reto || k.forma === 'serra') { if (reto) mureta(p, k, W, D, h, corte, fim, o); if (fim) lado(p, o, W, D, sobe, k); } if (!reto) letreiro(p, o, W, D, corte); }
    }
    if (x0) contorno(p, p.pt(x0, 0)[0] + 1);
    p.ox = ox; p.oy = oy;
  }
  Object.assign(Casa.kit, { tabuleta });
  return { corpo, frente, CARA, EM, PELES, PAREDES, plano, ramp };
})();
