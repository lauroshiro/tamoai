/* Jogo de xadrez do tamoAI: entre duas pessoas ou contra o computador, com relógio e rating. As regras ficam em xadrez-regras.js.

   const xadrez = Xadrez.criar({
     divulgar: j => {},       // o que os outros precisam saber: ponha j em room.presence (até 3 KB, ou null com o painel fechado)
     aoFechar: () => {},      // a pessoa fechou o painel
     aoFim: r => {},          // { gente, venceu, empate }
     ler: (k, d) => d, guardar: (k, v) => {},   // armazenamento da pessoa: chave 'xadrez' com os ratings locais
     juiz: null,              // no site: { conta(): nome ou '', pede(f, o), ouve(fn) }, a parte do servidor que confere a partida e calcula o rating
     bip: (f, d) => {}, margem: 76
   });
   abrir, adversario, receber, fala, fechar, aberto: iguais aos do damas.js, para a mesa ser a mesma.

   Versões: Blitz (5 min), Padrão (15 min + 10 s por lance), Com tempo (a pessoa escolhe) e Sem tempo. O relógio de cada um só começa a andar
   depois do primeiro lance dos dois. Uma pessoa convida, a outra aceita; na revanche as cores trocam.
   Entre pessoas, cada página divulga a partida inteira e só aceita do outro um lance permitido. Cada página mede o próprio tempo.
   Rating (Elo, começa em 1200), um por versão, só entre pessoas. No site ele vem do servidor, que refaz a partida, e os dois precisam de conta.
   No jogo do Claude fica no navegador. Contra o computador há um rating separado, que começa em 600, sempre no navegador ou na conta. */
