/* The paved ground of the streets, squares and paths. Each kind of stone is worked out once, as a square of 8 x 8 tiles that repeats, and each spot reads its tone there.
     Piso.laje(x, y, quente)     cut slabs of the pavements
     Piso.pedra(x, y, zoo)       uneven stones of the paths, some with moss between them
     Piso.calco(x, y)            worn setts of the old lanes
     Piso.mosaico(x, y, escuro)  little cubes of the Portuguese pavement, light or dark; 'telha' for the red ones
     Piso.asfalto(x, y)          Piso.terra(x, y, mata)      Piso.gelada(x, y)   stones with frost on them
     Piso.relva(X, Y)            the grass of the whole world, in tiles of the world: the same on both sides of every border, darker in the wood
     Piso.PONTES                 bridges over the rivers: [island, x, y, tiles, along x]; Piso.ponte(island, x, y) gives the colour of the planks
     Piso.duro(c)                whether a colour is of a paved ground */
const Piso = (() => {
  const { floor, hypot, sin, abs, min, max, round } = Math, L = 8, S = 32, W = L * S, cor = l => l.split(' ').map(c => '#' + c);
  const TONS = { laje: cor('7b7079 978b8c afa297 c3b7a4 cfc4ae dad0b9 e6dec9'), quente: cor('80605f 9f7c70 ba9580 d0aa8e dcba9c e6caac f1dbc0'), pedra: cor('6f6871 8d8484 a69b90 bbb09d cabfa8 d7ceb6 e5dec8 6f8650 86a05c'), zoo: cor('8a735c a58d6c bda680 d0ba92 dbc7a1 e6d5b2 f0e3c6 7d8a50 93a25e'), calco: cor('5a5764 716d77 898488 9f9993 b2aca0 c4bdae d6d0be'),
    claro: cor('a99f98 c3b9ad d6cdbe e2dacb ebe4d6 f2ecdf f8f4e9'), escuro: cor('1f222e 2a2e3a 363b46 424852 4e545d 5c626a 6d7379'), telha: cor('6e2b2a 8e3b2f ab4b33 c25c3c d0714c dd8a63 e9a680'), asfalto: cor('3e414d 484c57 51555f 595e68 61666f 6b7078 7a7f85'), terra: cor('86624a a07a55 b58f62 c5a06e d0ae7b dcbf8e e9d2a6'), mata: cor('573e31 6b4d3b 835f46 987254 a98462 bb9874 ceb18e'), gelada: cor('8c9db6 a6b5ca bac7d8 cbd5e2 d8e0ea e5ebf2 f3f6fa f8fbff ffffff') };
  const DUROS = new Set(['laje', 'quente', 'pedra', 'calco', 'claro', 'escuro', 'telha', 'asfalto'].flatMap(k => TONS[k]));
  const r = (a, b, s = 0) => { const h = sin(a * 127.1 + b * 311.7 + s * 74.7) * 43758.5453; return h - floor(h); }, m = (v, n) => (v % n + n) % n;
  // soft noise that closes on itself every 8 tiles; q cells in the square
  const onda = (x, y, q, s) => { x *= q / L; y *= q / L; const a = floor(x), b = floor(y), u = x - a, v = y - b, e = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v), p = (i, j) => r(m(a + i, q), m(b + j, q), s); return (p(0, 0) * (1 - e) + p(1, 0) * e) * (1 - g) + (p(0, 1) * (1 - e) + p(1, 1) * e) * g; };
  // nearest stones: q x q in the square; how far the edge is, the way to the middle, and a number of the stone
  const celas = (x, y, q, s, solto = .8) => { const t = L / q, a = floor(x / t), b = floor(y / t); let d1 = 9, d2 = 9, dx = 0, dy = 0, id = 0; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const u = m(a + i, q), v = m(b + j, q), X = (a + i + .5 + (r(u, v, s) - .5) * solto) * t - x, Y = (b + j + .5 + (r(u, v, s + 1) - .5) * solto) * t - y, d = hypot(X, Y); if (d < d1) { d2 = d1; d1 = d; dx = X; dy = Y; id = r(u, v, s + 2); } else if (d < d2) d2 = d; } return [d2 - d1, dx, dy, id, d1]; };
  const LARG = Array.from({ length: L }, (_, l) => { const o = []; let x = 0; for (let i = 0; x < L; i++) { let w = [1, 1.5, 2][floor(r(l, i, 5) * 3)]; if (L - x - w < 1) w = L - x; o.push([x, w, r(l, i, 6)]); x += w; } return o; });
  // tone of each spot, 0 dark to 6 light; 7 and 8 for what grows, or lies, between the stones
  const FAZ = {
    laje(x, y, g) { const l = floor(y), k = m(x + l * .37, L), [a, w, id] = LARG[l].findLast(q => k >= q[0]), u = k - a, v = y - l; if (u < .055 || v < .055) return 1; let t = 3.1 + id * 1.5 + (g - .5) * .9 + (onda(x, y, 24, 2) - .5) * 1.1; if (u < .12) t += .9; if (u > w - .07) t -= .9; return id > .86 && abs(v - .5 - sin(k * 5) * .1) < .035 && u > w * .3 ? 1.6 : t; },
    pedra(x, y, g) { const [e, dx, , id] = celas(x, y, 12, 3); if (e < .085) return onda(x, y, 10, 4) > .62 ? 7 + round(g) : 1 + (g > .7); return 3 + id * 1.6 + dx * 3.2 - (e < .15 && dx < 0 ? .5 : 0) + (g - .5) * .9; },
    calco(x, y, g) { const l = floor(y / .5), k = x + (l % 2) * .29 + (r(l, 1) - .5) * .1, c = floor(m(k, L) / (4 / 7)), u = m(k, 4 / 7) / (4 / 7), v = y / .5 - l, id = r(c, l, 8), b = max(abs(u - .5), abs(v - .5)); if (b > .41) return .8 + g * .6; return 2.6 + id * 2 + (.5 - u) * 2 + (g - .5) * .8 - (b > .34 && u > .5 ? .7 : 0); },
    mosaico(x, y, g) { const [e, dx, , id] = celas(x, y, 34, 12, .5); return e < .045 ? 1.2 : 2.8 + id * 2.2 + dx * 4 + (g - .5) * .5; },
    asfalto(x, y, g) { const e = celas(x, y, 3, 21)[0], o = onda(x, y, 5, 22); if (e < .035 && onda(x, y, 7, 24) > .52) return .6; return 2.3 + o * 1.6 + (onda(x, y, 32, 23) - .5) * .8 + (g > .955 ? 1.8 : g < .05 ? -1.3 : 0); },
    terra(x, y, g) { const [, dx, dy, id, d] = celas(x, y, 20, 31, .7), t = .05 + id * .1; if (id > .72 && d < t) return dx > .01 ? 6 : 4.6; if (id > .72 && d < t + .06 && dx < 0) return .7; return 2.5 + onda(x, y, 9, 32) * 1.7 + (onda(x, y, 40, 33) - .5) * 1.5 + (g > .95 ? 1 : 0); }
  }, feitas = {}, casa = (nome, tons) => { const T = TONS[tons], topo = T.length - 1; const q = feitas[nome] ||= new Uint8Array(W * W).fill(255); // each spot is worked out the first time somebody looks at it, so no frame waits for a whole square
    return (x, y) => { const i = floor(x * S) & W - 1, j = floor(y * S) & W - 1, k = j * W + i; let t = q[k]; if (t === 255) { t = FAZ[nome]((i + .5) / S, (j + .5) / S, r(i, j, 9)); t = q[k] = t >= 7 ? t : max(0, min(6, round(t))); } return T[min(topo, t)]; }; };
  // grass: patches of light and shade that never repeat, over tufts that do. A tuft is a few blades that go up on the screen
  const RELVA = cor('41764a 4b844b 57924f 639f55 70ab5a 80b963 98c872'), MATA = cor('2c553a 356340 407145 4c7f4a 598c4f 699a56 82ac62'), FLORES = cor('f7ecd0 e8b53a d98ab8'), CAMPO = [90, -40, 122, -20];
  let tufos; const solta = (x, y, s) => { const a = floor(x), b = floor(y), u = x - a, v = y - b, e = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v); return (r(a, b, s) * (1 - e) + r(a + 1, b, s) * e) * (1 - g) + (r(a, b + 1, s) * (1 - e) + r(a + 1, b + 1, s) * e) * g; };
  const planta = () => { tufos = new Int8Array(W * W); const poe = (i, j, t) => { tufos[(j & W - 1) * W + (i & W - 1)] = t; };
    for (let q = 0; q < W * W; q++) { const g = r(q, 3, 41); tufos[q] = g < .05 ? -1 : g > .95 ? 1 : 0; }
    for (let q = 0; q < 620; q++) { const x = floor(r(q, 1, 42) * W), y = floor(r(q, 2, 42) * W), n = 2 + floor(r(q, 3, 42) * 3); for (let k = 0; k < n; k++) { const l = k - (n >> 1), h = 2 + floor(r(q, k + 4, 42) * 3); for (let z = -1; z < h; z++) for (let e = 0; e < 2; e++) poe(x + l * 2 - z * 2 + e, y - l * 2 - z * 2 + (e & 1), z < 0 ? -1 : z > h - 2 ? 2 : 1); } } };
  const relva = (X, Y) => { if (!tufos) planta(); const i = floor(X * S), j = floor(Y * S), g = r(i, j, 43), t = tufos[(j & W - 1) * W + (i & W - 1)], o = solta(X * .23, Y * .23, 44) * .65 + solta(X * .8, Y * .8, 45) * .35, m = min(6, max(0, round(2.9 + (o - .5) * 3.4 + (g - .5) * .55 + t)));
    if (g > .9985 && o > .42) return FLORES[floor(r(floor(X), floor(Y), 46) * 3)]; const [a, b, c, d] = CAMPO, k = hypot(max(a - X, X - c, 0), max(b - Y, Y - d, 0)); return k < 6 && k / 6 < .25 + solta(X * .7, Y * .7, 47) * .6 + (g - .5) * .25 - (k > 0 ? .1 : -.3) ? MATA[m] : RELVA[m]; };
  const uma = {}, de = (nome, tons, x, y) => (uma[nome + tons] ||= casa(nome, tons))(x, y);
  // the planks of the bridge of the wood, for the other two
  const PONTES = [[54, 71, 10, 4, true], [56, 16, 3, 4, false]];
  const ponte = (n, x, y) => { for (const [i, a, b, c, deitada] of PONTES) { if (i !== n) continue; const u = deitada ? x - a : y - b, v = deitada ? y - b : x - a; if (u < 0 || u >= c || v < 0 || v >= 2) continue; const q = r(floor(x * 16), floor(y * 16)); return m(u * 3, 1) < .12 ? '#5d3a28' : v < .06 || v > 1.94 ? '#7a4c33' : q < .12 ? '#b8794a' : floor(u * 3) % 2 ? '#a8673f' : '#b07046'; } return null; };
  return { relva, laje: (x, y, q) => de('laje', q ? 'quente' : 'laje', x, y), pedra: (x, y, z) => de('pedra', z ? 'zoo' : 'pedra', x, y), calco: (x, y) => de('calco', 'calco', x, y), mosaico: (x, y, e) => de('mosaico', e === 'telha' ? e : e ? 'escuro' : 'claro', x, y), asfalto: (x, y) => de('asfalto', 'asfalto', x, y), terra: (x, y, e) => de('terra', e ? 'mata' : 'terra', x, y), gelada: (x, y) => de('pedra', 'gelada', x, y), PONTES, ponte, duro: c => DUROS.has(c) };
})();
