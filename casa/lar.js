/* A casa original do condomínio Hanami (ilhas 0 e 1), para quem é dono dela arrumar.
     Documento "lote-0" da coleção "lugares":
       { u: 'lar', r: revisão, p: piscina comprada (0 ou 1), m: [[peça, x, y, giro, andar]], t: [peças da casa que foram guardadas] }
     Em m, "@sofa" é a peça sofa da própria casa, em outro lugar ou virada; "@pisc", a piscina; o resto vem do catálogo de moveis.js.
     Peça da casa que não está em m nem em t fica onde sempre esteve. x e y são ladrilhos da ilha do andar.
     No site quem grava é o servidor, e só para as contas marcadas em dono.html (coluna lar); no jogo do Claude, quem pode editar o artefato.
   Aqui ficam as peças, as regras de onde cada uma cabe e a montagem no mapa; o painel e o modo de arrumar são os de moradia.js. */
const Lar = (() => {
  const { I, P, seat, ponha } = Casa.kit, UP = Casa.UP, CAT = Moveis.CAT, RUA = 91, MAX = 120, PRECO = 6600;
  const TAM = [[40, 20], [32, 17]], FORA = new Set(['deck', 'corredor', 'lateral', 'garagem', 'frente', 'varanda']), INICIO = [[38, 10], [24, 15]];
  const FIXAS = new Set(['escada', 'descida', 'portaoRua', 'carro', 'chS', 'chM', 'chSo']), FICAM = new Set(['vitrola', 'casinha']); // never move; move but are never put away
  const LEVES = /^@(palmeira|oliveira|lavanda\d|planta1|vaso[PLF])$/; // plants that give way to the pool
  const NOMES = { banco: 'Banco da cama', camaS: 'Cama de casal', camaM: 'Cama rosa', cama2: 'Cama verde', mesaV: 'Mesinha da varanda', vasoV1: 'Vaso da varanda', vasoV2: 'Vaso da varanda', vasoC: 'Vaso de planta', despensa: 'Despensa', mesaJ: 'Mesa de jantar', rack: 'Rack da TV', centro: 'Mesa de centro', lateralS: 'Mesinha lateral', mesaE: 'Escrivaninha', tanque: 'Tanque', armarioS: 'Armário baixo', gas: 'Casinha do gás', ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['lavanda' + i, 'Lavanda'])), oliveira: 'Oliveira', palmeira: 'Palmeira', planta1: 'Vaso de planta', vasoP: 'Vaso de planta', vasoL: 'Vaso de planta', vasoF: 'Vaso de planta' };
  const base = Object.fromEntries(Casa.ITEMS.filter(i => Casa.isle(i.x) < 2).map(i => [i.id, i])), soltas = Object.keys(base).filter(k => !FIXAS.has(k)), andarDe = id => Casa.isle(base[id].x);
  const vazio = () => ({ u: 'lar', r: 0, p: 0, m: [], t: [] }), zona = (n, x, y) => Casa.zone(n * UP + x, y), limite = (v, a, b) => Number.isInteger(v) && v >= a && v <= b ? v : a;

  // a piece standing a tiles to the right and b tiles below
  const anda = (i, a, b) => { const s = l => l?.map(q => ({ ...q, x: q.x + a, y: q.y + b })), r = { ...i, x: i.x + a, y: i.y + b, use: i.use?.map(([x, y, d]) => [x + a, y + b, d]) }; if (i.seats) r.seats = s(i.seats); if (i.lie) r.lie = s(i.lie); if (!r.use) delete r.use; return r; };
  // the pool: people sit on the edge at the back and at the front, wherever there is floor
  const piscina = (id, x, y) => { const m = Moradia.piscina(id, x, y); return { ...m, seats: [...[1, 2, 3].map(i => seat(x + i, y, 'py', 4, .5, .3)), ...[1, 2, 3].map(i => seat(x + i, y + 3, 'ny', 4, .5, .7))] }; };
  // these join the catalogue without showing up in the shops: only who asks by name finds them
  const registra = (id, o) => Object.defineProperty(CAT, id, { value: Moveis.gira({ id, giros: 1, fora: 0, lar: 1, ...o }) });
  soltas.forEach(k => { const m = base[k]; registra('@' + k, { nome: NOMES[k] || m.label || 'Móvel', w: m.w, d: m.d, parede: k === 'tv' ? 1 : 0, lados: /^(mesaV|vaso[VCPLF]\d?|palmeira|planta1|oliveira|lavanda\d|mesaJ|lateralS|abajur|urso|fogo)$/.test(k) ? 1 : k === 'tv' ? 2 : 4, letras: k === 'casinha', gemea: k === 'casinha' || k === 'bonecas', solto: m.soft ? 1 : 0, faz: (id, x, y) => ({ ...anda(m, x - m.x, y - m.y), id }) }); });
  registra('@pisc', { nome: 'Piscina', w: 5, d: 4, fora: 1, lados: 2, faz: piscina });

  /* ---------- what comes from the cloud is checked field by field ---------- */
  function confere(q) {
    const o = vazio(); if (!q || typeof q !== 'object' || q.u !== 'lar') return o; o.r = limite(q.r, 0, 1e9); o.p = q.p === 1 ? 1 : 0; const vi = new Set();
    for (const a of (Array.isArray(q.m) ? q.m : []).slice(0, MAX * 2)) { if (!Array.isArray(a) || typeof a[0] !== 'string' || !Object.hasOwn(CAT, a[0])) continue; const id = a[0], da = id[0] === '@', n = id === '@pisc' ? 0 : da ? andarDe(id.slice(1)) : limite(a[4], 0, 1), g = limite(a[3], 0, CAT[id].giros - 1), [w, d] = Moveis.medidas(id, g), [x, y] = [a[1], a[2]], k = da ? id : [id, x, y, g, n].join(); if (vi.has(k) || id === '@pisc' && !o.p || ![x, y].every(Number.isInteger) || x < 0 || y < 0 || x + w > TAM[n][0] || y + d > TAM[n][1]) continue; vi.add(k); o.m.push([id, x, y, g, n]); }
    o.t = [...new Set((Array.isArray(q.t) ? q.t : []).filter(k => soltas.includes(k) && !FICAM.has(k) && !vi.has('@' + k)))]; return o;
  }
  const casa = id => ['@' + id, base[id].x % UP, base[id].y, 0, andarDe(id)], monteDe = o => { const m = Object.fromEntries(o.m.filter(q => q[0][0] === '@').map(q => [q[0], q])); return [0, 1].map(n => [...soltas.filter(k => andarDe(k) === n && !o.t.includes(k)).map(k => m['@' + k] || casa(k)), ...o.m.filter(q => q[4] === n && (q[0][0] !== '@' || q[0] === '@pisc'))]); };
  let v = vazio(), L = monteDe(v), vez = 0;

  /* ---------- where a piece may stand ---------- */
  const camada = id => CAT[id].baixo ? 1 : CAT[id].parede ? 2 : 0, solto = id => CAT[id].solto || /^cad/.test(id), bate = (a, x, y, w, d) => { const [p, q] = Moveis.medidas(a[0], a[3]); return a[1] < x + w && x < a[1] + p && a[2] < y + d && y < a[2] + q; };
  const VIZ = [[1, 0], [-1, 0], [0, 1], [0, -1]], bordas = [new Set(), new Set()], abertas = [new Set(), new Set()], quadros = [{}, {}], // smooth pieces of wall, by the tile in front of them: '0,x,y' on the walls along x, '1,x,y' on the ones along y
    portas = [[], []];
  Casa.WALLS.filter(w => Casa.wallIsle(w) < 2).forEach(w => { const n = Casa.wallIsle(w), Y = w.ax === 'Y', o = n * UP, c = Y ? w.c : w.c - o, janela = t => (w.glass || []).includes(t) || (w.win || []).some(([p, q]) => t >= p && t < q); for (let t = w.a; t < w.b; t++) { const u = Y ? t - o : t, k = w.ax + c + '_' + u, porta = (w.doors || []).includes(t); (porta ? abertas : bordas)[n].add(k); if (porta) portas[n].push(...(Y ? [[u, c - 1], [u, c]] : [[c - 1, u], [c, u]])); if (w.face && !porta && !janela(t) && !w.h) quadros[n][Y ? '0,' + u + ',' + c : '1,' + c + ',' + u] = w; } });
  const entre = (x, y, X, Y) => x !== X ? 'X' + Math.max(x, X) + '_' + y : 'Y' + Math.max(y, Y) + '_' + x, dentro = (n, x, y) => x >= 0 && y >= 0 && x < TAM[n][0] && y < TAM[n][1] && Casa.inside(n * UP + x, y);
  const fixos = [0, 1].map(n => Object.values(base).filter(i => FIXAS.has(i.id) && !i.noSolid && Casa.isle(i.x) === n).map(i => [i.x % UP, i.y, i.w, i.d]));
  function cheios(n, lista) { const s = new Set(), poe = (x, y, w, d) => { for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) s.add((x + a) * 100 + y + b); }; fixos[n].forEach(r => poe(...r)); lista.forEach(q => { if (!camada(q[0]) && !solto(q[0])) poe(q[1], q[2], ...Moveis.medidas(q[0], q[3])); }); return s; }
  function alcanca(n, s) { const [a, b] = INICIO[n], vi = new Set([a * 100 + b]), f = [[a, b]]; while (f.length) { const [x, y] = f.pop(); for (const [i, j] of VIZ) { const X = x + i, Y = y + j, k = X * 100 + Y; if (vi.has(k) || s.has(k) || !dentro(n, X, Y) || bordas[n].has(entre(x, y, X, Y))) continue; vi.add(k); f.push([X, Y]); } } return vi; }
  // both sides of every door, the stairs and the way out: always within reach
  let precisa = null; const passagens = n => (precisa ||= [0, 1].map(n => { const vi = alcanca(n, cheios(n, L0[n])), l = [...portas[n], ...(n ? base.descida : base.escada).use.map(q => [q[0] - n * UP, q[1]]), ...(n ? [] : base.portaoRua.use.map(q => [q[0], q[1]]))]; return [...new Set(l.map(([x, y]) => x * 100 + y))].filter(k => vi.has(k)); }))[n], L0 = monteDe(vazio());
  let memo = ['', ''];
  // may the piece s = { id, x, y, g, ref } stand on this floor? Says why not. quem: [[x, y]] of who must not be shut in, the person arranging and the dog
  function porque(s, n, quem = []) { const k = [s.id, s.x, s.y, s.g, n, vez, s.ref ? s.ref.join() : '', quem].join('|'); if (memo[0] !== k) memo = [k, julga(s, n, quem)]; return memo[1]; }
  function julga(s, n, quem) {
    const c = CAT[s.id], [w, d] = Moveis.medidas(s.id, s.g), T = [], k = camada(s.id), pisc = s.id === '@pisc', lista = L[n].filter(q => q !== s.ref); for (let a = 0; a < w; a++) for (let b = 0; b < d; b++) T.push([s.x + a, s.y + b]);
    if (T.some(([x, y]) => !dentro(n, x, y))) return 'Fora da casa.'; if (c.fora && (pisc && n || T.some(([x, y]) => !FORA.has(zona(n, x, y))))) return pisc ? 'A piscina fica do lado de fora, no térreo.' : 'Isso é de jardim: fica do lado de fora.';
    if (pisc && T.some(([x, y]) => zona(n, x, y) === 'garagem' || zona(n, x, y) === 'frente' && y < 12)) return 'Aí é a passagem do carro e da porta.'; if (!n && k !== 1 && T.some(([x, y]) => x === 39 && y === 12)) return 'Aí fica a caixa de correio.';
    if (k === 2) { if (!T.every(([x, y]) => quadros[n][s.g + ',' + x + ',' + y])) return 'Escolha um pedaço de parede lisa, sem porta nem janela.'; }
    else if (k !== 1 && T.some(([x, y]) => [[x + 1, y], [x, y + 1]].some(([X, Y]) => X < s.x + w && Y < s.y + d && (bordas[n].has(entre(x, y, X, Y)) || abertas[n].has(entre(x, y, X, Y)))))) return 'Tem uma parede no meio.';
    if (lista.some(q => camada(q[0]) === k && !(pisc && LEVES.test(q[0])) && bate(q, s.x, s.y, w, d)) || !k && fixos[n].some(([x, y, a, b]) => s.x < x + a && x < s.x + w && s.y < y + b && y < s.y + d)) return 'Já tem uma coisa aí.'; if (k) return '';
    const S = cheios(n, [...lista.filter(q => !(pisc && LEVES.test(q[0]) && bate(q, s.x, s.y, w, d))), [s.id, s.x, s.y, s.g, n]]), P0 = passagens(n); if (P0.some(q => S.has(q))) return 'Deixe a passagem livre.'; const vi = alcanca(n, S); if (P0.some(q => !vi.has(q)) || quem.some(([x, y]) => dentro(n, x, y) && !S.has(x * 100 + y) && !vi.has(x * 100 + y))) return 'Assim não dá para passar.';
    const it = c.faz('molde', n * UP + s.x, s.y, s.g), l = it.use ? it.use.map(q => [q[0] - n * UP, q[1]]) : it.seats && !solto(s.id) ? it.seats.flatMap(q => VIZ.map(([a, b]) => [q.x - n * UP + a, q.y + b])) : null; return l && !l.some(([x, y]) => vi.has(x * 100 + y)) ? 'Deixe um espaço para chegar perto.' : '';
  }
  // changes a copy of the document: puts the piece s at its new place, or away. Returns the plants the pool pushed out
  function muda(o, s, n, guarda) {
    const id = s.id, da = id[0] === '@', k = id.slice(1), novo = [id, s.x, s.y, s.g, n]; if (da) { o.m = o.m.filter(q => q[0] !== id); o.t = o.t.filter(q => q !== k); } else if (s.ref) { const r = JSON.stringify(s.ref), i = o.m.findIndex(q => JSON.stringify(q) === r); if (i >= 0) o.m.splice(i, 1); }
    if (guarda) { if (da && id !== '@pisc') o.t.push(k); return []; } if (!da || id === '@pisc' || JSON.stringify(casa(k)) !== JSON.stringify(novo)) o.m.push(novo); if (id !== '@pisc') return [];
    const fora = monteDe(o)[0].filter(q => LEVES.test(q[0]) && bate(q, s.x, s.y, ...Moveis.medidas(id, s.g))).map(q => q[0]); o.m = o.m.filter(q => !fora.includes(q[0])); o.t.push(...fora.map(q => q.slice(1))); return fora;
  }

  /* ---------- from the document to the map ---------- */
  // a tall piece hides for whoever is in the rooms behind it, but never in its own room; a picture goes with its wall
  const ZONAS = Object.keys(Casa.ZONES), comVista = (it, q, n) => { if (it === base[it.id]) return it; const z = zona(n, q[1], q[2]), w = CAT[q[0]].parede && quadros[n][[q[3], q[1], q[2]].join()], some = w && ZONAS.filter(k => !w.tall(k)).join(' '), f = it.parts; return { ...it, parts: (...a) => f(...a).map(p => some ? { ...p, ghost: some } : p.ghost?.split(' ').includes(z) ? { ...p, ghost: undefined } : p) }; };
  const nomeDe = q => q[0][0] === '@' ? q[0].slice(1) : 'lar' + q[4] + '_' + q.slice(0, 4).join('_'), cria = (q, n) => { const k = nomeDe(q), b = q[0][0] === '@' && base[k]; if (b && !q[3] && b.x === n * UP + q[1] && b.y === q[2]) return b; const it = comVista(q[0][0] === '@' ? CAT[q[0]].faz(k, n * UP + q[1], q[2], q[3]) : Moveis.cria(q[0], k, n * UP + q[1], q[2], q[3]), q, n); if (it.like === undefined) delete it.like; return it; };
  const daRua = q => q[1] >= 32 && q[2] >= 12, NA_RUA = RUA * UP + Casa.ITEMS.find(i => i.id === 'carroRua').x % UP - 1 - 28, sinal = l => new Map(l.map(q => [nomeDe(q), q.join()]));
  let postos = L.map(sinal), rua = sinal(L[0].filter(daRua));
  // swaps on island n only the pieces that changed; true when something did
  function troca(n, antes, agora, lista, faz, sufixo = '') { const sai = new Set([...antes].filter(([k, s]) => agora.get(k) !== s).map(([k]) => k + sufixo)), entra = lista.filter(q => antes.get(nomeDe(q)) !== q.join()); if (!sai.size && !entra.length) return false; if (sai.size) Casa.tira(n, i => sai.has(i.id)); Casa.juntar({ n: 0, zones: {}, walls: [], items: entra.map(faz) }); return true; }
  function monta(G) {
    const mudou = [0, 1].filter(n => { const s = sinal(L[n]), r = troca(n, postos[n], s, L[n], q => cria(q, n)); postos[n] = s; return r; }), l = L[0].filter(daRua), s = sinal(l); // the front garden is also seen from the street
    if (troca(RUA, rua, s, l, q => { const i = cria(q, 0), r = { ...anda(i, NA_RUA, 0), id: i.id + 'R' }; if (i.estados || Array.isArray(i.verb)) r.like = i.like || i.id; delete r.movel; return r; }, 'R')) mudou.push(RUA); rua = s; if (mudou.length) G?.renova(mudou);
  }
  function chega(q, G) { const o = confere(q); if (JSON.stringify(o) === JSON.stringify(v)) return false; v = o; L = monteDe(v); vez++; monta(G); return true; }

  // what is put away and may go to this floor: pieces of the house and the pool
  const guardadas = n => [...(v.p && !n && !v.m.some(q => q[0] === '@pisc') ? ['@pisc'] : []), ...v.t.filter(k => andarDe(k) === n).map(k => '@' + k)];
  return { TAM, MAX, PRECO, chega, porque, muda, guardadas, camada, vazio, fica: id => FICAM.has(id.slice(1)), lista: n => L[n], get v() { return v; }, acha: it => it.movel || (it.id === 'pisc' || soltas.includes(it.id) ? '@' + it.id : ''), parede: (n, x, y, g) => { for (let a = x, b = y; a >= 0 && b >= 0; g ? a-- : b--) if (quadros[n][[g, a, b].join()]) return [a, b]; return [x, y]; }, _: { base, soltas, passagens, monteDe, confere } };
})();