const Xadrez = (() => {
  const R = XadrezRegras, INICIO = 1200, INICIO_PC = 600, MODOS = [['Blitz', 5, 0, '5 minutos para cada um'], ['Padrão', 15, 10, '15 minutos, mais 10 segundos por lance'], ['Com tempo', 10, 5, 'Vocês escolhem o tempo'], ['Sem tempo', 0, 0, 'Sem relógio, sem pressa']];
  const NIVEIS = ['Fácil', 'Médio', 'Difícil'], FORCA = [400, 1000, 1600], MINUTOS = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90], SOMA = [0, 1, 2, 3, 5, 10, 15, 30], TOLERA = 5000, SUMIU = 60000, MAXIMO = 2600;
  const MOTIVO = ['', 'xeque-mate', 'desistência', 'tempo esgotado', 'afogamento: quem joga não tem lance e não está em xeque', 'a mesma posição apareceu três vezes', '50 lances sem captura nem peão', 'não há peças para dar mate', 'acordo entre os dois', 'a mesma posição apareceu cinco vezes', '75 lances sem captura nem peão', 'o tempo acabou, mas o outro lado não tem peças para dar mate', 'abandono', 'partida anulada'];
  const cortar = (v, n) => Array.from(typeof v === 'string' ? v : '').slice(0, n).join(''), inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const ritmo = k => Array.isArray(k) && inteiro(k[0], 0, 3) && (k[0] === 2 ? MINUTOS.includes(k[1]) && SOMA.includes(k[2]) : k[1] === MODOS[k[0]][1] && k[2] === MODOS[k[0]][2]) ? k.slice(0, 3) : null;
  const xara = (a, b) => [a, b].map(n => String(n || '').replace(/ \(\d+\)$/, '')).reduce((x, y) => x === y); // cada página numera nomes iguais do seu jeito: "Ana (2)"
  const rotulo = k => MODOS[k[0]][0] + (k[1] ? ` (${k[1]} min${k[2] ? ` + ${k[2]} s` : ''})` : '');

  /* ---------- Estado divulgado ----------
     m mesa, g número da partida (0: nenhuma), t 'p' pessoas ou 'c' computador, c lado das brancas, k [versão, minutos, segundos por lance], l lances,
     h tempo que resta às brancas e às pretas, em ms, r resultado (1, -1, 0 empate, '' em jogo), q motivo, a nomes, e ratings no começo.
     Junto: p {i, k} convite, s meus ratings por versão, o número de lances quando ofereci empate */
  const rating = v => inteiro(v, 100, 4000) ? v : 0;
  function validar(j) {
    if (!j || typeof j !== 'object' || typeof j.m !== 'string') return null; const k = ritmo(j.p?.k), x = { m: j.m, g: 0, p: k && inteiro(j.p.i, 1, 1e15) ? { i: j.p.i, k } : null, s: [0, 1, 2, 3].map(i => rating(j.s?.[i])), o: inteiro(j.o, 0, 4000) ? j.o : -1 };
    if (!inteiro(j.g, 1, Date.now() + 6e5) || !ritmo(j.k) || (j.t !== 'p' && j.t !== 'c')) return x; if (j.t === 'c') return { ...x, g: j.g, t: 'c', r: j.r === '' ? '' : 0 };
    if (!inteiro(j.c, 0, 1) || typeof j.l !== 'string' || j.l.length > MAXIMO + 9 || !R.ler(j.l) || !Array.isArray(j.h) || !j.h.every(v => inteiro(v, 0, 864e5)) || !['', 1, -1, 0].includes(j.r) || !inteiro(j.q, 0, 13) || !Array.isArray(j.a)) return x;
    return { ...x, g: j.g, t: 'p', c: j.c, k: ritmo(j.k), l: j.l, h: [j.h[0], j.h[1]], r: j.r, q: j.q, a: [cortar(j.a[0], 24), cortar(j.a[1], 24)], e: [rating(j.e?.[0]), rating(j.e?.[1])] };
  }

  /* ---------- Computador, fora da linha principal para não travar a página ---------- */
  let operario, pedido = 0; const espera = new Map();
  function pensar(...args) {
    if (operario === undefined) {
      try {
        const u = URL.createObjectURL(new Blob([`const R=(${R.fonte})();onmessage=e=>{const [k,...a]=e.data;postMessage([k,R.pensar(...a)])}`], { type: 'text/javascript' }));
        operario = new Worker(u); operario.onmessage = e => { espera.get(e.data[0])?.ok(e.data[1]); espera.delete(e.data[0]); };
        operario.onerror = e => { e.preventDefault?.(); operario = null; for (const p of espera.values()) p.ok(R.pensar(...p.args.slice(0, 3), 150)); espera.clear(); };
      } catch { operario = null; }
    }
    if (!operario) return Promise.resolve(R.pensar(...args.slice(0, 3), 150));
    return new Promise(ok => { const k = ++pedido; espera.set(k, { ok, args }); operario.postMessage([k, ...args]); });
  }

  /* ---------- Aparência ---------- */
  const CSS = `.xadrez{position:fixed;left:50%;top:50%;z-index:20;margin:0;padding:12px;border:2px solid #1d2130;background:#f3ece0;color:#1d2130;box-shadow:0 5px 0 #1d213066;font:16px/1.35 "Atkinson Hyperlegible",Verdana,sans-serif;max-width:calc(100vw - 16px)}
.xadrez[hidden],.xadrez [hidden]{display:none!important}.xadrez *{box-sizing:border-box;min-width:0}.xadrez:focus{outline:0}.xadrez h2{font:600 26px/1.05 "Pixelify Sans","Courier New",monospace;margin:0}.xadrez .d-topo{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
.xadrez button,.xadrez select{font:inherit;color:#1d2130;background:#fff8ea;border:2px solid #1d2130;border-radius:0;min-height:44px;padding:0 12px;cursor:pointer}.xadrez button:hover{background:#fff}.xadrez button:disabled{opacity:.55;cursor:default}.xadrez button.d-vai{background:#b0472a;color:#fff;font-weight:700}.xadrez button.d-vai:hover{background:#8f3820}
.xadrez :focus-visible{outline:3px solid #f2b13c;outline-offset:2px}.xadrez canvas{display:block;image-rendering:pixelated;touch-action:manipulation;margin:auto}.xadrez p{margin:0;overflow-wrap:anywhere}.xadrez .d-lados{display:grid;gap:8px}.xadrez .d-info{display:grid;gap:8px;width:0;min-width:100%;align-content:start}
.xadrez.d-lado .d-lados{grid-template-columns:auto 250px;gap:14px;align-items:start}.xadrez .d-mesa{display:grid;gap:6px}.xadrez.d-baixo{padding:8px 12px}.xadrez.d-baixo .d-topo{position:absolute;right:12px;top:8px;width:250px;margin:0}.xadrez.d-baixo .d-info{padding-top:52px}.xadrez.d-baixo .d-lances{height:52px}
.xadrez .d-gente{display:flex;align-items:center;justify-content:space-between;gap:10px;width:0;min-width:100%}.xadrez .d-gente>span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.xadrez .d-gente b{font-weight:700}.xadrez .d-gente small{font-size:14px;color:#5d5344}
.xadrez .d-relogio{flex:none;font:700 20px/1.1 "Atkinson Hyperlegible",Verdana,sans-serif;font-variant-numeric:tabular-nums;padding:5px 9px 6px;border:2px solid #1d2130;background:#e4dac6;min-width:78px;text-align:center}.xadrez .d-relogio.anda{background:#1d2130;color:#fff1c4}.xadrez .d-relogio.pouco{background:#b0472a;color:#fff}
.xadrez .d-vez{font-weight:700}.xadrez .d-fala,.xadrez .d-convite{background:#fff;border:2px solid #1d2130;padding:6px 9px;font-size:15px}.xadrez .d-convite{display:grid;gap:6px;background:#fff1c4}.xadrez .d-botoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.xadrez .d-rating{font-size:15px}.xadrez .d-lances{margin:0;padding:6px 8px;border:2px solid #1d2130;background:#fffaf0;height:92px;overflow-y:auto;font-size:15px;line-height:1.45}.xadrez:not(.d-lado) .d-lances{display:none}.xadrez .d-lances span{color:#7a6e5c}
.xadrez fieldset{border:0;margin:0;padding:0;display:grid;gap:6px}.xadrez legend{padding:0;font-weight:700;margin-bottom:6px}.xadrez .d-modo{display:grid;grid-template-columns:auto 1fr;gap:0 10px;align-items:center;padding:6px 10px;min-height:48px;border:2px solid #1d2130;background:#fff8ea;cursor:pointer}.xadrez .d-modo:has(:checked){background:#fff1c4;box-shadow:inset 5px 0 0 #b0472a}.xadrez .d-modo:focus-within{outline:3px solid #f2b13c;outline-offset:2px}.xadrez .d-modo input{grid-row:1/3;width:18px;height:18px;accent-color:#b0472a;outline:0}.xadrez .d-modo small{font-size:14px;color:#5d5344}
.xadrez .d-linha{display:flex;flex-wrap:wrap;gap:8px 12px}.xadrez .d-linha label{display:flex;align-items:center;gap:8px;font-size:15px}.xadrez .d-menu{display:grid;gap:10px;width:min(360px,calc(100vw - 48px))}
.xadrez .d-tab{position:relative}.xadrez .d-promo{position:absolute;inset:0;display:grid;place-content:center;gap:8px;background:#1d213099}.xadrez .d-promo div{display:grid;grid-template-columns:1fr 1fr;gap:8px;background:#f3ece0;border:2px solid #1d2130;padding:10px}.xadrez .d-promo p{grid-column:1/-1;font-weight:700}.xadrez .d-promo button{display:grid;justify-items:center;padding:6px 12px}`;
  const TINTA = '#1d2130', N = 20, BORDA = 9, LADO = N * 8 + BORDA * 2;
  // as peças, 12 pontos de largura; o contorno, a luz e a sombra são calculados
  const FORMA = { 1: '||||....####....|...######...|...######...|...######...|....####....|..########..|....####....|...######...|...######...|..########..|.##########.',
    2: '|.....#......|....###.#...|...#######..|..#.#######.|.##########.|.##########.|.###.######.|.....######.|....######..|...#######..|...######...|..########..|.##########.|.##########.',
    3: '.....##.....|.....##.....|....####....|...###.##...|..###.####..|..##.#####..|..########..|...######...|....####....|..########..|....####....|...######...|..########..|.##########.|.##########.',
    4: '||.##..##..##.|.##..##..##.|.##########.|.##########.|..########..|...######...|...######...|...######...|...######...|...######...|..########..|.##########.|.##########.',
    5: '.....##.....|#....##....#|#..#.##.#..#|##.#.##.#.##|##.######.##|############|.##########.|.##########.|..########..|...######...|....####....|...######...|..########..|.##########.|.##########.',
    6: '.....##.....|...######...|.....##.....|.###.##.###.|############|############|#####..#####|####....####|.###.##.###.|..########..|...######...|...######...|..########..|.##########.|.##########.' };
  const pecas = {};
  function peca(v) {
    if (pecas[v]) return pecas[v]; const c = document.createElement('canvas'), g = c.getContext('2d'), F = FORMA[Math.abs(v)].split('|'), em = (x, y) => F[y]?.[x] === '#'; c.width = 14; c.height = 17;
    const [meio, luz, som, tinta] = v > 0 ? ['#fff4dc', '#ffffff', '#cdb58a', TINTA] : ['#454f6e', '#7f8cb0', '#2c334a', '#10131d'], p = (x, y, k) => { g.fillStyle = k; g.fillRect(x + 1, y + 1, 1, 1); };
    for (let y = -1; y < 16; y++) for (let x = -1; x < 13; x++) { if (em(x, y)) p(x, y, !em(x - 1, y) ? luz : !em(x + 1, y) || !em(x + 2, y) && em(x - 3, y) ? som : meio); else if (em(x - 1, y) || em(x + 1, y) || em(x, y - 1) || em(x, y + 1)) p(x, y, tinta); }
    if (Math.abs(v) === 2) p(5, 4, tinta); return pecas[v] = c;
  }

  function criar({ divulgar = () => {}, aoFechar = () => {}, aoFim = () => {}, ler = (k, d) => d, guardar = () => {}, juiz = null, bip = () => {}, margem = 76 } = {}) {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let cx = null, E = null, J = null, adv = null, deles = null, conv = null, oferta = -1, menu = true, saiu = null, ancora = 0, guardada = null, escolhida = -1, promo = null, cursor = 52, comTeclado = false, anim = null, pensando = 0, aviso = '', ultimo = 'nada', confirma = 0, falaT = 0, recebi = '', arb = null, ganho = '', oficiais = null;
    const pref = { k: 0, min: 10, soma: 5, nivel: 0, ...ler('xadrez.pref', {}) }; if (!MODOS[pref.k]) pref.k = 0; if (!NIVEIS[pref.nivel]) pref.nivel = 0; if (!MINUTOS.includes(pref.min)) pref.min = 10; if (!SOMA.includes(pref.soma)) pref.soma = 5;

    if (!document.getElementById('xadrez-css')) { const s = document.createElement('style'); s.id = 'xadrez-css'; s.textContent = CSS; document.head.append(s); }
    const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; if (t === 'button') e.type = 'button'; return e; };
    const P = el('section', 'xadrez'); P.hidden = true; P.tabIndex = -1; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Jogo de xadrez');
    const topo = el('div', 'd-topo'), fecha = el('button', '', 'Fechar'), lados = el('div', 'd-lados'), mesa = el('div', 'd-mesa'), tab = el('div', 'd-tab'), cv = el('canvas'), info = el('div', 'd-info'), vez = el('p', 'd-vez'), nota = el('p', 'd-nota'), fala = el('p', 'd-fala'), rat = el('p', 'd-rating'), lista = el('p', 'd-lances'), botoes = el('div', 'd-botoes'), convite = el('div', 'd-convite'), cTxt = el('p'), cSim = el('button', 'd-vai', 'Aceitar'), telaMenu = el('div', 'd-menu');
    const faixa = () => { const d = el('div', 'd-gente'), n = el('span'), r = el('span', 'd-relogio'); d.append(n, r); return { d, n, r }; }, dele = faixa(), meu = faixa(), tPromo = el('div', 'd-promo'), pDiv = el('div'); tPromo.hidden = true; pDiv.append(el('p', '', 'O peão vira:')); tPromo.append(pDiv);
    topo.append(el('h2', '', 'Xadrez'), fecha); vez.setAttribute('role', 'status'); cv.width = cv.height = LADO; cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', 'Tabuleiro. Setas escolhem a casa e Espaço seleciona ou move.'); lista.setAttribute('aria-label', 'Lances'); lista.tabIndex = 0;
    const bot = (t, f, c) => { const b = el('button', c, t); b.onclick = f; botoes.append(b); return b; }, bAceita = bot('Aceitar empate', () => acabar(0, 8), 'd-vai'), bPede = bot('Pedir empate', () => { const q = R.podePedir(J.p, J.vezes); if (q) acabar(0, q); }), bOferece = bot('Propor empate', () => { oferta = J.lista.length; avisaJuiz('oferta', { n: oferta }); sair(); mostrar(); }), bSai = bot('Desistir', () => { if (confirma < Date.now()) { confirma = Date.now() + 4000; setTimeout(mostrar, 4100); return mostrar(); } acabar(-minhaCor(), 2); }), bAbandono = bot('Ficar com a vitória', () => acabar(minhaCor(), 12), 'd-vai'), bRev = bot('Revanche', () => { if (E.t === 'c') return contraPc(E.k, E.n, 1 - E.c); convida(E.k); }, 'd-vai'), bNova = bot('Outra versão', () => { menu = true; mostrar(); medir(); });
    convite.append(cTxt, cSim); mesa.append(dele.d, tab, meu.d); tab.append(cv, tPromo); info.append(vez, convite, fala, nota, rat, lista, botoes); const g = cv.getContext('2d');
    // a tela de escolher a versão
    const campo = el('fieldset'), extra = el('div', 'd-linha'), radios = MODOS.map(([n, , , t], i) => { const l = el('label', 'd-modo'), r = el('input'); r.type = 'radio'; r.name = 'xadrez-modo'; r.checked = i === pref.k; r.onchange = () => { pref.k = i; guardar('xadrez.pref', pref); mostrar(); medir(); }; l.append(r, el('b', '', n), el('small', '', t)); return l; });
    const escolha = (t, L, v, f, txt = x => x) => { const l = el('label', '', t), s = el('select'); L.forEach(x => { const o = el('option', '', String(txt(x))); o.value = x; s.append(o); }); s.value = v; s.onchange = () => { f(+s.value); guardar('xadrez.pref', pref); mostrar(); }; l.append(s); return l; };
    extra.append(escolha('Minutos', MINUTOS, pref.min, v => { pref.min = v; }), escolha('Segundos por lance', SOMA, pref.soma, v => { pref.soma = v; })); campo.append(el('legend', '', 'Como vai ser a partida?'), ...radios, extra);
    const mTxt = el('p', 'd-nota'), mGente = el('button', 'd-vai'), mPc = el('div', 'd-linha'), mJoga = el('button', 'd-vai', 'Jogar contra o computador'), mVolta = el('button', '', 'Voltar ao tabuleiro'), mRat = el('p', 'd-rating'), mConv = el('div', 'd-convite'), mcTxt = el('p'), mcSim = el('button', 'd-vai', 'Aceitar'); mConv.append(mcTxt, mcSim); mTxt.setAttribute('role', 'status');
    mPc.append(escolha('Nível', [0, 1, 2], pref.nivel, v => { pref.nivel = v; }, i => NIVEIS[i]), mJoga); telaMenu.append(mConv, campo, mTxt, mGente, mPc, mRat, mVolta); lados.append(mesa, info); P.append(topo, telaMenu, lados); document.body.append(P);
    const ritmoMeu = () => pref.k === 2 ? [2, pref.min, pref.soma] : [pref.k, MODOS[pref.k][1], MODOS[pref.k][2]];

    /* ---------- rating ---------- */
    const conta = () => juiz ? juiz.conta() : '', locais = () => { const o = ler('xadrez', {}); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }, local = k => { const v = locais()[k]; return Array.isArray(v) && rating(v[0]) ? [v[0], inteiro(v[1], 0, 1e6) ? v[1] : 0] : [k === 'pc' ? INICIO_PC : INICIO, 0]; };
    const meus = () => [0, 1, 2, 3].map(i => juiz ? conta() ? oficiais?.[i]?.[0] || INICIO : 0 : local('m' + i)[0]);
    function anotaRating(k, outro, pontos) { const [a, n] = local(k), b = R.elo(a, outro, pontos, n); guardar('xadrez', { ...locais(), [k]: [b, n + 1] }); return [a, b]; }
    const mudou = (a, b) => `${a} → ${b} (${b === a ? 'igual' : (b > a ? '+' : '−') + Math.abs(b - a)})`;

    /* ---------- partida ---------- */
    const minhaCor = () => E.c === cx.lado ? 1 : -1, minhaVez = () => !!E && E.r === '' && !anim && J.p.v === minhaCor(), i01 = cor => cor > 0 ? 0 : 1, meuTurno = () => J.p.v === minhaCor();
    const nomes = () => cx.lado ? [adv?.nome || '', cx.nome] : [cx.nome, adv?.nome || ''];
    const andando = () => !!E && E.r === '' && E.k[1] > 0 && J.lista.length > 1; // o relógio só vale depois do primeiro lance de cada um
    const resta = cor => E.h[i01(cor)] - (andando() && J.p.v === cor ? Date.now() - ancora : 0);
    function nova(t, c, k, mais) { oferta = -1; ganho = ''; return { m: cx.mesa, g: Math.max(Date.now(), (E?.g || 0) + 1), t, c, k, l: '', h: [k[1] * 6e4, k[1] * 6e4], r: '', q: 0, a: nomes(), e: [0, 0], ...mais }; }
    function por(e, animado, desde) {
      const antes = E, novo = !antes || antes.g !== e.g, segue = !novo && e.l.length > antes.l.length, tAntes = J?.p.t; E = e; menu = false; escolhida = -1; promo = null; confirma = 0;
      if (novo || segue) { J = R.partida(e.l); ancora = desde || Date.now(); anim = null; if (segue && animado && !calmo) { const u = J.lista.at(-1); anim = { t: tAntes, u, t0: performance.now(), dur: 190 }; requestAnimationFrame(quadro); } if (segue && e.r === '') bip(R.xeque(J.p) ? 620 : 300, .06); }
      if (novo) { conv = null; aviso = ''; oferta = -1; if (!desde) ganho = ''; if (E.t === 'p' && E.r === '') chamaJuiz(); else arb = null; }
      if (e.r === '') { const f = R.fim(J.p, J.vezes) || (E.l.length >= MAXIMO ? { r: 0, q: 13 } : null); if (f) return acabar(f.r, f.q); }
      lembra(); sair(); mostrar(); if (novo) medir(); if (!anim) computador(); passaJuiz();
    }
    // chamada uma vez por partida, na página de cada um
    let fimT = 0; const conferindo = () => !!arb?.vale && !arb.fim && Date.now() - fimT < 10000; // o servidor ainda está fechando a conta desta partida
    function acabar(r, q) {
      if (!E || E.r !== '') return; if (q === 3 && r && !R.podeMate(J.p, r)) { r = 0; q = 11; } const h = E.h.slice(); if (andando()) h[i01(J.p.v)] = Math.max(0, Math.round(resta(J.p.v))); E = { ...E, h, r, q }; escolhida = -1; promo = null; pensando++;
      const eu = minhaCor(), ponto = r === 0 ? .5 : r === eu ? 1 : 0, vale = J.lista.length > 1 && q !== 13;
      if (vale) aoFim({ gente: E.t === 'p', venceu: ponto === 1, empate: ponto === .5 });
      if (E.t === 'c') { if (vale) ganho = 'Rating contra o computador: ' + mudou(...anotaRating('pc', FORCA[E.n], ponto)); } else if (!juiz && vale && E.e[1 - cx.lado]) ganho = `Rating ${MODOS[E.k[0]][0]}: ` + mudou(...anotaRating('m' + E.k[0], E.e[1 - cx.lado], ponto)); else if (!vale) ganho = 'A partida acabou antes de começar e não mexe no rating.';
      fimT = Date.now(); if (arb?.vale) setTimeout(mostrar, 10100);
      (ponto === 1 ? [523, 659, 784] : ponto ? [440, 440] : [330, 262]).forEach((f, i) => setTimeout(() => bip(f, .12), i * 110)); lembra(); sair(); mostrar(); medir(); if (E.t === 'p' && [2, 3, 5, 6, 8, 11, 12].includes(q)) { avisaJuiz('fim', { q: q === 11 ? 3 : q, eu: r === -eu || q === 11 && meuTurno() ? 1 : 0 }); } passaJuiz();
    }
    // o que fica no navegador: a partida contra o computador inteira e, entre pessoas, só quando começou a vez
    function lembra() { if (!E) return; if (E.t === 'c') guardar('xadrez.partida', E.r === '' && J.lista.length ? { d: Date.now(), l: cx.lado, e: { ...E, h: [0, 1].map(i => Math.max(0, Math.round(resta(i ? -1 : 1)))) } } : null); else guardar('xadrez.vez', E.r === '' ? [E.g, J.lista.length, ancora] : null); }
    function contraPc(k, n, c = cx.lado) { pensando++; por(nova('c', c, k, { n })); }
    function retomaPc() { const o = ler('xadrez.partida', null), e = o?.e; if (!e || Date.now() - o.d > 864e5 || !ritmo(e.k) || !inteiro(e.n, 0, 2) || !inteiro(e.c, 0, 1) || !inteiro(o.l, 0, 1) || e.r !== '' || !Array.isArray(e.h) || !e.h.every(v => inteiro(v, 0, 864e5)) || typeof e.l !== 'string' || R.partida(e.l).erro) return false; por({ ...e, t: 'c', m: cx.mesa, g: Date.now(), c: o.l === cx.lado ? e.c : 1 - e.c, a: nomes() }); return true; }
    function sair() { const j = cx ? { m: cx.mesa, g: 0, ...(E?.t === 'c' ? { g: E.g, t: 'c', k: E.k, r: E.r === '' ? '' : 0 } : E || {}), p: conv || undefined, s: meus(), o: oferta >= 0 ? oferta : undefined } : null, k = JSON.stringify(j); if (k !== ultimo) { ultimo = k; divulgar(j && JSON.parse(k)); } }
    function mover(m) {
      aviso = ''; const h = E.h.slice(); if (andando()) { const v = resta(J.p.v); if (v <= 0) return acabar(-J.p.v, 3); h[i01(J.p.v)] = Math.min(864e5, Math.round(v) + E.k[2] * 1000); }
      por({ ...E, l: E.l + R.escrever(m), h }, true);
    }
    async function computador() {
      if (!cx || !E || E.t !== 'c' || E.r !== '' || meuTurno() || anim) return; const k = ++pensando, e = E, t0 = performance.now(), r = E.k[1] ? resta(J.p.v) : 1e9, ms = Math.max(40, Math.min(900, r / 30));
      const m = await pensar(J.p, E.n, [...J.vezes.keys()], ms); setTimeout(() => { if (k === pensando && E === e && cx && m) mover(m); }, Math.max(0, Math.min(600, r / 20) - (performance.now() - t0)));
    }

    /* ---------- convites e o que chega da outra pessoa ---------- */
    function convida(k) { conv = { i: Date.now(), k }; aviso = ''; sair(); mostrar(); medir(); }
    function aceita() {
      const c = deles?.p; if (!c || !adv) return; pensando++; const lado = E?.t === 'p' ? 1 - E.c : Math.random() * 2 | 0, s = meus()[c.k[0]], d = deles.s[c.k[0]]; E = E?.t === 'c' ? null : E; por(nova('p', lado, c.k, { e: cx.lado ? [d, s] : [s, d] }));
    }
    cSim.onclick = mcSim.onclick = aceita; mGente.onclick = () => { if (conv) { conv = null; sair(); mostrar(); } else convida(ritmoMeu()); }; mJoga.onclick = () => { E = E?.t === 'c' ? null : E; conv = null; contraPc(ritmoMeu(), pref.nivel); }; mVolta.onclick = () => { menu = false; mostrar(); medir(); };
    const emJogo = () => E?.t === 'p' && E.r === '';
    // a oferta de empate vale até o outro jogar
    const valeOferta = (o, cor) => { const n = J.lista.length; return o >= 0 && (n === o || n === o + 1 && (o % 2 ? -1 : 1) === cor); }, ofertaDele = () => emJogo() && !!deles && deles.g === E.g && valeOferta(deles.o, -minhaCor()), minhaOferta = () => emJogo() && valeOferta(oferta, minhaCor());
    function chegou(j) {
      const antes = deles; deles = validar(j); if (deles && deles.m !== cx.mesa) deles = null; const D = deles; if (!D) return mostrar(); if (D.p && D.p.i !== antes?.p?.i) bip(660, .1);
      if (!D.g || D.t !== 'p') return mostrar();
      if (E?.t !== 'p' || E.g !== D.g) {
        const aceitou = conv && D.r === '' && D.l === '' && D.k.join() === conv.k.join() && D.g > conv.i - 6e5, retoma = !E && D.l !== '' && D.r === '' && xara(D.a[cx.lado], cx.nome); if (!aceitou && !retoma) return mostrar();
        if (R.partida(D.l).erro) return mostrar(); const v = ler('xadrez.vez', null), n = R.ler(D.l).length; const { p, s, o, ...e } = D; pensando++; if (aceitou) E = E?.t === 'c' ? null : E; return por({ ...e, e: aceitou ? (cx.lado ? [D.e[0], meus()[D.k[0]]] : [meus()[D.k[0]], D.e[1]]) : D.e }, false, Array.isArray(v) && v[0] === D.g && v[1] === n && v[2] <= Date.now() ? v[2] : 0);
      }
      if (E.r !== '') return mostrar(); const opp = -minhaCor();
      if (D.l !== E.l) {
        if (!D.l.startsWith(E.l) || J.p.v !== opp) return mostrar(); // a página dele ainda não viu o meu lance
        const n = R.ler(D.l.slice(E.l.length)); if (n?.length !== 1 || !R.permitido(J.p, n[0])) { aviso = 'O lance recebido não vale pelas regras. Comecem outra partida.'; return mostrar(); }
        const h = E.h.slice(), k = i01(opp); h[k] = Math.min(D.h[k], E.h[k] + E.k[2] * 1000); aviso = ''; por({ ...E, l: D.l, h }, true); if (E.r !== '') return;
      }
      if (D.r !== '') { // o fim que ele anunciou precisa fazer sentido aqui
        const q = D.q, eu = -opp, bom = q === 2 && D.r === eu || q === 3 && D.r || q === 11 || q === 12 && D.r || (q === 5 || q === 6) && R.podePedir(J.p, J.vezes) || q === 8 && minhaOferta(); if (bom) return acabar(D.r, q);
      }
      mostrar();
    }

    /* ---------- o juiz: no site, o servidor refaz a partida lance a lance, marca o tempo e calcula o rating ---------- */
    let passando = false; const filaJuiz = [];
    async function pedeMeus() { if (!juiz || !conta()) { oficiais = null; return; } const r = await juiz.pede('meu', {}); if (Array.isArray(r?.v)) { oficiais = r.v; sair(); mostrar(); } }
    async function chamaJuiz() {
      arb = null; filaJuiz.length = 0; if (!juiz || !conta() || !adv) return; const e = E, a = arb = { g: E.g, vale: false, n: 0, erro: '' }, com = adv.id;
      for (let i = 0; i < 4 && arb === a && !a.vale; i++) { const r = await juiz.pede('comeca', { g: e.g, com, k: e.k, cor: minhaCor() }); if (arb !== a) return; if (r.v) { chegaJuiz({ g: e.g, ...r.v }); return; } a.erro = r.erro; if (r.erro !== 'unavailable' && r.erro !== 'sem-conta') break; await new Promise(ok => setTimeout(ok, 2500)); if (!cx || E?.g !== e.g) return; } mostrar();
    }
    function avisaJuiz(f, o) { if (!juiz || !arb || arb.g !== E?.g) return; filaJuiz.push([f, { g: E.g, ...o }, J.lista.length]); passaJuiz(); }
    // primeiro os meus lances que faltam no servidor; depois ofertas e fim, quando os dois lados já estão lá
    async function passaJuiz() {
      if (passando || !arb?.vale || !juiz) return; passando = true;
      try {
        for (let falhas = 0; arb?.vale && !arb.fim && E?.g === arb.g && falhas < 40;) {
          const a = arb, L = J.lista, cor = minhaCor(), n = a.n; let r;
          if (n < L.length && (n % 2 ? -1 : 1) === cor) r = await juiz.pede('lance', { g: a.g, n, l: R.escrever(L[n]) }); else if (n < L.length || !filaJuiz.length) break; else { const [f, o, em] = filaJuiz[0]; if (f === 'oferta' && em < n) { filaJuiz.shift(); continue; } r = await juiz.pede(f, o); if (r.v) filaJuiz.shift(); }
          if (r.v) { falhas = 0; if (arb === a && r.v.n > a.n) a.n = r.v.n; } else { falhas++; if (r.erro === 'fora') { arb = null; break; } await new Promise(ok => setTimeout(ok, r.erro === 'cedo' ? 1000 : 1500)); }
        }
      } finally { passando = false; }
    }
    function chegaJuiz(m) {
      if (!arb || m.g !== arb.g) return; if (m.vale) { arb.vale = true; arb.erro = ''; } if (m.n > arb.n) arb.n = m.n; if (m.e && E?.g === m.g) E = { ...E, e: E.c ? [m.e[1], m.e[0]] : m.e };
      if (m.r !== undefined && !arb.fim) {
        arb.fim = true; filaJuiz.length = 0; if (E?.g === m.g && cx) { if (E.r === '') acabar(m.r, m.q); else if (E.r !== m.r || E.q !== m.q) E = { ...E, r: m.r, q: m.q }; const d = m.d?.[i01(minhaCor())]; ganho = d ? `Rating ${MODOS[E.k[0]][0]}: ` + mudou(...d) : 'Esta partida não mexeu no rating.'; } pedeMeus();
      }
      if (cx) { sair(); mostrar(); passaJuiz(); }
    }
    juiz?.ouve((q, m) => { if (q === 'xadrez') chegaJuiz(m); else if (q === 'liga') { pedeMeus(); if (E?.t === 'p' && E.r === '' && cx) { if (!arb?.vale) chamaJuiz(); else juiz.pede('retoma', { g: arb.g }).then(r => { if (r.v) chegaJuiz({ g: E?.g, ...r.v }); }); } } });

    /* ---------- relógio ---------- */
    const mostraTempo = ms => { ms = Math.max(0, ms); const s = Math.ceil(ms / 1000); return ms < 10000 ? (Math.ceil(ms / 100) / 10).toFixed(1).replace('.', ',') : s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
    function pintaTempo() { if (!E) return; const c = minhaCor(); [[meu, c], [dele, -c]].forEach(([f, cor]) => { f.r.hidden = !E.k[1]; if (!E.k[1]) return; const v = resta(cor), t = mostraTempo(v), k = 'd-relogio' + (E.r === '' && J.p.v === cor && J.lista.length > 1 ? v < 20000 ? ' pouco' : ' anda' : ''); if (f.r.textContent !== t) f.r.textContent = t; if (f.r.className !== k) f.r.className = k; }); }
    let bati = 0; setInterval(() => {
      if (!cx || !E) return; pintaTempo(); if (E.r !== '') return;
      if (andando()) { const cor = J.p.v, v = resta(cor), minha = cor === minhaCor(); if (v <= (minha || E.t === 'c' ? 0 : -TOLERA)) return acabar(-cor, 3); if (minha && v < 10000 && Math.ceil(v / 1000) !== bati) { bati = Math.ceil(v / 1000); bip(880, .03); } if (E.t === 'c' && Date.now() - salvei > 5000) { salvei = Date.now(); lembra(); } }
      if (saiu && !adv && bAbandono.hidden && Date.now() - saiu.t > SUMIU) mostrar();
    }, 100); let salvei = 0;

    /* ---------- escolher e mover ---------- */
    function tocar(i) {
      if (promo || !minhaVez()) return; const L = R.lances(J.p), M = L.filter(m => m.de === escolhida && m.para === i);
      if (M.length) { if (M.length > 1) { promo = M; return mostrar(); } return mover(M[0]); }
      if (J.p.t[i] * J.p.v > 0) { const tem = L.some(m => m.de === i); escolhida = escolhida === i || !tem ? -1 : i; if (!tem) aviso = R.xeque(J.p) ? 'Seu rei está em xeque: jogue algo que o proteja.' : 'Essa peça não tem lance permitido agora.'; return mostrar(); }
      if (escolhida >= 0) { const p = J.p, t = p.t.slice(); if (Math.abs(t[escolhida]) === 6 && R.lances(p).every(m => m.para !== i) && Math.max(Math.abs((i >> 3) - (escolhida >> 3)), Math.abs((i & 7) - (escolhida & 7))) === 1) aviso = 'O rei não pode ir para uma casa atacada.'; } escolhida = -1; mostrar();
    }
    [5, 4, 3, 2].forEach(k => { const b = el('button'), c = el('canvas'); c.width = 14; c.height = 17; c.style.width = '42px'; b.append(c, el('span', '', ['', '', 'Cavalo', 'Bispo', 'Torre', 'Dama'][k])); b.onclick = () => { const m = promo?.find(x => x.pro === k); promo = null; if (m && minhaVez()) mover(m); }; pDiv.append(b); b._c = c; b._k = k; });

    /* ---------- desenho ---------- */
    const virado = () => !!cx && !!E && minhaCor() < 0, tela = i => { const k = virado() ? 63 - i : i; return [BORDA + (k & 7) * N, BORDA + (k >> 3) * N]; };
    const LETRAS = { a: '.#.|#.#|###|#.#|#.#', b: '##.|#.#|##.|#.#|##.', c: '.##|#..|#..|#..|.##', d: '##.|#.#|#.#|#.#|##.', e: '###|#..|##.|#..|###', f: '###|#..|##.|#..|#..', g: '.##|#..|#.#|#.#|.##', h: '#.#|#.#|###|#.#|#.#', 1: '.#.|##.|.#.|.#.|###', 2: '##.|..#|.#.|#..|###', 3: '##.|..#|.#.|..#|##.', 4: '#.#|#.#|###|..#|..#', 5: '###|#..|##.|..#|##.', 6: '.##|#..|###|#.#|###', 7: '###|..#|.#.|.#.|.#.', 8: '###|#.#|###|#.#|###' };
    function desenhar() {
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, letra = (c, x, y) => LETRAS[c].split('|').forEach((l, j) => [...l].forEach((q, i) => q === '#' && r(x + i, y + j, 1, 1, '#f0d9a8')));
      r(0, 0, LADO, LADO, TINTA); r(1, 1, LADO - 2, LADO - 2, '#4f6350'); r(1, 1, LADO - 2, 1, '#74896f'); r(1, LADO - 2, LADO - 2, 1, '#374839'); r(BORDA - 1, BORDA - 1, N * 8 + 2, N * 8 + 2, TINTA);
      const t = anim ? anim.t : J && E ? J.p.t : R.inicio().t, u = E && J.lista.length ? J.lista.at(-1) : null, sel = escolhida >= 0 ? R.lances(J.p).filter(m => m.de === escolhida) : [], rei = E && !anim && R.xeque(J.p) ? J.p.t.indexOf(6 * J.p.v) : -1;
      for (let i = 0; i < 8; i++) { const [x] = tela(i), [, y] = tela(i * 8); letra('abcdefgh'[i], x + 8, LADO - BORDA + 2); letra(String(8 - i), 3, y + 8); }
      for (let i = 0; i < 64; i++) { const [x, y] = tela(i), esc = ((i >> 3) + (i & 7)) % 2, foi = u && (u.de === i || u.para === i); r(x, y, N, N, i === rei ? '#d9573a' : i === escolhida ? '#f7c948' : foi ? (esc ? '#b59a45' : '#e6d27c') : esc ? '#6f8f6a' : '#f0e2c0'); if (!foi && i !== rei && i !== escolhida) r(x + (i * 7) % 14, y + (i * 5) % N, 6, 1, esc ? '#7b9b75' : '#e7d6af'); }
      const ordem = Array.from({ length: 64 }, (_, k) => virado() ? 63 - k : k); ordem.forEach(i => { if (!t[i] || anim && i === anim.u.de) return; const [x, y] = tela(i); g.drawImage(peca(t[i]), x + 3, y + 1 - (i === escolhida ? 1 : 0)); });
      new Set(sel.map(m => m.para)).forEach(i => { const [x, y] = tela(i), come = t[i] || i === J.p.e && Math.abs(t[escolhida]) === 1; if (come) { [[0, 0], [N - 6, 0], [0, N - 6], [N - 6, N - 6]].forEach(([a, b], k) => { r(x + a, y + (k > 1 ? N - 2 : 0), 6, 2, '#b0472a'); r(x + (k % 2 ? N - 2 : 0), y + b, 2, 6, '#b0472a'); }); if (!t[i]) r(x + 8, y + 8, 4, 4, '#b0472a'); } else { r(x + 7, y + 6, 6, 8, TINTA); r(x + 6, y + 7, 8, 6, TINTA); r(x + 7, y + 7, 6, 6, '#f7c948'); } });
      if (anim) { const f = Math.min(1, (performance.now() - anim.t0) / anim.dur), [a, b] = tela(anim.u.de), [c, d] = tela(anim.u.para); g.drawImage(peca(anim.t[anim.u.de]), Math.round(a + (c - a) * f) + 3, Math.round(b + (d - b) * f)); }
      if (comTeclado && document.activeElement === cv) { const [x, y] = tela(cursor); r(x, y, N, 2, '#ffffff'); r(x, y + N - 2, N, 2, '#ffffff'); r(x, y, 2, N, '#ffffff'); r(x + N - 2, y, 2, N, '#ffffff'); r(x + 2, y + 2, N - 4, 1, TINTA); r(x + 2, y + N - 3, N - 4, 1, TINTA); }
    }
    function quadro() { if (!anim) return; if (performance.now() - anim.t0 >= anim.dur) { anim = null; mostrar(); computador(); return; } desenhar(); requestAnimationFrame(quadro); }

    function mostrar() {
      if (!cx) return; const naTela = menu || !E, outro = adv?.nome || E?.a?.[1 - cx.lado] || 'Computador', c = adv && deles?.p, podeConv = c && !emJogo() && !(E?.t === 'p' && conferindo());
      telaMenu.hidden = !naTela; lados.hidden = naTela; [[convite, cTxt], [mConv, mcTxt]].forEach(([d, t]) => { d.hidden = !podeConv; if (podeConv) t.textContent = `${adv.nome} convidou você para uma partida: ${rotulo(c.k)}.`; });
      if (naTela) {
        extra.hidden = pref.k !== 2; radios.forEach((l, i) => { l.firstChild.checked = i === pref.k; }); mGente.hidden = !adv; mGente.disabled = !!adv && !deles; mGente.textContent = conv ? 'Cancelar o convite' : `Convidar ${adv?.nome || ''}`; mGente.className = conv ? '' : 'd-vai'; mJoga.className = adv ? '' : 'd-vai'; mVolta.hidden = !E; campo.disabled = !!conv;
        mTxt.textContent = conv ? `Convite enviado: ${rotulo(conv.k)}. Esperando ${adv?.nome || 'a outra pessoa'} aceitar.` : adv ? deles ? deles.t === 'c' && deles.r === '' ? `${adv.nome} está jogando contra o computador, mas pode aceitar o seu convite.` : '' : `Esperando ${adv.nome} abrir o tabuleiro.` : 'Para jogar com alguém, a outra pessoa senta no banquinho da frente.'; mTxt.hidden = !mTxt.textContent;
        const s = meus()[pref.k], [pc] = local('pc'); mRat.textContent = (s ? `Seu rating em ${MODOS[pref.k][0]}: ${s}. ` : juiz ? 'Para ter rating contra pessoas, entre com a sua conta. ' : '') + `Contra o computador: ${pc}.`; return;
      }
      const p = J.p, eu = minhaCor(), gente = E.t === 'p', fim = E.r !== '', meuLance = p.v === eu && !fim, cores = v => v > 0 ? 'brancas' : 'pretas', xq = R.xeque(p), nomeDele = gente ? outro : 'O computador';
      vez.textContent = fim ? (E.q === 13 ? 'Partida anulada.' : E.r === 0 ? `Empate: ${MOTIVO[E.q]}.` : `${E.r === eu ? 'Você ganhou' : nomeDele + ' ganhou'}: ${MOTIVO[E.q]}.`) : gente && !adv ? `${E.a[1 - cx.lado] || 'A outra pessoa'} saiu da mesa.` : meuLance ? (xq ? 'Xeque! Proteja o seu rei.' : 'Sua vez.') : (gente ? `Vez de ${outro}.` : 'O computador está pensando…') + (xq ? ' Xeque!' : '');
      const passa = meuLance && !anim && p.e >= 0 && R.lances(p).some(m => m.para === p.e && Math.abs(p.t[m.de]) === 1), espera60 = saiu && !adv ? Date.now() - saiu.t : 0;
      nota.textContent = aviso || (fim ? '' : ofertaDele() ? `${outro} propôs empate. Para recusar, é só jogar.` : minhaOferta() ? 'Você propôs empate.' : gente && !adv ? espera60 > SUMIU ? '' : 'Se a pessoa voltar, a partida continua. Depois de 1 minuto, você pode encerrar.' : gente && !deles ? `${outro} fechou o tabuleiro. ${E.k[1] ? 'O relógio continua andando.' : ''}` : passa ? `Dá para comer en passant em ${R.nome(p.e)}: só vale agora.` : R.podePedir(p, J.vezes) ? `Dá para pedir empate: ${MOTIVO[R.podePedir(p, J.vezes)]}.` : J.lista.length < 2 && E.k[1] ? 'O relógio começa depois do primeiro lance de cada um.' : ''); nota.hidden = !nota.textContent;
      const nomeF = (f, n, v, rt) => { f.n.replaceChildren(el('b', '', n), ` `, el('small', '', (rt ? rt + ' · ' : '') + cores(v))); }, e = E.e || []; nomeF(meu, 'Você', eu, gente ? e[cx.lado] : local('pc')[0]); nomeF(dele, gente ? outro : `Computador ${NIVEIS[E.n].toLowerCase()}`, -eu, gente ? e[1 - cx.lado] : FORCA[E.n]);
      rat.textContent = `${rotulo(E.k)}. ` + (ganho || (gente && juiz ? arb?.vale ? fim ? conferindo() ? 'Conferindo o rating…' : 'O servidor não confirmou o rating.' : 'Vale rating.' : arb && !arb.erro ? '' : 'Sem rating: os dois precisam estar com a conta aberta.' : ''));
      { const q = J.lista.length; if (lista._n !== q || lista._g !== E.g) { lista._n = q; lista._g = E.g; const t = []; let a = R.inicio(); J.lista.forEach((m, i) => { if (!(i % 2)) t.push(el('span', '', `${i ? ' ' : ''}${i / 2 + 1}. `)); t.push(R.anotar(a, m) + ' '); a = R.jogar(a, m); }); lista.replaceChildren(...t); lista.scrollTop = 1e6; } }
      const joga = !fim, n = J.lista.length; bAceita.hidden = !(joga && ofertaDele()); bPede.hidden = !(joga && R.podePedir(p, J.vezes)); bOferece.hidden = !(joga && gente && adv && deles && n > 1) || minhaOferta() || ofertaDele(); bSai.hidden = !joga; bSai.textContent = confirma > Date.now() ? 'Desistir mesmo?' : 'Desistir'; bAbandono.hidden = !(joga && gente && !adv && espera60 > SUMIU);
      bRev.hidden = !fim || gente && conferindo() || gente && (!adv || !deles) || !!conv || !!podeConv; bNova.hidden = !fim || gente && conferindo(); if (fim && conv) { nota.hidden = false; nota.textContent = `Revanche proposta. Esperando ${outro} aceitar.`; }
      tPromo.hidden = !promo; if (promo) pDiv.querySelectorAll('button').forEach(b => { const q = b._c.getContext('2d'); q.clearRect(0, 0, 14, 17); q.drawImage(peca(b._k * eu), 0, 0); }); cv.style.cursor = minhaVez() ? 'pointer' : 'default'; pintaTempo(); desenhar();
    }
    // no celular, encher a tela vale mais que pontos de tamanho exato
    function medir() {
      if (!cx) return; const w = innerWidth, largo = w >= 640, baixo = largo && innerHeight < 520 && !lados.hidden, h = innerHeight - (baixo ? 8 : margem), d = devicePixelRatio || 1, sobra = baixo ? h - 118 : largo ? Math.min(h - 176, w - 330) : Math.min(w - 44, h - 330);
      P.classList.toggle('d-lado', largo); P.classList.toggle('d-baixo', baixo); const s = (!largo || baixo) && d >= 2 ? Math.max(sobra, 150) : Math.max(1, Math.floor(Math.max(sobra, 150) * d / LADO)) * LADO / d; cv.style.width = cv.style.height = s + 'px'; mesa.style.width = s + 'px'; if (!largo) mesa.style.margin = '0 auto'; else mesa.style.margin = '';
      P.style.transform = 'none'; P.style.maxHeight = h - 8 + 'px'; P.style.overflowY = 'auto'; P.style.top = Math.max(8, Math.min((h - P.offsetHeight) / 2, 90)) + 'px'; P.style.left = Math.max(8, (w - P.offsetWidth) / 2) + 'px';
    }
    addEventListener('resize', medir);

    /* ---------- entrada ---------- */
    cv.addEventListener('click', e => { comTeclado = false; const q = cv.getBoundingClientRect(), c = Math.floor(((e.clientX - q.left) / q.width * LADO - BORDA) / N), l = Math.floor(((e.clientY - q.top) / q.height * LADO - BORDA) / N); if (c < 0 || l < 0 || c > 7 || l > 7) return; const k = l * 8 + c; aviso = ''; tocar(virado() ? 63 - k : k); });
    P.addEventListener('keydown', e => {
      e.stopPropagation(); if (e.key === 'Escape') { if (promo || escolhida >= 0) { promo = null; escolhida = -1; mostrar(); } else api.fechar(true); return; }
      if (e.target !== cv && e.target !== P || !E || menu) return; const s = virado() ? -1 : 1, D = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (D) { const n = cursor + D * s, ok = Math.abs(D) === 8 ? n >= 0 && n < 64 : n >= 0 && (n >> 3) === (cursor >> 3); if (ok) cursor = n; comTeclado = true; } else if (e.key === 'Enter' || e.key === ' ') { comTeclado = true; aviso = ''; tocar(cursor); } else return;
      if (promo) pDiv.querySelector('button').focus(); else if (e.target === P) cv.focus({ preventScroll: true }); e.preventDefault(); const v = J.p.t[cursor]; cv.setAttribute('aria-label', `Tabuleiro, casa ${R.nome(cursor)}, ${v ? ['', 'peão', 'cavalo', 'bispo', 'torre', 'dama', 'rei'][Math.abs(v)] + (v > 0 ? ' das brancas' : ' das pretas') : 'vazia'}`); desenhar();
    });
    P.addEventListener('keyup', e => e.stopPropagation()); cv.addEventListener('blur', () => { if (cx) desenhar(); }); fecha.onclick = () => api.fechar(true);

    const api = {
      get aberto() { return !!cx; },
      abrir({ mesa, lado, nome, adversario }) {
        cx = { mesa: String(mesa), lado: lado ? 1 : 0, nome: cortar(nome, 24) || 'Você' }; const v = guardada; guardada = null; E = J = null; deles = null; conv = null; recebi = ''; oferta = -1; menu = true; aviso = ''; ganho = ''; anim = null; escolhida = -1; promo = null; pensando++; fala.hidden = true; saiu = null;
        adv = adversario ? { id: adversario.id, nome: cortar(adversario.nome, 24) || 'Visitante' } : null; P.hidden = false; pedeMeus();
        if (v && v.e.r === '' && adv && xara(v.e.a[1 - cx.lado], adv.nome) && xara(v.e.a[cx.lado], cx.nome)) por(v.e, false, v.t); else if (!adv) retomaPc(); sair(); mostrar(); medir(); P.focus({ preventScroll: true });
      },
      adversario(a) {
        if (!cx) return; if ((a?.id || null) === (adv?.id || null)) { if (a) adv.nome = cortar(a.nome, 24) || 'Visitante'; return mostrar(); }
        const antes = adv; adv = a ? { id: a.id, nome: cortar(a.nome, 24) || 'Visitante' } : null; deles = null; recebi = ''; conv = null; if (antes && !adv) { saiu = { t: Date.now() }; fala.hidden = true; }
        if (adv) { saiu = null; if (E?.t === 'p' && E.r === '' && !xara(E.a[1 - cx.lado], adv.nome)) { E = J = null; arb = null; menu = true; } else if (emJogo() && juiz && !arb?.vale) chamaJuiz(); }
        sair(); mostrar(); medir();
      },
      receber(id, j) { if (!cx || !adv || id !== adv.id) return; const k = JSON.stringify(j ?? null); if (k === recebi) return; recebi = k; const m = menu; chegou(j); if (m !== menu || !convite.hidden || !mConv.hidden) medir(); },
      fala(texto) { if (!cx || !adv) return; fala.textContent = adv.nome + ': ' + cortar(texto, 160); fala.hidden = false; clearTimeout(falaT); falaT = setTimeout(() => { fala.hidden = true; }, 9000); medir(); },
      // levantou: true quando a pessoa saiu do banquinho; só fechar o painel deixa a partida esperando
      fechar(pessoa, levantou) { if (levantou && juiz && (arb?.g || guardada?.e.g)) juiz.pede('levantei', { g: arb?.g || guardada.e.g }); if (!cx) return; lembra(); if (E?.t === 'p' && E.r === '') guardada = { e: E, t: ancora }; cx = null; E = J = null; adv = null; deles = null; conv = null; anim = null; pensando++; P.hidden = true; sair(); if (pessoa === true) aoFechar(); }
    };
    if (typeof process !== 'undefined' || globalThis.__xadrezTeste) api.teste = { get E() { return E; }, get J() { return J; }, get arb() { return arb; }, tocar, get ganho() { return ganho; }, medeAncora: v => { ancora -= v; } };
    return api;
  }
  return { criar, peca, MODOS };
})();
