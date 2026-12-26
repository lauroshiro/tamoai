/* Lani: golden retriever em pixel art, mesmo traço e escala do boneco (avatar.js), sem dependências.
   Lani.draw(ctx, {x, y, scale, dir, pose, wag})  (x, y) = ponto no chão no meio das patas
   dir: "se" | "sw" | "ne" | "nw"
   pose: "stand", "w0" a "w7" (andando, em ciclo), "sit", "lie" (deitada) ou "happy" (sentada, feliz com carinho)
   wag: 0 ou 1, posição do rabo; alterne a cada 120 a 200 ms para abanar.
   Lani.walkPose(d) escolhe o quadro pela distância andada na tela, em pixels do sprite.
   roupa (opcional): { corpo, cor, cabeca, corCabeca, tosa, limpa }, sempre conferida por Lani.veste(obj)
     corpo: ver Lani.CORPO; cabeca: ver Lani.CABECA; tosa: ver Lani.TOSA; cores "#rrggbb"; limpa: hora do banho, brilha por 10 min
     molhada: true desenha espuma (só no banho)
   Lani.head(dir, pose) dá o topo da cabeça em relação ao ponto do chão, para corações ou balão.
   Sprite de 40x32, âncora em (19, 29): use Lani.W/H/AX/AY. */
