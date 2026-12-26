/* As casas prontas do condomínio Hanami (Terras.LOTES 1 a 4), para visitar, alugar ou comprar. Os lotes 5 a 9 são os terrenos livres para construir.
     Uma casa só aparece enquanto o lote não tem dono. Quem já tinha terreno ou obra em um lote de 1 a 4 continua com o que é seu, e a casa pronta não existe ali.
     Hanami.casa(n)     a casa pronta do lote n, ou undefined: { nome, tipo, sobre, aluguel, lote, kit, jardim, plantas }
     Hanami.vaga(n)     o lote como moradia.js espera, com vaga: true e a casa decorada, para visitar
     Hanami.comprada(n) o que entra no lote de quem compra: a casa inteira, com os móveis
     Hanami.alugada(n)  o que entra no lote de quem aluga: a casa só com o kit (cozinha, banheiros e serviço), que é da casa e não sai do lugar
     Hanami.preco(n)    a soma do que custaria fazer igual: terreno, obra, planta, fachada, móveis e jardim
     O aluguel por dia se repete em ALUGUEIS, site/servidor.js.
     Cada planta é escrita em retângulos na grade de 16 x 12 de planta.js: c, cômodos [tipo, x, y, largura, fundo] (o que sobra é a sala); k, o piso frio da cozinha aberta;
     d, portas [eixo, linha, lugar]; a, vãos sem parede [eixo, linha, lugar, quantos]; x, o kit [móvel, x, y, giro]; m, os outros móveis.
     Referências: casas à venda e para alugar no Porto Madero e no Porto Unique, em Dourados: três suítes atrás de um hall, cozinha gourmet aberta para a sala, lavabo, piscina. */
