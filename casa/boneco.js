/* Boneco: the people of the game, drawn as tall, thin figures without a contour. Loads after avatar.js and takes over everything that paints:
   Avatar.draw, sprite, hand, vazia, together, walkPose, stride, LIE, GROUP, W, H, AX, AY. Looks, pieces, colors and dances still come from avatar.js.
   New: Avatar.altura(look, pose) = pixels from the floor to the top of the head, for names, balloons and hit boxes.
   New options of draw: topo = where the top of the head goes, instead of y (portraits); soCima = the ride hides the legs, line up by the head;
   pose "chao" = sitting on the floor; gesture "segura" = holding something. Avatar.naMao(look, options) = where that hand is.
   How it works: the body is a few round volumes in body coordinates (l = to the side, y = down the screen, f = to the front), turned to one of
   the eight directions and painted with a depth buffer in a handful of tones. Faces, prints and shoes are placed by hand on top. */
(function (root) {
  const A = root.Avatar, { sin, cos, abs, max, min, round, floor, ceil, sqrt, hypot, PI } = Math, W = 88, H = 104, CX = 44, CY = 90, rad = PI / 180, FR = 240, FOOT = A.FOOT, CREME = '#fbf3e2', TINTA = '#241a2c';
  const n3 = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), mix = (a, b, t) => { const p = n3(a), q = n3(b); return '#' + p.map((v, i) => max(0, min(255, round(v + (q[i] - v) * t))).toString(16).padStart(2, '0')).join(''); };
  const luz = s => { const [r, g, b] = n3(s); return (r * .3 + g * .59 + b * .11) / 255; }, hash = (a, b = 0) => { const v = sin(a * 127.1 + b * 311.7) * 43758.5453; return v - floor(v); }, norm = a => (a + 540) % 360 - 180;
  const YAW = { s: 0, se: 40, e: 90, ne: 140, n: 180, nw: -140, w: -90, sw: -40 }, ROSTO = { ...YAW, se: 27, sw: -27, ne: 152, nw: -152 }, DIRS = Object.keys(YAW), DIAG = { e: 'se', w: 'sw', s: 'se', n: 'ne' };
  // six tones: 0 line, 1 deep, 2 shade, 3 color, 4 light, 5 shine
  const ramps = new Map();
  function ramp(c, skin) {
    const key = c + (skin ? 1 : 0); let r = ramps.get(key); if (r) return r; const l = luz(c), [R, , B] = n3(c), claro = l > .8, sol = claro && R - B > 60;
    r = skin ? [mix(c, '#4a1a30', .72), mix(c, '#7c2f3f', .46), mix(c, '#a8495a', .26), c, mix(c, '#fff0cf', .3), mix(c, '#fff4e0', .42)]
      : [mix(c, '#1b1730', .74), mix(c, sol ? '#a5552f' : claro ? '#6d6f9c' : '#262050', .5), mix(c, sol ? '#c9743a' : claro ? '#8d92b8' : '#352c66', .28), c, mix(c, l < .25 ? '#8f8cc0' : B > R + 20 ? '#dff0ff' : l > .93 ? '#ffffff' : '#fff0c4', l < .25 ? .2 : .26), mix(c, l < .25 ? '#b9b8dc' : '#fff7df', l < .25 ? .34 : .5)];
    ramps.set(key, r); return r;
  }
  // drawings that share the rules of another: the same hair in a different length
  const FEITIO = { franjam: 'franjareta', cachem: 'cacheado', blackc: 'black', blackg: 'black', moicanom: 'moicano', moicanol: 'moicano', mulletc: 'mullet', mulletl: 'mullet', trancasm: 'trancas', dreadsc: 'dreads', dreadsl: 'dreads', raboc: 'rabo', rabol: 'rabo', trancac: 'tranca', trancal: 'tranca', chiquinhasc: 'chiquinhas', chiquinhasl: 'chiquinhas' };
  const SOLTOS = ['ondam', 'chanel', 'chanelfranja', 'ondulado', 'longo', 'franjareta', 'cacheado', 'trancas', 'dreads'], RASPADOS = ['ondam', 'careca', 'raspado', 'moicano', 'samurai', 'nago', 'boxeadora', 'topete'];
  const curva = (pts, a) => { a = max(pts[0][0], min(pts[pts.length - 1][0], a)); for (let k = 0; k + 1 < pts.length; k++) if (a <= pts[k + 1][0]) { const [p, q] = pts[k], [r, s] = pts[k + 1]; return q + (s - q) * (a - p) / (r - p || 1); } return pts[pts.length - 1][1]; };

  // Sizes. By age: legs, torso, head
  const IDADE = { bebe: [.45, .55, .82], pequena: [.36, .48, .78], crianca: [.55, .62, .85], adolescente: [.94, .94, .98], adulto: [1, 1, 1], velho: [.95, .97, 1] };
  const ALT = { S: [-2, -1], M: [0, 0], L: [2, 1], XL: [3, 2] }, PESO = { S: -.6, M: 0, L: 1.3, XL: 2.7 };
  const LONGA = ['moletom', 'jaqueta', 'social', 'trico', 'flanela', 'blazer', 'natal', 'cachecol'], SAIA = ['saia', 'longa'], NUA = ['regata', 'babado'], FOLGA = ['moletom', 'trico', 'jaqueta', 'flanela', 'natal'];
  const BROW = { natural: [[0, 0], [1, 0]], aberta: [[0, 1, 'f'], [1, 1, 'f'], [2, 0, 'f']], fechada: [[-1, 0, 'f'], [0, 0, 'f'], [1, 0, 'f'], [1, 1, 'f'], [2, 0, 'f']], reta: [[0, 0, 'f'], [1, 0, 'f'], [2, 0, 'f']], grossa: [[0, 0, 'f'], [1, 0, 'f'], [2, 0, 'f'], [0, 1, 'f'], [1, 1, 'f']], fina: [[0, 1, 'l'], [1, 1, 'l'], [2, 0, 'l']], caida: [[-1, 1, 'f'], [0, 1, 'f'], [1, 0, 'f'], [2, 0]], unida: [[-2, 0], [-1, 0, 'f'], [0, 0, 'f'], [1, 0, 'f'], [2, 0]], nada: [] };
  const PASSO = { bebe: 16, pequena: 12, crianca: 16, adolescente: 21, adulto: 22, velho: 19 }, stride = look => PASSO[A.clean(look).age];
  function medidas(L) {
    const kid = A.YOUNG.includes(L.age), bebe = L.age === 'bebe', [ka, kt, kc] = IDADE[L.age], [hl, ht] = ALT[L.height], peso = PESO[L.weight] * (kid ? .5 : 1), ela = L.genero === 'ela' && !kid, ele = L.genero === 'ele' && !kid;
    const fem = ela ? { adolescente: .7, velho: .7 }[L.age] || 1 : 0, solta = FOLGA.includes(L.top) ? .8 : 1, kw = kid ? .62 + .38 * kt : 1, forte = L.build === 'forte' && !kid;
    const m = { kid, bebe, ela, fem, peso, kw, forte, perna: max(4, round(14 * ka + hl * (kid ? .5 : 1))), tronco: max(6, round(13 * kt + ht * .7 - (ela ? .6 : 0))), prof: 4 * (kid ? .85 : 1) + peso * .8, rb: 1.3 * (kid ? .84 : 1) + peso * .18 - 0.15 * fem + (forte ? .25 : 0), rp: 3 * (kid ? .84 : 1) + peso * .2 };
    m.omb = 7.6 * kw + peso * .7 - 1.3 * fem + (forte ? 1 : 0); m.cint = 6 * kw + peso - 2.2 * fem * solta; m.quad = 6.3 * kw + peso * .8 + .7 * fem; if (!ela) m.cint = max(m.cint, m.quad); m.rp = max(m.rp, 3 * (kid ? .84 : 1)); m.cab = [6.4 * kc, 6.7 * kc, 7.3 * kc]; m.pesc = 2; m.mao = 1.75 * (kid ? .72 : 1 - .2 * fem); m.rb -= kid ? .2 : .1 * fem; m.bl = m.tronco * (kid ? .74 : .88 - .12 * fem); m.kb = m.bl / 16.7;
    if (bebe) { m.tronco = 9; m.omb = 4.6; m.cint = 4.9; m.quad = 5.2; m.prof = 4; m.cab = [6.6, 6.6, 6.5]; m.pesc = .6; m.rb = 1.6; m.rp = 2; m.perna = 5; m.bl = 8; m.kb = .5; }
    return m;
  }
  const DEITA = 42, TOMBO = 20; // degrees a sleeping head leans
  const SENTA = 10; // how far the hips are above the floor on a chair
  const RODA = kid => kid ? 7.5 : 9.5;

  // Arms of every gesture: elbow and hand from the shoulder, [out, down, front], for a grown-up's arm. b: the other arm does it too
  const G1 = {
    joia: [[2, 6.5, 2.5], [4, 3, 8.5]], coracao: [[2.6, 6.5, 2.5], [4.4, 2, 8.5]], highfive: [[3.4, .5, 5], [4, -8.5, 7.5]], soco: [[1, .5, 7], [-1, -.5, 15]], guarda: [[2.6, 6, 2.5], [.5, -1.5, 7]],
    maoA: [[.6, -2.5, 6.5], [.6, -9, 12]], maoF: [[.6, 4.5, 6], [.6, 2, 14]], maoB: [[.6, 6.5, 5], [.6, 8.5, 12.5]], cotovelo: [[1, 1, 9.5], [-1.5, 6, 5]],
    abraco: [[1.4, 3.5, 6], [-2.4, 5, 12.5]], beijo: [[1.4, 4.5, 6], [-1.6, 6, 13]], colhe: [[1.6, 6.5, 3], [-1, 9.5, 9]], segura: [[1.8, 7, 1.5], [2.2, 7.5, 9]]
  };
  const UP = [[3.6, -5, 1], [4, -14, 1]], OUT = [[7, 1.5, 1], [14, 0, 1]], DISCO = [[5, -4, 1], [10, -13, 1]], HIP = [[6, 6, -1], [.6, 10.5, 2]], CHOP = [[7, 1.5, 1], [7, -6.5, 2]], DROP = [[7, 1.5, 1], [7, 10, 1]], CLAP = [[4, -7, 2], [-4.2, -15.5, 3]], CHEST = [[3.6, 6, 3], [-3, 5, 6.5]], LOW = [[4.4, 6.5, 0], [8, 13, 1]];
  const DANCA = { alto: [UP, UP], lados: [OUT, OUT], aponta: [HIP, DISCO], apontaE: [DISCO, HIP], ladoD: [CHEST, OUT], ladoE: [OUT, CHEST], peito: [CHEST, CHEST], roboA: [CHOP, DROP], roboB: [DROP, CHOP], roboC: [DROP, DROP], palmas: [CLAP, CLAP], timidoE: [HIP, LOW], timidoD: [LOW, HIP], onda: [LOW, UP], ondaE: [UP, LOW] }; // [left of the screen, right of the screen]
  const BOCA = ['bebe', 'vira', 'canta'], DUAS = ['duas', 'cel', 'cel2'];

  // o: ph (0 to 1, or -1 standing), dash, sit, gesto, breath, colo (a baby's look), vazia, lie, curto (longest leg)
  function pinta(L, dir, o) {
    const M = medidas(L), { kid, bebe, ela, fem, peso, kw, tronco, prof, rb, rp, omb, cint, quad, pesc, bl, kb } = M, [rx, ry, rz] = M.cab, N = W * H, ph = o.ph, anda = ph >= 0, S = o.gesto || '', velho = L.age === 'velho';
    const tom = new Float32Array(N), mat = new Array(N).fill(null), zb = new Float32Array(N).fill(-1e9), id = new Int16Array(N), fixa = new Array(N).fill(null), perna = o.curto ? min(o.curto, M.perna) : M.perna;
    const roda = !o.sit && !o.lie && !bebe && L.cadeira !== 'nada' ? L.cadeira : '', dash = o.dash && !roda, senta = o.sit || roda, chao = anda && bebe;
    let giro = YAW[dir], th = giro * rad, C = cos(th), Sn = sin(th);
    const pele = ramp(L.skin, 1), T = ramp(L.topColor), B0 = ramp(L.bottomColor), F = ramp(L.shoes), CR = ramp(CREME), cor = L.hairColor, HR = ramp(cor), corB = L.beardColor === 'igual' ? cor : L.beardColor, BR = ramp(corB), mechas = L.hair === 'mechas', ME = ramp(mix(cor, '#f6d592', .66)), VM = ramp('#cf4632');
    const px = (x, y, z, m, t, i) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const q = y * W + x; if (z < zb[q]) return; zb[q] = z; mat[q] = m; tom[q] = t; id[q] = i; fixa[q] = null; };
    const LX = -.5, LY = .6, LZ = .62, nivel = v => v < -.42 ? 1 : v < .02 ? 2 : v < .74 ? 3 : v < 1.2 ? 4 : 5;
    const mundo = (l, f) => [l * C + f * Sn, f * C - l * Sn], par = m => Array.isArray(m[0]) ? m : [m, 0]; // body to screen: x and how close it is
    const pt = (l, y, f, r, k = .14) => { const [x, z] = mundo(l, f); return [CX + x, y + z * k, z, r]; };
    // A limb: a line of points [x, y, z, radius]. fm(t, a) picks the material, a = angle around it, 0 = front of the body
    function membro(p, fm, i, q = {}) {
      for (let s = 0; s + 1 < p.length; s++) { const [x0, y0, z0, r0] = p[s], [x1, y1, z1, r1] = p[s + 1], n = max(1, ceil(hypot(x1 - x0, y1 - y0) * 2.5)); if (abs(y1 - y0) > abs(x1 - x0) * 1.1) { faixa(p, s, fm, i, q); continue; } for (let k = 0; k <= n; k++) { const t = k / n; bola(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, z0 + (z1 - z0) * t, r0 + (r1 - r0) * t, fm((s + t) / (p.length - 1), -giro), i, q); } }
    }
    // an upright stretch of limb: whole rows of steady width, so the edge and the light run clean
    function faixa(p, s, fm, i, o) {
      const [x0, y0, z0, r0] = p[s], [x1, y1, z1, r1] = p[s + 1], sobe = y1 < y0, a = min(y0, y1), b = max(y0, y1), fa = s === (sobe ? p.length - 2 : 0), fb = s === (sobe ? 0 : p.length - 2);
      for (let y = floor(a - (fa ? r0 : 0)); y < b + (fb ? r1 : 0); y++) { if (o.chao !== undefined && y >= o.chao) break;
        const c = y + .5, t = max(0, min(1, (c - y0) / (y1 - y0))), fora = c < a ? a - c : c > b ? c - b : 0; let r = r0 + (r1 - r0) * t; if (fora >= r) continue; if (fora) r = sqrt(r * r - fora * fora);
        const w = max(1, round(r * 2)), l = round(x0 + (x1 - x0) * t - w / 2), z = z0 + (z1 - z0) * t;
        for (let k = 0; k < w; k++) { const u = (k + .5) / w * 2 - 1, q = sqrt(1 - u * u), m = fm((s + t) / (p.length - 1), norm(Math.asin(u) / rad - giro), y); if (!m) continue; const [mm, dt] = par(m); px(l + k, y, z + q * r, mm, nivel(u * LX + q * LZ + (o.t || 0) + dt), i); } }
    }
    function bola(x, y, z, r, m, i, o = {}) {
      const [mm, dt] = par(m); for (let j = floor(y - r); j <= y + r; j++) for (let a = floor(x - r); a <= x + r; a++) { const u = (a + .5 - x) / r, v = (j + .5 - y) / r, q = u * u + v * v; if (q > 1 || o.chao !== undefined && j >= o.chao) continue; const w = sqrt(1 - q); px(a, j, z + w * r, mm, nivel(u * LX - v * LY + w * LZ + (o.t || 0) + dt), i); }
    }
    // a body made of round slices, one per row. perfil(t) gives [half width, half depth, slope, lean to the front]; fm(angle, t, y) the material
    function fatias(cx, cz, y0, y1, perfil, fm, i, o = {}) {
      for (let y = round(y0); y < round(y1); y++) {
        const t = (y + .5 - y0) / (y1 - y0), [w, d, sl = 0, fr = 0] = perfil(t), hw = hypot(w * C, d * Sn), hd = hypot(w * Sn, d * C), c = cx + fr * Sn; if (hw < .3) continue;
        for (let x = floor(c - hw); x < c + hw; x++) { const u = (x + .5 - c) / hw; if (abs(u) > 1) continue; const q = sqrt(1 - u * u), a = norm(Math.asin(u) / rad - giro), m = fm(a, t, y); if (!m) continue; const [mm, dt] = par(m); px(x, y, cz + hd * q + fr * C + (o.z || 0), mm, nivel(u * LX * (1 - abs(sl) * .4) + sl * LY + q * LZ + dt), i); }
      }
    }
    // a flat board or box, sampled point by point: [l0, l1], [y0, y1], [f0, f1]. The floor slopes, so what is closer sits lower
    function caixa([l0, l1], [y0, y1], [f0, f1], m, i, k = .4) {
      for (let l = l0; l <= l1 + .01; l += .5) for (let f = f0; f <= f1 + .01; f += .5) { const [x, z] = mundo(l, f), X = floor(CX + x), b = z * k; for (let y = round(y0 + b); y < round(y1 + b); y++) px(X, y, z + (y1 - y) * .02, m, y === round(y0 + b) ? 4 : l >= l1 - .3 || l <= l0 + .3 ? 2 : 3, i); }
    }

    /* ---------- where the body is ---------- */
    const passo = p => { p = (p % 1 + 1) % 1; if (p < .5) return { f: 1 - 4 * p, up: 0, j: .3, ca: p > .42 ? 1 : 0 }; const q = (p - .5) * 2; return { f: -cos(PI * q), up: (dash ? 4.6 : 3.2) * sin(PI * q ** .8), j: 2.6 * sin(PI * min(1, q * 1.1)), ca: q < .5 ? 1.6 : 0 }; }, reto = { f: 0, up: 0, j: 0, ca: 0 };
    const pa = anda && !roda && !bebe ? [passo(ph), passo(ph + .5)] : [reto, reto], alcance = PASSO[L.age] / 4 * (dash ? 1.35 : 1), dx = abs(Sn) > .9 ? Math.sign(Sn) : abs(Sn) < .1 ? 0 : .894 * Math.sign(Sn), dy = abs(C) > .9 ? .8 * Math.sign(C) : abs(C) < .1 ? 0 : .447 * Math.sign(C);
    const cai = anda && !roda ? round(pa[0].f ** 2 * (kid ? .8 : 1.6)) : 0, br = anda || dash ? 0 : o.breath, sr = roda ? (kid ? 11 : 13) : o.chao ? 3 : o.sit ? SENTA : 0;
    const yq = bebe ? CY - (chao ? 4 : 2) : senta ? CY - sr : CY - perna + cai, yo = yq - tronco - (br ? 1 : 0), inc = dash ? 4.5 : velho ? 1.4 : S === 'beijo' ? 2 : 0, frente = y => inc * max(0, (yq - y) / tronco) ** 1.3; // lean
    const kind = L.top === 'macacao' ? 'calca' : ['vestido', 'babado'].includes(L.top) ? 'saia' : L.bottom, curto = kind === 'bermuda', saia = SAIA.includes(kind), B = ['macacao', 'vestido', 'babado'].includes(L.top) ? T : B0, over = L.top === 'macacao', bab = L.top === 'babado', camisa = over || bab ? CR : T, nuB = NUA.includes(L.top), longa = LONGA.includes(L.top);
    const lado = dir.includes('w') ? -1 : 1, sig = abs(C) < .1 ? -Math.sign(Sn) : lado * Math.sign(C); // the arm that makes the gestures: the one on the side the person looks at, or the near one in profile
    let mao = null;

    if (roda) cadeira();
    let gota = -1, solta = null; // the corner of the mouth, for the drool; and the glasses of a leaning head, drawn after it turns
    if (!o.vazia) {
      if (o.parte !== 'cabeca') { if (chao) engatinha(); else { pernas(); quadril(); torso(); bracos(); } }
      if (o.parte !== 'corpo') { const g = o.parte ? o.gira : S === 'dorme' && !chao ? lado * -(bebe ? 12 : TOMBO) : 0; if (g) tomba(g); else cabecaToda(); }
      if (o.colo) colo();
    }
    limpa(); if (gota >= 0) (bebe || L.age === 'pequena' ? chupeta : baba)();
    return { cor: colore(), id, zb, mat, tom, fixa, mao, yo, yq, topo: 0 };

    /* ---------- a head that leans: drawn straight, then turned around the neck by three shears, which keep every pixel whole ---------- */
    function tomba(g) {
      const B = [mat, tom, zb, id, fixa], corpo = B.map(b => b.slice()); mat.fill(null); zb.fill(-1e9); id.fill(0); fixa.fill(null); cabecaToda(); limpa();
      const cab = B.map(b => b.slice()), [cx, hy] = centroCabeca(), cy = hy + rz - 1, a = g * rad, t = Math.tan(a / 2), s = sin(a), g0 = gota; gota = -1; corpo.forEach((b, k) => { for (let q = 0; q < N; q++) B[k][q] = b[q]; });
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let u = x, v = y; u += round(t * (v + .5 - cy)); v -= round(s * (u + .5 - cx)); u += round(t * (v + .5 - cy)); if (u < 0 || v < 0 || u >= W || v >= H) continue;
        const e = v * W + u, q = y * W + x; if (e === g0) gota = q; if (solta) for (const l of solta) if (l.e === e) l.d = [x - u, y - v]; if (cab[0][e] && cab[2][e] >= zb[q]) B.forEach((b, k) => { b[q] = cab[k][e]; });
      }
      // each lens keeps its square shape and only moves with the face
      if (solta) { const m = solta.filter(l => l.d).map(l => { const v = l.p.map(([x, y, c]) => [x + l.d[0], y + l.d[1], c]); for (const p of v) fixo(...p); const X = v.map(p => p[0]); return [min(...X), max(...X), floor(l.e / W) + l.d[1]]; }).sort((a, b) => a[0] - b[0]); if (m.length > 1) for (let x = m[0][1] + 1; x < m[1][0]; x++) fixo(x, m[x - m[0][1] < m[1][0] - x ? 0 : 1][2], solta[0].c); }
    }
    // the little ones sleep with a pacifier: shield, button and a ring that moves as they breathe
    function chupeta() {
      const x = gota % W - (lado > 0 ? 1 : 2), y = floor(gota / W), g = o.breath === 2 ? 1 : 0, p = (i, j, c) => { const q = (y + j) * W + x + i; if (!mat[q]) { mat[q] = pele; id[q] = 24; } fixa[q] = c; };
      ['.aa.', 'abba', '.aa.', ...(g ? ['.cc.'] : []), '.cc.'].forEach((l, j) => [...l].forEach((k, i) => k !== '.' && p(i, j - 1, { a: '#6fc3e6', b: '#fffaf0', c: '#f2b632' }[k])));
    }
    // drool: a thread from the corner of the mouth that grows with the breath, with a drop at the end
    function baba() {
      const x = gota % W, y = floor(gota / W), n = kid ? 2 : 3, fim = n + (o.breath || 0), p = (i, j, c) => { const q = (y + j) * W + x + i; if (!mat[q]) { mat[q] = pele; id[q] = 24; } fixa[q] = c; };
      for (let j = 1; j <= fim; j++) p(0, j, j === 1 ? '#c4ecff' : '#8fd4f5'); p(lado, fim, '#6db9e6'); p(lado, fim - 1, '#e6f8ff'); p(0, fim, '#e6f8ff');
    }

    /* ---------- legs ---------- */
    function panoPerna(s, len) {
      const nu = curto ? .56 : saia ? 0 : 2;
      return (t, a, y) => {
        if (t >= nu) return pele; const f = abs(a), ao = a * s; if (kind === 'jogging' && ao > 47 && ao < 115) return CR; if (kind === 'pijama' && (y + 400) % 3 === 0) return CR;
        if (kind === 'rasgada' && t > .46 && t < .56 && f < 52) return pele; if (kind === 'cargo' && t > .4 && t < .6 && ao > 24 && ao < 150) return [B, t < .45 ? .5 : -.45]; return B;
      };
    }
    function pernas() {
      const lar = quad * (saia ? .42 : .52 - .1 * fem), abre = anda ? 0 : (saia ? .5 : 1.3 - .4 * fem) * kw; // standing at ease: feet a little apart
      for (const s of [1, -1]) {
        const i = s > 0 ? 2 : 3;
        if (bebe) { const j = pt(s * 3.4, CY - 2.4, 4.6, 2.2, .35), q = pt(s * 2.2, CY - 2, 8, 1.9, .35); membro([pt(s * 2, yq - .6, 1, 2.4, .35), j, q], () => B, i, { chao: CY + 4 }); bola(q[0], q[1] - .4, q[2] + .8, 1.9, L.shoe === 'descalco' ? pele : F, i + 2); continue; }
        if (senta) {
          if (o.chao) { const k = kid ? .62 : 1, j = pt(s * lar * 1.5, yq - 3.4 * k, 8 * k, rp - .3, .4), p = pt(s * lar * 1.3, CY - 1.4, 14.5 * k, rp - .6, .4); membro([pt(s * lar, yq + .3, 1, rp, .4), j, p], saia ? t => t < .4 ? B : pele : panoPerna(s), i, { chao: round(p[1]) + 2 }); pe(p[0], round(p[1]) + 1, p[2], s, reto, i + 2); continue; }
          const co = min(kid ? 7 : 9.5, perna * .62), can = roda ? sr - 3 : min(sr, perna * .52), a = pt(s * lar, yq + .5, 1, rp, .4), j = pt(s * lar * 1.1, yq + 1, co, rp - .15, .4), p = pt(s * lar * 1.05, yq + 1 + can, co + .4, rp - .5, .4), fm = panoPerna(s), pano = saia ? (kind === 'longa' ? .9 : .42) : 0;
          membro([a, j, p], pano ? t => t < pano ? B : pele : fm, i, { chao: round(p[1]) + 1 }); pe(p[0], round(p[1]) + 1, p[2], s, reto, i + 2); continue;
        }
        const q = pa[s > 0 ? 0 : 1], [hx, hz] = mundo(s * lar, 0), fx = CX + hx * (1 - .22 * fem) + s * abre * C + q.f * alcance * dx, base = CY + round(q.f * alcance * dy + hz * .32), fy = base - q.up, fr = mundo(0, 1), kx = (CX + hx + fx) / 2 + fr[0] * q.j * (dash ? 1.7 : 1), ky = (yq + fy - 2) / 2 + fr[1] * q.j * .1, z = hz + q.f * alcance * C * .4;
        membro([[CX + hx, yq + 1, hz * .6, rp + .45 * fem], [kx, ky, z, rp - .1 - .3 * fem], [fx, fy - 2.3, z, rp - (saia || curto ? .75 : .35) - .3 * fem]], panoPerna(s), i, { chao: base }); pe(fx, fy, z, s, q, i + 2, base);
      }
    }
    // The shoe: heel, instep and toe as balls, flat under; then every pixel takes its color from the drawing of the model in FOOT
    function pe(fx, fy, z, s, q, ii, base) {
      const nu = ['chinelo', 'sandalia', 'descalco', 'salto', 'sapatilha', 'pantufa'].includes(L.shoe), alto = ['canoalto', 'bota', 'coturno', 'galocha', 'basquete', 'patins'].includes(L.shoe), pl = 3.8 * (kid ? .8 : 1), r = 1.95 * (kid ? .88 : 1), [ux, uz] = mundo(0, 1), uy = uz * .42, topo = fy - r + .35, chao = round(fy) + (uy > 0 ? 1 : 0), perto = [];
      const meia = curto || saia || bebe; if (meia) for (let k = 0; k < 3; k++) bola(fx, fy - 3 - k * .7, z + .3, rp - .55, nu ? pele : alto ? F : CR, ii);
      for (let k = 0; k <= 8; k++) { const t = k / 8, e = (t * 1.35 - .35) * pl, up = q.ca * (1 - t); bola(fx + ux * e, topo + uy * e * .8 - up + (t > .5 ? .3 : 0), z + uz * e * .5 + 1, r * (t > .55 ? .92 : 1), F, ii, { chao: chao - round(up) }); }
      const map = FOOT[L.shoe] || FOOT.classico, ac = ['#f2cf56', '#ea9a3e'].includes(L.shoes) ? '#cf4632' : '#f2cf56', pal = { F, f: F, D: F, W: L.shoes === '#f5efe0' ? ramp('#e2dcd0') : CR, C: CR, A: ramp(ac), G: ramp('#b98552'), S: pele, s: pele, K: ramp('#2b2738'), L: CR }, x0 = fx - abs(ux) * pl * .35 - r, x1 = fx + abs(ux) * pl + r;
      const xa = ux < -.1 ? fx + ux * pl - r : fx + min(0, -ux * .35 * pl) - r, xb = ux > .1 ? fx + ux * pl + r : ux < -.1 ? fx - ux * .35 * pl + r : fx + r;
      for (let x = max(1, floor(xa) - 1); x <= min(W - 2, xb + 1); x++) { let b = chao + 1; while (b > chao - 5 && id[b * W + x] !== ii) b--; if (id[b * W + x] !== ii) continue;
        for (let k = 0; k < 4; k++) { const at = (b - k) * W + x; if (id[at] !== ii) continue; if (k > 2 && !meia) { mat[at] = alto ? F : nu ? pele : F; continue; } let c = (x + .5 - xa) / (xb - xa) * 6; if (ux < -.1) c = 6 - c; const row = map[3 - k], liso = abs(ux) < .1; let h = liso ? row[k > 1 ? (abs(c - 3) > 1.6 ? 0 : 2) : uz > 0 ? (abs(c - 3) > 1.6 ? 5 : 4) : (abs(c - 3) > 1.6 ? 0 : 1)] : row[max(0, min(5, floor(c)))]; if (h === '.') h = k > 1 ? row[3] : row[2]; if (h === '.') h = 'F'; if (h === 'L' && (uz < -.3 || liso)) h = 'f';
          mat[at] = pal[h]; tom[at] = h === 'f' ? 4 : h === 'D' || h === 's' ? 2 : k === 0 ? (x + .5 > (xa + xb) / 2 + 1 ? 2 : 3) : min(4, tom[at]); } }
    }
    /* ---------- hips and skirt ---------- */
    function quadril() {
      if (bebe) return;
      if (senta) { if (saia) { const co = min(kid ? 7 : 9.5, perna * .62) * (kind === 'longa' ? 1 : .8), y = yq - .4; for (let f = 0; f <= co; f += .5) for (let l = -quad * (.82 + .1 * f / co); l <= quad * (.82 + .1 * f / co); l += .5) { const [x, z] = mundo(l, f); for (let k = 0; k < 3.6; k++) px(floor(CX + x), round(y + z * .4 - 2 + k), z + 3, B, k < 1 ? 4 : f > co - .6 || k > 2 ? 2 : 3, 6); } } fatias(CX, 0, yq - 1, yq + 2.4, () => [quad, prof, -.1], () => B, 6, { z: .1 }); return; }
      if (saia) {
        const len = kind === 'longa' ? perna * .82 : max(4, perna * (kid ? .55 : .5)), roda = (kind === 'longa' ? 1.8 : 3) * (kid ? .8 : 1), bal = anda ? pa[0].f * dx * 1.1 : 0;
        fatias(CX + bal * .4, 0, yq - 2, yq + len, t => [cint + (quad + roda - cint) * t ** (fem ? .6 : .8), prof + roda * .8 * t, -.05, -.5 * fem * (1 - t)], (a, t) => bab && (t > .84 || t < .36 && abs(a) < 60) ? CR : [B, sin((a + 200) * .16) * (.1 + .3 * t) * .75], 6, { z: 2.4 });
      } else fatias(CX, 0, yq + .6, yq + rp * .9, t => [quad - t * .6, prof - .2 + .3 * fem, -.1, -.35 * fem], () => B, 6, { z: .1 });
    }
    /* ---------- torso and clothes ---------- */
    function torso() {
      const busto = t => fem * max(0, 1 - ((t - .34) / .2) ** 2), alt = fem ? .5 : .62, res = br ? .35 : 0;
      const larg = t => { const om = omb - 1.3 * max(0, 1 - t / .1) - (t < .04 ? 1.4 : 0), k = min(1, t / alt); return t < alt ? om + (cint - om) * k ** (fem ? 1.9 : 1.4) : cint + (quad - cint) * ((t - alt) / (1 - alt)) ** (fem ? .85 : 1) * (fem ? 1 : .8); };
      const vinco = (a, t) => (hash(floor((a + 180) / 14), floor(t * 4 + a / 40)) - .5) * .07 * (t > .3 ? 1 : .4), k = L.top, topo = round(yo), alt2 = yq - yo;
      const DES = { coracao: [3, ['.R.R.', 'RRRRR', 'RRRRR', '.RRR.', '..R..']], estrela: [3, ['..Y..', 'YYYYY', '.YYY.', '.Y.Y.']], capivara: [3, ['.d..d.', '.mmmmm', 'mmkmmk', 'mmmmdd', '.mmmm.']], natal: [4, ['...V...', '..VVV..', '.VVVVV.', 'VVVVVVV', '...m...']], time: [3, ['CC', '.C', '.C', '.C']], babado: [9, []] }[k], PAL = { R: VM, Y: ramp('#f2cf56'), d: ramp('#7f522c'), m: ramp('#b07a48'), k: ramp('#1d2130'), V: ramp('#4f9e5e'), C: CR };
      const decote = !['moletom', 'trico', 'cachecol', 'polo', 'social', 'flanela', 'blazer', 'jaqueta', 'natal'].includes(k);
      const roupa = (a, t, y) => {
        const f = abs(a), j = y - topo, v = vinco(a, t);
        // a snug collar, right at the neck
        if (decote && j < 1 && f < 54) return f < 12 && !['listrada', 'camiseta', 'estrela', 'coracao', 'capivara', 'estampada', 'time', 'bolsa'].includes(k) ? [pele, -.35] : [k === 'listrada' || k === 'time' ? CR : bab ? CR : camisa, -.6]; if (nuB && t < .22 && f > 62 && f < 120) return pele;
        if (DES && f < 72 && !(kid && k === 'time')) { const [y0, m] = DES, w = m[0]?.length || 0, c = round(larg(t) * sin(a * rad) + w / 2 - .5), q = m[j - y0 + (kid ? 1 : 0)]?.[c]; if (q && q !== '.') return PAL[q]; }
        if (k === 'time') { if (f > 60 && f < 120) return [CR, v]; if (j < 1) return CR; }
        if (k === 'natal') { if (j === 1 || t > .86) return CR; if (j === 2) return (floor((a + 180) / 16) % 2) ? CR : T; if (t > .7 && t < .8) return floor((a + 180) / 16) % 2 ? CR : [T, -.4]; return [T, v]; }
        if (k === 'listrada' && j % 4 > 1 && j > 1) return [CR, v];
        if (k === 'polo') { if (j < 1) return [T, -.6]; if (j < 2 && f < 34) return f < 7 ? pele : [T, -.45]; if (j < 6 && f < 6) return [T, -.6]; }
        if (k === 'bolsa') { const d = (a * lado > -80 && a * lado < 100) ? t * 150 - 70 : 999; if (f < 100 && abs(a * lado - d) < 13) return ramp('#80553a'); }
        if (k === 'jaqueta' || k === 'blazer') { if (f < 17) return [CR, v]; if (f < 27) return [T, -.5]; if (k === 'blazer' && t < .45 && f < 34) return [T, .3]; }
        if (k === 'florida') { if ((floor((a + 180) / 13) * 3 + j * 2) % 7 === 0) return CR; if ((floor((a + 180) / 13) * 3 + j * 2) % 7 === 3 && j % 2) return ramp('#f2cf56'); }
        if (k === 'social' || k === 'florida') { if (f < 5) return [T, -.45]; if (j < 2 && f < 34) return [T, .4]; }
        if (k === 'flanela') { const g = floor((a + 180) / 17) % 2, h = j % 4 === 3; if (j < 2 && f < 14) return [CR, -.2]; if (f < 5) return [T, .12]; return g && h ? [T, -1.3] : g || h ? [T, -.62] : [T, v]; }
        if (k === 'moletom') { if (f > 120 && t < .26) return [T, -.4]; if (j > 0 && j < 5 && abs(f - 13) < 5) return CR; if (t > .62 && t < .68 && f < 42) return [T, -.55]; }
        if (k === 'trico') { if (j < 1 && f < 60) return [T, -.6]; if (t > .9) return [T, -.4]; return [T, floor((a + 180) / 12) % 2 ? .2 : -.12]; }
        if (over) { if (t > .42 && f < 62 || t > .72) return t > .5 && t < .7 && f < 24 ? [T, .5] : [T, v]; if (f > 24 && f < 40) return j === 7 ? ramp('#f2cf56') : T; }
        if (bab) return f > 20 && f < 34 && t < .5 ? T : [CR, v];
        if (k === 'estampada' && (floor((a + 180) / 15) + floor(j / 2)) % 2) return [CR, v];
        return [camisa, v];
      };
      fatias(CX, 0, yo, yq + (senta && !bebe ? 0 : 1), t => [larg(t) + (t > .15 && t < .5 ? res : 0), prof * (t < .1 ? .75 : t < .5 ? 1.02 : .95) * (1 - .12 * fem * (t > .4 && t < .8 ? 1 : 0)) + (peso > 1 && t > .4 ? peso * .5 : 0), t < .16 ? .45 : fem && t > .42 && t < .58 ? -.3 : t > .8 ? -.25 : .05, 1.15 * busto(t) - (fem && t > .7 ? .35 * fem * (t - .7) / .3 : 0) + frente(yo + t * alt2)], roupa, 1, { z: .6 });
      if (k === 'bolsa' && !senta) { const b = ramp('#80553a'), q = pt(lado * (quad + 1), yq - 1, 1, 3); for (let y = -1; y < 5; y++) for (let x = -3; x < 3; x++) px(floor(q[0]) + x, round(q[1]) + y, q[2] + 3, b, y < 1 ? 4 : x > 1 ? 2 : 3, 10); }
      if (k === 'cachecol') { fatias(CX, .4, yo - 1.4, yo + 2.2, () => [omb * .74, prof * 1.1, .2, frente(yo)], () => VM, 10, { z: 1.4 }); const q = pt(2, 0, prof + frente(yo), 1.4, 0); membro([[q[0], yo + 2, q[2] + 1, 1.4], [q[0], yo + 6, q[2] + 1, 1.4]], () => VM, 10); }
    }
    /* ---------- arms ---------- */
    // the middle of the face, for hands that go to the mouth, the brow or the eyes
    function rostoEm(l, y, f) { const a = (ROSTO[dir] + viraRosto()) * rad, c = cos(a), s = sin(a), [nx] = centroCabeca(); return [nx + l * c + f * s, y, 8 + f * c - l * s]; }
    function viraRosto() { return S === 'viraE' ? -34 : S === 'viraD' ? 34 : 0; }
    function centroCabeca() { const f = .5 + frente(yo) * 1.2 + (S === 'vira' ? -1.6 : S === 'baixo' || S === 'cel' || S === 'cel2' ? 1 : 0), [nx] = mundo(0, f * 1.2); const y = yo - pesc - rz + .8 + (br === 1 ? 1 : 0) + (S === 'baixo' || S === 'cel' || S === 'cel2' ? 1.4 : S === 'dorme' ? 1 : 0); return chao ? [CX + mundo(0, 9)[0], CY - 11.5 + mundo(0, 9)[1] * .3] : bebe ? [CX + nx, yo - pesc - rz + 1.4 + (br === 1 ? 1 : 0)] : [CX + nx, y]; }
    function bracos() {
      const solto = !anda && !senta && !bebe, ab = (solto ? kid ? 14 : 21 - 5 * fem : 12 + 3 * fem) * rad, l1 = bl * .5, l2 = bl * .5, xo = omb - rb * .55, y0 = yo + rb + 1.1, fo = frente(yo), [, hy] = centroCabeca(), boca = hy + rz * .6;
      const man = (t, y) => nuB ? pele : longa ? L.top === 'flanela' && floor(t * 12) % 3 === 2 ? [T, -.5] : L.top === 'natal' && t > .86 && t < .95 ? CR : camisa : t < .42 ? L.top === 'listrada' && floor(t * 12) % 2 || L.top === 'time' && t > .3 ? CR : camisa : pele;
      const dan = DANCA[S];
      for (const s of [1, -1]) {
        const i = s > 0 ? 7 : 8, meu = s === sig, O = p => pt(s * (xo + p[0] * kb), y0 + p[1] * kb, fo + p[2] * kb, 0), ombro = pt(s * xo, y0, fo, rb + .15); let E, Hh, dedo = '', extra = null;
        const naBoca = (l, y, f) => rostoEm(l, y, f);
        if (dan) { const [e, h] = dan[(s * C > 0) ? 1 : 0]; E = O(e); Hh = O(h); }
        else if (o.colo) { E = O(G1.colhe[0]); Hh = pt(s * (dir[0] === 'n' ? 1 : -1.5), yo + 8.5, prof + 4.5, 0); }
        else if (G1[S] && (meu || S === 'abraco' || S === 'beijo' || S === 'guarda')) { const [e, h] = G1[S]; E = O(e); Hh = O(h); if (S === 'joia' || S === 'highfive' || S === 'coracao') dedo = S; if ((S === 'joia' || S === 'coracao') && abs(giro) < 100) Hh[0] += (Math.sign(Hh[0] - ombro[0]) || 1) * (fem ? 2.6 : kid ? 1.4 : .6); /* clear of the hair */ if (S === 'soco' || S === 'guarda') dedo = 'luva'; }
        else if (S === 'soco' && !meu) { const [e, h] = G1.guarda; E = O(e); Hh = O(h); dedo = 'luva'; }
        else if (BOCA.includes(S) && meu) { E = O([2.6, 7, 3]); Hh = naBoca(s * 1.2, boca + 1.5, ry + 1.6); if (S === 'canta') dedo = 'microfone'; }
        else if (S === 'duas') { E = O([2.2, 7, 3]); Hh = naBoca(s * 2.2, boca + 1.5, ry + 1.4); }
        else if (S === 'cel' || S === 'cel2') { E = O([1.6, 7, 2]); Hh = pt(s * 2.2, yo + 7 * kb + (S === 'cel2' && meu ? -1 : 0), prof + 6 * kb + fo, 0); }
        else if (S === 'continencia' && meu) { const fora = abs(C) < .1 ? Math.sign(Sn) : s * Math.sign(C), [hx] = centroCabeca(); Hh = [hx + fora * (rx + (kid ? 1.6 : 2.2)), hy + rz * .2, 4, 0]; E = [Hh[0] + fora * (kid ? 2.4 : 3.6), y0 - (kid ? .6 : 1.6), 4, 0]; dedo = 'palma'; } // elbow out at the height of the shoulder, fingertips at the temple
        else if (S === 'cobre') { E = O([3, 3, 5]); Hh = naBoca(s * 2.7, hy + .5, ry + 1.4); dedo = 'cobre'; }
        else if (roda) { if (roda === 'motorizada') { E = O([1.6, 7, 1]); Hh = pt(s * (quad + 1), yq - 3.4, 6.5, 0, .3); } else { const R = RODA(kid), emp = anda ? passo(ph * 2).f : .1, a = -emp * .75; E = O([2.6, 6.5, -2.5 - sin(a) * 1.5]); Hh = pt(s * (quad + 1.8), CY - R - cos(a) * (R - .6), sin(a) * -(R - 1) + 1.5, 0, .3); } }
        else if (o.lie && !bebe) { E = O(meu ? [3, 6.5, 0] : [2.2, 7, 0]); Hh = meu ? pt(s * 1.5, yo + tronco * .62, prof + 2.4, 0) : O([2.6, 14, 1]); }
        else if (bebe) { E = O([2, 4, 3]); Hh = O([1, 8, 7]); }
        else if (senta) { E = O([1.4, 7, 2]); Hh = pt(s * quad * .62, yq - 1.6, 6.4, 0, .35); if (o.chao) { const k = kid ? .62 : 1; E = O([1.8, 6, 2.5]); Hh = pt(s * quad * .72, yq - 4.6 * k, 7.4 * k, 0, .4); E[2] += 2; Hh[2] += 4; } } // on the floor the hands rest on the knees
        else {
          const q = pa[s > 0 ? 1 : 0], sw = anda ? q.f * (kid ? 26 : dash ? 48 : 30) * rad : 3 * rad, dob = sw + (dash ? 1.35 : anda ? .32 + max(0, sw) * .5 : .14);
          const e = [s * (xo + sin(ab) * l1 + rb * .5), y0 + cos(sw) * l1, fo + sin(sw) * l1]; E = pt(...e, 0); Hh = pt(e[0] + s * sin(ab) * l2 * (solto ? .12 : .3), e[1] + cos(dob) * l2, e[2] + sin(dob) * l2, 0);
        }
        const alto = (dedo === 'palma' || dedo === 'highfive') && abs(giro) < 100, frag = alto ? 16 : Hh[2] > 2 && (dedo || S) ? 3 : 0; /* a raised arm passes in front of long hair */ membro([ombro, [E[0], E[1], E[2] + (alto ? 14 : frag ? 1 : 0), max(1, rb)], [Hh[0], Hh[1], Hh[2] + frag, max(1, rb - .25)]], (t, a, y) => man(t, y), i);
        const r = M.mao, dxh = Hh[0] - E[0], dyh = Hh[1] - E[1], n = hypot(dxh, dyh) || 1, hx = Hh[0] + dxh / n * r * .6, hy2 = Hh[1] + dyh / n * r * .6, z = Hh[2] + frag;
        if (dedo === 'luva') { bola(hx, hy2, z + 2, kid ? 2.9 : 3.5, ramp('#d8362f'), 23); const e = -Math.sign(dxh) || 0; for (let k = -1; k < 2; k++) if (abs(C) < .9) fixo(round(hx + e * 3), round(hy2) + k, '#fffaf0'); }
        else if (dedo === 'cobre') { for (let y = 0; y < 4; y++) for (let x = -2; x < 2; x++) px(floor(Hh[0]) + x, round(Hh[1]) - 2 + y, abs(giro) < 100 ? 30 : -9, pele, y > 2 || x === 1 && s * C > 0 ? 2 : 3, i); }
        else bola(hx, hy2, z + .3, r, pele, i);
        const X = round(hx - .5), Y = round(hy2 - .5);
        if (dedo === 'coracao') { // thumb and index crossed at the tips, with a small heart coming out of them
          const d = dxh < 0 ? -1 : 1, g = kid ? ['4..', '.43', '332'] : ['4...', '.44.', '4333', '3332'], y0c = Y + 2 - g.length, V = ramp('#e2453a');
          g.forEach((l, b) => [...l].forEach((t, a) => { if (t === '.') return; const x = X + d * (a - 1), y = y0c + b; px(x, y, z + 6, pele, +t, i); if (id[y * W + x] === i) fixo(x, y, pele[+t]); }));
          const cx = X + (kid ? 0 : d > 0 ? 0 : -1); ['44.33', '44333', '43332', '.332.', '..2..'].forEach((l, b) => [...l].forEach((t, a) => { if (t !== '.') { const x = cx + a - 2, y = y0c - 4 + b; px(x, y, z + 7, V, +t, 23); fixo(x, y, V[+t]); } }));
        }
        if (dedo === 'joia') { // a closed fist with the thumb on the wrist's side, never in the middle
          const d = dxh < 0 ? -1 : 1, g = kid ? ['4..', '4..', '333', '332'] : fem ? ['4..', '4..', '4..', '433', '332'] : ['4...', '4...', '4...', '4333', '3322', '3332'], y0j = Y + 1 - g.length + (kid ? 0 : 1);
          g.forEach((l, b) => [...l].forEach((t, a) => { if (t !== '.') { px(X + d * (a - 1), y0j + b, z + 6, pele, +t, i); if (id[(y0j + b) * W + X + d * (a - 1)] === i) fixo(X + d * (a - 1), y0j + b, pele[+t]); } })); }
        if (dedo === 'highfive' || dedo === 'palma') { if (dedo === 'palma') { const d = hx > centroCabeca()[0] ? -1 : 1, zf = abs(giro) < 100 ? 30 : z; for (const [a, b, t] of kid ? [[0, 0, 3], [0, -1, 4], [1, -1, 3], [1, -2, 4]] : [[-1, 0, 3], [0, 0, 3], [0, -1, 4], [1, -1, 3], [1, -2, 4], [2, -2, 4]]) px(X + d * a, Y - 1 + b, zf, pele, t, i); } else { for (let a = -1; a < 3; a++) for (let k = 0; k < (a === 1 ? 5 : 4); k++) px(X + a, Y - k, z + 3, pele, a > 1 ? 2 : k > 2 ? 4 : 3, i); px(X - 2, Y, z + 3, pele, 3, i); for (const a of [0, 2]) { const q = (Y - 3) * W + X + a - (a > 1 ? 1 : 0); if (a === 0 && id[q] === i) tom[q] = 2; } } }
        if (dedo === 'microfone' && dir[0] !== 'n') { const k = ramp('#3a3f52'); px(X, Y - 2, 31, k, 3, 23); bola(X + .5, Y - 3.6, 30, 1.6, ramp('#9aa3b8'), 23); }
        if (meu) mao = BOCA.includes(S) ? (q => [q[0] - CX, q[1] - CY])(rostoEm(0, boca, ry)) : dedo === 'highfive' ? [X + .5 - CX, Y - 2 - CY] : [hx - CX, hy2 - CY];
      }
      if ((S === 'cel' || S === 'cel2') && abs(giro) < 100) { const q = pt(0, yo + 7 * kb, prof + 6 * kb + fo, 0), f = document.createElement('canvas'); f.width = 6; f.height = 8; A.phoneArt(f.getContext('2d'), L.phone, L.phoneColor, 0, 0); const d = f.getContext('2d').getImageData(0, 0, 6, 8).data, X = round(q[0]) - 3, Y = round(q[1]) - 6; for (let y = 0; y < 8; y++) for (let x = 0; x < 6; x++) { const e = (y * 6 + x) * 4; if (!d[e + 3] || abs(C) < .1 && (x === 2 || x === 3)) continue; const x2 = abs(C) < .1 ? x > 3 ? x - 1 : x + 1 : x; px(X + x2, Y + y, 32, pele, 3, 23); fixo(X + x2, Y + y, '#' + [0, 1, 2].map(k => d[e + k].toString(16).padStart(2, '0')).join('')); } }
    }
    function fixo(x, y, c) { if (x >= 0 && y >= 0 && x < W && y < H && mat[y * W + x]) fixa[y * W + x] = c; }

    // A baby on all fours
    function engatinha() {
      const c = passo(ph).f, y = CY - 5.5, fm = t => t > .55 ? T : B;
      for (const s of [1, -1]) { const q = c * s * 1.8; membro([pt(s * 2.6, y, -4, 2, .3), pt(s * 2.8, CY - 1.6, -3.4 + q, 1.8, .3), pt(s * 2.8, CY - 1.6, -7.4 + q, 1.5, .3)], () => B, s > 0 ? 2 : 3); const e = pt(s * 2.8, CY - 1.8, -8.4 + q, 1.6, .3); bola(...e, L.shoe === 'descalco' ? pele : F, s > 0 ? 4 : 5); membro([pt(s * 3, y, 4, 1.7, .3), pt(s * 3.2, CY - 1.4, 5 - q, 1.4, .3)], t => t < .5 ? T : pele, s > 0 ? 7 : 8); }
      const n = 24; for (let k = 0; k <= n; k++) { const t = k / n; bola(...pt(0, y - 1 - sin(t * PI) * .8, -4.6 + t * 9, 3.9, .3), fm(t), 1); }
    }

    /* ---------- head ---------- */
    function cabecaToda() {
      const C0 = C, S0 = Sn, g0 = giro, [hx, hy] = centroCabeca(), cz = chao ? 6 : 8; giro = norm(ROSTO[dir] + viraRosto()); th = giro * rad;
      if (!chao) { const [nx] = mundo(0, .5 + frente(yo - 2)), [bx] = mundo(0, frente(yo)); membro([[CX + bx, yo + .5, 0, (2.1 - .35 * fem) * kw], [CX + nx * .8, yo - pesc - 1, 0, (2 - .35 * fem) * kw]], () => pele, 9, { t: -.35 }); }
      C = cos(th); Sn = sin(th); const nz = mundo(0, .5)[1], barba = L.beard, nua = L.hair === 'careca', [cx0] = [hx], hat = L.head, tapa = ['sapo', 'capivara'].includes(hat), fechado = o.lie || ['dorme', 'beijo', 'abraco', 'cobre'].includes(S), sono = S === 'vira' ? -1 : 0; // head to one side
      const cabeca = (gr, up, fm, i, z) => { const h = rz + gr, cy = hy - up; for (let y = floor(cy - h); y <= cy + h; y++) { const v = (cy - y - .5) / h; if (abs(v) >= 1) continue; const qu = v < 0 ? 2.05 : 2.35, w = (1 - abs(v) ** qu) ** (1 / qu) * (1 - .12 * max(0, -v)), a0 = (rx + gr) * w, d0 = (ry + gr) * w, hw = hypot(a0 * C, d0 * Sn), hd = hypot(a0 * Sn, d0 * C), hh = hx + entorta(y); for (let x = floor(hh - hw); x < hh + hw; x++) { const u = (x + .5 - hh) / hw; if (abs(u) > 1) continue; const q = sqrt(1 - u * u), a = norm(Math.asin(u) / rad - giro), m = fm(a, v, x, y); if (!m) continue; const [mm, dt] = par(m), c = sqrt(max(0, 1 - v * v)); px(x, y, cz + nz + hd * q + z, mm, nivel(u * c * LX + v * LY + q * c * LZ + dt), i); } } };
      function entorta(y) { return sono ? -lado * sono * (hy + rz - y) * .16 : 0; }
      const em = (l, f, y, r = 1) => { const [x, z] = mundo(l, f); return [hx + x + entorta(hy + y), hy + y, cz + nz + z, r]; }, tufo = (l, f, y, r, m = HR, i = 14, t = .06) => bola(...em(l, f, y, r), m, i, { t });
      cabeca(0, 0, (a, v) => barba === 'rala' && v < -.28 && abs(a) < 95 ? ramp(mix(L.skin, corB, .34), 1) : [pele, v < -.55 ? -.28 : -.14], 11, 0);
      if (['barba', 'longa'].includes(barba)) cabeca(.75, 0, (a, v) => { const f = abs(a), t = curva([[0, -.36], [26, -.3], [58, -.22], [80, .1], [96, .1]], f); return f < 98 && v < t && !(f < 13 && v > -.56 && v < -.42) ? [BR, (hash(round(a / 9), 3) - .5) * .3] : null; }, 13, .6);
      if (barba === 'longa') membro([em(0, ry * .8, rz - .5, rx * .5), em(0, ry * .8, rz + 4, rx * .26)].map(p => [p[0], p[1], p[2] + 1, p[3]]), () => BR, 13);
      const cobreOrelha = [...SOLTOS.filter(h => h !== 'mullet'), 'black', 'cachos'].includes(FEITIO[L.hair] || L.hair) || (FEITIO[L.hair] || L.hair) === 'mullet' && abs(Sn) < .3 || tapa;
      for (const s of [1, -1]) { if (cobreOrelha && (tapa || L.hairBase !== 'undercut' || (FEITIO[L.hair] || L.hair) !== 'dreads' && s !== (L.hairVira === 'espelhado' ? -1 : 1))) continue; const p = em(s * rx * 1.02, -.3, rz * .14, 1.35), ez = p[2] - cz - nz; if (ez > -rx * .8) bola(p[0], p[1], p[2] + (ez > rx * .5 ? 1.2 : -1), 1.35, pele, 12, { t: -.2 }); if (ez > rx * .5) { const X = floor(p[0]), Y = floor(p[1]); px(X, Y, p[2] + 4, pele, 1, 12); px(X, Y + 1, p[2] + 4, pele, 2, 12); px(X - Math.sign(giro || 1), Y, p[2] + 4, pele, 2, 12); } }
      if (!nua && !tapa) cabelo(); if (hat !== 'nada' && !o.lie) chapeu(); if (abs(giro) < 100) rosto(); else oculosAtras();
      C = C0; Sn = S0; giro = g0; th = giro * rad;

      // The hair can be mirrored (hairVira) and have its sides shaved under any style (hairBase)
      function cabelo() {
        const tinta = L.hairLuzes === 'sim' ? ramp(mix(cor, '#f0c46c', .72)) : HR;
        if (L.hairVira !== 'espelhado') return penteia(em, mundo, cabeca, fatias, tinta);
        penteia((l, f, y, r) => em(-l, f, y, r), (l, f) => mundo(-l, f), (g, up, fm, i, z) => cabeca(g, up, (a, v) => fm(-a, v), i, z), (x, z, y0, y1, p, fm, i, o) => fatias(x, z, y0, y1, p, (a, t, y) => fm(-norm(a), t, y), i, o), tinta);
      }
      function penteia(em, mundo, cabeca, fatias, HR) {
        const tufo = (l, f, y, r, m = HR, i = 14, t = .06) => bola(...em(l, f, y, r), m, i, { t });
        const COMLUZ = L.hairLuzes === 'sim', h = FEITIO[L.hair] || L.hair, k = rx / 6.4, chapeu = ['bone', 'gorro', 'natal', 'palha', 'cartola', 'chef', 'marinheiro'].includes(hat) && !o.lie, frente = abs(giro) < 100, ruido = (n, s = 0) => hash(round(n), s) - .5;
        const rala = t => ramp(mix(L.skin, cor, t), 1), curvaDe = p => a => curva(p, a), LIGA = ramp(L.ligaColor !== 'igual' ? L.ligaColor : ['#2b2230', '#3a2a24', '#5a3524'].includes(cor) ? '#e58bab' : '#7c58ab');
        // where the hair ends, as [angle, height], 0 = front, 90 = ear, 180 = nape. The ear is always left free by the short ones
        const FIM = {
          curto: [[-180, -.6], [-124, -.44], [-112, -.1], [-98, .2], [-82, .2], [-72, .0], [-62, .22], [-48, .5], [0, .54], [48, .5], [62, .22], [72, .0], [82, .2], [98, .2], [112, -.1], [124, -.44], [180, -.6]],
          preso: [[-180, -.6], [-124, -.4], [-104, .1], [-80, .14], [-62, .34], [-46, .54], [0, .6], [46, .54], [62, .34], [80, .14], [104, .1], [124, -.4], [180, -.6]],
          longo: [[-180, -1], [-96, -1], [-74, -.6], [-60, .1], [-40, .42], [0, .64], [40, .42], [60, .1], [74, -.6], [96, -1], [180, -1]],
          risca: [[-180, -1], [-96, -1], [-74, -.6], [-60, .02], [-34, .3], [-8, .5], [20, .68], [34, .5], [52, .16], [70, -.5], [96, -1], [180, -1]],
          franja: [[-180, -1], [-96, -1], [-76, -.4], [-64, .16], [-40, .28], [0, .32], [40, .28], [64, .16], [76, -.4], [96, -1], [180, -1]]
        };
        const LONGO = SOLTOS.includes(h), RASPA = (L.hairBase === 'undercut') !== (h === 'textura') && !RASPADOS.includes(h), MEIO = ramp(mix(cor, '#f0c46c', .34));
        // Hair never grows out of shaved skin: where a style hangs or is tied low at the back, the back stays and only the rest is shaved
        const NUCA = { mullet: [[50, -.2], [60, .36], [106, .34], [120, .04], [130, -.5], [138, -1], [180, -1]], tranca: [[50, -.2], [62, .46], [104, .44], [124, -1], [180, -1]], preso: [[50, -.2], [62, .46], [108, .42], [136, -.2], [180, -.34]], chiquinhas: [[50, -1], [100, -1], [122, -.1], [180, .04]], rabo: [[50, -.2], [62, .46], [112, .4], [150, .16], [180, .1]] };
        // height under which the head is shaved: both sides and the nape, or, when the hair is long, only the side of the parting
        const lamina = !RASPA ? () => -9 : LONGO ? q => { const a = h === 'dreads' ? abs(q) : q; return a > 36 && a < 132 ? curva([[36, .2], [50, .5], [110, .46], [132, -.2]], a) : -9; } : a => abs(a) < 50 ? -9 : curva(NUCA[h] || [[50, -.2], [62, .46], [112, .44], [180, .3]], abs(a)), corta = q => { const a = h === 'dreads' ? abs(norm(q)) : norm(q); return RASPA && LONGO && a > 36 && a < 132; };
        // the way the strands run: number of the strand at a spot of the head
        const VAI = { tras: (l, f, y) => Math.atan2(l, y) / rad / 15, lado: (l, f, y) => (f + y * .35) * 3.4, baixo: (l, f, y, a) => a / 13, giro: (l, f, y, a) => a / 17 + y * 2.2, frente: (l, f, y) => l * 3.6 };
        /* The mass of hair: a skin over the head whose thickness changes from place to place, so the outline and the light come from the volume itself.
           alto(a, v) = thickness in pixels; fim = where it ends; vai = direction of the strands; dente = how ragged the end is; mat(a, v) = another color */
        function massa({ alto, fim, vai = 'baixo', dente = 0, sulco = .22, m, z = 1, i = 14, t0 = 0 }) {
          const F0 = typeof fim === 'function' ? fim : curvaDe(fim), F = a => max(F0(a), lamina(a)), V = VAI[vai], pas = 3.2, H = (a, v) => { const e = alto(a, v) * k; return chapeu && v > .1 ? min(e, 1.05) : e; };
          for (let p = -88; p <= 90; p += pas) {
            const v = sin(p * rad), qu = v < 0 ? 2.05 : 2.35, w = (1 - abs(v) ** qu) ** (1 / qu) * (1 - .12 * max(0, -v)) || 0, passo = max(pas, pas / max(.12, w));
            for (let a = -180; a < 180; a += passo) {
              const sa = sin(a * rad), ca = cos(a * rad), n = V(sa * w, ca * w, v, a), fio = floor(n), fr = n - fio; if (v < F(a) + ruido(fio, 5) * dente) continue;
              const e = H(a, v) - (p > 74 ? .5 * k : 0), dA = (H(norm(a + 7), v) - H(norm(a - 7), v)) / (14 * rad * max(2, w * rx)), dV = (H(a, min(1, v + .1)) - H(a, max(-1, v - .1))) / (.2 * rz);
              let nl = sa * w - dA * ca, nf = ca * w + dA * sa, ny = v - dV; const nn = hypot(nl, nf, ny) || 1; nl /= nn; nf /= nn; ny /= nn; const [sx, sz] = mundo(nl, nf);
              const dt = (fr < .3 ? -sulco : 0) + ruido(fio, 3) * .16 + (abs(ny - .68 - ruido(fio, 7) * .1) < .09 ? .34 : 0) + t0, c = sx * LX + ny * LY + sz * LZ + dt, mm = m ? m(a, v, fio) : COMLUZ ? luzes(a, v, fio) : HR;
              for (let q = max(0, e - 2.4); ; q = min(e, q + .8)) { const pt = em(sa * w * (rx + q), ca * w * (ry + q), -v * (rz + q)); px(floor(pt[0]), floor(pt[1]), pt[2] + z, mm, q < e - .5 ? 2 : nivel(c), i); if (q >= e) break; }
            }
          }
        }
        // one lock: points [angle, latitude, distance from the head], thick to thin
        const onde = ([a, p, h]) => { const v = sin(p * rad), qu = v < 0 ? 2.05 : 2.35, w = Math.sign(cos(p * rad)) * ((1 - min(1, abs(v)) ** qu) ** (1 / qu) || 0); return [sin(a * rad) * w * (rx + h * k), cos(a * rad) * w * (ry + h * k), -v * (rz + h * k)]; };
        const mecha = (P, r0, r1, t = 0, m = HR, i = 14) => { if (P.some(([a, p]) => sin(p * rad) < lamina(norm(a)) - .1)) return; membro(P.map((p, n) => { const q = em(...onde(p), max(.55, (r0 + (r1 - r0) * n / (P.length - 1)) * k)); q[2] += 1; return q; }), () => [m, t], i); };
        const solto = (P, m = HR, t = 0, i = 15, z = 1.6) => membro(P.map(([l, f, y, r]) => { const q = em(l, f, y, r); q[2] += z; return q; }), typeof m === 'function' ? m : () => [m, t], i);
        // shaved sides: darker near the top, fading into the skin
        const maquina = (linha, forte = .86, fim = FIM.curto) => { const F = curvaDe(fim), G = typeof linha === 'function' ? linha : () => linha; cabeca(.4, 0, (a, v) => { if (v < F(a)) return null; const d = G(a) - v; return [rala(forte - (d < .14 ? 0 : d < .34 ? .22 : .44) - (v - F(a) < .1 ? .12 : 0)), 0]; }, 14, .5); };
        // long hair: falls behind the shoulders, with strands, a ragged end and, if onda, waves
        function queda(ate, { abre = 74, onda = 0, sino = .8, m, dente = 2.4, cheio = 0 } = {}) {
          fatias(hx, cz - .9 + nz, hy - rz * .15, hy + ate + dente, t => [rx + 1.2 + cheio + t * sino + onda * sin(t * 10), ry + 1 + cheio * .6 + t * .3 + onda * .5 * sin(t * 10), -.04 - t * .2], (a, t, y) => {
            const n = a / 13 + (onda ? sin(t * 10) * .5 : 0), fio = floor(n), fr = n - fio, fimY = 1 - (ruido(fio, 5) + .5) * dente / (ate + dente + rz * .15); if (abs(a) < abre - t * 8 || t > fimY || corta(a)) return null;
            return [m ? m(a, t, fio) : COMLUZ ? luzes(a, 0, fio, t) : HR, (fr < .26 ? -.28 : 0) + ruido(fio, 3) * .2 + (abs(t - .3 - ruido(fio, 7) * .2) < .07 ? .3 : 0) - (t > fimY - .1 ? .3 : 0)];
          }, 14, { z: 1.05 });
        }
        const lados = (fim, { r = 1.8, onda = 0, m = HR, ini = -.2, abre = .95 } = {}) => { if (frente && !o.lie) for (const s of RASPA ? [-1] : [1, -1]) solto([[s * rx * .9, ry * .34, rz * ini, 1.2 * k], [s * (rx * (abre + .08) + onda), ry * .34, rz * .45, r * k], [s * (rx * abre - onda * .4), ry * .36, (rz + fim) / 2, (r + .1) * k], [s * (rx * abre * .96 + onda), ry * .4, fim, .9 * k]], (t) => [typeof m === 'function' ? m(t) : m, 0]); };
        // curls: little balls of hair spread evenly; each has its own light and shade
        const bolinhas = (n, alto, r, corte, z = 0) => { for (let j = 0; j < n; j++) { const v = 1 - 1.9 * (j + .5) / n, a = norm(j * 137.5), w = sqrt(1 - v * v); if (v < max(corte(a), lamina(a)) || chapeu && v > .3) continue; const e = alto(a, v) * k, q = em(sin(a * rad) * w * (rx + e), cos(a * rad) * w * (ry + e), -v * (rz + e), r * k); q[2] += 1 + z; const [sx, sz] = mundo(sin(a * rad) * w, cos(a * rad) * w); bola(...q, COMLUZ && hash(j, 9) < .16 ? MEIO : HR, 14, { t: (sx * LX + v * LY + sz * LZ - .5) * .7 }); } };
        const TOPO = (lat, tras = lat - .06, testa = .58) => a => curva([[0, testa], [44, testa], [64, lat], [110, lat], [180, tras]], abs(a)), liso = c => () => c;
        // thickness that is born thin at the line where the top begins and grows from there: [front, middle, back]
        const cresce = (F, [f, c, t], base = .5) => (a, v) => { const q = max(0, min(1, (v - F(a)) / .3)), u = cos(a * rad) * sqrt(max(0, 1 - v * v)); return base + sqrt(q) * (u > 0 ? c + (f - c) * min(1, u * 1.6) : c + (t - c) * min(1, -u * 1.4)); };
        const topo = (F, h, vai, mais = {}) => { if (!RASPA) maquina(F, .86, mais.testa ? FIM.curto.map(([a, v]) => [a, abs(a) < 60 ? 9 : v]) : FIM.curto); massa({ alto: cresce(F, h), fim: F, vai, ...mais }); };

        const BORDA = {
          curto: [[-180, -.62], [-118, -.5], [-92, .02], [-66, .3], [-40, .4], [-14, .36], [6, .44], [40, .36], [66, .24], [92, .02], [118, -.5], [180, -.62]],
          franja: [[-180, -.62], [-114, -.45], [-92, .0], [-72, .1], [-52, .16], [-30, .3], [-8, .46], [14, .52], [40, .38], [64, .26], [90, .06], [112, -.4], [180, -.62]],
          delado: [[-180, -.62], [-116, -.5], [-92, 0], [-68, .22], [-46, .2], [-20, .3], [6, .42], [26, .56], [44, .5], [66, .28], [92, .02], [118, -.5], [180, -.62]],
          social: [[-180, -.6], [-134, -.46], [-116, -.04], [-96, .14], [-74, .24], [-54, .46], [-30, .6], [10, .68], [36, .7], [48, .56], [62, .36], [74, .24], [96, .14], [116, -.04], [134, -.46], [180, -.6]],
          alto: [[-180, -.62], [-124, -.4], [-104, .06], [-84, .14], [-66, .3], [-48, .5], [-14, .6], [14, .6], [48, .5], [66, .3], [84, .14], [104, .06], [124, -.4], [180, -.62]],
          rente: [[-180, -.6], [-136, -.5], [-118, -.1], [-98, .14], [-80, .16], [-66, .34], [-44, .52], [0, .6], [44, .52], [66, .34], [80, .16], [98, .14], [118, -.1], [136, -.5], [180, -.6]],
          topo: [[-180, -.62], [-110, -.4], [-90, -.06], [-70, .16], [-52, .42], [-14, .54], [14, .54], [52, .42], [70, .16], [90, -.06], [110, -.4], [180, -.62]],
          partido: [[-180, -1], [-100, -1], [-74, -.7], [-56, .05], [-30, .34], [-6, .6], [14, .5], [40, .28], [58, .02], [74, -.7], [100, -1], [180, -1]],
          fios: [[-180, -1], [-96, -1], [-76, -.5], [-64, .04], [-52, .24], [0, .32], [52, .24], [64, .04], [76, -.5], [96, -1], [180, -1]],
          reta: [[-180, -1], [-105, -1], [-76, -.1], [-66, .26], [0, .3], [66, .26], [76, -.1], [105, -1], [180, -1]]
        };
        // smooth cap and straight curtain of hair, thin at the sides
        const capa = (g, up, borda, z = 1) => cabeca(g, up, (a, v) => { const B = max(typeof borda === 'function' ? borda(a) : curva(borda, a), lamina(a)); return v > B ? [COMLUZ ? luzes(a, v) : HR, (hash(round((a + v * 14) / 7), 1) - .5) * .28 + (abs(v - .52 - .05 * sin(a * .1)) < .1 && hash(round(a / 7), 9) > .3 ? .34 : 0) - (v - B < .12 ? .3 : 0)] : null; }, 14, z);
        const pano = (ate, abre) => fatias(hx, cz - .8 + nz, hy - rz * .1, hy + ate, t => [rx + 1.45 + t * .9, ry + 1.05, -.05 - t * .2], (a, t) => abs(a) > abre - t * 8 && !corta(a) ? [COMLUZ ? luzes(a, 0, 0, t) : HR, (hash(round((a - t * 14) / 7), 1) - .5) * .28 - (t > .86 ? .25 : 0)] : null, 14, { z: 1.05 });
        // two locks framing the face, close to it
        const moldura = (fim, { r = 1.7, onda = 0, ini = -.15, m = HR } = {}) => { if (!frente || o.lie) return; const p = (l, f, y, q) => { const e = em(l, f, y, q * k); e[2] += 2.2; return e; }; for (const s of RASPA ? [-1] : [1, -1]) membro([p(s * rx * .93, ry * .3, rz * ini, 1.2), p(s * (rx * 1.02 + onda), ry * .3, rz * .45, r), p(s * (rx * .97 - onda * .6), ry * .35, (rz + fim) / 2, r + .1), p(s * (rx * .92 + onda), ry * .4, fim, 1)], t => [typeof m === 'function' ? m(t) : m, .05], 15); };

        const luzes = (a, v, f, t = v) => { const n = round(a / 9.5), q = hash(n, 11); return q < .24 && sin(t * 6 + n * 2.3) > -.6 ? MEIO : HR; };

        // how far down each length goes
        const OMBRO = rz + 1.4 * k, PEITO = rz + tronco * .5 - (chao ? 4 : 0);
        const reta = f => { massa({ alto: (a, v) => .9 + max(0, v) * .6, fim: BORDA.fios, vai: 'baixo', dente: .12 }); if (!chapeu) for (let a = -40; a <= 40; a += 13) mecha([[a * .7, 66, .6], [a, 40, 1], [a, 17 + (abs(a) > 30 ? -6 : 0), .5]], 1.1, .5, a % 26 ? .16 : -.14); if (o.lie) return queda(rz * .8); queda(f, { dente: 1 }); moldura(f - tronco * .1); };
        const cachosde = f => { massa({ alto: (a, v) => .9 + max(0, v) * .8, fim: BORDA.partido, vai: 'giro' }); if (o.lie) return queda(rz * .8, { onda: .5 }); fatias(hx, cz - .8 + nz, hy, hy + f - 2, () => [rx + .4, ry + .4, -.2], a => abs(a) > 78 && !corta(a) ? [HR, -.5] : null, 13, { z: .6 });
          // curls spread in a spiral, each with its own light: the grain runs in diagonals, with no rows
          bolinhas(84, (a, v) => 1.2 + max(0, v) * .3, 1.75, a => abs(a) < 66 ? .74 : corta(a) ? .5 : -1);
          const y0 = rz * -.1, n = round(72 * (f - y0) / (rz * 1.1 + tronco * .36)); for (let j = 0; j < n; j++) { const a = 76 + 208 * ((j * .618) % 1), y = y0 + (f - y0) * (j + .5) / n, u = cos(a * rad); if (corta(a) || !frente && u > .3) continue; const e = em(sin(a * rad) * (rx + 1 + (j % 3) * .4), u * (ry + 1 + (j % 3) * .3) + (u > .2 ? .4 : 0), y, 1.7 * k), [sx, sz] = mundo(sin(a * rad), u); bola(e[0], e[1], e[2] + 1.2, e[3], COMLUZ && hash(j, 9) < .16 ? MEIO : HR, 15, { t: (sx * LX + sz * LZ - .3) * .35 + [-.95, .05, .5][j * 2 % 3] }); } };
        const afro = (g, n) => { if (RASPA) { massa({ alto: (a, v) => g * .45 + max(0, v) * g, fim: TOPO(.3, .2), vai: 'giro', sulco: .1 }); if (!chapeu) bolinhas(round(n * .76), (a, v) => g * .45 + max(0, v) * g * 1.06, 1.6, TOPO(.34, .24)); return; } const c = a => abs(a) < 58 ? .5 : curva([[58, .3], [74, -.4], [180, -.62]], abs(a)); massa({ alto: (a, v) => g + max(0, v) * g * .24, fim: c, vai: 'giro', sulco: .1, dente: .1 }); bolinhas(n, (a, v) => g + .1 + max(0, v) * g * .26, 1.7, c); };
        // brushed up and back from the forehead
        const paraTras = (g, base) => { const alta = g < 1 ? 8 : 0; topo(a => curva([[0, g < 1 ? .88 : .74], [30, g < 1 ? .84 : .74], [46, g < 1 ? .68 : .74], [64, .46], [110, .46], [180, .16]], abs(a)), [4 * g, 2.5 * base, 1.1], 'tras', g < 1 ? { testa: 1 } : {}); if (chapeu) return; for (const [a, t] of [[-33, -.08], [-11, .3], [12, -.08], [34, .24]]) mecha([[a, 45 + alta + alta * .6, .3], [a * 1.05, 48 + alta * 1.6, 3.4 * g], [a, 58 + alta, 5.4 * g], [a * .9, 74, 4.8 * g], [a, 92, 2.6 * g]], 1.8, 1, t); };
        // spikes that point away from the head, apart from each other; "g" is how long they are
        const espetos = g => { topo(a => curva([[0, .8], [30, .76], [48, .62], [62, .4], [92, .3], [130, .06], [180, -.12]], abs(a)), [.5, .8, .6], 'baixo', { testa: 1 }); if (chapeu) return;
          for (const [p, L0] of [[88, [0]], [60, [0, 52, 104, 156, -156, -104, -52]], [33, [78, 118, 160, -160, -118, -78]]]) for (const a of L0) { const u = onde([a, p, .3]), q = p < 50 ? .72 : a && abs(a) < 60 ? .9 : 1, e = g * q, w = [sin(a * rad) * cos(p * rad), cos(a * rad) * cos(p * rad) * .8, -sin(p * rad) - .45], n = hypot(...w); solto([[...u, 2 * k], [u[0] + w[0] / n * e * .5 * k, u[1] + w[1] / n * e * .5 * k, u[2] + w[2] / n * e * .5 * k, 1.35 * k], [u[0] + w[0] / n * e * k, u[1] + w[1] / n * e * k, u[2] + w[2] / n * e * k, .5]], HR, hash(a, p) * .3 - .1, 14, .6); } };
        // the strip of the mohawk: from "ini" degrees behind (0 = crown, negative = nape) to the forehead, "g" times as high
        const crista = (ini, g) => { cabeca(.3, 0, (a, v) => v > curva(BORDA.curto, a) ? ramp(mix(L.skin, cor, .32), 1) : null, 14, .6); if (!chapeu) for (let a = ini; a <= 122; a += 8) { const u = a * rad, w = min(1, (a - ini + 10) / 40) * (a < 40 ? .45 + .55 * max(0, (a + 40) / 80) : 1), C = cos(u), Z = sin(u); tufo(0, -C * ry * .95, -Z * rz * 1.02 - .6 * max(0, Z), 1.2 + w * 1.3); if (a > ini + 16) for (let q = g; q > .2; q -= .7) tufo(0, -C * (ry + (g > 1 ? 1.5 * q * w : 0)), -Z * (rz * 1.02 + 2.6 * w * q), 1 + .6 * w, HR, 14, q % 2 ? .06 : .2); } };
        // messy and full on top with a choppy fringe, faded over the ear, and layers that hug the nape and flick out at the end
        const mulletde = (f, cachos) => { const curto = L.hair === 'mulletc', onda = curto && !RASPA;
          const F = a => abs(a) < 48 ? .74 : curva(RASPA ? [[48, .72], [60, .46], [106, .42], [120, .12], [132, -.4], [142, -.72], [180, -.78]] : [[48, .72], [60, cachos ? .66 : .58], [104, cachos ? .6 : .52], [118, .2], [128, -.35], [140, -.7], [180, -.78]], abs(a));
          if (!RASPA) { const PE = [[0, 9], [48, .72], [57, .5], [63, .14], [68, -.3], [79, -.26], [84, .2], [102, .16], [110, -.25], [124, -.5], [130, 9], [180, 9]]; cabeca(.45, 0, (a, v) => { const b = abs(a), B = curva(PE, b); return v < B || v > F(b) + .2 ? null : v < -.1 ? [rala(.66), 0] : v < .12 ? [rala(.84), -.2] : [HR, -.35]; }, 14, .6); }
          else maquina(.74, .84, [[-180, 9], [-68, 9], [-62, .3], [-50, .44], [-40, .7], [-36, 9], [36, 9], [40, .7], [50, .44], [62, .3], [68, 9], [180, 9]]);
          massa({ alto: (a, v) => abs(a) > 48 && abs(a) < 116 ? .3 + max(0, v - .4) * 1.2 : .6 + max(0, v + .3) * .7, fim: F, vai: 'giro', dente: .16, sulco: .3 });
          // fringe, crown and the layers of the back: [angle, latitude, distance from the head]
          if (cachos || onda) bolinhas(onda ? 60 : 76, (a, v) => .5 + max(0, v) * 1 + (v < .86 && hash(round(a), round(v * 40)) > .55 ? 1.2 : 0), 1.75, a => abs(a) < 48 ? .42 + .2 * hash(round(a / 9), 4) : F(a) + (onda && abs(a) > 110 ? 9 : .08));
          else if (!chapeu) {
            for (const [a, p, t] of [[-47, 34, .15], [-30, 24, -.3], [-12, 36, .3], [6, 26, -.1], [24, 37, .3], [38, 27, -.35]]) mecha([[a * .5 - 14, 74, 1], [a * .8 - 8, 56, 1.7], [a - 2, p + 9, 1.1], [a + 5, p, .5]], 1.15, .4, t);
            for (const [a, p, h, t] of [[-100, 62, 2.6, .35], [-60, 74, 2.9, -.3], [-10, 80, 3.2, .3], [50, 76, 2.7, -.35], [95, 63, 2.4, .1], [140, 70, 2.9, .35], [-150, 66, 2.8, -.3]]) mecha([[a - 26, p - 16, .6], [a - 10, p - 6, 1.6], [a + 4, p, h]], 1.3, .45, t);
          }
          if (!cachos) for (const [a, p, t] of [[128, 6, -.3], [146, -8, .3], [165, 4, -.35], [186, -8, .3], [206, 4, -.3], [222, -8, .3], [234, 6, -.1]]) mecha([[a, p + 44, .8], [a + 2, p + 22, 1.3], [a + 4, p + 6, 1.2], [a + 6, p - 8, abs(a - 181) > 40 ? .9 : 2.4]], 1.3, .4, t);
          // the ear shows whole, with the shaved side around it
          if (!o.lie) for (const s of [1, -1]) { const e = em(s * rx * 1.02, -.3, rz * .14, 1), q = e[2] - cz - nz; if (q > rx * .9) for (const [x, y, n] of [[0, -1, 2], [-1, -1, 2], [-1, 0, 1], [0, 0, 4], [1, 0, 3], [0, 1, 3], [-1, 1, 1], [0, 2, 2]]) px(floor(e[0]) + x * Math.sign(Sn || 1), floor(e[1]) + y, e[2] + 4.5, pele, n, 12); }
          if (o.lie) return;
          const w = RASPA ? .9 : 1, pe = abs(giro) < 60 ? -9 : abs(giro) < 100 ? -1 : 1.4, y0 = rz * .3, d = f - y0;
          // long: thin straight strands, sparse and frayed at the end, each one with its own length
          if (cachos) for (const [l, c, t] of [[-3.9, .62, -.2], [3.9, .66, .05], [-3, .86, .3], [3, .8, -.3], [-2, .74, -.15], [2.1, 1, .25], [-1.1, 1, .1], [1, .78, -.3], [0, .92, .3]]) { const x = l * w * k, b = y0 + d * c; solto([[x, -ry * .82, y0, 1.3 * k], [x * .92, -ry * .68, y0 + d * c * .4, 1.1 * k], [x * .96, -ry * .72, y0 + d * c * .7, .8 * k], [x * 1.02, -ry * .86, y0 + d * c * .88, .7], [x * 1.06, -ry * 1.04, b + .6 * k, .5]], HR, t, 15, pe); }
          // short and medium: the end turns out and, on the short one, up
          else for (const [l, c, t] of [[-3.7, .74, -.25], [3.7, .78, .1], [-2.5, .92, .3], [2.5, .88, -.3], [-1.2, 1, -.1], [1.3, .97, .3], [0, .84, -.3]]) { const x = l * w * k, b = y0 + d * (curto ? .8 + c * .2 : c); solto([[x, -ry * .8, y0, 1.4 * k], [x * .9, -ry * .66, y0 + d * c * .5, 1.35 * k], [x * .96, -ry * (curto ? .76 : .84), b - .8 * k, .95 * k], ...(curto ? [[x * 1.1, -ry * 1.12, b - .9 * k, .6 * k], [x * 1.16, -ry * 1.36, b - 1.8 * k, .5], [x * 1.2, -ry * 1.52, b - 2.9 * k, .4]] : [[x * 1.1, -ry * 1.04, b - .1 * k, .7 * k], [x * 1.2, -ry * 1.28, b - .1 * k, .45]])], HR, t, 14, pe); }
        };
        // ropes and braids start at the crown and run over the head, with dark hair underneath so that each one stands out
        const fundo = f => { cabeca(.3, .1, (a, v) => v > max(abs(a) < 62 ? curva(BORDA.topo, a) + .08 : max(-.8, 1.6 * k / rz - f / rz), lamina(a)) ? [HR, -1.5] : null, 13, .2); if (!o.lie && f > rz * .7) fatias(hx, cz - .8 + nz, hy, hy + f - 2.6 * k, () => [rx + .2, ry + .2, -.2], a => abs(a) > 76 && !corta(a) ? [HR, -1.5] : null, 13, { z: .3 }); };
        const fios = (g, passo, r, faz) => { const N = round(212 / passo), testa = [-56, -28, 0, 28, 56]; if (!chapeu) testa.forEach((a, n) => faz([onde([a * 1.5, 80, .5]), onde([a * 1.1, 62, 1]), onde([a, 42, .8])], n, 0)); else testa.length = 0;
          for (let i = 0; i <= N; i++) { const a = 74 + 212 * i / N; if (corta(norm(a))) continue; const s = sin(a * rad), c = cos(a * rad), f = o.lie ? rz * .8 : g + (hash(i, 2) - .5) * 4 * k, P = chapeu ? [] : [onde([a, 76, .4]), onde([a, 44, .9])]; if (!frente && c > .3) continue; P.push([s * (rx + .7), c * (ry + .5), -rz * .15], [s * (rx + 1.1), c * (ry + .8), min(rz * .55, f - 1)]); if (f > rz * .8) P.push([s * (rx + 1.1), c * (ry + .9) + (c > 0 ? .6 : 0), f]); faz(P, i + 5, 1); } };
        const andaPor = (P, passo, faz) => { let j = 0; for (let s = 0; s + 1 < P.length; s++) { const [p, q] = [P[s], P[s + 1]], d = hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), N = max(1, round(d / passo)); for (let i = 0; i < N; i++) { const t = i / N; faz([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], j++, s + 1 === P.length - 1 && i === N - 1); } } };
        // ropes: a lit edge, a dark edge and a knot here and there, so that each one is seen on any color
        const cordas = g => { fundo(g); fios(g, 38, 1.2, (P, n) => { let ant = null; const m = COMLUZ && n % 4 === 1 ? MEIO : HR, w = kid ? 2 : 3; andaPor(P, .4, (p, j, fim) => { const c = em(...p, 1.2 * k), y = round(c[1]), x = round(c[0] + sin(y * .22 + n * 2.1) * .55) - 1; if (y === ant && !fim) return; ant = y; const no = (y + n * 3) % 6 === 0; if (no) px(x - (n % 2 ? 1 : -w), y, c[2] + 2.4, m, n % 2 ? 3 : 1, 14); for (let i = 0; i < w; i++) px(x + i, y, c[2] + 2.8, m, i === 0 ? 4 : i === w - 1 ? 1 : no ? 2 : 3, 14); if (fim) px(x + 1, y + 1, c[2] + 2.8, m, 2, 14); }); }); };
        // a braid seen from afar: rows of a V, three by three, narrow where the strands cross; a ring at the tip
        const V4 = [[4, 2, 1, 3], [3, 4, 4, 2], [0, 3, 3, 0]];
        const trama = (P, r, anel, n = 0, z = 1.8) => { let ant = '', u = null, deita = false; andaPor(P, .4, p => { const c = em(...p, r * k), x = round(c[0]), y = round(c[1]), q0 = u && hypot(c[0] - u[0], c[1] - u[1]) > 1.6; if (q0) { deita = abs(c[0] - u[0]) > abs(c[1] - u[1]) * 1.4; u = c; } else if (!u) u = c; const q = deita ? 'x' + x : 'y' + y; if (q === ant) return; ant = q; const j = 60 + n + (deita ? x : y), l = V4[j % 3], a = kid ? 1 : 2; for (let i = 0; i < 4; i++) { if (!l[i] || kid && i === 3) continue; const m = COMLUZ && j % 7 === 2 ? MEIO : HR; deita ? px(x, y + i - a, c[2] + z + 1, m, l[i], 14) : px(x + i - a, y, c[2] + z + 1, m, l[i], 14); } }); if (anel) { const c = em(...P[P.length - 1], r * k); for (let i = -1; i < (kid ? 1 : 1); i++) for (const b of [0, 1]) px(round(c[0]) + i, round(c[1]) + b, c[2] + z + 2, LIGA, b ? 2 : 4, 16); } };
        const caixa = f => { fundo(f); massa({ alto: (a, v) => .6 + max(0, v) * .5, fim: a => abs(a) < 62 ? .56 : .36, vai: 'baixo', sulco: .7 }); fios(f, 36, 1.5, (P, n, solta) => { if (solta) trama(P.slice(chapeu ? 0 : 1), 1.4, true, n); }); };
        // two thick braids stuck to the head from the forehead to the nape, then loose
        const boxe = f => { massa({ alto: (a, v) => .3 + max(0, v) * .3, fim: FIM.preso, vai: 'tras', sulco: .4 }); if (!chapeu) for (let p = 48; p < 134; p += 5) { const q = em(...onde(p <= 90 ? [0, p, .7] : [180, 180 - p, .7])); px(floor(q[0]), floor(q[1]), q[2] + 1.4, rala(.4), 2, 14); }
          for (const s of [1, -1]) { const P = [[22, 40], [40, 50], [74, 56], [112, 52], [140, 36], [155, 10], [158, -14]].map(([a, p]) => onde([s * a, p, 1])); if (chapeu) P.splice(0, 5); if (!o.lie) P.push([s * 2.6 * k, -ry * .9, rz * .95], [s * 3 * k, -ry - .6 * k, f]); trama(P, 1.55, !o.lie, s > 0 ? 1 : 0); } };
        const rabode = f => { massa({ alto: (a, v) => .9 + max(0, v) * .4, fim: FIM.preso, vai: 'tras' }); if (o.lie) return; for (const [l, y, t] of [[-1.2, .4, -.12], [1.4, 0, .1], [.2, -.8, .2]]) solto([[l * .5 * k, -ry - 1.2, -rz * .42, 1.7 * k], [(l + 1.4) * k, -ry - 3.4 + y, -rz * .1, 2.1 * k], [(l * 1.3 + 2) * k, -ry - 3 + y, max(rz * .2, f - rz * .55), 2 * k], [(l * 1.4 + 2.2) * k, -ry - 2.2 + y, f + l, .7]], HR, t); if (abs(giro) > 60) { const q = em(0, -ry - 1.2, -rz * .4, 1.7 * k); bola(q[0], q[1], q[2] + 3, q[3], LIGA, 16); } fiapos(); };
        const delado = f => { massa({ alto: (a, v) => 1.1 + max(0, v) * .6, fim: a => abs(a) < 64 ? curva([[-64, .1], [-30, .34], [22, .62], [64, .2]], a) : curva([[64, .06], [90, .02], [120, -.5], [180, -.7]], abs(a)), vai: 'lado' }); if (!chapeu) for (const [p, t] of [[62, .12], [50, -.06]]) mecha([[26, p + 6, 1], [-6, p + 2, 2.2], [-40, p - 18, 1.8], [-66, p - 40, .8]], 1.5, .8, t); if (o.lie) return; const P = [[-rx * .7, -ry * .5, rz * .6], [-rx * 1.05, ry * .2, rz * .95]]; if (f > rz * 1.4) P.push([-rx * .95, ry * .55, (rz * .95 + f) / 2]); P.push([-rx * .92, ry * .7, f]); tranca(P, 1.8, true, 2.4); };
        const maria = f => { massa({ alto: (a, v) => 1.2 + max(0, v) * .5, fim: a => abs(a) < 60 ? .32 + (abs(a) > 40 ? -.1 : 0) : curva([[60, .08], [96, .1], [122, -.4], [180, -.64]], abs(a)), vai: 'baixo', dente: .1 }); if (!chapeu) for (let a = -40; a <= 40; a += 16) mecha([[a * .6, 74, 1.2], [a, 46, 1.9], [a, 25, .8]], 1.4, .7, a % 32 ? .1 : -.08); if (o.lie) return; for (const s of [1, -1]) { for (const [d, t] of [[-.9, -.12], [.9, .14]]) solto([[s * (rx + 1.2), -1 + d, -rz * .2, 1.4 * k], [s * (rx + 3.2), -1 + d, min(rz * .3, f * .4), 2 * k], [s * (rx + 3), -1 + d, f - rz * .5, 1.8 * k], [s * (rx + 1.8), -1 + d, f, .7]], HR, t); const q = em(s * (rx + 1.2), -1, -rz * .24, 1.5 * k); bola(q[0], q[1], q[2] + 3, q[3], LIGA, 16); } };

        const E = {
          /* ----- short ----- */
          raspado() { const F = curvaDe(FIM.curto); cabeca(.45, 0, (a, v) => v > F(a) ? [rala(v - F(a) < .14 ? .5 : .74), hash(round(a / 8), round(v * 7)) > .7 ? .2 : 0] : null, 14, .6); },
          curto() { topo(TOPO(.3, -.2, .62), [1.1, 1.2, .8], 'frente', { dente: .08, alto: (a, v) => cresce(TOPO(.3, -.2, .62), [1.1, 1.2, .8], .5)(a, v) * (abs(a) > 60 && abs(a) < 120 ? .72 : 1) }); if (!chapeu) for (const [a, t] of [[-36, .24], [-12, -.16], [12, .24], [36, -.1]]) mecha([[a * .6, 78, 1.2], [a * .85, 58, 1.4], [a, 43, .6]], 1.4, .7, t); },
          textura() { topo(TOPO(.42, .1, .6), [1.3, 1.4, 1], 'giro', { dente: .06 }); if (chapeu) return; for (const [a, p, g, t] of [[-40, 54, 14, .24], [-12, 52, 16, -.18], [16, 54, 14, .3], [42, 52, 10, -.1], [-60, 68, 30, -.16], [-10, 74, 40, .28], [50, 68, 30, .12], [120, 60, 26, -.12], [180, 56, 26, .24], [-120, 58, 26, 0], [90, 84, 60, .2]]) mecha([[a - g, p + 6, 1.2], [a, p, 2.6], [a + g, p - 9, 2.2]], 1.6, .5, t); },
          espetadoc() { espetos(2.6); },
          espetado() { espetos(4.4); },
          espetadol() { espetos(6.4); },
          // short quiff: shaved sides and nape, short hair over the whole top, lifted at the forehead
          topete() { const F = curvaDe(FIM.curto); cabeca(.45, 0, (a, v) => v > F(a) ? [rala(v - F(a) < .14 ? .5 : .78), 0] : null, 14, .6); topo(a => curva([[0, .86], [30, .82], [46, .7], [64, .56], [110, .52], [180, .34]], abs(a)), [1.5, 1.3, .8], 'tras', { testa: 1 }); if (chapeu) return; for (const [a, t] of [[-32, -.08], [-11, .26], [12, -.08], [33, .2]]) mecha([[a, 56, .3], [a * 1.02, 62, 1.7], [a, 70, 2.6], [a * .9, 84, 1.6]], 1.6, .9, t); },
          delado() { const F = a => a > -50 && a < 50 ? curva([[-50, .42], [-20, .54], [20, .7], [50, .62]], a) : a > 0 ? TOPO(.36, -.1)(a) : TOPO(.28, -.1)(a); topo(F, [1.2, 1.4, .9], 'lado', { dente: .05 }); if (chapeu) return; for (const [p, t] of [[70, .26], [58, -.12], [48, .22]]) mecha([[36, p + 2, .7], [8, p + 3, 2.2], [-24, p - 3, 2.2], [-54, p - 14, .8]], 1.5, .6, t); },
          // long fringe swept to one side, over textured layers
          franja() { const F = a => abs(a) < 60 ? curva([[-60, .1], [-40, .2], [-14, .5], [8, .76], [30, .72], [60, .46]], a) : TOPO(.4, -.14)(a); topo(F, [1, .7, .7], 'lado', { dente: .06 }); if (chapeu) return; for (const [p, t] of [[72, .3], [60, -.2], [50, .26]]) mecha([[24, p + 3, .6], [4, p + 3, 1.6], [-18, p - 9, 1.9], [-40, p - 27, 1.5], [-54, p - 40, .4]], 1.4, .45, t); mecha([[28, 66, .6], [46, 50, 1.4], [58, 32, .4]], 1.2, .45, .1); },



          social() { massa({ alto: (a, v) => .35 + max(0, v) * .55 + (a > -70 && a < 34 ? max(0, v - .5) * 1.4 : 0), fim: BORDA.social, vai: 'lado', sulco: .16 }); if (chapeu) return; for (let p = 40; p < 80; p += 4) { const q = em(...onde([42 + max(0, p - 56) * 1.2, p, 1])); px(floor(q[0]), floor(q[1]), q[2] + 3, HR, 1, 14); } },
          topetem() { paraTras(.55, .8); },
          pompadour() { paraTras(1, 1); },
          moicano() { crista(24, 1); },
          moicanom() { crista(4, 1.25); },
          moicanol() { crista(-38, 2.4); },
          pixie() { const F = a => abs(a) < 64 ? curva([[-64, .02], [-36, .3], [8, .62], [40, .54], [64, .16]], a) : curva([[64, .06], [82, .16], [100, .1], [122, -.36], [180, -.6]], abs(a)); topo(F, [1.5, 1.5, 1.1], 'lado', { dente: .08 }); if (chapeu) return; for (const [p, t] of [[70, .14], [57, -.08], [47, .14]]) mecha([[34, p + 4, .8], [6, p + 3, 2.4], [-24, p - 9, 2.3], [-52, p - 30, .7]], 1.6, .5, t); for (const s of [1, -1]) mecha([[s * 64, 24, .8], [s * 68, 4, 1.1], [s * 60, -16, .4]], 1.2, .5, .04); },
          /* ----- medium ----- */
          cortina() { const F = a => curva([[0, .74], [20, .56], [44, .24], [68, .02], [84, .12], [102, .06], [120, -.34], [180, -.62]], abs(a)); topo(F, [1.4, 1.5, 1.2], 'lado', { dente: .06 }); if (chapeu) return; for (const s of [1, -1]) for (const [d, t] of [[0, .16], [13, -.08]]) mecha([[s * 4, 76 + d * .3, .9], [s * (20 + d), 60 + d * .4, 2.5], [s * (42 + d), 32 + d * .5, 2.6], [s * (56 + d * .8), 6 + d * .4, .7]], 1.6, .55, t); },
          mulletc() { mulletde(rz * 1.06); },
          mullet() { mulletde(OMBRO + 1 * k); },
          mulletl() { mulletde(OMBRO + 5 * k, true); },
          chanel() { massa({ alto: (a, v) => .8 + max(0, v) * .7, fim: BORDA.partido, vai: 'baixo', sulco: COMLUZ ? .14 : .22 }); if (o.lie) return COMLUZ ? queda(rz * .8) : pano(rz * .8, 72); if (COMLUZ) queda(rz * .9, { abre: 74, sino: 1, dente: .8 }); else pano(rz * .95, 74); moldura(rz * .86, { r: 1.8 }); if (COMLUZ && !chapeu) mecha([[14, 70, .5], [-14, 54, 1], [-42, 24, 1], [-62, -8, .5]], .6, .5, 0, MEIO); },

          chanelfranja() { massa({ alto: (a, v) => .8 + max(0, v) * .7, fim: BORDA.fios, vai: 'baixo', dente: .1 }); if (o.lie) return pano(rz * .8, 72); pano(rz * .95, 74); moldura(rz * .86, { r: 1.7 }); },

          /* ----- long ----- */
          longo() { massa({ alto: (a, v) => .9 + max(0, v) * .6, fim: BORDA.partido, vai: 'baixo' }); if (o.lie) return queda(rz * .8); queda(rz + tronco * .56 - (chao ? 4 : 0), { dente: 3.6 }); moldura(rz + tronco * .5); },
          franjam() { reta(OMBRO + 1 * k); },
          franjareta() { reta(rz + tronco * .62 - (chao ? 4 : 0)); },
          ondulado() { massa({ alto: (a, v) => .9 + max(0, v) * .7, fim: BORDA.partido, vai: 'baixo' }); if (o.lie) return queda(rz * .8, { onda: .3 }); queda(rz + tronco * .46 - (chao ? 4 : 0), { onda: .8, sino: 1, dente: 3 }); moldura(rz + tronco * .4, { r: 1.8, onda: .8 }); },
// blond to the shoulder, in waves, with natural strands in between
          ondam() { massa({ alto: (a, v) => .8 + max(0, v) * .6 + (a > -80 && a < 10 ? max(0, v) * .5 : 0), fim: [[-180, -1], [-100, -1], [-76, -.8], [-60, -.1], [-40, .14], [-14, .42], [14, .66], [30, .78], [42, .6], [56, .3], [70, -.1], [84, -.7], [100, -1], [180, -1]], vai: 'baixo', sulco: COMLUZ ? .14 : .22 }); const f = o.lie ? rz * .8 : rz + 1.4 * k; queda(f, { onda: 1, sino: .4, dente: 3 });
            if (frente && !o.lie) for (const [s, y1, r] of [[-1, f + 2.4 * k, 2], [1, f - 1.5 * k, 1.3]]) { const p = (l, u, y, q) => { const e = em(s * l, u, y, q * k); e[2] += 2.2; return e; }; membro([p(rx * .9, ry * .34, -rz * .2, 1.2), p(rx * 1.02 + .9, ry * .34, rz * .35, r), p(rx * .92 - .5, ry * .4, rz * .8, r), p(rx * .96 + .8, ry * .42, rz * 1.12, r * .9), p(rx * .84, ry * .46, y1, .8)], t => [abs(t - .5) < .12 && s < 0 && COMLUZ ? MEIO : HR, sin(t * 11) * .22], 15); }
            if (!chapeu) for (const [q, t, m] of [[0, .16, HR], [10, -.08, HR], [17, COMLUZ ? 0 : -.2, COMLUZ ? MEIO : HR]]) mecha([[32, 72 - q * .5, .5], [6, 66 - q, 1.3], [-24, 48 - q, 1.5], [-48, 24 - q, 1.3], [-64, -2 - q, .7]], m === MEIO ? .6 : 1.3, .6, t, m); },
          cachem() { cachosde(OMBRO); },
          cacheado() { cachosde(rz + tronco * .36 - (chao ? 4 : 0) + tronco * .14); },
          /* ----- afro ----- */
          cachos() { capa(1, .45, a => abs(a) < 70 ? curva(BORDA.topo, a) + .04 : -.5); for (let j = 0; j < 54; j++) { const v = -.72 + 1.66 * (j + .5) / 54, a = norm(j * 137.5), q = sqrt(max(0, 1 - v * v)); if (abs(a) < 70 && v < .55 || chapeu && v > .35 || v < lamina(a)) continue; tufo(sin(a * rad) * rx * 1.08 * q, cos(a * rad) * ry * 1.08 * q, -v * rz * 1.08 - .6, 2 * k, HR, 14, ruido(j, 4) * .5); }
            if (!chapeu) for (const [a, p, r, t] of [[-50, 34, 1.5, .1], [-30, 42, 1.7, -.16], [-10, 40, 1.5, .24], [10, 45, 1.7, -.08], [30, 39, 1.5, .2], [50, 34, 1.5, -.1]]) mecha([[a, p + 5, .7], [a + 4, p, .9]], r, r * .8, t); },
          blackc() { afro(1.6, 96); },
          black() { afro(3.4, 110); },
          blackg() { afro(5.2, 150); },

          nago() { const F = curvaDe(FIM.preso); cabeca(.8, 0, (a, v) => { if (v < F(a)) return null; const w = sqrt(1 - v * v), u = Math.atan2(sin(a * rad) * w, max(v, -.1)) / rad / 19, fr = u - floor(u); return fr < .3 ? rala(.5) : [HR, fr < .55 ? .2 : fr > .85 ? -.3 : hash(round(cos(a * rad) * w * 7), floor(u)) > .5 ? .3 : -.2]; }, 14, .8); if (!o.lie) for (const l of [-3.6, -1.2, 1.2, 3.6]) tranca([[l * k, -ry * .9, rz * .45], [l * 1.15 * k, -ry - 1, rz * 1.05], [l * 1.2 * k, -ry - 1.2, rz + tronco * .3]], 1.15, false, 1.6, l > 0 === abs(l) > 2 ? 1 : 0); },
          boxeadora() { boxe(OMBRO + 2 * k); },
          trancasm() { caixa(OMBRO + 1 * k); },
          trancas() { caixa(rz + tronco * .52 - (chao ? 4 : 0)); },
          dreadsc() { cordas(rz * .6); },
          dreads() { cordas(rz * 1.05 + tronco * .16); },
          dreadsl() { cordas(rz + tronco * .5 - (chao ? 4 : 0)); },
          /* ----- tied ----- */
          coque() { massa({ alto: (a, v) => .35 + max(0, v) * .4, fim: BORDA.alto, vai: 'baixo' }); if (o.lie || chapeu) return; coque([0, -ry * .3, -rz - 2.4 * k], 3 * k); fiapos(); },
          preso() { massa({ alto: (a, v) => .35 + max(0, v) * .4, fim: BORDA.alto, vai: 'tras' }); if (o.lie) return; const q = em(0, -ry - .8 * k, 0, 3.5 * k); if (abs(giro) > 40) bola(q[0], q[1], q[2] - .6, q[3], HR, 14, { t: -.9 }); coque([0, -ry - 2.2 * k, 0], 2.9 * k); if (abs(giro) > 60) for (let i = -2; i <= 2; i++) { const c = em(i * .8 * k, -ry - 1.6 * k, -2.7 * k); px(floor(c[0]), floor(c[1]), c[2] + 5, LIGA, i < 0 ? 4 : 3, 16); } fiapos(); },
          samurai() { topo(TOPO(.56, .4, .72), [.7, .7, .7], 'tras'); if (o.lie || chapeu) return; coque([0, -ry * .62, -rz * .98 - 1.2 * k], 2.3 * k); },
          raboc() { rabode(rz * .7); },
          rabo() { rabode(rz + tronco * .3); },
          rabol() { rabode(rz + tronco * .85); },
          trancac() { delado(rz * 1.3); },
          tranca() { delado(rz + tronco * .5); },
          trancal() { delado(rz + tronco * .9); },
          chiquinhasc() { maria(rz * .8); },
          chiquinhas() { maria(rz * 1.45); },
          chiquinhasl() { maria(rz + tronco * .8); },
        };
        // a bun: a ball of hair wound around itself
        function coque(p, r) { const [x, y, z] = em(...p, r); for (let j = floor(y - r); j <= y + r; j++) for (let i = floor(x - r); i <= x + r; i++) { const u = (i + .5 - x) / r, v = (j + .5 - y) / r, q = u * u + v * v; if (q > 1) continue; const w = sqrt(1 - q), n = (Math.atan2(v, u) / PI + sqrt(q) * 1.3) * 2.2; px(i, j, z + w * r + 1, HR, nivel(u * LX - v * LY + w * LZ + (n - floor(n) < .3 ? -.4 : .08)), 15); } const q = em(p[0] * .7, p[1] * .84, p[2] + (p[2] < -rz ? r * .9 : 0), r * .62); if (p[2] < -rz) for (let i = -r * .6; i <= r * .6; i++) px(floor(q[0] + i), floor(q[1]), q[2] + r * .7, LIGA, i < 0 ? 4 : 2, 16); }
        // loose strands in front of the ears, for whoever ties the hair
        function fiapos() { if (L.genero === 'ele' || !frente) return; for (const s of [1, -1]) mecha([[s * 58, 30, .8], [s * 66, 6, 1.4], [s * 58, -22, .8]], 1, .5, .05); }
        // a braid: beads of alternating light along the line; the thick one shows the V of the weave
        function tranca(P, r, liga = false, z = 1.6, n = 0) {
           for (let s = 0; s + 1 < P.length; s++) { const [p, q] = [P[s], P[s + 1]], passos = max(1, round(hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / (r * 1.05 * k))); for (let j = 0; j < passos; j++, n++) { const t = j / passos, c = em(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, max(.75, r * k * (s + t > P.length - 1.6 ? .82 : 1))); c[2] += z; if (r > 1.6) { bola(c[0] - r * .3 * k, c[1], c[2], c[3] * .82, HR, 15, { t: n % 2 ? .3 : -.2 }); bola(c[0] + r * .4 * k, c[1] + r * .4, c[2] + (n % 2 ? .3 : -.3), c[3] * .8, HR, 15, { t: n % 2 ? -.35 : .1 }); } else bola(...c, HR, 15, { t: n % 2 ? .34 : -.36 }); } }
          const e = P[P.length - 1]; solto([[e[0], e[1], e[2], r * .7 * k], [e[0], e[1], e[2] + 2 * k, .6]], HR, -.1, 15, z); if (liga) { const q = em(...e, r * .75 * k); bola(q[0], q[1], q[2] + z + 1, q[3], LIGA, 16); }
        }
        // shaved is not bald: short hair everywhere the machine passed, down to the hairline, around the ear and with a sideburn
        if (RASPA && h === 'mullet') cabeca(.45, 0, (a, v) => { const b = abs(a), T = lamina(a), d = hypot((b - 92) / 62, v + .1); if (b < 40 || T < -1 || v > T + .25 || d < .2 || b < 88 && v < curva([[40, .5], [54, .34], [64, .1], [88, .02]], b)) return null; return [rala(d < .34 ? .34 : d < .46 ? .52 : d < .58 ? .68 : .84), 0]; }, 14, .6);
        else if (RASPA) { const PELO = [[0, 9], [52, .5], [60, .12], [67, -.16], [77, -.12], [84, .16], [98, .14], [108, -.3], [122, -.5], [180, -.6]]; cabeca(.45, 0, (a, v) => { const b = abs(a), B = curva(PELO, b), T = lamina(a); if (v < B || T < -1 || v > T + .25) return null; return [rala(v - B < .1 ? .5 : T - v < .16 ? .84 : .7), 0]; }, 14, .6); }
        (E[L.hair] || E.curto)();
      }
      function chapeu() {
        const k = hat, m = ramp(L.headColor), orelha = mix(L.headColor, '#ffb3c4', .75), casco = (g, up, corte, fm, i = 17) => cabeca(g, up, (a, v) => v > corte ? fm(a, v) : null, i, 2);
        const aba = (R, y0, mm, achata = .36, i = 18) => { const y = hy + y0; for (let j = -5; j <= 5; j++) for (let x = floor(-R); x < R; x++) { const e = ((x + .5) / R) ** 2 + (j / (R * achata)) ** 2; if (e < 1) px(round(hx) + x, round(y + j), j < 0 ? cz - 1 : cz + 16, mm, j > R * achata * .45 ? 2 : x < -R * .2 ? 4 : 3, i); } };
        if (k === 'bone') { casco(1.3, 1.3, .3, a => [m, abs(a) < 4 ? -.3 : 0]); if (mundo(0, ry + 2)[1] > -4) for (let l = -4; l <= 4; l++) { const p = em(l * rx / 5.4, ry * .6, -rz * .42, .7), q = em(l * rx / 5.4, ry + 2.6 - l * l * .1, -rz * .3, .75); p[2] = cz + 5; q[2] += 5; membro([p, q], () => m, 18, { t: -.3 }); } }
        if (k === 'gorro' || k === 'natal') { const c = k === 'natal' ? VM : m; casco(1.9, 1, .16, (a, v) => v < .42 ? [k === 'natal' ? CR : m, .2] : [c, k === 'gorro' && round(a / 12) % 2 ? -.2 : 0]); if (k === 'natal') { membro([em(0, 0, -rz - 1.6, 2.6), em(-lado * 4.4, -1, -rz - .6, 1.8), em(-lado * 7.4, -1, -rz * .4, 1.2)].map(p => [p[0], p[1], cz + 8, p[3]]), () => VM, 17); bola(em(-lado * 7.6, -1, 0)[0], hy - rz * .2, cz + 10, 2, CR, 18); } else bola(hx, hy - rz - 3, cz, 2, m, 18, { t: .2 }); }
        if (k === 'palha') { const c = ramp('#dfb765'); casco(1.6, 1.4, .1, (a, v) => v < .5 ? m : c); aba(rx * 1.75, -rz * .34, c); }
        if (k === 'cartola') { casco(1, 1, .3, () => m); const y1 = hy - rz * .3, h = 10; fatias(hx, cz, y1 - h, y1, () => [rx * .92, ry * .92, 0], (a, t) => t > .74 ? L.headColor === '#cf4632' ? CR : VM : m, 17, { z: 4 }); aba(rx * 1.42, -rz * .3, m, .3); }
        if (k === 'chef') { casco(1, .8, .24, () => CR); fatias(hx, cz, hy - rz - 2.4, hy - rz * .3, () => [rx * .98, ry * .98, 0], (a, t) => t > .82 ? m : ramp('#fbfcff'), 17, { z: 3 }); for (const [l, f, r] of [[-.62, 0, .52], [.62, 0, .52], [0, .5, .56], [0, -.5, .56], [0, 0, .62]]) tufo(l * rx, f * ry, -rz - 4.2, r * rx, ramp('#fbfcff'), 17); }
        if (k === 'marinheiro') { const q = ramp('#2f3448'); casco(1.2, 1, .26, () => q); fatias(hx, cz, hy - rz - 2.6, hy - rz * .55, t => [rx * (1.34 - .2 * t), ry * (1.34 - .2 * t), t < .3 ? .5 : -.1], (a, t) => abs(a) < 15 && t > .4 ? ramp('#f2cf56') : q, 17, { z: 3 }); fatias(hx, cz, hy - rz * .55, hy - rz * .24, () => [rx * 1.12, ry * 1.12, 0], () => m, 17, { z: 3 }); if (mundo(0, 1)[1] > -.4) for (let l = -4; l <= 4; l++) { const p = em(l * rx / 5, ry + 1.6 - l * l * .1, -rz * .2, .9); p[2] += 5; bola(...p, q, 18, { t: -.4 }); } }
        if (k === 'coroa') { fatias(hx, cz, hy - rz - 1.4, hy - rz * .62, () => [rx * .86, ry * .86, .1], a => abs(norm(a)) % 60 < 9 ? VM : m, 17, { z: 3 }); for (let a = 0; a < 360; a += 60) { const p = em(sin(a * rad) * rx * .84, cos(a * rad) * ry * .84, -rz - 1.4, 1.1); membro([p, [p[0], p[1] - 2, p[2], 1]].map(q => [q[0], q[1], q[2] + 3, q[3]]), () => m, 17, { t: .1 }); } }
        if (k === 'gato') for (const s of [1, -1]) { const p = em(s * rx * .66, 0, -rz * .62), X = p[0] + s * C * .4, z = p[2] + 4, fre = abs(giro) < 100; for (let j = 0; j < 6; j++) { const w = [6, 5, 4, 3, 2, 1][j] * (abs(C) < .1 ? .8 : 1), x0 = round(X - w / 2 + s * C * j * .35); for (let x = 0; x < round(w); x++) px(x0 + x, round(p[1]) - j, z, fre && j < 4 && x > 0 && x < round(w) - 1 ? ramp(orelha) : m, x === 0 ? 4 : x === round(w) - 1 ? 2 : 3, 17); } }
        if (k === 'coelho') for (const s of [1, -1]) { const alt = k === 'gato' ? 4.4 : 9.5, p = em(s * rx * (k === 'gato' ? .66 : .42), 0, -rz * .8, k === 'gato' ? 2.6 : 1.9), q = em(s * rx * (k === 'gato' ? .86 : .56), 0, -rz * .8 - alt, k === 'gato' ? .7 : 1.4); p[2] += 3; q[2] += 3; membro([p, q], () => m, 17); if (abs(giro) < 100) for (let j = 1; j < alt - (k === 'gato' ? 1 : 0); j++) { const t = j / alt, x = floor(p[0] + (q[0] - p[0]) * t); px(x, round(p[1] - j), 30, ramp(orelha), 3, 19); if (k === 'gato' && j < 3) px(x + 1, round(p[1] - j), 30, ramp(orelha), 2, 19); } }
        if (tapa) {
          const c = k === 'sapo' ? m : ramp('#a5703f'), esc = ramp('#7f522c'), d = k === 'sapo' ? m : ramp('#c08a54'); cabeca(1.9, .5, (a, v) => { const f = abs(a); return f < curva([[-1, 58], [-.6, 54], [.1, 56], [.36, 40], [.46, 0], [1, 0]], v) && v < .46 ? null : [c, f < 66 && v < .5 ? -.35 : 0]; }, 17, 1.4);
          if (!chao) fatias(hx, cz - 3, hy + rz * .5, hy + rz + 2.4, () => [rx + 1.2, ry + .8, -.1], a => abs(a) > 44 ? c : null, 17, { z: 1 });
          for (const s of [1, -1]) if (k === 'sapo') { const p = em(s * rx * .6, ry * .34, -rz - 1, 2.7); p[2] += 3; bola(...p, m, 17); if (abs(giro) < 100) { const X = floor(p[0]), Y = round(p[1]) - 1; for (const [a, b] of [[-1, 0], [0, 0], [-1, 1], [0, 1]]) { px(X + a, Y + b, 31, CR, 3, 19); } fixo(X + (giro < 0 ? -1 : 0), Y, TINTA); fixo(X + (giro < 0 ? -1 : 0), Y + 1, TINTA); } } else { const p = em(s * rx * .74, 0, -rz - .8, 1.8); p[2] += 2; bola(...p, esc, 17); }
          if (k === 'capivara') { if (abs(giro) < 100) { for (let f = 0; f < 3; f++) { const p = em(0, ry * .9 + f, -rz * .66, 2.5 - f * .2); p[2] += 2; bola(...p, d, 18); } const p = em(0, ry + 3, -rz * .8), X = floor(p[0]); for (const s of [-1, 1]) fixo(X + s, round(p[1]), TINTA); for (const s of [1, -1]) { const e = em(s * rx * .52, ry * .8, -rz * .98); if (cos(s * 34 * rad + th) > .1) fixo(floor(e[0]), round(e[1]), TINTA); } } const l = em(0, 0, -rz - 3.4, 2); l[2] += 2; bola(...l, ramp('#f28c28'), 18); px(floor(l[0]), round(l[1]) - 3, 30, ramp('#4f9e5e'), 3, 19); px(floor(l[0]) + 1, round(l[1]) - 3, 30, ramp('#4f9e5e'), 2, 19); }
        }
        if (k === 'fones') { const R = rx + 1.9; for (let a = -88; a <= 88; a += 4) { const p = em(sin(a * rad) * R, 0, -cos(a * rad) * (rz + 1.9), .95); p[2] += 2.5; bola(...p, m, 17); } for (const s of [1, -1]) { const p = em(s * (rx + 1.2), 0, 1, 2.5); if (p[2] > cz - rx * .9) { p[2] += 2; bola(...p, m, 18, { t: -.1 }); } } }
        if (k === 'oculos') { const c = L.glassesColor; if (abs(giro) < 100) for (const s of [1, -1]) { const p = em(s * rx * .46, ry * .84, -rz * .74), X = floor(p[0]), Y = round(p[1]); if (cos(s * 30 * rad + th) < .1) continue; for (let y = -1; y < 2; y++) for (let x = -2; x < 2; x++) { if (abs(y) === 1 || x === -2 || x === 1) px(X + x, Y + y, 31, ramp(c), 3, 19); else { px(X + x, Y + y, 31, ramp('#8fb4cf'), x < 0 ? 5 : 3, 19); } } } for (const s of [1, -1]) for (let f = -2; f < ry * .7; f += .5) { const p = em(s * (rx + 1.2) * .98, f, -rz * .5); if (p[2] > cz + 1) px(floor(p[0]), round(p[1]), 30, ramp(c), 3, 19); } }
        if (k === 'flor') { const p = em(rx * .62, ry * .7, -rz * .7); if (p[2] > cz - 2) for (const [i, j] of [[0, -1.5], [1.5, 0], [0, 1.5], [-1.5, 0], [0, 0]]) bola(p[0] + i, p[1] + j, 24, i || j ? 1.15 : .8, i || j ? m : CR, i || j ? 18 : 19); }
        if (k === 'laco') { const p = em(rx * .4, 0, -rz - .6); for (const i of [-2.4, 2.4]) bola(p[0] + i, p[1], 24, 1.9, m, 18); bola(p[0], p[1], 25, 1, m, 19, { t: -.6 }); }
      }
      // The face: every feature has an angle on the head and lands on a whole pixel
      function rosto() {
        const onde = a => { const t = a * rad; return [hx + rx * sin(t) * C + ry * cos(t) * Sn, cos(t + th)]; }, reto = giro === 0, perfil = abs(giro) > 70, s0 = Math.sign(giro) || 1, iris = L.eyeColor, claro = '#fffaf2', asi = L.eyes === 'asiatico', corS = L.browColor === 'igual' ? nua ? '#b9bcc9' : cor : L.browColor, sob = mix(corS, L.skin, luz(corS) > .5 ? .1 : .18), boca = fem ? mix(L.skin, '#b0283f', .68) : mix(L.skin, '#8a2437', .58), somb = pele[2], pend = S === 'baixo' || S === 'cel' || S === 'cel2' ? 1 : S === 'vira' ? -1 : 0;
        const set = (x, y, c) => { x += round(entorta(y)); const q = y * W + x; if (x >= 0 && y >= 0 && x < W && y < H && mat[q] && zb[q] < 28) fixa[q] = c; };
        const ye = round(hy - .1) + (kid ? 1 : 0) + pend, yb = round(hy + rz * .6) + pend, yn = round(hy + rz * .28) + pend, olhos = [-1, 1].map(s => { const [x, c] = onde(s * (reto || perfil ? 25 : 22)); return { s, x, c }; }).filter(e => e.c > .12);
        const pel = (x, y) => mat[y * W + x + round(entorta(y))] === pele && id[y * W + x + round(entorta(y))] === 11;
        for (const [c, l, n] of L.pintas) { const u = max(-1, min(1, (c + .5) / 6.4)), t = Math.asin(u), z = cos(t + th); if (z < .15) continue; const x = floor(hx + rx * u * C + ry * cos(t) * Sn), y = round(hy + l * rz / 6.6) + pend, tom = mix(L.skin, '#3a1f1a', n === 2 ? .86 : .5); if (!pel(x, y)) continue; set(x, y, tom); if (n === 2 && z > .5) { const x2 = x + (c < 0 ? 1 : -1); if (pel(x2, y)) set(x2, y, mix(L.skin, '#3a1f1a', .32)); } }
        for (const e of olhos) {
          const fora = perfil ? -s0 : e.s, w = e.c < .72 && !perfil ? 1 : 2, x = perfil ? floor(e.x - (s0 > 0 ? 1.6 : -.6)) : floor(e.x);
          if (fechado) { const c = mix(TINTA, L.skin, .15); set(x, ye + 1, c); if (w > 1) set(x + fora, ye + 1, c); if ((ela || kid) && w > 1) set(x + fora, ye + 2, mix(TINTA, L.skin, .45)); }
          // almond shape: a level lid over the whole eye, longer on the outer side, and the white only under it. Nothing slants
          else if (asi) {
            const y = kid ? ye - 1 : ye, palp = mix(TINTA, L.skin, .12), i1 = iris === A.INK ? TINTA : mix(iris, TINTA, .25);
            set(x, y, palp); if (w > 1) { set(x + fora, y, palp); if (ela && !perfil) set(x + fora * 2, y, mix(TINTA, L.skin, .4)); } if (kid) { set(x, ye, i1); if (w > 1) set(x + fora, ye, mix(claro, L.skin, .15)); }
            set(x, ye + 1, i1); if (w > 1) set(x + fora, ye + 1, kid ? mix(claro, L.skin, .55) : mix(claro, L.skin, .15));
          }
          else {
            set(x, ye, TINTA); set(x, ye + 1, iris === A.INK ? TINTA : mix(iris, TINTA, .25)); if (w > 1) set(x + fora, ye, claro);
            if (kid && w > 1) set(x + fora, ye + 1, claro); if (kid) set(x + fora, ye - 1, mix(TINTA, L.skin, .25)); else if (ela && w > 1 && !perfil && pel(x + fora * 3, ye)) set(x + fora * 2, ye, mix(TINTA, L.skin, .6)); // lashes
          }
          // eyebrow: columns count from the pupil outwards, rows up from the eye. Over hair only the plain row shows
          const forte = mix(sob, TINTA, .3), fina = mix(sob, L.skin, .28); // beside the hair it moves one pixel in, so the two do not read as one slanted line
          const formato = BROW[L.brow] || BROW.natural, dentro = !perfil && w > 1 && formato.length && formato.length < 6 && !pel(x + fora * (max(...formato.map(f => f[0])) + 1), ye - 2) ? 1 : 0;
          for (const [i0, j, k] of formato) { const i = i0 - dentro; if (i > (w > 1 ? 2 : 0) || perfil && (i < 0 || i > 1)) continue; const X = x + fora * i, Y = ye - 2 - j; if (L.brow !== 'natural' && id[Y * W + X + round(entorta(Y))] !== 11) continue; set(X, Y, k === 'f' ? forte : k === 'l' ? fina : sob); }
        }
        const [mx] = onde(0), m = perfil ? floor(mx - (s0 > 0 ? 2 : -1)) : floor(mx - (reto ? 0 : .5)), larga = reto ? [-1, 0] : perfil ? [0, s0] : [0, 1];
        if (perfil) { let b = floor(hx); while (mat[yn * W + b + s0] && id[yn * W + b + s0] === 11) b += s0; const at = yn * W + b + s0; if (!mat[at]) { mat[at] = pele; fixa[at] = pele[3]; id[at] = 11; zb[at] = cz; } } else set(m + (reto ? 0 : s0 > 0 ? 1 : 0), yn, somb);
        if (S === 'dorme' && (bebe || L.age === 'pequena')) gota = yb * W + m + (lado > 0 ? min(...larga) : max(...larga));
        else if (bebe) { const c = ['#8fd0ea', '#d9f3ff']; if (L.age === 'bebe') { for (const i of reto ? [-1, 0] : perfil ? [s0, 0] : [0, 1]) { set(m + i, yb, c[0]); set(m + i, yb + 1, c[0]); } set(m, yb, c[1]); } }
        else if (S === 'dorme' || S === 'canta') { for (const i of larga) { set(m + i, yb, '#5a1f2b'); } if (S === 'canta') for (const i of larga) set(m + i, yb + 1, '#5a1f2b'); if (S === 'dorme') gota = yb * W + m + (lado > 0 ? min(...larga) : max(...larga)) - (['bigodebarbicha', 'barbicha', 'cavanhaque'].includes(barba) ? lado : 0); /* beside the beard, so both show */ }
        else for (const i of larga) set(m + i, yb, boca);
        if (velho) for (const e of olhos) if (e.c > .5) set(floor(e.x) + e.s, ye + 2, somb);
        if (/^timido/.test(S) || S === 'beijo') for (const s of [-1, 1]) { const [x, c] = onde(s * 44); if (c > .3) { set(floor(x), ye + 3, mix(L.skin, '#ee5b5b', .5)); if (reto) set(floor(x) + s, ye + 3, mix(L.skin, '#ee5b5b', .5)); } }
        const C1 = BR[3], C2 = BR[2];
        if (['bigode', 'bigodebarbicha', 'cavanhaque', 'barba', 'longa'].includes(barba)) { const r = reto ? [-2, -1, 0, 1] : perfil ? [-s0, 0, s0] : [-1, 0, 1, 2]; for (const i of r) set(m + i, yb - 1, i === r[r.length - 1] ? C2 : C1); }
        if (['bigodebarbicha', 'barbicha', 'cavanhaque'].includes(barba)) { const g = reto ? [-1, 0] : perfil ? [0, s0] : [0, 1], fundo = round(hy + rz); for (let y = yb + 2; y < fundo; y++) for (const i of g) set(m + i, y, y === fundo - 1 ? C2 : C1); if (!reto) { for (const j of [1, 2]) { const y = yb + j; if (perfil) { let x = floor(hx); while (id[y * W + x + s0] === 11 && mat[y * W + x + s0]) x += s0; if (id[y * W + x] === 11) for (const i of [0, 1]) set(x - s0 * i, y, j > 1 ? C2 : C1); } else for (const i of j < 2 && barba === 'cavanhaque' ? [-1, 0, 1, 2] : g) if (id[y * W + m + i] === 11) set(m + i, y, j > 1 ? C2 : C1); } } /* turned, the chin has fewer rows: the beard starts right under the lip */ if (reto) { set(m - 2, fundo - 2, C1); set(m + 1, fundo - 2, C2); } if (barba === 'cavanhaque') for (const i of reto ? [-2, 1] : [-1, 2]) { set(m + i, yb, C1); set(m + i, yb + 1, C1); } }
        if (L.face === 'nada' || o.lie || S === 'cobre') return;
        // Glasses: clear lenses, with the same eyes underneath
        const cai = S === 'dorme' && !bebe; if (cai) solta = []; const c = L.glassesColor, esc = L.face === 'escuros', cora = L.face === 'coracao', gat = L.face === 'gatinho', y0 = ye - 1, vidro = esc ? '#262a3c' : cora ? mix(c, '#ffffff', .3) : null, suave = mix(c, L.skin, .5), aro = (x, y, k) => { if (cai) return void solta[solta.length - 1].p.push([x, y, k]); if (!vidro && k !== c && [TINTA, claro].includes(fixa[y * W + x + round(entorta(y))])) return; set(x, y, k); };
        const lentes = olhos.map(e => { const w = perfil || e.c < .6 ? 1 : 1.5, cx = perfil ? e.x - s0 * .8 : e.x + e.s * .35; return [round(cx - w - .5), round(cx + w - .5), e]; });
        for (const [a, b, e] of lentes) { if (cai) solta.push({ e: (y0 + 1) * W + round((a + b) / 2), p: [], c }); for (let x = a; x <= b; x++) for (let y = y0; y < y0 + 4; y++) { const bor = x === a || x === b || y === y0 || y === y0 + 3, canto = (x === a || x === b) && (y === y0 || y === y0 + 3); if (canto && (L.face === 'redondos' || cora && y > y0)) continue; if (bor) aro(x, y, y === y0 || cora || gat ? c : suave); else if (vidro) (cai ? aro : set)(x, y, esc && x === a + 1 && y === y0 + 1 ? '#7d8fb0' : vidro); }
          if (gat) aro(perfil ? a - (s0 > 0 ? 1 : -b + a - 1) : e.s > 0 ? b + 1 : a - 1, y0 - 1, c); if (cora) set(round((a + b) / 2), y0, vidro); }
        if (cai) return; if (lentes.length === 2) { const [p, q] = lentes[0][0] < lentes[1][0] ? lentes : [lentes[1], lentes[0]]; for (let x = p[1] + 1; x < q[0]; x++) set(x, y0 + 1, c); }
        for (const [a, b, e] of lentes) { const f = perfil ? -s0 : e.s, n = perfil ? round(rx * .75) : e.c > .5 ? reto ? 1 : round(rx * .5) : 0; for (let i = 1; i <= n; i++) { const x = f > 0 ? b + i : a - i; if (id[(y0 + 1) * W + x] === 11) set(x, y0 + 1, mix(c, L.skin, .1)); } }
      }
      function oculosAtras() { }
    }

    /* ---------- a baby in the arms ---------- */
    function colo() {
      const K = o.colo, costas = dir[0] === 'n', k = ramp(K.skin, 1), t = ramp(K.topColor), hc = ['nada', 'fones', 'oculos', 'flor'].includes(K.head) ? K.hair === 'careca' ? k : ramp(K.hairColor) : ramp(K.headColor), P = (l, y, f, r) => { const q = pt(l, y, f, r); q[2] += 14; return q; };
      const cab = costas ? P(sig * (omb - 1.5), yo - 2.6, 2, 4.2) : P(-sig * 3, yo + 2.6, prof + 3.4, 4.3), fim = costas ? P(sig * (omb - 1.5), yo + 6, 4, 2.6) : P(sig * 4.6, yo + 6.4, prof + 3.4, 2.4); if (costas) { cab[2] = 20; fim[2] = 6; }
      membro([[cab[0], cab[1] + 2, cab[2] - 2, 2.6], fim], () => t, 22); if (!costas) bola(fim[0] + (fim[0] - cab[0]) * .22, fim[1] - .6, fim[2] + 1, 1.7, ramp(K.shoes), 22);
      const [x, y, z, r] = cab; for (let j = floor(y - r); j <= y + r; j++) for (let i = floor(x - r); i <= x + r; i++) { const u = (i + .5 - x) / r, v = (j + .5 - y) / r, q = u * u + v * v; if (q > 1) continue; const cabelo = v < -.3 || (costas ? 0 : u * (fim[0] - x) < -r * .5 * abs(fim[0] - x) / 1 * .9 && v < .2); px(i, j, z + 3, cabelo ? hc : k, nivel(u * LX - v * LY + sqrt(1 - q) * LZ), 21); }
      const X = floor(x), Y = round(y); fixo(X - 2, Y, TINTA); fixo(X - 2, Y + 1, TINTA); fixo(X + 1, Y, TINTA); fixo(X + 1, Y + 1, TINTA); fixo(X - 1, Y + 2, '#8fd0ea'); fixo(X, Y + 2, '#8fd0ea');
    }

    /* ---------- the wheelchair ---------- */
    function cadeira() {
      const m = ramp(L.cadeiraColor), cz = ramp('#8b95a8'), pr = ramp('#2f3546'), motor = roda === 'motorizada', esp = roda === 'esportiva', R = motor ? 4.6 : RODA(kid), w = quad + 1.4, enc = motor ? yo + 1 : esp ? yq - 7 : yq - 11 * (kid ? .7 : 1), fr0 = -prof - 1.2;
      caixa([-w + .6, w - .6], [yq + 1.5, yq + 3.6], [fr0, 7], m, 20, .3); caixa([-w + .8, w - .8], [enc, yq + 2], [fr0 - 1, fr0], m, 20, .3);
      if (motor) { caixa([-w + 1.6, w - 1.6], [enc - 6, enc - 1], [fr0 - 1, fr0], ramp(mix(L.cadeiraColor, '#262050', .3)), 20, .3); caixa([-w + 1, w - 1], [yq + 3.6, CY - 3], [fr0 + 1, 7], ramp(mix(L.cadeiraColor, '#262050', .4)), 20, .3); for (const s of [1, -1]) caixa(s > 0 ? [w - .4, w + .6] : [-w - .6, -w + .4], [yq - 3, yq - 1.6], [-1, 7], pr, 20, .3); const j = pt(sig * w, yq - 5.4, 6.4, 0, .3); px(round(j[0]), round(j[1]), j[2] + 4, pr, 3, 20); px(round(j[0]), round(j[1]) - 1, j[2] + 4, VM, 4, 20); }
      else if (!esp) for (const s of [1, -1]) membro([pt(s * (w - 1), enc, fr0 - .5, .7, .3), pt(s * (w - 1), enc - 1, fr0 - 3.6, .8, .3)], () => cz, 20);
      caixa([-quad * .8, quad * .8], [CY - 2.2, CY - 1.2], [9.5, 13.5], cz, 20, .3); for (const s of [1, -1]) membro([pt(s * quad * .7, yq + 3, 7, .6, .3), pt(s * quad * .7, CY - 2, 10.5, .6, .3)], () => cz, 20);
      const volta = anda ? (o.dash ? ph * 2 : ph) * PI * 1.5 : .4, aro = ramp(L.cadeiraColor), raio = ramp('#dfe5ee'), fundo = ramp('#98a2b5');
      for (const s of [1, -1]) {
        const li = s * (w + .4), roda1 = (r, fc, l, simples) => { for (const e of [0, .9]) for (let q = 0; q <= r; q += .35) for (let a = 0, n = max(8, ceil(q * 11)); a < n; a++) { const g = a / n * 2 * PI, L1 = l + s * e, inc = esp ? (cos(g) * q) * -.16 * s : 0, [x, z] = mundo(L1 + inc, fc + sin(g) * q), y = CY - r - cos(g) * q + z * .3, borda = q > r - 1.5, k = borda ? pr : q > r - 2.6 && !simples ? aro : q < 1.3 ? m : abs(sin((g - volta) * 2)) * q < .95 ? raio : fundo; px(floor(CX + x), floor(y), z + s * 0 + e * .2, k, borda ? (cos(g) > .5 ? 4 : 2) : k === fundo ? 2 : 3, 20 + (s > 0 ? 4 : 5)); } };
        roda1(R, motor ? -4 : -.5, li, motor); roda1(motor ? 3 : 2.2, 9, s * (w - 2), true);
      }
    }

    /* ---------- finishing ---------- */
    // clean pixels: no lonely bumps on the edge, no pinholes, no single specks of another tone
    function limpa() {
      const V = [1, -1, W, -W];
      for (let k = 0; k < 2; k++) {
        const tira = [], poe = []; for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const q = y * W + x; let n = 0; for (const d of V) if (mat[q + d]) n++; if (mat[q]) { if (n < 2 && !fixa[q] && id[q] < 16) tira.push(q); } else if (n > 3) poe.push(q); }
        for (const q of tira) { mat[q] = null; id[q] = 0; } for (const q of poe) { const r = q - 1; mat[q] = mat[r]; tom[q] = tom[r]; id[q] = id[r]; zb[q] = zb[r]; }
      }
      for (let k = 0; k < 2; k++) { const t0 = tom.slice(); for (let q = W; q < N - W; q++) if (mat[q] && !fixa[q] && id[q] !== 14 && id[q] < 20) { const v = V.filter(d => mat[q + d] === mat[q] && id[q + d] === id[q]); if (v.length < 2 || v.some(d => round(t0[q + d]) === round(t0[q]))) continue; tom[q] = t0[q + v[0]]; } }
      for (let q = W; q < N - W; q++) if (id[q] === 14 && id[q - 1] === 11 && id[q + 1] === 11) { id[q] = 11; mat[q] = pele; tom[q] = 2; } // no lonely dots of hair on the neck
    }
    // from tones to colors. No contour: only a soft shade where one part passes in front of another
    function colore() {
      const out = new Array(N).fill(null);
      for (let q = W; q < N; q++) if (mat[q]) { if (fixa[q]) { out[q] = fixa[q]; continue; } let t = tom[q]; for (const d of [-1, 1, -W]) { const r = q + d; if (mat[r] && id[r] !== id[q] && zb[r] - zb[q] > .8 && !(id[r] === 11 && id[q] === 12)) { t = min(t, (id[r] === 7 || id[r] === 8) && id[q] === 1 ? 1 : 2); break; } } out[q] = mat[q][max(0, round(t))]; }
      return out;
    }
  }

  /* ---------- drawings kept in memory, cut to their size ---------- */
  const cache = new Map(), keep = (k, c) => { if (cache.size > 2600) for (const q of cache.keys()) { cache.delete(q); if (cache.size < 2000) break; } cache.set(k, c); return c; };
  // Soft contour (never black): one pixel around the figure, in the dark tone of the color it touches
  const SOMBRA = '#2a1f3c', escuros = new Map(), escuro = c => { let e = escuros.get(c); if (!e) escuros.set(c, e = mix(c, SOMBRA, .6)); return e; };
  function contorno(cor, w, h, ate = 0, de = 0) {
    // the gap between the arm and the waist stays open: no contour in there
    const perto = (x, q, d) => { for (let i = 1; i < 4; i++) if (x + d * i >= 0 && x + d * i < w && cor[q + d * i]) return true; return false; }, coberto = q => { for (let i = 1; i < 14; i++) if (cor[q - w * i]) return true; return false; }, vao = (x, q) => perto(x, q, 1) && perto(x, q, -1) && coberto(q);
    const out = cor.slice(); for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q++) if (!cor[q]) { if (y > de && y < ate && vao(x, q)) continue; const v = y && cor[q - w] || x < w - 1 && cor[q + 1] || x && cor[q - 1] || y < h - 1 && cor[q + w]; if (v) out[q] = escuro(v); }
    for (let q = w; q < cor.length - w; q++) if (!out[q] && (q / w | 0) <= de && out[q - 1] && out[q + 1] && out[q - w] && out[q + w]) out[q] = out[q - 1]; // no pinholes beside the neck
    return out;
  }
  function imagem(cor, w, h, ate, de, pronto) {
    if (!pronto) cor = contorno(cor, w, h, ate, de);
    let x0 = w, y0 = h, x1 = 0, y1 = 0; cor.forEach((v, q) => { if (v) { const x = q % w, y = floor(q / w); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }); if (x1 < x0) { x0 = y0 = x1 = y1 = 0; }
    const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; const g = c.getContext('2d'), im = g.createImageData(c.width, c.height); cor.forEach((v, q) => { if (v) { const n = parseInt(v.slice(1), 16), e = ((floor(q / w) - y0) * c.width + q % w - x0) * 4; im.data[e] = n >> 16; im.data[e + 1] = n >> 8 & 255; im.data[e + 2] = n & 255; im.data[e + 3] = 255; } }); g.putImageData(im, 0, 0); return { c, x: x0, y: y0 };
  }
  const nomes = new WeakMap(), chave = L => { let k = nomes.get(L); if (!k) { k = JSON.stringify({ ...L, name: '' }); nomes.set(L, k); } return k; }, limpos = new Map();
  // the same look comes every frame, so the clean copy is kept
  const puro = look => { const k = JSON.stringify(look); let L = limpos.get(k); if (!L) { L = A.clean(look); L.name = ''; if (limpos.size > 400) limpos.clear(); limpos.set(k, L); } return L; };
  // from the names used outside to what pinta understands
  function pedido(L, dir, pose = 'stand', carry, gesto, breath) {
    dir = DIRS.includes(dir) ? dir : 'se'; if (A.GESTURES.includes(pose)) { gesto = pose; pose = 'stand'; } if (!A.GESTURES.includes(gesto) && !['beijo', 'abraco', 'segura', 'coracao'].includes(gesto) || L.age === 'bebe' && !['dorme', 'bebe'].includes(gesto) || DANCA[gesto] && (!['s', 'n'].includes(dir) || pose === 'sit')) gesto = '';
    pose = { walk1: 'w0', walk2: 'w4' }[pose] || pose; let ph = -1, dash = false; const [, t, n] = /^([wpd])([\d.]+)$/.exec(pose) || [];
    if (t) { dash = t === 'd'; ph = t === 'p' ? n / FR % 1 : t === 'w' ? n / 8 : n / 4; if (L.age === 'bebe') { ph = floor(ph * 8) / 8; dash = false; } if (L.cadeira !== 'nada') ph = floor(ph * 24) / 24; }
    const chao = pose === 'chao' && L.age !== 'bebe' && L.cadeira === 'nada', sit = pose === 'sit' || chao; if ((sit && L.age !== 'bebe' || gesto === 'dorme' && L.age === 'bebe' && dir !== 's') && DIAG[dir]) dir = DIAG[dir]; const colo = carry && A.canCarry(L) ? puro(carry) : null; return [dir, { ph, dash, sit, chao, gesto, breath: ph >= 0 ? 0 : breath === 1 || breath === 2 ? breath : 0, colo: colo && colo.age === 'bebe' ? colo : null }];
  }
  function figura(look, dir, pose, carry, gesto, breath) {
    const L = puro(look), [d, o] = pedido(L, dir, pose, carry, gesto, breath), k = chave(L) + d + o.ph.toFixed(4) + (o.dash ? 'd' : '') + (o.chao ? 'c' : o.sit ? 's' : '') + o.gesto + o.breath + (o.colo ? chave(o.colo) : ''); return cache.get(k) || (p => keep(k, Object.assign(imagem(p.cor, W, H, p.yq + 2, p.yo + 4), { mao: p.mao })))(pinta(L, d, o));
  }
  const poe = (g, f, x, y, ax, ay, s) => { g.imageSmoothingEnabled = false; g.drawImage(f.c, round(x - (ax - f.x) * s), round(y - (ay - f.y) * s), f.c.width * s, f.c.height * s); };
  // The whole canvas, for who needs to look at the pixels
  function sprite(look, dir, pose, carry, gesto, breath, cover) {
    const lie = pose === 'lie', f = lie ? deitado(look, breath, cover) : figura(look, dir, pose, carry, gesto, breath), c = document.createElement('canvas'); if (f.cheia) return f.cheia; c.width = lie ? LIE.W : W; c.height = lie ? LIE.H : H; c.getContext('2d').drawImage(f.c, f.x, f.y); return f.cheia = c;
  }

  /* ---------- lying on a bed: pillow up and to the right on the screen ----------
     The body is the front view with its depth, laid down for real: each pixel goes to a point along the bed, across it and above the mattress.
     The head is the usual one, resting on the pillow. With a quilt, the body is a soft hill in the fabric. */
  const LIE = { W: 88, H: 72, AX: 68, AY: 20 };
  function deitado(look, breath, cover) {
    cover = /^#[0-9a-f]{6}$/i.test(cover) ? cover : ''; breath = breath ? 1 : 0; const L = puro(look), k = chave(L) + 'lie' + breath + cover; if (cache.has(k)) return cache.get(k);
    const M = medidas(L), n = LIE.W * LIE.H, cor = new Array(n).fill(null), pano = new Uint8Array(n), zb = new Float32Array(n).fill(-1e9), pos = { ph: -1, sit: false, gesto: '', breath: 0, lie: true };
    // a: from the neck to the feet, b: across, c: height
    const X0 = LIE.AX - M.cab[2] * .75, Y0 = LIE.AY + M.cab[2] * .62, poe = (a, b, c, v, p, dz = 0) => { const x = floor(X0 - a * .88 + b * .8), y = floor(Y0 + a * .44 + b * .4 - c * .8), z = (a + b) * .5 + c * .6 + dz, q = y * LIE.W + x; if (x < 0 || y < 0 || x >= LIE.W || y >= LIE.H || z < zb[q]) return; zb[q] = z; cor[q] = v; pano[q] = p; };
    const p = pinta(L, 's', { ...pos, parte: 'corpo' }), fim = M.perna + M.tronco, de = 4, sobe = (a, b) => breath && a > 1 && a < M.tronco && abs(b) < M.cint ? .9 : 0;
    for (let j = 0; j < H * 2; j++) for (let i = 0; i < W * 2; i++) {
      const q = (j >> 1) * W + (i >> 1), m = p.mat[q]; if (!m) continue; const a = j / 2 - p.yo, b = i / 2 - CX + .25; if (cover && a > de + 2) continue;
      const alto = max(1.5, min(p.zb[q], M.prof + (M.bebe ? .5 : 3)) + M.prof * .7) + sobe(a, b), v = p.fixa[q] || m[max(0, round(p.tom[q]))], w = m[max(0, round(p.tom[q]) - 1)]; for (let c = alto; c >= 0; c -= .5) poe(a, b, c, c > alto - 1.2 ? v : w, 0);
    }
    if (cover) {
      const r = ramp(cover), dobra = mix(cover, '#fffaf0', .72), sombra = mix(dobra, r[2], .3), topo = mix(cover, '#ffffff', .2), lado = mix(cover, r[2], .25), pe0 = mix(cover, r[2], .8), ate = fim + 3, larg = M.omb + 3.5, pe = max(M.prof, 3.6);
      const alt = (a, b) => { if (a > ate || a < de) return 0; const w = a < M.tronco ? larg : larg - 1.6 * min(1, (a - M.tronco) / 8), u = abs(b) / w; if (u >= 1) return 0; const ponta = min(1, (ate - a) / 3.5), pes = 1 + .35 * max(0, 1 - ((a - fim + 1) / 4) ** 2), entre = a > M.tronco + 3 ? .22 * max(0, 1 - abs(b) / 1.6) : 0; return (pe * 1.45 * pes * cos(u * PI / 2) ** .8 * (1 - entre) + sobe(a, b)) * sqrt(max(0, ponta)); };
      for (let a = de; a <= ate; a += .4) for (let b = -larg; b <= larg; b += .4) {
        const c = alt(a, b); if (c <= .15) continue; const da = (alt(min(ate - 4, a + 1.5), b) - alt(max(de, a - 1.5), b)) / 2, db = (alt(a, b + 1.5) - alt(a, b - 1.5)) / 2, l = db * .32 - da * .12, d = a < de + 7; // as on the furniture: the top is light, the side to the lower right is dark
        for (let h = c; h >= 0; h -= .5) poe(a, b, h, d ? l < -.3 || a > de + 6.2 ? sombra : dobra : c < 1.2 && (b > 0 || a > ate - 3) ? pe0 : l < -.3 ? lado : topo, 1, .4);
      }
    }
    const h = pinta(L, 'sw', { ...pos, parte: 'cabeca', gira: DEITA }), hy = h.yo - M.pesc - M.cab[2] + .8, cx = LIE.AX - CX, cy = LIE.AY - round(hy + M.cab[2] - 1) + round(M.cab[2] * .6);
    for (let q = 0; q < W * H; q++) if (h.cor[q]) { const x = q % W + cx - round(M.cab[2] * .5), y = floor(q / W) + cy, e = y * LIE.W + x; if (x >= 0 && y >= 0 && x < LIE.W && y < LIE.H && !(pano[e])) { cor[e] = h.cor[q]; pano[e] = 0; } }
    const borda = contorno(cor, LIE.W, LIE.H); // the quilt melts into the bed: no line around it
    for (let q = LIE.W; q < n - LIE.W; q++) if (!cor[q] && borda[q] && [1, -1, LIE.W, -LIE.W].every(d => !cor[q + d] || pano[q + d])) borda[q] = null;
    return keep(k, imagem(borda, LIE.W, LIE.H, 0, 0, true));
  }

  /* ---------- two or three people together ---------- */
  const GR = { W: 116, H: 104, AX: 58, AY: 90 }, adulto = l => l.age === 'adulto' || l.age === 'velho';
  function grupo(kind, looks, breath) {
    const L = looks.map(puro).filter(l => l.age !== 'bebe').slice(0, 3); if (L.length < 2) return null; const beijo = kind === 'beijo' && L.length === 2 && L.every(adulto), out = new Array(GR.W * GR.H).fill(null);
    const faz = (l, dir, gesto) => ({ l, ...pinta(l, dir, { ph: -1, gesto, breath }), M: medidas(l) }), carimba = (p, x, dy, so) => { for (let q = 0; q < W * H; q++) if (p.cor[q] && (!so || so(p.id[q]))) { const X = q % W - CX + GR.AX + x, Y = floor(q / W) + dy; if (X >= 0 && X < GR.W && Y >= 0 && Y < GR.H) out[Y * GR.W + X] = p.cor[q]; } };
    if (L.length === 3) { const alt = L.map(l => altura(l)), i = alt.indexOf(min(...alt)), c = L.splice(i, 1)[0], a = faz(L[0], 'se', 'abraco'), b = faz(L[1], 'sw', 'abraco'), k = faz(c, 's', 'abraco'); carimba(a, -11, 0); carimba(b, 11, 0); carimba(k, 0, 3); carimba(a, -11, 0, i => i === 8); carimba(b, 11, 0, i => i === 7); return out; }
    const a = faz(L[0], 'e', beijo ? 'beijo' : 'abraco'), b = faz(L[1], 'w', beijo ? 'beijo' : 'abraco'), ca = a.yo - b.yo, d = (beijo ? 15 : 12) + (L.some(l => l.cadeira !== 'nada') ? 9 : 0), xa = -round(d / 2), xb = xa + round(d), [ma, mb] = abs(ca) < 8 && abs(ca) > 0 ? ca > 0 ? [-min(2, ca), 0] : [0, -min(2, -ca)] : [0, 0]; // tiptoes
    carimba(ca > 6 ? b : a, ca > 6 ? xb : xa, ca > 6 ? mb : ma); carimba(ca > 6 ? a : b, ca > 6 ? xa : xb, ca > 6 ? ma : mb); if (abs(ca) <= 6 && !beijo) carimba(a, xa, ma, i => i > 10 && i < 20 || i === 8); else carimba(a, xa, ma, i => i === 8); carimba(b, xb, mb, i => i === 7); return out;
  }
  const CORA = ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  function together(ctx, kind, looks, o) {
    const s = o.scale || 1, br = o.breath ? 1 : 0, k = kind + br + looks.map(l => chave(puro(l))).join(); let f = cache.get(k); if (!f) { const g = grupo(kind, looks, br); if (!g) return false; f = keep(k, imagem(g, GR.W, GR.H)); } poe(ctx, f, o.x, o.y, GR.AX, GR.AY, s);
    if (kind === 'beijo' && looks.length === 2 && o.t !== undefined && looks.every(l => adulto(puro(l)))) for (const [i, off] of [0, .5].entries()) { const p = o.t / 1600 - off; if (p < 0) continue; const q = p % 1, x = round(o.x + ((i ? 5 : -5) + round(sin(q * 6)) - 3) * s), y = round(o.y - (72 + round(q * 12)) * s); ctx.globalAlpha = q > .8 ? .5 : 1; CORA.forEach((r, j) => [...r].forEach((v, h) => { if (v !== '.') { ctx.fillStyle = v === 'W' ? '#ffd9d9' : j > 3 ? '#b52c3c' : '#e2475a'; ctx.fillRect(x + h * s, y + j * s, s, s); } })); ctx.globalAlpha = 1; }
    return true;
  }

  /* ---------- the chair alone, and its rockets ---------- */
  function vazia(ctx, look, o) { const L = puro(look), dir = DIRS.includes(o.dir) ? o.dir : 'se'; if (L.cadeira === 'nada') return false; const k = chave(L) + 'vazia' + dir, f = cache.get(k) || keep(k, imagem(pinta(L, dir, { ph: -1, breath: 0, vazia: true }).cor, W, H)); poe(ctx, f, o.x, o.y, CX, CY, o.scale || 1); return true; }
  const ATRAS = { e: [-11, 0, -1, 0], w: [11, 0, 1, 0], s: [0, -7, 0, -1], n: [0, 0, 0, 1], se: [-9, -6, -.9, -.4], sw: [9, -6, .9, -.4], ne: [-9, 1, -.9, .5], nw: [9, 1, .9, .5] };
  function foguetes(ctx, o, s) {
    const dir = DIRS.includes(o.dir) ? o.dir : 'se', BB = ATRAS[dir], t = floor(o.foguete / 55), px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(round(o.x + round(x) * s), round(o.y - (o.up || 0) * s + round(y) * s), w * s, h * s); };
    for (const q of [-1, 1]) {
      const [bx, by, ux, uy] = dir === 's' ? [q * 7, 0, q * .75, -.6] : BB, x = bx + (ux && uy ? q * 2 : ux ? 0 : q * 5), y = by - 12 + (uy && !ux ? 0 : q * 3), len = 11 + (t + (q > 0 ? 1 : 0)) % 3 * 2;
      for (let i = len; i >= 0; i--) { const r = i / len, w = r > .75 ? 1 : r > .35 ? 2 : 4, a = x + ux * (3 + i), b = y + uy * (3 + i) + (r > .4 && t % 2 ? .6 : 0); px(a - (w >> 1), b - (w >> 1), w, w, r > .7 ? '#e2583a' : r > .38 ? '#f59a2f' : r > .15 ? '#ffd94d' : '#fff7d6'); }
      for (let i = -3; i <= 2; i++) px(x + ux * i - 1, y + uy * i - 1, 3, 3, i > 0 ? '#565b66' : '#e6ebf2'); px(x - ux * 3 - 1, y - uy * 3 - 1, 3, 3, '#cf4632'); px(x, y, 1, 1, '#3d68b2');
    }
  }

  function draw(ctx, look, o) {
    if (o.passeio && look?.cadeira) look = { ...look, cadeira: 'nada' }; // on a ride the chair stays on the ground
    const s = o.scale || 1, lie = o.pose === 'lie', L = puro(look), x = o.x + (o.dx || 0) * s, y = (o.topo !== undefined ? o.topo + altura(L, o.pose) * s : o.y + (o.soCima ? (altura(L, o.pose) - ANTES[L.age]) * s : 0)) - (o.up || 0) * s; if (lie) return poe(ctx, deitado(look, o.breath, o.cover), x, y, LIE.AX, LIE.AY, s);
    const fogo = o.foguete !== undefined && L.cadeira !== 'nada' && o.pose !== 'sit', cima = /^n/.test(o.dir || ''); ctx.imageSmoothingEnabled = false; if (fogo && !cima) foguetes(ctx, o, s); poe(ctx, figura(look, o.dir || 'se', o.pose || 'stand', o.carry, o.gesture, o.breath), x, y, CX, CY, s); if (fogo && cima) foguetes(ctx, o, s);
  }
  // One piece close up, for the buttons of the editor and of the clothes shop: fills a canvas of w x h
  function peca(g, look, parte, w, h) {
    const L = puro(look), M = medidas(L), alt = altura(L), z = parte === 'shoe' ? 2 : 1, chapeu = { cartola: 9, chef: 8, coelho: 9, coroa: 4, capivara: 5 }[L.head] || 3;
    if (parte === 'eyes' || parte === 'brow') return draw(g, parte === 'brow' ? { ...L, hair: 'raspado', age: 'adulto', hairColor: L.hair === 'careca' ? A.COLORS.hairColor[1] : L.hairColor } : L, { x: w / 2, y: round((alt - 9.5) * 2 + h / 2), scale: 2, dir: 's' }); // close up of the face
    const topo = { hair: alt + (h > 26 ? 6 : 3), head: alt + (h > 26 ? 9 : min(chapeu, h - 15)), face: alt - 1 + (h - 16) / 2, eyes: alt - 1 + (h - 16) / 2, beard: alt - 1 + (h - 20) / 2, top: M.perna + M.tronco + (h - 20) / 2, bottom: M.perna + (h - 24) / 2, shoe: h / 2 - 3 }[parte] ?? alt + 3; draw(g, L, { x: round(w / 2) - (parte === 'shoe' ? 3 : 0), y: round(topo * z), scale: z, dir: 'se' });
  }
  const maos = new Map();
  function hand(look, dir, gesto = 'highfive', pose = 'stand', breath = 0) {
    const L = puro(look); if (L.age === 'bebe' && gesto !== 'bebe' || !['joia', 'highfive', 'bebe', 'vira', 'maoA', 'maoF', 'maoB', 'cotovelo'].includes(gesto)) return null; const [d, o] = pedido(L, dir, pose, null, gesto, breath), k = chave(L) + d + gesto + o.ph + o.sit + o.breath; let m = maos.get(k);
    if (!m) { if (L.age === 'bebe') { const a = ROSTO[d] * rad; m = { x: round(sin(a) * 6), y: o.sit || o.ph < 0 ? -13 : -8 }; } else { const [x, y] = pinta(L, d, o).mao; m = { x: round(x), y: round(y) }; } if (maos.size > 500) maos.clear(); maos.set(k, m); } return { ...m };
  }
  // Where the resting hand is in this very drawing, for the things people carry
  const naMao = (look, o) => { const m = figura(look, o.dir || 'se', o.pose || 'stand', o.carry, o.gesture, o.breath).mao; return m && { x: round(m[0]), y: round(m[1]) }; };
  const ANTES = { bebe: 24, pequena: 26, crianca: 29, adolescente: 31, adulto: 32, velho: 32 }; // height in the first drawings: rides made for them line people up by the head (soCima)
  // pixels from the floor to the top of the head
  function altura(look, pose) { const L = puro(look), M = medidas(L); if (L.age === 'bebe') return 24; const pes = pose === 'sit' ? SENTA : L.cadeira !== 'nada' && pose !== 'lie' ? M.kid ? 11 : 13 : M.perna; return round(pes + M.tronco + M.pesc + M.cab[2] * 2 + 1); }
  const walkPose = (d, look) => { const s = look ? stride(look) : 22; return 'p' + (floor(d) % s + s) % s * FR / s; };
  Object.assign(A, { W, H, AX: CX, AY: CY, LIE, GROUP: GR, STRIDE: 22, sprite, draw, hand, vazia, together, stride, walkPose, altura, naMao, peca, traseira: d => (ATRAS[d] || ATRAS.se).slice(2) });
})(typeof window !== 'undefined' ? window : globalThis);
