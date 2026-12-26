/* What shines at night: shop windows, signs, doors, side windows, cabins, lanterns.
   Luzes.prepara(n, nos, canto, tam)  a generator that finds, once per piece of the map, every lit pixel that nothing covers, and gives { m, h }:
     m  the lit pixels in white, stamped on the sheet of darkness, so they keep the colours they have by day
     h  a small picture of the light around them, added over the scene
   Lit by place (a rectangle of the front) or by colour. A new front: one line in FRENTES; anything else with a glow of its own: one line in BRILHOS. */
const Luzes = (() => {
  const N = c => (255 << 24 | parseInt(c.slice(5, 7), 16) << 16 | parseInt(c.slice(3, 5), 16) << 8 | parseInt(c.slice(1, 3), 16)) >>> 0, NEON = ['#ff7ab8', '#6fe0e6', '#ffd35c', '#ff9fd0', '#8c5fd0'];
  // vidro: rectangles of the drawing of the front that are lit; cores: colours lit on what stands out; pinta: colours lit on the wall too; vitral: only the strong colours
  const FRENTES = {
    loja: (w, h, o) => ({ vidro: [[10, h - 44, 44, 30], [w - 54, h - 44, 44, 30]], cores: [max3(N(o.letra)) > 120 ? o.letra : o.letreiro] }),
    museu: () => ({ cores: ['#f0b93a'] }),
    karaoke: () => ({ pinta: NEON }), balada: () => ({ pinta: [...NEON, '#ffc45c', '#ffa65c', '#ff8f7a', '#e86cc6', '#d65fd0', '#c04fd0'] }), jogos: () => ({ pinta: NEON }),
    cinema: () => ({ cores: ['#fff1c4', '#fffaf0', '#ffe08a', '#ffd35c'], pinta: ['#fff1c4', '#fffaf0', '#ffe08a', '#ff9fd0', '#ffd35c'] }),
    boliche: (w, h) => ({ vidro: [[10, h - 36, 56, 24], [w - 66, h - 36, 56, 24]], cores: ['#fff6dc'] }),
    kart: () => ({ cores: ['#fffaf0', '#ffd35c'] }), estadio: () => ({ cores: ['#fffaf0', '#ffd35c'] }),
    biblioteca: (w, h) => ({ vidro: [10, 38, 150, 178].map(x => [x + 4, 29, 26, 36]), cores: ['#f7ecd0'] }),
    burger: (w, h) => ({ vidro: [12, 58, 158, 204].map(x => [x, h - 42, 36, 30]), cores: ['#fff3dc', '#f0b93a'] }),
    catedral: (w, h) => ({ vidro: [[0, 30, w, h - 48]], vitral: true, cores: ['#f0c45a'] }),
    meloy: (w, h) => ({ vidro: [[10, h - 46, 66, 34], [w - 76, h - 46, 66, 34]], cores: ['#fffaf0'] }),
    torre: () => ({ cores: ['#ffe9c0', '#ffe08a'], pinta: ['#ffd98a', '#ffd77a', '#fff6d0', '#ffe9b8', '#ffe9c0', '#ffe08a'] }),
    faculdade: (w, h) => ({ vidro: [[12, h - 56, 36, 36], [w - 48, h - 56, 36, 36]], cores: ['#ffe08a'] })
  };
  const LADO = ['#ffd98a', '#e3ab58', '#ffd77a', '#fff6d0', '#ff9fc4', '#8fe0e0'].map(N);
  // light without a lit picture of its own: [x, y, z, radius in px, colour, strength], counted from the corner of the item
  const BRILHOS = { naArvore: [[2, 2, 90, 74, '#ffb45c', .22], [2, 2, 180, 40, '#ffe08a', .5]], totemBurger: [[.5, .5, 92, 46, '#ff9fc4', .45]],
    naFogo: [[1, 1, 14, 88, '#ff9a4a', .75]], caFogo: [[1, 1, 14, 88, '#ff9a4a', .75]], pqRoda: [[2.5, 1, 78, 84, '#b8a0ff', .4]], pqCarro: [[2.5, 2.5, 26, 62, '#ffc45c', .42]],
    zooTanque1: [[1.4, 1, 38, 52, '#6fd0ee', .5], [3.6, 1, 38, 52, '#6fd0ee', .5]], zooTanque2: [[1.6, 1, 38, 56, '#4f9ff0', .5], [5.2, 1, 38, 56, '#4f9ff0', .5]], zooTanque3: [[1.5, 1, 38, 60, '#b08cff', .6]], zooPolvo: [[1, 1, 34, 46, '#6fd0ee', .45]] };
  const max3 = v => Math.max(v & 255, v >> 8 & 255, v >> 16 & 255), min3 = v => Math.min(v & 255, v >> 8 & 255, v >> 16 & 255);
  const quente = v => (v & 255) > 225 && (v >> 8 & 255) > 150 && (v >> 16 & 255) < 215;
  function regra(n, frentes) {
    const w = n.wall, i = n.item;
    if (w) { if (!w.face || w.ax !== 'Y') return null; const f = frentes.find(q => w.a >= q.x && w.a < q.x + q.w || n.box[0] >= q.x - .5 && n.box[0] < q.x + q.w - .5); if (!f || w.c !== f.y) return null; const { k, id } = f, T = Casa.kit.T, V = k.vidro || [], P = (k.pinta || []).map(N), c0 = Math.round(n.box[0] - f.x) * 16; if (!V.length && !P.length) return null;
      return (v, x, y) => { const c = x + T * 16, q = y + f.h - T * 8 - (c >> 1), u = c + c0; return P.includes(v) || V.some(([a, b, l, m]) => u >= a && u < a + l && q >= b && q < b + m) && (k.vitral ? max3(v) - min3(v) > 70 : max3(v) > 105); }; }
    if (!i || i.anim) return null;
    if (i.fachada) { const k = frentes.find(q => q.i === i).k, C = [...k.cores || [], ...k.pinta || []].map(N); return v => C.includes(v); }
    if (i.portal) return v => (v & 255) > 205 && (v >> 8 & 255) > 170 && (v >> 16 & 255) > 100;
    if (i.predio) { const id = i.id.replace(/^pd\d*_/, ''), o = Volumes.L[id === 'tok' ? 'topstop' : id === 'car' ? 'carros' : id], C = [...LADO, ...(o?.luz || []).map(N)]; return v => C.includes(v); }
    if (/^naCasa/.test(i.id)) { const C = Volumes.L.cabanaA.luz.map(N).filter(v => max3(v) > 190); return v => C.includes(v); }
    if (i.id === 'totemBurger') { const C = ['#fff1c4', '#f0b93a', '#fff3dc'].map(N); return v => C.includes(v); }
    if (i.luz) return quente; return null;
  }
  const folha = {}; const usa = (k, w, h) => { const c = folha[k] ||= document.createElement('canvas'); c.width = w; c.height = h; return c.getContext('2d', k === 'm' ? undefined : { willReadFrequently: true }); };
  function* prepara(n, nos, [ox, oy], { w, h }) {
    const frentes = nos.filter(q => q.item?.fachada).map(q => { const i = q.item, [id, H, , o] = i.fachada; return { i, id, x: i.x, y: i.y, w: i.w, h: H, k: (FRENTES[id] || FRENTES.loja)(i.w * 16, H, o) }; });
    // back to front, as they are drawn
    const ordem = [], visto = new Set(), visita = q => { if (visto.has(q)) return; visto.add(q); q.behind.forEach(visita); ordem.push(q); }; for (const q of nos) visita(q); yield;
    const g = usa('m', w, h), luzes = []; let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (const q of ordem) {
      if (q.wall && !q.tall && q.wall.face) continue; const s = q.um || q.get(), X = Math.round(s.sx - ox), Y = Math.round(s.sy - oy), a = s.img.width, b = s.img.height, bate = luzes.some(l => l[0] < X + a && X < l[2] && l[1] < Y + b && Y < l[3]);
      if (bate) { g.globalCompositeOperation = 'destination-out'; g.drawImage(s.img, X, Y); g.globalCompositeOperation = 'source-over'; }
      const r = regra(q, frentes); if (!r) continue;
      const t = usa('t', a, b); t.drawImage(s.img, 0, 0); const m = t.getImageData(0, 0, a, b), d = new Uint32Array(m.data.buffer); let c = 0, l = a, k = b, e = 0, f = 0;
      for (let j = 0, p = 0; j < b; j++) for (let i = 0; i < a; i++, p++) if (d[p]) { if (r(d[p] >>> 0, i + s.dx, j + s.dy)) { c++; if (i < l) l = i; if (j < k) k = j; if (i >= e) e = i + 1; f = j + 1; } else d[p] = 0; }
      if (c) { t.putImageData(m, 0, 0); g.drawImage(folha.t, X, Y); luzes.push([X + l, Y + k, X + e, Y + f]); x0 = Math.min(x0, X + l); y0 = Math.min(y0, Y + k); x1 = Math.max(x1, X + e); y1 = Math.max(y1, Y + f); }
      yield;
    }
    const pontos = nos.filter(q => BRILHOS[q.item?.id]).flatMap(q => BRILHOS[q.item.id].map(([a, b, z, r, c, f]) => { const [u, v] = Casa.toScreen(q.item.x + a, q.item.y + b, z); return [u - ox, v - oy, r, c, f]; })); pontos.forEach(([u, v, r]) => { x0 = Math.min(x0, u - r); x1 = Math.max(x1, u + r); y0 = Math.min(y0, v - r); y1 = Math.max(y1, v + r); });
    if (x1 <= x0) return {};
    // the light around: a quarter of the size, spread in two widths
    const F = 48; x0 = Math.max(0, x0 - F) & ~3; y0 = Math.max(0, y0 - F) & ~3; const W = Math.ceil((Math.min(w, x1 + F) - x0) / 4), H = Math.ceil((Math.min(h, y1 + F) - y0) / 4), q = usa('h', W, H); q.imageSmoothingQuality = 'medium'; q.drawImage(folha.m, x0, y0, W * 4, H * 4, 0, 0, W, H); yield;
    const m = q.getImageData(0, 0, W, H), src = new Float32Array(W * H * 3), out = new Float32Array(W * H * 3); for (let i = 0; i < W * H; i++) { const a = m.data[i * 4 + 3] / 255; for (let c = 0; c < 3; c++) src[i * 3 + c] = m.data[i * 4 + c] * a; } yield;
    const passa = (s, r) => { const t = new Float32Array(s.length), u = new Float32Array(s.length), k = 1 / (r * 2 + 1); for (let y = 0; y < H; y++) for (let c = 0; c < 3; c++) { let v = 0; for (let x = -r; x < W; x++) { if (x + r < W) v += s[(y * W + x + r) * 3 + c]; if (x - r - 1 >= 0) v -= s[(y * W + x - r - 1) * 3 + c]; if (x >= 0) t[(y * W + x) * 3 + c] = v * k; } }
      for (let x = 0; x < W; x++) for (let c = 0; c < 3; c++) { let v = 0; for (let y = -r; y < H; y++) { if (y + r < H) v += t[((y + r) * W + x) * 3 + c]; if (y - r - 1 >= 0) v -= t[((y - r - 1) * W + x) * 3 + c]; if (y >= 0) u[(y * W + x) * 3 + c] = v * k; } } return u; };
    let p = src; for (const [r, f] of [[1, .22], [2, .34], [4, .55]]) { p = passa(p, r); yield; p = passa(p, r); for (let i = 0; i < p.length; i++) out[i] += p[i] * f; yield; }
    pontos.forEach(([u, v, r, c, f]) => { const a = (u - x0) / 4, b = (v - y0) / 4, R = r / 4, C = N(c), K = [C & 255, C >> 8 & 255, C >> 16 & 255]; for (let y = Math.max(0, b - R | 0); y < Math.min(H, b + R); y++) for (let x = Math.max(0, a - R | 0); x < Math.min(W, a + R); x++) { const e = 1 - Math.hypot(x - a, y - b) / R; if (e > 0) for (let i = 0; i < 3; i++) out[(y * W + x) * 3 + i] += K[i] * e * e * f; } });
    for (let i = 0; i < W * H; i++) { for (let c = 0; c < 3; c++) out[i * 3 + c] *= 1 - m.data[i * 4 + 3] / 255 * .8; const a = Math.max(out[i * 3], out[i * 3 + 1], out[i * 3 + 2]); if (a < 3) { m.data[i * 4 + 3] = 0; continue; } const k = 255 / a; for (let c = 0; c < 3; c++) m.data[i * 4 + c] = out[i * 3 + c] * k; m.data[i * 4 + 3] = Math.min(150, a); }
    const halo = document.createElement('canvas'), branco = document.createElement('canvas'); halo.width = W; halo.height = H; halo.getContext('2d').putImageData(m, 0, 0); yield;
    branco.width = W * 4; branco.height = H * 4; const k = branco.getContext('2d'); k.drawImage(folha.m, -x0, -y0); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff'; k.fillRect(0, 0, W * 4, H * 4); yield;
    // cut in squares, at full size, only where there is some light: far less to add on every frame
    const L = 32, z = []; for (let j = 0; j < H; j += L) for (let i = 0; i < W; i += L) { let tem = false; for (let y = j; y < Math.min(H, j + L) && !tem; y++) for (let x = i; x < Math.min(W, i + L); x++) if (m.data[(y * W + x) * 4 + 3]) { tem = true; break; } if (!tem) continue;
      const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = L * 4; g.imageSmoothingEnabled = true; g.drawImage(halo, -i * 4, -j * 4, W * 4, H * 4); z.push([i * 4, j * 4, c]); if (z.length % 6 === 0) yield; }
    return { m: branco, h: halo, z, x: x0, y: y0 };
  }
  // on the darkness: the light falls on what is around, then the lit pixels themselves
  const carimba = (c, a) => { if (!a?.m) return c; const g = c.getContext('2d'); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .8; g.drawImage(a.h, a.x, a.y, a.h.width * 4, a.h.height * 4); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(a.m, a.x, a.y); return c; };
  const pinta = (g, a, x, y, V) => a?.z?.forEach(([i, j, c]) => { const X = Math.round(x + a.x + i), Y = Math.round(y + a.y + j); if (X < V.w && Y < V.h && X > -c.width && Y > -c.height) g.drawImage(c, X, Y); });
  return { prepara, carimba, pinta };
})();
