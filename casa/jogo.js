// Game loop, input and panels. House data and art live in casa.js, the character in avatar.js.
{
  const $ = i => document.getElementById(i), S = Casa.SCENE, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('casa.' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('casa.' + k, JSON.stringify(v)); } catch { /* storage may be blocked */ } } };
  // what each person has done so far, shown in "Seus dados" (dados.js)
  const PASSEIOS = new Set([0, 2, 3, 6, 7, 88, 91, ...Lugares.LISTA.map(l => l.n).filter(n => n < 99)]), dados = Dados.criar({ lembra: (k, d) => store.get(k, d), guarda: (k, v) => store.set(k, v), missoes: () => missoes.feitas?.() || [0, 10], lugares: PASSEIOS.size, nome: () => me.name, look: () => me.look, roupa: () => dog.roupa, bip: (f, d, em) => J.bip(f, d, 'square', .03, em), calmo: matchMedia('(prefers-reduced-motion:reduce)').matches, parado: () => !!window.claude?.conta?.parou, onde: () => window.claude?.conta?.nome ? 'Vai junto com a sua conta.' : 'Fica guardado neste navegador.', novidade: t => { $('bdados').classList.add('nova'); say(t, 7000); [659, 784, 988, 1319].forEach((f, i) => J.bip(f, .14, 'square', .04, i * .09)); } });
  const pick = a => a[Math.random() * a.length | 0];
  const randomLook = () => { const o = { v: 1, name: 'Você' }; for (const k in Avatar.PARTS) o[k] = (k === 'face' || k === 'head' || k === 'beard') && Math.random() < .65 ? 'nada' : pick(Avatar.PARTS[k])[0]; for (const k in Avatar.COLORS) o[k] = pick(k === 'skin' ? Avatar.COLORS.skin.slice(0, 6) : Avatar.COLORS[k]); o.age = pick(['adolescente', 'adulto', 'adulto', 'velho']); o.cadeira = 'nada'; o.browColor = 'igual'; if (Math.random() < .7) o.hairBase = 'natural'; if (Math.random() < .75) o.hairLuzes = 'nao'; return Avatar.clean(o); };
  const byId = Object.fromEntries(Casa.ITEMS.map(i => [i.id, i]));

  const DONO = { ...Editor.PADRAO, name: 'jogador' };
  const DISCS = Caixa.trilhas(Trilha);
  const cvs = $('cv'), g = cvs.getContext('2d');
  let on = { fogo: true }, relogio = (h = new Date().getHours()) => h < 5 || h >= 19 ? 3 : h < 11 ? 0 : h < 17 ? 1 : 2, fixa = [0, 1, 2, 3].includes(store.get('periodo', null)) ? store.get('periodo', null) : null, hora = fixa ?? relogio(), saved = store.get('eu', null), zoom = 0, view = { w: 0, h: 0 }, cam = null, hover = null, frame = 0;
  const person = o => ({ x: 24, y: 11, tx: 24, ty: 11, dir: 'nw', route: [], seat: null, done: null, cup: null, pose: '', walked: 0, seed: Math.random(), hop: 1, from: null, name: '', look: Avatar.BASE, mine: false, ...o });
  const me = person({ mine: true, id: 'eu', name: saved?.name || '', look: saved ? Editor.atual(saved.look) : randomLook() }), folk = new Map([['eu', me]]);

  // the people of the square (moradores.js): `late` is how many seconds behind the shared clock one is after stopping to talk
  const npcOf = m => person({ ...(({ x, y }) => ({ x, y, tx: x, ty: y }))(Moradores.onde(m, Date.now() / 1000)), id: 'm-' + m.id, name: m.nome, look: m.look, npc: m, late: 0, stopT: 0, seat: m.seat || null, seed: m.fase / 50 % 1 }), npcs = Moradores.LISTA.map(npcOf), npcCard = p => ({ id: p.id, label: p.name, verb: 'Conversar', who: p }), npcItems = npcs.map(npcCard);

  const dog = person({ id: 'lani', dog: true, x: 3, y: 5, tx: 3, ty: 5, dir: 'se', mood: '' }), dogItem = { id: 'lani', label: 'Lani Catarina', verb: 'Brincar' };

  /* ---------- scene graph ---------- */
  const UP = Casa.UP, isUp = p => isle(p) >= 1, isle = p => Casa.isle(Math.round(p.x)), OFF = n => Casa.toScreen(n * UP, 0).map((v, i) => v - Casa.toScreen(0, 0)[i]);
  const wallSprites = Casa.buildWalls(Casa.WALLS.filter(w => Casa.wallIsle(w) < 2)).map(Casa.place), sheets = [];
  // the ground of each island, painted the first time it is needed (start() warms them up one by one)
  let recent = []; const sheet = n => sheets[n] || keep(n), keep = n => { if (MUNDO[n] || n < 4) return sheets[n] = paint(n); recent = [n, ...recent.filter(q => q !== n)]; recent.slice(3).forEach(q => { delete sheets[q]; delete darks[q]; Casa.forget(q); recent = recent.filter(o => o !== q); }); return sheets[n] = paint(n); };
  const paint = n => n > 1 ? Casa.bakePlace(n) : n ? Casa.bakeUpper(sheet(0), wallSprites) : Casa.bakeFloor();
  // the swings move only under somebody, and faster than the other animations
  let quick = 0; const stateOf = it => it.swing ? it.seats.map(s => +[...folk.values()].some(p => p.seat === s)).join('') : it.mostra ? it.mostra(J) : on[it.like || it.id], frameOf = it => it.swing || it.rapido ? quick : frame;
  /* The streets are one piece of land. Each keeps its own island on the grid, and MUNDO says where it lies, in tiles, seen from the square.
     vizinhas(n): the streets around n from back to front; salto(n): what to add to the camera to draw n from where I stand;
     real(x, y): tile of the grid under a point beyond the edge of my street; daqui(x, y): the way back */
  const { MUNDO, FUNDO } = Terras, vizinhas = n => MUNDO[n] ? FUNDO : [n], desvio = (a, b) => [(b - a) * UP - MUNDO[b][0] + MUNDO[a][0], MUNDO[a][1] - MUNDO[b][1]];
  const salto = n => { const p = isle(me); if (n === p || !MUNDO[n] || !MUNDO[p]) return [0, 0]; const [a, b] = desvio(p, n); return [(a - b) * 16, (a + b) * 8]; };
  const real = (x, y, p = isle(me)) => { if (!MUNDO[p] || Casa.isle(x) === p && Casa.inside(x, y)) return [x, y]; for (const n of FUNDO) { if (n === p) continue; const [a, b] = desvio(p, n); if (Casa.isle(x + a) === n && Casa.inside(x + a, y + b)) return [x + a, y + b]; } return [x, y]; };
  const daqui = (x, y) => { const n = Casa.isle(x), p = isle(me); if (n === p || !MUNDO[n] || !MUNDO[p]) return [x, y]; const [a, b] = desvio(p, n); return [x - a, y - b]; };
  const adopted = new Set(); let foco = null; // the piece whose moving things are being drawn, when it is not mine
  const porIlha = [], rects = (a, b, m = 0) => a.sx < b.sx + b.img.width + m && b.sx < a.sx + a.img.width + m && a.sy < b.sy + b.img.height + m && b.sy < a.sy + a.img.height + m;
  function* juntaNos(walls, items) {
    const l = walls.map(s => ({ box: s.box, get: () => s, wall: s.wall, tall: s.tall, a: s.tall && s.wall.tall(Casa.zone(me.x, me.y)) ? 1 : 0 }));
    for (const it of items) { yield; if (it.anim && it.always) for (let f = 1; f < it.anim; f++) { Casa.itemSprites(it, false, f); yield; } // what always moves has all its pictures ready, one per step
      Casa.itemSprites(it, false, 0).forEach((s, i) => { Casa.place(s); l.push({ box: s.box, um: s, item: it, flight2: it.id === 'escada' && i > 6 && i < 11, ghost: s.ghost, a: 1, get: () => { const q = Casa.itemSprites(it, stateOf(it), frameOf(it))[i]; return q.box ? q : Casa.place(q); } }); }); }
    l.forEach(n => { n.behind = []; n.isle = n.wall ? Casa.wallIsle(n.wall) : Casa.isle(n.item.x); });
    for (let i = 0; i < l.length; i++) { if (i % 12 === 0) yield; for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j]; if (a.isle !== b.isle || !rects(a.um || a.get(), b.um || b.get(), 14)) continue; const o = Casa.order(a.box, b.box); if (o < 0) b.behind.push(a); else if (o > 0) a.behind.push(b); } }
    l.forEach(n => (porIlha[n.isle] ||= []).push(n));
  }
  const addNodes = (walls, items) => { for (const _ of juntaNos(walls, items)); };
  /* The house is ready at the start. The pieces of the map around me are read, put together and painted a little per frame, the nearest first;
     the ones left far behind are thrown away, so a tablet never holds the whole world */
  const obras = new Map(), feitas = new Set([0, 1]), pedidas = new Map(), pesa = n => MUNDO[n] || n === 3;
  const obra = n => { if (!obras.has(n)) obras.set(n, (function* () { const l = []; delete porIlha[n]; for (const q of Casa.WALLS.filter(q => Casa.wallIsle(q) === n)) { yield; l.push(...Casa.buildWalls([q]).map(Casa.place)); } yield* juntaNos(l, Casa.ITEMS.filter(i => Casa.isle(i.x) === n)); if (!sheets[n]) sheets[n] = yield* Casa.bakeSteps(n); })()); return obras.get(n); };
  // some pieces of an island were changed (moradia.js): its nodes are put together again at once, its ground is painted aside and swapped when ready
  const repinta = new Map();
  function renova(ns) {
    ns.forEach(n => {
      Casa.ITEMS.forEach(i => { if (Casa.isle(i.x) !== n) return; byId[i.id] = i; if (i.label === 'Vaso') i.seats.forEach(q => THRONES.add(q)); if (Moradia.portaDe[i.id]) { DOORS[i.id] = Moradia.portaDe[i.id]; } if (i.movel && (i.estados || Array.isArray(i.verb))) { SHARED[i.id] = i.estados || [true]; HOME[i.id] = n; } });
      const its = Casa.ITEMS.filter(i => Casa.isle(i.x) === n);
      if (n < 2) { delete porIlha[n]; delete darks[n]; delete sheets[1]; addNodes(wallSprites.filter(w => Casa.wallIsle(w.wall) === n), its); if (!n) sheets[0] = Casa.bakeFloor(true); } // the house of the game (lar.js); the upper floor shows the ground floor below it
      else if (!MUNDO[n]) { adopted.add(n); const l = Math.floor(n / 10) % 10, d = n % 10; FROM[n] = n > 119 ? Aluguel.paiDe(n) : l ? 100 + d : Terras.LOTES[d - 1].n; delete porIlha[n]; delete sheets[n]; delete darks[n]; addNodes(Casa.buildWalls(Casa.WALLS.filter(w => Casa.wallIsle(w) === n)).map(Casa.place), its); despovoa(n); povoa(n); }
      else if (!feitas.has(n)) { obras.delete(n); delete sheets[n]; delete porIlha[n]; }
      else { const w = porIlha[n].filter(o => o.wall).map(o => o.get()); delete porIlha[n]; delete acesas[n]; addNodes(w, its); const f = Casa.bakeSteps(n); repinta.set(n, f); const vai = () => { if (repinta.get(n) !== f) return; const t = performance.now(); do { const r = f.next(); if (r.done) { if (feitas.has(n)) sheets[n] = r.value; repinta.delete(n); return; } } while (performance.now() - t < 5); setTimeout(vai, 16); }; vai(); }
      // whoever stood where a house has just gone up steps out to the closest open floor
      if (isle(me) === n && !me.seat && !climbing) { const [x, y] = tileOf(); if (!Casa.free(x, y) && !Casa.beside(x, y).some(q => Casa.free(...q))) { let l = null; for (let r = 2; r < 12 && !l; r++) for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && Casa.free(x + a, y + b) && (!l || Math.hypot(a, b) < Math.hypot(l[0] - x, l[1] - y))) l = [x + a, y + b]; if (l) appear(...l, 's'); } }
      folk.forEach(p => { if (!p.mine && p.last && Casa.isle(p.last.x) === n && isle(p) !== n) { p.goal = null; follow(p, p.last.x, p.last.y, p.last.s === 1 || p.last.s === 2 ? p.last.s : 0); } });
    });
  }
  const aberta = n => !Lugares.por[n] || adopted.has(n); // its file was already read
  const trabalha = (n, ms) => { if (feitas.has(n)) return true; if (!aberta(n)) return false; const t = performance.now(); do { if (obra(n).next().done) { feitas.add(n); return true; } } while (performance.now() - t < ms); return false; };
  const garante = n => { if (pesa(n)) trabalha(n, 1e9); };
  const pede = n => { if (!pedidas.has(n)) pedidas.set(n, Lugares.carregar(n).then(ok => { if (ok) adopt(n); else pedidas.delete(n); return ok; })); return pedidas.get(n); };
  const preso = new Map(); // pieces somebody is on the way to: kept until they arrive
  async function prontifica(n) { if (n < 2) return true; if (Lugares.por[n] && !await pede(n)) return false; if (!pesa(n)) return true; preso.set(n, Infinity); while (!trabalha(n, 16)) await new Promise(ok => setTimeout(ok, 4)); preso.set(n, performance.now() + 6000); return true; }
  // where something is in the whole world, in tiles; whoever is indoors is at the door
  const fora = n => { let q = n; while (q !== undefined && !MUNDO[q]) q = q < 2 ? 91 : FROM[q]; return q ?? 2; }, filho = (n, q) => { if (n < 2) return 0; let k = n; while (FROM[k] !== q && FROM[k] !== undefined) k = FROM[k]; return k; };
  const noMundo = (x, y) => { let n = Casa.isle(Math.round(x)); if (!MUNDO[n]) { const q = fora(n), d = doorFrom(q, filho(n, q)); [x, y] = d ? d.use[0] : [q * UP + 5, 9]; n = q; } return [x - n * UP + MUNDO[n][0], y + MUNDO[n][1]]; };
  const longe = (n, X, Y) => { if (!MUNDO[n]) n = 2; const [a, b, w] = MUNDO[n]; return Math.max(a - X, X - a - w, b - Y, Y - b - 20, 0); };
  let revista = 0; function adianta(ms) {
    const [X, Y] = noMundo(me.x, me.y), R = view.w / 64 + view.h / 32 + 12, perto = [...FUNDO, 3].map(n => [longe(n, X, Y), n]).sort((a, b) => a[0] - b[0]), n = perto.find(([d, n]) => d < R && !feitas.has(n) && (aberta(n) || (pede(n), false)));
    if (n) trabalha(n[1], n[0] < R - 8 ? ms + 5 : ms); const t = performance.now(); if (t < revista) return; revista = t + 2000;
    perto.forEach(([d, n]) => { if (d > R + 22 && n !== isle(me) && obras.has(n) && !(preso.get(n) > t)) { delete porIlha[n]; delete sheets[n]; delete darks[n]; delete acesas[n]; obras.delete(n); feitas.delete(n); Casa.forget(n); } });
  }
  let J = null; addNodes(wallSprites, Casa.ITEMS.filter(i => Casa.isle(i.x) < 2));

  /* ---------- time of day: the light is multiplied over the scene, lamps open lighter rings in it ---------- */
  // sky: colours from top to bottom, before the light is applied; rings: [colour, share of the lamp's radius]
  const HORAS = [
    { nome: 'Manhã', luz: '#fbe4dc', aneis: [], ceu: ['#a9cbe8', '#c6d5ea', '#e9d6e0', '#ffd8c4', '#ffe4b0'], nuvem: ['#fff6ee', '#ffdccb'], sol: ['#fff3c4', '#ffe08a', .8, .3, 15] },
    { nome: 'Dia', fundo: '#9fd0e2' },
    { nome: 'Tardezinha', luz: '#f6bb9c', aneis: [['#f8c5a6', 1], ['#fad2b3', .84], ['#fcdfc0', .66], ['#ffedd0', .46]], ceu: ['#97a4ee', '#cfa6e6', '#ffb0cc', '#ffc6a8', '#ffe39c'], nuvem: ['#ffd9b8', '#f08f98'], sol: ['#fff0a8', '#ffc85a', .16, .34, 24] },
    { nome: 'Noite', luz: '#56619c', aneis: [['#6f709c', 1], ['#928799', .84], ['#b9a294', .68], ['#dcc39c', .5], ['#fbe6bd', .32]], ceu: ['#4f659c', '#5a74a8', '#6a86b4'], estrelas: 70 }
  ], lugar = () => Casa.PLACES[isle(me)], luz = () => { const l = lugar()?.luz; return typeof l === 'object' && l || HORAS[l ?? hora] || HORAS[1]; }; // a closed place may bring its own light
  let sky = null;
  function skyOf() { // painted once per hour and window size; it stays still while the camera moves
    const h = luz(), W = Math.ceil(view.w), H = Math.ceil(view.h); if (sky && sky.h === h && sky.c.width === W && sky.c.height === H) return sky.c;
    const c = Casa.cv(W, H), q = c.getContext('2d'), p = new Casa.Pen(c, 0, 0), n = h.ceu.length, B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]; let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) { const t = y / H * (n - 1); q.fillStyle = h.ceu[Math.min(n - 1, Math.floor(t + (B[(y / 2 % 4) * 4 + x / 2 % 4] + .5) / 16))]; q.fillRect(x, y, 2, 2); }
    if (h.sol) { const [a, b, x, y, r] = h.sol; p.oval(W * x, H * y, r + 3, r + 3, b); p.oval(W * x, H * y, r, r, a); }
    for (let i = 0; i < (h.estrelas || 0); i++) { const x = rnd() * W, y = rnd() * H, b = rnd() < .2; p.px(x, y, b ? 2 : 1, b ? 2 : 1, '#ffffff'); }
    if (h.nuvem) for (let i = 0; i < 9; i++) { const x = rnd() * W, y = H * (.05 + i * .105), w = 22 + rnd() * 26; [[0, 0, 1, 5], [-.5, 3, .6, 3], [.55, 3, .7, 3]].forEach(([dx, dy, k, ry]) => { p.oval(x + dx * w, y + dy + 2, Math.round(w * k), ry, h.nuvem[1]); p.oval(x + dx * w, y + dy, Math.round(w * k), ry, h.nuvem[0]); }); }
    sky = { h, c }; return c;
  }
  let darks = []; const acesas = {};
  const LAMPS_UP = [[8, 9, 90], [9, 15, 70], [17, 10.5, 90], [23.5, 14, 80], [13.5, 7, 60], [19, 7, 80], [28, 7, 80], [28, 10.5, 55], [2.5, 10, 70], [17, 14.5, 120]];
  const LAMPS = [[9, 9, 95], [9, 13, 95], [14, 12, 100], [20, 12, 120], [23, 11, 80], [20, 6, 85], [15, 5, 60], [9, 4, 70], [3, 10, 80], [3, 15, 55], [27, 7, 80], [30, 10, 55], [36, 11, 60], [22, 18.4, 55], [14, 18.4, 55]];
  // where a piece stands on the world map, whatever its isle ; nothing for an interior
  const noMapa = q => { const n = isle(q), m = MUNDO[n]; return m && [q.x - n * UP + m[0], q.y + m[1]]; };
  function shade(L, { w, h }, n) {
    const c = Casa.cv(w, h), p = new Casa.Pen(c, S.ox, S.oy), m = MUNDO[n], aneis = (p, l) => luz().aneis.forEach(([k, m]) => l.forEach(([x, y, r]) => { const [a, b] = p.pt(x + .5, y + .5); p.oval(a, b - 8, Math.round(r * m), Math.round(r * m * .6), k); })); p.px(0, 0, w, h, luz().luz);
    // light on the ground behind a building stops at the building: it never climbs to the roof
    const predios = m && luz().aneis?.length ? Casa.ITEMS.filter(q => q.alto > 40).map(q => [noMapa(q), q]).filter(q => q[0]) : [], livre = [];
    L.forEach(l => { const u = m ? l[0] + m[0] + .5 : 0, v = m ? l[1] + m[1] + .5 : 0, na = predios.filter(([[x, y], q]) => u < x + q.w && v < y + q.d && (u < x || v < y) && Math.max(x - u, y - v) * 8 < l[2] + 20 && Math.abs((x - y) - (u - v)) * 16 < l[2] + (q.w + q.d) * 16); if (!na.length) return livre.push(l);
      const [a, b] = p.pt(l[0] + .5, l[1] + .5), R = l[2] + 4, t = Casa.cv(R * 2, R * 2), g = t.getContext('2d'), o = new Casa.Pen(t, S.ox - a + R, S.oy - b + R); aneis(o, [l]); g.globalCompositeOperation = 'destination-out';
      na.forEach(([[x, y], q]) => { const X = x - m[0], Y = y - m[1], H = q.alto; g.beginPath(); [[X, Y + q.d, 0], [X + q.w, Y + q.d, 0], [X + q.w, Y, 0], [X + q.w, Y, H], [X, Y, H], [X, Y + q.d, H]].forEach(k => { const e = o.pt(...k); g.lineTo(e[0], e[1]); }); g.fill(); });
      (livre.tarde ||= []).push([t, a - R, b - R]); });
    aneis(p, livre); if (livre.tarde) { const g = c.getContext('2d'); g.globalCompositeOperation = 'lighten'; livre.tarde.forEach(k => g.drawImage(...k)); g.globalCompositeOperation = 'source-over'; }
    return c;
  }
  function lampsOf(n) {
    if (n > 1) { const L = (Casa.PLACES[n].lamps || []).slice(); Casa.ITEMS.forEach(i => { const x = i.x - n * UP; if (i.luz && isle(i) === n && !L.some(([a, b]) => Math.hypot(a - x, b - i.y) < 2.2)) L.push([x, i.y, 85]); }); if (n === 3 && on.lareira) L.push([15, 4.5, 130]); if (n === 91 && on.carro) L.push([Terras.PORTAO[0] - 91 * UP - 2, 4.6, 110]); return L; }
    if (n) { const M = LAMPS_UP.slice(); [['abS1', 4], ['abS2', 9], ['abM1', 17], ['abM2', 21], ['ab21', 26], ['ab22', 30]].forEach(([k, x]) => { if (on[k]) M.push([x, 3.5, 55]); }); return M; }
    const L = LAMPS.slice(); if (on.abajur) L.push([24.4, 15.6, 80]); if (on.aparador) L.push([14.2, 8, 50]); if (on.carro) L.push([35, 4.6, 110]); if (on.churrasq) L.push([5, 15, 70]); if (on.fogo) L.push([3, 9, 120]); return L;
  }
  // a lantern behind a building does not glow through it. Same spot on the screen, nearer to the eye: one tile in x and y for each 16 px up
  const tapadas = new Map(), tapada = i => { if (!tapadas.has(i)) { const no = noMapa, a = no(i);
    tapadas.set(i, !!a && Casa.ITEMS.some(q => { if (!q.alto) return false; const b = no(q); if (!b) return false; const u = a[0] + .5, v = a[1] + .5, t = Math.max(b[0] - u, b[1] - v, 0); return t < Math.min(b[0] + q.w - u, b[1] + q.d - v) && i.luz + 16 * t < q.alto + 8; })); } return tapadas.get(i); };
  const bakeDark = () => { darks = []; }, darkOf = n => darks[n] ||= Luzes.carimba(shade(lampsOf(n), Casa.sizeOf(n), n), acesas[n]);
  // the lit windows and signs of each piece, found a little per frame, the piece I am on first
  let acendendo = null; function acende(ns, ms) {
    if (acendendo && porIlha[acendendo.n] !== acendendo.l) acendendo = null; if (!acendendo) { const n = ns.find(n => feitas.has(n) && !acesas[n] && porIlha[n]); if (n === undefined) return; acendendo = { n, l: porIlha[n], f: Luzes.prepara(n, porIlha[n], OFF(n), Casa.sizeOf(n)) }; }
    const t = performance.now(), { n, f } = acendendo; do { const r = f.next(); if (r.done) { acesas[n] = r.value; delete darks[n]; acendendo = null; return; } } while (performance.now() - t < ms);
  }

  /* ---------- movement ---------- */
  const tileOf = (p = me) => [Math.round(p.x), Math.round(p.y)];
  const same = (a, b) => !!a && a.x === b.x && a.y === b.y, taken = s => npcs.some(p => same(p.seat, s)) || [...folk.values()].some(p => !p.mine && (same(p.seat, s) || same(p.sitting, s))), crowded = (x, y) => [...folk.values()].some(p => !p.mine && p.goal && p.goal[0] === x && p.goal[1] === y);
  const swings = Casa.ITEMS.filter(i => i.swing), swingOf = s => { for (const i of swings) { const k = i.seats.indexOf(s); if (k >= 0) return [i, k]; } return null; };
  const THRONES = new Set(Casa.ITEMS.filter(i => i.label === 'Vaso').flatMap(i => i.seats));
  const VERSAO = '3.2.7'; // goes up with every update of the game
  let mark = null, climbing = false, cover = false;
  // A new order in mid step finishes the step first, so nobody slides back to the last tile
  const heading = p => p.route.length && !p.seat ? [Math.sign(p.route[0][0] - p.x), Math.sign(p.route[0][1] - p.y)] : [0, 0];
  function go(goals, done, fail) {
    if (climbing) return false; if (!goals.length) return false;
    if (!goals.some(q => Casa.isle(q[0]) === isle(me))) return hop(Casa.isle(goals[0][0]), () => go(goals, done, fail), goals[0]); // another place: take the stairs or the door first
    const starts = me.seat ? Casa.beside(me.seat.x, me.seat.y) : [me.route[0] || tileOf()], h = heading(me);
    let best = null; starts.forEach(s => { const r = Casa.path(s[0], s[1], goals, ...h); if (r && (!best || r.length < best.r.length)) best = { s, r }; });
    if (!best) { say(fail || 'Não dá para chegar aí.'); return false; }
    const end = best.r.at(-1) || best.s;
    const off = !me.seat && !me.route.length && best.r.length, [nx, ny] = best.r[0] || best.s; me.free = false;
    // standing off the middle of a tile: skip the step back to it when the way is clear
    const skip = off && [.33, .66, 1].every(e => Casa.fits(me.x + (nx - me.x) * e, me.y + (ny - me.y) * e));
    me.seat = null; me.route = skip ? [...best.r] : [best.s, ...best.r];
    me.done = done || null; mark = goals.length === 1 && best.r.length ? { x: end[0], y: end[1] } : null; share(end); return true;
  }
  // screen right / screen down pick the sprite; near zero keeps the current side, so it never flickers
  // heading of a move, as seen on screen
  const ROSE = ['se', 's', 'sw', 'w', 'nw', 'n', 'ne', 'e'], EIGHT = Avatar.dirs.includes('e');
  function face(p, dx, dy) {
    if (Math.hypot(dx, dy) < .001) return; const d = ROSE[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8];
    p.dir = d.length > 1 || EIGHT && !p.dog ? d : { e: 'se', w: 'sw', s: 's' + p.dir[1], n: 'n' + p.dir[1] }[d];
  }
  function arrive() { const f = me.done; me.done = null; mark = null; if (f) f(); }
  function sit(s, after) {
    if (me.seat === s) { after?.(); return; }
    if (taken(s)) return say('Esse lugar está ocupado.');
    go(Casa.beside(s.x, s.y), () => { if (taken(s)) return say('Esse lugar está ocupado.'); place(me, s); room(); share([s.x, s.y]); after?.(); });
  }
  const rodas = p => !p.dog && !!p.look?.cadeira && p.look.cadeira !== 'nada';
  function place(p, s) { p.from = [p.x, p.y]; { const a = [Math.round(p.x), Math.round(p.y)], l = Casa.beside(s.x, s.y), v = (a[0] !== s.x || a[1] !== s.y) && Casa.free(...a) ? a : l.find(q => !crowded(...q)) || l[0]; p.vaga = v ? [...v, p.dir] : null; } p.hop = 0; p.seat = s; p.x = p.tx = s.x; p.y = p.ty = s.y; p.dir = Casa.FACE[s.dir]; }
  function stand() { const b = me.seat && Casa.beside(me.seat.x, me.seat.y)[0]; if (b) go([b]); }

  /* ---------- objects: a click opens the options, then the character walks there and does it ---------- */
  const nearest = (list, p) => list.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  const set = (id, v) => { on[id] = v; if (SHARED[id]) { world[id] = [v, Math.max(Date.now(), (world[id]?.[1] || 0) + 1)]; share(); } bakeDark(); };
  const DRINKS = [['Água', '#bfe6f2', 'Água bem gelada. Saúde!'], ['Suco de laranja', '#f2a03c', 'Suco bem gelado. Saúde!'], ['Guaraná', '#a8562c', 'Guaraná bem gelado. Saúde!'], ['Limonada', '#cfe08a', 'Limonada bem gelada. Saúde!']];
  let myPeer = 'eu';
  function options(it, p) {
    if (it === dogItem) return dogOptions();
    if (it.id === 'casinha') return [['Chamar a Lani para dormir', () => go(it.use, () => { me.dir = 'nw'; sendDog(...toca(), 'lie', 40000); say('Boa noite, Lani Catarina.'); })]];
    if (it.id === 'bolaCristal') return npcOptions(npcs.find(p => p.id === 'm-haiku')); if (it.who) return it.who.npc ? npcOptions(it.who) : genteOptions(it.who); if (it.id === 'hora') return [['Automático (relógio)', () => setHora(null), fixa === null], ...HORAS.map((h, i) => [h.nome, () => setHora(i), i === fixa])];
    const mine = J.opcoes(it, p); if (mine) return mine;
    if (it.sleep) { const open = l => { const f = l.filter(s => !taken(s)); return f.length ? f : l; }; return [['Deitar', () => sit(nearest(open(it.lie), p || me), () => say('Zzz…', 5000))], ['Sentar na cama', () => sit(nearest(open(it.seats), p || me))]]; }
    if (it.seats && it.board) return [[mesaDe(it).verbo, () => mesaDe(it).joga(it.seats[0])], ['Sentar', () => sit(it.seats[0])]];
    if (it.seats) return [['Sentar', () => sit(nearest(it.seats.filter(s => !taken(s)).concat(it.seats).slice(0, it.seats.filter(s => !taken(s)).length || 1), p || me))]];
    if (it.via) return [['Bloco de notas', () => sit(nearest(it.via.map(v => byId[v].seats[0]).sort((a, b) => taken(a) - taken(b)).filter((s, i) => !i || !taken(s)), p || me), () => panel('notes'))], ['Trabalhar', () => sit(nearest(it.via.map(v => byId[v].seats[0]).sort((a, b) => taken(a) - taken(b)).filter((s, i) => !i || !taken(s)), p || me), () => Carreira.painel())]];
    const at = f => () => go((it.use || []).filter(u => Casa.free(u[0], u[1])), () => { const t = tileOf(), u = it.use.find(q => q[0] === t[0] && q[1] === t[1]); if (u) me.dir = Casa.FACE[u[2]]; share(); f(); });
    if (it.id === 'escada' || it.id === 'descida') return [[it.verb, () => climb()]]; if (it.portal) return [[it.verb, () => cross(it)]];
    const extra = places(it, f => at(f)); if (extra) return extra;
    if (it.mirror) return [['Olhar no espelho', at(() => say(pick(['Que gatice!', 'Tá um arraso.', 'Oi, eu!', 'Cabelo aprovado.'])))], ['Mudar o visual', at(who)]];
    if (it.look) return [['Trocar de roupa', at(who)]];
    if (it.toy) return [[it.verb, at(() => say(it.id === 'urso' ? 'Que abraço fofinho.' : pick(['As bonecas estão tomando chá.', 'Hoje tem festa na casinha.'])))]];
    if (it.book) return [[it.verb, at(() => say(pick(BOOKS), 7000))]];
    if (it.id === 'geladeira') return DRINKS.map(([n, c, t]) => [n, at(() => { set('geladeira', true); hold(c); say(t); setTimeout(() => set('geladeira', false), 1400); })]);
    if (it.id === 'tv') return [['Futebol', 'futebol', 'Começou o jogo!'], ['Desenho', 'desenho', 'Esse episódio é ótimo.'], ['Pititico', 'pititico', pick(['É hora do Pititico!', 'Canta comigo, Pititico!'])], ['Praia', 'praia', 'Que vontade de viajar.']].map(([n, v, t]) => [n, at(() => { set('tv', v); say(t); }), on.tv === v]).concat([['Desligar', at(() => { set('tv', false); say('TV desligada.'); }), !on.tv]]);
    if (it.id === 'vitrola') return DISCS.map(d => [d.nome, at(() => playDisc(d.id)), on.vitrola === d.id]).concat([['Aleatória', at(() => playDisc(''))], ['Desligar', at(() => playDisc(null)), !on.vitrola]]);
    const two = [0, 1].map(i => [it.verb[i], at(() => { set(it.like || it.id, !i); say(it.say[i]); }), i ? !on[it.like || it.id] : !!on[it.like || it.id]]);
    if (it.movel === 'mesaE') return [['Trabalhar', at(() => Carreira.painel())], ...two];
    if (it.id === 'fogo') return on.fogo ? [['Assar marshmallow', at(() => { hold('marshmallow'); say(pick(['Dourado por fora, derretido por dentro!', 'Passou um tiquinho, mas está gostoso.', 'Hmm, no ponto!'])); })], two[1]] : [two[0]];
    return (it.like || it.id) === 'carro' ? [['Ir para a pracinha', at(() => travel(2 * UP + 24, 11, 'e', 'Chegamos na pracinha!'))], ['Ir para a biblioteca', at(() => travel(3 * UP + 14, 15, 'ne', 'Chegamos na biblioteca!'))], ...two] : two;
  }

  /* ---------- Lani Catarina: one page at a time decides where she wanders; everyone sees the same dog ---------- */
  // world.lani = [[x, y, mood on arrival, busy until, run], time]; run 1 = chasing the ball at x, y; 2 = bringing it back
  const MOODS = ['', 'sit', 'lie', 'happy']; let dogNext = 0, tagUntil = 0, tagT = 0;
  const boss = () => { if (!live) return true; const ids = live.peers().filter(o => o.kind === 'viewer' && (o.sameTab || o.presence?.n && !o.presence.lb)).map(o => o.peer).sort(); return !ids.length || ids[0] === myPeer; };
  const toca = () => { const c = byId.casinha, [a, b] = [[2, 0], [0, 2], [-1, 1], [1, -1]][c.giro || 0]; return Casa.free(c.x + a, c.y + b) ? [c.x + a, c.y + b] : c.use[0].slice(0, 2); }; // in front of the door of her house, whichever way it is turned
  function sendDog(x, y, mood = '', busy = 0, run = 0) { world.lani = [[x, y, mood, Date.now() + busy, run], Math.max(Date.now(), (world.lani?.[1] || 0) + 1)]; moveDog(); share(); }
  function moveDog(jump) {
    if (!Casa.free(...world.lani[0])) return Lugares.carregar(Casa.isle(world.lani[0][0])).then(ok => { if (ok) { adopt(Casa.isle(world.lani[0][0])); if (Casa.free(...world.lani[0])) moveDog(jump); } }); // she is in a place this page has not opened yet
    const [x, y, mood, , run] = world.lani[0], from = dog.route[0] || tileOf(dog), r = jump || document.hidden ? null : Casa.path(from[0], from[1], [[x, y]], ...heading(dog), true); dog.mood = ''; dog.run = run; const land = () => { dog.mood = mood; if (run === 1) dog.run = 2; };
    if (!jump && !document.hidden && isle(dog) !== Casa.isle(x)) { // stairs and doors: out of sight in one place, back in the next
      const legs = []; let at = [...from], h = heading(dog);
      for (let i = 0; i < 14 && Casa.isle(at[0]) !== Casa.isle(x); i++) { const e = entre(at, [x, y]), a = e && Casa.path(...at, [e[0]], ...h, true); if (!a) break; legs.push([at, ...a]); at = e[1]; h = [0, 0]; }
      const b = Casa.isle(at[0]) === Casa.isle(x) && Casa.path(...at, [[x, y]], 0, 0, true);
      if (b) { legs.push([at, ...b]); let longe = legs.reduce((q, l) => q + l.length, 0); if (longe > 55) { while (legs.length > 1 && longe - legs[0].length > 20) longe -= legs.shift().length; if (legs.length === 1) legs[0] = legs[0].slice(-22); } /* from the other end of town she knows a shortcut */ const run2 = () => { const l = legs.shift(); [dog.x, dog.y] = l[0]; dog.route = l; dog.done = legs.length ? run2 : land; }; run2(); return; }
    }
    if (!r) { dog.route = []; dog.x = dog.tx = x; dog.y = dog.ty = y; return land(); }
    if (!r.length && !dog.route.length) return land(); dog.route = [from, ...r]; dog.done = land;
  }
  const around = (x, y) => [[1, 0], [0, 1], [-1, 0], [0, -1]].filter(([a, b]) => Casa.can(x, y, a, b) && !Casa.isSoft(x + a, y + b)).map(([a, b]) => [x + a, y + b]);
  function dogLife() {
    const now = performance.now();
    if (tagUntil > now) {
      if (now < tagT) return; tagT = now + 400; const [x, y] = me.route.at(-1) || tileOf(), w = world.lani?.[0], far = p => Math.hypot(p.x - x, p.y - y), end = dog.route.at(-1) || tileOf(dog);
      if (far({ x: end[0], y: end[1] }) <= 2.3) { if (w && !dog.route.length && w[3] - Date.now() < 900) sendDog(...end, w[2] === 'sit' && Math.random() < .3 ? 'lie' : 'sit', 9000); return; } // close enough: rests by your side
      const s = around(x, y).filter(q => !crowded(...q)).sort((a, b) => gap2(dog, { x: a[0], y: a[1] }) - gap2(dog, { x: b[0], y: b[1] }))[0]; if (s) sendDog(...s, 'happy', 2500, far(dog) > 4 ? 3 : 0); return;
    }
    if (dog.route.length || now < dogNext || Date.now() < (world.lani?.[0][3] || 0) || !boss()) return;
    dogNext = now + 4000 + Math.random() * 7000; const [x, y] = tileOf(dog), w = Math.random();
    if (isle(dog) && w > .8) return sendDog(16, 11); // goes back down now and then
    if (w < .3 && dog.mood === '') return sendDog(x, y, w < .18 ? 'sit' : 'lie');
    for (let i = 0; i < 25; i++) { const a = x + Math.round((Math.random() - .5) * 20), b = y + Math.round((Math.random() - .5) * 16); if (Casa.free(a, b) && !Casa.isSoft(a, b) && !crowded(a, b) && Casa.path(x, y, [[a, b]], 0, 0, true)) return sendDog(a, b); }
  }
  // throws the ball; volta: where she may bring it back to
  function joga(alvo, volta) {
    dados.soma('bolas'); dados.soma('lanim', Math.hypot(alvo[0] - dog.x, alvo[1] - dog.y) * 2 * Dados.METRO); sendDog(...alvo, '', 12000, 1); say('Busca, Lani!');
    const t = setInterval(() => { if (world.lani[0][4] !== 1) return clearInterval(t); if (dog.run !== 2) return; clearInterval(t); const s = volta.find(q => Casa.free(...q)) || tileOf(dog); sendDog(...s, 'happy', 6000, 2); }, 150);
  }
  // from a chair: a spot in the same room, ahead when there is one, that she can reach and come back from
  function arremesso(volta) {
    if (!volta.length) return null; const { x, y } = me.seat, [fx, fy] = AHEAD[me.dir], z = Casa.zone(...volta[0]), l = [];
    for (let a = -7; a < 8; a++) for (let b = -7; b < 8; b++) { const d = Math.hypot(a, b); if (d < 2.5 || d > 7.5 || !Casa.free(x + a, y + b) || Casa.isSoft(x + a, y + b) || Casa.zone(x + a, y + b) !== z) continue; l.push([(a * fx + b * fy) / d / Math.hypot(fx, fy) * 6 + d + Math.random() * 2, [x + a, y + b]]); }
    l.sort((p, q) => q[0] - p[0]); return l.slice(0, 40).map(q => q[1]).find(q => { const r = Casa.path(...volta[0], [q], 0, 0, true); return r && r.length < 16; }) || null;
  }
  function dogOptions() {
    const by = (f, wait = 9000) => () => { tagUntil = 0; const [x, y] = dog.route[0] || tileOf(dog); sendDog(x, y, 'sit', wait); go(around(x, y), () => { face(me, x - me.x, y - me.y); f(x, y); }); };
    return [...missoes.lani().map(([t, f]) => [t, by((x, y) => { if (f()) sendDog(x, y, 'happy', 6000); })]),
      ['Fazer carinho', by((x, y) => { face(dog, me.x - dog.x, me.y - dog.y); sendDog(x, y, 'happy', 5000); dados.soma('carinhos'); say(pick(['Lani Catarina abanou o rabo!', 'Ganhou uma lambida.', 'Ela quer mais.'])); })],
      ['Jogar a bolinha', me.seat ? () => { tagUntil = 0; const b = Casa.beside(me.seat.x, me.seat.y), alvo = arremesso(b); if (!alvo) return say('Aqui está apertado para jogar a bolinha.'); joga(alvo, b); } : by(() => {
        // throws ahead of the character, or to the clearest side
        let best = []; for (const d of [me.dir, ...CLOCK]) { const [dx, dy] = AHEAD[d], way = []; let [x, y] = tileOf(); while (way.length < 7 && Casa.can(x, y, dx, dy)) way.push([x += dx, y += dy]); if (way.length > best.length + 1) { best = way; me.dir = d; } }
        if (best.length < 2) return say('Aqui está apertado para jogar a bolinha.'); joga(best.at(-1), around(...tileOf()));
      })],
      tagUntil > performance.now() ? ['Deixar passear', () => { tagUntil = 0; dogNext = 0; say('Pode ir passear, Lani Catarina!'); }] : ['Chamar para ficar perto', () => { heel(); say('Vem, Lani Catarina!'); }],
      ['Mandar sentar', () => { tagUntil = 0; sendDog(...(dog.route[0] || tileOf(dog)), 'sit', 15000); say('Senta! Boa menina.'); }],
      ['Mandar deitar', () => { tagUntil = 0; sendDog(...(dog.route[0] || tileOf(dog)), 'lie', 20000); say('Deitou.'); }]
    ];
  }
  // Talking to her in the chat: comandos.js understands "laaaniiii", "veeem", "senta, lani"... Once called she stays close until told otherwise
  let calledAt = -1e9;
  function heel() { tagUntil = performance.now() + 15 * 60000; tagT = 0; }
  function callDog(s) {
    const what = Chamado.entender(s, performance.now() - calledAt < 60000), stay = (m, ms) => sendDog(...(dog.route[0] || tileOf(dog)), m, ms); if (!what) return; calledAt = performance.now();
    if (what === 'vem') { if (gap2(dog, me) > 3) say(pick(['Lani Catarina ouviu e está vindo!', 'Lá vem ela, correndo!'])); return heel(); }
    if (what === 'carinho') { dados.soma('carinhos'); return stay('happy', 6000); }
    if (what === 'bola') return dogOptions().find(o => o[0] === 'Jogar a bolinha')[1]();
    tagUntil = 0; if (what === 'casa') sendDog(...toca(), 'lie', 40000); else if (what === 'deita') stay('lie', 20000); else if (what === 'senta') stay('sit', 15000); else { say('Lani Catarina foi passear.'); dogNext = 0; }
  }
  let cupT = 0; const menu = $('menu');
  function closeMenu() { if (menu.hidden) return; const had = menu.contains(document.activeElement); menu.hidden = true; if (had) $('palco').focus({ preventScroll: true }); }
  function use(it, p, x = innerWidth / 2, y = innerHeight / 2, keys) {
    menu.dataset.de = it.id; const list = options(it, p); if (list.length === 1) { closeMenu(); return list[0][1](); }
    const h = document.createElement('strong'); h.textContent = it.label;
    menu.replaceChildren(h, ...list.map(([t, f, active]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; if (active !== undefined) b.setAttribute('aria-pressed', !!active); b.onclick = () => { closeMenu(); f(); }; return b; }));
    if (it.id === 'vitrola') { const l = document.createElement('label'), r = document.createElement('input'); r.type = 'range'; r.id = 'volume'; r.min = 0; r.max = 100; r.value = disc.volume * 100; r.oninput = () => { disc.volume = r.value / 100; store.set('disco', disc.volume); }; l.append('Volume', r); menu.append(l); }
    menu.hidden = false; tip.hidden = true; menu.style.left = Math.max(8, Math.min(x + 6, innerWidth - menu.offsetWidth - 8)) + 'px'; menu.style.top = Math.max(8, Math.min(y + 6, innerHeight - menu.offsetHeight - 8)) + 'px'; if (keys) menu.querySelector('button').focus();
  }
  menu.addEventListener('keydown', e => { if (e.target.id === 'volume' && e.key !== 'Escape') return; const b = [...menu.querySelectorAll('button')], i = b.indexOf(document.activeElement); if (e.key === 'Escape') closeMenu(); else if (e.key === 'ArrowDown') b[(i + 1) % b.length].focus(); else if (e.key === 'ArrowUp') b[(i + b.length - 1) % b.length].focus(); else return; e.preventDefault(); });

  /* ---------- record player: heard up to 5 tiles away, in the open living space ---------- */
  // One AudioContext for the voices and the record player. Voice reaches people in the same space, up to Voz.ALCANCE tiles.
  const TEMA = { 0: 'casa', 1: 'andar', 2: 'rua', 3: 'biblioteca', ...Terras.TEMA };
  let trilha = null, ducked = false, channel = '', heardAt = 0;
  const OPEN = ['cozinha', 'jantar', 'estar'], space = p => { const z = Casa.zone(...tileOf(p)); return OPEN.includes(z) ? 'dentro' : z === 'garagem' ? 'frente' : z; };
  const gap = p => isle(p) > 3 && isle(p) === isle(me) && lugar()?.palco?.(p.x % UP, p.y, p) ? 1 : space(p) === space(me) ? Math.hypot(p.x - me.x, p.y - me.y) : Infinity;
  const listeners = () => [...folk.values()].filter(p => !p.mine && (gap(p) < Voz.ALCANCE || isle(me) > 3 && isle(p) === isle(me) && lugar()?.palco?.(me.x % UP, me.y, me))).length;
  const voz = Voz.criar({
    ouvintes: listeners, reserva: () => !!live && (live.sala ? [...folk.values()].some(p => !p.mine && !p.mudo && gap(p) < Voz.ALCANCE && live.naPonte(p.id)) : listeners() > 0), lote: a => live?.manda(a),
    fonte: id => { const p = folk.get(id); return p && !p.mine && !p.mudo ? { ganho: Voz.volume(gap(p)), lado: ((p.x - p.y) - (me.x - me.y)) / 8 } : null; },
    aviso: c => {
      if (c === 'sem-acesso') say('Seu acesso a este artefato só permite ouvir. Para falar, peça acesso de Colaborador.', 7000);
      if (c === 'canal' && voz.ligado) say('A voz deste cômodo não conectou. O resto continua funcionando.', 6000);
      micPaint(); share();
    },
    falando: id => { const p = id === null ? me : folk.get(id); if (!p || p.mudo) return; p.talkT = performance.now() + 700; if (id !== null && gap(p) < Voz.ALCANCE) heardAt = performance.now(); }
  });
  const wake = () => voz.acordar();
  // browsers only release sound after a gesture; any one will do
  ['pointerdown', 'keydown'].forEach(e => addEventListener(e, () => { if (voz.som?.state !== 'running') wake(); }, true));
  let micText = '';
  function micPaint() { const n = voz.ligado ? listeners() : 0, t = !voz.ligado ? '' : n ? n === 1 ? '1 pessoa ouve você' : n + ' pessoas ouvem você' : 'ninguém por perto ouve'; if (t === micText && $('bmic').getAttribute('aria-pressed') === String(voz.ligado)) return; micText = t; $('bmic').setAttribute('aria-pressed', voz.ligado); $('mic').hidden = !t; $('mictxt').textContent = 'Microfone ligado, ' + t; }
  let asking = false;
  async function toggleMic() {
    if (asking) return; if (voz.ligado) { voz.desligar(); return say('Microfone desligado.'); }
    asking = true;
    try { await voz.ligar(); store.set('mic', -1); say(live ? 'Microfone ligado. Só quem está perto, no mesmo ambiente, ouve você.' : 'Microfone ligado, mas você ainda está sem conexão com outras pessoas.', 6000); }
    catch (e) { if (toque && e?.name !== 'NotFoundError') { const q = document.createElement('p'); q.textContent = PELO_NAVEGADOR + ' Se já estiver no navegador, confira se o microfone está permitido para ' + (SITE ? 'este site.' : 'claude.ai.'); J.painel('Microfone bloqueado', q); } else say(e?.name === 'NotFoundError' ? 'Nenhum microfone foi encontrado neste aparelho.' : 'O microfone não foi liberado. Confira a permissão de microfone do navegador para ' + (SITE ? 'este site' : 'claude.ai') + ' e tente de novo.', 9000); }
    asking = false; micPaint(); share();
  }
  // asks for the microphone on the way in and lets it go at once: it only opens for real with the button.
  // The first yes, the one Claude asks for, reloads the page and still counts as a refusal here; the browser asks on the next try.
  // casa.mic = refusals in a row, -1 once it worked; after two, only the button asks
  const toque = matchMedia('(pointer:coarse)').matches, SITE = !!window.claude?.site, PELO_NAVEGADOR = SITE ? 'O navegador não liberou o microfone. Se você abriu o link dentro de outro aplicativo, abra no Chrome ou no Safari.' : 'O aplicativo do Claude no celular não libera o microfone. Para falar, abra o link do jogo no navegador, como Chrome ou Safari.';
  const podeMic = () => !!navigator.mediaDevices?.getUserMedia && store.get('mic', 0) < 2;
  async function pedeMic() { // 'sim', 'nao' or 'bloqueado' (refused before anybody could have answered)
    if (asking || voz.ligado || !podeMic()) return ''; asking = true; const t = performance.now(), n = Math.max(0, store.get('mic', 0)); store.set('mic.pediu', Date.now());
    try { (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach(q => q.stop()); store.set('mic', -1); return 'sim'; }
    catch (e) { if (e?.name === 'NotAllowedError') store.set('mic', n + 1); const ja = performance.now() - t < 350; if (ja) store.set('mic.pediu', 0); return ja ? 'bloqueado' : 'nao'; }
    finally { asking = false; }
  }
  function voice() { if (me.afk && (me.afk !== onde() || me.free || me.route.length || doing(me))) afk(false); const c = space(me); if (live?.sala && c !== channel) { channel = c; voz.sala(live.sala, c); } voz.atualizar(); if (voz.ligado) micPaint(); folk.forEach(p => { const v = (p.talkT || 0) > performance.now(); if (v !== p.talking) { p.talking = v; p.nm.classList.toggle('fala', v); p.vz.hidden = !v; } }); }
  const disc = Caixa.criar({ som: () => voz.som, faixas: DISCS, erro: () => say('Essa música não tocou neste navegador.') }); disc.volume = store.get('disco', .8);
  const discLight = () => { on.vitrola = disc.estado.on ? disc.estado.m : false; };
  function playDisc(id) {
    if (id === null) { disc.desligar(); say('Disco guardado.'); } else { wake(); disc.ligar(id); say('Na agulha: ' + disc.nome() + '.'); }
    discLight(); share();
  }
  function hear() {
    const d = byId.vitrola, open = ['cozinha', 'jantar', 'estar'].includes(Casa.zone(...tileOf())), dist = open ? Math.hypot(me.x - d.x, me.y - d.y) : Infinity;
    disc.atualizar(dist, ((d.x - d.y) - (me.x - me.y)) / 8); if (trilha) { trilha.lugar(icy(me) ? 'patinacao' : TEMA[isle(me)] || isle(me) === 42 && 'arvore' || Lugares.por[isle(me)]?.id || 'rua'); trilha.calar(disc.tocando && Caixa.volume(dist) * disc.volume > .02, 'disco'); const low = performance.now() - heardAt < 1500; if (low !== ducked) { ducked = low; trilha.abaixar(low); } }
  }
  const BOOKS = ['“O gato leu a planta inteira e escolheu a única caixa de papelão.”', '“Capítulo 1: toda casa começa por alguém arrastando um sofá.”', '“Receita da vó: farinha até dar o ponto. O ponto não foi informado.”', '“Quem acende a churrasqueira vira o dono da conversa.”'];



  /* ---------- text over the scene ---------- */
  function tag(p) {
    p.el = document.createElement('div'); p.st = document.createElement('div'); p.nm = document.createElement('div'); p.el.className = p.mine ? 'quem eu' : 'quem'; p.st.className = 'pilha'; p.nm.className = 'nome'; p.nm.textContent = p.name; p.nm.hidden = !p.name; p.vz = document.createElement('div'); p.vz.className = 'ondas'; p.vz.hidden = true; p.vz.setAttribute('role', 'img'); p.vz.setAttribute('aria-label', 'falando no microfone'); for (let i = 0; i < 5; i++) p.vz.append(document.createElement('i')); p.st.append(p.vz, p.nm); p.el.append(p.st); $('nomes').append(p.el);
  }
  const npcTag = p => { tag(p); p.el.classList.add('morador'); p.el.hidden = true; }; tag(me); npcs.forEach(npcTag);
  function bubble(p, t, ms, cls = '') { const b = document.createElement('div'); b.className = 'balao ' + cls; b.textContent = t; if (cls === 'nota') p.st.querySelector('.nota')?.remove(); p.st.insertBefore(b, p.vz); while (p.st.querySelectorAll('.balao').length > 3) p.st.firstChild.remove(); setTimeout(() => b.remove(), ms); }
  // notes about objects are only for the person playing; chat goes to everyone
  const say = (t, ms = 3600) => bubble(me, t, ms, 'nota');

  /* ---------- live: other people, chat and shared objects. Everything that arrives is untrusted and gets checked ---------- */
  const SHARED = { tv: ['futebol', 'desenho', 'pititico', 'praia'] }; ['fogao', 'ilha', 'torre', 'aparador', 'abajur', 'cuba', 'lavadora', 'churrasq', 'fogo', 'carro', 'abS1', 'abS2', 'abM1', 'abM2', 'ab21', 'ab22', 'chS', 'chM', 'chSo', 'piaS', 'piaM', 'piaSo', 'lareira'].forEach(k => { SHARED[k] = [true]; });
  const HOME = {}; // which island a shared object of lugares/ belongs to
  const DIRS = ['se', 'sw', 'nw', 'ne', 'e', 's', 'w', 'n'], world = {}, CUPS = ['#bfe6f2', '#f2a03c', '#a8562c', '#cfe08a', '#f6d98a', '#f08bb4', '#eef6e0', ...Comidas.TIPOS];
  const text = (v, n) => Array.from(typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ').trim() : '').slice(0, n).join('');
  const seatAt = (x, y, lie) => { for (const i of Casa.ITEMS) for (const s of (lie ? i.lie : i.seats) || []) if (s.x === x && s.y === y) return s; return null; };
  let missoes = { opcoes: () => [], lani: () => [], coisas: () => [], passo() {}, sinal: () => '' }, news = null, match = null, myAct = ['', '', 0], live = null, state = 'wait', msgs = [], msgId = 0, dest = null;
  function share(to) {
    if (to) dest = [Math.round(to[0]), Math.round(to[1])]; if (!live) return; if (fase()) return naEntrada(); const [x, y] = dest || tileOf(), e = { ...disc.estado };
    live.presence({ lb: 0, n: me.name, l: { ...me.look, name: '' }, x, y, d: DIRS.indexOf(me.dir), s: me.seat ? me.seat.lie ? 2 : 1 : 0, c: CUPS.indexOf(me.cup), mq: me.mao ? Math.ceil(me.mao.q * 20) : undefined, m: msgs, z: me.pose || undefined, u: J.vivo(), o: Object.fromEntries(Object.entries(world).filter(([q]) => q === 'lani' || !HOME[q] || HOME[q] === isle(me))), k: e, w: talkLog.podeGravar ? 1 : 0, af: me.afk ? 1 : undefined, zp: me.zap ? 1 : undefined, tr: Carreira.cracha, v: voz.ligado ? 1 : 0, a: myAct, j: match, ...namoro.campos }).catch(() => {});
  }
  function hearWorld(q) {
    let changed = false; const o = q.o && typeof q.o === 'object' ? q.o : {};
    for (const id in SHARED) { const e = Object.hasOwn(o, id) && o[id]; if (!Array.isArray(e) || !Number.isFinite(e[1]) || e[1] > Date.now() + 60000 || e[1] <= (world[id]?.[1] || 0)) continue; if (typeof SHARED[id] === 'function' ? !SHARED[id](e[0]) : e[0] !== false && !SHARED[id].includes(e[0])) continue; world[id] = [e[0], e[1]]; on[id] = e[0]; changed = true; }
    { const e = Object.hasOwn(o, 'lani') && o.lani; if (Array.isArray(e) && Array.isArray(e[0]) && Number.isFinite(e[1]) && e[1] <= Date.now() + 60000 && e[1] > (world.lani?.[1] || 0)) { const [x, y, m, b, r] = e[0]; if (Number.isInteger(x) && Number.isInteger(y) && (Casa.free(x, y) || distant(x)) && MOODS.includes(m) && Number.isFinite(b) && [0, 1, 2, 3].includes(r)) { const first = !world.lani; world.lani = [[x, y, m, Math.min(b, Date.now() + 60000), r], e[1]]; if (tagUntil && Math.hypot(x - me.x, y - me.y) > 3) tagUntil = 0; /* somebody else called her last */ moveDog(first); changed = true; } } }
    if (disc.receber(q.k)) { discLight(); changed = true; } if (changed) { bakeDark(); share(); }
  }
  // /afk: the character sits down and sleeps until the person types it again or moves
  const onde = () => [...tileOf(), !!me.seat].join();
  function afk(v) { if (v && (me.route.length || climbing && climbing !== 'lugar')) return void setTimeout(() => !me.afk && afk(true), 400); me.afk = v && onde(); afkTag(me); share(); say(v ? 'Zzz… Digite /afk de novo ou ande para acordar.' : 'Acordei!', v ? 5000 : 2500); }
  function afkTag(p) { const v = !!p.afk; p.nm.classList.toggle('afk', v); if (v && !p.zz) { p.zz = document.createElement('div'); p.zz.className = 'zzz'; p.zz.setAttribute('aria-hidden', 'true'); 'zzz'.split('').forEach(z => { const i = document.createElement('i'); i.textContent = z; p.zz.append(i); }); p.st.insertBefore(p.zz, p.vz); } if (p.zz) p.zz.hidden = !v; }
  const myPace = Segura.ritmo(6, 1e4);
  function hearChat(p, m) {
    const list = (Array.isArray(m) ? m : []).filter(o => o && Number.isInteger(o.i) && typeof o.s === 'string').slice(-3);
    if (p.heard === undefined) p.heard = Math.max(0, ...list.filter(o => !(Math.abs(Date.now() - o.t) < 5000)).map(o => o.i));
    list.forEach(o => { if (o.i > p.heard) { p.heard = o.i; const s = text(o.s, 160); if (s && (p.falas ||= Segura.ritmo(6, 1e4))()) talk(p, s, o.i, !p.last?.w && Conversa.eleita(live.peers())); } });
  }
  const distant = x => { const n = Casa.isle(x); return n > 3 && !!Lugares.por[n] && !Casa.PLACES[n]; }; // a place that exists but was not loaded here
  // somebody walking with the arrows crosses tiles corner to corner
  function diagonal([a, b], x, y) { const n = Math.abs(x - a), dx = Math.sign(x - a), dy = Math.sign(y - b), out = []; if (!n || n > 3 || n !== Math.abs(y - b)) return null; for (let i = 0; i < n; i++) { if (!Casa.can(a, b, dx, dy)) return null; out.push([a += dx, b += dy]); } return out; }
  function follow(p, x, y, sit) {
    if (distant(x)) { p.route = []; p.seat = null; p.goal = null; p.x = p.tx = x; p.y = p.ty = y; return; }
    const s = sit ? seatAt(x, y, sit === 2) : null; if (!s && !Casa.free(x, y)) return; if (p.goal && p.goal[0] === x && p.goal[1] === y && p.sitting === s) return;
    { const a = isle(p), b = Casa.isle(x); if (p.goal && a !== b && MUNDO[a] && MUNDO[b] && !s && !document.hidden) { const [u, v] = desvio(a, b); if (Math.hypot(p.x + u - x, p.y + v - y) < 6) { p.goal = [x, y]; p.sitting = null; p.seat = null; p.x += u; p.y += v; if (Casa.isle(Math.round(p.x)) !== b) p.x = Math.max(b * UP - .49, p.x); p.route = [[x, y]]; p.done = () => { if (p.endDir) p.dir = p.endDir; }; return; } } }
    const fresh = !p.goal; p.goal = [x, y]; p.sitting = s; const ends = s ? Casa.beside(x, y) : [[x, y]];
    const land = () => { if (s) place(p, s); else if (p.endDir) p.dir = p.endDir; };
    if (fresh || document.hidden) { p.route = []; p.seat = null; p.x = p.tx = x; p.y = p.ty = y; land(); p.hop = 1; return; }
    const from = p.seat ? nearest(Casa.beside(p.seat.x, p.seat.y).map(([a, b]) => ({ x: a, y: b })), { x, y }) : null, a = from ? [from.x, from.y] : p.route[0] || tileOf(p), r = !s && diagonal(a, x, y) || Casa.path(a[0], a[1], ends, ...heading(p));
    if (!r) { p.route = []; p.seat = null; p.x = x; p.y = y; return land(); }
    p.route = [a, ...r]; p.seat = null; p.done = land;
  }
  function leave(id) { const p = folk.get(id); if (p && !p.mine) { try { if (isle(p) === isle(me)) lugar()?.recebe?.(J, { id: p.id, nome: p.name, look: p.look, dados: null, saiu: true }); } catch (e) { console.warn(e); } voz.saiu(id); p.el.remove(); folk.delete(id); } }
  // nobody can pass for somebody who is already here, for a neighbour or for the game itself
  function nameFor(v, p) {
    const n = text(v, 40).replace(/\(.*?\)|[:<>]/g, '').replace(/\s+/g, ' ').trim(), base = Array.from(Segura.texto(n, talkLog.filtro)).slice(0, 16).join('') || 'Visitante', key = s => Chamado.limpar(s).replace(/ /g, ''), used = new Set([...folk.values()].filter(o => o !== p).map(o => key(o.name)).concat(npcs.map(o => key(o.name)), 'claude', 'sistema', 'tamoai')); used.delete('');
    if (!used.has(key(base))) return base; const all = new Set([...folk.values()].filter(o => o !== p).map(o => o.name)); if (p?.name?.startsWith(base + ' (') && !all.has(p.name)) return p.name; let i = 2; while (all.has(`${base} (${i})`)) i++; return `${base} (${i})`;
  }
  // the entrance: people still on the cover (1), making their character (2) or trying the alpha (3). They have no place in the house yet
  const entrada = new Map(), NA_ENTRADA = ['', 'na tela de início', 'montando o personagem', 'no alpha, passeando']; let entradaK = '';
  const fase = () => window.Alfa?.aberto ? 3 : cover ? 1 : me.name ? 0 : 2;
  function naEntrada() { const l = Avatar.clean(dlg.open && !$('p-eu').hidden ? ed.look() : me.look), o = { lb: fase(), n: me.name || '', l: { ...l, name: '' } }, k = JSON.stringify(o); entradaK = k; live.presence(o).catch(() => {}); }
  setInterval(() => { if (!live || !fase() || document.hidden) return; const l = Avatar.clean(dlg.open && !$('p-eu').hidden ? ed.look() : me.look); if (JSON.stringify({ lb: fase(), n: me.name || '', l: { ...l, name: '' } }) !== entradaK) naEntrada(); }, 2000);
  function onPeople(ch) {
    ch.left.forEach(o => { entrada.delete(o.peer);  const p = folk.get(o.peer); if (p) { talkLog.aviso(p.name + ' saiu'); leave(o.peer); } });
    const mine = ch.peers.find(o => o.sameTab); if (mine) myPeer = mine.peer;
    ch.peers.forEach(o => { try { // one page sending nonsense must not stop the others from arriving
      if (o.sameTab || o.kind !== 'viewer') return; let p = folk.get(o.peer); if (p && p.raw === o.presence) return;
      const q = Segura.dados(o.presence); if (q && [1, 2, 3].includes(q.lb)) { if (p) leave(o.peer); if (entrada.has(o.peer) || entrada.size < 30) entrada.set(o.peer, { fase: q.lb, name: typeof q.n === 'string' && q.n.trim() ? nameFor(q.n) : '', look: Avatar.clean(q.l) }); return; } entrada.delete(o.peer);
      if (!q || typeof q.n !== 'string' || !Number.isInteger(q.x) || !Number.isInteger(q.y) || Math.abs(q.x) >= 2e4 || Math.abs(q.y) > 200) return;
      const name = nameFor(q.n, p);
      if (!p) { if (folk.size >= 60) return; p = person({ id: o.peer, name }); tag(p); folk.set(o.peer, p); talkLog.aviso(name + ' entrou'); }
      p.raw = o.presence; p.last = q; p.name = name; p.nm.textContent = name; p.nm.hidden = false; p.nm.classList.toggle('mic', q.v === 1); p.look = Avatar.clean(q.l); p.cup = CUPS[q.c] || null; mao.nivel(p, p.cup, q.mq); p.endDir = DIRS[q.d] || 'se'; p.pose = text(q.z, 24); p.afk = q.af === 1; p.zap = q.zp === 1; afkTag(p); { const t = q.u?.t; if (Array.isArray(t) && Number.isFinite(t[1]) && t[1] > (p.newsT || 0) && Math.abs(Date.now() - t[1]) < 8000) { p.newsT = t[1]; if (isle(p) === isle(me)) !p.mudo && bubble(p, Segura.texto(text(t[0], 80), talkLog.filtro), 4500); } const aqui = !!q.u && q.u.i === isle(me), parou = p.jogava && !aqui; p.jogava = aqui; /* closed the game or left: the others must know */ if (aqui || parou) queueMicrotask(() => { try { lugar()?.recebe?.(J, { id: p.id, nome: p.name, look: p.look, dados: aqui ? q.u.d ?? null : null }); } catch (e) { console.warn('dados recusados', e); } }); }
      if (!p.mudo && (p.gestos ||= Segura.ritmo(20, 1e4))()) hearAct(p, q.a); p.mh = typeof q.mh === 'string' ? q.mh : null; namoro.ouve(p); follow(p, q.x, q.y, q.s === 1 || q.s === 2 ? q.s : 0); if (!p.route.length && !p.seat) p.dir = p.endDir; hearChat(p, q.m); if (!p.mudo && (p.mexe ||= Segura.ritmo(60, 1e4))()) hearWorld(q);
    } catch (e) { console.warn('presença recusada', e); } });
    count();
  }
  function count() { const n = folk.size; whoIsIn(); $('gente').className = state; $('gtxt').textContent = state === 'wait' ? 'Conectando…' : state === 'off' ? 'Sem conexão' : state === 'down' ? 'Reconectando…' : n + ' online' + (entrada.size ? ' +' + entrada.size : ''); $('placa').setAttribute('aria-label', 'Quem está online: ' + n + (entrada.size ? ', e ' + entrada.size + ' na entrada' : '')); Tela.pinta(); if (dlg.open && !$('p-online').hidden) peopleList(); }
  const talkLog = Conversa.criar({ lista: $('linhas'), nota: $('notaconversa'), limpar: $('limpar') }); talkLog.aoMudar = () => share(); talkLog.calado = id => !!folk.get(id)?.mudo;
  const EMOJI = /^(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f|\s){1,12}$/u;
  function talk(p, t, i, save) { if (p.mudo) return; if (p.mine) dados.soma('msgs'); bubble(p, Segura.texto(t, talkLog.filtro), 8000, EMOJI.test(t) ? 'grande' : ''); talkLog.nova({ id: (p.mine ? myPeer : p.id) + '-' + i, nome: p.name, texto: t, minha: p.mine, gravo: save }); if (!p.mine && janela.hidden) { novas++; pintaConv(); } if (!p.mine) mesas.forEach(m => m.fala(p, Segura.texto(t, talkLog.filtro))); }
  // why there is no live connection, in words the player can send back
  let motivo = ''; async function porque(c) {
    const u = await window.claude?.use?.('user').catch(() => null), id = u && await u.id(), edita = u && await u.canEdit(), grava = u && await u.can('data.write');
    if (SITE) { motivo = `A conexão falhou. Recarregue a página. (código: ${c})`; if (dlg.open && !$('p-online').hidden) peopleList(); return; }
    motivo = (c === 'revoked' ? 'O acesso mudou enquanto o jogo estava aberto. Feche e abra o link de novo.' : !id && !edita ? 'O Claude não reconheceu a sua conta aqui. Entre em claude.ai com o e-mail convidado e abra o link de novo.' : !edita ? 'A sua conta foi reconhecida, mas sem permissão de Editor. Peça ao dono para mudar o convite para Editor.' : 'A conexão falhou. Feche o jogo e abra de novo.') + ` (código: ${c}, conta ${id ? 'sim' : 'não'}, editor ${edita ? 'sim' : 'não'}, grava ${grava === null || !u ? '?' : grava ? 'sim' : 'não'})`;
    if (dlg.open && !$('p-online').hidden) peopleList();
  }
  async function connect() {
    const usa = n => Promise.resolve(window.claude?.use?.(n)).catch(() => null), sala = usa('room'), banco = usa('db'); let r = await Promise.race([sala, new Promise(ok => setTimeout(ok, 9000, 0))]), t = 0;
    const db = await Promise.race([banco, new Promise(ok => setTimeout(ok, r ? 1500 : 9000, null))]), p = Ponte.criar({ banco: db });
    if (!r && !db) { state = 'off'; count(); porque('sem-sala'); r = await sala; if (!r) return; } // the answer can take more than a minute
    const fail = e => { if (!live) return; porque(e?.code || 'desconhecido'); state = 'off'; live = null; voz.sala(null); [...folk.keys()].forEach(leave); entrada.clear(); count(); };
    if (r) p.entra(r); else { porque('sem-sala'); sala.then(q => { if (q && live === p) { channel = null; p.entra(q); } }); } live = p;
    p.onVoz((id, a) => { const q = folk.get(id); if (q && !q.mudo) voz.receber(id, a); }); p.onPeers(onPeople, fail); p.onConnection(ok => { clearTimeout(t); if (ok) { state = 'on'; count(); share(); } else if (state === 'on') t = setTimeout(() => { state = 'down'; count(); }, 2000); }); share();
    setTimeout(() => { if (live === p && state === 'wait') { state = 'off'; count(); } }, 15000);
  }
  const here = () => climbing === true && !isle(me) ? 'estar' : Casa.zone(Math.round(me.x), Math.round(me.y)); // the stairs belong to the living room
  function room() { const Z = Casa.ZONES[here()]; if ($('comodo').textContent !== Z[0]) { $('comodo').textContent = Z[0]; $('area').textContent = Z[1]; } }

  /* ---------- panels ---------- */
  const dlg = $('painel');
  // what changed: 'viu' is the last version this device was told about; somebody who never played has nothing to catch up on
  const vista = store.get('viu', '') || (store.get('eu', null) ? '' : VERSAO); let temNova = Novidades.tem(vista); if (!temNova) store.set('viu', VERSAO);
  const viNovidades = () => { temNova = false; store.set('viu', VERSAO); $('novidade').hidden = true; };
  function veNovidades(aoFechar) { viNovidades(); J.painel('O que há de novo', Novidades.painel(vista), { aoFechar }); }
  function avisaNovidades() {
    if (!temNova) return; $('novidade').hidden = false; $('novtexto').textContent = 'O jogo mudou! Versão ' + VERSAO + ': ' + Novidades.LISTA[0][2] + '.';
    $('novver').onclick = () => veNovidades(); $('novfecha').onclick = viNovidades; setTimeout(() => { if (!$('novidade').hidden) viNovidades(); }, 30000);
  }
  function panel(k) {
    const T = { notes: 'Bloco de notas', plan: 'Mapa', eu: 'Seu personagem', livro: '', onibus: 'Para onde vamos?', online: 'Quem está online', lugar: '' }[k]; if (k === 'onibus') busList(); if (k === 'online') peopleList(); $('ptitulo').textContent = T; dlg.classList.toggle('eu', k === 'eu'); ['notes', 'plan', 'eu', 'livro', 'onibus', 'online', 'lugar'].forEach(q => { $('p-' + q).hidden = q !== k; });
    if (k === 'notes') { on.mesaE = true; $('notas').value = store.get('notas', ''); } if (!dlg.open) dlg.showModal(); ancora(); dlg.classList.toggle('largo', k === 'plan'); if (k === 'plan') { planOf = 'mundo'; abrePlano(); } if (k === 'notes') $('notas').focus();
  }
  // who is here and where; opened by the plate in the corner
  const eRua = n => !!Casa.PLACES[n]?.rua, whereIs = p => { const n = isle(p); if (n > 3 && !eRua(n)) return Lugares.por[n]?.nome || 'Rua'; const z = Casa.ZONES[Casa.zone(...tileOf(p))]; return (n < 2 ? 'Casa, ' : '') + (z ? n < 2 ? z[0].toLowerCase().replace('da criança', 'Família 3').replace('fam2 e fam1', 'Principal') : z[0] : 'rua'); };
  let listed = '';
  function peopleList(force = true) {
    const l = [...folk.values()].sort((a, b) => b.mine - a.mine), k = l.map(p => p.id + p.name + whereIs(p) + p.last?.v + p.last?.tr + p.mudo + !!p.afk).join('|') + [...entrada.values()].map(p => p.name + p.fase + JSON.stringify(p.look)).join('|'); if (!force && k === listed) return; listed = k; const ul = document.createElement('ul'), note = document.createElement('p');
    l.forEach(p => { const li = document.createElement('li'), c = document.createElement('canvas'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); c.width = c.height = 44; Avatar.draw(c.getContext('2d'), p.look, { x: 22, topo: 7, dir: 's', pose: 'stand' }); b.textContent = (p.name || 'Sem apelido') + (p.mine ? ' (você)' : ''); s.textContent = (q => q ? q + ', ' : '')(Carreira.deQuem(p.last?.tr, p.look)) + whereIs(p) + (p.afk ? ', dormindo (AFK)' : '') + ((p.mine ? voz.ligado : p.last?.v === 1) ? ', microfone ligado' : '') + (p.mudo ? ', silenciado por você' : ''); d.append(b, s); li.append(c, d);
      if (!p.mine) { const go2 = document.createElement('button'); go2.type = 'button'; go2.textContent = 'Ir até lá'; go2.onclick = () => { dlg.close(); goTo(p); }; const mute = document.createElement('button'); mute.type = 'button'; mute.textContent = p.mudo ? 'Ouvir de novo' : 'Silenciar'; mute.setAttribute('aria-pressed', !!p.mudo); mute.onclick = () => { p.mudo = !p.mudo; p.el.classList.toggle('mudo', p.mudo); if (p.mudo) p.st.querySelectorAll('.balao').forEach(b => b.remove()); peopleList(); }; li.append(go2, mute); } ul.append(li); });
    const vem = document.createElement('ul'), tit = document.createElement('h3'); tit.textContent = 'Na entrada'; tit.hidden = vem.hidden = !entrada.size;
    entrada.forEach(p => { const li = document.createElement('li'), c = document.createElement('canvas'), d = document.createElement('div'), b = document.createElement('b'), s = document.createElement('span'); c.width = c.height = 44; Avatar.draw(c.getContext('2d'), p.look, { x: 22, topo: 7, dir: 's', pose: 'stand' }); b.textContent = p.name || 'Alguém sem apelido ainda'; s.textContent = NA_ENTRADA[p.fase]; d.append(b, s); li.append(c, d); vem.append(li); });
    note.textContent = state === 'on' ? (l.length < 2 ? entrada.size ? 'Dentro do jogo, só você por enquanto.' : 'Só você por enquanto.' : '') + (live && !live.sala ? ' Você entrou pelo caminho reserva: dá para conversar e brincar junto, com um segundinho de atraso. A voz também passa, uns dois segundos depois.' : '') : 'Sem conexão ao vivo agora: a lista mostra só você. ' + motivo; $('p-online').replaceChildren(ul, tit, vem, note);
  }
  function goTo(p) { if (!folk.has(p.id)) return say(p.name + ' já saiu.'); const [x, y] = tileOf(p), l = () => { const s = [[x + 1, y], [x, y + 1], [x - 1, y], [x, y - 1]].filter(([a, b]) => Casa.free(a, b)); return s.length ? s : Casa.beside(x, y); }; if (isle(p) === isle(me)) return go(l()); prontifica(isle(p)).then(ok => { const q = ok && l()[0]; if (q) teleporta(...q, 'se', 'Você chegou perto de ' + p.name + '!'); else say('Não dá para chegar lá agora.'); }); }
  // the plate opens a short list; the complete one, with Silenciar, is one more tap away
  Tela.criar({ pode: () => me.name && !cover, tudo: () => panel('online'), vai: p => goTo(p), gente: () => ({ l: [...folk.values()].sort((a, b) => b.mine - a.mine).map(p => ({ nome: p.name || 'Sem apelido', onde: whereIs(p) + (p.afk ? ', AFK' : ''), look: p.look, eu: p.mine, vai: p })), entrada: [...entrada.values()].map(p => p.name || 'alguém'), nota: state === 'on' ? '' : 'Sem conexão ao vivo agora.' }) });
  setInterval(() => { Tela.pinta(); if (dlg.open && !$('p-online').hidden) peopleList(false); }, 1000);
  dlg.addEventListener('close', () => { if (dlg.open) return; ancora(); semNome(); on.mesaE = false; ed.fechar(); J.fechou(); }); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  $('fechar').onclick = () => dlg.close();
  $('notas').oninput = e => store.set('notas', e.target.value);
  // floor plan drawn
  let planOf = 'mundo'; const planN = () => planOf, TABS = ['mundo', 'terreo', 'superior', 'aqui'];
  function planColor(x, y, planOf = planN()) {
    if (planOf > 1) { const L = Casa.PLACES[planOf], [a, b, c, d] = L.rect; return x < a || y < b || x >= c || y >= d ? '#5d6f66' : L.floor(x, y); }
    return planOf ? (x < 2 || y < 3 || x >= 32 || y >= 17 ? '#5d6f66' : Casa.floorUp(x, y) || (x > 24 ? '#8a4a2e' : '#3a404a')) : Casa.floorColor(x, y);
  }
  const planLen = () => Math.max(40, Casa.PLACES[planOf]?.rect[2] || 0);
  function drawPlan() {
    const c = $('mapa'), q = c.getContext('2d'), N = planLen(), k = N > 40 ? 9 : 12, o = planOf * UP, mine = v => Casa.isle(v) === planOf; c.width = 20 * k + 4; c.height = N * k + 4; q.fillStyle = '#23262e'; q.fillRect(0, 0, c.width, c.height);
    for (let x = 0; x < N; x += .25) for (let y = 0; y < 20; y += .25) { q.fillStyle = planColor(x + .12, y + .12); q.fillRect(2 + (19.75 - y) * k, 2 + x * k, k / 4, k / 4); }
    q.fillStyle = 'rgba(35,38,46,.55)'; Casa.ITEMS.forEach(i => { if (!i.noSolid && mine(i.x)) q.fillRect(2 + (20 - i.y - i.d) * k + 1, 2 + (i.x - o) * k + 1, i.d * k - 2, i.w * k - 2); });
    q.fillStyle = '#23262e'; Casa.WALLS.forEach(w => { if (Casa.wallIsle(w) !== planOf) return; const thin = w.rail ? 2 : 4; for (let t = w.a; t < w.b; t++) if (!(w.doors || []).includes(t)) w.ax === 'Y' ? q.fillRect(2 + (20 - w.c) * k - 2, 2 + (t - o) * k - 2, thin, k + 4) : q.fillRect(2 + (19 - t) * k - 2, 2 + (w.c - o) * k - 2, k + 4, thin); });
    if (isle(me) === planOf) { const at = [2 + (19.5 - me.y) * k, 2 + (me.x - o + .5) * k]; q.fillStyle = '#ffffff'; q.beginPath(); q.arc(...at, 8, 0, 7); q.fill(); q.fillStyle = '#c4562f'; q.beginPath(); q.arc(...at, 5.5, 0, 7); q.fill(); }
    $('lugares').replaceChildren(...Object.values(Casa.ZONES).filter(z => z[2] && mine(z[2][0])).map(z => { const b = document.createElement('button'); b.type = 'button'; b.append(z[0]); b.onclick = () => { dlg.close(); teleporta(...z[2]); }; return b; }));
  }
  // the whole world in one picture (mapa.webp, made from the game itself); a touch on a name takes you there at once
  const FOTO = new Image(); FOTO.src = 'mapa.webp';
  const CENTRO = [[0, Casa.LAR.nome], [2, 'Pracinha'], [3, 'Biblioteca'], [6, 'Rua das Delícias'], [7, 'Avenida da Diversão']], NATUREZA = Terras.PECAS.filter(n => !Casa.PLACES[n].calada).map(n => [n, Casa.PLACES[n].nome]);
  const PINO = { 0: [Terras.MUNDO[91][0] + 6, -4], 91: [-98, -5], 88: [-58, -5], 85: [-50, -22], 86: [52, -42], 94: [60, -44], 84: [62, -34], 95: [54, -31], 2: [31, 13], 6: [128, 12], 7: [-13, -7], 53: [14, -53], 54: [130, -51], 55: [71, -12], 56: [163, -11], 57: [34, -33], 13: [18, 27], 14: [84, 30], 40: [106, -35], 42: [95, -29], 51: [16, 47], 52: [100, 47] }, pino = n => PINO[n] || (MUNDO[n] ? [MUNDO[n][0] + MUNDO[n][2] / 2, MUNDO[n][1] + 10] : n === 3 ? [16.5, 1] : noMundo(n * UP + 5, 5).map((v, i) => v - i * 3)), pinos = () => [...CENTRO, ...Lugares.LISTA.filter(l => l.pronto || l.senha).map(l => [l.n, l.nome]), ...NATUREZA];
  const vaiPara = n => { dlg.close(); if (climbing) return; ride(n); }, botao = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = f; return b; };
  function drawWorld() {
    const l = $('mundi'), alvo = (el, X, Y) => { const [u, v] = Terras.naFoto(X, Y); el.style.left = u * 100 + '%'; el.style.top = v * 100 + '%'; return el; }, eu = noMundo(me.x, me.y), im = FOTO.cloneNode(); im.alt = ''; im.draggable = false;
    const dot = (p, c, t) => { const d = document.createElement('i'); d.className = c; d.title = t; return alvo(d, ...noMundo(p.x, p.y)); };
    l.replaceChildren(im, ...pinos().map(([n, t]) => { const b = botao(t, () => vaiPara(n)), k = MUNDO[n] || n < 2 ? '' : 'porta'; b.className = k; b.setAttribute('aria-label', 'Ir para ' + t); return alvo(b, ...pino(n)); }), ...[...folk.values()].filter(p => !p.mine).map(p => dot(p, 'outro', p.name)), dot(me, 'eu', 'Você'));
    const c = l.parentElement, [u, v] = Terras.naFoto(...eu); requestAnimationFrame(() => { c.scrollLeft = u * l.offsetWidth - c.clientWidth / 2; c.scrollTop = v * l.offsetHeight - c.clientHeight / 2; });
    $('destinos').replaceChildren(...busGroups());
  }
  const abrePlano = () => { const w = planOf === 'mundo', n = isle(me); $('aqui').hidden = n < 3 || !!MUNDO[n]; $('aqui').textContent = Lugares.por[n]?.nome || Casa.PLACES[n]?.nome || 'Biblioteca'; $('mundiv').hidden = $('destinos').hidden = !w; $('plantav').hidden = w; TABS.forEach((id, i) => $(id).setAttribute('aria-pressed', ['mundo', 0, 1, n][i] === planOf)); w ? drawWorld() : drawPlan(); };
  TABS.forEach((id, i) => { $(id).onclick = () => { planOf = ['mundo', 0, 1, isle(me)][i]; abrePlano(); }; });
  $('mapa').onclick = e => { const r = e.target.getBoundingClientRect(), x = Math.floor((e.clientY - r.top) / r.height * planLen()) + planOf * UP, y = 19 - Math.floor((e.clientX - r.left) / r.width * 20); dlg.close(); if (Casa.free(x, y)) teleporta(x, y); else if (isle(me) === planOf) toward(x, y); };
  const groups = () => [...new Set(Lugares.LISTA.filter(l => l.pronto).map(l => l.grupo))].map(g => [g, Lugares.LISTA.filter(l => l.pronto && l.grupo === g).map(l => [l.n, l.nome])]);
  const busGroups = () => [['Casa e centro', CENTRO], ...groups(), ['Natureza', NATUREZA]].flatMap(([g, l]) => { const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = g; d.append(...l.map(([n, t]) => botao(t, () => vaiPara(n)))); return [h, d]; });
  function busList() { $('p-onibus').replaceChildren(...busGroups()); }

  /* ---------- input ---------- */
  const local = e => { const r = cvs.getBoundingClientRect(); return [(e.clientX - r.left) / zoom + cam.x, (e.clientY - r.top) / zoom + cam.y]; };
  let drawn = []; const WALL = {};
  function hit(px, py) {
    for (let i = drawn.length - 1; i >= 0; i--) { const n = drawn[i]; if (n.a < .6) continue; const [ox, oy] = n.salto || [0, 0], sx = px + ox, sy = py + oy; if (n.coisa) { const o = n.coisa; if (o.item && Math.abs(sx - n.ax) < (o.r || 12) && sy < n.ay + 4 && sy > n.ay - (o.h || 12) - 8) return o.item; continue; } if (n.avatar?.dog) { const x = Math.floor(sx - n.ax + Lani.AX), y = Math.floor(sy - n.ay + Lani.AY), c = Lani.sprite(dog.dir, dog.mood || 'stand', 0); if (x >= 0 && y >= 0 && x < c.width && y < c.height && c.getContext('2d').getImageData(x, y, 1, 1).data[3]) return dogItem; continue; } if (n.avatar) { const c = Avatar.sprite(n.avatar.look, n.avatar.dir, n.avatar.seat ? 'sit' : 'stand'), x = Math.floor(sx - n.ax + Avatar.AX), y = Math.floor(sy - n.ay + Avatar.AY); if (n.avatar.npc && x >= 0 && y >= 0 && x < c.width && y < c.height && c.getContext('2d').getImageData(x, y, 1, 1).data[3]) return npcItems[npcs.indexOf(n.avatar)]; if (!n.avatar.npc && !n.avatar.mine && x >= 0 && y >= 0 && x < c.width && y < c.height && c.getContext('2d').getImageData(x, y, 1, 1).data[3]) return n.avatar.item ||= { id: 'gente', who: n.avatar, get label() { return this.who.name; }, verb: 'Chamar', use: [], x: 0, y: 0, w: 1, d: 1 }; continue; } if (!n.item && !n.tall) continue; const s = n.get(), x = Math.floor(sx - s.sx), y = Math.floor(sy - s.sy); if (x < 0 || y < 0 || x >= s.img.width || y >= s.img.height) continue; if (s.img.getContext('2d').getImageData(x, y, 1, 1).data[3]) return n.item || WALL; }
    const [x, y] = real(...Casa.toTile(px, py)); // things that are only floor (a bowling lane) have no drawing to click on
    return Casa.ITEMS.find(i => i.chao && x >= i.x && x < i.x + i.w && y >= i.y && y < i.y + i.d) || null;
  }
  function toward(x, y) {
    if (climbing) return;
    if (Casa.free(x, y) && !crowded(x, y)) return go([[x, y]]); if (!Casa.inside(x, y)) return;
    const near = []; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (Casa.free(x + a, y + b) && !crowded(x + a, y + b) && Casa.zone(x + a, y + b) === Casa.zone(x, y)) near.push([x + a, y + b]); if (near.length) go(near);
  }
  // with the joystick on, a finger that drags walks and a finger that taps uses objects, doors and people; a tap on the floor does nothing
  let dedo = false, arrastou = false; cvs.addEventListener('pointerdown', e => { dedo = e.pointerType === 'touch'; });
  cvs.addEventListener('click', e => { if (arrastou) { arrastou = false; return; } if (!cam) return; $('palco').focus({ preventScroll: true }); if (!menu.hidden) return closeMenu(); wake(); emojis(false); const [sx, sy] = local(e), it = hit(sx, sy), [x, y] = real(...Casa.toTile(sx, sy)); if (Moradia.toque(it, x, y)) return; if (it === WALL) return; if (it?.verb) { hover = null; return use(it, { x, y }, e.clientX, e.clientY); } if (dedo && mostra.setas) return; toward(x, y); });
  const tip = $('dica');
  cvs.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || !cam) return; const [sx, sy] = local(e), it = hit(sx, sy), [x, y] = real(...Casa.toTile(sx, sy)); hover = it?.verb ? { it } : !it && Casa.free(x, y) ? { x, y } : null; cvs.style.cursor = hover ? 'pointer' : 'default'; tip.hidden = !hover?.it || !menu.hidden; if (hover?.it) { tip.textContent = hover.it.label; tip.style.transform = `translate(${Math.min(e.clientX + 14, innerWidth - 230)}px,${e.clientY + 18}px)`; } });
  cvs.addEventListener('pointerleave', () => { hover = null; tip.hidden = true; });
  // Arrows follow the screen, two together walk the diagonal between them, and the body moves freely, not tile by tile.
  const CLOCK = ['ne', 'se', 'sw', 'nw'], AHEAD = { ne: [0, -1], se: [1, 0], sw: [0, 1], nw: [-1, 0], e: [1, -1], w: [-1, 1], s: [1, 1], n: [-1, -1] };
  const KEYS = { ArrowUp: [-1, -1], ArrowDown: [1, 1], ArrowLeft: [-1, 1], ArrowRight: [1, -1], w: [-1, -1], s: [1, 1], a: [-1, 1], d: [1, -1] }, held = new Set();
  let want = null, liftedAt = 0, tapUntil = 0;
  const pressed = () => { let dx = 0, dy = 0; held.forEach(k => { dx += KEYS[k][0]; dy += KEYS[k][1]; }); return dx || dy ? [Math.sign(dx), Math.sign(dy)] : null; };
  addEventListener('keydown', e => { if (!loose || typing(e.target)) return; if (me.afk) afk(false); if (e.key === 'Escape') { e.preventDefault(); J.fechaQuadro(); } else if (loose.aoTeclar && !e.ctrlKey && !e.metaKey && loose.aoTeclar(e, true) !== false && /^(Arrow|\s)/.test(e.key)) e.preventDefault(); }); addEventListener('keyup', e => { if (loose && !typing(e.target)) loose.aoTeclar?.(e, false); });
  const typing = t => t?.closest?.('input,textarea,select,dialog'), named = e => e.key.length === 1 ? e.key.toLowerCase() : e.key;
  addEventListener('keydown', e => {
    const k = named(e), at = document.activeElement; if (e.ctrlKey || e.metaKey || e.altKey || dlg.open || typing(e.target) || !me.name || climbing || cover) return;
    if (k in KEYS) {
      e.preventDefault(); if (e.repeat || held.has(k) || menu.contains(at)) return; if (!held.size) tapUntil = performance.now() + 110; held.add(k); want = pressed(); liftedAt = 0;
      if (me.seat) return stand(); mark = null; me.done = null; if (!me.fast) me.route = [];
    } else if (k === 'Backspace' || (k === ' ' && (at === $('palco') || at === document.body))) { e.preventDefault(); if (!e.repeat) dash(); }
    else if (k === 'j') { if (!e.repeat) thumb(true); } else if (k === 'b') { if (!e.repeat) cuddle(); } else if (k === 'f') { if (!e.repeat) salute(); } else if (k === 'p') { if (!e.repeat) punch(); } else if (k === 'i') { if (!e.repeat) mao.aperta(); } else if (k === 't') { if (!e.repeat) Carreira.aperta(); } else if (k === 'y' || k === 'n') { if (!e.repeat) nod(k === 'y' ? 'sim' : 'nao'); }
    else if ((k === 'Enter' || k === 'e') && (at === $('palco') || at === document.body)) { e.preventDefault(); if (k === 'Enter') { if (!e.repeat) openChat(true); } else touchNear(); }
  });
  addEventListener('keyup', e => { const k = named(e); if (held.delete(k)) liftedAt = performance.now(); if (k === 'j') thumb(false); if (k === 'i') mao.solta(); }); addEventListener('blur', () => { mao.solta(); held.clear(); tapUntil = 0; thumb(false); });
  // keyboard focus goes back to the scene after a click on the header, so Enter does not press the button again
  $('botoes').addEventListener('click', e => { if (e.detail && !dlg.open && !e.target.closest('#som')) $('palco').focus({ preventScroll: true }); });
  function touchNear() { const near = [...npcItems, dogItem, ...Casa.ITEMS.filter(i => i.verb && (i.via || i.seats || i.use))].map(it => ({ it, d: it === dogItem ? gap2(dog, me) : it.who ? gap2(it.who, me) : Math.min(...(it.via ? it.via.map(v => byId[v].seats[0]) : it.seats || it.use.map(u => ({ x: u[0], y: u[1] }))).map(q => Math.hypot(q.x - me.x, q.y - me.y))) })).filter(o => o.d < 5).sort((a, b) => a.d - b.d)[0]; if (near) { wake(); const [a, b] = Casa.toScreen((near.it.who || near.it).x + .5 || me.x + .5, (near.it.who || near.it).y + .5 || me.y + .5, 28); use(near.it, null, (a - cam.x) * zoom, (b - cam.y) * zoom, true); } }
  // on ice the keys push instead of walking: speed builds up slowly, stays when they are let go and bounces off the boards
  let ice = [0, 0]; const icy = p => !!Casa.PLACES[isle(p)]?.gelo?.(p.x - isle(p) * UP + .5, p.y + .5);
  function glide(v, left) {
    const dt = left / PACE, top = v ? 2.3 / cost(...v) : 0, k = 1 - Math.exp(-dt * (v ? 2.6 : 1.1)), [x, y] = tileOf(), was = me.dir; ice = ice.map((q, i) => q + ((v ? v[i] * top : 0) - q) * k);
    if (!v && cost(...ice) < .12) { ice = [0, 0]; me.free = false; share([x, y]); return false; }
    const go = (a, b) => { const X = me.x + a, Y = me.y + b, tx = Math.round(X), ty = Math.round(Y); if (!Casa.fits(X, Y) || (tx !== x || ty !== y) && crowded(tx, ty)) return false; me.x = X; me.y = Y; me.walked += tread(a, b); return true; };
    const a = ice[0] * left, b = ice[1] * left; if (!go(a, b)) { if (go(a, 0)) ice[1] *= -.35; else if (go(0, b)) ice[0] *= -.35; else ice = ice.map(q => q * -.35); }
    if (v) face(me, ...v); me.free = true; const [p, q] = tileOf(); if (p !== x || q !== y || was !== me.dir) share([p, q]); return true;
  }
  let spinT = 0; function spin() { clearTimeout(spinT); me.pose = 'giro'; ice = [0, 0]; share(); spinT = setTimeout(() => { if (me.pose === 'giro') { me.pose = ''; share(); } }, 1500); }
  // Walks `left` pixels in the direction of the keys, sliding along whatever is in the way. False when nobody is steering
  let degrau = false, solto = 0;
  // the way out for whoever is inside something solid: the middle of the tile when it is open, or the side of the seat closest to where the keys point, or the nearest open floor
  function saida(x, y, dx, dy) {
    if (Casa.free(x, y)) return [x, y]; const l = Casa.beside(x, y).filter(q => Casa.free(...q)), rumo = ([a, b]) => ((a - x) * dx + (b - y) * dy) / Math.hypot(a - x, b - y); if (l.length) return l.sort((a, b) => rumo(b) - rumo(a))[0];
    for (let r = 1; r < 12; r++) { const v = []; for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) if (Math.max(Math.abs(a), Math.abs(b)) === r && Casa.free(x + a, y + b)) v.push([x + a, y + b]); if (v.length) return v.sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0]; }
    return [me.x, me.y];
  }
  function steer(left) {
    const now = performance.now();
    // two fingers never lift at the same instant, so the last heading stays for a moment; a quick tap still moves a little
    const v = held.size ? (now - liftedAt < 70 ? want : pressed()) : now < tapUntil ? want : null;
    if (climbing || v) solto = now; if (degrau && !climbing && (now - solto > 300 || me.x % UP < 23.4)) degrau = false;
    if (icy(me) && !me.seat && !climbing && (v || ice[0] || ice[1])) return glide(v, left); ice = [0, 0];
    if (!v || me.seat || climbing) { if (me.free) { me.free = false; share(tileOf()); } return false; }
    want = v; const [dx, dy] = v, k = left / cost(dx, dy), [x, y] = tileOf(), was = me.dir;
    // turning before the first step out of a bench is over leaves the body inside it, where no direction works: step out first
    if (!Casa.fits(me.x, me.y)) { const s = saida(x, y, dx, dy); if (s[0] !== me.x || s[1] !== me.y) { me.route = [s]; share(s); return true; } }
    const move = (a, b) => { const X = me.x + a, Y = me.y + b, tx = Math.round(X), ty = Math.round(Y); if ((!a && !b) || !Casa.fits(X, Y) || ((tx !== x || ty !== y) && crowded(tx, ty))) return false; me.x = X; me.y = Y; me.walked += tread(a, b); face(me, a, b); return true; };
    let ok = move(dx * k, dy * k);
    if (!ok && emenda(x, y, dx, dy)) return true;
    if (!ok) { const d = doorAt(x, y, dx, dy); if (d) { cross(d); return true; } }
    // pushing against the stairs climbs them, before the slide along the edge; after a climb the keys must rest first
    if (!ok && dx > 0 && !degrau && isle(me) < 2 && !Casa.fits(me.x + k, me.y) && byId[isUp(me) ? 'descida' : 'escada'].use.some(u => u[0] === x && u[1] === y)) { face(me, 1, 0); me.x = me.tx = x; me.y = me.ty = y; me.route = []; climb(); return true; }
    if (!ok && dx && dy) ok = move(dx * k, 0) || move(0, dy * k);
    // the tile ahead is open but the shoulder catches the corner: ease toward the middle of the way
    if (!ok && !(dx && dy) && Casa.can(x, y, dx, dy)) { const c = dx ? y - me.y : x - me.x, n = Math.sign(c) * Math.min(Math.abs(c), k); ok = move(dx ? 0 : n, dx ? n : 0); if (ok) face(me, dx, dy); }
    if (!ok) face(me, dx, dy);
    me.free = ok; const [a, b] = tileOf(); if (a !== x || b !== y || was !== me.dir) share([a, b]); return true;
  }

  // touch: the gestures that live on keys also have buttons; Joia works while the finger is down
  // pointerdown, because a second finger never makes a click
  { const b = $('gmao'), solta = () => mao.solta(); b.addEventListener('pointerdown', e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch { /* finger already up */ } if (me.name && !climbing && !cover && !dlg.open) mao.aperta(); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(k => b.addEventListener(k, solta)); b.addEventListener('contextmenu', e => e.preventDefault()); b.onclick = e => { if (!e.detail) { mao.aperta(); mao.solta(); } }; }
  $('gmais').onclick = () => $('gmais').setAttribute('aria-expanded', $('gestos').classList.toggle('aberto'));
  { const ready = () => me.name && !climbing && !cover && !dlg.open; $('gdash').addEventListener('pointerdown', e => { e.preventDefault(); if (ready()) dash(); }); $('gdash').onclick = e => { if (!e.detail && ready()) dash(); }; $('gabraco').onclick = () => { if (ready()) cuddle(); }; [['gsoco', punch], ['gsalute', salute], ['gsim', () => nod('sim')], ['gnao', () => nod('nao')]].forEach(([k, f]) => { $(k).addEventListener('pointerdown', e => { e.preventDefault(); if (ready()) f(); }); $(k).onclick = e => { if (!e.detail && ready()) f(); }; });
    // the joystick presses the same keys: eight ways, and the stick follows the finger
    const pad = $('setas'), WAYS = [['ArrowRight'], ['ArrowRight', 'ArrowDown'], ['ArrowDown'], ['ArrowDown', 'ArrowLeft'], ['ArrowLeft'], ['ArrowLeft', 'ArrowUp'], ['ArrowUp'], ['ArrowUp', 'ArrowRight']]; let finger = null, way = [], again = 0;
    const press = l => {
      way = l; const ok = l.length && ready(); if (ok && l.length === held.size && l.every(k => held.has(k))) return;
      const was = held.size; Object.keys(KEYS).forEach(k => held.delete(k)); if (!ok) { if (was) liftedAt = 0; return; }
      if (!was) tapUntil = performance.now() + 110; l.forEach(k => held.add(k)); want = pressed(); liftedAt = 0; if (me.seat) { stand(); return; } mark = null; me.done = null; if (!me.fast) me.route = [];
    };
    const stick = (x, y) => { pad.style.setProperty('--jx', x + 'px'); pad.style.setProperty('--jy', y + 'px'); };
    // it shows up under the finger, anywhere over the game, and follows a finger that goes far, so turning back is quick
    let ox = 0, oy = 0;
    const poe = (x, y) => { ox = x; oy = y; pad.style.left = x + 'px'; pad.style.top = y + 'px'; };
    const point = e => {
      const w = pad.offsetWidth; if (!w) return lift(); let x = e.clientX - ox, y = e.clientY - oy; const d = Math.hypot(x, y), far = w * .5;
      if (d > far) { const k = 1 - far / d; poe(ox + x * k, oy + y * k); x -= x * k; y -= y * k; }
      const k = Math.min(1, w * .34 / (Math.hypot(x, y) || 1)); stick(x * k, y * k);
      const go = d >= w * .1; if (go) arrastou = true; pad.classList.toggle('anda', go); press(go ? WAYS[(Math.round(Math.atan2(y, x) / (Math.PI / 4)) + 8) % 8] : []);
    };
    const lift = e => { if (e && e.pointerId !== finger || finger === null) return; finger = null; clearInterval(again); pad.classList.remove('on', 'anda'); stick(0, 0); press([]); };
    cvs.addEventListener('pointerdown', e => {
      if (finger !== null) return; arrastou = false; if (e.pointerType === 'mouse' || !mostra.setas || !ready() || !menu.hidden) return;
      finger = e.pointerId; poe(e.clientX, e.clientY); pad.classList.add('on'); try { cvs.setPointerCapture(finger); } catch { /* finger already up */ } wake();
      clearInterval(again); again = setInterval(() => { if (!pad.offsetWidth) lift(); else if (way.length) press(way); }, 100);
    });
    cvs.addEventListener('pointermove', e => { if (e.pointerId === finger) point(e); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cvs.addEventListener(t, lift)); cvs.addEventListener('contextmenu', e => { if (dedo) e.preventDefault(); }); addEventListener('blur', () => lift());
    const j = $('gjoia'); j.addEventListener('pointerdown', e => { e.preventDefault(); if (!ready()) return; try { j.setPointerCapture(e.pointerId); } catch {} thumb(true); }); ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => j.addEventListener(t, () => thumb(false))); j.addEventListener('contextmenu', e => e.preventDefault());
    // the on-screen keyboard covers fixed bars in some browsers: lift the chat above it
    const v = window.visualViewport; v?.addEventListener('resize', () => { const up = Math.max(0, innerHeight - v.height - v.offsetTop); document.body.style.setProperty('--teclado', (v.scale > 1.05 ? 0 : up) + 'px'); }); }
  const TOUCH = matchMedia('(any-pointer:coarse)').matches;

  /* ---------- stairs: walk up the steps, fade, and come out on the other floor ---------- */
  let veil = null; const fade = fn => { veil = { t: performance.now(), fn }; };
  function climb(then) {
    const upNow = isUp(me), it = byId[upNow ? 'descida' : 'escada'];
    return go(it.use, () => {
      climbing = degrau = true; held.clear(); tapUntil = 0; me.free = false; me.dir = 'se'; const line = l => l.map(q => [...q]);
      const end = (x, y, dir, way) => { me.x = me.tx = x; me.y = me.ty = y; me.dir = dir; cam = null; me.route = line(way); };
      const out = () => { climbing = false; if (me.act === 'foguete') me.actT = performance.now() + 250; solto = performance.now(); share(tileOf()); if (then) then(); };
      if (!upNow) { foguete(6000); me.route = line([[25, 13], [26, 13], [27, 13], [28, 13], [29, 13], [30, 13], [30, 14], [30, 15], [29, 15], [28, 15]]); me.done = () => fade(() => { end(UP + 25, 15, 'nw', [[UP + 24, 15]]); me.done = out; }); }
      else fade(() => { end(28, 15, 'se', [[29, 15], [30, 15], [30, 14], [30, 13], [29, 13], [28, 13], [27, 13], [26, 13], [25, 13], [24, 13]]); me.done = out; });
    });
  }

  /* ---------- doors between places: walk to the door, fade, and come out on the other side ---------- */
  // each door: [where it leads, tile where you come out, heading]
  const DOORS = { portaoRua: [91, Terras.PORTAO, 'se', true], portaCasa: [0, [27, 10], 'nw'], portaBib: [3, [3 * UP + 15, 15], 'ne'], saidaBib: [2, [2 * UP + 29, 1], 'sw'], portaJogos: [4, [4 * UP + 13, 14], 'ne'], portaBurger: [5, [5 * UP + 13, 14], 'ne'] };
  Object.entries(Cidade.PORTAS).forEach(([k, [n, [x, y], d, ali]]) => { DOORS[k] = [n, [x, y], d, ali]; });
  const FROM = { 1: 0, 91: 0, 2: 91, 3: 2 }; Lugares.LISTA.forEach(l => { FROM[l.n] = Cidade.PAI[l.n] ?? 2; }); Object.assign(FROM, Cidade.PAI); FUNDO.forEach(n => { if (n !== 2 && n !== 91) FROM[n] = 2; }); // the bus takes to every place without a door of its own
  const doorFrom = (a, b) => Casa.ITEMS.find(i => i.portal && Casa.isle(i.x) === a && DOORS[i.id]?.[0] === b) || (a === 42 && b === 40 ? { id: 'escadaBosque', use: [[42 * UP + 15, 7, 'ny'], [42 * UP + 16, 7, 'ny']], para: 40 } : null) || (a === 2 && Lugares.por[b] ? { id: 'onibus', use: byId.ponto.use, para: b } : Aluguel.porta(a, b));
  const landing = it => { const n = it.para ?? DOORS[it.id][0], e = !DOORS[it.id]?.[3] && Casa.PLACES[n]?.entrada; return e ? [n, [e[0] + n * UP, e[1]], e[2]] : DOORS[it.id] || Aluguel.chegadaEm(n); }; // the way into each place starts in FROM
  function nextIsle(a, b) { for (let n = b; n !== undefined; n = FROM[n]) if (FROM[n] === a) return n; return FROM[a]; }
  function feet(a, b) { if (a + b === 1) return a ? [[UP + 24, 15], [24, 13]] : [[24, 13], [UP + 24, 15]]; const d = doorFrom(a, b); return [d.use[0].slice(0, 2), landing(d)[1]]; }
  const doorAt = (x, y, dx, dy) => Casa.ITEMS.find(i => i.portal && DOORS[i.id] && i.use.some(([a, b, d]) => a === x && b === y && (d === 'px' ? dx > 0 : d === 'nx' ? dx < 0 : d === 'py' ? dy > 0 : dy < 0)));
// one piece of the map to the next: which tiles of the edge are open, and which parts of a piece hang together
  const DIRS4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], partesDe = [], elos = []; let versao = 0;
  const passa = (x, y, a, b) => { const p = Casa.isle(x); if (Casa.isle(x + a) === p && Casa.inside(x + a, y + b)) return null; const [X, Y] = real(x + a, y + b, p), n = Casa.isle(X); return X === x + a && Y === y + b || n === p || !MUNDO[n] || !aberta(n) || !Casa.free(X, Y) || muro(x, y, a, b) || muro(X, Y, -a, -b) ? null : [X, Y]; };
  const parteDe = (x, y) => { const n = Casa.isle(x), P = partesDe[n] ||= new Map(), k = x + ',' + y; if (P.has(k) || !Casa.free(x, y)) return P.get(k); const id = n + ':' + P.size, l = [[x, y]]; P.set(k, id); while (l.length) { const [u, v] = l.pop(); DIRS4.forEach(([a, b]) => { const q = (u + a) + ',' + (v + b); if (Casa.isle(u + a) === n && !P.has(q) && Casa.can(u, v, a, b)) { P.set(q, id); l.push([u + a, v + b]); } }); } return id; };
  const elosDe = n => { if (elos[n]?.v === versao) return elos[n]; const l = [], w = MUNDO[n][2]; for (let x = 0; x < w; x++) for (let y = 0; y < 20; y++) if ((!x || !y || x === w - 1 || y === 19) && Casa.free(x + n * UP, y)) DIRS4.forEach(([a, b]) => { const q = passa(x + n * UP, y, a, b); if (q) l.push({ x: x + n * UP, y, a, b, X: q[0], Y: q[1], de: parteDe(x + n * UP, y), para: parteDe(...q) }); }); l.v = versao; return elos[n] = l; };
  function trecho(de, alvo) { // the best place to leave the piece where `de` is, on the way to `alvo`
    const a = parteDe(...de), z = parteDe(...alvo); if (!a || !z || a === z) return null; // the shortest walk over the pieces, measured from edge to edge
    const veio = new Map([[a, null]]), ate = new Map([[a, [0, ...noMundo(...de)]]]), feito = new Set();
    while (!feito.has(z)) { let q = null; ate.forEach((v, k) => { if (!feito.has(k) && (q === null || v[0] < ate.get(q)[0])) q = k; }); if (q === null) return null; feito.add(q); const [d, u, v] = ate.get(q); elosDe(+q.split(':')[0]).forEach(e => { if (e.de !== q || feito.has(e.para)) return; const [x, y] = noMundo(e.X, e.Y), c = d + Math.hypot(x - u, y - v); if (!ate.has(e.para) || c < ate.get(e.para)[0]) { ate.set(e.para, [c, x, y]); veio.set(e.para, q); } }); }
    let k = z; while (veio.get(k) !== a) k = veio.get(k); const [X, Y] = noMundo(...alvo), [U, V] = noMundo(...de); return elosDe(Casa.isle(de[0])).filter(e => e.de === a && e.para === k).map(e => { const [u, v] = noMundo(e.x, e.y); return [Math.hypot(u - U, v - V) + Math.hypot(u - X, v - Y), e]; }).sort((p, q) => p[0] - q[0])[0]?.[1] || null;
  }
  const rumo = (n, alvo) => { const q = fora(n); return q === n ? alvo || PLACES_IN(n) : doorFrom(q, filho(n, q))?.use[0].slice(0, 2); }, PLACES_IN = n => { const e = Casa.PLACES[n].entrada || [30, 10]; return [e[0] + n * UP, e[1]]; };
  const entre = (de, alvo) => { const a = Casa.isle(de[0]), b = Casa.isle(alvo[0]); if (MUNDO[a] && fora(b) !== a) { const t = trecho(de, rumo(b, alvo)); return t && [[t.x, t.y], [t.X, t.Y]]; } return feet(a, nextIsle(a, b)); };
  function hop(to, then, alvo) {
    const a = isle(me); if (MUNDO[a] && fora(to) !== a) { const p = me.route[0] || tileOf(), t = trecho(p, rumo(to, alvo)); if (!t) { const [x, y] = rumo(to, alvo); return teleporta(x, y, 's', '', then); } return go([[t.x, t.y]], () => { if (!emenda(t.x, t.y, t.a, t.b, then)) say('O caminho está ocupado. Tente de novo.'); }); }
    const b = nextIsle(a, to); return a + b === 1 ? climb(then) : cross(doorFrom(a, b), then);
  }
  function appear(x, y, dir, then) { const was = lugar(); me.pose = ''; me.seat = null; me.route = []; me.done = null; me.x = me.tx = x; me.y = me.ty = y; me.dir = dir; cam = null; climbing = false; Papo.fechar(); J.troca(was); share([x, y]); if (then) then(); }
  // from one street to the next: the ground goes on, so the character, the keys and the camera go on too
  const muro = (x, y, dx, dy) => { const Y = !!dy, c = Y ? dy > 0 ? y + 1 : y : dx > 0 ? x + 1 : x, t = Y ? x : y; return Casa.WALLS.some(w => (w.ax === 'Y') === Y && w.c === c && t >= w.a && t < w.b && Casa.wallIsle(w) === Casa.isle(x) && !(w.doors || []).includes(t)); };
  function emenda(x, y, dx, dy, then) {
    const p = isle(me); if (!MUNDO[p]) return false;
    for (const [a, b] of dx && dy ? [[dx, 0], [0, dy]] : [[dx, dy]]) {
      const [X, Y] = real(x + a, y + b, p), n = Casa.isle(X); if (n === p || !aberta(n) || Casa.isle(x + a) === p && Casa.inside(x + a, y + b) || !Casa.free(X, Y) || crowded(X, Y) || muro(x, y, a, b) || muro(X, Y, -a, -b)) continue;
      const [u, v] = desvio(p, n), s = salto(n), was = lugar(); me.x += u; me.y += v; if (Casa.isle(Math.round(me.x)) !== n) me.x = X - Math.sign(X - me.x) * .49; if (cam) { cam.fx += s[0]; cam.fy += s[1]; cam.x += s[0]; cam.y += s[1]; }
      me.tx = X; me.ty = Y; me.seat = null; me.route = [[X, Y]]; me.done = then || null; face(me, a, b); me.pose = ''; Papo.fechar(); J.troca(was); share([X, Y]); return true;
    }
    return false;
  }
  function leaveBy(then) { climbing = 'porta'; held.clear(); tapUntil = 0; me.free = false; mark = null; fade(then); }
  // big places take a moment to be drawn the first time
  const espera = p => { const t = setTimeout(() => say('Abrindo os portões… só um instante!', 5000), 600); return p.finally(() => clearTimeout(t)); };
  function cross(it, then) {
    const n = it.para ?? DOORS[it.id][0], L = Lugares.por[n]; if (trancado(L)) return go(it.use, () => { held.clear(); tapUntil = 0; me.free = false; if (!dlg.open) pedeSenha(L, () => cross(it, then)); }); const ready = Lugares.carregar(n);
    return go(it.use, async () => {
      const u = it.use.find(q => q[0] === me.x && q[1] === me.y) || it.use[0], [ux, uy] = { px: [1, 0], nx: [-1, 0], py: [0, 1], ny: [0, -1] }[u[2]] || [0, 0]; if (MUNDO[n] && emenda(u[0], u[1], ux, uy, then)) return; me.dir = Casa.FACE[u[2]]; climbing = 'porta'; held.clear(); tapUntil = 0; me.free = false;
      if (!await espera(ready)) { climbing = false; return say('Esse lugar não abriu agora. Tente de novo daqui a pouco.'); } adopt(n); if (it.label === 'Escada' && it.verb === 'Subir' || n === 42) foguete(900);
      const [, [x, y], dir] = landing(it); leaveBy(() => appear(x, y, dir, then));
    });
  }
  // straight to a place, from wherever you are (the map and the bus)
  // the tree house only opens for who knows the password; Téo, in the square, tells it
  const trancado = L => !!L?.senha && !store.get('senha.' + L.id, 0);
  let errou = 0; function pedeSenha(L, entra = () => ride(L.n)) {
    const f = document.createElement('form'), p = document.createElement('p'), i = document.createElement('input'), b = document.createElement('button'); p.textContent = L.dica; p.setAttribute('role', 'status'); i.maxLength = 20; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Senha'); i.style.cssText = 'font:inherit;padding:8px 10px;width:min(240px,100%);border:2px solid #2b2230'; b.className = 'vai'; b.textContent = 'Entrar'; b.style.marginLeft = '8px'; f.append(p, i, b);
    f.onsubmit = e => { e.preventDefault(); if (i.value.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase() === L.senha) { store.set('senha.' + L.id, 1); fecha(); entra(); } else { p.textContent = ++errou > 2 ? 'Psiu… começa com J e é um docinho de goma.' : 'Não é essa. ' + L.dica; i.select(); } }; const fecha = J.painel('Qual é a senha?', f); i.focus();
  }
  const CHEGA = { 0: [27, 10, 'nw'], 1: [24, 14, 'nw'], 2: [33, 11, 's'], 3: [15, 15, 'ne'], 6: [30, 10, 's'], 7: [44, 11, 's'] };
  async function ride(n) {
    if (climbing) return; const L = Lugares.por[n]; if (trancado(L)) return pedeSenha(L); if (!await chama(n, ...(MUNDO[n] && !L ? [n * UP + (Casa.PLACES[n]?.entrada || CHEGA[n])[0], (Casa.PLACES[n]?.entrada || CHEGA[n])[1]] : []))) return; const e = Casa.PLACES[n]?.entrada || CHEGA[n]; travel(e[0] + n * UP, e[1], e[2], n === 40 ? 'Que altura! Cuidado com o degrau.' : 'Chegamos: ' + (L?.nome || CENTRO.find(q => q[0] === n)?.[1] || Casa.PLACES[n].nome) + '!', n === 40 ? 'Subindo a escada de corda…' : 'Zup!');
  }
  // the piece and what will be on the screen around it, but nobody waits long for the neighbours
  async function regiao(n, x, y) { if (!await prontifica(n)) return false; const [X, Y] = noMundo(x, y), R = view.w / 64 + view.h / 32, fim = performance.now() + 2500, l = FUNDO.map(q => [longe(q, X, Y), q]).filter(([d, q]) => d < R && q !== n && !feitas.has(q)).sort((a, b) => a[0] - b[0]); for (const [, q] of l) { const falta = fim - performance.now(); if (falta < 0) break; await Promise.race([prontifica(q), new Promise(ok => setTimeout(ok, falta))]); } return true; }
  async function chama(n, x = n * UP + (CHEGA[n]?.[0] || 10), y = 10) { me.route = []; me.done = null; climbing = 'porta'; held.clear(); const ok = await espera(regiao(n, x, y)); climbing = false; if (!ok) say('Esse lugar não abriu agora. Tente de novo daqui a pouco.'); return ok; }
  async function teleporta(x, y, dir = 's', t = '', then) { if (climbing || !await chama(Casa.isle(x), x, y)) return; leaveBy(() => appear(x, y, dir, () => { if (t) say(t); then?.(); })); }
  function travel(x, y, dir, t, go = 'Vrum, vrum!') { say(go); leaveBy(() => appear(x, y, dir, () => say(t))); }

  /* ---------- the people of the square: where they are comes from the clock, what they answer is only for who asked ---------- */
  let praise = 0; const talkTo = (p, t, ms = 6000) => { p.st.querySelectorAll('.balao').forEach(b => b.remove()); bubble(p, t, ms); p.stopT = Math.max(p.stopT, performance.now() + ms); };
  function npcLife(dt) {
    const now = performance.now(), t = Date.now() / 1000, home = isle(me); if (home < 2) return;
    npcs.forEach(p => {
      if (isle(p) !== home && !(MUNDO[home] && MUNDO[isle(p)])) return;
      const m = p.npc; if (p.talk && gap2(p, me) > 6) Papo.fechar(); if (now < p.stopT || p.talk) { p.late += dt; p.free = false; p.walked = 0; if (!p.seat) face(p, Math.round(me.x - p.x), Math.round(me.y - p.y)); return; } // stops and looks at who is talking
      if (p.late > 0) p.late = p.late > 60 ? 0 : Math.max(0, p.late - dt * .5); // then hurries back to the shared clock
      const q = Moradores.onde(m, calm ? 0 : t - p.late); p.x = p.tx = q.x; p.y = p.ty = q.y; p.free = q.andou > 0; p.walked = q.andou; if (p.seat) p.dir = Casa.FACE[p.seat.dir]; else if (p.free) face(p, q.dx, q.dy); else if (q.dir) p.dir = q.dir;
      const f = Moradores.fala(m, t); if (f && f[1] !== p.said) { p.said = f[1]; bubble(p, f[0], 4500); }
      if (now > praise && isle(dog) === home && gap2(p, dog) < 2) { praise = now + 45000; talkTo(p, pick(['Que cachorra linda!', 'Oi, Lani! Quem é a boa menina?', 'Posso fazer carinho nela?']), 3500); }
    });
  }
  // clicking on another player: a greeting, holding hands, dating (namoro.js)
  const perto = p => f => { if (!folk.has(p.id)) return say(p.name + ' já saiu.'); if (isle(p) !== isle(me)) return goTo(p); const [x, y] = tileOf(p); go(p.seat ? Casa.beside(x, y) : [[x, y], ...around(x, y)].slice(1), () => { face(me, Math.round(p.x) - me.x, Math.round(p.y) - me.y); share(); f(); }); };
  function genteOptions(p) {
    const k = kindOf([me, p]), n = perto(p); return [[k === 'beijo' ? 'Beijar' : k === 'abraco' ? 'Abraçar' : 'Cumprimentar', () => n(cuddle)], ...namoro.opcoes(p, n), [p.mudo ? 'Ouvir de novo' : 'Silenciar', () => { p.mudo = !p.mudo; p.el.classList.toggle('mudo', p.mudo); if (p.mudo) p.st.querySelectorAll('.balao').forEach(b => b.remove()); }]];
  }
  const namoro = Namoro.criar({ eu: me, J: { lembra: (...a) => J.lembra(...a), guarda: (...a) => J.guarda(...a), painel: (...a) => J.painel(...a), bip: (...a) => J.bip(...a), anuncia: t => J.anuncia(t) }, quem: () => Moradia.eu, manda: () => share(), diz: (t, ms) => say(t, ms), livre: () => !dlg.open && !loose && !climbing && !Moradia.arrumando && !mesas.some(m => m.jogo.aberto), peer: () => myPeer });
  // hand in hand: whoever gave the hand walks beside the other; the keys or the joystick let go
  setInterval(() => {
    if (!me.mh) return; const p = folk.get(me.mh); if (!p || held.size || me.free || !namoro.casal(me, p) || climbing && climbing !== 'lugar') { me.mh = null; return share(); } if (p.seat || me.seat || CUDDLE[doing(me)] || CUDDLE[doing(p)] || document.hidden) return;
    const a = isle(me), b = isle(p); if (a !== b && !(MUNDO[a] && MUNDO[b])) { me.mh = null; share(); return goTo(p); } const [u, v] = a === b ? [0, 0] : desvio(b, a), [x, y] = tileOf(p), d = Math.hypot(p.x + u - me.x, p.y + v - me.y), L = [[1, -1], [-1, 1], [1, 0], [0, 1], [-1, 0], [0, -1]].map(([i, j]) => [x + i, y + j]).filter(([i, j]) => Casa.free(i, j)); if (d < 1.6 && (p.route.length || d > .6)) { if (!me.route.length && !p.route.length && p.dir !== me.dir) { me.dir = p.dir; share(); } return; } if (!L.length) return; if (d > 3) me.fast = performance.now() + 500; go(d < 2.5 ? L : L.slice(0, 2));
  }, 220);
  function npcOptions(p) {
    const m = p.npc, near = f => () => { p.stopT = performance.now() + 9000; const [x, y] = tileOf(p); go(m.atende ? m.atende.map(([a, b]) => [a + isle(p) * UP, b]) : p.seat ? Casa.beside(x, y) : [[x, y], ...around(x, y)].slice(1), () => { face(me, Math.round(p.x) - me.x, Math.round(p.y) - me.y); share(); f(); }); };
    const chat = () => { p.talk = true; dados.soma('papos'); Papo.abrir({ guia: m.guia ? Guia : null, modelo: m.modelo, id: m.id, nome: p.name, look: p.look, quem: me.name, lugar: whereIs(p), falas: m.falas, aoFalar: t => talkTo(p, t.length > 150 ? t.slice(0, 147) + '…' : t, 9000), aoFechar: () => { p.talk = false; if (!dlg.open) $('palco').focus({ preventScroll: true }); } }); };
    return [...missoes.opcoes(m.id).map(([t, f]) => [t, near(() => f(p))]), [m.guia ? 'Perguntar sobre o jogo' : 'Conversar', near(chat)], ...(Carreira.ehChefe(m.id) ? [['Trabalhar aqui', near(() => Carreira.painel())]] : []), ...(m.loja ? J.loja(m.loja, near) : []), ...(m.acoes?.(J, p) || []).map(([n, f, v]) => [n, near(f), ...(v === undefined ? [] : [v])]), ...(m.id === 'zeca' ? SNACKS.map(([n, c, t], i) => ['Pedir ' + n.toLowerCase(), near(() => { hold(c); talkTo(p, pick(['Saindo no capricho!', 'Para você é por conta da casa!'])); })]) : []),
      ['Dar joinha', near(() => { act(me, 'joia'); send('joia', ''); act(p, 'joia'); talkTo(p, pick(['Joia!', 'Valeu!', 'Tamo junto!']), 2500); setTimeout(() => { me.actT = p.actT = 0; send('', ''); }, 1800); })]];
  }

  /* ---------- things to do in the square and in the library ---------- */
  let slideT = 0;
  const SNACKS = [['Pipoca salgada', '#f6d98a', 'Quentinha e crocante!'], ['Pipoca doce', '#f08bb4', 'Doce e cor-de-rosa!'], ['Água de coco', '#eef6e0', 'Geladinha. Saúde!']];
  // whatever is in the hand waits for the I key (mao.js) and goes away by itself after a few minutes
  function hold(c, ms = 25000, conta) { me.cup = c || null; mao.pega(me, me.cup, conta); share(); clearTimeout(cupT); if (c) cupT = setTimeout(() => hold(null), Mao.COISAS[c] ? 4e5 : ms); }
  const mao = Mao.criar({ me, calmo: calm, diz: (t, ms) => say(t, ms), bip: (...a) => J.bip(...a), soma: k => dados.soma(k), comeu: k => ['abriu', 'flores'].includes(k) ? dados.soma(k) : dados.comeu(k), anuncia: t => J.anuncia(t), lembra: (k, d) => store.get(k, d), guarda: (k, v) => store.set(k, v), toque: () => TOUCH && mostra.gestos, larga: () => hold(null), vazia: () => { if (!Brinquedos.meus().length) return false; Brinquedos.painel(); return true; }, ilha: x => Casa.isle(Math.round(x)),
    age: (p, ms) => { if (ms) { p.act = 'usa'; p.actT = performance.now() + ms; p.mate = null; } else if (p.act === 'usa') p.actT = 0; }, envia: (k, v) => send('usa', v === undefined ? k : k + ',' + v), lugar: () => !!lugar()?.usaMao?.(J), lani: t => { const l = Casa.beside(...tileOf())[0] || tileOf(); sendDog(...l, 'happy', 8000); say(t, 4000); },
    // a bin nearby is always worth a try; otherwise the floor ahead, as far as the arm goes
    alvo: tras => { const [x, y] = tileOf(), n = isle(me), l = Casa.ITEMS.filter(i => i.label === 'Lixeira' && isle(i) === n && Math.hypot(i.x - x, i.y - y) < 7).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (l) return { x: l.x, y: l.y, cesta: true }; const [a, b] = AHEAD[me.dir] || [1, 1], s = tras ? -1 : 1, r = [x, y]; const cabe = (u, v) => Casa.free(u, v) && !Casa.isSoft(u, v) && !(n < 1 && u > 24 && u < 32 && v > 11 && v < 17); for (let i = 0; i < 3 && Casa.can(...r, a * s, b * s) && cabe(r[0] + a * s, r[1] + b * s); i++) { r[0] += a * s; r[1] += b * s; } return { x: r[0], y: r[1] }; },
    botao: () => { const b = $('gmao'), c = me.mao && Mao.desenho(me.mao.c, me.mao.q), q = !c && Brinquedos.meus()[0], g = b.firstChild.getContext('2d'); b.hidden = !c && !q; g.clearRect(0, 0, 13, 13); if (c) g.drawImage(c, 0, 0); else if (q) { g.globalAlpha = .55; g.drawImage(Comidas.icone(q), 0, 0); g.globalAlpha = 1; } b.setAttribute('aria-label', c ? mao.dica() : q ? 'Pegar um brinquedo' : 'Usar o item da mão'); } });
  // Board tables: the two stools are the two sides. The match itself lives in damas.js or xadrez.js and travels in presence.j
  function mesaDeJogo(nome, verbo, bancos, cria) {
    const STOOLS = bancos.map(id => byId[id].seats[0]); let rivalId = null, rivalSaw, leftBoard = false, sentado = false;
    const jogo = cria({ divulgar: j => { match = j; share(); }, aoFechar: () => { leftBoard = true; volta = null; if (!janela.contains(document.activeElement)) $('palco').focus({ preventScroll: true }); } });
    const rival = () => { const k = STOOLS.indexOf(me.seat); return k < 0 ? null : [...folk.values()].find(p => !p.mine && p.sitting === STOOLS[1 - k]) || null; };
    function abre() { if (jogo.aberto) return; const r = rival(); leftBoard = false; sentado = true; rivalId = r?.id || null; rivalSaw = undefined; jogo.abrir({ mesa: nome, lado: STOOLS.indexOf(me.seat), nome: me.name, adversario: r && { id: r.id, nome: r.name } }); }
    return {
      jogo, verbo, STOOLS, fala(p, t) { if (jogo.aberto && p.id === rivalId) jogo.fala(t); },
      joga(s) {
        const mine = STOOLS.includes(me.seat) ? me.seat : null, open = STOOLS.filter(q => !taken(q)); if (!mine && !open.length) return say('A mesa está cheia. Já, já é a sua vez!');
        sit(mine || (s && !taken(s) ? s : nearest(open, me)), abre);
      },
      vida() { // follows who sits and stands; when the other side opens the board, it opens here too
        if (!STOOLS.includes(me.seat)) { leftBoard = false; if (sentado || jogo.aberto) { sentado = false; jogo.fechar(false, true); } return; }
        const r = rival(); if (!jogo.aberto) { if (r?.last?.j && !leftBoard && me.hop === 1 && !dlg.open) abre(); return; }
        if ((r?.id || null) !== rivalId) { rivalId = r?.id || null; rivalSaw = undefined; jogo.adversario(r && { id: r.id, nome: r.name }); }
        if (r && r.last && r.last !== rivalSaw) { rivalSaw = r.last; jogo.receber(r.id, r.last.j ?? null); }
      }
    };
  }
  const mesaDamas = mesaDeJogo('pracinha', 'Jogar damas', ['ban1', 'ban2'], o => Damas.criar({ ...o, aoFim: r => dados.placar('damas', r) })), damas = mesaDamas.jogo;
  // ratings and preferences go with the account (lugar.*); the unfinished match stays in this browser
  const mesaXadrez = mesaDeJogo('xadrez', 'Jogar xadrez', ['xban1', 'xban2'], o => { const K = k => (/^xadrez(\.pref)?$/.test(k) ? 'lugar.' : '') + k; return Xadrez.criar({ ...o, aoFim: r => dados.placar('xadrez', r), ler: (k, d) => store.get(K(k), d), guardar: (k, v) => store.set(K(k), v), juiz: window.claude?.conta?.xadrez || null, bip: (f, d) => J.bip(f, d, 'triangle', .05) }); }), xadrez = mesaXadrez.jogo;
  const mesas = [mesaDamas, mesaXadrez], mesaDe = it => it.board === 'xadrez' ? mesaXadrez : mesaDamas, tableLife = () => mesas.forEach(m => m.vida());
  function places(it, at) {
    if (it.tema) return Livros.de(it.tema).map(b => [b.titulo, at(() => openBook(b))]);
    if (it.snack) return SNACKS.map(([n, c, t], i) => [n, at(() => { hold(c); say(t); })]);
    if (it.wish) return [[it.verb, at(() => { spark = { x: it.x + 1.5, y: it.y + 1, t: performance.now() }; say(pick(['Fez um pedido. Não conta para ninguém!', 'Plim! A moeda foi lá para o fundo.', 'Pedido anotado pela fonte.'])); })]];
    if (it.board) return [[mesaDe(it).verbo, () => mesaDe(it).joga()]];
    if (it.mail) return [[it.verb, at(() => say(pick(['Um cartão de Natal para a família!', 'Só propaganda de pizza.', 'Uma carta para a Lani Catarina. Tem cheiro de osso.'])))]];
    if (it.bell) return [[it.verb, at(() => say(pick(['Plim! Silêncio, por favor…', 'Plim! Prazo do livro: quando você terminar.'])))]];
    if (it.globe) return [[it.verb, at(() => say('Parou em: ' + pick(['Japão', 'Islândia', 'Peru', 'Egito', 'Nova Zelândia', 'Portugal', 'Canadá', 'Madagascar']) + '. Bora?'))]];
    if (it.ponto) return [[it.verb, at(() => panel('onibus'))]];
    if (it.brinca) return [[it.verb, at(() => say(pick(it.brinca)))]];
    if (it.soon) return [[it.verb, at(() => say('Fechado: a sala de jogos abre em breve.'))]];
    if (it.slide) return [[it.verb, at(() => { if (climbing) return; const [[x0], [x1, y]] = it.slide; climbing = 'porta'; me.free = false; me.dir = 'se'; me.x = x0; me.y = y; slideT = x0 + .5; me.route = [[x1 - 1, y], [x1, y]]; me.fast = true; me.done = () => { slideT = 0; climbing = false; share([x1, y]); say(pick(['Uhuuu!', 'De novo! De novo!'])); }; })]];
    return null;
  }
  function openBook(b) {
    let i = 0; const page = () => { $('ltexto').textContent = b.paginas[i]; $('lpag').textContent = `${i + 1} de ${b.paginas.length}`; $('lant').disabled = !i; $('lprox').disabled = i === b.paginas.length - 1; };
    $('lant').onclick = () => { i--; page(); }; $('lprox').onclick = () => { i++; page(); }; panel('livro'); $('ptitulo').textContent = b.titulo; page();
  }

  /* ---------- gestures: dash, thumbs up, high five ---------- */
  // myAct = [kind, peer it is for, time]; it travels with the presence and others replay it when the time changes
  let dashAt = 0, thumbAt = 0, slapped = false;
  const ACTS = { coracao: 2800, foguete: 2600, usa: 900, sim: 1300, nao: 1300, soco: 420, continencia: 1800, dash: 420, joia: 6000, toca: 1100, beijo: 2400, abraco: 2600, familia: 3600, adoleta: 4400, firme: 2400, beijinhos: 2400, cotovelo: 1900, soquinho: 1900, toque: 3000, timidos: 4200, cafune: 2800, batecinco: 1900, achou: 3400, danca: 4600, reverencia: 2400 }, OPP = { se: 'nw', nw: 'se', ne: 'sw', sw: 'ne', e: 'w', w: 'e', n: 's', s: 'n' };
  function act(p, k) { p.act = k; p.actT = performance.now() + (ACTS[k] || 0); p.mate = null; }
  const doing = p => p.act && performance.now() < p.actT ? p.act : null;
  function send(k, to = '') { myAct = [k, to, Date.now()]; share(); }
  // the rockets of the wheelchair: up the stairs and on every dash. Everybody around sees them
  function foguete(ms) { if (!rodas(me)) return; act(me, 'foguete'); if (ms) me.actT = performance.now() + ms; send('foguete'); [0, .07, .14, .21, .28].forEach((em, i) => J.bip(90 + i * 34, .09, 'sawtooth', .035, em)); }
  const aceso = p => rodas(p) && ['dash', 'foguete'].includes(doing(p));
  function dash() {
    const now = performance.now(); if (me.seat || climbing || now - dashAt < 700) return;
    if (me.route.length && !me.free) { dashAt = now; me.fast = now + ACTS.dash; dados.soma('dashes'); act(me, 'dash'); send('dash'); return; } // on the way to a click: sprint and carry on to it
    if (icy(me) && !pressed() && !me.route.length) { dashAt = now; return spin(); } // standing on the ice: a pirouette
    const from = tileOf(), [dx, dy] = pressed() || AHEAD[me.dir], way = []; let [x, y] = from;
    for (let i = 0; i < 3 && Casa.can(x, y, dx, dy) && !crowded(x + dx, y + dy); i++) way.push([x += dx, y += dy]); while (way.length && Casa.isSoft(...way.at(-1))) way.pop();
    if (!way.length) return; dashAt = now; me.route = way; me.done = null; mark = null; me.fast = true; dados.soma('dashes'); act(me, 'dash'); dest = way.at(-1); send('dash');
  }
  function thumb(down) {
    if (down) { if (climbing || thumbAt) return; thumbAt = performance.now(); slapped = false; dados.soma('joias'); act(me, 'joia'); send('joia'); return; }
    if (!thumbAt) return; const left = 700 - (performance.now() - thumbAt); thumbAt = 0; if (me.act === 'joia') { me.actT = performance.now() + Math.max(0, left); setTimeout(() => { if (!doing(me)) send(''); }, Math.max(0, left) + 30); }
  }
  // two people turn to each other and clap; the drawings lean together until the hands meet, the tiles stay
  function clap(a, b) { if (a === me || b === me) dados.soma('toques'); face(a, b.x - a.x, b.y - a.y); act(a, 'toca'); act(b, 'toca'); if (!b.seat) b.dir = OPP[a.dir]; a.mate = b; b.mate = a; spark = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, t: performance.now() }; }
  let spark = null;
  // F salutes, P throws a punch with a boxing glove. Whoever is in front only blocks it
  // on the phone: taps in bursts, with a pause to read
  const digita = p => { const t = performance.now() + (p.seed || 0) * 4000; return !calm && t % 3200 < 2100 && Math.floor(t / 130) % 2 ? 'cel2' : 'cel'; };
  const signOf = p => { const k = doing(p); if (k === 'sim' || k === 'nao') { const i = Math.floor((ACTS[k] - (p.actT - performance.now())) / 163); return k === 'sim' ? i % 3 === 0 ? 'baixo' : undefined : [, 'viraE', , 'viraD', , 'viraE', , 'viraD'][i]; } if (k !== 'soco') return { joia: 'joia', coracao: 'coracao', toca: 'highfive', continencia: 'continencia' }[k]; const t = ACTS.soco - (p.actT - performance.now()); return t > 70 && t < 280 ? 'soco' : 'guarda'; };
  const free = () => me.name && !climbing && !CUDDLE[doing(me)] && doing(me) !== 'toca', pows = [];
  function pow(p) { const [a, b] = AHEAD[p.dir] || [0, 0]; pows.push({ x: p.x + a * 1.35, y: p.y + b * 1.35, t: performance.now() + 80, top: isle(p) }); if (pows.length > 12) pows.shift(); }
  function salute() { if (!free()) return; act(me, 'continencia'); send('continencia'); npcs.filter(p => isle(p) === isle(me) && gap2(p, me) < 3).slice(0, 1).forEach(p => { act(p, 'continencia'); talkTo(p, pick(['Sim, senhor!', 'Descansar!', 'À vontade!']), 2500); }); }
  function nod(k) { if (!free()) return; act(me, k); send(k); } // Y says yes with the head, N says no
  function punch() {
    if (!free() || doing(me) === 'soco') return; act(me, 'soco'); dados.soma('socos'); send('soco'); pow(me); J.bip(150, .09, 'square', .05, .08);
    const [a, b] = AHEAD[me.dir] || [0, 0], p = npcs.find(q => isle(q) === isle(me) && Math.hypot(q.x - me.x - a, q.y - me.y - b) < 1.1); if (p) talkTo(p, pick(['Bloqueei!', 'Opa, quase!', 'Boa, campeão!', 'Epa! Sem luva não vale!']), 2500);
  }
  function reach() {
    if (!thumbAt || slapped || performance.now() - thumbAt < 350 || me.seat) return;
    const o = [...folk.values()].filter(p => !p.mine && gap(p) < 1.8).sort((p, q) => gap(p) - gap(q))[0]; if (!o) return;
    slapped = true; held.clear(); tapUntil = 0; me.route.length = Math.min(1, me.route.length); me.done = null; mark = null; clap(me, o); dest = me.route[0] || tileOf(); send('toca', o.id);
  }
  function hearAct(p, a) {
    if (!Array.isArray(a) || !Number.isFinite(a[2]) || (a[0] !== '' && !Object.hasOwn(ACTS, a[0]))) return; const first = p.actSeen === undefined; if (p.actSeen === a[2]) return; p.actSeen = a[2]; if (first) return;
    if (a[0] === 'dash') { p.fast = true; act(p, 'dash'); } else if (['foguete', 'joia', 'coracao', 'continencia', 'sim', 'nao'].includes(a[0])) act(p, a[0]); else if (a[0] === 'soco') { act(p, 'soco'); pow(p); } else if (a[0] === '') p.actT = 0; else if (a[0] === 'usa') mao.ouve(p, a[1]);
    else if (CUDDLE[a[0]]) {
      const l = [p, ...String(a[1]).split(' ').slice(0, 2).map(i => i === myPeer ? me : folk.get(i) || npcs.find(q => q.id === i))]; if (l.some(o => !o || o.seat) || new Set(l).size < l.length || l.some(o => isle(o) !== isle(p) || gap2(o, p) > 4) || kindOf(l) !== a[0]) return;
      if (l.includes(me)) { held.clear(); tapUntil = 0; me.free = false; me.route = []; me.done = null; mark = null; if (climbing) return; } embrace(a[0], l);
    }
    else { const o = a[1] === myPeer ? me : folk.get(a[1]); if (o && o !== p && gap2(p, o) < 4) clap(p, o); else act(p, 'toca'); }
  }
  // B: the two grown-ups of the family kiss; any other pair of the family hugs; the three together hug and shout. By nickname, or by an unedited family model
  const FAMILY = ['fam1', 'fam2', 'fam3'], CUDDLE = { beijo: 1, abraco: 1, familia: 1 }, bare = l => JSON.stringify({ ...Avatar.clean(l), name: '', genero: 'nada' }), MODEL = Editor.familia().map(bare);
  function kin(p) {
    const n = Chamado.limpar(p.name || '').replace(/ /g, ''), i = /^(familia1|jogador)/.test(n) ? 0 : /^familia2/.test(n) ? 1 : /^familia3/.test(n) ? 2 : -1;
    if (i >= 0) return FAMILY[i]; const l = bare(p.look); return FAMILY[MODEL.indexOf(l)] || null;
  }
  const near2 = (a, b) => { if (isle(a) !== isle(b) || gap2(a, b) > 2.9) return false; const r = Casa.path(...tileOf(a), [tileOf(b)]); return !!r && r.length < 5; };
  // Every other pair greets in its own way, from the ages and, between two teenagers or two adults, from what each one chose in the editor.
  // fala: [ms, who, text], who = 0 the older one (or the left one), 1 the other. gesto(t, i, y): sign for person i, y = is the younger one. bate: when the hands meet
  const beat = (t, a, n = 2) => Math.floor(t / a) % n, GREET = {
    adoleta: { fala: [[300, 0, 'A-do-le-tá!'], [1300, 1, 'Le pe-ti, pe-tá!'], [2500, 0, 'A-do-le-tá!'], [3500, 1, 'De novo!']], gesto: t => t > 3700 ? 'joia' : ['maoF', 'maoA', 'maoF', 'maoB'][beat(t, 300, 4)], passo: t => t < 3700 ? 300 : 0 },
    firme: { fala: [[300, 0, 'Fala, parceiro!'], [1200, 1, 'Tamo junto!']], gesto: () => 'maoF', treme: 1 },
    beijinhos: { fala: [[400, 0, 'Oi, linda!'], [1200, 1, 'Quanto tempo!']], gesto: () => 'maoB', inclina: 1 },
    cotovelo: { fala: [[300, 0, 'E aí!'], [900, 1, 'Opa, toca aqui!']], gesto: () => 'cotovelo', passo: t => t < 1500 ? 600 : 0 },
    soquinho: { fala: [[300, 1, 'Suave?'], [900, 0, 'Suave na nave!']], gesto: () => 'maoF', passo: t => t < 700 ? 600 : 0 },
    toque: { fala: [[300, 0, 'Toque secreto!'], [2100, 1, 'Boa, mano!']], gesto: t => ['maoA', 'maoB', 'maoA', 'cotovelo', 'maoF', 'maoF'][Math.min(5, Math.floor(t / 420))], passo: t => t < 2200 ? 420 : 0 },
    timidos: { fala: [[600, 0, '…oi.'], [1700, 1, '…oi. hehe'], [3000, 0, 'O tempo tá bom, né?']], gesto: (t, i) => i ? 'timidoD' : 'timidoE', frente: 1 },
    cafune: { fala: [[300, 0, 'Como você cresceu!'], [1500, 1, 'Meu cabelo! Hihi']], gesto: (t, i, y) => y ? beat(t, 260) ? 'baixo' : undefined : 'maoA', treme: 1 },
    batecinco: { fala: [[200, 0, 'Bate aqui, campeão!'], [1000, 1, 'Toma!']], gesto: (t, i, y) => y ? 'maoA' : 'maoB', passo: t => t > 500 && t < 1000 ? 600 : 0 },
    achou: { fala: [[200, 0, 'Cadê o neném?'], [1500, 0, 'Achou!'], [2500, 1, 'Gugu!']], gesto: (t, i, y) => y ? undefined : t < 1400 ? 'cobre' : 'lados', frente: 1, pula: 1 },
    danca: { fala: [[300, 0, 'Me concede esta dança?'], [2200, 1, 'Só se for agora!']], gesto: () => 'maoF', danca: 1 },
    reverencia: { fala: [[300, 1, 'Meus respeitos!'], [1200, 0, 'Que educação!']], gesto: (t, i, y) => t > 400 && t < 1500 && y ? 'baixo' : y ? undefined : 'maoB' }
  };
  const ELAS = new Set('Ana Bia Cida Cora Dona Dirce Lurdes Duda Helena Ju Lia Manu Mel Nanda Nina Nonna Pina Pipa Rosa Rosângela Sofia Yumi Zulmira Íris Jurema Lua Olívia Professora Soninha'.split(' '));
  const gender = p => p.look.genero, YEARS = ['bebe', 'pequena', 'crianca', 'adolescente', 'adulto', 'velho'], years = p => YEARS.indexOf(p.look.age || 'adulto');
  function greet(a, b) {
    const [y, o] = [years(a), years(b)].sort(), g = [gender(a), gender(b)].sort().join(); if (!y) return o ? 'achou' : null;
    if (y < 3) return o < 3 ? 'adoleta' : o === 5 ? 'cafune' : 'batecinco';
    if (y === 3) return o === 3 ? g === 'ela,ele' ? 'timidos' : 'toque' : 'soquinho';
    if (o === 5) return y === 5 ? 'danca' : 'reverencia';
    return g === 'ele,ele' ? 'firme' : g === 'ela,ela' ? 'beijinhos' : 'cotovelo';
  }
  Object.keys(GREET).forEach(k => { CUDDLE[k] = 1; });
  const kindOf = l => { if (l.length === 2 && namoro.casal(...l)) return namoro.adultos(...l) ? 'beijo' : 'abraco'; const k = l.map(kin); if (k.includes(null) || new Set(k).size < l.length) return l.length === 2 ? greet(...l) : null; return l.length === 3 ? 'familia' : k.includes('fam3') || l.some(p => p.look.age !== 'adulto') ? 'abraco' : 'beijo'; };
  // nobody near: a finger heart, always facing the screen; the first one also tells about the greetings
  function heart() {
    if (!free()) return; if (/^n/.test(me.dir) && !me.seat) me.dir = 's'; act(me, 'coracao'); send('coracao');
    if (!store.get('dicaCoracao', 0)) { store.set('dicaCoracao', 1); say('Perto de alguém, o mesmo ' + (TOUCH ? 'botão' : 'B') + ' vira abraço ou cumprimento.', 5000); }
  }
  function cuddle() {
    if (climbing || CUDDLE[doing(me)]) return; if (me.seat) return heart();
    const l = [...folk.values(), ...npcs].filter(p => !p.mine && !p.seat && !p.talk && !CUDDLE[doing(p)] && near2(me, p)).sort((p, q) => namoro.casal(me, q) - namoro.casal(me, p) || !!p.npc - !!q.npc || gap(p) - gap(q)), all = [me]; l.forEach(p => { if (all.length < 3 && kindOf([...all, p])) all.push(p); });
    if (all.length < 2) return heart();
    const kind = kindOf(all); held.clear(); tapUntil = 0; me.free = false; me.route = []; me.done = null; mark = null; me.x = me.tx = Math.round(me.x); me.y = me.ty = Math.round(me.y); dest = tileOf(); embrace(kind, all); send(kind, all.slice(1).map(p => p.id).join(' '));
  }
  // everybody of the group stands in a row around the middle point, seen in profile, the smallest one in the middle of three
  function embrace(kind, all) {
    if (all.includes(me)) dados.soma(kind === 'beijo' ? 'beijos' : kind === 'abraco' || kind === 'familia' ? 'abracos' : 'saudou');
    const X = p => Casa.toScreen(p.x, p.y), left = all.slice().sort((a, b) => X(a)[0] - X(b)[0]); if (left.length === 3) { const i = left.findIndex(p => kin(p) === 'fam3'); left.splice(1, 0, ...left.splice(i, 1)); }
    const mid = [0, 1].map(i => left.reduce((s, p) => s + X(p)[i], 0) / left.length), xs = left.length === 3 ? [-11, 0, 11] : kind === 'beijo' ? [-6.5, 6.5] : [-5, 5];
    left.forEach((p, i) => { act(p, kind); p.dir = left.length === 3 && i === 1 ? 's' : i ? 'w' : 'e'; p.hug = [mid[0] + xs[i], mid[1] + (left.length === 3 && i === 1 ? 2 : i * .01), left]; });
    const G = GREET[kind]; if (G) {
      const old = left.slice().sort((p, q) => years(q) - years(p)), hand = (p, d) => { const h = !G.frente && Avatar.hand(p.look, d, kind === 'cotovelo' ? 'cotovelo' : 'maoF'); return kind === 'cafune' ? 10 : h ? Math.abs(h.x) : 11; }, w = [hand(left[0], 'e'), hand(left[1], 'w')];
      left.forEach((p, i) => { p.hug[0] = mid[0] + (i ? w[1] : -w[0]); p.greet = { i, y: old[1] === p && years(p) < years(old[0]), beats: 0 }; if (G.frente) p.dir = 's'; if (p.npc) { p.stopT = performance.now() + ACTS[kind] + 300; p.free = false; } });
      G.fala.forEach(([ms, who, t]) => setTimeout(() => { const p = old[who]; if (doing(p) !== kind) return; left.forEach(o => o.st.querySelectorAll('.balao').forEach(b => b.remove())); bubble(p, t, 1500); }, ms));
    }
    if (kind === 'familia') bubble(left[1], 'família, família, família!', 3600, 'nota');
  }
  // what somebody does with the body in the middle of a greeting
  function greeting(p) {
    const k = doing(p), G = GREET[k]; if (!G || !p.greet || !p.hug) return null; const t = ACTS[k] - (p.actT - performance.now()), { i, y } = p.greet, s = i ? -1 : 1, on = t > 260 && t < ACTS[k] - 260, h = { dir: G.frente ? 's' : i ? 'w' : 'e', gesture: G.gesto(t, i, y), dx: 0, up: 0 };
    if (!on) return h; if (calm) return h;
    if (G.treme) h.up = beat(t, 130) ? 1 : 0; if (G.inclina) h.dx = s * (beat(t, 420) ? 6 : 1); if (G.pula && y) h.up = t > 1500 && beat(t, 160) ? 2 : 0;
    if (G.danca) { h.dx = Math.round(Math.sin(t / 330) * 5); h.pose = Avatar.walkPose(t / 26, p.look); h.up = beat(t, 330) ? 1 : 0; }
    if (k === 'timidos') h.dx = Math.round(Math.sin(t / 500 + i * 2)); const b = G.passo?.(t); if (b && !i) { const n = Math.floor(t / b); if (n !== p.greet.beats) { p.greet.beats = n; spark = { x: (p.hug[2][0].x + p.hug[2][1].x) / 2, y: (p.hug[2][0].y + p.hug[2][1].y) / 2, t: performance.now() }; if (p === me || p.hug[2].includes(me)) J.bip([523, 659, 784, 659][n % 4], .07, 'triangle', .05); } }
    return h;
  }
  // how far to shift p on screen so its hand meets the other's half way
  function lean(p) {
    if (CUDDLE[doing(p)] && p.hug) { if (p.route.length || p.free || p.seat) { p.hug[2].forEach(o => { o.actT = 0; }); return [0, 0]; } const [x, y] = Casa.toScreen(p.x, p.y), left = p.actT - performance.now(), e = Math.max(0, Math.min(1, (ACTS[p.act] - left) / 260, left / 260)); return [(p.hug[0] - x) * e, (p.hug[1] - y) * e]; }
    if (doing(p) !== 'toca' || !p.mate || p.seat) return [0, 0]; const q = p.mate, a = Avatar.hand(p.look, p.dir, 'highfive', p.seat ? 'sit' : 'stand'), b = Avatar.hand(q.look, q.dir, 'highfive', q.seat ? 'sit' : 'stand'); if (!a || !b) return [0, 0];
    const [ax, ay] = Casa.toScreen(p.x, p.y), [bx, by] = Casa.toScreen(q.x, q.y), left = p.actT - performance.now(), e = Math.max(0, Math.min(1, (ACTS.toca - left) / 140, left / 160)) * (q.seat ? 1 : .5), lim = v => Math.max(-22, Math.min(22, v * e));
    return [lim(bx + b.x - ax - a.x), lim(by + b.y - ay - a.y)];
  }
  const gap2 = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);

  /* ---------- header ---------- */
  Icone.poe(); document.querySelectorAll('.damas .d-topo button,.xadrez .d-topo button').forEach(b => b.insertAdjacentHTML('beforebegin', '<button class="ic bconv" type="button" aria-label="Conversa" aria-expanded="false">' + Icone('conversa') + '</button>'));
  trilha = Trilha.criar(); trilha.botao($('som'));
  $('bmic').onclick = toggleMic; micPaint();
  $('bdados').onclick = () => { const el = dados.painel(); $('bdados').classList.remove('nova'); J.painel('Seus dados', el, { aoFechar: el.fecha }); };
  $('bplanta').onclick = () => panel('plan'); $('bmissoes').onclick = () => J.painel('Missões', missoes.painel());
  // what each person wants on the screen; arrows and gestures start on only where there is touch
  const TELA = [['setas', 'Joystick para andar', 'Encoste em qualquer lugar e arraste: ele aparece ali. Desligado, você anda tocando no chão', TOUCH], ['gestos', 'Botões de gestos', 'Dash, item da mão, Soco, Joia, Salute, Sim, Não e Saudar', TOUCH], ['zoom', 'Aproximar e afastar', 'Os botões + e −', true], ['mapinha', 'Mini mapa', 'Você, as pessoas e as portas em volta', true], ['nomes', 'Nomes das pessoas', 'As plaquinhas em cima de cada um', true], ['filtro', 'Filtro da conversa', 'Esconde links, contatos e palavrões nas mensagens novas', true]], mostra = { ...Object.fromEntries(TELA.map(([k, , , v]) => [k, v])), ...store.get('tela', {}) };
  const arruma = () => TELA.forEach(([k]) => { document.body.classList.toggle('com-' + k, !!mostra[k]); document.body.classList.toggle('sem-' + k, !mostra[k]); document.body.classList.toggle('canhoto', mostra.lado === 'd'); document.body.style.setProperty('--seta', { p: .8, m: 1, g: 1.4 }[mostra.tam] || 1); talkLog.filtro = !!mostra.filtro; }); arruma();
  $('bopcoes').onclick = () => {
    const el = document.createElement('div'); el.append(...TELA.map(([k, t, d]) => { const l = document.createElement('label'), s = document.createElement('span'), m = document.createElement('small'), i = document.createElement('input'); l.className = 'liga'; i.type = 'checkbox'; i.setAttribute('role', 'switch'); i.checked = !!mostra[k]; m.textContent = d; s.append(t, m); i.onchange = () => { mostra[k] = i.checked; store.set('tela', mostra); arruma(); }; l.append(s, i); return l; }));
    const escolha = (titulo, k, padrao, ops) => { const c = document.createElement('div'), t = document.createElement('span'); c.className = 'tam'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', titulo); t.textContent = titulo; c.append(t, ...ops.map(([v, r]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = r; b.setAttribute('aria-pressed', (mostra[k] || padrao) === v); b.onclick = () => { mostra[k] = v; store.set('tela', mostra); arruma(); c.querySelectorAll('button').forEach(o => o.setAttribute('aria-pressed', o === b)); }; return b; })); return c; };
    el.children[0].after(escolha('Lado dos botões de gestos', 'lado', 'e', [['d', 'Esquerda'], ['e', 'Direita']])); el.children[0].after(escolha('Tamanho do joystick', 'tam', 'm', [['p', 'Pequeno'], ['m', 'Médio'], ['g', 'Grande']])); el.prepend(escolha('Velocidade ao andar', 'vel', 'n', [['n', 'Normal'], ['r', 'Rápida'], ['m', 'Muito rápida']]));
    const p = document.createElement('p'); p.textContent = 'Vale só neste aparelho.'; el.append(p); if (window.claude?.conta) { const b = document.createElement('button'); b.type = 'button'; b.style.marginTop = '10px'; b.textContent = window.claude.conta.nome ? 'Sua conta: ' + window.claude.conta.nome : 'Entrar ou criar conta'; b.onclick = () => window.claude.conta.abre(); el.append(b); } { const b = document.createElement('button'); b.type = 'button'; b.style.cssText = 'margin:10px 8px 0 0'; b.textContent = 'Versão ' + VERSAO + ': o que há de novo'; b.onclick = () => veNovidades(); el.append(b); } J.painel('Opções', el);
  };
  // null follows the clock of the device; a number stays until the person changes it
  function setHora(h) { fixa = HORAS[h] ? h : null; store.set('periodo', fixa); hora = fixa ?? relogio(); pintaHora(); }
  setInterval(() => { if (fixa === null && hora !== relogio()) { hora = relogio(); pintaHora(); } }, 15000); document.addEventListener('visibilitychange', () => { if (!document.hidden && fixa === null && hora !== relogio()) { hora = relogio(); pintaHora(); } });
  function pintaHora() { bakeDark(); const b = $('bnoite'); b.innerHTML = Icone('hora' + hora); b.setAttribute('aria-label', 'Período do dia: ' + luz().nome + (fixa === null ? ', automático' : '')); document.body.dataset.hora = hora; }
  const horaItem = { id: 'hora', label: 'Período do dia' }; pintaHora();
  $('bnoite').onclick = e => { if (!menu.hidden && menu.dataset.de === 'hora') return closeMenu(); const r = $('bnoite').getBoundingClientRect(); use(horaItem, null, r.left - 6, r.bottom, !e.detail); };
  const ed = Editor.criar({ raiz: $('editor'), sortear: randomLook }), conta = Editor.conta();
  function who() { ed.abrir(me.look); $('apelido').value = me.name || $('apelido').value; $('erro').hidden = true; $('entrar').textContent = me.name ? 'Salvar' : 'Entrar na cidade'; panel('eu'); if (!matchMedia('(pointer:coarse)').matches) $('apelido').focus(); }
  $('bvisual').onclick = who;
  function become(n, look) { const first = !me.name; if (first) Chegada.parte(); me.name = n; me.look = Avatar.clean({ ...look, name: n }); me.nm.textContent = n; me.nm.hidden = false; store.set('eu', { name: n, look: me.look }); document.body.classList.add('nomeada'); $('gestos').hidden = $('bmapinha').hidden = $('setas').hidden = false; share(); return first; }
  // closing the editor without a nickname used to leave the person invisible to everybody else
  function semNome() { if (me.name || cover || $('p-eu').hidden) return; const n = text($('apelido').value, 16) || 'Visitante ' + (10 + Math.floor(Math.random() * 90)); become(n, ed.look()); say('Você entrou como ' + n + '. Para mudar o apelido, clique no botão da carinha.', 7000); }
  $('p-eu').addEventListener('submit', async e => {
    e.preventDefault(); const n = text($('apelido').value, 16); $('erro').hidden = !!n; if (!n) return $('apelido').focus();
    const first = become(n, ed.look()); dlg.close(); $('palco').focus({ preventScroll: true });
    if (first) say('Boas-vindas à cidade! ' + (mostra.setas ? 'Encoste o dedo em qualquer lugar e arraste para andar' : 'Ande pelas setas do teclado ou clicando no chão') + ' e toque nos objetos para usar.', 6000);
    const kept = await conta.gravar(me.look); if (!first) say(kept ? 'Personagem salvo na sua conta.' : 'Personagem salvo só neste navegador.', 4000);
  });
  // The conversation is one window, with the history and the typing line, and it opens over everything: scene, games and panels.
  // Enter opens it to type and an empty Enter closes it. Opened by the button or over a game it stays after sending; otherwise it closes
  let fica = false, volta = null, novas = 0; const noJogo = () => !!loose || damas.aberto || xadrez.aberto, janela = $('conversa'), bconvs = () => document.querySelectorAll('.bconv');
  const pintaConv = () => bconvs().forEach(b => { b.setAttribute('aria-expanded', !janela.hidden); b.setAttribute('aria-label', 'Conversa' + (novas ? ', ' + novas + (novas > 1 ? ' novas' : ' nova') : '')); if (novas) b.dataset.n = novas > 9 ? '9+' : novas; else delete b.dataset.n; });
  const devolve = () => (volta?.isConnected && volta.offsetWidth ? volta : dlg.open ? $('fechar') : $('palco')).focus({ preventScroll: true });
  // everything outside an open panel is frozen, so the window moves into it
  function ancora() { const casa = dlg.open ? dlg : document.body; if (janela.parentElement === casa) return; const l = $('linhas'), foi = janela.contains(document.activeElement), s = l.scrollTop; casa.append(janela); l.scrollTop = s; if (foi) $('msg').focus(); }
  function openChat(v, segura) {
    if (!me.name) return; const at = document.activeElement;
    if (v) {
      if (janela.hidden) fica = false; fica ||= !!segura || noJogo() || dlg.open; if (!janela.contains(at)) volta = at?.closest('.bconv') || at === document.body ? noJogo() ? document.querySelector('.damas:not([hidden]) canvas,.xadrez:not([hidden]) .d-tab>canvas,#qcorpo canvas') || $('quadro') : null : at;
      if (noJogo()) dispatchEvent(new Event('blur')); // lets go of any key the game is holding
      held.clear(); tapUntil = 0; zap?.aberto && zap.abre(false); ancora(); janela.hidden = false; novas = 0; $('linhas').scrollTop = 1e6; $('msg').focus();
    } else { emojis(false); const foi = janela.contains(at); janela.hidden = true; if (foi || at === document.body || at?.closest('.bconv')) devolve(); }
    pintaConv();
  }
  // whatsup: only on the site, where the server can keep a group closed
  const zap = SITE && window.claude.conta?.zap ? Zap.criar({
    zap: window.claude.conta.zap, janela: $('zap'), botao: $('bzap'), toque: TOUCH, conta: () => { zap.abre(false); window.claude.conta.abre(); }, pessoa: id => folk.get(id), filtro: () => talkLog.filtro,
    abriu(v) { me.zap = v; if (v) { if (me.afk) afk(false); if (!janela.hidden) openChat(false); held.clear(); } else $('palco').focus({ preventScroll: true }); share(); },
    novas(n) { if (n) $('bzap').dataset.n = n > 9 ? '9+' : n; else delete $('bzap').dataset.n; $('bzap').setAttribute('aria-label', 'WhatsUp, conversas privadas' + (n ? ', ' + n + (n > 1 ? ' novas' : ' nova') : '')); },
    toca() { J.bip(880, .08, 'square', .03); J.bip(1175, .1, 'square', .03, .1); }
  }) : null; $('bzap').hidden = !zap; $('bzap').onclick = () => me.name && zap.abre(!zap.aberto);
  const enviado = () => { $('msg').value = ''; if (!fica) return openChat(false); emojis(false); noJogo() && !dlg.open && !TOUCH ? devolve() : $('msg').focus(); };
  $('gestos').hidden = $('setas').hidden = $('bmapinha').hidden = !me.name; document.body.classList.toggle('nomeada', !!me.name);
  janela.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); openChat(false); } });
  document.addEventListener('click', e => { if (e.target.closest?.('.bconv')) openChat(janela.hidden, true); }); $('xconversa').onclick = () => openChat(false);
  // over a game Enter belongs to the conversation; Space still plays
  addEventListener('keydown', e => { if (e.key !== 'Enter' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !noJogo() || dlg.open || !me.name || e.target.closest?.('button,input,textarea,select,a,label')) return; e.preventDefault(); e.stopImmediatePropagation(); openChat(true); }, true);
  $('chat').addEventListener('submit', e => { e.preventDefault(); const s = text($('msg').value, 160); if (!s) return openChat(false); if (/^\/ *afk$/i.test(s)) { enviado(); return afk(!me.afk); } if (me.afk) afk(false); if (!myPace()) return say('Calma! Espere uns segundinhos para mandar outra.'); msgs = [...msgs, { i: ++msgId, t: Date.now(), s }].slice(-3); talk(me, s, msgId, true); callDog(s); share(); enviado(); });
  const emojis = v => { $('escolha').hidden = !v; $('bemoji').setAttribute('aria-expanded', v); }; $('bemoji').onclick = () => emojis($('escolha').hidden);
  '😀 😂 😊 😍 😎 🤔 😮 😢 😡 😴 🥳 🤯 👋 👍 👏 🙌 🙏 💪 ❤️ 🔥 🎉 ✨ ☕ 🍕'.split(' ').forEach(e => { const b = document.createElement('button'); b.type = 'button'; b.textContent = e; b.onclick = () => { const m = $('msg'); if (m.value.length + e.length <= 160) m.setRangeText(e, m.selectionStart, m.selectionEnd, 'end'); m.focus(); }; $('escolha').append(b); });
  // The account copy follows the person to other browsers; whatever they did meanwhile here wins
  (async () => {
    const was = me.look, idle = () => me.look === was && !ed.mexeu() && (me.name ? !dlg.open : !$('apelido').value), kept = await conta.ler();
    if (kept?.name && idle()) { const first = become(text(kept.name, 16), kept); if (first && dlg.open && !$('p-eu').hidden) dlg.close(); return; }
    const u = await window.claude?.use?.('user').catch(() => null); if (saved || me.name || !u || !await u.isOwner() || !idle()) return;
    me.look = Avatar.clean(DONO); $('apelido').value = 'jogador'; ed.abrir(me.look);
  })();
  const setZoom = z => { zoom = Math.max(1, Math.min(5, z)); store.set('zoom', zoom); fit(); };
  $('mais').onclick = () => setZoom(zoom + 1); $('menos').onclick = () => setZoom(zoom - 1);
  function fit() { view.w = Math.ceil(innerWidth / zoom); view.h = Math.ceil(innerHeight / zoom); cvs.width = innerWidth; cvs.height = innerHeight; cam = null; closeMenu(); }
  addEventListener('resize', fit);

  /* ---------- frame ---------- */
  // Speed is even on screen, not on the grid: 60 px/s, with vertical moves weighted because the floor is foreshortened.
  // floor pixels per second; the floor is seen at an angle, so moving up or down the screen takes longer
  const VEL = { n: 1, r: 1.5, m: 2.1 }; let shift = false; ['keydown', 'keyup'].forEach(t => addEventListener(t, e => { shift = e.shiftKey && !typing(e.target); })); addEventListener('blur', () => { shift = false; });
  const PACE = 56, cost = (dx, dy) => Math.hypot((dx - dy) * 16, (dx + dy) * 8 * 1.6);
  // what the feet cover, in the units Avatar.walkPose expects: screen pixels, longer when walking straight up or down
  const tread = (dx, dy) => { const a = (dx - dy) * 16, b = (dx + dy) * 8; return Math.abs(a) < Math.abs(b) * .5 ? Math.abs(b) * 1.7 : Math.hypot(a, b); };
  function advance(p, dt) {
    if (p.hop < 1) p.hop = Math.min(1, p.hop + dt / (calm ? .01 : .22));
    if (!p.route.length && !p.free) p.walked = p.dog ? 5 : Avatar.stride(p.look) / 4; // the first step leaves from feet together
    let left = dt * PACE; if (!p.mine) { let far = 0, x = p.x, y = p.y; p.route.forEach(q => { far += cost(q[0] - x, q[1] - y); [x, y] = q; }); if (far > 130) left *= far > 260 ? 3 : 1.5; } else if (!icy(p)) left *= Math.max(VEL[mostra.vel] || 1, shift ? 1.7 : 1);
    if (icy(p) && (p.route.length || !p.mine)) { left *= 1.8; if (p.mine) ice = [0, 0]; } if (p.dog && p.run) left *= 2; if (p.mine && climbing) left *= 1.5;
    if (p.fast) { if (p.route.length && (p.fast === true || performance.now() < p.fast)) { left *= p.fast === true ? 4.5 : 2.6; if (p.av) (p.trail ||= []).push({ ...p.av, dir: p.dir, t: performance.now() }); } else p.fast = false; }
    while (left > 0) {
      if (!p.route.length) { if (p.mine) steer(left); break; }
      if (p.mine) p.free = false;
      const [x, y] = p.route[0], dx = x - p.x, dy = y - p.y, c = cost(dx, dy); if (c > .5) face(p, dx, dy);
      if (c <= left) { p.x = x; p.y = y; p.route.shift(); left -= c; p.walked += tread(dx, dy); if (!p.route.length) { if (p.mine) { arrive(); if (!me.route.length && !me.seat) share([x, y]); if (!me.route.length) break; } else { const f = p.done; p.done = null; f?.(); break; } } } else { p.x += dx * left / c; p.y += dy * left / c; p.walked += tread(dx, dy) * left / c; left = 0; }
    }
    [p.tx, p.ty] = tileOf(p);
  }
  // for "Seus dados": how far this step went, and whether it was a run. Seats, doors and travels are not steps
  const passos = (x, y) => { const d = Math.hypot(me.x - x, me.y - y); if (d > 0 && d < 1.5 && !me.seat && me.name && !cover) dados.soma(me.fast || shift || (VEL[mostra.vel] || 1) > 1 || icy(me) ? 'correu' : 'andou', d * Dados.METRO); };
  // where the person is, to come back to the same spot next time
  let ondeT = 0, ondeN = null; const anotaOnde = () => { if (!me.name || cover || window.claude?.conta?.parou) return; const n = isle(me), [x, y] = tileOf(), v = [n, x - n * UP, y, me.dir]; ondeT = performance.now(); ondeN = n; if (JSON.stringify(v) !== JSON.stringify(store.get('onde', 0))) store.set('onde', v); };
  addEventListener('pagehide', anotaOnde, true); document.addEventListener('visibilitychange', () => { if (document.hidden) anotaOnde(); }, true);
  let areaN = null, relogioT = performance.now(), noTrono = null, tronoT = 0;
  setInterval(() => {
    const now = performance.now(), dt = Math.min(2, (now - relogioT) / 1000); relogioT = now; if (document.hidden || !me.name || cover) return; dados.soma('tempo', dt); if (me.afk) dados.soma('afk', dt); const n = isle(me) === 1 ? 0 : isle(me); if (PASSEIOS.has(n)) { dados.visita(n); if (!me.afk) { dados.fica(n, dt, n !== areaN); areaN = n; } } if (climbing !== 'porta' && (isle(me) !== ondeN || now - ondeT > 45000)) anotaOnde();
    if (!me.seat || !THRONES.has(me.seat)) noTrono = null; else if (noTrono !== me.seat) { noTrono = me.seat; tronoT = now; } else if (tronoT && now - tronoT > 3500) { tronoT = 0; dados.soma('cocos'); say(pick(['Ploft!', 'Alívio…', 'Missão cumprida. Não esqueça a descarga!', 'Mais um para a conta!'])); }
  }, 1000);
  /* The cathedral bell tolls every full hour, as many times as the hour says. Whoever is far away hears it lower; inside the shops it is not heard */
  const SINO = { t: -1e9, n: 0, k: 0, hora: -1, passo: 1700 }, dobra = n => { SINO.t = performance.now(); SINO.n = n; SINO.k = 0; };
  function sinoPasso() {
    const d = new Date(), h = d.getHours(); if (SINO.hora !== h) { if (!d.getMinutes() && d.getSeconds() < 8) dobra(h % 12 || 12); SINO.hora = h; }
    if (SINO.k >= SINO.n || performance.now() < SINO.t + SINO.k * SINO.passo + 400) return; SINO.k++; if (cover || !me.name || document.hidden) return;
    const n = isle(me), [X, Y] = noMundo(me.x, me.y), [a, b] = MUNDO[7], v = n === 41 ? 1 : MUNDO[n] ? Math.max(.2, (1 - Math.hypot(X - a - 70, (Y - b - 17) * 1.2) / 110) ** 2) : n < 2 ? .1 : 0; if (!v) return;
    [[196, 2.6, .05], [392, 2.2, .08], [466, 1.5, .03], [587, 1.1, .03], [784, 1.3, .03], [1175, .5, .015]].forEach(([f, s, k]) => J.bip(f, s, 'sine', k * v));
  }
  // the bell of the tower swings while it tolls: only the changed part of the picture is drawn again
  const sinoGira = n => { const e = performance.now() - SINO.t, lado = Math.floor((e + 200) / (SINO.passo / 4)) % 4; if (e > SINO.n * SINO.passo + 600 || lado % 2) return; const nome = lado ? 'torreD' : 'torreE', o = Volumes.L[nome], [x, y] = Casa.toScreen(n.item.x + 7, n.item.y + 3.45, 90); g.drawImage(Volumes.imagem(nome), Math.round(x) - o.x - cam.x, Math.round(y) - o.y - cam.y); };
  function update(dt) { sinoPasso(); if (veil?.fn && performance.now() - veil.t > 240) { const f = veil.fn; veil.fn = null; f(); } const [x0, y0] = [me.x, me.y]; folk.forEach(p => advance(p, dt)); passos(x0, y0); mao.passo(dt); advance(dog, dt); dogLife(); room(); hear(); voice(); reach(); tableLife(); npcLife(dt); if (isle(me) > 3) lugar()?.passo?.(J, dt); if (me.name && !cover && !climbing) missoes.passo(isle(me), me.x - isle(me) * UP, me.y); }
  const coisasDe = n => { const f = Casa.PLACES[n]?.coisas; if (!f) return []; if (n === isle(me)) return f(J) || []; try { foco = n; return f(J) || []; } catch { return []; } finally { foco = null; } };
  const paradas = n => [...folk.values(), ...npcs].filter(p => p.seat && p.vaga && isle(p) === n && rodas(p)).map(p => ({ x: p.vaga[0] - n * UP + .5, y: p.vaga[1] + .5, h: 24, pinta: (g, X, Y) => { g.fillStyle = 'rgba(29,33,48,.28)'; g.fillRect(X - 10, Y - 1, 20, 3); g.fillRect(X - 7, Y - 2, 14, 5); Avatar.vazia(g, p.look, { x: X, y: Y, dir: p.vaga[2] }); } }));
  function sortVisible(top = isle(me)) {
    const z = here(), vis = [], seen = new Set(), out = [], box = { sx: cam.x, sy: cam.y, img: { width: view.w, height: view.h } };
    const home = isle(me), frente = top !== home && FUNDO.indexOf(top) > FUNDO.indexOf(home), [mx, my] = Casa.toScreen(...(([x, y]) => [x + .5, y + .5])(top === home ? [me.x, me.y] : (([a, b]) => [me.x + a, me.y + b])(desvio(home, top)))), perto = { sx: mx - 70, sy: my - 80, img: { width: 140, height: 90 } };
    const [ux, uy] = top === home ? [me.x, me.y] : (([a, b]) => [me.x + a, me.y + b])(desvio(home, top)), corpo = { sx: mx - 9, sy: my - 46, img: { width: 18, height: 40 } };
    (porIlha[top] || []).forEach(n => { const want = n.item?.copa && n.item.w === 1 && n.item.copa > 20 && n.box[0] + n.box[1] > ux + uy + .3 && rects(n.get(), corpo) ? .4 : frente ? ((n.box[1] < 1.2 && !n.item?.fachada && !n.item?.vazado || n.item?.predio) && rects(n.get(), perto) ? .12 : 1) : n.item?.predio ? (top === home && me.y < n.box[1] && rects(n.get(), perto) ? .12 : 1) : n.tall ? (n.wall.tall(z) ? 1 : 0) : n.ghost && n.ghost.split(' ').includes(z) ? 0 : n.flight2 && climbing === true && !top && me.y < 14.4 && me.x > 24.4 ? .25 : 1; n.a = calm ? want : n.a + (want - n.a) * .22; if (Math.abs(n.a - want) < .02) n.a = want; if (n.a > 0 && rects(n.get(), box)) vis.push(n); });
    const extra = new Map(), avs = [];
    [...folk.values(), ...npcs, dog].forEach(p => { if (isle(p) !== top) return;
      const s = p.seat, h = s ? p.hop : 1, px = p.x + (s ? s.ox : .5), py = p.y + (s ? s.oy : .5), z0 = s ? s.z : p === me && climbing === true && !top && p.x > 24.4 ? Casa.stair(p.x, p.y) : 0; let [ax, ay] = Casa.toScreen(px, py, s ? s.lie ? s.z : s.z - 7 : z0);
      if (h < 1) { const [fx, fy] = Casa.toScreen(p.from[0] + .5, p.from[1] + .5), e = h * h * (3 - 2 * h); ax = fx + (ax - fx) * e; ay = fy + (ay - fy) * e - Math.sin(h * Math.PI) * 5; }
      const [lx, ly] = lean(p); ax += lx; ay += ly; const sw = s && h === 1 && swingOf(s); if (sw) { const v = sw[0].swing[(quick + sw[1] * 3) % 8] * 2; ax -= v * 16; ay += v * 8 - Math.abs(v) * 9; } if (p === me && slideT) ay -= Math.max(0, 22 - (p.x - slideT) * 13); const M = p.dog ? Lani : Avatar;
      const av = { avatar: p, a: 1, ax, ay, box: [px - .2, py - .2, z0 && !s ? z0 + 14 : z0, px + .2, py + .2, z0 + (p.dog ? 38 : 60)], behind: [], rect: { sx: ax - M.AX - 2, sy: ay - M.AY - 2, img: { width: M.W + 4, height: M.H + 4 } } }; p.av = av;
      if (s?.lie && h === 1) { const L = Avatar.LIE; av.lying = true; const q = s.deita || 0, [a, b, c, d] = [[.4, .4, .4, 2.9], [.4, .4, 2.9, .4], [.4, 2.9, .4, .4], [2.9, .4, .4, .4]][q]; av.box = [px - a, py - b, s.z, px + c, py + d, s.z + 16]; av.rect = { sx: ax - (q === 1 || q === 2 ? L.W - L.AX : L.AX) - 2, sy: ay - (q > 1 ? L.H - L.AY : L.AY) - 2, img: { width: L.W + 4, height: L.H + 4 } }; }
      if (!rects(av.rect, box)) return; vis.forEach(n => { if (!rects(n.get(), av.rect, 2)) return; const o = Casa.order(av.box, n.box); if (o > 0) av.behind.push(n); else if (o < 0) extra.has(n) ? extra.get(n).push(av) : extra.set(n, [av]); }); avs.push(av);
    });
    avs.sort((a, b) => a.box[0] + a.box[1] - b.box[0] - b.box[1]).forEach((a, i) => avs.slice(0, i).forEach(b => a.behind.push(b))); vis.push(...avs);
    [...(top > 3 && coisasDe(top) || []), ...Chegada.coisas(top), ...missoes.coisas(top), ...mao.lixo(top), ...paradas(top)].forEach(c => { // things a place moves by itself: balls, fish, karts
      const { x, y, z = 0, w = .5, d = .5, h = 12, r = 30 } = c, X = x + top * UP, [ax, ay] = Casa.toScreen(X, y, z), n = { coisa: c, a: c.a ?? 1, ax, ay, box: [X - w / 2, y - d / 2, z, X + w / 2, y + d / 2, z + h], behind: [], rect: { sx: ax - r, sy: ay - r * 2, img: { width: r * 2, height: r * 3 } } }; if (!rects(n.rect, box)) return;
      vis.forEach(q => { const o = q.avatar || q.coisa ? (q.box[0] + q.box[1] + q.box[3] + q.box[4] < n.box[0] + n.box[1] + n.box[3] + n.box[4] ? 1 : -1) : rects(q.get(), n.rect, 2) ? Casa.order(n.box, q.box) : 0; if (o > 0) n.behind.push(q); else if (o < 0) extra.has(q) ? extra.get(q).push(n) : extra.set(q, [n]); }); vis.push(n); });
    const V = new Set(vis), visit = n => { if (seen.has(n)) return; seen.add(n); n.behind.forEach(b => V.has(b) && visit(b)); extra.get(n)?.forEach(visit); out.push(n); }; vis.forEach(visit); return out;
  }
  // Everybody standing in front of a mirror shows up in its glass, turned around, a little smaller with the distance
  const TURN = { y: { ne: 'sw', sw: 'ne', se: 'se', nw: 'nw', e: 's', s: 'e', w: 'n', n: 'w' }, x: { se: 'nw', nw: 'se', ne: 'ne', sw: 'sw', e: 'n', n: 'e', s: 'w', w: 's' } };
  function reflect(it, snap) {
    const m = it.mirror, Y = m.ax === 'y', L = (Y ? it.y : it.x) + m.at, from = (Y ? it.x : it.y) + m.a, len = m.w / 16, zn = here(), at = (t, z) => { const [a, b] = Y ? Casa.toScreen(t, L, z) : Casa.toScreen(L, t, z); return [snap(a - cam.x), snap(b - cam.y)]; };
    const all = [...folk.values(), ...npcs, dog].filter(p => p.av && !p.seat && Casa.zone(...tileOf(p)) === Casa.zone(it.x, it.y)).map(p => ({ p, t: (Y ? p.x : p.y) + .5, d: (Y ? p.y : p.x) + .5 - L })).filter(q => q.d > 0 && q.d < 5 && q.t > from - .8 && q.t < from + len + .8).sort((a, b) => b.d - a.d); if (!all.length || !zn) return;
    const [x0, y0] = at(from, m.top), [u, v, w, h] = m.in; g.save(); g.beginPath(); for (let i = u; i < u + w; i++) g.rect(Y ? x0 + i : x0 - 1 - i, y0 + (i >> 1) + v, 1, h); g.clip();
    all.forEach(({ p, t, d }) => { const mid = from + len / 2, [X, G] = at(mid + (t - mid) * .55, 1 + d * 2.4), dir = TURN[m.ax][p.dir] || p.dir, moving = p.route.length || p.free, k = Math.max(.72, 1 - d * .06), deed = p.dog ? '' : doing(p); g.save(); g.translate(X, G); g.scale(k, k);
      if (p.dog) Lani.draw(g, { x: 0, y: 0, dir, pose: p.route.length ? Lani.walkPose(p.walked) : p.mood || 'stand', wag: 0, roupa: dog.roupa });
      else Avatar.draw(g, p.look, { x: 0, y: 0, dir, pose: moving ? Avatar.walkPose(p.walked, p.look) : 'stand', gesture: signOf(p), breath: calm || moving ? 0 : Avatar.breathe(performance.now(), p.seed) }); g.restore(); });
    g.imageSmoothingEnabled = false; g.globalAlpha = .22; g.fillStyle = '#dff1f1'; g.fillRect(Math.min(x0, x0 - m.w) - 2, y0, m.w * 2 + 4, m.top + 20); g.restore();
  }
  const noite = { c: document.createElement('canvas') };
  // the sea around the island: the same colour as the edge of the last pieces, with short waves that stay on the water
  function mar(now) { const [a, b] = salto(2); Mar.pinta(g, cam.x + a, cam.y + b, view.w, view.h, calm ? 0 : now); }
  // land that is still being painted shows in its plain colour, never as a hole of sea
  function rascunho(chao, prontas) { FUNDO.forEach(n => { if (Terras.COSTA[n] || prontas.some(q => q.n === n)) return; const [a, b] = salto(n), w = MUNDO[n][2], l = [[0, 0], [w, 0], [w, 20], [0, 20]].map(([x, y]) => { const [X, Y] = Casa.toScreen(n * UP + x, y); return [X - chao.x - a, Y - chao.y - b]; }), xs = l.map(q => q[0]), ys = l.map(q => q[1]); if (Math.max(...xs) < 0 || Math.max(...ys) < 0 || Math.min(...xs) > view.w || Math.min(...ys) > view.h) return; g.fillStyle = { n: '#ebf2fa', m: '#9db894', g: '#69995a', a: '#ecd3a0', c: '#c4b9a4' }[MUNDO[n][3]]; g.beginPath(); l.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }); }
  function draw(now, dt) {
    const [lx0, ly0] = isle(me) > 3 && cam && lugar()?.olha?.(J) || [0, 0], [cx, cy] = Casa.toScreen(me.x + .5, me.y + .5, 25), gx = cx - view.w / 2 + lx0, gy = cy - view.h / 2 + ly0 - (isle(me) === 91 && me.x < Terras.PORTAO[0] + 3 ? Math.min(60, view.h * .2) : 0) + Tela.sobe() / zoom; // looks up a little in front of the house, which is tall
   
    if (!cam) cam = { fx: gx, fy: gy }; const k = calm ? 1 : 1 - Math.exp(-dt * 7), snap = v => Math.round(v * zoom) / zoom; cam.fx += (gx - cam.fx) * k; cam.fy += (gy - cam.fy) * k; const [ax, ay] = Casa.toScreen(me.x + .5, me.y + .5); cam.x = snap(ax) - snap(ax - cam.fx); cam.y = snap(ay) - snap(ay - cam.fy); /* same rounding as the character, so it does not shiver */ g.setTransform(zoom, 0, 0, zoom, 0, 0); g.imageSmoothingEnabled = false;
    g.globalCompositeOperation = 'source-over'; if (MUNDO[isle(me)]) mar(now); else if (luz().ceu) g.drawImage(skyOf(), 0, 0); else { g.fillStyle = luz().fundo; g.fillRect(0, 0, view.w, view.h); } if (lugar()?.paisagem) Vista.pinta(g, cam, view, isle(me), lugar(), Math.max(0, HORAS.indexOf(luz()))); const place = isle(me), chao = cam, partes = vizinhas(place).map(n => { const [a, b] = salto(n), [u, v] = OFF(n), S = Casa.sizeOf(n), q = { n, s: [a, b], cam: { ...chao, x: chao.x + a, y: chao.y + b }, x: u - chao.x - a, y: v - chao.y - b, w: S.w, h: S.h }; return q; }).filter(q => q.n === place || q.x < view.w && q.y < view.h && q.x + q.w > 0 && q.y + q.h > 0 && feitas.has(q.n) && sheets[q.n]);
    garante(place); if (MUNDO[place]) rascunho(chao, partes); partes.forEach(q => g.drawImage(sheet(q.n), q.x, q.y)); if (MUNDO[place]) { const [a, b] = salto(2), [u, v] = Casa.toScreen(2 * UP, 0); Mar.ondas(g, cam.x + a - u, cam.y + b - v, view.w, view.h, calm ? null : now); Mar.corrente(g, cam.x + a - u, cam.y + b - v, view.w, view.h, calm ? 0 : now); }
    const tile = (x, y, col) => { [x, y] = daqui(x, y); const [a, b] = Casa.toScreen(x + .5, y); g.fillStyle = col; const X = a - 8 - cam.x, Y = b - 4 - cam.y; for (let i = 0; i < 16; i++) { const h = Math.floor(i / 2); [[X - 1 - i, Y + h], [X + i, Y + h], [X - 1 - i, Y + 15 - h], [X + i, Y + 15 - h]].forEach(q => g.fillRect(q[0], q[1], 1, 1)); } };
    if (hover && !hover.it) tile(hover.x, hover.y, '#ffffff'); if (mark) tile(mark.x, mark.y, '#e8623a');
    drawn = []; [...folk.values(), ...npcs, dog].forEach(p => { p.av = null; });
    partes.forEach(q => { cam = q.cam; const l = sortVisible(q.n); l.forEach(n => { n.salto = q.s; if (n.avatar) n.avatar.av.cam = q.cam; }); drawn.push(...l);
    l.forEach(n => {
      g.globalAlpha = n.a; if (n.coisa) { g.save(); foco = q.n === place ? null : q.n; try { n.coisa.pinta(g, snap(n.ax - cam.x), snap(n.ay - cam.y), J); } finally { foco = null; } g.restore(); g.imageSmoothingEnabled = false; return; }
      if (n.avatar?.dog) {
        const X = snap(n.ax - cam.x), Y = snap(n.ay - cam.y), walk = dog.route.length > 0, now = performance.now(), wag = calm ? 0 : Math.floor(now / (dog.mood === 'happy' || walk ? 150 : 420)) % 2, pose = walk ? Lani.walkPose(dog.walked) : dog.mood || 'stand', top = Lani.head(dog.dir, pose);
        const ball = (x, y) => { g.fillStyle = '#1d2130'; g.fillRect(x - 3, y - 2, 6, 4); g.fillRect(x - 2, y - 3, 4, 6); g.fillStyle = '#cfe08a'; g.fillRect(x - 2, y - 2, 4, 4); g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 2, 1); };
        if (dog.run === 1) { const [a, b] = Casa.toScreen(world.lani[0][0] + .5, world.lani[0][1] + .5, 3); ball(snap(a - cam.x), snap(b - cam.y)); }
        g.fillStyle = 'rgba(29,33,48,.28)'; g.fillRect(X - 11, Y - 1, 22, 3); g.fillRect(X - 9, Y - 2, 18, 5); g.save(); g.translate(X, Y); Lani.draw(g, { x: 0, y: 0, dir: dog.dir, pose, wag, roupa: dog.roupa }); g.restore(); g.imageSmoothingEnabled = false;
        if (dog.run === 2 && (walk || dog.mood !== 'happy')) ball(X + top.x + (dog.dir[1] === 'e' ? 6 : -6), Y + top.y + 11);
        if (dog.mood === 'happy' && !walk) [0, .33, .66].forEach((o, i) => { const e = calm ? o : (now / 1300 + o) % 1, x = Math.round(X + top.x + [-6, 5, 0][i]), y = Math.round(Y + top.y - 4 - e * 14); g.globalAlpha = 1 - e * e; g.fillStyle = '#e2583a'; g.fillRect(x - 2, y, 2, 2); g.fillRect(x + 1, y, 2, 2); g.fillRect(x - 2, y + 1, 5, 2); g.fillRect(x - 1, y + 3, 3, 1); g.fillRect(x, y + 4, 1, 1); }); g.globalAlpha = 1;
        return;
      }
      const zzz = (p, X, Y) => { const now = performance.now(); [0, .33, .66].forEach((o, i) => { const e = calm ? o + .15 : (now / 3600 + o + p.seed) % 1, z = 3 + Math.floor(e * 4), x = Math.round(X + 9 + e * 9 + (calm ? 0 : Math.sin(e * 8 + i) * 2)), y = Math.round(Y - 12 - e * 24); g.globalAlpha = n.a * Math.min(1, (1 - e) * 2, e * 8); [['#1d2130', 1], ['#ffffff', 0]].forEach(([c, d]) => { g.fillStyle = c; g.fillRect(x + d, y + d, z, 1); g.fillRect(x + d, y + z - 1 + d, z, 1); for (let k = 1; k < z - 1; k++) g.fillRect(x + z - 1 - k + d, y + k + d, 1, 1); }); }); g.globalAlpha = n.a; };
      if (n.lying) { const p = n.avatar, X = snap(n.ax - cam.x), Y = snap(n.ay - cam.y), now = performance.now();
        g.save(); g.translate(X, Y); const q = p.seat.deita || 0; g.scale(q === 1 || q === 2 ? -1 : 1, q > 1 ? -1 : 1); Avatar.draw(g, p.look, { x: 0, y: 0, pose: 'lie', cover: p.seat.lie, breath: calm ? 0 : Avatar.breathe(now, p.seed) }); g.restore(); g.imageSmoothingEnabled = false;
        zzz(p, X, Y);
        return;
      }
      if (n.avatar && n.avatar.hug && CUDDLE[doing(n.avatar)] && !GREET[doing(n.avatar)]) { // together at last: the group is one drawing, made once
        const p = n.avatar, l = p.hug[2], t = ACTS[p.act] - (p.actT - performance.now()); if (t > 260 && p.actT - performance.now() > 260 && l.every(o => o.av && o.act === p.act)) {
          if (l.indexOf(p) !== l.length - 1) return; const i = l.length === 3 ? 1 : 0, X = snap(l.reduce((s, o) => s + o.av.ax, 0) / l.length - cam.x), Y = snap(l[i].av.ay - cam.y); g.fillStyle = 'rgba(29,33,48,.28)'; g.fillRect(X - 15, Y - 1, 30, 3); g.fillRect(X - 12, Y - 2, 24, 5);
          if (Avatar.together(g, p.act === 'beijo' ? 'beijo' : 'abraco', l.map(o => o.look), { x: X, y: Y, breath: calm ? 0 : Avatar.breathe(performance.now(), p.seed) }) !== false) { g.imageSmoothingEnabled = false; return; }
        }
      }
      if (n.avatar) { const p = n.avatar;
        const slip = !p.seat && icy(p), moving = (p.route.length || p.free) && !p.seat,  deed = doing(p), nap = !!p.afk && !moving && !deed, fogo = aceso(p), gesture = nap ? 'dorme' : p.zap && !deed && !p.seat?.lie ? digita(p) : signOf(p), pose = p.seat ? 'sit' : nap && !rodas(p) ? 'chao' : deed === 'dash' || fogo ? 'd' + (Math.floor(performance.now() / 60) % 4) : moving ? Avatar.walkPose(slip ? p.walked * .4 : p.walked, p.look) : 'stand', X = snap(n.ax - cam.x), G = snap(n.ay - cam.y), Y = G;
        if (p.trail?.length) { const now = performance.now(); p.trail = p.trail.filter(t => now - t.t < 260 && t.ax); p.trail.forEach((t, i) => { if (i % 3) return; g.globalAlpha = .3 * (1 - (now - t.t) / 260); Avatar.draw(g, p.look, { x: snap(t.ax - cam.x), y: snap(t.ay - cam.y), dir: t.dir, pose }); }); g.globalAlpha = n.a; }
        if (fogo || p.fumo?.length) { // puffs of smoke stay behind and fade
          const now = performance.now(), l = (p.fumo ||= []); if (fogo && !(now - l.at(-1)?.t < 45)) l.push({ x: n.ax, y: n.ay, t: now, d: p.dir }); p.fumo = l.filter(q => now - q.t < 620);
          p.fumo.forEach((q, i) => { const e = (now - q.t) / 620, [a, b] = Avatar.traseira(q.d), r = calm ? 2 : 1 + Math.round(e * 3), x = snap(q.x - cam.x) + Math.round(a * (14 + e * 8)) + i % 3 - 1, y = snap(q.y - cam.y) - 7 + Math.round(b * 12 - e * 7); g.globalAlpha = n.a * .75 * (1 - e); g.fillStyle = e < .25 ? '#ffe3b0' : '#e9edf2'; g.fillRect(x - r, y - r + 1, r * 2 + 1, r * 2 - 1); g.fillRect(x - r + 1, y - r, r * 2 - 1, r * 2 + 1); }); g.globalAlpha = n.a;
        }
        if (!p.seat && rodas(p)) { g.fillStyle = 'rgba(29,33,48,.28)'; g.fillRect(X - 12, G - 1, 24, 3); g.fillRect(X - 9, G - 2, 18, 5); }
        else if (!p.seat) { g.fillStyle = 'rgba(29,33,48,.28)'; g.fillRect(X - 8, G - 1, 16, 3); g.fillRect(X - 6, G - 2, 12, 5); }
        g.save(); g.translate(X, Y); const how = { x: 0, foguete: fogo ? calm ? 0 : performance.now() : undefined, y: 0, dir: nap && !p.seat ? { n: 'se', ne: 'se', nw: 'sw' }[p.dir] || p.dir : p.dir, pose: p.seat && p.hop < .5 && !rodas(p) ? 'stand' : pose, gesture, breath: calm || moving || deed === 'dash' ? 0 : Avatar.breathe(performance.now(), p.seed), ...(deed && !moving && greeting(p)) }, uso = deed === 'usa' ? mao.como(p, how.dir) : null; if (uso) { if (!moving && !p.seat) how.dir = uso.dir; else uso.dir = how.dir; how.gesture = uso.gesture || undefined; how.x += uso.x || 0; how.y += uso.y || 0; } if (p.mao && !how.gesture && !p.zap && !p.carry) how.gesture = 'segura'; if ((!moving || lugar()?.andando) && place > 3 && lugar()?.boneco?.(g, p, how, J)) { g.restore(); g.imageSmoothingEnabled = false; return; } Avatar.draw(g, p.look, how); if (slip && !rodas(p)) { g.fillStyle = '#5f7d92'; g.fillRect(-7, 1, 6, 1); g.fillRect(1, 1, 6, 1); g.fillStyle = '#f4fbff'; g.fillRect(-7, 0, 6, 1); g.fillRect(1, 0, 6, 1); } g.restore(); g.imageSmoothingEnabled = false;
        if (p.seat && p.hop === 1 && THRONES.has(p.seat)) [0, .25, .5, .75].forEach((o, i) => { // green fumes
          const e = calm ? o : (performance.now() / 2600 + o) % 1, x = Math.round(X + [-9, 8, -4, 11][i] + (calm ? 0 : Math.sin(e * 9 + i * 2) * 3)), y = Math.round(Y - 4 - e * 34), r = e < .15 ? 1 : e < .55 ? 2 : 3;
          g.globalAlpha = n.a * Math.min(1, e < .1 ? e * 10 : (1 - e) * 1.6); g.fillStyle = '#3f7d2c'; g.fillRect(x - r, y - r + 1, r * 2 + 1, r * 2 - 1); g.fillRect(x - r + 1, y - r, r * 2 - 1, r * 2 + 1); g.fillStyle = '#8fd14a'; g.fillRect(x - r + 1, y - r + 1, r * 2 - 1, r * 2 - 1); g.globalAlpha = n.a;
        });
        if (!p.zap || deed) mao.pinta(g, p, X, Y, how.dir, uso, !!p.seat, Avatar.naMao(p.look, how));
        return;
      }
      const s = n.get(); if (hover?.it && n.item === hover.it) { g.filter = 'brightness(1.16)'; g.drawImage(s.img, s.sx - cam.x, s.sy - cam.y); g.filter = 'none'; } else g.drawImage(s.img, s.sx - cam.x, s.sy - cam.y); if (n.item?.id === 'pd7_catedral' && SINO.n && !calm) sinoGira(n);
      if (n.item?.mirror && n.a > .9) reflect(n.item, snap);
    }); }); cam = chao;
    g.globalAlpha = 1;
    folk.forEach(p => { const q = p.mh && (p.mh === myPeer ? me : folk.get(p.mh)); if (q && q !== p && q.mh !== p.id | p.id < q.id && p.av && q.av && !p.seat && !q.seat && isle(p) === isle(q) | gap2(p, q) < 3 && !CUDDLE[doing(p)] && !CUDDLE[doing(q)] && namoro.casal(p, q) && Math.abs(p.av.ay - q.av.ay) < 18) Namoro.bracos(g, p, q, Math.round(p.av.ax - (p.av.cam || cam).x), Math.round(p.av.ay - (p.av.cam || cam).y), Math.round(q.av.ax - (q.av.cam || cam).x), Math.round(q.av.ay - (q.av.cam || cam).y)); });
    { const seen = new Set(), now = performance.now(); folk.forEach(p => { // hearts over a kiss or a hug
      const so = doing(p) === 'coracao', l = so ? [p] : p.hug?.[2]; if (!so && (!CUDDLE[doing(p)] || GREET[doing(p)]) || !l || !p.av || p.el.hidden && so || seen.has(l)) return; seen.add(l); const t = ACTS[p.act] - (p.actT - now), n = p.act === 'beijo' ? 5 : p.act === 'familia' ? 8 : 3, w = p.act === 'familia' ? 30 : 12, cx = l.reduce((s, o) => s + (o.av?.ax || 0), 0) / l.length - (p.av.cam || cam).x, top = Math.min(...l.map(o => o.av?.ay || 1e9)) - (p.av.cam || cam).y - Math.max(...l.map(o => Avatar.altura(o.look))) - 3;
      for (let i = 0; i < n; i++) { const e = (t - 260 - i * 150) / 1500; if (e < 0 || e > 1) continue; const x = Math.round(cx + (n > 1 ? (i * 7 % n) / (n - 1) - .5 : 0) * 2 * w + (calm ? 0 : Math.sin(e * 6 + i * 2) * 2)), y = Math.round(top - (calm ? 6 : e * 26)); g.globalAlpha = Math.min(1, (1 - e) * 2.5);
        [['#1d2130', [[-4, -1, 9, 3], [-3, -2, 7, 5], [-2, 3, 5, 1], [-1, 4, 3, 1]]], [i % 3 === 1 ? '#f08bb4' : '#e2453a', [[-3, -1, 3, 2], [1, -1, 3, 2], [-3, 0, 7, 2], [-2, 2, 5, 1], [-1, 3, 3, 1]]], ['#ffd9e2', [[-2, -1, 1, 1]]]].forEach(([c, l]) => { g.fillStyle = c; l.forEach(r => g.fillRect(x + r[0], y + r[1], r[2], r[3])); }); }
      g.globalAlpha = 1; }); }
    for (let i = pows.length; i--;) { const q = pows[i], e = (performance.now() - q.t) / 300; if (e < 0) continue; if (e >= 1) { pows.splice(i, 1); continue; } if (q.top !== isle(me)) continue; const [a, b] = Casa.toScreen(q.x + .5, q.y + .5, 26), X = Math.round(a - cam.x), Y = Math.round(b - cam.y), R = 6 + e * 5; [[R + 2, '#2b2230'], [R, '#f2b13c'], [R * .55, '#fff4c2']].forEach(([z, k]) => { g.fillStyle = k; for (let y = -Math.ceil(z); y <= z; y++) for (let x = -Math.ceil(z); x <= z; x++) { const w = Math.atan2(y, x), l = z * (.62 + .38 * Math.abs(Math.cos(w * 4))); if (x * x + y * y <= l * l) g.fillRect(X + x, Y + y, 1, 1); } }); }
    if (spark) { const e = (performance.now() - spark.t) / 420; if (e >= 1) spark = null; else { const [a, b] = Casa.toScreen(spark.x + .5, spark.y + .5, 32), r = 3 + e * 11; for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4; g.fillStyle = i % 2 ? '#fff4c2' : '#f2b13c'; g.fillRect(Math.round(a - cam.x + Math.cos(w) * r) - 1, Math.round(b - cam.y + Math.sin(w) * r * .8) - 1, e < .6 ? 3 : 2, e < .6 ? 3 : 2); } } }
    if (luz().aneis?.length && MUNDO[place]) acende([place, ...partes.map(q => q.n)], 4);
    if (luz().luz && MUNDO[place]) { // several streets in sight: the lamps of all of them on one sheet, brightest wins, then over the scene
      const c = noite.c, q = c.getContext('2d'); if (c.width !== view.w || c.height !== view.h) { c.width = view.w; c.height = view.h; } q.globalCompositeOperation = 'source-over'; q.fillStyle = luz().luz; q.fillRect(0, 0, view.w, view.h); q.globalCompositeOperation = 'lighten'; partes.forEach(p => q.drawImage(darkOf(p.n), Math.round(p.x), Math.round(p.y))); g.globalCompositeOperation = 'multiply'; g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-over';
    } else if (luz().luz) { const { x, y } = partes.find(q => q.n === place), S = Casa.sizeOf(place); g.globalCompositeOperation = 'multiply'; g.fillStyle = luz().luz; g.fillRect(0, 0, view.w, y); g.fillRect(0, y + S.h, view.w, view.h); g.fillRect(0, Math.max(0, y), x, S.h + Math.min(0, y)); g.fillRect(x + S.w, Math.max(0, y), view.w, S.h + Math.min(0, y)); g.drawImage(darkOf(place), x, y); g.globalCompositeOperation = 'source-over'; }
    if (luz().luz) { if (lugar()?.paisagem) Vista.fora(g, cam, isle(me), lugar()); g.globalCompositeOperation = 'lighter'; partes.forEach(q => { const o = q.n * UP; (porIlha[q.n] || []).forEach(({ item: i }) => { if (!i?.luz || tapada(i)) return; const u = i.x - o + .5, v = i.y + .5, X = Math.round(q.x + S.ox + (u - v) * 16), Y = Math.round(q.y + S.oy + (u + v) * 8 - i.luz); if (X > -48 && Y > -48 && X < view.w + 48 && Y < view.h + 48) g.drawImage(Mato.brilho(), X - 48, Y - 48); }); if (MUNDO[place] && luz().aneis?.length) Luzes.pinta(g, acesas[q.n], q.x, q.y, view); }); g.globalCompositeOperation = 'source-over'; }
    if (place > 3 && lugar()?.sobre) { g.save(); lugar().sobre(g, J); g.restore(); g.imageSmoothingEnabled = false; } if (Moradia.arrumando) { g.save(); Moradia.sobre(g); g.restore(); }
    if (veil) { const e = (performance.now() - veil.t) / 240; g.globalAlpha = Math.max(0, Math.min(1, e < 1 ? e : 2.2 - e)); g.fillStyle = '#1d2130'; g.fillRect(0, 0, view.w, view.h); g.globalAlpha = 1; if (e > 2.2 && !veil.fn) veil = null; }
    [...folk.values(), ...npcs].forEach(p => { if (!p.av) { p.el.hidden = true; return; } const c = p.av.cam || cam, X = (p.av.ax - c.x) * zoom, Y = (p.av.ay - c.y - (p.av.lying ? 24 : Avatar.altura(p.look, p.seat || p.afk ? 'sit' : 'stand') + 6)) * zoom, w = p.st.offsetWidth / 2 + 8, off = X < -40 || X > innerWidth + 40 || Y < -40 || Y > innerHeight + 160; p.el.hidden = off; if (off) return; p.nm.style.visibility = CUDDLE[doing(p)] ? 'hidden' : ''; p.el.style.transform = `translate(${Math.round(X)}px,${Math.round(Y)}px)`; p.st.style.marginLeft = Math.max(w - X, Math.min(0, innerWidth - w - X)) + 'px'; });
  }
  let last = 0; function loop(t) { const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; frame = calm ? 0 : Math.floor(t / 220) % 4; quick = calm ? 0 : Math.floor(t / 130) % 8; requestAnimationFrame(loop); if (window.Alfa?.aberto) return; try { update(dt); draw(t, dt); if (!cover || t > 2500) adianta(cover ? 8 : 6); } catch (e) { rescue(t, e); } }
  // something a visitor sent broke the drawing: find whose it is, ignore that data and carry on
  let rescued = 0;
  function rescue(t, e) {
    if (t - rescued > 5000) console.warn('desenho', e); rescued = t; const l = [...folk.values()].filter(p => !p.mine && !p.ruim && p.last?.u), tryIt = () => { try { fit(); draw(t, 0); return true; } catch { return false; } };
    for (const p of l) { p.ruim = true; if (tryIt()) return; p.ruim = false; } l.forEach(p => { p.ruim = true; }); if (!tryIt()) fit();
  }

  /* ---------- places of lugares/: what a file there may use is J, explained in lugares/LEIA.md ---------- */
  const despovoa = n => { for (let i = npcs.length; i--;) if (npcs[i].npc.casa === n) { npcs[i].el.remove(); npcs.splice(i, 1); npcItems.splice(i, 1); } }; // whoever lived there moved out (aluguel.js)
  const povoa = n => (typeof Casa.PLACES[n].gente === 'function' ? Casa.PLACES[n].gente() : Casa.PLACES[n].gente || []).forEach((m, k) => { const p = npcOf(Moradores.prepara(m, k + n * 7, n * UP)); m.casa = n; npcTag(p); npcs.push(p); npcItems.push(npcCard(p)); });
  Object.keys(Casa.PLACES).filter(n => Casa.PLACES[n].rua && Casa.PLACES[n].gente).forEach(n => povoa(+n));
  let loose = null, closing = null, mineNow = null, shared = '';
  function adopt(n) {
    const L = Casa.PLACES[n]; if (n < 4 || !L || L.rua || adopted.has(n)) return; adopted.add(n); const its = Casa.ITEMS.filter(i => Casa.isle(i.x) === n), street = Casa.ITEMS.find(i => i.portal && DOORS[i.id]?.[0] === n), back = n === 40 ? [42 * UP + 16, 8] : street ? [street.use[0][0], 1] : byId.ponto.use[0];
    its.forEach(i => { byId[i.id] = i; if (i.swing) swings.push(i); if (i.saida || i.id === 'saidaBurger') { Object.assign(i, { portal: true, noSolid: true, noShadow: true, verb: i.verb || 'Sair' }); DOORS[i.id] = [Casa.isle(back[0]), [back[0], back[1]], n === 40 ? 'nw' : 'sw', n === 40]; } if (i.estados || Array.isArray(i.verb)) { SHARED[i.id] = i.estados || [true]; HOME[i.id] = n; } });
    Object.entries(L.partilha || {}).forEach(([k, f]) => { SHARED[k] = f; HOME[k] = n; });
    versao++; if (!MUNDO[n]) addNodes(Casa.buildWalls(Casa.WALLS.filter(w => Casa.wallIsle(w) === n)).map(Casa.place), its);
    povoa(n);
    folk.forEach(p => { if (!p.mine && isle(p) === n && p.last) { p.goal = null; follow(p, p.last.x, p.last.y, p.last.s === 1 || p.last.s === 2 ? p.last.s : 0); } }); bakeDark();
  }
  Nuvem.aoMudar('lani', o => { dog.roupa = o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).slice(0, 8).filter(([, v]) => ['string', 'number', 'boolean'].includes(typeof v)).map(([k, v]) => [k, typeof v === 'string' ? v.slice(0, 24) : v])) : null; });
  let purse = store.get('moedas', 100); if (!store.get('lugar.base100', 0)) { store.set('lugar.base100', 1); purse = Math.max(100, purse); store.set('moedas', purse); } // everybody starts with 100; whoever already had fewer was topped up once
  const purseLine = () => { $('moedas').innerHTML = purse + (purse === 1 ? '<span> moeda</span>' : '<span> moedas</span>'); };
  const near = it => f => () => { const use = (it.use || []).filter(u => Casa.free(u[0], u[1])); go(use, () => { const [x, y] = tileOf(), u = use.find(q => q[0] === x && q[1] === y); if (u) me.dir = Casa.FACE[u[2]]; share(); f(); }); };
  const base = () => foco ?? isle(me);
  J = {
    eu: me, dir: d => { me.dir = d; share(); }, diz: say, balao: (p, t, ms = 4000) => bubble(p, t, ms), falaMorador: (id, t) => { const p = npcs.find(q => q.id === 'm-' + id); if (p) talkTo(p, t, 4000); },
    get ilha() { return base(); }, get x() { return me.x + (foco === null ? 0 : desvio(isle(me), foco)[0]) - base() * UP; }, get y() { return me.y + (foco === null ? 0 : desvio(isle(me), foco)[1]); }, get hora() { return luz().nome; }, calmo: calm, sorteia: pick, get toque() { return TOUCH; },
    outros: () => [...folk.values()].filter(p => !p.mine && isle(p) === base()).map(p => ({ id: p.id, nome: p.name, look: p.look, x: p.x - isle(p) * UP, y: p.y, dir: p.dir, dados: p.last?.u?.i === isle(p) && !p.ruim ? p.last.u.d ?? null : null, pose: p.pose })), get meuId() { return myPeer; },
    // onde: quadro solto sobre a cena, sem escurecer; teclas e ponteiro ficam com o lugar enquanto ele existe
    quadro(t, el, { aoFechar, aoTeclar } = {}) {
      J.fechaQuadro(); const q = $('quadro'); $('qtitulo').textContent = t; $('qcorpo').replaceChildren(el); q.hidden = false; loose = { aoFechar, aoTeclar }; held.clear(); if (climbing === false) climbing = 'lugar'; q.focus({ preventScroll: true }); return () => J.fechaQuadro();
    },
    fechaQuadro() { if (!loose) return; const f = loose.aoFechar; loose = null; $('quadro').hidden = true; $('qcorpo').replaceChildren(); if (climbing === 'lugar') climbing = false; volta = null; if (!janela.contains(document.activeElement)) $('palco').focus({ preventScroll: true }); f?.(); },
    anuncia: t => { news = [text(t, 80), Date.now()]; bubble(me, news[0], 4500); share(); },
    aoVivo: () => !!live && state === 'on',
    divulga: d => { const s = JSON.stringify(d ?? null); if (s.length > 700) throw Error('divulga: no máximo 700 letras'); if (s === shared) return; shared = s; mineNow = d ?? null; share(); },
    vivo: () => mineNow === null && !(news && Date.now() - news[1] < 8000) ? undefined : { i: isle(me), d: mineNow, t: news && Date.now() - news[1] < 8000 ? news : undefined },
    pose: p => { me.pose = p || ''; share(); }, segura: (c, ms) => hold(c, ms), conta: (k, n) => dados.soma(k, n), usa: k => { dados.soma(k); act(me, 'usa'); J.bip(140, .05, 'square', .04); }, placar: (k, r) => dados.placar(k, r), solta: () => hold(null),
    get moedas() { return purse; }, ganha: (n, t) => { dados.soma('ganhou', Math.round(n)); purse = Math.min(99999, purse + Math.max(0, Math.round(n))); store.set('moedas', purse); purseLine(); if (t) say(t); },
    paga: n => { if (purse < n) { say('Faltam ' + (n - purse) + ' moedas. Dá para ganhar na sala de jogos!'); return false; } purse -= n; dados.soma('gastou', n); store.set('moedas', purse); purseLine(); return true; }, devolve: n => { purse = Math.min(99999, purse + n); store.set('moedas', purse); purseLine(); },
    guarda: (k, v) => store.set('lugar.' + k, v), lembra: (k, d) => store.get('lugar.' + k, d), recorde: (k, v) => { const r = store.get('recorde.' + k, 0); if (v > r) store.set('recorde.' + k, v); return Math.max(r, v || 0); },
    estado: id => on[id], muda: (id, v) => set(id, v), senta: (it, i = 0, f) => sit((typeof it === 'string' ? byId[it] : it).seats[i], f), levanta: stand, ocupado: s => taken(s), quemSenta: s => [...folk.values()].find(p => same(p.seat, s) || same(p.sitting, s)) || null,
    vai: (x, y, f) => go([[x + isle(me) * UP, y]], f), surge: (x, y, dir) => { me.seat = null; me.route = []; me.done = null; me.free = false; me.x = me.tx = x + isle(me) * UP; me.y = me.ty = y; if (dir) me.dir = dir; share([me.x, y]); }, prende: v => { climbing = v ? 'lugar' : false; held.clear(); }, viaja: n => ride(n),
    painel(t, el, { aoFechar, largo } = {}) { if (dlg.open) { dlg.close(); J.fechou(); } $('p-lugar').replaceChildren(el); panel('lugar'); $('ptitulo').textContent = t; dlg.classList.toggle('largo', !!largo); closing = aoFechar || null; return () => dlg.close(); },
    fechou: () => { const f = closing; closing = null; $('p-lugar').replaceChildren(); dlg.classList.remove('largo'); f?.(); },
    loja: (l, near) => l.map(o => [`${o.nome}, ${o.preco} ${o.preco === 1 ? 'moeda' : 'moedas'}`, near(() => { if (!J.paga(o.preco)) return; if (o.tipo) hold(o.nome === 'Biscoito de osso' ? 'racao' : o.tipo, 45000, /^(Suco|Limonada)/.test(o.nome) ? 'suco' : undefined); o.faz?.(J); say(o.frase || 'Bom apetite!'); })]),
    veste: l => { me.look = Avatar.clean({ ...me.look, ...l, name: me.name }); store.set('eu', { name: me.name, look: me.look }); share(); return conta.gravar(me.look); }, espelho: () => who(),
    get som() { return voz.som; }, bip(f = 660, d = .08, tipo = 'square', v = .04, em = 0) { const c = voz.som; if (!c || c.state !== 'running') return; const o = c.createOscillator(), a = c.createGain(), t = c.currentTime + em; o.type = tipo; o.frequency.value = f; a.gain.setValueAtTime(v, t); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a).connect(c.destination); o.start(t); o.stop(t + d); }, abaixaTrilha: v => trilha?.abaixar(v), calaTrilha: v => trilha?.calar(v), microfone: { get ligado() { return voz.ligado; }, alterna: () => toggleMic() },
    tela: (x, y, z = 0) => { const [a, b] = Casa.toScreen(x + base() * UP, y, z); return [Math.round(a - cam.x), Math.round(b - cam.y)]; }, get vista() { return view; }, lani: { get x() { return dog.x - isle(me) * UP; }, get y() { return dog.y; }, get aqui() { return isle(dog) === isle(me); }, vem: heel, manda: (x, y, m = '', ms = 5000) => sendDog(x + isle(me) * UP, y, m, ms), opcoes: dogOptions, get roupa() { return dog.roupa; }, vestir: o => Nuvem.gravar('lani', o) }, nuvem: Nuvem,
    troca: was => { J.fechaQuadro(); mineNow = null; shared = ''; const now = lugar(); if (was !== now) { was?.saiu?.(J); now?.chegou?.(J); } },
    opcoes(it, p) {
      if (isle(it) < 4 && !(it.movel && it.movel[0] !== '@' && it.acoes) || it.portal) return null; const at = it.seats && it.sentado ? f => () => sit(nearest([...it.seats].sort((a, b) => taken(a) - taken(b)).filter((s, i) => !i || !taken(s)), p || me), f) : it.semAndar ? f => f : near(it), l = [];
      if (it.loja) l.push(...J.loja(it.loja, at)); if (it.acoes) l.push(...it.acoes(J, it).map(([n, f, v]) => [n, at(f), ...(v === undefined ? [] : [v])])); if (!l.length) return null;
      if (it.seats) l.push(['Sentar', () => sit(nearest([...it.seats].sort((a, b) => taken(a) - taken(b)).filter((s, i) => !i || !taken(s)), p || me))]); return l;
    }
  };
  Brinquedos.liga(J); mao.botao?.();
  Moradia.liga(J, { renova, mapa: () => { planOf = 'mundo'; panel('plan'); }, vai: (x, y, d = 'ne', t = 'Lar, doce lar!') => teleporta(x, y, d, t), sai: (x, y, t = 'Esta casa foi desmontada.') => leaveBy(() => appear(x, y, 's', () => say(t))) });
  missoes = Missoes.criar({ lembra: (k, d) => store.get(k, d), guarda: (k, v) => store.set(k, v), ganha: (n, t) => J.ganha(n, t + ' E mais 30 de experiência de trabalho.'), diz: t => say(t, 6000), toca: (f, d, em) => J.bip(f, d, 'triangle', .06, em), fala: (p, t) => { talkTo(p, t, 8000); say(p.name + ': ' + t, 8000); marcas(); }, calmo: calm }); const marcas = () => npcs.forEach(p => { const s = missoes.sinal(p.npc.id); if (s) p.nm.dataset.sinal = s; else delete p.nm.dataset.sinal; }); marcas(); setInterval(marcas, 1000);
  /* ---------- work: carreira.js knows the jobs; here is where the person is and which buttons show ---------- */
  const mesaPerto = () => { const n = isle(me); return Casa.ITEMS.some(i => (i.id === 'mesaE' || i.movel === 'mesaE') && isle(i) === n && me.x >= i.x - 1.6 && me.x <= i.x + i.w + .6 && me.y >= i.y - 1.6 && me.y <= i.y + i.d + 1.2); }, botaoTrab = () => { $('gtrab').hidden = !Carreira.mostra; };
  Carreira.liga(J, { eu: me, missoes: () => missoes.feitas()[0], ilha: () => isle(me), mesa: mesaPerto, lugar: () => whereIs(me), casa: () => !!(SITE && window.claude.conta?.lar && !Carreira.le().d), existe: n => n < 4 || !!Lugares.por[n]?.pronto, conta: k => store.get('dados', null)?.n?.[k] || 0, casaDe: () => { const n = Moradia.meuN(); return n ? Moradia.lote(n) : null; }, nomeDe: n => n === 2 ? 'Pracinha' : n === 3 ? 'Biblioteca' : Lugares.por[n]?.nome || '', mudou: () => { botaoTrab(); share(); } });
  { const pode = () => me.name && !climbing && !cover && !dlg.open; $('bcarreira').onclick = () => { if (pode()) Carreira.painel(); }; $('gtrab').onclick = () => { if (pode()) Carreira.aperta(); }; // on the click: the button hides, and an earlier event would let the same tap fall on what is under it
    setInterval(() => { botaoTrab(); if (pode() && !me.route.length && $('quadro').hidden && menu.hidden) Carreira.chegou(); }, 1000); setInterval(() => { if (pode()) Carreira.marcos(); }, 4000); }
  // in the game inside Claude, whoever owns it already has a career; on the site the owner of the house accepts it in the panel
  if (!SITE) (async () => { const u = await window.claude?.use?.('user').catch(() => null); if (u && await u.isOwner().catch(() => false) && !Carreira.le().d) Carreira.assume(); })();
  purseLine(); $('quadro').addEventListener('pointerdown', () => { if (me.afk) afk(false); }); $('qfechar').onclick = () => J.fechaQuadro();

  /* ---------- little map: the whole world, same directions as the screen ---------- */
  const mini = $('mapinha');
  function drawMini() {
    if (cover || !me.name || document.hidden || !mini.offsetWidth) return; const q = mini.getContext('2d'), W = mini.width, H = mini.height; q.fillStyle = Terras.AGUA; q.fillRect(0, 0, W, H); q.imageSmoothingQuality = 'high'; const perto = Tela.compacta && FOTO.naturalWidth ? Tela.recorte(...Terras.naFoto(...noMundo(me.x, me.y)), W, H, FOTO) : null; // on phones, only what is around
    if (perto) q.drawImage(FOTO, ...perto, 0, 0, W, H); else if (FOTO.naturalWidth) q.drawImage(FOTO, 0, 0, W, H);
    const dot = (p, col, r) => { let [u, v] = Terras.naFoto(...noMundo(p.x, p.y)); if (perto) { u = (u * FOTO.naturalWidth - perto[0]) / perto[2]; v = (v * FOTO.naturalHeight - perto[1]) / perto[3]; if (p === dog && (u < 0 || v < 0 || u > 1 || v > 1)) return; } const x = Math.max(r + 2, Math.min(W - r - 2, u * W)), y = Math.max(r + 2, Math.min(H - r - 2, v * H)); [[r + 2, '#23262e'], [r, col]].forEach(([k, c]) => { q.fillStyle = c; q.beginPath(); q.arc(x, y, k, 0, 7); q.fill(); }); };
    dot(dog, '#f2cf56', 5); [...folk.values()].filter(p => !p.mine).forEach(p => dot(p, '#7ab8f5', 7)); dot(me, '#ffffff', 11); dot(me, '#e0562c', 7);
  }
  // under the plate on wide screens; on phones, in the right corner under the buttons
  function placeMini() {
    const a = $('placa').getBoundingClientRect(), b = $('botoes').getBoundingClientRect(), s = $('bmapinha').style, c = Tela.compacta, [w, h] = c ? [132, 84] : [200, 108]; s.setProperty('--mw', w + 'px'); s.setProperty('--mh', h + 'px');
    if (mini.width !== (c ? 396 : 400)) { mini.width = c ? 396 : 400; mini.height = c ? 252 : 216; } s.left = c ? 'auto' : a.left + 'px'; s.right = c ? '10px' : ''; s.top = (c ? Math.max(a.bottom, b.bottom) : a.bottom) + 8 + 'px'; drawMini();
  }
  new ResizeObserver(placeMini).observe($('placa')); new ResizeObserver(placeMini).observe($('botoes')); addEventListener('resize', placeMini); placeMini(); setInterval(drawMini, 200); $('bmapinha').onclick = () => { if (me.name) panel('plan'); };

  /* ---------- cover ---------- */
  function whoIsIn() {
    if (!cover) return; const names = [...folk.values()].filter(p => !p.mine).map(p => p.name), vem = [...entrada.values()].map(p => p.name || 'alguém'), mais = vem.length ? ' Na entrada: ' + vem.join(', ') + '.' : '';
    $('quemta').textContent = names.length ? 'Na cidade agora: ' + names.join(', ') + '.' + mais : state === 'wait' ? 'Vendo quem está na cidade…' : state === 'on' ? 'Ninguém na cidade ainda. Você chega primeiro!' + mais : 'Sem conexão ao vivo agora. Dá para entrar mesmo assim.';
  }
  function openCover(done) {
    cover = true; document.body.classList.add('capa'); $('capa').hidden = false; const novo = $('versao'); novo.textContent = 'Versão ' + VERSAO + ': o que há de novo'; novo.classList.toggle('nova', !!temNova); novo.onclick = () => { dlg.inert = false; veNovidades(() => { if (cover) { dlg.inert = true; $('capa').inert = false; novo.classList.remove('nova'); novo.focus(); } }); }; const rest = [...document.body.children].filter(e => e.id !== 'capa' && e.tagName !== 'SCRIPT'); rest.forEach(e => { e.inert = true; });
    const q = $('turma').getContext('2d'), cast = Editor.familia().map(l => Avatar.clean(l)); let raf = 0;
    const paint = t => {
      if (window.Alfa?.aberto) { raf = requestAnimationFrame(paint); return; }
      q.clearRect(0, 0, 150, 70); q.imageSmoothingEnabled = false; q.fillStyle = 'rgba(10,12,22,.45)'; [24, 58, 92, 127].forEach(x => q.fillRect(x - 9, 64, 18, 3));
      cast.forEach((l, i) => Avatar.draw(q, l, { x: 24 + i * 34, y: 65, dir: 's', pose: 'stand', breath: calm ? 0 : Avatar.breathe(t, i * .3), gesture: !calm && t / 1000 % 9 > 2 + i * 2 && t / 1000 % 9 < 3.6 + i * 2 ? (i % 2 ? 'highfive' : 'joia') : undefined }));
      Lani.draw(q, { x: 127, y: 65, dir: 'sw', pose: 'sit', wag: calm ? 0 : Math.floor(t / 300) % 2 }); raf = requestAnimationFrame(paint);
    };
    raf = requestAnimationFrame(paint); whoIsIn(); $('jogar').focus();
    // the alpha is a separate layer: its files are only fetched when somebody picks it here
    const script = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.append(e); });
    // still a test: only for the owner on Claude, and on the site for the accounts the owner picked
    const mostraTeste = async () => { const u = SITE ? null : await window.claude?.use?.('user').catch(() => null); $('testar').hidden = !(SITE ? window.claude.conta?.alfa : u && await u.isOwner().catch(() => false)); };
    mostraTeste(); addEventListener('tamo-conta', mostraTeste);
    $('testar').onclick = async () => {
      if ($('testar').disabled) return; $('testar').disabled = true; $('valfa').textContent = 'Abrindo o alpha…';
      try { if (!window.Alfa) { await script('alpha/dados.js'); await script('alpha/alpha.js'); } await Alfa.open(() => { $('capa').inert = false; $('testar').focus(); }); $('capa').inert = true; $('valfa').textContent = ''; } catch { $('valfa').textContent = 'O alpha não abriu. Tente de novo daqui a pouco.'; }
      $('testar').disabled = false;
    };
    const entra = r => {
      if (!cover) return; cancelAnimationFrame(raf); cover = false; document.body.classList.remove('capa'); $('capa').hidden = true; rest.forEach(e => { e.inert = false; }); $('palco').focus({ preventScroll: true }); share(); done();
      if (r === 'sim') say('Microfone liberado e desligado. Para falar, clique no botão do microfone.', 6000); else if (r === 'bloqueado' && toque) say('Sem microfone neste aplicativo.', 6000);
    };
    const aviso = $('avisomic'), voltou = store.get('mic', 0) === 1 && Date.now() - store.get('mic.pediu', 0) < 60000;
    aviso.textContent = voltou ? 'Falta só um passo: clique em Entrar e permita o microfone no navegador também.' : toque && !SITE ? 'Para falar com voz, abra pelo navegador do celular e permita o microfone ao entrar. O aplicativo do Claude não libera.' : 'Ao entrar, vamos pedir para usar o microfone. Ele começa desligado.';
    aviso.hidden = store.get('mic', 0) < 0 || !toque && !podeMic();
    // the question is answered here on the cover, because a yes may reload the page; a second click enters without waiting
    let espera = false; $('jogar').onclick = async () => {
      if (espera || !podeMic()) return entra(''); espera = true; aviso.hidden = false; const t = setTimeout(() => { aviso.textContent = 'Responda ao pedido do microfone, ou clique em Entrar de novo para ir sem ele.'; }, 350);
      const r = await pedeMic(); clearTimeout(t); if (r === 'nao') await new Promise(ok => setTimeout(ok, 1200)); store.set('mic.pediu', 0); entra(r);
    };
  }
  // the spot of the last visit, when the place still opens and there is room there
  async function antes() {
    const v = store.get('onde', null); if (!Array.isArray(v) || ![0, 1, 2].every(i => Number.isInteger(v[i])) || v[0] < 0 || v[1] < 0 || v[1] >= UP || !(v[0] < 4 || MUNDO[v[0]] || Lugares.por[v[0]] || v[0] > 99 && v[0] < 200) || trancado(Lugares.por[v[0]])) return null; const [n, a, y, dir] = v, x = a + n * UP; if (n > 119 && !await Aluguel.abre(n - 100)) return null; if (n > 99) { for (let i = 0; i < 25 && !Casa.PLACES[n]; i++) await new Promise(ok => setTimeout(ok, 120)); if (!Casa.PLACES[n]) return null; }
    if (n > 1 && !await Promise.race([prontifica(n), new Promise(ok => setTimeout(() => ok(false), 9000))])) return null; if (n > 3) adopt(n);
    const l = [[x, y], ...Casa.beside(x, y)].find(q => Casa.free(...q)); if (l && Object.hasOwn(AHEAD, dir)) me.dir = dir; return l || null;
  }
  const start = async d => {
    const goTo = Lugares.LISTA.find(l => l.id === new URLSearchParams(location.search).get('lugar')), far = Number.isInteger(d?.x) ? Casa.isle(d.x) : goTo ? goTo.n : 0; if (far > 3 && await prontifica(far)) {  adopt(far); if (goTo) { const e = Casa.PLACES[far].entrada; d = { x: e[0] + far * UP, y: e[1] }; } }
    const volta = !Number.isInteger(d?.x) && !goTo && me.name && await antes(); if (volta) { [me.x, me.y] = [me.tx, me.ty] = volta; }
    else if (d && Number.isInteger(d.x) && Casa.free(d.x, d.y)) { me.x = me.tx = d.x; me.y = me.ty = d.y; on = { ...d.on, vitrola: false }; bakeDark(); } else { [me.x, me.y] = [me.tx, me.ty] = pick(Chegada.PONTO); me.dir = 's'; Chegada.espera(); await prontifica(2); } // nobody lives here yet: everybody arrives by bus
    zoom = store.get('zoom', 0) || (innerWidth < 560 ? 2 : Math.max(2, Math.min(4, Math.round(Math.min(innerWidth / 420, innerHeight / 290))))); fit(); if (d?.msg) $('msg').value = d.msg; requestAnimationFrame(loop); connect(); lugar()?.chegou?.(J); [0, 1].forEach(n => setTimeout(() => sheet(n), 600 + n * 500)); if (d && Number.isInteger(d.x)) { if (!me.name) who(); } else openCover(() => { if (me.name) { Chegada.parte(); say('Que bom te ver de novo!'); avisaNovidades(); } else who(); });
  };
  window.claude?.hot?.snapshot?.(() => ({ x: me.tx, y: me.ty, on, msg: $('msg').value })); window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
  window.__casa = { dobra, get trilha() { return trilha; }, J, adopt, ride, byId, hora: setHora, damas, xadrez, me, dog, dogOptions, sendDog, genteOptions, folk, share, voz, listeners, npcs, npcOptions, world, on: () => on, options: id => options(byId[id]), disc, go, cam: () => cam, zoom: () => zoom, get nodes() { return porIlha.flat(); }, feitas, sheets, trecho, prontifica, teleporta, noMundo, parteDe, elosDe, entre };
}
