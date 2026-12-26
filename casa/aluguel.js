/* Apartamentos para alugar: 80 no total, 40 em cada prédio de condominios.js.
     Um apartamento é um número de 20 a 99 (n): 20 a 59 no El Meridiano (prédio 0), 60 a 99 no Royal Parc (prédio 1). A ilha dele é 100 + n.
     Contratos: documentos "predio-0" e "predio-1" da coleção "lugares": { a: { posição (0 a 39): [conta, nome, último dia contado, dívida, planta, dono] } }. dono: 1 de quem comprou, 0 de quem aluga.
     Interior: documento "ape-<conta>": { m: [[móvel, x, y, giro, 0]], i: parede, f: piso }. É de quem mora, não do apartamento: vai junto na mudança.
     No site quem grava é o servidor (ape, em servidor.js), com o calendário dele; no jogo do Claude, a coleção; sem conexão, o navegador.
     Regra (escolha do dono do jogo): o preço da planta por dia em que a pessoa joga, tirado sozinho quando ela entra. Dia sem jogar não custa nada.
     Sem moedas, o dia vira dívida, e a dívida cresce JUROS a cada novo dia jogado, até TETO diárias. Ninguém perde o contrato nem fica trancado para fora; só não dá para devolver devendo.
     O dia vira à meia-noite de Brasília. JUROS, TETO, o dia e os preços se repetem em servidor.js.
     Cada apartamento tem uma planta de fábrica (padrao). Todos abrem para visita: o vago aparece decorado com os móveis do desenho, e 12 são de moradores do jogo (vizinhos.js).
     Comprar (COMPRA, por tipo, mais SOBE% por andar): paga uma vez e não tem mais aluguel. Só quem comprou reforma, isto é, troca a planta: OBRA% do valor da nova, mais a diferença se ela valer mais. Vender devolve a metade, como nos terrenos.
     padrao e as posições dos moradores se repetem em servidor.js (PADRAO, NPCS).
*/
const Aluguel = (() => {
  const UP = Casa.UP, DIA = 864e5, JUROS = 10, TETO = 20, COMPRA = [[4000, 5500, 7000], [10000, 14000]], SOBE = 4, OBRA = 10, PREDIOS = Condominios.PREDIOS, POR = Condominios.POR_ANDAR, TOTAL = Condominios.ANDARES * POR;
  const contratos = [{}, {}], chegaram = [false, false], ouvindo = new Set(), casas = {}; let J = null, G = null, cobrando = null;
  const M = () => Moradia, din = n => Moradia.din(n), predioDe = n => n < 60 ? 0 : 1, posDe = n => n - 20 - predioDe(n) * TOTAL, nDe = (p, i) => 20 + p * TOTAL + i, numero = n => { const i = posDe(n); return (Math.floor(i / POR) + 1) + '' + (i % POR + 1); };
  const agora = () => Date.now(), hoje = () => Math.floor((agora() - 3 * 36e5) / DIA), contrato = n => contratos[predioDe(n)][posDe(n)] || null, meuMesmo = n => !!contrato(n)?.[5], emDia = n => { const e = contrato(n); return !!e && (!!e[5] || e[2] >= hoje()); }, soma = (v, d) => Math.min(TETO * v, Math.ceil(d * (100 + JUROS) / 100) + v),
    deve = n => { const e = contrato(n); return !e || e[5] ? 0 : e[2] >= hoje() ? e[3] : soma(minha(n).preco, e[3]); }, ehApe = n => n > 19 && n < 100;
  const meuN = () => { const eu = M().eu; if (!eu) return 0; for (let p = 0; p < 2; p++) for (const i in contratos[p]) if (contratos[p][i][0] === eu && contrato(nDe(p, +i))) return nDe(p, +i); return 0; };
  const chaveDe = u => 'ape-' + String(u).replace(/[^\w-]/g, '').slice(0, 34);

  /* ---------- the ready-made plans (apartamentos.js) ---------- */
  const PLANTAS = Apartamentos.PLANTAS, TIPOS = Apartamentos.TIPOS, planta = v => PLANTAS[v.ap - 1][v.l] || PLANTAS[v.ap - 1][0], andar = n => Math.floor(posDe(n) / POR),
    // the plan each apartment is built with: three stacks of the building alternate floor by floor. The two top floors of Royal Parc are all large
    PADRAO = [[[0, 1], [2, 3, 4], [5, 6, 7], [3, 4, 2]], [[0, 1, 2], [1, 2, 0], [3, 4, 5], [4, 5, 3]]], padrao = n => { const p = predioDe(n), k = andar(n), j = posDe(n) % POR, l = p && k > 7 && j < 2 ? [[3, 4, 5], [5, 3, 4]][j] : PADRAO[p][j]; return l[k % l.length]; },
    planoDe = n => contrato(n)?.[4] ?? padrao(n), minha = n => PLANTAS[predioDe(n)][planoDe(n)], vizinho = n => contrato(n) ? null : Vizinhos.de(predioDe(n), posDe(n)), vago = n => ehApe(n) && !contrato(n) && !vizinho(n),
    valor = (n, l = planoDe(n)) => Math.round(COMPRA[predioDe(n)][PLANTAS[predioDe(n)][l].tipo] * (100 + SOBE * andar(n)) / 5000) * 50, obra = (n, l) => Math.ceil(valor(n, l) * OBRA / 1000) * 10 + Math.max(0, valor(n, l) - valor(n)),
    titulo = (n, nome) => 'Apartamento ' + numero(n) + (nome ? ', de ' + nome : ', vago'), paisagem = n => [predioDe(n), andar(n), posDe(n) % POR], entrada = n => minha(n).tam[1] - 2, ent = n => minha(n).ent;
  // one button for each plan, under the name of its type. quanto(l) says what each one costs
  const escolhe = (p, atual, f, quanto) => { const s = el('div', '', 'display:grid;gap:12px'); TIPOS[p].forEach((t, i) => { const d = el('div', '', 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px'); PLANTAS[p].forEach((o, l) => { if (o.tipo !== i) return; const c = l === atual ? 'a sua' : din(quanto(l)), b = bt('', () => f(l), 'display:grid;gap:4px;align-content:start;justify-items:start;text-align:left;padding:8px;' + (l === atual ? 'background:#f2b13c' : '')); b.append(Apartamentos.mini(o), el('b', o.nome), el('span', c)); b.setAttribute('aria-pressed', l === atual); b.setAttribute('aria-label', t.nome + ', planta ' + o.nome + ', ' + c); b.dataset.planta = l; d.append(b); }); s.append(el('b', t.nome), d); }); return s; };

  /* ---------- contracts ---------- */
  function chega(p, v) {
    const novo = {}; Object.entries(v?.a && typeof v.a === 'object' ? v.a : {}).forEach(([i, e]) => { if (/^\d{1,2}$/.test(i) && +i < TOTAL && Array.isArray(e) && typeof e[0] === 'string' && e[0] && Number.isFinite(e[2])) novo[+i] = [e[0].slice(0, 80), Array.from(Segura.texto(String(e[1] || ''))).slice(0, 16).join('') || 'alguém', e[2], Number.isFinite(e[3]) ? Math.max(0, Math.round(e[3])) : 0, PLANTAS[p][e[4]] ? e[4] : 0, e[5] === 1 ? 1 : 0]; });
    contratos[p] = novo; chegaram[p] = true; for (const n in casas) if (predioDe(+n) === p && (casas[n] !== quemMora(+n) || M().lote(+n).l !== planoDe(+n))) { mobilia(+n); if (Math.floor(Math.round(J.eu.x) / UP) === 100 + +n) G.vai((100 + +n) * UP + ent(+n), entrada(+n), 'ne', titulo(+n, M().lote(+n).n) + '.'); } M().botao();
  }
  const quemMora = n => contrato(n)?.[0] || (vizinho(n) ? 'm:' + vizinho(n).id : 'vago');
  // furniture of the drawing, for the homes nobody rented: a decorated flat when vacant, with a touch of the owner when it is of a neighbour
  const pronta = (n, z) => minha(n).sugestao.map(([m, x, y, g]) => [z?.sofa && m === 'sofa1' ? z.sofa : m, x, y, g, 0]).concat((z?.mais || []).map(q => [...q, 0]));
  const mobilia = n => { const e = contrato(n), z = vizinho(n), u = casas[n] = quemMora(n), v = e && J.nuvem.ler(chaveDe(u)); M().ape.monta(n, e ? { u, n: e[1], m: v?.m, l: e[4], cor: { i: v?.i, f: v?.f } } : { u, n: z?.nome || '', m: pronta(n, z), l: padrao(n), cor: z ? { i: z.cor.i, f: M().CORES.f[z.cor.f] } : {} }); };
  // the neighbour at home: walks from room to room, stopping where there is space. Asked by jogo.js once the furniture is on the map
  function gente(n) {
    const z = vizinho(n), o = minha(n), X = (100 + n) * UP; if (!z) return []; const casa = [ent(n), entrada(n)], pode = (a, b) => Casa.path(X + casa[0], casa[1], [[X + a, b]])?.length, rota = [[...casa, 9, 'ne']];
    o.g.comodos(o.p).lista.filter(q => /^(sala|quarto|varanda|cozinha)$/.test(q.tipo) && q.casas.length > 11).slice(0, 5).forEach((q, i) => { const c = q.casas.filter(([a, b]) => b < o.tam[1] - 1 && (a !== casa[0] || b !== casa[1])).sort((s, t) => Math.hypot(s[0] - q.meio[0], s[1] - q.meio[1]) - Math.hypot(t[0] - q.meio[0], t[1] - q.meio[1])).find(([a, b]) => pode(a, b)); if (c) rota.push([...c, 22 + i * 5, ['sw', 'se', 's', 'sw', 'se'][i]]); });
    return rota.length < 2 ? [] : [{ id: 'ap-' + z.id, nome: z.nome, look: { ...z.look }, falas: z.falas, rota }];
  }
  // builds the inside of an apartment the first time somebody goes there; from then on it follows every change
  const espera = (f, ms) => new Promise(ok => { const t = agora(), v = () => f() || agora() - t > ms ? ok(f()) : setTimeout(v, 60); v(); });
  async function abre(n) {
    if (!ehApe(n) || !await espera(() => chegaram[predioDe(n)], 3000)) return false; const e = contrato(n), u = quemMora(n), k = chaveDe(u); if (casas[n] === u) return true; if (!e) { mobilia(n); return true; }
    if (!ouvindo.has(k + n)) { ouvindo.add(k + n); J.nuvem.aoMudar(k, () => { if (casas[n] === u) mobilia(n); }); } await espera(() => J.nuvem.ler(k), 1500); if (contrato(n)?.[0] !== u) return false; mobilia(n); return true;
  }
  const SITE = () => !!window.claude?.site, ERRO = { sessao: 'Entre na sua conta para alugar.', ocupado: 'Alguém alugou este apartamento um instante antes. Suas moedas voltaram.', 'ja-tem': 'Você já tem um apartamento. Devolva o seu antes de mudar.', pago: 'O aluguel de hoje já está pago.', deve: 'Quite o aluguel antes.', fora: 'Este apartamento não é mais seu.', aluguel: 'Só quem comprou pode trocar a planta.' };
  // changes a contract. On the site the server decides; elsewhere the newest version wins, and is read again to be sure
  async function pede(f, n, { quieto, l = 0 } = {}) {
    const p = predioDe(n), i = posDe(n), eu = M().eu;
    if (SITE()) { const r = await window.claude.conta.ape(f, p, i, { n: J.eu.name, l }); if (r.erro) { if (!quieto) J.diz(ERRO[r.erro] || 'Não deu certo agora. Tente de novo.'); return false; } chega(p, r.v); return true; }
    const a = { ...contratos[p] }, e = contrato(n); if (f === 'aluga' || f === 'compra' && e?.[0] !== eu) { if (e || vizinho(n)) { J.diz(ERRO.ocupado); return false; } if (meuN()) { J.diz(ERRO['ja-tem']); return false; } a[i] = [eu, J.eu.name, hoje(), 0, l, f === 'compra' ? 1 : 0]; }
    else { if (e?.[0] !== eu) { J.diz(ERRO.fora); return false; } if (f === 'sai') { if (e[3]) { J.diz(ERRO.deve); return false; } delete a[i]; } else if (f === 'compra') { if (deve(n) || e[5]) { J.diz(e[5] ? 'Este apartamento já é seu.' : 'Quite o aluguel antes de comprar.'); return false; } a[i] = [...e.slice(0, 5), 1]; } else if (f === 'planta') { if (!e[5]) { J.diz(ERRO.aluguel); return false; } a[i] = [...e.slice(0, 4), l, 1]; } else { if (e[5]) return false; if (e[2] >= hoje() && (f === 'deve' || !e[3])) return false; a[i] = [eu, J.eu.name, hoje(), f === 'deve' ? soma(minha(n).preco, e[3]) : 0, e[4], 0]; } }
    chega(p, { a }); await J.nuvem.gravar('predio-' + p, { a }); if ((f === 'aluga' || f === 'compra') && !e) { await new Promise(ok => setTimeout(ok, 1500)); if (contrato(n)?.[0] !== eu) { J.diz(ERRO.ocupado); return false; } } return true;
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
    const meu = contrato(n)?.[0] === M().eu; if (!await abre(n)) return J.diz('O elevador parou. Tente de novo.');
    [0, .12, .24].forEach((t, i) => J.bip(520 + i * 130, .1, 'triangle', .05, t)); G.vai((100 + n) * UP + ent(n), entrada(n), 'ne', meu ? 'Lar, doce lar!' : vago(n) ? titulo(n) + '. Pode olhar tudo!' : titulo(n, M().lote(n).n) + '.');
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
  // an apartment nobody lives in: the drawing, the prices, and the three things to do there
  function ficha(n) {
    if (!vago(n)) return vai(n); const p = predioDe(n), o = PREDIOS[p], q = minha(n), l = padrao(n), box = el('div', '', 'display:grid;gap:12px;max-width:520px'), fecha = J.painel('Apartamento ' + numero(n) + ', ' + o.nome, box), aqui = Math.floor(Math.round(J.eu.x) / UP) === 100 + n; let ocupado = false;
    const faz = async (f, preco, t, conta) => {
      if (ocupado) return; if (!M().eu) { fecha(); return M().pergunta('Morar aqui é para quem tem conta', 'O contrato fica no nome da sua conta. Crie uma, é só um usuário e um PIN, e volte aqui.', 'Criar ou entrar', () => window.claude.conta.abre()); }
      if (meuN()) return J.diz('Você já mora no ' + numero(meuN()) + ' do ' + PREDIOS[predioDe(meuN())].nome + '. ' + (meuMesmo(meuN()) ? 'Venda' : 'Devolva') + ' o seu antes de mudar: os móveis vão junto.');
      ocupado = true; const ok = await M().cobra(preco, () => pede(f, n, { l })); ocupado = false; if (!ok) return; fecha(); J.anuncia(t); J.conta(conta); if (await abre(n)) await arranja(n); await vai(n);
    };
    box.append(Apartamentos.mini(q), p_('Planta ' + q.nome + ', ' + TIPOS[p][q.tipo].nome + ', no ' + (andar(n) + 1) + 'º andar. Já vêm prontos a cozinha, os banheiros e a área de serviço. Os outros móveis são só decoração da visita.'));
    if (!aqui) box.append(bt('Visitar', () => { fecha(); vai(n); }, AMARELO));
    box.append(bt('Alugar por ' + din(q.preco) + ' por dia', () => faz('aluga', q.preco, 'Aluguei um apartamento!', 'aluguel'), ESCURO), p_('Só nos dias em que você jogar, e o de hoje é pago agora. Se faltar moeda, o dia vira dívida com ' + JUROS + '% de juros por dia jogado. A planta fica como está.'),
      bt('Comprar por ' + din(valor(n)), () => { fecha(); M().pergunta('Comprar o ' + numero(n) + '?', 'Custa ' + din(valor(n)) + ', e você tem ' + din(J.moedas) + '. Paga uma vez só, sem aluguel.', 'Comprar', () => faz('compra', valor(n), 'Comprei um apartamento!', 'compra')); }, ESCURO), p_('Paga uma vez e é seu, sem aluguel. Dá para reformar e trocar para outra planta do prédio. Quanto mais alto o andar, maior o preço.'));
  }
  // buying the one I already rent: same plan, same furniture, no more rent
  const compraMeu = n => { if (deve(n)) return J.diz('Quite o aluguel antes de comprar.'); M().pergunta('Comprar o ' + numero(n) + '?', 'Custa ' + din(valor(n)) + ', e você tem ' + din(J.moedas) + '. O aluguel acaba e nada sai do lugar.', 'Comprar', async () => { if (await M().cobra(valor(n), () => pede('compra', n, { l: planoDe(n) }))) { J.anuncia('Comprei o meu apartamento!'); J.conta('compra'); } }); };
  // only who bought changes the plan
  async function reforma(n, l) { if (!await M().cobra(obra(n, l), () => pede('planta', n, { l }))) return false; await arranja(n); return true; }
  // after a move, what does not fit goes back to the list
  async function arranja(n) { const q = await M().ape.arranja(n); if (q > 0) J.diz(q === 1 ? 'Um móvel não coube e voltou para a sua lista.' : q + ' móveis não couberam e voltaram para a sua lista.'); return q >= 0; }
  const faixa = p => { const v = Array.from({ length: TOTAL }, (_, i) => nDe(p, i)).filter(vago).map(n => valor(n)); return v.length ? 'Para comprar, de ' + din(Math.min(...v)) + ' a ' + din(Math.max(...v)) + ': sobe com o andar.' : ''; };
  const resumo = p => 'Aluguel por dia jogado: ' + TIPOS[p].map(t => t.nome + ', ' + din(t.preco)).join('; ') + '. ' + faixa(p);
  function andares(p) {
    const o = PREDIOS[p], box = el('div', '', 'display:grid;gap:8px;max-width:640px'), meu = meuN(), fecha = J.painel(o.nome, box), vagos = Array.from({ length: TOTAL }, (_, i) => nDe(p, i)).filter(vago).length;
    box.append(p_(resumo(p) + ' ' + (vagos ? vagos + (vagos === 1 ? ' vago.' : ' vagos.') : 'Nenhum vago agora.') + ' Toque em qualquer um para visitar.')); if (meu) box.append(bt(predioDe(meu) === p ? 'Ir para o meu, ' + numero(meu) : 'Você mora no ' + PREDIOS[predioDe(meu)].nome + ', ' + numero(meu), () => { fecha(); predioDe(meu) === p ? vai(meu) : painel(); }, AMARELO));
    for (let k = Condominios.ANDARES - 1; k >= 0; k--) { const l = el('div', '', 'display:grid;grid-template-columns:34px repeat(4,minmax(0,1fr));gap:6px;align-items:stretch'), t = el('b', (k + 1) + 'º', 'align-self:center'); l.append(t);
      for (let j = 0; j < POR; j++) { const n = nDe(p, k * POR + j), livre = vago(n), nome = contrato(n)?.[1] || vizinho(n)?.nome, b = bt('', () => { fecha(); livre ? ficha(n) : vai(n); }, 'display:grid;gap:0;padding:4px 6px;line-height:1.2;min-width:0;' + (n === meu ? AMARELO : livre ? 'background:#dff0dc' : 'background:#d9d2c4')); b.append(el('b', numero(n)), el('span', livre ? din(valor(n)) : n === meu ? 'meu' : nome, 'font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap')); b.setAttribute('aria-label', 'Apartamento ' + numero(n) + ', ' + (livre ? 'vago, ' + din(valor(n)) + ' para comprar' : 'de ' + nome)); l.append(b); } box.append(l); }
  }
  // my apartment; standing in a vacant one, that one
  function painel(la) {
    if (la && vago(la)) return ficha(la); const n = meuN(); if (!n) return J.diz('Você ainda não tem apartamento. Os prédios ficam na Avenida dos Ipês e atrás da pracinha.'); const p = predioDe(n), o = PREDIOS[p], box = el('div', '', 'display:grid;gap:14px;max-width:520px'), fecha = J.painel('Apartamento ' + numero(n) + ', ' + o.nome, box);
    const secao = (t, ...l) => { const s = el('section', '', 'display:grid;gap:8px'); s.append(el('h3', t, 'margin:0;font-size:18px'), ...l); return s; };
    (function pinta() {
      const e = contrato(n); if (!e) return fecha(); const v = deve(n), dono = meuMesmo(n), aqui = Math.floor(Math.round(J.eu.x) / UP) === 100 + n, q = M().lote(n), metade = Math.floor(valor(n) / 2); box.replaceChildren();
      if (dono) box.append(p_('Este apartamento é seu, sem aluguel. Vale ' + din(valor(n)) + '.'));
      else { box.append(secao('Aluguel', p_(v ? 'Você deve ' + din(v) + ' e tem ' + din(J.moedas) + '. A dívida cresce ' + JUROS + '% a cada dia em que você joga, até ' + din(TETO * minha(n).preco) + '. O apartamento continua seu.' : 'Tudo pago. São ' + din(minha(n).preco) + ' por dia, só nos dias em que você jogar.'), ...(v ? [bt('Pagar ' + din(v), async () => { if (J.moedas < v) return J.diz('Faltam ' + din(v - J.moedas) + '. Um turno de trabalho ajuda!'); if (!await cobraHoje()) J.diz('Não deu certo agora. Tente de novo.'); if (box.isConnected) pinta(); }, (J.moedas < v ? 'opacity:.6;' : '') + ESCURO)] : [])));
        box.append(secao('Comprar', p_('Quem compra não paga mais aluguel e pode reformar, trocando para outra planta do prédio.'), bt('Comprar por ' + din(valor(n)), () => { fecha(); compraMeu(n); }, ESCURO))); }
      box.append(secao('Móveis', p_('O que você comprou na Topstop e na MeloyRerlin entra aqui.'), aqui ? bt('Arrumar os móveis', () => { fecha(); M().arruma(n); }, AMARELO) : bt('Ir para o meu apartamento', () => { fecha(); vai(n); }, AMARELO)));
      if (!aqui) box.append(p_('Para mudar as cores' + (dono ? ' e a planta' : '') + ', entre no apartamento.')); else {
        const s = secao('Cores'), linha = (t, k) => { const d = el('div', '', 'display:flex;flex-wrap:wrap;gap:6px;align-items:center'); d.append(el('span', t, 'flex:0 0 72px')); M().CORES[k].forEach(c => { const b = bt('', async () => { if (await M().grava(n, o => { o.cor[k] = c; })) pinta(); }, `width:34px;min-height:34px;padding:0;background:${c};` + (q.cor[k] === c ? 'box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px #1d2130' : '')); b.setAttribute('aria-label', t + ' ' + c); b.setAttribute('aria-pressed', q.cor[k] === c); d.append(b); }); s.append(d); }; linha('Parede', 'i'); linha('Piso', 'f'); box.append(s);
        if (dono) box.append(secao('Reformar', p_('Escolha outra planta do prédio. A obra custa ' + OBRA + '% do valor da nova, mais a diferença se ela valer mais. Os móveis do desenho são só sugestão, e o que não couber volta para a sua lista.'), escolhe(p, e[4], l => { if (l === e[4]) return; fecha(); M().pergunta('Reformar para ' + PLANTAS[p][l].nome + '?', 'A obra custa ' + din(obra(n, l)) + ', e você tem ' + din(J.moedas) + '.', 'Reformar', async () => { if (await reforma(n, l)) G.vai((100 + n) * UP + ent(n), entrada(n), 'ne', 'Planta nova: ' + PLANTAS[p][l].nome + '.'); }); }, l => obra(n, l))));
      }
      box.append(secao('Mudança', dono ? bt('Vender o apartamento', () => { fecha(); M().pergunta('Vender o ' + numero(n) + '?', 'Você recebe ' + din(metade) + ', a metade do valor. Os móveis ficam guardados e aparecem no seu próximo apartamento.', 'Vender', async () => { if (await pede('sai', n)) { J.devolve(metade); J.diz('Apartamento vendido por ' + din(metade) + '. Seus móveis ficam guardados.'); } }); })
        : bt('Devolver o apartamento', () => { fecha(); M().pergunta('Devolver o ' + numero(n) + '?', 'O apartamento volta a ficar vago na hora. O aluguel de hoje não volta. Os móveis ficam guardados e aparecem no próximo apartamento que você tiver.', 'Devolver', async () => { if (await pede('sai', n)) J.diz('Apartamento devolvido. Seus móveis ficam guardados.'); }); })));
    })();
  }
  const elevador = p => { const m = meuN(); return [...(m && predioDe(m) === p ? [['Ir para o meu, ' + numero(m), () => vai(m)]] : []), ['Escolher o andar', () => andares(p)], ...(p ? Condominios.LAZER.map(([i, , nome, x, y, t]) => [nome, () => G.vai(i * UP + x, y, 's', t)]) : [])]; };
  const portaria = p => [['Quanto custa?', () => J.painel(PREDIOS[p].nome, p_(resumo(p)))], ['Ver os apartamentos', () => andares(p)], ...(meuN() ? [['Meu contrato', painel]] : [])];
  function liga(j, g) { J = j; G = g; [0, 1].forEach(p => J.nuvem.aoMudar('predio-' + p, v => chega(p, v))); setTimeout(() => { chegaram[0] = chegaram[1] = true; }, 2500); setTimeout(cobraHoje, 7000); setInterval(cobraHoje, 3e4); }
  return { andar, padrao, vago, titulo, paisagem, gente, valor, obra, ficha, meuMesmo, liga, elevador, portaria, andares, painel, abre, guarda, vai, porta, chegadaEm, paiDe, saguao, meuN, numero, contrato, emDia, predioDe, ehApe, MAIOR: Apartamentos.MAIOR, PLANTAS, planta, deve };
})();
