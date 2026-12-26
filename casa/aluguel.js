/* Apartamentos para alugar: 80 no total, 40 em cada prédio de condominios.js.
     Um apartamento é um número de 20 a 99 (n): 20 a 59 no Residencial dos Ipês (prédio 0), 60 a 99 no Edifício Central (prédio 1). A ilha dele é 100 + n.
     Contratos: documentos "predio-0" e "predio-1" da coleção "lugares": { a: { posição (0 a 39): [conta, nome, pago até (ms)] } }.
     Móveis e cores: documento "ape-<conta>": { m: [[móvel, x, y, giro, 0]], i: parede, f: piso }. É de quem mora, não do apartamento: vai junto na mudança.
     No site quem grava é o servidor (ape, em servidor.js), com o relógio dele; no jogo do Claude, a coleção; sem conexão, o navegador.
     Regra: PRECO[prédio] a cada SEMANA. Venceu, a porta tranca até pagar; depois de GUARDA vencido, o apartamento volta a ficar vago. Dá para adiantar até ADIANTA semanas.
     SEMANA, GUARDA e ADIANTA também estão em servidor.js: mudou aqui, mude lá. */
const Aluguel = (() => {
  const UP = Casa.UP, DIA = 864e5, SEMANA = 7 * DIA, GUARDA = 14 * DIA, ADIANTA = 4, PRECO = [150, 300], PREDIOS = Condominios.PREDIOS, POR = Condominios.POR_ANDAR, TOTAL = Condominios.ANDARES * POR;
  const contratos = [{}, {}], chegaram = [false, false], ouvindo = new Set(), casas = {}; let J = null, G = null, avisou = '';
  const M = () => Moradia, din = n => Moradia.din(n), predioDe = n => n < 60 ? 0 : 1, posDe = n => n - 20 - predioDe(n) * TOTAL, nDe = (p, i) => 20 + p * TOTAL + i, numero = n => { const i = posDe(n); return (Math.floor(i / POR) + 1) + '' + (i % POR + 1); };
  const agora = () => Date.now(), contrato = n => { const e = contratos[predioDe(n)][posDe(n)]; return e && e[2] + GUARDA > agora() ? e : null; }, emDia = n => { const e = contrato(n); return !!e && e[2] > agora(); }, ehApe = n => n > 19 && n < 100;
  const meuN = () => { const eu = M().eu; if (!eu) return 0; for (let p = 0; p < 2; p++) for (const i in contratos[p]) if (contratos[p][i][0] === eu && contrato(nDe(p, +i))) return nDe(p, +i); return 0; };
  const chaveDe = u => 'ape-' + String(u).replace(/[^\w-]/g, '').slice(0, 34), quando = t => { const d = new Date(t); return d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }); }, faltam = t => { const d = Math.ceil((t - agora()) / DIA); return d > 1 ? 'faltam ' + d + ' dias' : 'vence em menos de um dia'; };

  /* ---------- the plan, the same for all: a bedroom, a bathroom and one big room with the sink ---------- */
  const TAM = [11, 9], FIXOS = [['pia', 5, 0, 0, 0], ['chuveiro', 8, 0, 0, 0], ['vasoS', 9, 0, 0, 0]];
  const PLANTA = (() => { const e = new Array(384).fill(0), b = (ax, c, t, v = 1) => { e[Planta.borda(ax, c, t)] = v; }, [L, F] = TAM; for (let t = 0; t < F; t++) b('X', L, t); for (let t = 0; t < L; t++) b('Y', F, t);
    for (let t = 0; t < 5; t++) { b('X', 5, t, t === 3 ? 2 : 1); b('Y', 5, t); } for (let t = 0; t < 3; t++) { b('X', 8, t); b('Y', 3, 8 + t, t === 1 ? 2 : 1); } [1, 2, 3, 7].forEach(t => b('Y', 0, t)); [6, 7].forEach(t => b('X', 0, t)); return { e, z: [[2, 2, 'quarto'], [9, 1, 'banheiro'], [6, 6, 'sala']] }; })();

  /* ---------- contracts ---------- */
  function chega(p, v) {
    const novo = {}; Object.entries(v?.a && typeof v.a === 'object' ? v.a : {}).forEach(([i, e]) => { if (/^\d{1,2}$/.test(i) && +i < TOTAL && Array.isArray(e) && typeof e[0] === 'string' && e[0] && Number.isFinite(e[2])) novo[+i] = [e[0].slice(0, 80), Array.from(Segura.texto(String(e[1] || ''))).slice(0, 16).join('') || 'alguém', e[2]]; });
    contratos[p] = novo; chegaram[p] = true; for (const n in casas) if (predioDe(+n) === p && contrato(+n)?.[0] !== casas[n]) { delete casas[n]; M().ape.fecha(+n); } M().botao();
  }
  // builds the inside of an apartment the first time somebody goes there; from then on it follows every change
  const espera = (f, ms) => new Promise(ok => { const t = agora(), v = () => f() || agora() - t > ms ? ok(f()) : setTimeout(v, 60); v(); });
  async function abre(n) {
    if (!ehApe(n) || !await espera(() => chegaram[predioDe(n)], 3000)) return false; const e = contrato(n); if (!e || !emDia(n)) return false; const u = e[0], k = chaveDe(u); if (casas[n] === u) return true;
    const poe = v => { const c = contrato(n); if (c?.[0] === u) { casas[n] = u; M().ape.monta(n, { u, n: c[1], m: v?.m, cor: { i: v?.i, f: v?.f } }); } };
    if (!ouvindo.has(k + n)) { ouvindo.add(k + n); J.nuvem.aoMudar(k, v => { if (casas[n] === u) poe(v); }); } await espera(() => J.nuvem.ler(k), 1500); poe(J.nuvem.ler(k)); return true;
  }
  const SITE = () => !!window.claude?.site, ERRO = { sessao: 'Entre na sua conta para alugar.', ocupado: 'Alguém alugou este apartamento um instante antes. Suas moedas voltaram.', 'ja-tem': 'Você já tem um apartamento. Devolva o seu antes de mudar.', adiantado: 'Você já pagou ' + ADIANTA + ' semanas adiantadas. Pode relaxar!', fora: 'Este apartamento não é mais seu.' };
  // changes a contract. On the site the server decides; elsewhere the newest version wins, and is read again to be sure
  async function pede(f, n) {
    const p = predioDe(n), i = posDe(n), eu = M().eu, t = agora();
    if (SITE()) { const r = await window.claude.conta.ape(f, p, i, J.eu.name); if (r.erro) { J.diz(ERRO[r.erro] || 'Não deu certo agora. Tente de novo.'); return false; } chega(p, r.v); return true; }
    const a = { ...contratos[p] }, e = contrato(n); if (f === 'aluga') { if (e) { J.diz(ERRO.ocupado); return false; } if (meuN()) { J.diz(ERRO['ja-tem']); return false; } a[i] = [eu, J.eu.name, t + SEMANA]; }
    else { if (e?.[0] !== eu) { J.diz(ERRO.fora); return false; } if (f === 'sai') delete a[i]; else { const ate = Math.max(t, e[2]) + SEMANA; if (ate > t + ADIANTA * SEMANA) { J.diz(ERRO.adiantado); return false; } a[i] = [eu, J.eu.name, ate]; } }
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
    const e = contrato(n); if (!e) return; const meu = e[0] === M().eu; if (!emDia(n)) return meu ? painel() : J.diz('A porta do ' + numero(n) + ' está trancada.'); if (!await abre(n)) return J.diz('O elevador parou. Tente de novo.');
    [0, .12, .24].forEach((t, i) => J.bip(520 + i * 130, .1, 'triangle', .05, t)); G.vai((100 + n) * UP + 4, TAM[1] - 2, 'ne', meu ? 'Lar, doce lar!' : 'Apartamento ' + numero(n) + ', de ' + e[1] + '.');
  }
  // for people walking from the lobby to an apartment (jogo.js): the lift works as the door
  const porta = (a, b) => { const n = b - 100; return ehApe(n) && a === PREDIOS[predioDe(n)].n ? { id: 'elevador', use: [[a * UP + 6, 0, 'ny'], [a * UP + 7, 0, 'ny']], para: b } : null; };
  const chegadaEm = b => [b, [b * UP + 4, TAM[1] - 2], 'ne'], paiDe = b => PREDIOS[predioDe(b - 100)].n;

  /* ---------- panels ---------- */
  const el = (...a) => M().el(...a), bt = (...a) => M().bt(...a), p_ = t => el('p', t, 'margin:0'), ESCURO = 'background:#1d2130;color:#fff;font-weight:700', AMARELO = 'background:#f2b13c;font-weight:700';
  async function paga(n, depois) { const p = predioDe(n); if (await M().cobra(PRECO[p], () => pede('paga', n))) { [523, 659, 784].forEach((f, i) => J.bip(f, .12, 'triangle', .06, i * .09)); J.diz('Aluguel pago! Agora vale até ' + quando(contrato(n)[2]) + '.'); depois?.(); } }
  async function aluga(n) {
    const p = predioDe(n), o = PREDIOS[p]; if (!M().eu) return M().pergunta('Alugar é para quem tem conta', 'O contrato fica no nome da sua conta. Crie uma, é só um usuário e um PIN, e volte aqui.', 'Criar ou entrar', () => window.claude.conta.abre());
    if (meuN()) return J.diz('Você já mora no ' + numero(meuN()) + ' do ' + PREDIOS[predioDe(meuN())].nome + '. Devolva o seu antes de mudar: os móveis vão junto.');
    if (J.moedas < PRECO[p]) return J.diz('A primeira semana custa ' + din(PRECO[p]) + ' e você tem ' + din(J.moedas) + '. Alguns turnos de trabalho resolvem!');
    M().pergunta('Alugar o ' + numero(n) + '?', o.nome + ', ' + o.onde + '. Quarto, banheiro e sala com pia. São ' + din(PRECO[p]) + ' por semana, e a primeira é paga agora. Você tem ' + din(J.moedas) + '.', 'Alugar', async () => { if (!await M().cobra(PRECO[p], () => pede('aluga', n))) return; J.anuncia('Aluguei um apartamento!'); J.conta('aluguel'); await vai(n); });
  }
  function andares(p) {
    const o = PREDIOS[p], box = el('div', '', 'display:grid;gap:8px;max-width:640px'), meu = meuN(), fecha = J.painel(o.nome, box), vagos = Array.from({ length: TOTAL }, (_, i) => nDe(p, i)).filter(n => !contrato(n)).length;
    box.append(p_(din(PRECO[p]) + ' por semana. ' + (vagos ? vagos + (vagos === 1 ? ' apartamento vago.' : ' apartamentos vagos.') : 'Nenhum apartamento vago agora.') + ' Toque em um vago para alugar, ou em um morador para visitar.')); if (meu) box.append(bt(predioDe(meu) === p ? 'Ir para o meu, ' + numero(meu) : 'Você mora no ' + PREDIOS[predioDe(meu)].nome + ', ' + numero(meu), () => { fecha(); predioDe(meu) === p ? vai(meu) : painel(); }, AMARELO));
    for (let k = Condominios.ANDARES - 1; k >= 0; k--) { const l = el('div', '', 'display:grid;grid-template-columns:34px repeat(4,minmax(0,1fr));gap:6px;align-items:stretch'), t = el('b', (k + 1) + 'º', 'align-self:center'); l.append(t);
      for (let j = 0; j < POR; j++) { const n = nDe(p, k * POR + j), e = contrato(n), b = bt('', () => { fecha(); e ? vai(n) : aluga(n); }, 'display:grid;gap:0;padding:4px 6px;line-height:1.2;min-width:0;' + (n === meu ? AMARELO : e ? 'background:#d9d2c4' : 'background:#dff0dc')); b.append(el('b', numero(n)), el('span', e ? n === meu ? 'meu' : e[1] : 'vago', 'font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap')); b.setAttribute('aria-label', 'Apartamento ' + numero(n) + ', ' + (e ? 'de ' + e[1] : 'vago')); l.append(b); } box.append(l); }
  }
  function painel() {
    const n = meuN(); if (!n) return J.diz('Você ainda não tem apartamento. Os prédios ficam na Avenida dos Ipês e atrás da pracinha.'); const p = predioDe(n), o = PREDIOS[p], box = el('div', '', 'display:grid;gap:14px;max-width:520px'), fecha = J.painel('Apartamento ' + numero(n) + ', ' + o.nome, box); let ocupado = false;
    const secao = (t, ...l) => { const s = el('section', '', 'display:grid;gap:8px'); s.append(el('h3', t, 'margin:0;font-size:18px'), ...l); return s; };
    (function pinta() {
      const e = contrato(n); if (!e) return fecha(); const ok = emDia(n), aqui = Math.floor(Math.round(J.eu.x) / UP) === 100 + n, v = M().lote(n); box.replaceChildren();
      box.append(secao('Aluguel', p_(ok ? 'Pago até ' + quando(e[2]) + ' (' + faltam(e[2]) + ').' : 'Venceu em ' + quando(e[2]) + '. A porta fica trancada até você pagar. Depois de ' + quando(e[2] + GUARDA) + ', o apartamento volta a ficar vago e os seus móveis continuam guardados.'), bt((ok ? 'Pagar mais uma semana: ' : 'Pagar e abrir a porta: ') + din(PRECO[p]), async () => { if (ocupado) return; ocupado = true; await paga(n, () => box.isConnected && pinta()); ocupado = false; }, (J.moedas < PRECO[p] ? 'opacity:.6;' : '') + ESCURO), el('small', 'Você tem ' + din(J.moedas) + '. Dá para adiantar até ' + ADIANTA + ' semanas.')));
      if (ok) box.append(secao('Móveis', p_('O que você comprou na Topstop e na MeloyRerlin entra aqui.'), aqui ? bt('Arrumar os móveis', () => { fecha(); M().arruma(n); }, AMARELO) : bt('Ir para o meu apartamento', () => { fecha(); vai(n); }, AMARELO)));
      if (ok && aqui) { const s = secao('Cores'), linha = (t, k) => { const d = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center'); d.append(el('span', t, 'flex:0 0 72px')); M().CORES[k].forEach(c => { const b = bt('', async () => { if (await M().grava(n, q => { q.cor[k] = c; })) pinta(); }, `width:34px;min-height:34px;padding:0;background:${c};` + (v.cor[k] === c ? 'box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px #1d2130' : '')); b.setAttribute('aria-label', t + ' ' + c); b.setAttribute('aria-pressed', v.cor[k] === c); d.append(b); }); s.append(d); }; linha('Parede', 'i'); linha('Piso', 'f'); box.append(s); }
      box.append(secao('Mudança', bt('Devolver o apartamento', () => { fecha(); M().pergunta('Devolver o ' + numero(n) + '?', 'O apartamento volta a ficar vago na hora. Os dias já pagos não voltam. Os móveis ficam guardados e aparecem no próximo apartamento que você alugar.', 'Devolver', async () => { if (await pede('sai', n)) J.diz('Apartamento devolvido. Seus móveis ficam guardados.'); }); })));
    })();
  }
  const elevador = p => { const m = meuN(); return [...(m && predioDe(m) === p ? [['Ir para o meu, ' + numero(m), () => vai(m)]] : []), ['Escolher o andar', () => andares(p)]]; };
  const portaria = p => [['Quanto custa?', () => J.diz(PREDIOS[p].nome + ': ' + din(PRECO[p]) + ' por semana. São ' + TOTAL + ' apartamentos iguais, com quarto, banheiro e sala. O outro prédio, ' + PREDIOS[1 - p].onde + ', custa ' + din(PRECO[1 - p]) + '.')], ['Ver os apartamentos', () => andares(p)], ...(meuN() ? [['Meu contrato', painel]] : [])];
  function lembrete() { const n = meuN(), e = n && contrato(n); if (!e || avisou === n + ':' + e[2] || J.arrumando) return; const d = e[2] - agora(); if (d > 2 * DIA) return; avisou = n + ':' + e[2]; J.diz(d > 0 ? 'O aluguel do ' + numero(n) + ' vence ' + quando(e[2]) + '. Pague na portaria ou no elevador do prédio.' : 'O aluguel do ' + numero(n) + ' venceu. A porta abre de novo assim que você pagar.'); }
  function liga(j, g) { J = j; G = g; [0, 1].forEach(p => J.nuvem.aoMudar('predio-' + p, v => chega(p, v))); setTimeout(() => { chegaram[0] = chegaram[1] = true; }, 2500); setTimeout(lembrete, 9000); setInterval(lembrete, 6e4); }
  return { liga, elevador, portaria, andares, painel, abre, guarda, vai, porta, chegadaEm, paiDe, saguao, meuN, numero, contrato, emDia, predioDe, ehApe, PRECO, TAM, FIXOS, PLANTA };
})();
