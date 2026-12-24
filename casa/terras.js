/* The land between the places: one big island. North (top of the screen) are the snowy mountains, south is the sea.
     Terras.MUNDO  island on the grid -> [x, y] of its corner, in tiles, seen from the square
     Terras.PECAS  the pieces that are only land (43 to 57): mountains, snow fields, the thaw, blocks of shops seen from behind, meadows and the seafront
     Terras.funde(n, x, y)  colour that a neighbour lends to the edge of island n, or null */
const Terras = (() => {
  const { I, P, art, lit, dim, seeded, INK, arvore: tree, banco: bench, canteiro: flowers, poste: post, por: put } = Casa.kit, UP = Casa.UP, { pinheiro, palmeira, grao } = Natureza;
  const f = (v, m = 1) => ((v % m) + m) % m, liso = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, s = t => t * t * (3 - 2 * t), h = (i, j) => { const q = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return q - Math.floor(q); }; return (h(a, b) * (1 - s(u)) + h(a + 1, b) * s(u)) * (1 - s(v)) + (h(a, b + 1) * (1 - s(u)) + h(a + 1, b + 1) * s(u)) * s(v); };
  const AGUA = '#4aa3bd', onda = (x, y) => liso(x * .16, y * .16) * .6 + liso(x * .5, y * .5) * .4;

  // island: [x, y, width, land]. Land is what its edge looks like: n snow, m where the snow melts into grass, g grass, a sand, c city stone
  const MUNDO = {
    43: [-26, -100, 100, 'n'], 44: [74, -100, 100, 'n'],
    45: [-26, -80, 46, 'n'], 39: [20, -80, 54, 'n'], 46: [74, -80, 100, 'n'],
    53: [-26, -60, 100, 'm'], 54: [74, -60, 100, 'm'],
    57: [-26, -40, 88, 'g'], 30: [62, -40, 28, 'g'], 42: [90, -40, 32, 'g'], 31: [122, -40, 25, 'g'], 48: [147, -40, 27, 'g'],
    7: [-26, -20, 88, 'c'], 55: [62, -20, 55, 'g'], 56: [117, -20, 57, 'g'],
    47: [-26, 0, 26, 'g'], 2: [0, 0, 92, 'c'], 6: [92, 0, 82, 'c'],
    49: [-26, 20, 28, 'g'], 13: [2, 20, 34, 'g'], 14: [36, 20, 95, 'g'], 50: [131, 20, 43, 'g'],
    51: [-26, 40, 84, 'a'], 52: [58, 40, 84, 'a'], 11: [142, 40, 32, 'a']
  };
  // the coast: strips of water around the land, only to look at. [x, y, width, land next to it, side]
  const COSTA = {}; { let n = 58; const L = { '-100': 'n', '-80': 'n', '-60': 'm', '-40': 'g', '-20': 'g', 0: 'g', 20: 'g', 40: 'a' }; Object.entries(L).forEach(([y, t]) => { MUNDO[n] = [-32, +y, 6, t]; COSTA[n++] = 'o'; MUNDO[n] = [174, +y, 6, t]; COSTA[n++] = 'l'; }); [[-32, 70], [38, 70], [108, 72]].forEach(([x, w]) => { MUNDO[n] = [x, -120, w, 'n']; COSTA[n++] = 'n'; }); [[-32, 90], [58, 90], [148, 32]].forEach(([x, w]) => { MUNDO[n] = [x, 60, w, 'a']; COSTA[n++] = 's'; }); }
  const FUNDO = Object.keys(MUNDO).map(Number).sort((a, b) => MUNDO[a][1] - MUNDO[b][1] || MUNDO[a][0] - MUNDO[b][0]);
  // the picture of the world: corner, size in tiles, room above for the mountains; naFoto gives the place in it, from 0 to 1
  const FOTO = { x: -32, y: -106, w: 212, d: 172, alto: 230 }, naFoto = (X, Y) => [(X - FOTO.x - Y + FOTO.y + FOTO.d) / (FOTO.w + FOTO.d), ((X - FOTO.x + Y - FOTO.y) * 8 + FOTO.alto) / ((FOTO.w + FOTO.d) * 8 + FOTO.alto)];
  const em = (X, Y) => FUNDO.find(n => { const [x, y, w] = MUNDO[n]; return X >= x && X < x + w && Y >= y && Y < y + 20; });

  /* ---------- colours of the ground, in tiles of the whole world, so one piece follows the other ---------- */
  const neve = (x, y, k) => k > .985 ? '#ffffff' : k < .06 ? '#dbe7f3' : onda(x, y) > .62 ? '#f8fbff' : (Math.floor(x) + Math.floor(y)) % 2 ? '#eef4fb' : '#ebf2fa';
  const relva = (x, y, k) => { const o = onda(x, y), t = Math.floor(x) + Math.floor(y); return k > .993 && t % 3 === 0 ? ['#f7ecd0', '#e8b53a', '#d98ab8'][Math.floor(x + 99) % 3] : k < .06 ? '#5b9150' : k > .94 ? '#83b468' : o > .64 ? '#76ad60' : o < .34 ? '#5f9552' : t % 2 ? '#6da159' : '#69995a'; };
  const areia = (x, y, k) => k < .07 ? '#dcbf86' : k > .96 ? '#fff1cf' : f(x * .5 + Math.sin(y * .8) * .4, 1.6) < .08 ? '#e4c88f' : '#ecd3a0';
  // the thaw: snow in the north, then patches, then cold grass that turns green
  const feitas = {}, mistura = (a, b, u) => { u = Math.round(u * 6) / 6; return feitas[a + b + u] ||= '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, '0')).join(''); };
  const degelo = (x, y, k) => { const u = (y + 60) / 20, v = u * 1.7 + .02 + (onda(x * 1.5, y * 1.5) - .5) * .9; if (v < .42) return v > .36 ? '#d3e0ea' : neve(x, y, k); return mistura(relva(x, y, k), '#a3ae90', Math.max(0, Math.min(.75, (1.02 - v) * 1.35))); };
  const COR = { n: neve, m: degelo, g: relva, a: areia };
  // paths: lines from place to place, in tiles of the world
  const TRILHAS = [[[-22, -82], [160, -82]], [[-8, -67], [-9, -82]], [[88, -70], [97, -75], [97, -82]], [[-20, -70], [-8, -67], [6, -68.5], [21, -68.5]], [[73, -68.5], [88, -70], [104, -65], [101, -58], [108, -50], [106, -39]], [[108, -50], [128, -53], [134, -39]], [[-8, -67], [-12, -59], [-4, -51], [4, -46], [4, -29]], [[4, -46], [30, -50], [60, -48], [80, -53], [108, -50]], [[128, -53], [148, -48.5], [158, -44], [158, -30], [166, -22], [166, -9]], [[30, -50], [36, -40], [36, -29]], [[75.5, -21], [75.5, -12]], [[107, -21], [107, -9]], [[134, -21], [134, -9]], [[-13, -1], [-13, 10], [1, 10]], [[-13, 10], [-14, 22], [-10, 32], [-10, 42]], [[-12, 28], [3, 27]], [[130, 37], [140, 34], [150, 30], [166, 26], [166, 19]], [[150, 30], [152, 41]], [[-13, 10], [-19, -1]]];
  // running water: from the foot of the mountain, by the camp, to the pond behind the shops; the brook of the wood ends there too. [x, y, half width]
  const RIOS = [[[147.5, -52, .3], [146.6, -48, 1.2], [145.6, -42, 2.6], [145.6, -20, 2.6], [145.6, -15, 2.8]], [[113.4, -20.5, 1.2], [114, -17.5, 1.1], [119, -14.6, 1.1], [128, -15.4, 1.2], [138, -15, 1.6]]].flatMap(l => l.slice(1).map((q, i) => [l[i], q]));
  const rio = (x, y) => { if (y < -53 || y > -8 || x < 108 || x > 158) return 9; let m = 9; for (const [[a, b, r], [c, d, s]] of RIOS) { const u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); m = Math.min(m, Math.hypot(x - a - (c - a) * u, y - b - (d - b) * u) - r - (s - r) * u); } m = Math.min(m, (Math.hypot((x - 145) / 8.5, (y + 14.8) / 3.4) - 1) * 3.4); return m + (onda(x * 2, y * 2) - .5) * .5; };
  const SEG = TRILHAS.flatMap(l => l.slice(1).map((q, i) => [...l[i], ...q])), reta = ([a, b, c, d], x, y) => { const u = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * u, y - b - (d - b) * u); }, casas = new Map();
  // only the lines that pass by this tile are measured, so the ground is painted fast
  const perto = (x, y) => { const k = Math.floor(x) * 1000 + Math.floor(y); let l = casas.get(k); if (!l) casas.set(k, l = SEG.filter(s => reta(s, Math.floor(x) + .5, Math.floor(y) + .5) < 4)); if (!l.length) return 9; let m = 9; for (const s of l) m = Math.min(m, reta(s, x, y)); return m + (onda(x * 2, y * 2) - .5) * .7; };
  const mar = x => 14.2 + Math.sin(x * .21) * .8 + Math.sin(x * .083) * 1.1; // where the water starts, along the seafront
  const chao = (n, x, y) => {
    const [ox, oy, w, t] = MUNDO[n], X = x + ox, Y = y + oy, k = grao(x + n, y);
    if (COSTA[n]) { // how far from the land, with bays and capes, then rock or sand, foam and shallow water
      const dx = Math.max(-26 - X, X - 174, 0), dy = Math.max(-100 - Y, Y - 60, 0); let d = Math.hypot(dx, dy) - onda(X * 1.3 + 40, Y * 1.3) * 3.6 + .5; const q = Y - 40 - mar(X); if (q > -1.3) d = Math.max(d, q < 0 ? .8 : q < .5 ? 1.3 : 1.4 + q * .45);
      if (d > 3) return null; if (d > 2.1) return k < .5 && d > 2.6 ? null : '#5fb3ca'; if (d > 1.5) return k < .1 ? '#6cc0d0' : '#7cc9d6'; if (d > 1.25) return '#e9fafc'; if (d > (t === 'a' ? .95 : .55)) return t === 'n' ? k < .2 ? '#8f98a8' : k > .8 ? '#c3ccd8' : '#a7aebb' : k < .1 ? '#c9a970' : '#d4b67c'; return COR[t](X, Y, k); }
    if (t === 'a') { // the seafront, one line of sand and sea from side to side: promenade, sand, foam and sea
      const m = mar(X); if (y > 18.6 + onda(X, 3) * 1.4) return AGUA; if (y > m) return y < m + .5 ? '#e9fafc' : y < m + 1.3 ? '#9adbe3' : y < m + 2.6 ? k < .1 ? '#6cc0d0' : '#7cc9d6' : k < .06 || f(X + Math.sin(y * 2) * .5, 2.2) < .1 ? '#3f97b3' : '#4aa3bd';
      if (y > m - 1.3) return k < .1 ? '#c9a970' : '#d4b67c'; if (y < 3.6) return y > 3.42 || y < .16 ? '#e4dccb' : Casa.kit.onda(X, y) ? '#3f434c' : k < .1 ? '#ddd5c4' : '#ece5d6'; return areia(X, Y, k);
    }
    const d = perto(X, Y), a = rio(X, Y);
    if (a < .75) { if (a < .3 && d < 1) return f(X, .5) < .07 ? '#5d3a28' : d > .86 ? '#7a4c33' : k < .12 ? '#b8794a' : '#a8673f'; if (a > .12) return t === 'm' && Y < -48 ? '#c9d5e3' : k < .2 ? '#b8a27a' : '#c9b48a'; if (a > 0) return '#cfe9e2'; const o = Math.sin(Y * 3.1 + Math.sin(X * 4) * 1.2); return a > -.35 ? '#6cc0d0' : o > .93 && k > .3 ? '#8fd0da' : k < .1 ? '#5fa8bf' : '#4f9ab3'; }
    if (RUAS[n]) { const c = beco(n, x, y, k); if (c) return c; }
    if (d < 1.15) return t === 'n' || t === 'm' && Y < -51 + onda(X, Y) * 5 ? k < .12 ? '#c9d5e3' : '#d6dfea' : k < .12 ? '#c9a566' : k > .92 ? '#ecd6a2' : '#dcbf86'; if (d < 1.32) return t === 'n' || t === 'm' && Y < -51 + onda(X, Y) * 5 ? '#bccbdc' : '#b8955a';
    return COR[t](X, Y, k);
  };
  const RUAS = { 55: 1, 56: 1, 57: 1 };
  // behind the shops: the avenue turns around under a tree, then a paved lane follows the back doors
  const beco = (n, x, y, k) => { const r = n === 55 ? Math.hypot(x - 7.5, y - 6.5) : 99, piche = k < .1 ? '#50555f' : k > .93 ? '#6b707b' : '#5b606b';
    if (r < 2.1) return null; if (r < 2.35) return '#e4dccb'; if (r < 5.4 || r < 9 && x < 5 && y > 3 && y < 10) return Math.abs(r - 3.9) < .06 && f(Math.atan2(y - 6.5, x - 7.5), .5) < .28 ? '#e9e4d8' : piche; if (r < 5.65) return '#e4dccb';
    if (r < 7 || r < 9.5 && x < 4 && y < 3) return f(x, 1.5) < .05 || f(y, 1.5) < .06 ? '#a89b87' : k < .1 ? '#c9b99c' : '#d3c4a8';
    if (y < 9.4) return null; if (y < 9.6) return '#a89b87'; const l = Math.floor(y / .7), u = x + (l % 2) * .45; return y > 13.4 && y < 13.6 ? '#8d8373' : f(u, .9) < .07 || f(y, .7) < .08 ? '#a39986' : ['#c4b9a4', '#bbb09b', '#cbc1ad'][(Math.floor(u / .9) * 7 + l * 3) % 3]; };
  const funde = (n, x, y) => {
    const p = MUNDO[n], [ox, oy, w, t] = p; if (n === 2 && y > 17.8 && x > 14.8 && x < 21.2) return y < 18 ? '#e4dccb' : f(x, .8) < .06 || f(y, .8) < .07 ? '#b7a88f' : '#d9ccb2'; // the road ends on a pavement, at the park
    if (n === 7 && x < 1.4 || n === 6 && x > w - 1.4) return f(x, .7) < .06 || f(y, .7) < .07 ? '#a89b87' : '#d3c4a8'; if (t === 'c' || t === 'm') return null; let m = 1.8, v = null; [[x, -1, 0], [w - x, 1, 0], [y, 0, -1], [20 - y, 0, 1]].forEach(([d, a, b]) => { if (d < m) { const q = em(ox + x + a * (d + .1), oy + y + b * (d + .1)), l = q && MUNDO[q][3]; if (l && l !== 'c' && l !== 'm' && (l !== t || !PECAS.includes(n) && PECAS.includes(q) && !RUAS[q] && rio(ox + x, oy + y) > 1.4)) { m = d; v = l; } } });
    return v && liso((ox + x) * 1.7, (oy + y) * 1.7) > .5 + m * .28 ? COR[v](ox + x, oy + y, grao(x, y)) : null;
  };

  /* ---------- mountains: a little height map, drawn from back to front in thin columns ---------- */
  const monte = (id, x, y, w, d, H, seed, gelo = .45) => I(id, x, y, w, d, () => [P([0, 0, 0, w, d, H + 6], p => {
    const n = seeded(seed), picos = [[.46 + n() * .08, .46 + n() * .08, 1]]; for (let i = 0; i < 4; i++) { const a = n() * 6.28, r = .16 + n() * .16; picos.push([.5 + Math.cos(a) * r, .5 + Math.sin(a) * r, .45 + n() * .32]); }
    const h = (u, v) => { const e = Math.min(1, Math.min(u, 1 - u, v, 1 - v) * 5); let m = 0; picos.forEach(([a, b, q]) => { const r = Math.hypot(u - a, v - b) * 2.05; m = Math.max(m, q * Math.max(0, 1 - r) ** 1.05); }); const X = u * w, Y = v * d; return Math.max(0, (m + (liso(X * .9 + seed, Y * .9) - .5) * .2 * Math.min(1, m * 3) + (liso(X * 2.6, Y * 2.6 + seed) - .5) * .07 * Math.min(1, m * 3)) * e) * H; };
    const R = 12, A = w * R, B = d * R, M = new Float32Array((A + 3) * (B + 3)); for (let i = 0; i < A + 3; i++) for (let j = 0; j < B + 3; j++) M[i * (B + 3) + j] = h(i / A, j / B);
    for (let i = 0; i < A; i++) for (let j = 0; j < B; j++) { const m = i * (B + 3) + j, z = M[m]; if (z < 1.5) continue; const a = i / R, b = j / R, zx = M[m + 3 * (B + 3)] - z, zy = M[m + 3] - z, luz = Math.max(-1, Math.min(1, (zx * -.35 + zy * -1.1) / 9)), q = grao(a, b), alto = z / H + (q - .5) * .06 + luz * .06, nv = alto > 1 - gelo || z < 5 && q < .7;
      const cor = nv ? luz > .25 ? '#ffffff' : luz > -.1 ? '#e9f1fa' : luz > -.45 ? '#cfdcec' : '#b3c4da' : luz > .35 ? '#a7aebb' : luz > .05 ? '#8f98a8' : luz > -.35 ? '#768093' : '#616b80'; const [X, Y] = p.pt(a, b, z); p.px(X, Y - 1, 2, Math.max(3, Math.min(26, Math.max(-zx, -zy, 0) * .6 + 3)), cor); }
  })], { noShadow: true });

  /* ---------- the pieces ---------- */
  const PECAS = [], TEMA = { 6: 'delicias', 7: 'avenida', 43: 'natal', 44: 'natal', 45: 'natal', 46: 'natal', 53: 'natal', 54: 'caminho', 55: 'caminho', 56: 'delicias', 57: 'avenida', 47: 'caminho', 48: 'caminho', 49: 'caminho', 50: 'caminho', 51: 'praia', 52: 'praia', 42: 'arvore' };
  const flocos = Array.from({ length: 90 }, (_, i) => { const s = seeded(i + 3); return [s(), s(), .5 + s(), s() * 6]; }), nevando = (g, J) => { const { w, h } = J.vista, t = J.calmo ? 0 : performance.now() / 1000; g.fillStyle = '#ffffff'; flocos.forEach(([a, b, v, q], i) => { const s = i % 4 ? 1 : 2; g.fillRect(Math.round((a * w + Math.sin(t * v + q) * 9 + w) % w), Math.round((b * h + t * 22 * v) % h), s, s); }); };
  const seco = n => (x, y) => { const X = x + .5 + MUNDO[n][0], Y = y + .5 + MUNDO[n][1]; return rio(X, Y) > -.1 || perto(X, Y) < 1; };
  const molha = n => (x, y) => y < mar(x + MUNDO[n][0]) + .6; // people get their feet wet, and stop there
  const chegada = n => { const [ox, oy, w] = MUNDO[n]; if (MUNDO[n][3] === 'a') return [Math.round(w / 2), 5]; if (RUAS[n]) return [Math.round(w / 2), 11]; let m = [1e9]; for (let x = 2; x < w - 2; x++) for (let y = 2; y < 18; y++) { const d = perto(x + .5 + ox, y + .5 + oy) * 4 + Math.abs(x - w / 2) * .2 + Math.abs(y - 10) * .1; if (d < m[0]) m = [d, x, y]; } return m.slice(1); };
  const peca = (n, id, nome, itens, extra = {}) => { const w = MUNDO[n][2], D = n * UP; PECAS.push(n); Casa.juntar({ n, nome, terra: true, rua: true, solta: true, entrada: [...chegada(n), 's'], ...(MUNDO[n][3] === 'n' ? { sobre: nevando } : {}), rect: [0, 0, w, 20], floor: (x, y) => chao(n, x, y), slab: ['#7a5b46', '#8f8b84'], zones: { [id]: [nome, '', [D + Math.round(w / 2), 10]] }, zone: () => id, lamps: itens.filter(i => /^t[bl]\d+_/.test(i.id) && i.label === undefined || /^tl/.test(i.id)).map(i => [i.x, i.y, 90]), walls: [], items: put(n, itens), ...(MUNDO[n][3] === 'a' ? { limite: molha(n) } : { limite: seco(n) }), ...extra }); };
  // scatters things on the tiles that are far from paths and from what is already there
  const espalha = (n, quantos, seed, faz, longe = 2.1, cheio = []) => { const r = seeded(seed), [ox, oy, w] = MUNDO[n], l = []; for (let i = 0; i < quantos * 12 && l.length < quantos; i++) { const x = 1 + Math.floor(r() * (w - 2)), y = 1 + Math.floor(r() * 18); if (perto(x + .5 + ox, y + .5 + oy) < longe || rio(x + .5 + ox, y + .5 + oy) < 1.3 || cheio.some(([a, b, c, d]) => x >= a - 1 && x <= a + c && y >= b - 1 && y <= b + d) || l.some(q => Math.abs(q.x - x) + Math.abs(q.y - y) < 3)) continue; const it = faz(x, y, l.length, r()); if (it) l.push(it); } return l; };
  const pn = (n, o = {}) => (x, y, i, r) => pinheiro('tp' + n + '_' + i, x, y, { alto: 62 + Math.floor(r * 4) * 12, ...o });
  const montes = (n, l) => l.map(([x, y, w, d, H], i) => monte('mt' + n + '_' + i, x, y, w, d, H, n * 7 + i * 3 + 1)), caixa = l => l.map(q => q.slice(0, 4));
  { const a = [[0, 1, 15, 15, 170], [13, 2, 14, 13, 130], [26, 0, 17, 16, 205], [42, 3, 14, 13, 140], [55, 1, 16, 15, 185], [70, 3, 13, 12, 125], [83, 1, 16, 15, 175]]; peca(43, 'serra', 'Serra Gelada', [...montes(43, a), ...espalha(43, 16, 5, pn(43, { neve: true }), 2.1, caixa(a))]); }
  { const a = [[1, 2, 15, 14, 160], [16, 0, 17, 16, 200], [32, 3, 14, 13, 135], [46, 1, 16, 15, 180], [61, 4, 13, 12, 120], [73, 1, 15, 15, 165], [87, 3, 12, 13, 125]]; peca(44, 'serraLeste', 'Serra do Leste', [...montes(44, a), ...espalha(44, 16, 6, pn(44, { neve: true }), 2.1, caixa(a))]); }
  { const a = [[2, 1, 11, 9, 95], [25, 2, 9, 7, 70]]; peca(45, 'mirante', 'Mirante da neve', [...montes(45, a), ...espalha(45, 22, 7, pn(45, { neve: true }), 2.1, caixa(a))]); }
  { const a = [[6, 1, 11, 8, 85], [40, 1, 13, 10, 120], [66, 1, 11, 9, 95], [84, 3, 13, 11, 125]]; peca(46, 'pinheiral', 'Pinheiral nevado', [...montes(46, a), ...espalha(46, 42, 8, pn(46, { neve: true }), 2.1, caixa(a))]); }
  // the thaw: rocks and dark pines, first with snow on them, then without
  const rocha = (id, x, y, s, gelo) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 14], p => { const q = seeded(s), [a, b] = p.pt(.5, .5); [[-4, 0, 7, 4], [4, -1, 5, 3], [0, -4, 6, 4]].forEach(([u, v, w, h], i) => { const m = Math.round(q() * 2); p.oval(a + u, b + v, w + m, h + 1, '#6f7683'); p.oval(a + u - 1, b + v - 2, w + m - 2, h - 1, gelo && i === 2 ? '#f4f8fd' : i ? '#a2a9b4' : '#8c94a1'); }); })], { noShadow: true });
  const frio = n => (x, y, i, r) => { const g = y < 7 || y < 11 && r < .4; return r > .82 ? rocha('tr' + n + '_' + i, x, y, i + n, g) : pinheiro('tp' + n + '_' + i, x, y, { alto: 66 + Math.floor(r * 5) * 10, ...(g ? { neve: true } : {}) }); };
  { const a = [[12, 0, 9, 8, 70], [50, 0, 11, 9, 88], [84, 1, 9, 8, 74]]; peca(53, 'degelo', 'Mata do degelo', [...montes(53, a), ...espalha(53, 46, 21, frio(53), 2.1, caixa(a))]); }
  { const a = [[8, 0, 10, 8, 78], [40, 0, 9, 8, 72], [66, 0, 12, 10, 92], [86, 2, 9, 8, 70]]; peca(54, 'encosta', 'Encosta dos pinheiros', [...montes(54, a), ...espalha(54, 46, 22, frio(54), 2.1, caixa(a))]); }
  const mata = n => (x, y, i, r) => r < .3 ? pinheiro('tp' + n + '_' + i, x, y, { alto: 78 }) : r < .85 ? tree('ta' + n + '_' + i, x, y, r < .5 ? 1 : 0) : flowers('tf' + n + '_' + i, x, y, 1, 1, [['#d9478a', '#f08bb4', '#fff1c4'], ['#e8b53a', '#f28c38', '#fff1c4'], ['#8c79b8', '#c7b3e6', '#f7ecd0']][i % 3]);
  peca(48, 'vale', 'Vale verde', espalha(48, 22, 9, mata(48))); peca(47, 'campo', 'Campo da colina', espalha(47, 16, 10, mata(47)), { gente: [
    { id: 'iara', nome: 'Iara', rota: [[13, 8, 10, 's'], [20, 10, 9, 'n'], [13, 3, 10, 'n']], look: { age: 'adulto', weight: 'L', skin: '#87502f', hair: 'coque', hairColor: '#2b2230', head: 'palha', headColor: '#a8673f', top: 'camiseta', topColor: '#5a6b2f', bottom: 'bermuda', bottomColor: '#c9a86a', shoe: 'classico', shoes: '#5a3524' }, falas: { oi: ['Olá! Trilha para que lado hoje?', 'Bem-vindo ao caminho! Tem água na mochila?'], papo: ['Subindo daqui tem a avenida, depois a mata onde a neve derrete, depois a serra! Descendo, o pomar e a orla.', 'A cidade é um terreno só: dá para ir da montanha até o mar a pé.', 'A casa na árvore, no meio do bosque, pede uma senha. O Téo, da pracinha, sabe qual é.', 'Se cansar, abra o Mapa: um toque e você já está lá.'], sozinho: ['Que ar gostoso!', 'Olha a borboleta!', 'Passo a passo…'] } }
  ] }); peca(49, 'pomar', 'Pomar', espalha(49, 20, 11, mata(49))); 
  // the backs of the shops: each front of the street gets a whole building, with things on the roof, and the lane its crates and lamps
  const caixote = (id, x, y, s) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 22], p => { if (s % 3 === 0) { p.box(.15, .2, 0, .7, .6, 15, '#2f6b4f', '#4f8a6a'); p.box(.12, .16, 15, .76, .68, 3, '#23262e', '#3a3f49'); } else { p.box(.15, .15, 0, .6, .6, 10, '#a8673f', '#d9a35f'); p.box(.3, .3, 10, .45, .45, 8, '#b87a4d', '#e0b078'); } })], { label: s % 3 ? 'Caixotes' : 'Lixeira', verb: 'Olhar', brinca: s % 3 ? ['Farinha, tomate e um gato dormindo.', 'Caixas vazias. Dão uma ótima nave espacial.'] : ['Tudo separadinho para reciclar.', 'Um guaxinim? Não. Só uma sacola.'] });
  const predios = Cidade.PREDIOS.flatMap(o => [55, 56, 57].flatMap(n => { const [ox, oy, w] = MUNDO[n], a = Math.max(o.x - ox, 0), b = Math.min(o.x + o.w - ox, w); return oy + 20 === o.y && b > a ? [[n, Cidade.corpo('pd' + n + '_' + o.id, a, 14, b - a, 6, o)]] : []; }));
  const beira = (n, w, x0 = 1) => [...predios.filter(q => q[0] === n).map(q => q[1]), ...Array.from({ length: Math.floor((w - x0) / 9) }, (_, i) => post('tb' + n + '_' + i, x0 + 2 + i * 9, 9)), ...Array.from({ length: Math.floor((w - x0) / 6) }, (_, i) => caixote('tc' + n + '_' + i, x0 + 4 + i * 6, 13, i + n))];
  peca(55, 'rotatoria', 'Rua do Lago', [tree('rtArv', 7, 6, 1), ...[2, 5, 10].map((x, i) => flowers('rtF' + i, [6, 8, 7][i], [7, 7, 5][i], 1, 1, [['#d9478a', '#f08bb4', '#fff1c4'], ['#e8b53a', '#f28c38', '#fff1c4']][i % 2])), ...beira(55, 55, 15), bench('rtB1', 16, 8, 'ny'), bench('rtB2', 34, 8, 'ny'), ...espalha(55, 16, 31, mata(55), 2.1, [[0, 0, 15, 14], [0, 9, 55, 11], [15, 7, 4, 2], [33, 7, 4, 2]])]);
  peca(56, 'beco', 'Beco das Delícias', [...beira(56, 57), bench('bcB1', 8, 8, 'ny'), bench('bcB2', 27, 9, 'ny'), ...espalha(56, 14, 32, mata(56), 2.1, [[0, 9, 57, 11], [7, 7, 4, 2], [26, 7, 4, 3]])]);
  peca(57, 'fundos', 'Beco da Avenida', [...beira(57, 88), bench('fdB1', 20, 8, 'ny'), bench('fdB2', 50, 8, 'ny'), ...espalha(57, 34, 33, mata(57), 2.1, [[0, 9, 88, 11], [19, 7, 4, 2], [49, 7, 4, 2]])]);
  const pato = (p, a, b, c) => { p.oval(a, b, 5, 3, c); p.oval(a + 4, b - 4, 2, 2, c); p.px(a + 6, b - 4, 3, 1, '#f28c38'); p.px(a + 4, b - 5, 1, 1, INK); p.px(a - 5, b + 3, 11, 1, '#c5ecf2'); };
  const lagoa = I('lagoa', 22, 13, 7, 3, (on, fr) => [P([.05, .05, 0, 6.9, 2.9, 14], p => { const [a, b] = p.pt(3.5, 1.5); p.quad([[.1, .1, 1], [6.9, .1, 1], [6.9, 2.9, 1], [.1, 2.9, 1]], '#a79b8a'); p.quad([[.3, .3, 1], [6.7, .3, 1], [6.7, 2.7, 1], [.3, 2.7, 1]], '#5fa8bf'); p.quad([[.8, .8, 1], [6.2, .8, 1], [6.2, 2.2, 1], [.8, 2.2, 1]], '#74bccf'); [[1, 1], [5.6, .9], [4.4, 2.2]].forEach(([x, y]) => { const [u, v] = p.pt(x, y, 1); p.oval(u, v, 6, 3, '#558f5a'); p.px(u - 1, v - 3, 3, 3, '#f08bb4'); }); const s = [0, 1, 2, 1][fr % 4]; pato(p, a - 26 + s * 2, b - 8 + s, '#fffaf0'); pato(p, a + 6 - s, b + 4, '#f2cf56'); pato(p, a + 34 + s, b + 14, '#fffaf0'); })], { label: 'Laguinho dos patos', verb: 'Dar comida', always: true, anim: 4, brinca: ['Quá! Os patos adoraram.', 'Um pato fez que sim com a cabeça.', 'O amarelinho chegou primeiro. De novo.'], use: [[23, 12, 'py'], [25, 12, 'py'], [27, 12, 'py'], [25, 16, 'ny']] });
  peca(50, 'campina', 'Campina', [lagoa, ...espalha(50, 26, 12, mata(50), 2.1, [[22, 12, 7, 5]])], { gente: [
    { id: 'binho', nome: 'Binho', ritmo: 1.3, rota: [[19, 10, 8, 's'], [30, 8, 7, 'n'], [25, 12, 10, 's']], look: { age: 'crianca', skin: '#ffdcc0', hair: 'franja', hairColor: '#c4492e', head: 'bone', headColor: '#cf4632', top: 'estampada', topColor: '#6fe0e6', bottom: 'bermuda', bottomColor: '#5a6b2f', shoe: 'skate', shoes: '#23262e' }, falas: { oi: ['Oi! A girafa olhou para mim!', 'Você já foi na montanha-russa?'], papo: ['Os patos nadam aqui o dia todo. O amarelo é meu amigo. O nome dele é Amarelo.', 'Eu ando de sunga e de cachecol, para poder ir na praia e na neve.', 'Descendo por ali você chega na praia. É pertinho!'], sozinho: ['Já chegou? Já chegou?', 'Uhuuu!', 'Um, dois, três, já!'] } }
  ] });
  const sol = (id, x, y, c) => Casa.kit.guardaSol(id, x, y, c), CS = ['#c4362f', '#2f7f8f', '#f2b13c', '#e2759f', '#2f6b4f'];
  [51, 52].forEach(n => peca(n, 'orla' + n, 'Orla', [...[4, 16, 28, 40, 52, 64, 76].map((x, i) => palmeira('to' + n + '_' + i, x, 4, i % 2 ? 1 : -1)), ...[10, 34, 58, 82].map((x, i) => post('tl' + n + '_' + i, x, 4)), ...[7, 31, 55, 73].map((x, i) => bench('tb' + n + '_' + i, x, 1, 'py')), ...[9, 21, 45, 61, 70].flatMap((x, i) => sol('ts' + n + '_' + i, x, 7 + i % 2 * 2, CS[(i + n) % 5]))]));
  Object.keys(COSTA).forEach(n => { n = +n; const w = MUNDO[n][2]; Casa.juntar({ n, nome: 'Mar', costa: true, solta: true, rua: true, rect: COSTA[n] === 'n' ? [0, 14, w, 20] : COSTA[n] === 's' ? [0, 0, w, 6] : [0, 0, w, 20], floor: (x, y) => chao(n, x, y), zones: {}, zone: () => 'mar', walls: [], items: [] }); });
  Object.keys(MUNDO).forEach(n => { if (Casa.PLACES[n]) Casa.PLACES[n].solta = true; });
  // the places in other files lose the painted sky at the back and the way out: the land goes on
  Casa.hooks.limpa = L => MUNDO[L.n] && !PECAS.includes(L.n) && !COSTA[L.n] ? { ...L, solta: true, ...(MUNDO[L.n][3] === 'a' ? { floor: (x, y) => chao(L.n, x, y), limite: molha(L.n) } : {}), walls: L.walls.filter(w => !/^(pr|ca|pq)(Fundo|Lado)/.test(w.id)), items: L.items.filter(i => !i.saida) } : null;
  Casa.hooks.borda = (n, x, y) => COSTA[n] ? null : funde(n, x, y);
  return { MUNDO, FUNDO, PECAS, COSTA, TEMA, AGUA, mar, FOTO, naFoto, em };
})();
