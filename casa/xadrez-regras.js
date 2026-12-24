/* Regras do xadrez do tamoAI, sem tela e sem dependências. O mesmo arquivo roda na página, no Worker do computador e no servidor do site.
   Tabuleiro: 64 casas, linha 0 em cima (a8 = 0, h1 = 63). 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; positivas brancas, negativas pretas.
   Posição: { t: tabuleiro, v: vez (1 ou -1), r: roques que ainda valem (1 K, 2 Q, 4 k, 8 q), e: casa do en passant ou -1, m: meios-lances sem peão nem captura }
   Lance: { de, para, pro: peça da promoção ou 0 }

   R.inicio()  R.lances(p) só os permitidos  R.jogar(p, m)  R.xeque(p)  R.chave(p) para comparar posições repetidas
   R.escrever(m) e R.ler(texto)   a partida como texto: 2 letras por lance, mais uma marca na promoção
   R.partida(texto)               refaz a partida do começo: { p, lista, vezes, erro }
   R.fim(p, vezes)                { r: 1, -1 ou 0, q: motivo } se acabou sozinha, ou null
   R.podePedir(p, vezes)          motivo do empate que já pode ser pedido, ou 0
   R.podeMate(p, cor)             falso se essa cor não tem como dar mate: aí o tempo esgotado do outro é empate
   R.anotar(p, m)                 o lance em notação algébrica, em português (C, B, T, D, R)
   R.elo(a, b, pontos, jogos)     o rating novo de quem tinha a, contra b
   Motivos: 1 xeque-mate, 2 desistência, 3 tempo, 4 afogado, 5 posição repetida, 6 cinquenta lances, 7 material insuficiente, 8 acordo,
            9 quinta repetição, 10 setenta e cinco lances, 11 tempo sem material para o mate, 12 abandono, 13 anulada */
