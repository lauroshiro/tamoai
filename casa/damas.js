/* Jogo de damas do kentAI: regras brasileiras, contra o computador ou entre duas pessoas. Sem dependências.

   const damas = Damas.criar({
     divulgar: j => {},       // chamada quando o que os outros precisam saber muda: ponha j em room.presence
                              // (objeto de até 300 bytes, ou null com o painel fechado). Sempre estado absoluto
     aoFechar: () => {},      // a pessoa fechou o painel
     margem: 76               // opcional: altura livre embaixo, em px, para a barra do chat
   });
   damas.abrir({ mesa: 'pracinha', lado: 0, nome: 'Ana', adversario: { id: peer, nome: 'Beto' } })
                              // lado: 0 ou 1, qual dos dois assentos. adversario: null se o outro está vazio
   damas.adversario({id, nome}) ou damas.adversario(null)   quando alguém senta ou levanta do outro lado
   damas.receber(peer, presence.j)   a cada presença; mensagens de outras pessoas ou mesas são ignoradas
   damas.fala(texto)                 opcional: mostra no painel o que o adversário disse no chat
   damas.fechar()   damas.aberto

   Partida entre pessoas: cada página divulga a partida inteira, e vale a mais adiantada. O lance recebido só
   entra se for permitido pelas regras. Quem recarrega a página retoma pela cópia do adversário. Se alguém sai,
   quem ficou espera, continua contra o computador ou encerra; se a mesma pessoa volta, a partida segue.
   Contra o computador, a partida fica guardada neste navegador por um dia.

   Regras: 8x8, casa escura à esquerda, brancas começam, captura obrigatória também para trás, lei da maioria,
   dama voadora, coroação só se o lance termina na última fileira. Empate: mesma posição pela terceira vez,
   20 lances de cada lado só com damas e sem captura, ou 5 de cada lado nos finais de 2 damas ou menos. */