(function (root) {
  const W = 40, H = 32, AX = 19, AY = 29, INK = '#1d2130', suave = c => '#' + [1, 3, 5].map((i, k) => Math.round(parseInt(c.substr(i, 2), 16) * .36 + [48, 26, 29][k] * .64).toString(16).padStart(2, '0')).join('');
  const G = '#dd9f50', GL = '#f1c47c', GH = '#fbe0a8', GD = '#bd7d3b', EAR = '#a8652f', ED = '#8a4f27', RED = '#c23a22', TAG = '#f2cf56', TNG = '#ee7d87';
  const lite = (h, t, w = 255) => '#' + [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(v + (w - v) * t).toString(16).padStart(2, '0'); }).join('');
  const CORPO = ['nada', 'colete', 'trico', 'poa', 'capa', 'bandana'], CABECA = ['nada', 'laco', 'gorro', 'coroa', 'flor', 'festa'], TOSA = ['natural', 'curtinha', 'leao', 'pompom'], HEX = /^#[0-9a-f]{6}$/i;
  function veste(o) { o = o && typeof o === 'object' ? o : {}; const um = (v, l) => l.includes(v) ? v : l[0], cor = (v, d) => typeof v === 'string' && HEX.test(v) ? v.toLowerCase() : d; return { corpo: um(o.corpo, CORPO), cor: cor(o.cor, '#c4362f'), cabeca: um(o.cabeca, CABECA), corCabeca: cor(o.corCabeca, '#d9478a'), tosa: um(o.tosa, TOSA), limpa: Number.isFinite(o.limpa) ? o.limpa : 0, molhada: o.molhada === true }; }
  function build(back, pose, wag, R) {
    const g = new Array(W * H).fill(null);
    const px = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = c; };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const blob = (x, y, w, h, c, r = 1) => { for (let j = 0; j < h; j++) { const t = Math.max(0, r - j, r - (h - 1 - j)); box(x + t, y + j, w - 2 * t, 1, c); } };
    // Outline a part against what is already there, so overlapping parts stay readable
    const part = fn => { const old = g.slice(); g.fill(null); fn(); const now = g.slice(); for (let i = 0; i < g.length; i++) g[i] = old[i];
      const on = (x, y) => x >= 0 && y >= 0 && x < W && y < H && now[y * W + x];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (now[y * W + x]) g[y * W + x] = now[y * W + x]; else if (old[y * W + x] && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g[y * W + x] = GD; } };
    const fr = /^w[0-7]$/.test(pose) ? +pose[1] : -1, wk = fr >= 0, low = pose === 'lie', sit = pose === 'sit' || pose === 'happy', happy = pose === 'happy';
    const step = p => { p %= 1; if (p < .5) return [1 - 4 * p, 0]; const q = (p - .5) * 2; return [-Math.cos(Math.PI * q), Math.round(2 * Math.sin(Math.PI * q))]; };
    const leg = (x, y, bottom, p, c, paw) => { const [f, up] = wk ? step(fr / 8 + p) : [0, 0], n = bottom - y - up; for (let j = 0; j < n; j++) box(x + Math.round(f * 2 * j / n), y + j, 3, 1, c); const a = x + Math.round(f * 2); box(a, y + n - 1, 4, 2, paw); };
    const bob = wk && fr % 4 < 2 ? 1 : 0;

    // clothes recolour the fur that is already drawn inside a region, so they follow every pose
    const FUR = [G, GL, GH, GD], C = R.cor, CL = lite(C, .3), CD = lite(C, .3, 20), short = R.tosa === 'curtinha' || R.tosa === 'leao', DUO = lite(C, .72);
    const dress = (x0, x1, y0, y1, cape) => { if (R.corpo === 'nada' || R.corpo === 'bandana') return; if (R.corpo === 'capa') { x0 -= 3; y1 = cape; }
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W + x, k = FUR.indexOf(g[i]); if (k < 0) continue; let c = k === 3 ? CD : k ? CL : C; if (R.corpo === 'trico' && x % 4 < 2) c = k === 3 ? lite(DUO, .25, 20) : DUO; if (R.corpo === 'poa' && (x + (y >> 1) % 2 * 2) % 4 === 0 && y % 2 === 0) c = '#fffaf0'; if ((x === x1 || x === x0) && R.corpo !== 'trico') c = DUO; g[i] = c; } };
    const puff = (x, y, r = 2) => { if (R.tosa === 'pompom') part(() => { blob(x, y, 6, 5, GH, r); box(x + 1, y + 3, 4, 1, GL); }); };
    const hat = (x, y) => { const k = R.corCabeca, l = lite(k, .35), d = lite(k, .3, 20); if (R.cabeca === 'nada') return; x += back ? 0 : 1;
      if (R.cabeca === 'laco') { blob(x + 1, y - 2, 4, 4, k); blob(x + 7, y - 2, 4, 4, k); box(x + 5, y - 1, 2, 2, d); px(x + 2, y - 1, l); px(x + 8, y - 1, l); }
      if (R.cabeca === 'gorro') { blob(x + 2, y - 2, 8, 4, k, 1); box(x + 3, y - 1, 3, 1, l); box(x + 1, y + 1, 10, 2, '#fffaf0'); blob(x - 1, y - 2, 3, 3, '#fffaf0'); }
      if (R.cabeca === 'coroa') { box(x + 2, y, 8, 2, '#f2cf56'); [2, 5, 9].forEach(i => box(x + i, y - 2, 1, 2, '#f2cf56')); px(x + 6, y - 2, '#f2cf56'); px(x + 4, y + 1, k); px(x + 7, y + 1, k); box(x + 2, y + 1, 1, 1, '#d6a83a'); }
      if (R.cabeca === 'flor') { [[0, -2], [-2, 0], [2, 0], [0, 2]].forEach(([a, b]) => box(x + 3 + a, y + b, 2, 2, k)); box(x + 3, y, 2, 2, '#f2cf56'); px(x + 3, y - 2, l); }
      if (R.cabeca === 'festa') { box(x + 5, y - 3, 2, 1, '#f2cf56'); box(x + 5, y - 2, 2, 1, k); box(x + 4, y - 1, 4, 1, DUO); box(x + 3, y, 6, 2, k); px(x + 5, y, l); }
    };
    const tail = () => {
      if (short) { if (low || sit) part(() => { box(3, low ? 25 : 24, 9, 2, G); if (wag) box(2, low ? 23 : 21, 2, 3, G); if (R.tosa === 'leao') blob(1, (low ? 23 : 22) - (wag ? 3 : 0), 4, 4, EAR); }); else { const y = back ? 12 : 9; part(() => { box(wag ? 4 : 6, y + 1 + bob, 2, 7, G); box(wag ? 5 : 7, y + 7 + bob, 4, 2, G); if (R.tosa === 'leao') blob(wag ? 3 : 5, y - 2 + bob, 4, 4, EAR); }); } return; }
      if (low) { part(() => { blob(2, 23, 9, 4, GL); box(4, 23, 6, 1, G); px(2, 25, GH); if (wag) blob(2, 21, 4, 4, GL); }); return; }
      if (sit) { part(() => { if (wag) { blob(2, 18, 5, 6, GL); blob(4, 22, 8, 4, G); px(3, 18, GH); } else { blob(1, 23, 11, 4, GL); box(4, 23, 7, 1, G); px(1, 25, GH); } }); return; }
      const y = back ? 12 : 9;
      part(() => { if (wag) { blob(3, y + 1 + bob, 4, 8, GL); blob(5, y + 5 + bob, 5, 5, G); box(4, y + 2 + bob, 1, 4, GH); } else { blob(5, y - 1 + bob, 4, 8, GL); blob(6, y + 4 + bob, 5, 5, G); box(6, y + bob, 1, 4, GH); } });
    };
    const head = (x, y) => { if (R.tosa === 'leao') part(() => { blob(x - 2, y - 1, 16, 14, EAR, 3); box(x, y + 1, 1, 9, '#c07a3d'); box(x + 3, y + 11, 8, 1, '#c07a3d'); }); skull(x, y); hat(x, y); };
    const skull = (x, y) => part(() => {
      // 12 wide skull with drop ears; the muzzle points to the walking direction
      if (back) {
        blob(x + 9, y + 5, 5, 4, GL); px(x + 13, y + 5, INK); px(x + 13, y + 6, INK);
        blob(x + 1, y, 11, 10, G, 2); box(x + 3, y + 1, 5, 1, GL); box(x + 10, y + 3, 2, 5, GD);
        blob(x, y + 2, 3, 7, EAR); box(x + 2, y + 3, 1, 5, ED); blob(x + 10, y + 1, 3, 6, EAR); 
      } else {
        blob(x + 1, y, 12, 10, G, 2); box(x + 4, y + 1, 5, 1, GL); box(x + 7, y + 2, 2, 3, GL);
        blob(x + 11, y + 2, 3, 6, ED); 
        blob(x + 6, y + 5, 8, 5, GH); box(x + 7, y + 9, 6, 1, GL);
        box(x + 10, y + 5, 3, 2, INK); px(x + 10, y + 5, '#5a5f74'); px(x + 11, y + 7, GD);
        if (happy) { box(x + 5, y + 4, 2, 1, INK); px(x + 4, y + 5, INK); px(x + 7, y + 5, INK); box(x + 11, y + 3, 1, 1, INK); px(x + 10, y + 4, INK); px(x + 12, y + 4, INK); }
        else { box(x + 5, y + 3, 2, 2, INK); px(x + 5, y + 3, '#fbfdff'); box(x + 10, y + 3, 2, 2, INK); px(x + 10, y + 3, '#fbfdff'); }
        if (happy || wk) { box(x + 9, y + 8, 3, 1, INK); box(x + 9, y + 9, 2, happy ? 3 : 2, TNG); } else box(x + 9, y + 8, 3, 1, GD);
        blob(x, y + 2, 4, 8, EAR); box(x + 3, y + 3, 1, 6, ED); box(x + 1, y + 2, 2, 1, '#c07a3d');
      }
    });
    const collar = (x, y, w) => { if (R.corpo === 'bandana') { box(x, y, w, 2, C); if (back) { box(x + 1, y + 2, w - 3, 1, C); return; } box(x, y + 2, w, 1, C); box(x + 1, y + 3, w - 1, 1, C); box(x + 2, y + 4, w - 3, 1, CD); px(x + 2, y + 1, DUO); px(x + 4, y + 2, DUO); return; } box(x, y, w, 2, RED); if (!back) { px(x + w - 3, y + 2, TAG); px(x + w - 3, y + 1, TAG); } };

    let hx, hy;
    if (low) {
      hx = 22; hy = back ? 11 : 14;
      if (back) head(hx, hy);
      part(() => { blob(6, 17, 22, 11, G, 3); box(10, 18, 12, 1, GL); box(9, 26, 16, 1, GD); box(20, 20, 7, 6, back ? G : GL); });
      dress(12, 25, 16, 25, 21);
      if (!back) { part(() => { blob(24, 25, 10, 3, GL); box(31, 25, 2, 2, GH); }); collar(21, 21, 6); }
      part(() => { blob(7, 19, 9, 9, G, 2); box(9, 20, 4, 1, GL); blob(12, 26, 6, 3, GL); }); if (R.corpo !== 'nada') dress(12, 16, 18, 21, 20);
      tail(); if (!back) head(hx, hy);
    } else if (sit) {
      hx = back ? 17 : 18; hy = back ? 6 : 7;
      if (back) { part(() => { leg(22, 20, 26, 0, GD, GD); }); head(hx, hy); } else { tail(); part(() => leg(24, 20, 27, 0, GD, G)); }
      part(() => { for (let j = 0; j < 11; j++) box(18 - Math.round(j * .8), 15 + j, 9 + Math.round(j * .55), 1, G); if (!back) { blob(21, 16, 6, 7, GL); box(22, 17, 3, 5, GH); } else box(19, 18, 1, 6, GL); }); dress(12, 30, 15, 23, 23);
      if (!back) part(() => leg(20, 21, 28, 0, G, GL));
      part(() => { blob(8, 18, 11, 10, G, 3); box(11, 19, 4, 1, GL); if (!back) blob(13, 26, 7, 3, GL); else box(10, 27, 8, 1, GD); });
      puff(20, 25); collar(back ? 19 : 20, back ? 16 : 17, back ? 7 : 7); if (back) tail(); else head(hx, hy);
    } else {
      hx = 22; hy = (back ? 3 : 7) + bob;
      const s = back ? -1 : 1, top = x => (back ? 15 : 14) + bob + Math.round((x - 17) * .14 * s), f = back ? -2 : 0;
      if (!back) tail();
      leg(24, 21, 27 + f, .5, GD, GD); leg(12, 21, back ? 27 : 26, 0, GD, GD);
      if (back) head(hx, hy);
      part(() => { for (let x = 8; x < 28; x++) { const e = x === 8 || x === 27 ? 2 : x === 9 || x === 26 ? 1 : 0; for (let y = top(x) + e; y < top(x) + 8 - e; y++) px(x, y, y > top(x) + 6 ? GD : y === top(x) + 1 && x > 10 && x < 20 ? GL : G); }
        if (!back) { blob(22, 17 + bob, 6, 6, GL); box(24, 18 + bob, 3, 3, GH); } for (let x = 12; x < 22; x += 3) px(x, top(x) + 8, GL); });
      part(() => { blob(20, 19 + f + bob, 4, 4, G); leg(20, 21 + f, 28 + f, 0, G, GL); });
      part(() => { blob(7, 17 + bob, 7, 7, G, 2); leg(8, 22, 28, .5, G, GL); }); dress(12, 24, 10, 21 + (back ? -1 : 0), 19); if (!wk) { puff(7, 25); puff(19, 25 + f); }
      collar(back ? 23 : 22, (back ? 13 : 17) + bob, 5);
      if (back) tail(); else head(hx, hy);
    }
    if (R.tosa === 'pompom') { const [a, b] = low ? [0, 21 - (wag ? 2 : 0)] : sit ? [wag ? 1 : 0, wag ? 16 : 22] : [wag ? 1 : 3, (back ? 11 : 8) + bob - (wag ? 0 : 1)]; puff(a, b); }
    if (R.molhada) { [[9, 14], [15, 12], [21, 14], [12, 18], [18, 19], [25, 7], [29, 6], [7, 20]].forEach(([a, b], i) => { if (g[(b + 2) * W + a + 1]) { blob(a, b + (i + (wag ? 1 : 0)) % 2, 4, 3, i % 2 ? '#dff3f8' : '#ffffff'); } }); }
    const o = g.slice();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!g[j * W + i] && ((i && g[j * W + i - 1]) || (i < W - 1 && g[j * W + i + 1]) || (j && g[(j - 1) * W + i]) || (j < H - 1 && g[(j + 1) * W + i]))) o[j * W + i] = suave((j && g[(j - 1) * W + i]) || (i < W - 1 && g[j * W + i + 1]) || (i && g[j * W + i - 1]) || g[(j + 1) * W + i]);
    return { o, top: [hx + 6 - AX, hy - AY] };
  }
  const cache = new Map();
  function get(dir = 'se', pose = 'stand', wag = 0, roupa) {
    const R = veste(roupa), k = dir + pose + (wag ? 1 : 0) + [R.corpo, R.cor, R.cabeca, R.corCabeca, R.tosa, R.molhada].join(); let c = cache.get(k); if (c) return c;
    const flip = dir === 'sw' || dir === 'nw', { o, top } = build(dir === 'ne' || dir === 'nw', pose, wag, R);
    const img = document.createElement('canvas'); img.width = W; img.height = H; const q = img.getContext('2d');
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = o[j * W + i]; if (v) { q.fillStyle = v; q.fillRect(flip ? 2 * AX - i : i, j, 1, 1); } }
    c = { img, top: { x: flip ? -top[0] : top[0], y: top[1] } }; if (cache.size > 900) cache.clear(); cache.set(k, c); return c;
  }
  const STRIDE = 18;
  root.Lani = {
    W, H, AX, AY, STRIDE, name: 'Lani',
    CORPO, CABECA, TOSA, veste,
    sprite: (dir, pose, wag, roupa) => get(dir, pose, wag, roupa).img, head: (dir, pose) => get(dir, pose).top,
    walkPose: d => 'w' + Math.floor((((d / STRIDE) % 1 + 1) % 1) * 8),
    draw(ctx, o) { const s = o.scale || 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(get(o.dir, o.pose, o.wag, o.roupa).img, Math.round(o.x - AX * s), Math.round(o.y - AY * s), W * s, H * s);
      const L = o.roupa && Number(o.roupa.limpa); if (L && Date.now() - L < 6e5 && Date.now() >= L) { const q = o.wag ? [[-15, -20], [4, -28]] : [[-6, -24], [15, -18]]; ctx.fillStyle = '#ffffff'; q.forEach(([a, b]) => { ctx.fillRect(Math.round(o.x + a * s), Math.round(o.y + (b - 1) * s), s, s * 3); ctx.fillRect(Math.round(o.x + (a - 1) * s), Math.round(o.y + b * s), s * 3, s); }); } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
