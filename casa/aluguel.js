/* Apartamentos para alugar: 80 no total, 40 em cada prédio de condominios.js.
     Um apartamento é um número de 20 a 99 (n): 20 a 59 no El Meridiano (prédio 0), 60 a 99 no Royal Parc (prédio 1). A ilha dele é 100 + n.
     Contratos: documentos "predio-0" e "predio-1" da coleção "lugares": { a: { posição (0 a 39): [conta, nome, último dia contado, dívida, planta] } }.
     Interior: documento "ape-<conta>": { m: [[móvel, x, y, giro, 0]], i: parede, f: piso }. É de quem mora, não do apartamento: vai junto na mudança.
     No site quem grava é o servidor (ape, em servidor.js), com o calendário dele; no jogo do Claude, a coleção; sem conexão, o navegador.
     Regra (escolha do dono do jogo): o preço da planta por dia em que a pessoa joga, tirado sozinho quando ela entra. Dia sem jogar não custa nada.
     Sem moedas, o dia vira dívida, e a dívida cresce JUROS a cada novo dia jogado, até TETO diárias. Ninguém perde o contrato nem fica trancado para fora; só não dá para devolver devendo.
     O dia vira à meia-noite de Brasília. JUROS, TETO, o dia e os preços se repetem em servidor.js.
     Trocar para uma planta mais cara cobra a diferença do dia na hora.
*/
const Aluguel = (() => {
  const UP = Casa.UP, DIA = 864e5, JUROS = 10, TETO = 20, PREDIOS = Condominios.PREDIOS, POR = Condominios.POR_ANDAR, TOTAL = Condominios.ANDARES * POR;
  const contratos = [{}, {}], chegaram = [false, false], ouvindo = new Set(), casas = {}; let J = null, G = null, cobrando = null;
  const M = () => Moradia, din = n => Moradia.din(n), predioDe = n => n < 60 ? 0 : 1, posDe = n => n - 20 - predioDe(n) * TOTAL, nDe = (p, i) => 20 + p * TOTAL + i, numero = n => { const i = posDe(n); return (Math.floor(i / POR) + 1) + '' + (i % POR + 1); };
  const agora = () => Date.now(), hoje = () => Math.floor((agora() - 3 * 36e5) / DIA), contrato = n => contratos[predioDe(n)][posDe(n)] || null, emDia = n => { const e = contrato(n); return !!e && e[2] >= hoje(); }, soma = (v, d) => Math.min(TETO * v, Math.ceil(d * (100 + JUROS) / 100) + v),
    deve = n => { const e = contrato(n); return !e ? 0 : e[2] >= hoje() ? e[3] : soma(minha(n).preco, e[3]); }, ehApe = n => n > 19 && n < 100;
  const meuN = () => { const eu = M().eu; if (!eu) return 0; for (let p = 0; p < 2; p++) for (const i in contratos[p]) if (contratos[p][i][0] === eu && contrato(nDe(p, +i))) return nDe(p, +i); return 0; };
  const chaveDe = u => 'ape-' + String(u).replace(/[^\w-]/g, '').slice(0, 34);

  /* ---------- the ready-made plans (apartamentos.js) ---------- */
  const PLANTAS = Apartamentos.PLANTAS, TIPOS = Apartamentos.TIPOS, planta = v => PLANTAS[v.ap - 1][v.l] || PLANTAS[v.ap - 1][0], minha = n => PLANTAS[predioDe(n)][contrato(n)?.[4] || 0], entrada = n => minha(n).tam[1] - 2, ent = n => minha(n).ent;
  // one button for each plan, under the name and the rent of its type
  const escolhe = (p, atual, f) => { const s = el('div', '', 'display:grid;gap:12px'); TIPOS[p].forEach((t, i) => { const d = el('div', '', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px'); PLANTAS[p].forEach((o, l) => { if (o.tipo !== i) return; const b = bt('', () => f(l), 'display:grid;gap:4px;align-content:start;justify-items:start;text-align:left;padding:8px;' + (l === atual ? 'background:#f2b13c' : '')); b.append(Apartamentos.mini(o), el('b', o.nome)); if (atual !== undefined) b.setAttribute('aria-pressed', l === atual); b.setAttribute('aria-label', t.nome + ', planta ' + o.nome + ', ' + din(o.preco) + ' por dia'); b.dataset.planta = l; d.append(b); }); s.append(el('b', t.nome + ': ' + din(t.preco) + ' por dia'), d); }); return s; };

  /* ---------- contracts ---------- */
  function chega(p, v) {
    const novo = {}; Object.entries(v?.a && typeof v.a === 'object' ? v.a : {}).forEach(([i, e]) => { if (/^\d{1,2}$/.test(i) && +i < TOTAL && Array.isArray(e) && typeof e[0] === 'string' && e[0] && Number.isFinite(e[2])) novo[+i] = [e[0].slice(0, 80), Array.from(Segura.texto(String(e[1] || ''))).slice(0, 16).join('') || 'alguém', e[2], Number.isFinite(e[3]) ? Math.max(0, Math.round(e[3])) : 0, PLANTAS[p][e[4]] ? e[4] : 0]; });
    contratos[p] = novo; chegaram[p] = true; for (const n in casas) if (predioDe(+n) === p) { const e = contrato(+n); if (e?.[0] !== casas[n]) { delete casas[n]; M().ape.fecha(+n); } else if (M().lote(+n).l !== e[4]) mobilia(+n); } M().botao();
  }
  const mobilia = n => { const e = contrato(n), v = J.nuvem.ler(chaveDe(e[0])); casas[n] = e[0]; M().ape.monta(n, { u: e[0], n: e[1], m: v?.m, l: e[4], cor: { i: v?.i, f: v?.f } }); };
  // builds the inside of an apartment the first time somebody goes there; from then on it follows every change
  const espera = (f, ms) => new Promise(ok => { const t = agora(), v = () => f() || agora() - t > ms ? ok(f()) : setTimeout(v, 60); v(); });
  async function abre(n) {
    if (!ehApe(n) || !await espera(() => chegaram[predioDe(n)], 3000)) return false; const e = contrato(n); if (!e) return false; const u = e[0], k = chaveDe(u); if (casas[n] === u) return true;
    if (!ouvindo.has(k + n)) { ouvindo.add(k + n); J.nuvem.aoMudar(k, () => { if (casas[n] === u) mobilia(n); }); } await espera(() => J.nuvem.ler(k), 1500); if (contrato(n)?.[0] !== u) return false; mobilia(n); return true;
  }
  const SITE = () => !!window.claude?.site, ERRO = { sessao: 'Entre na sua conta para alugar.', ocupado: 'Alguém alugou este apartamento um instante antes. Suas moedas voltaram.', 'ja-tem': 'Você já tem um apartamento. Devolva o seu antes de mudar.', pago: 'O aluguel de hoje já está pago.', deve: 'Quite o aluguel antes de devolver.', fora: 'Este apartamento não é mais seu.' };
  // changes a contract. On the site the server decides; elsewhere the newest version wins, and is read again to be sure
  async function pede(f, n, { quieto, l = 0 } = {}) {
    const p = predioDe(n), i = posDe(n), eu = M().eu;
    if (SITE()) { const r = await window.claude.conta.ape(f, p, i, { n: J.eu.name, l }); if (r.erro) { if (!quieto) J.diz(ERRO[r.erro] || 'Não deu certo agora. Tente de novo.'); return false; } chega(p, r.v); return true; }
    const a = { ...contratos[p] }, e = contrato(n); if (f === 'aluga') { if (e) { J.diz(ERRO.ocupado); return false; } if (meuN()) { J.diz(ERRO['ja-tem']); return false; } a[i] = [eu, J.eu.name, hoje(), 0, l]; }
    else { if (e?.[0] !== eu) { J.diz(ERRO.fora); return false; } if (f === 'sai') { if (e[3]) { J.diz(ERRO.deve); return false; } delete a[i]; } else if (f === 'planta') a[i] = [...e.slice(0, 4), l]; else { if (e[2] >= hoje() && (f === 'deve' || !e[3])) return false; a[i] = [eu, J.eu.name, hoje(), f === 'deve' ? soma(minha(n).preco, e[3]) : 0, e[4]]; } }
    chega(p, { a }); await J.nuvem.gravar('predio-' + p, { a }); if (f === 'aluga') { await new Promise(ok => setTimeout(ok, 1500)); if (contrato(n)?.[0] !== eu) { J.diz(ERRO.ocupado); return false; } } return true;
  }
  // the furniture and the colours, called by moradia.js after each change
  async function guarda(n, v) {
    const eu = M().eu, d = { m: v.m, i: v.cor.i, f: v.cor.f }; if (contrato(n)?.[0] !== eu) return false;
    if (SITE()) { const r = await window.claude.conta.ape('grava', predioDe(n), posDe(n), d); if (r.erro) { J.diz(ERRO[r.erro] || 'Não deu para guardar agora. Tente de novo.'); return false; } M().ape.monta(n, { ...v, u: eu }); return true; }
    M().ape.monta(n, { ...v, u: eu }); await J.nuvem.gravar(chaveDe(eu), d); return true;
  }

  /* ---------- going in and out ---------- */
  const saguao = p => [PREDIOS[p].n * UP + 7, 1];
  async function vai(n) {
    const e = contrato(n); if (!e) return; const meu = e[0] === M().eu; if (!await abre(n)) return J.diz('O elevador parou. Tente de novo.');
    [0, .12, .24].forEach((t, i) => J.bip(520 + i * 130, .1, 'triangle', .05, t)); G.vai((100 + n) * UP + ent(n), entrada(n), 'ne', meu ? 'Lar, doce lar!' : 'Apartamento ' + numero(n) + ', de ' + e[1] + '.');
  }
  // for people walking from the lobby to an apartment (jogo.js): the lift works as the door
  const porta = (a, b) => { if (Condominios.LAZER.some(l => l[0] === b) && a === PREDIOS[1].n) return { id: 'elevador', use: [[a * UP + 6, 0, 'ny'], [a * UP + 7, 0, 'ny']], para: b }; const n = b - 100; return ehApe(n) && a === PREDIOS[predioDe(n)].n ? { id: 'elevador', use: [[a * UP + 6, 0, 'ny'], [a * UP + 7, 0, 'ny']], para: b } : null; };
  const chegadaEm = b => [b, [b * UP + ent(b - 100), entrada(b - 100)], 'ne'], paiDe = b => PREDIOS[predioDe(b - 100)].n;

  /* ---------- panels ---------- */
  const el = (...a) => M().el(...a), bt = (...a) => M().bt(...a), p_ = t => el('p', t, 'margin:0'), ESCURO = 'background:#1d2130;color:#fff;font-weight:700', AMARELO = 'background:#f2b13c;font-weight:700';
  // the rent of today and what is owed: taken by itself as soon as the person has the coins. Without them, the day becomes debt
  const cobraHoje = () => cobrando ||= (async () => {
    const n = meuN(); if (!n) return false; const v = deve(n), velha = contrato(n)[3]; if (!v) return true;
    if (J.moedas >= v) { if (!await pede('paga', n, { quieto: true })) return false; J.paga(v); J.diz((velha ? 'Aluguel do ' + numero(n) + ' quitado, com os juros: ' : 'Aluguel de hoje do ' + numero(n) + ' pago: ') + din(v) + '.'); return true; }
    if (!emDia(n) && await pede('deve', n, { quieto: true })) J.diz('Faltaram moedas para o aluguel do ' + numero(n) + '. Você deve ' + din(v) + ', e o jogo desconta quando você juntar.'); return false;
  })().catch(() => false).finally(() => { cobrando = null; });
  async function aluga(n) {
    const p = predioDe(n), o = PREDIOS[p]; if (!M().eu) return M().pergunta('Alugar é para quem tem conta', 'O contrato fica no nome da sua conta. Crie uma, é só um usuário e um PIN, e volte aqui.', 'Criar ou entrar', () => window.claude.conta.abre());
    if (meuN()) return J.diz('Você já mora no ' + numero(meuN()) + ' do ' + PREDIOS[predioDe(meuN())].nome + '. Devolva o seu antes de mudar: os móveis vão junto.');
    const box = el('div', '', 'display:grid;gap:12px;max-width:640px'), fecha = J.painel('Alugar o ' + numero(n), box); let ocupado = false;
    box.append(p_(o.nome + ', ' + o.onde + '. O aluguel é por dia, só nos dias em que você jogar, e o de hoje é pago agora. Se faltar moeda, o dia vira dívida com ' + JUROS + '% de juros por dia jogado. Você tem ' + din(J.moedas) + '. Já vêm prontos a cozinha, os banheiros e a área de serviço; os outros móveis do desenho são só sugestão.'), el('h3', 'Escolha a planta para alugar', 'margin:0;font-size:18px'), escolhe(p, undefined, async l => {
      if (ocupado) return; ocupado = true; const ok = await M().cobra(PLANTAS[p][l].preco, () => pede('aluga', n, { l })); ocupado = false; if (!ok) return; fecha(); J.anuncia('Aluguei um apartamento!'); J.conta('aluguel'); if (await abre(n)) await arranja(n); await vai(n); }), p_('Dá para trocar de planta depois.'));
  }
  // changes the plan of my apartment. A dearer one costs the difference of today
  async function troca(n, l) {
    const o = PLANTAS[predioDe(n)][l], mais = Math.max(0, o.preco - minha(n).preco); if (deve(n)) { J.diz('Quite o aluguel antes de trocar de planta.'); return false; }
    if (!(mais ? await M().cobra(mais, () => pede('planta', n, { l })) : await pede('planta', n, { l }))) return false; await arranja(n); return true;
  }
  // after a move, what does not fit goes back to the list
  async function arranja(n) { const q = await M().ape.arranja(n); if (q > 0) J.diz(q === 1 ? 'Um móvel não coube e voltou para a sua lista.' : q + ' móveis não couberam e voltaram para a sua lista.'); return q >= 0; }
  const resumo = p => TIPOS[p].map(t => t.nome + ', ' + din(t.preco)).join('; ') + '. É por dia, só nos dias em que você jogar.';
  function andares(p) {
    const o = PREDIOS[p], box = el('div', '', 'display:grid;gap:8px;max-width:640px'), meu = meuN(), fecha = J.painel(o.nome, box), vagos = Array.from({ length: TOTAL }, (_, i) => nDe(p, i)).filter(n => !contrato(n)).length;
    box.append(p_(resumo(p) + ' ' + (vagos ? vagos + (vagos === 1 ? ' apartamento vago.' : ' apartamentos vagos.') : 'Nenhum apartamento vago agora.') + ' Toque em um vago para alugar, ou em um morador para visitar.')); if (meu) box.append(bt(predioDe(meu) === p ? 'Ir para o meu, ' + numero(meu) : 'Você mora no ' + PREDIOS[predioDe(meu)].nome + ', ' + numero(meu), () => { fecha(); predioDe(meu) === p ? vai(meu) : painel(); }, AMARELO));
    for (let k = Condominios.ANDARES - 1; k >= 0; k--) { const l = el('div', '', 'display:grid;grid-template-columns:34px repeat(4,minmax(0,1fr));gap:6px;align-items:stretch'), t = el('b', (k + 1) + 'º', 'align-self:center'); l.append(t);
      for (let j = 0; j < POR; j++) { const n = nDe(p, k * POR + j), e = contrato(n), b = bt('', () => { fecha(); e ? vai(n) : aluga(n); }, 'display:grid;gap:0;padding:4px 6px;line-height:1.2;min-width:0;' + (n === meu ? AMARELO : e ? 'background:#d9d2c4' : 'background:#dff0dc')); b.append(el('b', numero(n)), el('span', e ? n === meu ? 'meu' : e[1] : 'vago', 'font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap')); b.setAttribute('aria-label', 'Apartamento ' + numero(n) + ', ' + (e ? 'de ' + e[1] : 'vago')); l.append(b); } box.append(l); }
  }
  function painel() {
    const n = meuN(); if (!n) return J.diz('Você ainda não tem apartamento. Os prédios ficam na Avenida dos Ipês e atrás da pracinha.'); const p = predioDe(n), o = PREDIOS[p], box = el('div', '', 'display:grid;gap:14px;max-width:520px'), fecha = J.painel('Apartamento ' + numero(n) + ', ' + o.nome, box);
    const secao = (t, ...l) => { const s = el('section', '', 'display:grid;gap:8px'); s.append(el('h3', t, 'margin:0;font-size:18px'), ...l); return s; };
    (function pinta() {
      const e = contrato(n); if (!e) return fecha(); const v = deve(n), aqui = Math.floor(Math.round(J.eu.x) / UP) === 100 + n, q = M().lote(n); box.replaceChildren();
      box.append(secao('Aluguel', p_(v ? 'Você deve ' + din(v) + ' e tem ' + din(J.moedas) + '. A dívida cresce ' + JUROS + '% a cada dia em que você joga, até ' + din(TETO * minha(n).preco) + '. O apartamento continua seu.' : 'Tudo pago. São ' + din(minha(n).preco) + ' por dia, só nos dias em que você jogar.'), ...(v ? [bt('Pagar ' + din(v), async () => { if (J.moedas < v) return J.diz('Faltam ' + din(v - J.moedas) + '. Um turno de trabalho ajuda!'); if (!await cobraHoje()) J.diz('Não deu certo agora. Tente de novo.'); if (box.isConnected) pinta(); }, (J.moedas < v ? 'opacity:.6;' : '') + ESCURO)] : [])));
      box.append(secao('Móveis', p_('O que você comprou na Topstop e na MeloyRerlin entra aqui.'), aqui ? bt('Arrumar os móveis', () => { fecha(); M().arruma(n); }, AMARELO) : bt('Ir para o meu apartamento', () => { fecha(); vai(n); }, AMARELO)));
      if (!aqui) box.append(p_('Para mudar as cores e a planta, entre no apartamento.')); else {
        const s = secao('Cores'), linha = (t, k) => { const d = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center'); d.append(el('span', t, 'flex:0 0 72px')); M().CORES[k].forEach(c => { const b = bt('', async () => { if (await M().grava(n, o => { o.cor[k] = c; })) pinta(); }, `width:34px;min-height:34px;padding:0;background:${c};` + (q.cor[k] === c ? 'box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px #1d2130' : '')); b.setAttribute('aria-label', t + ' ' + c); b.setAttribute('aria-pressed', q.cor[k] === c); d.append(b); }); s.append(d); }; linha('Parede', 'i'); linha('Piso', 'f'); box.append(s);
        box.append(secao('Planta', p_('Só as plantas prontas do prédio: não dá para criar cômodos. Os móveis do desenho são só sugestão. Uma mais cara cobra hoje a diferença. O que não couber volta para a sua lista.'), escolhe(p, e[4], async l => { if (l === e[4]) return; if (await troca(n, l)) { fecha(); G.vai((100 + n) * UP + ent(n), entrada(n), 'ne', 'Planta nova: ' + PLANTAS[p][l].nome + '.'); } })));
      }
      box.append(secao('Mudança', bt('Devolver o apartamento', () => { fecha(); M().pergunta('Devolver o ' + numero(n) + '?', 'O apartamento volta a ficar vago na hora. O aluguel de hoje não volta. Os móveis ficam guardados e aparecem no próximo apartamento que você alugar.', 'Devolver', async () => { if (await pede('sai', n)) J.diz('Apartamento devolvido. Seus móveis ficam guardados.'); }); })));
    })();
  }
  const elevador = p => { const m = meuN(); return [...(m && predioDe(m) === p ? [['Ir para o meu, ' + numero(m), () => vai(m)]] : []), ['Escolher o andar', () => andares(p)], ...(p ? Condominios.LAZER.map(([i, , nome, x, y, t]) => [nome, () => G.vai(i * UP + x, y, 's', t)]) : [])]; };
  const portaria = p => [['Quanto custa?', () => J.diz(resumo(p))], ['Ver os apartamentos', () => andares(p)], ...(meuN() ? [['Meu contrato', painel]] : [])];
  function liga(j, g) { J = j; G = g; [0, 1].forEach(p => J.nuvem.aoMudar('predio-' + p, v => chega(p, v))); setTimeout(() => { chegaram[0] = chegaram[1] = true; }, 2500); setTimeout(cobraHoje, 7000); setInterval(cobraHoje, 3e4); }
  return { liga, elevador, portaria, andares, painel, abre, guarda, vai, porta, chegadaEm, paiDe, saguao, meuN, numero, contrato, emDia, predioDe, ehApe, MAIOR: Apartamentos.MAIOR, PLANTAS, planta, deve };
})();