const XadrezRegras = (() => {
  function regras() {
    const SALTO = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]], RETO = [[-1, 0], [1, 0], [0, -1], [0, 1]], DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], TODAS = [...RETO, ...DIAG];
    // para cada casa, os destinos do cavalo e do rei e os raios, já dentro do tabuleiro
    const anda = (i, d) => { const l = (i >> 3) + d[0], c = (i & 7) + d[1]; return l >= 0 && l < 8 && c >= 0 && c < 8 ? l * 8 + c : -1; }, raio = (i, d) => { const r = []; for (let q = anda(i, d); q >= 0; q = anda(q, d)) r.push(q); return r; };
    const casas = Array.from({ length: 64 }, (_, i) => i), PULO = casas.map(i => SALTO.map(d => anda(i, d)).filter(q => q >= 0)), PASSO = casas.map(i => TODAS.map(d => anda(i, d)).filter(q => q >= 0)), RT = casas.map(i => RETO.map(d => raio(i, d))), RD = casas.map(i => DIAG.map(d => raio(i, d)));
    const FILA = [4, 2, 3, 5, 6, 3, 2, 4], CANTO = { 63: 1, 56: 2, 7: 4, 0: 8, 60: 3, 4: 12 };
    const inicio = () => ({ t: casas.map(i => i < 8 ? -FILA[i] : i < 16 ? -1 : i > 55 ? FILA[i - 56] : i > 47 ? 1 : 0), v: 1, r: 15, e: -1, m: 0 });

    // a casa i está atacada pela cor?
    function atacada(t, i, cor) {
      const c = i & 7, l = (i >> 3) + cor; if (l >= 0 && l < 8) { if (c > 0 && t[l * 8 + c - 1] === cor) return true; if (c < 7 && t[l * 8 + c + 1] === cor) return true; }
      for (const q of PULO[i]) if (t[q] === 2 * cor) return true; for (const q of PASSO[i]) if (t[q] === 6 * cor) return true;
      for (const r of RT[i]) for (const q of r) { const v = t[q]; if (v) { if (v === 4 * cor || v === 5 * cor) return true; break; } } for (const r of RD[i]) for (const q of r) { const v = t[q]; if (v) { if (v === 3 * cor || v === 5 * cor) return true; break; } }
      return false;
    }
    const xeque = (p, cor = p.v) => atacada(p.t, p.t.indexOf(6 * cor), -cor);

    function jogar(p, { de, para, pro }) {
      const t = p.t.slice(), v = t[de], a = Math.abs(v), come = t[para]; t[de] = 0; t[para] = pro ? pro * p.v : v; let e = -1;
      if (a === 1) { if (para === p.e) t[para + 8 * p.v] = 0; if (Math.abs(para - de) === 16) e = (de + para) / 2; }
      else if (a === 6 && Math.abs(para - de) === 2) { const curto = para > de; t[curto ? de + 3 : de - 4] = 0; t[curto ? de + 1 : de - 1] = 4 * p.v; }
      return { t, v: -p.v, r: p.r & ~(CANTO[de] || 0) & ~(CANTO[para] || 0), e, m: a === 1 || come ? 0 : p.m + 1 };
    }
    // todos os movimentos das peças, sem olhar se o próprio rei fica em xeque
    function soltos(p, capturas) {
      const { t, v: cor } = p, L = [], põe = (de, para, pro = 0) => L.push({ de, para, pro });
      for (let i = 0; i < 64; i++) {
        const a = t[i] * cor; if (a <= 0) continue;
        if (a === 1) {
          const f = i - 8 * cor, fim = f < 8 || f > 55, vai = q => { if (fim) for (const x of [5, 4, 3, 2]) põe(i, q, x); else põe(i, q); };
          if (!t[f] && (!capturas || fim)) { vai(f); if (!capturas && (cor > 0 ? i > 47 : i < 16) && !t[f - 8 * cor]) põe(i, f - 8 * cor); }
          if (i & 7 && (t[f - 1] * cor < 0 || f - 1 === p.e)) vai(f - 1); if ((i & 7) < 7 && (t[f + 1] * cor < 0 || f + 1 === p.e)) vai(f + 1);
        } else if (a === 2 || a === 6) for (const q of (a === 2 ? PULO : PASSO)[i]) { if (t[q] * cor < 0 || !t[q] && !capturas) põe(i, q); }
        else for (const R of a === 3 ? [RD[i]] : a === 4 ? [RT[i]] : [RT[i], RD[i]]) for (const r of R) for (const q of r) { if (t[q] * cor > 0) break; if (t[q]) { põe(i, q); break; } if (!capturas) põe(i, q); }
      }
      // roque: rei e torre nunca mexeram, caminho livre, rei fora de xeque e sem passar por casa atacada (a chegada é conferida em lances)
      if (!capturas) { const k = cor > 0 ? 60 : 4, d = cor > 0 ? p.r & 3 : p.r >> 2; if (d && t[k] === 6 * cor && !atacada(t, k, -cor)) { if (d & 1 && t[k + 3] === 4 * cor && !t[k + 1] && !t[k + 2] && !atacada(t, k + 1, -cor)) põe(k, k + 2); if (d & 2 && t[k - 4] === 4 * cor && !t[k - 1] && !t[k - 2] && !t[k - 3] && !atacada(t, k - 1, -cor)) põe(k, k - 2); } }
      return L;
    }
    const lances = p => soltos(p).filter(m => !xeque(jogar(p, m), p.v));
    // o en passant só diferencia a posição se a captura for mesmo permitida
    const chave = p => p.t.join('') + p.v + '.' + p.r + '.' + (p.e >= 0 && lances(p).some(m => m.para === p.e && Math.abs(p.t[m.de]) === 1) ? p.e : '');

    const ALFA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', MARCA = { 5: '!', 4: '*', 3: '$', 2: '~' }, DAMARCA = { '!': 5, '*': 4, $: 3, '~': 2 };
    const escrever = m => ALFA[m.de] + ALFA[m.para] + (m.pro ? MARCA[m.pro] : ''), ler = s => { const r = []; if (typeof s !== 'string' || !/^(?:[\w-]{2}[!*$~]?)*$/.test(s)) return null; for (const [x] of s.matchAll(/[\w-]{2}[!*$~]?/g)) r.push({ de: ALFA.indexOf(x[0]), para: ALFA.indexOf(x[1]), pro: DAMARCA[x[2]] || 0 }); return r; };
    const permitido = (p, m) => lances(p).some(x => x.de === m.de && x.para === m.para && x.pro === m.pro);
    function partida(s) {
      const lista = ler(s); let p = inicio(); const vezes = new Map([[chave(p), 1]]); if (!lista) return { p, lista: [], vezes, erro: true };
      for (let i = 0; i < lista.length; i++) { if (fim(p, vezes) || !permitido(p, lista[i])) return { p, lista: lista.slice(0, i), vezes, erro: true }; p = jogar(p, lista[i]); const k = chave(p); vezes.set(k, (vezes.get(k) || 0) + 1); }
      return { p, lista, vezes, erro: false };
    }

    // posição morta: nenhum dos dois consegue dar mate. Rei contra rei, um cavalo ou bispo sozinho, ou só bispos da mesma cor de casa
    function morta(t) { let cav = 0; const b = [0, 0]; for (let i = 0; i < 64; i++) { const a = Math.abs(t[i]); if (!a || a === 6) continue; if (a === 2) cav++; else if (a === 3) b[((i >> 3) + (i & 7)) & 1]++; else return false; } return cav + b[0] + b[1] <= 1 || !cav && (!b[0] || !b[1]); }
    // existe alguma sequência de lances em que esta cor dá mate? Olha o próprio material e as peças do outro que poderiam tapar a fuga do rei dele
    function podeMate(p, cor) {
      const n = [0, 0, 0, 0, 0, 0, 0], o = [0, 0, 0, 0, 0, 0, 0], bi = [0, 0], bo = [0, 0]; for (let i = 0; i < 64; i++) { const v = p.t[i] * cor, k = ((i >> 3) + (i & 7)) & 1; if (v > 0) { n[v]++; if (v === 3) bi[k]++; } else if (v < 0) { o[-v]++; if (v === -3) bo[k]++; } }
      if (n[1] || n[4] || n[5]) return true; const meu = n[2] + n[3]; if (!meu) return false;
      if (!n[2]) return !!(bi[0] && bi[1]) || !!(o[1] || o[2]) || !!(bi[0] ? bo[1] : bo[0]); // só bispos: falta uma peça que cubra a outra cor de casa
      return meu > 1 || !!(o[1] || o[2] || o[3] || o[4]); // um cavalo só: precisa de algo além de dama para tapar a fuga
    }
    function fim(p, vezes) {
      if (!lances(p).length) return xeque(p) ? { r: -p.v, q: 1 } : { r: 0, q: 4 }; if (morta(p.t)) return { r: 0, q: 7 };
      if (vezes && (vezes.get(chave(p)) || 0) >= 5) return { r: 0, q: 9 }; if (p.m >= 150) return { r: 0, q: 10 }; return null;
    }
    const podePedir = (p, vezes) => (vezes.get(chave(p)) || 0) >= 3 ? 5 : p.m >= 100 ? 6 : 0;

    const nome = i => 'abcdefgh'[i & 7] + (8 - (i >> 3)), LETRA = ['', '', 'C', 'B', 'T', 'D', 'R'];
    function anotar(p, m) {
      const a = Math.abs(p.t[m.de]), n = jogar(p, m), x = xeque(n) ? lances(n).length ? '+' : '#' : ''; if (a === 6 && Math.abs(m.para - m.de) === 2) return (m.para > m.de ? 'O-O' : 'O-O-O') + x;
      const come = p.t[m.para] || a === 1 && m.para === p.e ? 'x' : ''; if (a === 1) return (come ? nome(m.de)[0] + 'x' : '') + nome(m.para) + (m.pro ? '=' + LETRA[m.pro] : '') + x;
      const o = lances(p).filter(q => q.para === m.para && q.de !== m.de && p.t[q.de] === p.t[m.de]), d = !o.length ? '' : o.every(q => (q.de & 7) !== (m.de & 7)) ? nome(m.de)[0] : o.every(q => q.de >> 3 !== m.de >> 3) ? nome(m.de)[1] : nome(m.de);
      return LETRA[a] + d + come + nome(m.para) + x;
    }
    // Elo: quem tem poucas partidas anda mais depressa
    const elo = (a, b, pontos, jogos = 0) => Math.max(100, Math.round(a + (jogos < 20 ? 40 : 20) * (pontos - 1 / (1 + 10 ** ((b - a) / 400)))));

    /* ---------- computador ---------- */
    const VALOR = [0, 100, 320, 330, 500, 900, 0], centro = i => 3.5 - Math.max(Math.abs((i >> 3) - 3.5), Math.abs((i & 7) - 3.5)), QUADRO = [0, 1, 2, 3, 4, 5, 6].map(a => casas.map(i => { // vista das brancas
      const l = i >> 3, c = i & 7, m = centro(i); if (a === 1) return (6 - l) * (c > 1 && c < 6 ? 7 : 4) + (l === 6 && (c === 3 || c === 4) ? -14 : 0) + (l === 1 ? 40 : 0); if (a === 2) return m * 14 - 24; if (a === 3) return m * 7 - (l === 7 ? 12 : 0); if (a === 4) return (l === 1 ? 18 : 0) + (l === 7 && (c === 3 || c === 4) ? 8 : 0); if (a === 5) return m * 3; return 0;
    }));
    function valor(p) {
      let s = 0, peso = 0, kb = 0, kp = 0; const t = p.t; for (let i = 0; i < 64; i++) { const v = t[i]; if (!v) continue; if (v > 0) { if (v === 6) kb = i; else { s += VALOR[v] + QUADRO[v][i]; if (v > 1) peso += VALOR[v]; } } else if (v === -6) kp = i; else { s -= VALOR[-v] + QUADRO[-v][i ^ 56]; if (v < -1) peso += VALOR[-v]; } }
      const rei = (i, l) => peso > 2600 ? (l === 7 ? 22 : -18 * (7 - l)) + ((i & 7) > 5 || (i & 7) < 3 ? 14 : -10) : centro(i) * 10; s += rei(kb, kb >> 3) - rei(kp, 7 - (kp >> 3));
      if (peso < 1500 && Math.abs(s) > 300) { const perde = s > 0 ? kp : kb, d = Math.abs((kb >> 3) - (kp >> 3)) + Math.abs((kb & 7) - (kp & 7)); s += Math.sign(s) * ((3.5 - centro(perde)) * 14 + (14 - d) * 5); } // final ganho: levar o rei para a borda e chegar perto
      return s * p.v;
    }
    // nivel: 0 fácil, 1 médio, 2 difícil. vistas: chaves de posições que já apareceram, para não ficar repetindo quando está ganhando
    function pensar(p, nivel, vistas = [], ms = 800) {
      const L = lances(p); if (L.length < 2) return L[0] || null; const limite = Date.now() + ms; let nos = 0;
      const ordem = (p, M, primeiro) => { for (const m of M) m.o = (primeiro && m.de === primeiro.de && m.para === primeiro.para && m.pro === primeiro.pro ? 1e6 : 0) + (p.t[m.para] ? 1000 + VALOR[Math.abs(p.t[m.para])] * 10 - VALOR[Math.abs(p.t[m.de])] : 0) + m.pro * 300; return M.sort((a, b) => b.o - a.o); };
      const calma = (p, a, b, f) => { if ((++nos & 511) === 0 && Date.now() > limite) throw 0; const v = valor(p); if (v >= b || f > 8) return v; if (v > a) a = v; for (const m of ordem(p, soltos(p, true))) { const n = jogar(p, m); if (xeque(n, p.v)) continue; const x = -calma(n, -b, -a, f + 1); if (x > a) { a = x; if (a >= b) break; } } return a; };
      const busca = (p, f, a, b, prof) => {
        if ((++nos & 511) === 0 && Date.now() > limite) throw 0; if (p.m >= 100 || morta(p.t)) return 0; const x = xeque(p); if (x && prof < 12) f++; if (f <= 0) return calma(p, a, b, 0); let tem = false;
        for (const m of ordem(p, soltos(p))) { const n = jogar(p, m); if (xeque(n, p.v)) continue; tem = true; const v = -busca(n, f - 1, -b, -a, prof + 1); if (v > a) { a = v; if (a >= b) break; } } return tem ? a : x ? -30000 + prof : 0;
      };
      // fácil: joga quase ao acaso, prefere entregar peças e nunca dá mate de propósito
      if (nivel === 0) {
        const mansos = L.filter(m => { const n = jogar(p, m); return lances(n).length || !xeque(n); }), M = mansos.length ? mansos : L; if (Math.random() < .5) { const q = M.filter(m => !p.t[m.para]); return (q.length ? q : M)[Math.random() * (q.length || M.length) | 0]; }
        try { return M.map(m => ({ m, v: -busca(jogar(p, m), 1, -1e6, 1e6, 1) + Math.random() * 60 })).sort((a, b) => a.v - b.v)[Math.random() * Math.min(3, M.length) | 0].m; } catch (e) { if (e !== 0) throw e; return M[0]; }
      }
      let N = ordem(p, L).map(m => ({ m, v: 0, s: Math.random() * (nivel === 1 ? 70 : 6) - (vistas.includes(chave(jogar(p, m))) ? 80 : 0) })); if (nivel === 1 && Math.random() < .12) return N[Math.random() * N.length | 0].m;
      try {
        for (let f = 1; f <= (nivel === 1 ? 2 : 12); f++) {
          const novas = []; let a = -1e6; for (const o of N) { const v = -busca(jogar(p, o.m), f - 1, -1e6, -(a - 90), 1) + o.s; novas.push({ ...o, v }); if (v > a) a = v; } // a folga deixa valer a sorte de cada lance
          N = novas.sort((x, y) => y.v - x.v); if (Math.abs(N[0].v) > 29000) break;
        }
      } catch (e) { if (e !== 0) throw e; } // acabou o tempo: vale a última profundidade completa
      const { de, para, pro } = N[0].m; return { de, para, pro };
    }
    return { inicio, lances, jogar, xeque, atacada, chave, escrever, ler, permitido, partida, morta, podeMate, fim, podePedir, anotar, nome, elo, pensar, valor };
  }
  return { ...regras(), fonte: regras };
})();
if (typeof module !== 'undefined') module.exports = XadrezRegras;