const Damas = (() => {
  /* ---------- Regras e computador. Esta função também roda sozinha dentro de um Worker ----------
     Tabuleiro: 64 casas, linha 0 em cima. 1 pedra branca, 2 dama branca, -1 e -2 pretas. Brancas sobem.
     Lance: {de, passos: [casas], come: [casas]} */
  function regras() {
    const DIR = [[-1, -1], [-1, 1], [1, -1], [1, 1]], dentro = (l, c) => l >= 0 && l < 8 && c >= 0 && c < 8;
    const inicio = () => Array.from({ length: 64 }, (_, i) => { const l = i >> 3, c = i & 7; return (l + c) % 2 ? l < 3 ? -1 : l > 4 ? 1 : 0 : 0; });

    function capturas(t, i, cor, fora) {
      const peca = t[i], come = [], passos = []; t[i] = 0;
      (function busca(p) {
        let seguiu = false; const l = p >> 3, c = p & 7;
        for (const [dl, dc] of DIR) {
          let a = l + dl, b = c + dc; if (peca % 2 === 0) while (dentro(a, b) && !t[a * 8 + b]) { a += dl; b += dc; }
          if (!dentro(a, b)) continue; const alvo = a * 8 + b, v = t[alvo]; if (v === 9 || v * cor >= 0) continue; // 9: já capturada neste lance
          a += dl; b += dc;
          while (dentro(a, b) && !t[a * 8 + b]) {
            seguiu = true; t[alvo] = 9; come.push(alvo); passos.push(a * 8 + b); busca(a * 8 + b); passos.pop(); come.pop(); t[alvo] = v;
            if (peca % 2) break; a += dl; b += dc;
          }
        }
        if (!seguiu && come.length) fora.push({ de: i, passos: passos.slice(), come: come.slice() });
      })(i); t[i] = peca;
    }
    // todas as capturas, também as que a lei da maioria não deixa jogar
    function todas(t, cor) { const cap = []; for (let i = 0; i < 64; i++) if (t[i] * cor > 0) capturas(t, i, cor, cap); return cap; }
    function lances(t, cor) {
      const cap = todas(t, cor);
      if (cap.length) { const m = Math.max(...cap.map(x => x.come.length)); return cap.filter(x => x.come.length === m); }
      const r = [];
      for (let i = 0; i < 64; i++) {
        const v = t[i]; if (v * cor <= 0) continue; const l = i >> 3, c = i & 7;
        for (const [dl, dc] of DIR) {
          if (v % 2 && dl !== -cor) continue; let a = l + dl, b = c + dc;
          while (dentro(a, b) && !t[a * 8 + b]) { r.push({ de: i, passos: [a * 8 + b], come: [] }); if (v % 2) break; a += dl; b += dc; }
        }
      }
      return r;
    }
    function aplicar(t, m) {
      const n = t.slice(), v = n[m.de], fim = m.passos[m.passos.length - 1]; n[m.de] = 0; for (const i of m.come) n[i] = 0;
      n[fim] = v === 1 && fim < 8 ? 2 : v === -1 && fim > 55 ? -2 : v; return n;
    }

    function valor(t, cor) {
      let s = 0;
      for (let i = 0; i < 64; i++) {
        const v = t[i]; if (!v) continue; const l = i >> 3, c = i & 7, meio = c > 1 && c < 6 ? 3 : 0;
        if (v === 1) s += 100 + (7 - l) * 3 + meio + (l === 7 ? 8 : 0); else if (v === -1) s -= 100 + l * 3 + meio + (l === 0 ? 8 : 0);
        else if (v === 2) s += 320 + meio + (l > 0 && l < 7 ? 4 : 0); else s -= 320 + meio + (l > 0 && l < 7 ? 4 : 0);
      }
      return s * cor;
    }
    // nivel: 0 fácil, 1 médio, 2 difícil. evitar: posições já repetidas, em texto
    function pensar(t, cor, nivel, evitar = [], ms = 700) {
      const limite = Date.now() + ms; let nos = 0;
      const buscar = (t, cor, fundo, a, b, prof) => {
        if ((++nos & 1023) === 0 && Date.now() > limite) throw 0;
        const L = lances(t, cor); if (!L.length) return -10000 + prof; if ((fundo <= 0 && !L[0].come.length) || prof > 40) return valor(t, cor);
        for (const m of L) { const v = -buscar(aplicar(t, m), -cor, fundo - 1, -b, -a, prof + 1); if (v > a) a = v; if (a >= b) break; }
        return a;
      };
      const L = lances(t, cor); if (L.length < 2) return L[0] || null;
      // fácil: quase sempre entrega peças de propósito, e às vezes joga qualquer coisa
      if (nivel === 0) {
        if (Math.random() < .2) return L[Math.random() * L.length | 0];
        return L.map(m => ({ m, v: -buscar(aplicar(t, m), -cor, 2, -1e6, 1e6, 1) + Math.random() * 14 })).sort((a, b) => a.v - b.v)[0].m;
      }
      let notas = L.map(m => ({ m, v: 0, s: Math.random() * (nivel === 2 ? 2 : 14) })); const max = nivel === 1 ? 4 : 30;
      try {
        for (let f = 1; f <= max; f++) {
          const novas = notas.map(o => { const d = aplicar(t, o.m); return { ...o, v: -buscar(d, -cor, f - 1, -1e6, 1e6, 1) + o.s - (evitar.includes(d.join()) ? 60 : 0) }; }).sort((a, b) => b.v - a.v);
          notas = novas; if (Math.abs(notas[0].v) > 9000) break;
        }
      } catch (e) { if (e !== 0) throw e; } // acabou o tempo: vale a última profundidade completa
      return notas[0].m;
    }
    return { inicio, todas, lances, aplicar, pensar, valor };
  }
  const R = regras();

  /* ---------- Estado divulgado ----------
     m mesa, g número da partida, n lances já feitos, t 'p' pessoas ou 'c' computador, c lado das brancas, v vez (1 ou -1),
     b tabuleiro nas 32 casas escuras, d e f contadores de empate, u último lance, r resultado (1, -1, 0 empate, '' em jogo), q motivo, a nomes */
  const ESCURAS = Array.from({ length: 64 }, (_, i) => i).filter(i => ((i >> 3) + (i & 7)) % 2), LETRA = { 0: '.', 1: 'b', 2: 'B', '-1': 'p', '-2': 'P' }, NUM = { '.': 0, b: 1, B: 2, p: -1, P: -2 };
  const escrever = t => ESCURAS.map(i => LETRA[t[i]]).join(''), ler = s => { const t = Array(64).fill(0); ESCURAS.forEach((i, k) => { t[i] = NUM[s[k]]; }); return t; };
  const MOTIVO = ['', 'sem lances', 'desistência', 'posição repetida', 'muitos lances sem captura'];
  const casa = i => 'abcdefgh'[i & 7] + (8 - (i >> 3)), cortar = (v, n) => Array.from(typeof v === 'string' ? v : '').slice(0, n).join('');
  const inteiro = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  function validar(j) {
    if (!j || typeof j !== 'object' || typeof j.m !== 'string') return null; if (j.g === 0) return { m: j.m, g: 0 };
    if (!inteiro(j.g, 1, Date.now() + 6e5) || !inteiro(j.n, 0, 2000) || (j.t !== 'p' && j.t !== 'c') || !inteiro(j.c, 0, 1) || (j.v !== 1 && j.v !== -1) || !/^[.bBpP]{32}$/.test(j.b)) return null;
    if (!inteiro(j.d, 0, 99) || !inteiro(j.f, 0, 99) || !['', 1, -1, 0].includes(j.r) || !inteiro(j.q, 0, 4) || !Array.isArray(j.u) || j.u.length > 14 || !j.u.every(i => inteiro(i, 0, 63)) || !Array.isArray(j.a)) return null;
    return { m: j.m, g: j.g, n: j.n, t: j.t, c: j.c, v: j.v, b: j.b, d: j.d, f: j.f, u: j.u.slice(), r: j.r, q: j.q, a: [cortar(j.a[0], 24), cortar(j.a[1], 24)] };
  }
  const chave = e => e.b + e.v, conta = (b, l) => b.split(l).length - 1;
  // finais curtos: até 2 damas de cada lado, ou uma dama contra dama e pedra
  const finalCurto = b => { const B = conta(b, 'B'), P = conta(b, 'P'), x = conta(b, 'b'), y = conta(b, 'p'); if (!B || !P) return false; return x + y === 0 ? B < 3 && P < 3 : x + y === 1 && B === 1 && P === 1; };
  function jogar(e, m, vistas) {
    const t = ler(e.b), nt = R.aplicar(t, m), b = escrever(nt), quieto = !m.come.length && Math.abs(t[m.de]) === 2;
    const s = { ...e, n: e.n + 1, v: -e.v, b, u: [m.de, ...m.passos].slice(0, 14), d: quieto ? e.d + 1 : 0, f: finalCurto(b) ? (finalCurto(e.b) ? e.f + 1 : 0) : 0 };
    if (!R.lances(nt, s.v).length) { s.r = e.v; s.q = 1; }
    else if ((vistas.get(chave(s)) || 0) >= 2) { s.r = 0; s.q = 3; }
    else if (s.d >= 40 || s.f >= 10) { s.r = 0; s.q = 4; }
    return s;
  }

  /* ---------- Computador, fora da linha principal para não travar a página ---------- */
  let operario, pedido = 0; const espera = new Map();
  function pensar(t, cor, nivel, evitar) {
    if (operario === undefined) {
      try {
        const u = URL.createObjectURL(new Blob([`const R=(${regras})();onmessage=e=>{const [k,t,c,n,v]=e.data;postMessage([k,R.pensar(t,c,n,v)])}`], { type: 'text/javascript' }));
        operario = new Worker(u); operario.onmessage = e => { espera.get(e.data[0])?.ok(e.data[1]); espera.delete(e.data[0]); };
        operario.onerror = e => { e.preventDefault?.(); operario = null; for (const p of espera.values()) p.ok(R.pensar(...p.args, 120)); espera.clear(); };
      } catch { operario = null; }
    }
    const args = [t, cor, nivel, evitar]; if (!operario) return Promise.resolve(R.pensar(...args, 120));
    return new Promise(ok => { const k = ++pedido; espera.set(k, { ok, args }); operario.postMessage([k, ...args]); });
  }

  /* ---------- Aparência ---------- */
  const CSS = `.damas{position:fixed;left:50%;top:50%;z-index:20;margin:0;padding:12px;border:2px solid #1d2130;background:#f3ece0;color:#1d2130;box-shadow:0 5px 0 #1d213066;font:16px/1.35 "Atkinson Hyperlegible",Verdana,sans-serif;max-width:calc(100vw - 16px)}
.damas[hidden],.damas [hidden]{display:none!important}.damas *{box-sizing:border-box;min-width:0}.damas .d-lados{display:grid;gap:8px}.damas.d-lado .d-lados{grid-template-columns:auto 230px;gap:14px;align-items:start}
.damas h2{font:600 26px/1.05 "Pixelify Sans","Courier New",monospace;margin:0}.damas .d-topo{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px}
.damas button,.damas select{font:inherit;color:#1d2130;background:#fff8ea;border:2px solid #1d2130;border-radius:0;min-height:44px;padding:0 12px;cursor:pointer}.damas button:hover{background:#fff}.damas button.d-vai{background:#b0472a;color:#fff;font-weight:700}.damas button.d-vai:hover{background:#8f3820}
.damas :focus-visible{outline:3px solid #f2b13c;outline-offset:2px}.damas canvas{display:block;image-rendering:pixelated;touch-action:manipulation;margin:auto}.damas .d-info{display:grid;gap:8px;width:0;min-width:100%}
.damas p{margin:0;overflow-wrap:anywhere}.damas .d-vez{font-weight:700}.damas .d-fala{background:#fff;border:2px solid #1d2130;padding:4px 9px;font-size:15px}.damas .d-botoes{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.damas label{display:flex;align-items:center;gap:8px;font-size:15px}
.damas .d-placar{display:flex;justify-content:space-between;gap:10px;font-size:15px}.damas.d-lado .d-placar{display:grid;gap:2px}.damas:focus{outline:0}.damas .d-placar span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`;
  const TINTA = '#1d2130', N = 18, BORDA = 8, LADO = N * 8 + BORDA * 2;
  const oval = (g, x, y, w, h, cor) => { g.fillStyle = cor; for (let i = 0; i < h; i++) { const k = (i + .5 - h / 2) / (h / 2), m = Math.round(w / 2 * Math.sqrt(1 - k * k)); g.fillRect(x - m, y + i, m * 2, 1); } };
  // x, y: centro da casa. As brancas são creme e as pretas, azul-escuras
  function desenharPeca(g, v, x, y, alto = 0) {
    const [topo, luz, lado, anel] = v > 0 ? ['#fff4dc', '#ffffff', '#c7ab7c', '#dcc59b'] : ['#39425c', '#66728f', '#1f2435', '#28304a']; x = Math.round(x); y = Math.round(y) - alto;
    if (alto) oval(g, x, y - 3 + alto, 14, 10, 'rgba(29,33,48,.35)');
    const disco = q => { oval(g, x, q - 6, 16, 12, TINTA); oval(g, x, q - 4, 16, 12, TINTA); oval(g, x, q - 3, 14, 10, lado); oval(g, x, q - 5, 14, 10, topo); oval(g, x, q - 3, 8, 6, anel); oval(g, x, q - 2, 6, 4, topo); g.fillStyle = luz; g.fillRect(x - 4, q - 5, 5, 1); };
    disco(y); if (v % 2) return; disco(y - 4); // dama: duas pedras empilhadas e uma coroa
    g.fillStyle = '#f2b13c'; g.fillRect(x - 3, y - 6, 7, 2); g.fillRect(x - 3, y - 8, 1, 2); g.fillRect(x, y - 9, 1, 3); g.fillRect(x + 3, y - 8, 1, 2);
  }

  function criar({ divulgar = () => {}, aoFechar = () => {}, aoFim = () => {}, margem = 76 } = {}) {
    const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
    let cx = null, E = null, adv = null, deles = null, saiu = '', so = false, vistas = new Map(), escolhida = -1, feito = 0, cursor = 44, comTeclado = false, anim = null, pensando = 0, aviso = '', rota = false, ultimo = 'nada', confirma = 0, falaT = 0;
    let nivel = 0; try { nivel = inteiro(+localStorage.getItem('damas.nivel'), 0, 2) ? +localStorage.getItem('damas.nivel') : 0; } catch { /* sem armazenamento */ }

    if (!document.getElementById('damas-css')) { const s = document.createElement('style'); s.id = 'damas-css'; s.textContent = CSS; document.head.append(s); }
    const el = (t, c, txt) => { const e = document.createElement(t); if (c) e.className = c; if (txt) e.textContent = txt; if (t === 'button') e.type = 'button'; return e; };
    const P = el('section', 'damas'); P.hidden = true; P.tabIndex = -1; P.setAttribute('role', 'dialog'); P.setAttribute('aria-label', 'Jogo de damas');
    const topo = el('div', 'd-topo'), fecha = el('button', '', 'Fechar'), lados = el('div', 'd-lados'), cv = el('canvas'), info = el('div', 'd-info'), vez = el('p', 'd-vez'), nota = el('p', 'd-nota'), fala = el('p', 'd-fala'), placar = el('div', 'd-placar'), dele = el('span'), meu = el('span'), botoes = el('div', 'd-botoes');
    topo.append(el('h2', '', 'Damas'), fecha); placar.append(meu, dele); vez.setAttribute('role', 'status'); cv.width = cv.height = LADO; cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', 'Tabuleiro. Setas escolhem a casa e Espaço seleciona ou move.');
    const bPessoa = el('button', 'd-vai'), bNova = el('button', 'd-vai', 'Jogar de novo'), bPc = el('button', '', 'Jogar contra o computador'), bSai = el('button', '', 'Desistir'), rot = el('label', '', 'Nível'), sel = el('select'); sel.id = 'damas-nivel';
    ['Fácil', 'Médio', 'Difícil'].forEach((t, i) => { const o = el('option', '', t); o.value = i; sel.append(o); }); sel.value = nivel; rot.append(sel);
    botoes.append(bPessoa, bNova, bPc, bSai, rot); info.append(vez, placar, fala, nota, botoes); lados.append(cv, info); P.append(topo, lados); document.body.append(P); const g = cv.getContext('2d');

    /* ---------- partida ---------- */
    const minhaCor = () => E.c === cx.lado ? 1 : -1, minhaVez = () => !!E && E.r === '' && !anim && E.v === minhaCor();
    const nomes = () => cx.lado ? [adv?.nome || '', cx.nome] : [cx.nome, adv?.nome || ''];
    const nova = (t, c) => ({ m: cx.mesa, g: Math.max(Date.now(), (E?.g || 0) + 1), n: 0, t, c, v: 1, b: escrever(R.inicio()), d: 0, f: 0, u: [], r: '', q: 0, a: nomes() });
    function anotar(e, zera) { if (zera) vistas = new Map(); vistas.set(chave(e), (vistas.get(chave(e)) || 0) + 1); }
    function por(e, animado) {
      const antes = E, segue = antes && antes.g === e.g && e.n === antes.n + 1; E = e; rota = false; escolhida = -1; feito = 0; feitos = []; anotar(e, !segue); confirma = 0;
      if (antes && antes.g === e.g && antes.r === '' && e.r !== '' && e.n > 1) aoFim({ gente: e.t === 'p', venceu: e.r === minhaCor(), empate: e.r === 0 });
      if (segue && animado && !calmo && e.u.length > 1 && e.b !== antes.b) { const t = ler(antes.b); anim = { t, v: t[e.u[0]], u: e.u, t0: performance.now(), dur: Math.min(170 * (e.u.length - 1), 900) }; requestAnimationFrame(quadro); }
      else anim = null;
      guardar(); sair(); mostrar(); if (!anim) computador();
    }
    const guardar = () => { if (E?.t !== 'c') return; try { localStorage.setItem('damas.partida', JSON.stringify({ q: Date.now(), l: cx.lado, e: E })); } catch { /* sem armazenamento */ } };
    function guardada() { try { const o = JSON.parse(localStorage.getItem('damas.partida')), e = validar(o?.e); if (e && e.t === 'c' && e.r === '' && e.n && Date.now() - o.q < 864e5 && inteiro(o.l, 0, 1)) return { ...e, m: cx.mesa, c: o.l === cx.lado ? e.c : 1 - e.c }; } catch { /* nada guardado */ } return null; }
    function sair() { const j = cx ? E || { m: cx.mesa, g: 0 } : null, k = JSON.stringify(j); if (k !== ultimo) { ultimo = k; divulgar(j && JSON.parse(k)); } }
    function contraPc() { so = true; saiu = ''; por(guardada() || nova('c', cx.lado)); }

    // decide o que fazer quando muda quem está na mesa ou o que a outra pessoa divulgou
    function decidir() {
      if (!cx) return;
      if (!adv) { if (!E) { if (!saiu) contraPc(); } }
      else {
        if (E?.t === 'c' && !so && (E.n === 0 || E.r !== '')) E = null;
        if (!E && deles) {
          if (deles.g && deles.t === 'p' && deles.a[cx.lado] === cx.nome) return por(deles);
          if (cx.lado === 0 && !(deles.g && deles.t === 'c' && deles.r === '')) return por(nova('p', 0));
        }
      }
      sair(); mostrar();
    }
    function chegou(j) {
      deles = validar(j); if (deles && deles.m !== cx.mesa) deles = null;
      if (!deles?.g || deles.t !== 'p' || E?.t !== 'p') return decidir();
      if (deles.g > E.g) return por(deles); if (deles.g < E.g) return mostrar();
      if (deles.n === E.n + 1) {
        const desistiu = deles.b === E.b && deles.q === 2 && deles.r === minhaCor(); if (desistiu) return por(deles);
        const m = E.r === '' && E.v !== minhaCor() && R.lances(ler(E.b), E.v).find(x => [x.de, ...x.passos].slice(0, 14).join() === deles.u.join() && escrever(R.aplicar(ler(E.b), x)) === deles.b);
        if (!m) { aviso = 'O lance recebido não vale. Comecem outra partida.'; return mostrar(); }
        const certo = jogar(E, m, vistas); aviso = ''; return por(certo.r === '' && deles.r === 0 ? { ...certo, r: 0, q: deles.q } : certo, true);
      }
      if (deles.n > E.n || (deles.n === E.n && JSON.stringify(deles) > JSON.stringify(E))) return por(deles);
      mostrar();
    }
    function mover(m) { aviso = ''; por(jogar(E, m, vistas), true); }
    async function computador() {
      if (!cx || !E || E.t !== 'c' || E.r !== '' || E.v === minhaCor() || anim) return;
      const k = ++pensando, e = E, t0 = performance.now(), m = await pensar(ler(E.b), E.v, nivel, [...vistas].filter(o => o[1] > 1).map(o => ler(o[0].slice(0, 32)).join()));
      setTimeout(() => { if (k === pensando && E === e && cx && m) mover(m); }, Math.max(0, 550 - (performance.now() - t0)));
    }

    /* ---------- escolher e mover ---------- */
    const opcoes = () => minhaVez() ? R.lances(ler(E.b), E.v) : [];
    const doPrefixo = L => L.filter(m => m.de === escolhida && feitos.every((p, i) => m.passos[i] === p)); let feitos = [];
    // capturas possíveis que perdem para outra maior, pela lei da maioria
    const menores = L => { const m = L[0]?.come.length || 0; return m > 1 ? R.todas(ler(E.b), E.v).filter(x => x.come.length < m) : []; };
    const pecas = n => n === 1 ? '1 peça' : n + ' peças';
    function tocar(i) {
      const L = opcoes(); if (!L.length) return; rota = false;
      if (feito === 0 && L.some(m => m.de === i)) { escolhida = escolhida === i ? -1 : i; feitos = []; return mostrar(); }
      if (escolhida < 0) { if (ler(E.b)[i] * E.v > 0) { const meu = Math.max(0, ...menores(L).filter(m => m.de === i).map(m => m.come.length)), n = L[0].come.length; rota = n > 0;
        aviso = meu ? `Regra da maioria: essa peça comeria só ${meu}, e a marcada come ${n}. Vale a captura maior; siga a linha.` : n ? 'A captura é obrigatória: use a peça marcada; siga a linha.' : 'Essa peça não tem para onde ir.'; mostrar(); } return; }
      const C = doPrefixo(L), passo = C.filter(m => m.passos[feito] === i);
      if (passo.length) { feitos = [...feitos, i]; feito++; const pronto = passo.find(m => m.passos.length === feito); if (pronto) { feitos = []; return mover(pronto); } return mostrar(); }
      const direto = C.filter(m => m.passos.at(-1) === i); if (direto.length && new Set(direto.map(m => m.come.slice().sort().join())).size === 1) { feitos = []; return mover(direto[0]); }
      escolhida = -1; feito = 0; feitos = []; mostrar();
    }

    /* ---------- desenho ---------- */
    const virado = () => !!cx && (E ? minhaCor() < 0 : cx.lado === 1), tela = i => { const k = virado() ? 63 - i : i; return [BORDA + (k & 7) * N + N / 2, BORDA + (k >> 3) * N + N / 2]; };
    function desenhar() {
      const r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
      r(0, 0, LADO, LADO, TINTA); r(1, 1, LADO - 2, LADO - 2, '#7a4a2a'); r(1, 1, LADO - 2, 2, '#a56b40'); r(1, LADO - 3, LADO - 2, 2, '#5c3520'); r(BORDA - 2, BORDA - 2, N * 8 + 4, N * 8 + 4, TINTA); r(BORDA - 1, BORDA - 1, N * 8 + 2, N * 8 + 2, '#d9a832');
      const usados = E ? (anim ? [] : E.u) : [];
      for (let i = 0; i < 64; i++) { const [x, y] = tela(i), esc = ((i >> 3) + (i & 7)) % 2, X = x - N / 2, Y = y - N / 2; r(X, Y, N, N, esc ? (usados.includes(i) ? '#a9793c' : '#8a5a36') : '#ecd9b0'); if (esc) r(X, Y + (i * 5) % N, N, 1, usados.includes(i) ? '#b98849' : '#946240'); else r(X, Y + (i * 7) % N, N, 1, '#e4cd9d'); }
      const L = opcoes(), t = anim ? anim.t : E ? ler(E.b) : R.inicio(), moldura = (i, c) => { const [x, y] = tela(i), X = x - N / 2, Y = y - N / 2; r(X, Y, N, 2, c); r(X, Y + N - 2, N, 2, c); r(X, Y, 2, N, c); r(X + N - 2, Y, 2, N, c); };
      if (escolhida < 0) new Set(L.map(m => m.de)).forEach(i => moldura(i, '#e0b04a')); else {
        moldura(escolhida, '#f7c948'); const C = doPrefixo(L);
        new Set(C.map(m => m.passos[feito])).forEach(i => { const [x, y] = tela(i); oval(g, x, y - 4, 10, 8, TINTA); oval(g, x, y - 3, 8, 6, '#f7c948'); });
      }
      const onde = escolhida >= 0 && feitos.length ? feitos.at(-1) : -1, mortas = onde >= 0 ? doPrefixo(L)[0]?.come.slice(0, feito) || [] : [];
      const ordem = Array.from({ length: 64 }, (_, k) => virado() ? 63 - k : k);
      ordem.forEach(i => { if (!t[i] || (anim && i === anim.u[0]) || (onde >= 0 && i === escolhida)) return; const [x, y] = tela(i); g.globalAlpha = mortas.includes(i) ? .4 : 1; desenharPeca(g, t[i], x, y + 1, i === escolhida ? 2 : 0); g.globalAlpha = 1; });
      if (rota) [...new Map(L.map(m => [m.de, m])).values()].forEach(m => { // mostra o caminho das capturas que valem
        const c = [m.de, ...m.passos].map(tela); for (const [cor, e] of [[TINTA, 4], ['#f7c948', 2]]) for (let k = 0; k + 1 < c.length; k++) { const [a, b] = c[k], [x, y] = c[k + 1], n = Math.abs(x - a); for (let q = k ? 0 : 7; q <= n; q++) r(Math.round(a + (x - a) * q / n - e / 2), Math.round(b + (y - b) * q / n - e / 2), e, e, cor); }
        m.come.forEach(i => { const [x, y] = tela(i); for (let k = -3; k <= 3; k++) { r(x + k - 1, y + k - 1, 3, 3, TINTA); r(x - k - 1, y + k - 1, 3, 3, TINTA); } for (let k = -3; k <= 3; k++) { r(x + k, y + k, 1, 1, '#ff8a6b'); r(x - k, y + k, 1, 1, '#ff8a6b'); } });
        const [x, y] = c.at(-1); oval(g, x, y - 4, 10, 8, TINTA); oval(g, x, y - 3, 8, 6, '#f7c948');
      });
      if (onde >= 0) { const [x, y] = tela(onde); desenharPeca(g, t[escolhida], x, y + 1, 2); }
      if (anim) { const k = Math.min(.9999, (performance.now() - anim.t0) / anim.dur) * (anim.u.length - 1), a = Math.floor(k), [x0, y0] = tela(anim.u[a]), [x1, y1] = tela(anim.u[a + 1]), f = k - a; desenharPeca(g, anim.v, x0 + (x1 - x0) * f, y0 + (y1 - y0) * f + 1, 3); }
      if (comTeclado && document.activeElement === cv) moldura(cursor, '#ffffff');
    }
    function quadro() { if (!anim) return; if (performance.now() - anim.t0 >= anim.dur) { anim = null; mostrar(); computador(); return; } desenhar(); requestAnimationFrame(quadro); }

    function mostrar() {
      if (!cx) return; const outro = adv?.nome || saiu || 'Computador', emJogo = E && E.r === '', gente = E?.t === 'p', L = opcoes();
      const faltaAbrir = adv && !deles, esperando = !E;
      vez.textContent = esperando ? (faltaAbrir ? `Esperando ${outro} abrir o tabuleiro.` : deles?.t === 'c' ? `${outro} está terminando uma partida contra o computador.` : saiu ? `${saiu} saiu da mesa.` : 'Preparando a partida…')
        : E.r !== '' ? (E.r === 0 ? 'Empate: ' + MOTIVO[E.q] + '.' : E.r === minhaCor() ? 'Você ganhou!' : `${gente ? outro : 'O computador'} ganhou.`) + (E.q === 2 ? ' Partida encerrada por desistência.' : '')
        : gente && !adv ? `${saiu || 'A outra pessoa'} saiu da mesa.`
        : E.v === minhaCor() ? (L[0]?.come.length > 1 ? `Sua vez: você precisa comer ${pecas(L[0].come.length)}.` : L[0]?.come.length ? 'Sua vez: você precisa capturar.' : 'Sua vez.') : gente ? `Vez de ${outro}.` : 'O computador está pensando…';
      const u = E && !anim && E.n && E.v === minhaCor() ? `Último lance: ${casa(E.u[0])} para ${casa(E.u.at(-1))}.` : '';
      nota.textContent = aviso || (gente && emJogo && !adv ? 'Se a mesma pessoa voltar, a partida continua.' : gente && emJogo && faltaAbrir ? `${outro} fechou o tabuleiro.` : menores(L).length ? `Regra da maioria: entre as capturas, vale a que come mais (${L[0].come.length}). Jogue com a peça marcada.` : u); nota.hidden = !nota.textContent;
      const b = E ? E.b : escrever(R.inicio()), cor = E ? minhaCor() : cx.lado ? -1 : 1, tem = c => c > 0 ? conta(b, 'b') + conta(b, 'B') : conta(b, 'p') + conta(b, 'P');
      const n = c => c > 0 ? 'brancas' : 'pretas'; meu.textContent = `Você (${n(cor)}): ${tem(cor)}`; dele.textContent = `${E?.t === 'c' ? 'Computador' : outro}: ${tem(-cor)}`;
      bPessoa.hidden = !(adv && E?.t === 'c'); bPessoa.textContent = `Jogar com ${adv?.nome || ''}`;
      bNova.hidden = !(E && E.r !== '' && (E.t === 'c' || (adv && deles))) && !(aviso && gente); bPc.hidden = !(esperando || (gente && (!adv || faltaAbrir)));
      bPc.textContent = gente && emJogo ? 'Continuar contra o computador' : 'Jogar contra o computador'; bSai.hidden = !emJogo || E.n < 2 || (gente && !adv); bSai.textContent = confirma > Date.now() ? 'Desistir mesmo?' : 'Desistir'; rot.hidden = E?.t !== 'c';
      cv.style.cursor = L.length ? 'pointer' : 'default'; desenhar();
    }
    function medir() {
      if (!cx) return; const w = innerWidth, h = innerHeight - margem, largo = w >= 620, d = devicePixelRatio || 1, sobra = largo ? Math.min(h - 104, w - 310) : Math.min(w - 44, h - 290);
      const s = Math.max(1, Math.floor(Math.max(sobra, 150) * d / LADO)) * LADO / d; P.classList.toggle('d-lado', largo); cv.style.width = cv.style.height = s + 'px';
      P.style.transform = 'none'; P.style.top = Math.max(8, Math.min((h - P.offsetHeight) / 2, 90)) + 'px'; P.style.left = Math.max(8, (w - P.offsetWidth) / 2) + 'px'; P.style.maxHeight = h - 8 + 'px'; P.style.overflowY = 'auto';
    }
    addEventListener('resize', medir);

    /* ---------- entrada ---------- */
    cv.addEventListener('click', e => { comTeclado = false; const q = cv.getBoundingClientRect(), c = Math.floor(((e.clientX - q.left) / q.width * LADO - BORDA) / N), l = Math.floor(((e.clientY - q.top) / q.height * LADO - BORDA) / N); if (c < 0 || l < 0 || c > 7 || l > 7) return; const k = l * 8 + c; aviso = ''; tocar(virado() ? 63 - k : k); });
    P.addEventListener('keydown', e => {
      e.stopPropagation(); if (e.key === 'Escape') { if (escolhida >= 0) { escolhida = -1; feito = 0; feitos = []; mostrar(); } else api.fechar(true); return; }
      if (e.target !== cv && e.target !== P) return; const s = virado() ? -1 : 1, D = { ArrowUp: -8, ArrowDown: 8, ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (D) { const n = cursor + D * s, ok = Math.abs(D) === 8 ? n >= 0 && n < 64 : (n >> 3) === (cursor >> 3) && n >= 0; if (ok) cursor = n; comTeclado = true; } else if (e.key === 'Enter' || e.key === ' ') { comTeclado = true; aviso = ''; tocar(cursor); } else return;
      if (e.target === P) cv.focus({ preventScroll: true }); e.preventDefault(); const v = E ? ler(E.b)[cursor] : 0; cv.setAttribute('aria-label', `Tabuleiro, casa ${casa(cursor)}, ${v ? (Math.abs(v) === 2 ? 'dama ' : 'pedra ') + (v > 0 ? 'branca' : 'preta') : 'vazia'}`); desenhar();
    });
    P.addEventListener('keyup', e => e.stopPropagation()); cv.addEventListener('blur', () => desenhar());
    fecha.onclick = () => api.fechar(true);
    bPessoa.onclick = () => { so = false; E = null; aviso = ''; pensando++; anim = null; decidir(); };
    bNova.onclick = () => { aviso = ''; por(nova(E.t, 1 - E.c)); };
    bPc.onclick = () => { aviso = ''; if (E?.t === 'p' && E.r === '') { so = true; saiu = ''; por({ ...E, g: Math.max(Date.now(), E.g + 1), t: 'c' }); } else { E = null; contraPc(); } };
    bSai.onclick = () => { if (confirma < Date.now()) { confirma = Date.now() + 4000; setTimeout(mostrar, 4100); return mostrar(); } pensando++; por({ ...E, n: E.n + 1, r: -minhaCor(), q: 2 }); };
    sel.onchange = () => { nivel = +sel.value; try { localStorage.setItem('damas.nivel', nivel); } catch { /* sem armazenamento */ } };

    const api = {
      get aberto() { return !!cx; },
      abrir({ mesa, lado, nome, adversario }) {
        cx = { mesa: String(mesa), lado: lado ? 1 : 0, nome: cortar(nome, 24) || 'Você' }; E = null; deles = null; saiu = ''; so = false; aviso = ''; anim = null; escolhida = -1; feito = 0; feitos = []; pensando++; fala.hidden = true; cursor = cx.lado ? 19 : 44;
        adv = adversario ? { id: adversario.id, nome: cortar(adversario.nome, 24) || 'Visitante' } : null; P.hidden = false; decidir(); medir(); P.focus({ preventScroll: true });
      },
      adversario(a) {
        if (!cx) return; if ((a?.id || null) === (adv?.id || null)) { if (a) adv.nome = cortar(a.nome, 24) || 'Visitante'; return mostrar(); }
        const antes = adv; adv = a ? { id: a.id, nome: cortar(a.nome, 24) || 'Visitante' } : null; deles = null; so = so && !!a && E?.t === 'c' && E.n > 0;
        if (!adv && antes) { saiu = E?.t === 'c' ? '' : antes.nome; fala.hidden = true; }
        if (adv) { if (E?.t === 'p' && (E.r !== '' || E.a[1 - cx.lado] !== adv.nome)) { E = null; anim = null; } saiu = ''; }
        decidir(); medir();
      },
      receber(id, j) { if (!cx || !adv || id !== adv.id) return; const k = JSON.stringify(j ?? null); if (k === api._k && deles) return; api._k = k; chegou(j); medir(); },
      fala(texto) { if (!cx || !adv) return; fala.textContent = adv.nome + ': ' + cortar(texto, 160); fala.hidden = false; clearTimeout(falaT); falaT = setTimeout(() => { fala.hidden = true; }, 9000); medir(); },
      fechar(pessoa) { if (!cx) return; cx = null; E = null; adv = null; deles = null; anim = null; pensando++; P.hidden = true; sair(); if (pessoa === true) aoFechar(); }
    };
    return api;
  }
  return { criar, regras: R, desenharPeca };
})();
if (typeof module !== 'undefined') module.exports = Damas;
