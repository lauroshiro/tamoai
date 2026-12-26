/* A planta livre das casas do condomínio Hanami: onde ficam as paredes de dentro, as portas, as janelas e o nome de cada cômodo.
     Uma planta guardada é [traço, cômodos]:
       traço    384 algarismos, um por borda da grade de 16 x 12: 180 entre colunas, 176 entre linhas (0 nada, 1 parede, 2 porta),
                16 da parede do fundo e 12 da parede da esquerda (0 parede inteira, 1 janela)
       cômodos  [[x, y, tipo]], um ponto dentro de cada cômodo que tem nome
     No lote ela fica em a: [planta de baixo, planta de cima]; null é o modelo Clássica, a casa da 3.0.
     Planta.le(guardada) -> planta aberta { e, z }; Planta.escreve(planta) -> guardada
     Planta.problema(planta, andar) -> null ou { texto, comodo }; Planta.custo(antes, depois) -> { total, paredes, portas, janelas }
     Planta.editor(o) -> elemento com a prancheta. Os preços ficam em PRECOS. */
const Planta = (() => {
  const L = 16, F = 12;
  const PRECOS = { parede: 15, porta: 40, janela: 70 };
  // [name, colour on the board, tiled floor and walls]
  const TIPOS = {
    sala: ['Sala', '#f3e2ab'], cozinha: ['Cozinha', '#f2c9a0', 1], jantar: ['Sala de jantar', '#f0d3b8'], quarto: ['Quarto', '#cfd9f0'], banheiro: ['Banheiro', '#bfe0dc', 1], lavanderia: ['Lavanderia', '#d3e6ea', 1],
    escritorio: ['Escritório', '#d8d0c0'], atelie: ['Ateliê', '#f2d0d6'], jogos: ['Sala de jogos', '#dcd3ea'], closet: ['Closet', '#e8d8e8'], corredor: ['Corredor', '#e9e4d8'], varanda: ['Varanda', '#d5e3c4'], comodo: ['Cômodo', '#fffaf0']
  };

  /* ---------- the edges of the grid ---------- */
  // the houses use 16 x 12; the apartments (aluguel.js) bring their own size
  const grade = (L, F) => {
    const NX = (L - 1) * F, DENTRO = NX + (F - 1) * L, TOTAL = DENTRO + L + F;
    // X: the line x = c beside row t; Y: the line y = c above column t. Line 0 is the outer wall, which only takes windows
    const borda = (ax, c, t) => ax === 'X' ? c === 0 ? DENTRO + L + t : (c - 1) * F + t : c === 0 ? DENTRO + t : NX + (c - 1) * L + t;
    const deBorda = i => i < NX ? ['X', Math.floor(i / F) + 1, i % F] : i < DENTRO ? ['Y', Math.floor((i - NX) / L) + 1, (i - NX) % L] : i < DENTRO + L ? ['Y', 0, i - DENTRO] : ['X', 0, i - DENTRO - L];
    const existe = (ax, c, t) => ax === 'X' ? c >= 0 && c < L && t >= 0 && t < F : c >= 0 && c < F && t >= 0 && t < L;
    // what stands between two neighbouring tiles
    const entre = (p, x, y, X, Y) => x !== X ? p.e[borda('X', Math.max(x, X), y)] : p.e[borda('Y', Math.max(y, Y), x)];
    // rooms: what walls and doors close off. de[y * L + x] is the room of each tile
    function comodos(p) {
      const de = new Int16Array(L * F).fill(-1), lista = [], nomes = {};
      for (let s = 0; s < L * F; s++) {
        if (de[s] >= 0) continue; const n = lista.length, casas = [], f = [s]; de[s] = n;
        while (f.length) { const q = f.pop(), x = q % L, y = q / L | 0; casas.push([x, y]); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= L || Y >= F || de[Y * L + X] >= 0 || entre(p, x, y, X, Y)) return; de[Y * L + X] = n; f.push(Y * L + X); }); }
        const z = p.z.find(q => de[q[1] * L + q[0]] === n), mx = casas.reduce((a, q) => a + q[0], 0) / casas.length, my = casas.reduce((a, q) => a + q[1], 0) / casas.length, meio = casas.reduce((m, q) => Math.hypot(q[0] - mx, q[1] - my) < Math.hypot(m[0] - mx, m[1] - my) ? q : m);
        lista.push({ casas, meio, tipo: z ? z[2] : 'comodo', ponto: z ? [z[0], z[1]] : meio });
      }
      lista.forEach(c => { const k = nomes[c.tipo] = (nomes[c.tipo] || 0) + 1; c.nome = TIPOS[c.tipo][0] + (k > 1 ? ' ' + k : ''); c.frio = !!TIPOS[c.tipo][2]; });
      return { de, lista };
    }
    return { L, F, DENTRO, TOTAL, borda, deBorda, existe, entre, comodos };
  };
  const { DENTRO, TOTAL, borda, deBorda, existe, entre, comodos } = grade(16, 12);
  // why an edge must stay free, or ''
  const presa = (i, andar, v = 1) => {
    const [ax, c, t] = deBorda(i); if (!c || !v) return '';
    if (ax === 'X' ? c === 1 && t < 5 : c < 5 && t < 2) return 'Aí é o lugar da escada.'; if (v === 2 && ax === 'X' && c === 2 && t < 4) return 'Uma porta aí daria na lateral da escada.';
    return !andar && (ax === 'X' ? c === 5 && t > 9 : c === 11 && (t === 4 || t === 5)) ? 'Deixe livre a entrada da casa.' : '';
  };

  /* ---------- opening and saving ---------- */
  const FORMA = /^[012]{356}[01]{28}$/, MAXZ = 24;
  const le = g => {
    if (!Array.isArray(g) || typeof g[0] !== 'string' || !FORMA.test(g[0])) return null;
    return { e: Array.from(g[0], Number), z: (Array.isArray(g[1]) ? g[1] : []).filter(q => Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[0] >= 0 && q[0] < L && q[1] >= 0 && q[1] < F && Object.hasOwn(TIPOS, q[2])).slice(0, MAXZ).map(q => q.slice(0, 3)) };
  };
  const escreve = p => [p.e.join(''), comodos(p).lista.filter(c => c.tipo !== 'comodo').slice(0, MAXZ).map(c => [...c.ponto, c.tipo])];
  const copia = p => ({ e: [...p.e], z: p.z.map(q => [...q]) });

  // the first thing that keeps the plan from being built
  function problema(p, andar) {
    for (let i = 0; i < DENTRO; i++) { const t = p.e[i] && presa(i, andar, p.e[i]); if (t) return { texto: t, comodo: -1 }; }
    const vi = new Uint8Array(L * F), f = [andar ? 4 * L : 10 * L + 4]; vi[f[0]] = 1; const escada = (x, y) => x < 2 && y < 4;
    while (f.length) { const q = f.pop(), x = q % L, y = q / L | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const X = x + a, Y = y + b, k = Y * L + X; if (X < 0 || Y < 0 || X >= L || Y >= F || vi[k] || escada(X, Y) || entre(p, x, y, X, Y) === 1) return; vi[k] = 1; f.push(k); }); }
    for (let k = 0; k < L * F; k++) if (!vi[k] && !escada(k % L, k / L | 0)) { const { de, lista } = comodos(p), c = lista[de[k]]; return { texto: `Falta uma porta para chegar aqui: ${c.nome}.`, comodo: de[k] }; }
    return null;
  }
  // only what is new costs; taking down is free and the material is lost
  function custo(antes, depois) {
    const r = { total: 0, paredes: 0, portas: 0, janelas: 0, tira: 0 }; depois.e.forEach((v, i) => { const a = antes.e[i]; if (v === a) return; if (!v) r.tira++; else if (i >= DENTRO) r.janelas++; else v === 2 ? r.portas++ : r.paredes++; });
    r.total = r.paredes * PRECOS.parede + r.portas * PRECOS.porta + r.janelas * PRECOS.janela; return r;
  }

  /* ---------- ready-made plans ---------- */
  // walls: [axis, line, from, to]; doors: [axis, line, place]; windows: places on the back wall and on the left one
  const modelo = (id, nome, texto, { w = [], d = [], f = [], s = [], z = [] }) => { const e = Array(TOTAL).fill(0); w.forEach(([ax, c, a, b]) => { for (let t = a; t < b; t++) e[borda(ax, c, t)] = 1; }); d.forEach(q => { e[borda(...q)] = 2; }); f.forEach(t => { e[borda('Y', 0, t)] = 1; }); s.forEach(t => { e[borda('X', 0, t)] = 1; }); return { id, nome, texto, p: { e, z } }; };
  const MODELOS = [
    modelo('classica', 'Clássica', 'Sala grande, quarto e banheiro.', { w: [['X', 10, 0, 12], ['Y', 6, 10, 16]], d: [['X', 10, 3], ['X', 10, 8]], f: [4, 5, 12, 13], s: [6, 7], z: [[4, 8, 'sala'], [13, 3, 'quarto'], [13, 9, 'banheiro']] }),
    modelo('loft', 'Loft', 'Tudo aberto, só o banheiro fechado.', { w: [['X', 12, 8, 12], ['Y', 8, 12, 16]], d: [['X', 12, 10]], f: [4, 5, 6, 9, 10, 11], s: [6, 7, 8], z: [[6, 6, 'sala'], [14, 10, 'banheiro']] }),
    modelo('familia', 'Família', 'Dois quartos, cozinha separada e banheiro no meio.', { w: [['X', 10, 0, 12], ['Y', 4, 10, 16], ['Y', 8, 10, 16], ['X', 5, 0, 5], ['Y', 5, 5, 10]], d: [['X', 10, 2], ['X', 10, 6], ['X', 10, 10], ['Y', 5, 7]], f: [2, 3, 7, 8, 12, 13], s: [6, 7], z: [[4, 8, 'sala'], [7, 2, 'cozinha'], [13, 2, 'quarto'], [13, 6, 'banheiro'], [13, 10, 'quarto']] }),
    modelo('suite', 'Suíte', 'Quarto enorme com closet e banheiro só dele.', { w: [['X', 9, 0, 12], ['Y', 7, 9, 16], ['X', 12, 7, 12]], d: [['X', 9, 4], ['Y', 7, 10], ['Y', 7, 14]], f: [4, 5, 11, 12, 13], s: [6, 7], z: [[4, 8, 'sala'], [12, 3, 'quarto'], [10, 9, 'closet'], [14, 9, 'banheiro']] }),
    modelo('corredor', 'Corredor', 'Sala de um lado, três cômodos do outro.', { w: [['X', 7, 0, 12], ['X', 9, 0, 12], ['Y', 5, 9, 16], ['Y', 8, 9, 16]], d: [['X', 7, 6], ['X', 9, 2], ['X', 9, 6], ['X', 9, 10]], f: [3, 4, 12, 13], s: [6, 7], z: [[3, 8, 'sala'], [8, 6, 'corredor'], [13, 2, 'quarto'], [13, 6, 'banheiro'], [13, 10, 'escritorio']] }),
    modelo('atelie', 'Ateliê', 'Um estúdio cheio de janelas no fundo da casa.', { w: [['Y', 6, 0, 16], ['X', 9, 6, 12], ['X', 13, 6, 12]], d: [['Y', 6, 4], ['X', 9, 9], ['X', 13, 9]], f: [3, 4, 5, 8, 9, 10, 13, 14], s: [8, 9], z: [[8, 3, 'atelie'], [4, 9, 'sala'], [11, 9, 'cozinha'], [14, 9, 'banheiro']] }),
    modelo('vazia', 'Do zero', 'Nenhuma parede por dentro. Você decide tudo.', { z: [[6, 6, 'sala']] })
  ];
  const PADRAO = MODELOS[0].p;

  /* ---------- drawing the board ---------- */
  function desenha(g, S, p, { moveis = [], velha = null, previa = null, erro = -1, nomes = false, escada = true, entrada = true, cursor = null } = {}) {
    const { de, lista } = comodos(p), INK = '#1d2130', ret = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x * S, y * S, w * S, h * S); };
    lista.forEach((c, i) => c.casas.forEach(([x, y]) => ret(x, y, 1.02, 1.02, i === erro ? '#f0a08c' : TIPOS[c.tipo][1]))); g.strokeStyle = 'rgba(29,33,48,.13)'; g.lineWidth = 1;
    if (S > 12) { g.beginPath(); for (let x = 1; x < L; x++) { g.moveTo(x * S, 0); g.lineTo(x * S, F * S); } for (let y = 1; y < F; y++) { g.moveTo(0, y * S); g.lineTo(L * S, y * S); } g.stroke(); }
    moveis.forEach(([x, y, w, d]) => { g.fillStyle = 'rgba(29,33,48,.14)'; g.fillRect((x + .1) * S, (y + .1) * S, (w - .2) * S, (d - .2) * S); });
    if (escada) { ret(0, 0, 2, 4, 'rgba(122,70,48,.3)'); for (let i = 0; i < 8; i++) ret(0, i / 2, 2, .06, 'rgba(122,70,48,.8)'); }
    if (entrada) { g.fillStyle = '#c4362f'; g.beginPath(); g.moveTo(5 * S, 10.7 * S); g.lineTo(5.55 * S, 11.5 * S); g.lineTo(4.45 * S, 11.5 * S); g.fill(); }
    const m = S * .11, traco = (i, v, cor) => { const [ax, c, t] = deBorda(i), X = ax === 'X', f = (a, b, k, q = m) => { g.fillStyle = k; X ? g.fillRect(c * S - q, (t + a) * S, q * 2, (b - a) * S) : g.fillRect((t + a) * S, c * S - q, (b - a) * S, q * 2); };
      if (i >= DENTRO) { f(.02, .98, '#fffaf0', m * 1.5); f(.06, .94, cor || '#4aa3bd', m * .9); } else if (v === 2) { f(0, .16, INK); f(.84, 1, INK); f(.16, .84, cor || '#d98a3a', m * .55); } else f(-m / S, 1 + m / S, cor || INK); };
    g.strokeStyle = INK; g.lineWidth = m * 2.4; g.strokeRect(0, 0, L * S, F * S); if (entrada) ret(4.1, 11.86, 1.8, .3, '#c4362f'); p.e.forEach((v, i) => { if (v) traco(i, v, velha && velha.e[i] !== v ? i >= DENTRO ? '#35b56a' : '#2f8f55' : ''); }); previa?.forEach(([i, ok]) => traco(i, 1, ok ? '#f2b13c' : '#e0563c'));
    if (nomes) { g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; lista.forEach(c => { g.font = `700 ${Math.round(S * (c.casas.length < 12 ? .36 : .46))}px "Atkinson Hyperlegible",Verdana,sans-serif`; const x = (c.meio[0] + .5) * S, y = (c.meio[1] + .5) * S; g.lineWidth = 4; g.strokeStyle = 'rgba(255,250,240,.85)'; g.strokeText(c.nome, x, y); g.fillStyle = INK; g.fillText(c.nome, x, y); }); }
    if (cursor) { g.strokeStyle = '#c4362f'; g.lineWidth = 3; g.beginPath(); g.arc(cursor[0] * S, cursor[1] * S, S * .24, 0, 7); g.stroke(); }
  }

  /* ---------- a panel in two parts: what is seen stays still, the choices slide ---------- */
  // fixo stays; corre scrolls; meio goes under fixo when there is room side by side, and to the top of corre on a narrow screen
  function duasPartes(raiz, fixo, corre, meio) {
    const css = document.createElement('style'); css.textContent = '.duas{display:grid;gap:12px 16px}.duas>div{min-width:0;display:grid;gap:12px;align-content:start}.duas.presa>div{overflow-y:auto;overscroll-behavior:contain;padding:3px}.duas.presa.estreita>.fixo{overflow:visible}.duas .foto canvas{height:min(28dvh,320px)!important;width:auto!important;max-width:100%!important;display:block;margin:0 auto}.duas.estreita .foto canvas{height:min(24dvh,200px)!important}.duas.presa .prancha{width:min(100%,58dvh)!important;margin:0 auto}.duas.presa.estreita .prancha{width:min(100%,46dvh)!important}';
    raiz.classList.add('duas'); fixo.classList.add('fixo'); raiz.style.cssText = ''; raiz.append(css, fixo, corre); fixo.append(meio); let antes = '';
    const ajusta = () => {
      if (!raiz.isConnected) return; const d = raiz.closest('dialog'), largo = raiz.clientWidth >= 620, topo = raiz.getBoundingClientRect().top - d.getBoundingClientRect().top + d.scrollTop, h = Math.floor(innerHeight - 36 - topo - parseFloat(getComputedStyle(d).paddingBottom)), presa = h >= (largo ? 300 : 400), k = [largo, presa, h].join(); if (k === antes) return; antes = k;
      raiz.classList.toggle('presa', presa); raiz.classList.toggle('estreita', !largo); raiz.style.gridTemplateColumns = largo ? 'minmax(0,1fr) minmax(0,1fr)' : 'minmax(0,1fr)'; raiz.style.gridTemplateRows = !presa ? '' : largo ? 'minmax(0,1fr)' : 'auto minmax(0,1fr)'; raiz.style.height = presa ? h + 'px' : ''; if (largo ? meio.parentNode !== fixo : meio.parentNode !== corre) largo ? fixo.append(meio) : corre.prepend(meio);
    }, olha = new ResizeObserver(ajusta), gira = () => raiz.isConnected ? ajusta() : (removeEventListener('resize', gira), olha.disconnect()); olha.observe(raiz); addEventListener('resize', gira);
  }

  /* ---------- the board ---------- */
  // o: { atual, andar, moveis, rascunho, din, moedas(), diz(texto), guarda(planta), aplica(planta, custo) -> Promise, perde(planta) -> how many pieces go back to storage }
  function editor(o) {
    const el = (t, txt, css) => { const e = document.createElement(t); if (txt) e.textContent = txt; if (css) e.style.cssText = css; return e; }, bt = (t, f, css = '') => { const b = el('button', t, 'min-height:44px;padding:6px 12px;' + css); b.type = 'button'; b.onclick = f; return b; }, FORTE = 'background:#1d2130;color:#fff;font-weight:700';
    const S = 36, M = 14, W = L * S + 2 * M, H = F * S + 2 * M, tela = el('canvas'), g = tela.getContext('2d'); tela.width = W * 2; tela.height = H * 2; tela.tabIndex = 0; tela.style.cssText = 'width:100%;max-width:680px;display:block;touch-action:none;cursor:crosshair;background:#fffaf0'; tela.setAttribute('role', 'application');
    let p = copia(o.rascunho || o.atual), volta = [], usa = 'parede', tipo = 'quarto', ini = null, fim = null, cursor = null, ocupado = false;
    const raiz = el('div'), fixo = el('div'), meio = el('div', '', 'display:grid;gap:8px'), dir = el('div'); tela.classList.add('prancha');
    const AJUDA = { parede: 'Arraste pela grade para levantar uma parede.', porta: 'Toque em uma parede para abrir uma porta. Toque de novo para fechar.', janela: 'Toque na parede de cima ou na da esquerda.', apagar: 'Arraste por cima do que quer derrubar.', comodo: 'Escolha o tipo e toque no cômodo.' }, NOMES = { parede: 'Parede', porta: 'Porta', janela: 'Janela', apagar: 'Apagar', comodo: 'Cômodo' };
    const barra = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px'), tipos = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px'), aviso = el('p', '', 'margin:0;min-height:2.6em;line-height:1.3'); aviso.setAttribute('aria-live', 'polite'); meio.append(barra, tipos, aviso); fixo.append(tela); duasPartes(raiz, fixo, dir, meio);
    const conta = el('div', '', 'display:grid;gap:8px'), modelos = el('div', '', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:8px'); dir.append(conta, el('h3', 'Começar de um modelo', 'margin:0;font-size:18px'), modelos);
    const igual = (a, b) => JSON.stringify(escreve(a)) === JSON.stringify(escreve(b)), lembra = () => { volta.push(copia(p)); if (volta.length > 60) volta.shift(); };

    // the edges between two corners, along the longer way
    const trecho = () => { const [a, b] = [ini, fim].map(q => [Math.max(0, Math.min(L, Math.round(q[0]))), Math.max(0, Math.min(F, Math.round(q[1])))]), dx = Math.abs(ini[0] - fim[0]), dy = Math.abs(ini[1] - fim[1]); if (Math.max(dx, dy) < .5) { const i = perto(ini); return i < 0 ? [] : [i]; } const X = dy > dx, c = X ? a[0] : a[1], de = X ? a[1] : a[0], ate = X ? b[1] : b[0], r = []; for (let t = Math.min(de, ate); t < Math.max(de, ate); t++) if (existe(X ? 'X' : 'Y', c, t)) r.push(borda(X ? 'X' : 'Y', c, t)); return r; };
    const perto = ([x, y]) => { const cx = Math.round(x), cy = Math.round(y), v = existe('X', cx, Math.floor(y)) ? Math.abs(x - cx) : 9, h = existe('Y', cy, Math.floor(x)) ? Math.abs(y - cy) : 9; return Math.min(v, h) > .6 ? -1 : v < h ? borda('X', cx, Math.floor(y)) : borda('Y', cy, Math.floor(x)); };
    const muda = (l, v) => { let t = ''; const bons = l.filter(i => { const q = i >= DENTRO && v ? 'Aí já é a parede de fora.' : presa(i, o.andar, v); if (q) t = q; return !q && p.e[i] !== v; }); if (bons.length) { lembra(); bons.forEach(i => { p.e[i] = v; }); } return t; };
    function usar() { // the tool, where the finger went
      if (usa === 'parede' || usa === 'apagar') return muda(trecho(), usa === 'parede' ? 1 : 0); const [x, y] = fim;
      if (usa === 'comodo') { const X = Math.floor(x), Y = Math.floor(y); if (X < 0 || Y < 0 || X >= L || Y >= F) return ''; const { de } = comodos(p), n = de[Y * L + X]; lembra(); p.z = p.z.filter(q => de[q[1] * L + q[0]] !== n); if (tipo !== 'comodo') p.z.push([X, Y, tipo]); return ''; }
      const i = perto(fim); if (usa === 'janela') { const j = i >= DENTRO ? i : y < 1 && y <= x ? borda('Y', 0, Math.max(0, Math.min(L - 1, Math.floor(x)))) : x < 1 ? borda('X', 0, Math.max(0, Math.min(F - 1, Math.floor(y)))) : -1; if (j < 0) return 'Janela só na parede de cima ou na da esquerda.'; lembra(); p.e[j] = p.e[j] ? 0 : 1; return ''; }
      if (i < 0 || i >= DENTRO || !p.e[i]) return 'Primeiro a parede, depois a porta: toque em uma parede de dentro.'; return muda([i], p.e[i] === 2 ? 1 : 2);
    }
    const pinta = () => { const e = problema(p, o.andar); g.setTransform(2, 0, 0, 2, 0, 0); g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.translate(M, M); desenha(g, S, p, { moveis: o.moveis, velha: o.atual, erro: e ? e.comodo : -1, nomes: true, entrada: !o.andar, cursor, previa: ini && fim && (usa === 'parede' || usa === 'apagar') ? trecho().map(i => [i, usa === 'parede' && i < DENTRO && !presa(i, o.andar)]) : null }); return e; };
    function tudo(recado) {
      const e = pinta(), c = custo(o.atual, p), mudou = !igual(p, o.atual), falta = c.total - o.moedas(), perde = mudou && !e ? o.perde(p) : 0; o.guarda(mudou ? copia(p) : null);
      barra.replaceChildren(...Object.keys(NOMES).map(k => { const b = bt(NOMES[k], () => { usa = k; tudo(); }, usa === k ? FORTE : ''); b.setAttribute('aria-pressed', usa === k); return b; }));
      const d = bt('Desfazer', () => { p = volta.pop(); tudo(); }); d.disabled = !volta.length; barra.append(d); tipos.style.display = usa === 'comodo' ? 'flex' : 'none';
      tipos.replaceChildren(...Object.entries(TIPOS).filter(([k]) => k !== 'varanda').map(([k, t]) => { const b = bt(t[0], () => { tipo = k; tudo(); }, `background:${t[1]};color:#1d2130;` + (tipo === k ? 'box-shadow:inset 0 0 0 3px #1d2130;font-weight:700' : '')); b.setAttribute('aria-pressed', tipo === k); return b; }));
      aviso.textContent = recado || (e ? e.texto : AJUDA[usa]); aviso.style.fontWeight = recado || e ? 700 : 400; tela.setAttribute('aria-label', 'Planta: ' + comodos(p).lista.map(q => q.nome).join(', ') + '. Setas movem o ponto, Enter usa a ferramenta.');
      const n = (q, a, b) => q ? [q + ' ' + (q === 1 ? a : b)] : [], partes = [...n(c.paredes, 'pedaço de parede', 'pedaços de parede'), ...n(c.portas, 'porta', 'portas'), ...n(c.janelas, 'janela', 'janelas')];
      conta.replaceChildren(el('p', mudou ? 'Esta reforma: ' + o.din(c.total) : 'A planta de hoje', 'margin:0;font-size:20px;font-weight:700'), el('p', [partes.length ? partes.join(', ') + '.' : '', c.tira ? 'Derrubar é de graça, mas o material não volta.' : '', perde ? (perde === 1 ? 'Um móvel não cabe mais e volta' : perde + ' móveis não cabem mais e voltam') + ' para a sua lista.' : ''].filter(Boolean).join(' ') || `Parede: ${PRECOS.parede} por pedaço. Porta: ${PRECOS.porta}. Janela: ${PRECOS.janela}.`, 'margin:0'), el('p', 'Você tem ' + o.din(o.moedas()) + '.' + (mudou && falta > 0 ? ' Faltam ' + o.din(falta) + '. O desenho fica guardado.' : ''), 'margin:0'));
      const l = el('div', '', 'display:flex;flex-wrap:wrap;gap:8px'), ok = bt(c.total ? 'Construir por ' + o.din(c.total) : 'Guardar a planta', async () => { if (ocupado) return; ocupado = true; ok.disabled = true; const foi = await o.aplica(copia(p), c).catch(() => false); ocupado = false; if (!foi && raiz.isConnected) tudo(); }, FORTE); ok.disabled = !mudou || !!e || falta > 0; if (ok.disabled) ok.style.opacity = .5; l.append(ok); if (mudou) l.append(bt('Voltar à planta de hoje', () => { lembra(); p = copia(o.atual); tudo(); })); conta.append(l);
    }
    MODELOS.forEach(m => { const c = el('canvas', '', 'width:100%;display:block'), k = 8, x = c.getContext('2d'); c.width = L * k * 2 + 8; c.height = F * k * 2 + 8; x.setTransform(2, 0, 0, 2, 4, 4); desenha(x, k, m.p, { escada: false, entrada: false }); const q = custo(o.atual, m.p).total, b = bt('', () => { lembra(); p = copia(m.p); tudo(m.nome + ' na prancheta. Mude o que quiser antes de construir.'); }, 'padding:6px;display:grid;gap:4px;text-align:left;align-content:start'); b.append(c, el('strong', m.nome), el('small', m.texto), el('small', q ? o.din(q) : igual(m.p, o.atual) ? 'É a sua planta' : 'De graça', 'font-weight:700')); modelos.append(b); });

    const onde = e => { const r = tela.getBoundingClientRect(); return [((e.clientX - r.left) / r.width * W - M) / S, ((e.clientY - r.top) / r.height * H - M) / S]; };
    tela.onpointerdown = e => { if (ocupado || e.button) return; e.preventDefault(); tela.focus({ preventScroll: true }); try { tela.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ } cursor = null; ini = fim = onde(e); pinta(); };
    tela.onpointermove = e => { if (!ini) return; fim = onde(e); pinta(); }; tela.onpointercancel = () => { ini = fim = null; pinta(); };
    tela.onpointerup = e => { if (!ini) return; fim = onde(e); const t = usar(); ini = fim = null; tudo(t); };
    tela.onkeydown = e => { const d = { ArrowLeft: [-.5, 0], ArrowRight: [.5, 0], ArrowUp: [0, -.5], ArrowDown: [0, .5] }[e.key]; if (!d && e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); e.stopPropagation(); if (ocupado) return; cursor ||= [8, 6]; if (d) { cursor = [Math.max(0, Math.min(L, cursor[0] + d[0])), Math.max(0, Math.min(F, cursor[1] + d[1]))]; pinta(); return; } ini = fim = [cursor[0] - .01, cursor[1] - .02]; const t = usar(); ini = fim = null; tudo(t); };
    tudo(o.rascunho ? 'Seu desenho estava guardado. Continue de onde parou.' : ''); return raiz;
  }
  return { L, F, grade, PRECOS, TIPOS, MODELOS, PADRAO, DENTRO, borda, deBorda, entre, le, escreve, comodos, problema, custo, editor, duasPartes };
})();
