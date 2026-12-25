/* Gira os móveis. Cada peça é desenhada uma vez, de frente; as outras três posições saem do mesmo desenho:
     1  x e y trocados: a frente passa de um lado visível para o outro, com a luz no lugar certo
     2  meia volta: aparecem as costas, sem o que fica escondido, e as partes são postas de novo em ordem, do fundo para a frente
     3  as duas coisas
   letras: o desenho tem palavras, que nunca saem espelhadas. gemea: as costas têm a forma da frente (casinhas), só sem portas nem janelas
   Gira.peca(item, g, { letras, gemea })  o item com o desenho, o tamanho, os assentos e os lados de uso girados; o canto (x, y) fica onde estava */
const Gira = (() => {
  const TROCA = { px: 'py', py: 'px', nx: 'ny', ny: 'nx' }, VOLTA = { px: 'nx', nx: 'px', py: 'ny', ny: 'py' };
  const espelha = c => { const o = Casa.cv(c.width, c.height), g = o.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; };
  // a pen that swaps x and y. What is behind stays behind, so it draws straight away. letras: the art has words, which are never mirrored
  const trocado = (p, letras) => ({
    g: p.g, pt: (x, y, z) => p.pt(y, x, z), px: (...a) => p.px(...a), oval: (...a) => p.oval(...a), fill: (...a) => p.fill(...a), leaf: (...a) => p.leaf(...a), quad: (q, c) => p.quad(q.map(([x, y, z]) => [y, x, z]), c),
    flat: (x, y, w, d, z, c) => p.flat(y, x, d, w, z, c), box: (x, y, z, w, d, h, ...c) => p.box(y, x, z, d, w, h, ...c), cyl: (x, y, ...a) => p.cyl(y, x, ...a), marble: (x, y, w, d, ...a) => p.marble(y, x, d, w, ...a), decal: ([x, y, z], lado, img) => p.decal([y, x, z], lado === 'y' ? 'x' : 'y', letras ? img : espelha(img))
  });
  // a pen that turns everything by half a turn inside w x d. It only takes notes: pinta() sorts them and draws
  function meia(p, W, D) {
    const l = []; let pts = [], usado = true;
    const nota = (caixa, f) => l.push({ caixa, f: [f] }), solta = f => { // drawing in screen pixels belongs to the last points asked for
      const u = l[l.length - 1]; if (usado && u?.pts === pts) return void u.f.push(f); const m = (i, g) => g(...pts.map(q => q[i])), a = pts.length > 2 ? 0 : .005, c = pts.length ? [m(0, Math.min) - a, m(1, Math.min) - a, m(2, Math.min), m(0, Math.max) + a, m(1, Math.max) + a, m(2, Math.max) + .5] : [0, 0, 0, W, D, 1]; nota(c, f); l[l.length - 1].pts = pts; usado = true; };
    return {
      g: p.g, pt(x, y, z = 0) { if (usado) { pts = []; usado = false; } pts.push([W - x, D - y, z]); return p.pt(W - x, D - y, z); }, px: (...a) => solta(() => p.px(...a)), oval: (...a) => solta(() => p.oval(...a)), fill: (...a) => solta(() => p.fill(...a)), leaf: (...a) => solta(() => p.leaf(...a)), decal() { /* it faced the front: now it is hidden */ },
      quad(q, c) { const t = q.map(([x, y, z]) => [W - x, D - y, z]), igual = i => t.every(a => Math.abs(a[i] - t[0][i]) < .001); if (!igual(2) && (igual(0) || igual(1))) return; const m = (i, g) => g(...t.map(a => a[i])); nota([m(0, Math.min), m(1, Math.min), m(2, Math.min), m(0, Math.max), m(1, Math.max), m(2, Math.max)], () => p.quad(t, c)); },
      flat(x, y, w, d, z, c) { nota([W - x - w, D - y - d, z, W - x, D - y, z], () => p.flat(W - x - w, D - y - d, w, d, z, c)); }, marble(x, y, w, d, z, ...a) { nota([W - x - w, D - y - d, z, W - x, D - y, z], () => p.marble(W - x - w, D - y - d, w, d, z, ...a)); },
      box(x, y, z, w, d, h, ...c) { nota([W - x - w, D - y - d, z, W - x, D - y, z + h], () => p.box(W - x - w, D - y - d, z, w, d, h, ...c)); }, cyl(x, y, z, r, h, ...c) { const q = r / 24; nota([W - x - q, D - y - q, z, W - x + q, D - y + q, z + h], () => p.cyl(W - x, D - y, z, r, h, ...c)); },
      pinta() { const n = l.length, antes = l.map(() => []), feito = new Set(); for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { const o = Casa.order(l[i].caixa, l[j].caixa); if (o < 0) antes[j].push(i); else if (o > 0) antes[i].push(j); } while (feito.size < n) { let k = l.findIndex((_, i) => !feito.has(i) && antes[i].every(a => feito.has(a))); if (k < 0) k = l.findIndex((_, i) => !feito.has(i)); feito.add(k); l[k].f.forEach(f => f()); } }
    };
  }
  // the back of a little house is its front without the drawings on the walls
  const lisa = (p, a, b) => { const e = q => q.every(([x]) => Math.abs(x - q[0][0]) < .001) || q.every(([, y]) => Math.abs(y - q[0][1]) < .001); let pts = []; return { g: p.g, pt: (x, y, z) => { pts.push([x, y, z || 0]); return p.pt(x + a, y + b, z); }, px() {}, oval() {}, leaf() {}, decal() {}, fill(q, c) { const l = pts; pts = []; if (l.length > 2 && !e(l)) p.fill(q, c); }, quad: (q, c) => { if (q.length === 3 || !e(q)) p.quad(q.map(([x, y, z]) => [x + a, y + b, z]), c); }, flat: (x, y, ...r) => p.flat(x + a, y + b, ...r), box: (x, y, ...r) => p.box(x + a, y + b, ...r), cyl: (x, y, ...r) => p.cyl(x + a, y + b, ...r) }; };
  function peca(it, g, { letras, gemea } = {}) {
    if (!g) return it; const T = g % 2, V = g > 1, W = it.w, D = it.d, X = it.x, Y = it.y;
    const ponto = (x, y, u) => { let a = x - X, b = y - Y; if (V) { a = W - u - a; b = D - u - b; } return T ? [X + b, Y + a] : [X + a, Y + b]; }, dir = d => { if (V) d = VOLTA[d]; return T ? TROCA[d] : d; };
    const caixa = ([x, y, z, w, d, h]) => { if (V) { x = W - x - w; y = D - y - d; } return T ? [y, x, z, d, w, h] : [x, y, z, w, d, h]; };
    const assento = q => { const [x, y] = ponto(q.x, q.y, 1); let { ox, oy } = q; if (V) { ox = 1 - ox; oy = 1 - oy; } if (T) [ox, oy] = [oy, ox]; const r = { ...q, x, y, dir: dir(q.dir), ox, oy }; if (q.lie) r.deita = g; return r; };
    const r = { ...it, giro: g, w: T ? D : W, d: T ? W : D, parts: (...a) => it.parts(...a).map(q => ({ ...q, fp: caixa(q.fp), draw(p) { const c = T ? trocado(p, letras) : p; if (!V) return q.draw(c); if (gemea) { const [x, y, , w, d] = q.fp; return q.draw(lisa(c, W - 2 * x - w, D - 2 * y - d)); } const m = meia(c, W, D); q.draw(m); m.pinta(); } })) };
    if (it.seats) r.seats = it.seats.map(assento); if (it.lie) r.lie = it.lie.map(assento); if (it.use) r.use = it.use.map(([x, y, d]) => [...ponto(x, y, 1), dir(d)]); if (it.mirror) { if (V) { delete r.mirror; } else r.mirror = { ...it.mirror, ax: it.mirror.ax === 'y' ? 'x' : 'y' }; } return r;
  }
  return { peca };
})();