const Hanami = (() => {
  const L = 16, F = 12, { borda } = Planta, TIPO = { suite: 'quarto', lavabo: 'banheiro', hall: 'corredor', servico: 'lavanderia', intima: 'sala' }, FRIO = { banheiro: 1, cozinha: 1, lavanderia: 1 };
  const banho = (x, y) => [['chuveiro', x, y], ['vasoS', x + 1, y], ['piaB', x + 2, y]], banhoV = (x, y) => [['chuveiro', x, y], ['vasoS', x, y + 1, 1], ['piaB', x, y + 2, 1]], lavabo = (x, y) => [['vasoS', x, y], ['piaB', x + 1, y]], cozinha = (x, y) => [['geladeira', x, y], ['pia', x + 2, y], ['fogao', x + 4, y]];
  const jantar = (x, y, c = 'cad0') => [['mesaL', x, y], [c, x, y - 1], [c, x + 2, y - 1], [c, x, y + 2], [c, x + 2, y + 2]];
  const CASAS = {
    1: { nome: 'Casa Ume', tipo: 'Térrea, 3 suítes', sobre: 'Térrea compacta, com três suítes, lavabo e cozinha aberta para a sala. Tem garagem coberta.', aluguel: 120, lote: { s: 0, p: 0, r: 3, cor: { p: '#fffaf0', t: '#5b6474', d: '#7a4630', i: '#efe4d0', f: '#d9d2c4' }, f: [4, 2, '1100000101001010000000000', 2, 3, 0, 4, 1, 0] },
      plantas: [{ c: [['lavabo', 0, 10, 3, 2], ['banheiro', 6, 0, 2, 5], ['suite', 8, 0, 8, 5], ['hall', 6, 5, 10, 1], ['suite', 6, 6, 5, 4], ['banheiro', 6, 10, 5, 2], ['suite', 11, 6, 5, 4], ['banheiro', 11, 10, 5, 2]], k: [0, 0, 2, 7],
        d: [['X', 3, 11], ['X', 8, 4], ['Y', 5, 14], ['Y', 6, 6], ['Y', 10, 6], ['Y', 6, 11], ['Y', 10, 11]], a: [['X', 6, 5, 1]], x: [['geladeira', 0, 0, 1], ['pia', 0, 2, 1], ['fogao', 0, 4, 1], ...lavabo(0, 10), ...banhoV(6, 0), ...banho(7, 10), ...banho(12, 10)],
        m: [...jantar(3, 1), ['sofa3', 1, 7, 1], ['tv', 5, 6, 3], ['camaS', 9, 0, 0], ['armario', 15, 0, 2], ['cama2', 8, 6, 0], ['camaM', 13, 6, 0], ['plantona', 5, 9, 0]] }], jardim: [['arv4', 0, 0, 0], ['arv4', 1, 4, 0], ['flor0', 5, 8, 0], ['flor2', 7, 8, 0], ['arbusto', 4, 10, 0], ['arbusto', 6, 10, 0]] },
    2: { nome: 'Casa Momiji', tipo: 'Térrea, 3 suítes e piscina', sobre: 'Térrea larga, com a cozinha gourmet no meio da sala, três suítes atrás do hall, lavabo e piscina.', aluguel: 160, lote: { s: 0, p: 2, r: 2, cor: { p: '#f3e8d2', t: '#7a4c33', d: '#7a4630', i: '#f3e2ab', f: '#c4916a' }, f: [3, 1, '1100011011011010000000000', 2, 1, 0, 1, 1, 1] },
      plantas: [{ c: [['suite', 0, 0, 6, 5], ['banheiro', 6, 0, 2, 5], ['banheiro', 8, 0, 2, 5], ['suite', 10, 0, 6, 5], ['hall', 2, 5, 14, 1], ['suite', 10, 6, 6, 4], ['banheiro', 10, 10, 6, 2], ['lavabo', 7, 10, 3, 2]], k: [2, 6, 8, 2],
        d: [['X', 6, 4], ['X', 10, 4], ['Y', 5, 5], ['Y', 5, 14], ['Y', 6, 10], ['Y', 10, 10], ['X', 7, 11]], a: [['X', 2, 5, 1]], x: [...cozinha(3, 6), ...banhoV(6, 0), ...banhoV(8, 0), ...banho(12, 10), ...lavabo(7, 10)],
        m: [['camaS', 0, 0, 0], ['armario', 5, 0, 2], ['camaS', 10, 0, 0], ['armario', 15, 0, 2], ['camaS', 11, 6, 0], ['armario', 15, 6, 2], ['tv', 0, 8, 1], ['sofa2', 3, 8, 3], ['mesaJ', 7, 8, 0], ['cad0', 6, 8, 0], ['cad0', 9, 8, 0], ['plantona', 0, 6, 0]] }], jardim: [['arv4', 0, 0, 0], ['arv4', 0, 4, 0], ['flor0', 0, 7, 0], ['flor0', 0, 8, 0], ['espreg', 2, 8, 0], ['arbusto', 0, 10, 0], ['arbusto', 1, 10, 0]] },
    3: { nome: 'Casa Sakura', tipo: 'Sobrado, 4 quartos e piscina', sobre: 'Sobrado com suíte no térreo, cozinha com área de serviço, sala íntima e a suíte principal com closet no andar de cima. Tem piscina.', aluguel: 210, lote: { s: 7, p: 2, r: 3, cor: { p: '#fffaf0', t: '#5b6474', d: '#7a4630', i: '#f2d9d4', f: '#d9d2c4' }, f: [2, 2, '1000011011011011001110011', 2, 4, 4, 1, 1, 0] },
      plantas: [{ c: [['cozinha', 6, 0, 7, 4], ['servico', 13, 0, 3, 4], ['hall', 10, 4, 3, 2], ['lavabo', 13, 4, 3, 2], ['suite', 10, 6, 6, 4], ['banheiro', 10, 10, 6, 2]],
        d: [['X', 13, 3], ['X', 13, 5], ['Y', 6, 10], ['Y', 10, 10]], a: [['Y', 4, 7, 3], ['X', 10, 4, 2]], x: [...cozinha(6, 0), ['tanque', 13, 0], ['lavadora', 15, 1], ...lavabo(13, 4), ...banho(12, 10)],
        m: [...jantar(3, 1), ['camaS', 11, 6, 0], ['armario', 15, 6, 2], ['tv', 0, 7, 1], ['sofa0', 4, 7, 3], ['polt0', 2, 10, 0], ['plantona', 9, 11, 0], ['qua1', 3, 0, 0]] },
      { c: [['suite', 6, 0, 6, 6], ['closet', 12, 0, 4, 3], ['banheiro', 12, 3, 4, 3], ['hall', 6, 6, 10, 1], ['suite', 0, 7, 5, 5], ['banheiro', 5, 7, 2, 5], ['banheiro', 7, 7, 2, 5], ['suite', 9, 7, 7, 5]],
        d: [['X', 12, 1], ['X', 12, 5], ['Y', 6, 8], ['Y', 7, 4], ['X', 5, 11], ['X', 9, 11], ['Y', 7, 9]], a: [['X', 6, 6, 1]], x: [...banho(12, 3), ...banhoV(5, 7), ...banhoV(7, 7)],
        m: [['camaS', 7, 0, 0], ['armario', 12, 0, 1], ['tv', 2, 1, 1], ['sofa0', 5, 1, 3], ['camaS', 0, 7, 0], ['camaS', 10, 7, 0], ['armario', 15, 7, 2], ['plantona', 0, 6, 0]] }], jardim: [['arv4', 0, 0, 0], ['arv4', 0, 4, 0], ['flor2', 0, 7, 0], ['espreg', 2, 8, 0], ['arbusto', 0, 10, 0], ['arbusto', 1, 10, 0]] },
    4: { nome: 'Casa Kaede', tipo: 'Sobrado, 4 quartos e escritório', sobre: 'O maior de todos: duas salas, piano, escritório e, em cima, suíte com banheira e closet e duas suítes que dividem o banheiro. Tem piscina e garagem para o carro.', aluguel: 260, lote: { s: 7, p: 2, r: 3, cor: { p: '#565b66', t: '#5b6474', d: '#23262e', i: '#cfe0dc', f: '#8d5f40' }, f: [4, 1, '1100001110111111001110011', 2, 4, 2, 1, 0, 1] },
      plantas: [{ c: [['escritorio', 11, 0, 5, 4], ['lavabo', 13, 4, 3, 2], ['cozinha', 8, 6, 8, 4], ['servico', 8, 10, 8, 2]],
        d: [['X', 11, 3], ['X', 13, 5], ['Y', 10, 15]], a: [['X', 8, 7, 3]], x: [...lavabo(13, 4), ...cozinha(9, 6), ['tanque', 8, 10], ['lavadora', 11, 10]],
        m: [...jantar(4, 1, 'cad2'), ['piano', 8, 0, 0], ['mesaE', 12, 0, 0], ['polt1', 12, 1, 0], ['estante', 15, 0, 2], ['tv', 0, 7, 1], ['sofa1', 4, 7, 3], ['polt1', 2, 10, 0], ['plantona', 7, 11, 0], ['mesaJ', 10, 8, 0], ['cad2', 9, 8, 0], ['cad2', 12, 8, 0]] },
      { c: [['banheiro', 5, 0, 3, 6], ['suite', 8, 0, 5, 6], ['closet', 13, 0, 3, 6], ['hall', 5, 6, 11, 1], ['suite', 0, 7, 5, 5], ['banheiro', 5, 7, 2, 5], ['suite', 7, 7, 5, 5], ['quarto', 12, 7, 4, 5]],
        d: [['X', 8, 4], ['X', 13, 4], ['Y', 6, 12], ['Y', 7, 4], ['X', 5, 11], ['X', 7, 11], ['Y', 7, 7], ['Y', 7, 12]], a: [['X', 5, 6, 1]], x: [['banheira', 5, 0], ['vasoS', 5, 2, 1], ['piaB', 5, 3, 1], ['chuveiro', 5, 5], ...banhoV(5, 7)],
        m: [['camaS', 8, 0, 0], ['armario', 15, 0, 2], ['tv', 2, 1, 1], ['sofa1', 4, 1, 3], ['camaS', 0, 7, 0], ['camaS', 8, 7, 0], ['cama2', 13, 7, 0], ['plantona', 0, 6, 0]] }], jardim: [['arv4', 0, 0, 0], ['arv4', 0, 4, 0], ['flor2', 2, 6, 0], ['espreg', 3, 8, 0], ['poste', 9, 6, 0]] }
  };

  function abre({ c, k, d, a = [], x, m }, andar) {
    const e = Array(Planta.DENTRO + L + F).fill(0), TK = c.map(q => TIPO[q[0]] || q[0]), qual = (a, b) => c.findIndex(([, X, Y, w, h]) => a >= X && a < X + w && b >= Y && b < Y + h), frio = (a, b) => { const q = qual(a, b); return q >= 0 ? !!FRIO[TK[q]] : !!k && a >= k[0] && a < k[0] + k[2] && b >= k[1] && b < k[1] + k[3]; };
    const alto = [...x, ...m.filter(q => /^(armario|estante|qua)/.test(q[0]))].map(([q, X, Y, s = 0]) => [X, Y, ...Moveis.medidas(q, s)]), livre = (a, b) => !alto.some(([X, Y, w, h]) => a >= X && a < X + w && b >= Y && b < Y + h) && !frio(a, b) && !(andar && a < 2 && b < 4);
    for (let b = 0; b < F; b++) for (let a = 0; a < L; a++) { if (a && qual(a, b) !== qual(a - 1, b)) e[borda('X', a, b)] = 1; if (b && qual(a, b) !== qual(a, b - 1)) e[borda('Y', b, a)] = 1; }
    d.forEach(([ax, l, t]) => { e[borda(ax, l, t)] = 2; }); a.forEach(([ax, l, t, n]) => { for (let i = 0; i < n; i++) e[borda(ax, l, t + i)] = 0; });
    // up to three panes in the middle of each stretch of outer wall, as in the apartments
    [['Y', L, s => [s, 0]], ['X', F, s => [0, s]]].forEach(([ax, n, em]) => { for (let a = 0; a < n;) { const q = qual(...em(a)); let b = a; while (b < n && qual(...em(b)) === q) b++; const l = []; for (let s = a + 1; s < b - 1; s++) if (livre(...em(s))) l.push(s); const s = Math.max(0, Math.floor((l.length - 3) / 2)); l.slice(s, s + 3).forEach(u => { e[borda(ax, 0, u)] = 1; }); a = b; } });
    const p = { e, z: [...(andar ? [[0, 5, 'sala']] : [[4, 10, 'sala']]), ...c.map(([, a, b], i) => [a, b, TK[i]])] };
    return { tam: [L, F], ent: andar ? -99 : 4, g: Planta, p, frio, varanda: () => false, comodos: c.map(q => q[0] === 'intima' ? ['sala', ...q.slice(1)] : q), kit: k, fixos: x.map(q => [...q.slice(0, 3), q[3] || 0]), sugestao: m.map(q => [...q.slice(0, 3), q[3] || 0]) };
  }
  Object.values(CASAS).forEach(o => { const abertas = o.plantas.map(abre); o.abertas = abertas; o.a = [0, 1].map(i => abertas[i] ? Planta.escreve(abertas[i].p) : null); o.kit = abertas.flatMap((q, i) => q.fixos.map(m => [...m, i])); o.soltos = abertas.flatMap((q, i) => q.sugestao.map(m => [...m, i])); });

  const base = o => JSON.parse(JSON.stringify({ c: 7, ...o.lote, k: null, a: o.a })), copia = v => JSON.parse(JSON.stringify(v));
  const vaga = n => { const o = CASAS[n]; return { u: '', n: o.nome, vaga: true, ...base(o), m: copia([...o.kit, ...o.soltos]), j: copia(o.jardim) }; };
  const comprada = n => { const { u, n: nome, vaga: q, ...v } = vaga(n); return v; }, alugada = n => ({ ...comprada(n), m: [], j: [] });
  const soma = l => l.reduce((a, b) => a + b, 0), precos = {};
  const preco = n => precos[n] ||= (() => { const o = CASAS[n], P = Moradia.PRECOS, v = o.lote; return Math.round((P.terreno + soma(P.casa) + soma(P.cima.slice(0, v.s)) + soma(P.piscina.slice(0, v.p)) + soma(o.abertas.map(q => Planta.custo(Planta.PADRAO, q.p).total)) + Fachada.custo(Fachada.PADRAO, Fachada.abre(v.f), v.s > 0, 1, v.r).total + soma([...o.kit, ...o.soltos, ...o.jardim].map(q => Moveis.CAT[q[0]].preco))) / 100) * 100; })();
  // the drawing of a floor, for the panel of the house
  const desenho = (n, i) => { const c = Apartamentos.mini(CASAS[n].abertas[i]); if (CASAS[n].abertas[1]) { const g = c.getContext('2d'); g.fillStyle = '#d9b88c'; g.fillRect(2, 2, 30, 62); g.fillStyle = '#5d6473'; for (let y = 8; y < 64; y += 8) g.fillRect(2, y, 30, 1); g.fillRect(31, 2, 1, 62); } c.style.maxWidth = '360px'; return c; };
  return { CASAS, casa: n => CASAS[n], vaga, comprada, alugada, preco, desenho };
})();
