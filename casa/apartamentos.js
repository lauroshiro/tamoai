/* As plantas dos apartamentos para alugar (aluguel.js): prontas, sem criar cômodo. Quem mora escolhe uma e muda só móveis e cores.
     TIPOS[prédio]    [{ nome, preco }], o aluguel por dia jogado. A lista de preços por planta se repete em DIARIAS, site/servidor.js
     PLANTAS[prédio]  [{ nome, tipo, preco, tam, g, p, fixos, comodo }], na ordem guardada no contrato: planta nova vai no fim
       tam   [largura, fundo]; g, a grade de planta.js nesse tamanho; p, a planta aberta { e, z }; fixos, o que já vem no apartamento
     Cada planta é escrita em retângulos: c, cômodos [tipo, x, y, largura, fundo] (o que sobra é a sala); d, portas [eixo, linha, lugar];
     x, peças fixas [móvel, x, y]. As paredes entre cômodos e as janelas de fora saem sozinhas. A entrada fica sempre em x = 4 e 5, embaixo. */
const Apartamentos = (() => {
  const TIPOS = [
    [{ nome: '1 quarto', preco: 30 }, { nome: '1 suíte e 1 quarto', preco: 40 }, { nome: '1 suíte e 2 quartos', preco: 50 }],
    [{ nome: '1 suíte e 2 quartos', preco: 70 }, { nome: '3 suítes', preco: 100 }]
  ];
  const TAM = [[[11, 9], [14, 10], [16, 11]], [[18, 13], [20, 14]]], MAIOR = [20, 14];
  // shower and toilet; the big bathrooms also bring a sink
  const wc = (x, y) => [['chuveiro', x, y], ['vasoS', x + 1, y]], banho = (x, y) => [...wc(x, y), ['piaB', x + 2, y]], cozinha = (x, y) => [['pia', x, y], ['fogao', x + 2, y]];
  const FRIO = { banheiro: 1, cozinha: 1 }, OPCOES = [[
    ['Clássica', 0, { c: [['quarto', 0, 0, 5, 5], ['banheiro', 8, 0, 3, 3]], d: [['X', 5, 3], ['Y', 3, 9]], x: [['pia', 5, 0], ...wc(8, 0)] }],
    ['Sala na janela', 0, { c: [['banheiro', 0, 0, 3, 3], ['quarto', 6, 0, 5, 5]], d: [['Y', 3, 2], ['X', 6, 4]], x: [...wc(0, 0), ['pia', 3, 0]] }],
    ['Lado a lado', 1, { c: [['suite', 0, 0, 5, 5], ['banheiro', 5, 0, 2, 5], ['banheiro', 7, 0, 2, 5], ['quarto', 9, 0, 5, 5]], d: [['X', 5, 4], ['Y', 5, 4], ['Y', 5, 8], ['Y', 5, 9]], x: [...wc(5, 0), ...wc(7, 0), ['pia', 11, 5]] }],
    ['Quartos à direita', 1, { c: [['banheiro', 0, 0, 3, 3], ['banheiro', 6, 0, 3, 3], ['suite', 9, 0, 5, 5], ['quarto', 9, 5, 5, 5]], d: [['Y', 3, 2], ['X', 9, 2], ['X', 9, 4], ['X', 9, 5]], x: [...wc(0, 0), ['pia', 3, 0], ...wc(6, 0)] }],
    ['Um de cada lado', 1, { c: [['banheiro', 0, 0, 5, 2], ['suite', 0, 2, 5, 5], ['quarto', 9, 0, 5, 5], ['banheiro', 11, 5, 3, 3]], d: [['Y', 2, 4], ['X', 5, 6], ['X', 9, 4], ['X', 11, 7]], x: [...banho(0, 0), ['pia', 5, 0], ...wc(11, 5)] }],
    ['Três no fundo', 2, { c: [['suite', 0, 0, 5, 5], ['banheiro', 5, 0, 2, 5], ['quarto', 7, 0, 4, 5], ['quarto', 11, 0, 5, 5], ['banheiro', 13, 5, 3, 3]], d: [['X', 5, 4], ['Y', 5, 4], ['Y', 5, 7], ['Y', 5, 11], ['X', 13, 7]], x: [...wc(5, 0), ['pia', 8, 5], ...wc(13, 5)] }],
    ['Sala no meio', 2, { c: [['quarto', 0, 0, 5, 5], ['banheiro', 5, 0, 3, 3], ['banheiro', 8, 0, 3, 3], ['suite', 11, 0, 5, 5], ['quarto', 11, 5, 5, 6]], d: [['X', 5, 4], ['Y', 3, 7], ['X', 11, 2], ['X', 11, 4], ['X', 11, 5]], x: [...wc(5, 0), ...wc(8, 0), ['pia', 8, 3]] }],
    ['Cozinha fechada', 2, { c: [['banheiro', 0, 0, 5, 2], ['suite', 0, 2, 5, 5], ['cozinha', 5, 0, 6, 4], ['quarto', 11, 0, 5, 5], ['quarto', 11, 5, 5, 6], ['banheiro', 0, 7, 3, 4]], d: [['Y', 2, 4], ['X', 5, 6], ['Y', 4, 9], ['X', 11, 4], ['X', 11, 5], ['X', 3, 9]], x: [...banho(0, 0), ['pia', 5, 0], ...wc(0, 7)] }]
  ], [
    ['Três no fundo', 0, { c: [['banheiro', 0, 0, 7, 2], ['suite', 0, 2, 7, 5], ['quarto', 7, 0, 5, 7], ['quarto', 12, 0, 6, 7], ['banheiro', 14, 7, 4, 3]], d: [['Y', 2, 6], ['Y', 7, 6], ['Y', 7, 7], ['Y', 7, 13], ['X', 14, 9]], x: [...banho(0, 0), ...cozinha(8, 7), ...banho(14, 7)] }],
    ['Suíte com closet', 0, { c: [['quarto', 0, 0, 5, 5], ['quarto', 5, 0, 5, 5], ['suite', 10, 0, 8, 7], ['closet', 10, 7, 4, 3], ['banheiro', 14, 7, 4, 3], ['banheiro', 14, 10, 4, 3]], d: [['Y', 5, 0], ['Y', 5, 9], ['X', 10, 5], ['Y', 7, 11], ['X', 14, 9], ['X', 14, 12]], x: [...cozinha(1, 5), ...banho(14, 7), ...banho(14, 10)] }],
    ['Cozinha fechada', 0, { c: [['banheiro', 0, 0, 7, 2], ['suite', 0, 2, 7, 6], ['cozinha', 7, 0, 5, 5], ['quarto', 12, 0, 6, 6], ['quarto', 12, 6, 6, 7], ['banheiro', 0, 8, 3, 5]], d: [['Y', 2, 6], ['Y', 8, 6], ['Y', 5, 9], ['X', 12, 5], ['X', 12, 7], ['X', 3, 11]], x: [...banho(0, 0), ...cozinha(7, 0), ...wc(0, 8)] }],
    ['Lado a lado', 1, { c: [['banheiro', 0, 0, 7, 2], ['suite', 0, 2, 7, 6], ['banheiro', 7, 0, 6, 2], ['suite', 7, 2, 6, 6], ['banheiro', 13, 0, 7, 2], ['suite', 13, 2, 7, 6]], d: [['Y', 2, 6], ['Y', 8, 6], ['Y', 2, 12], ['Y', 8, 12], ['Y', 2, 19], ['Y', 8, 19]], x: [...banho(0, 0), ...banho(7, 0), ...banho(13, 0), ...cozinha(14, 8)] }],
    ['Suíte master', 1, { c: [['suite', 0, 0, 8, 7], ['banheiro', 8, 0, 5, 4], ['closet', 8, 4, 5, 3], ['banheiro', 13, 0, 7, 2], ['suite', 13, 2, 7, 5], ['banheiro', 13, 7, 7, 2], ['suite', 13, 9, 7, 5]], d: [['X', 8, 3], ['X', 8, 5], ['Y', 7, 2], ['Y', 2, 19], ['Y', 7, 13], ['Y', 9, 19], ['X', 13, 12]], x: [...wc(8, 0), ['banheira', 10, 0], ...banho(13, 0), ...cozinha(6, 7), ...banho(14, 7)] }],
    ['Cozinha fechada', 1, { c: [['banheiro', 0, 0, 7, 2], ['suite', 0, 2, 7, 6], ['cozinha', 7, 0, 5, 5], ['banheiro', 12, 0, 8, 2], ['suite', 12, 2, 8, 5], ['banheiro', 12, 7, 8, 2], ['suite', 12, 9, 8, 5]], d: [['Y', 2, 6], ['Y', 8, 6], ['Y', 5, 9], ['Y', 2, 19], ['X', 12, 6], ['Y', 9, 19], ['X', 12, 12]], x: [...banho(0, 0), ...cozinha(7, 0), ...banho(12, 0), ...banho(12, 7)] }]
  ]];
  function faz(predio, [nome, t, { c, d, x }]) {
    const tam = TAM[predio][t], [L, F] = tam, g = Planta.grade(L, F), e = Array(g.TOTAL).fill(0), fixos = x.map(([m, a, b]) => [m, a, b, 0, 0]);
    const qual = (a, b) => c.findIndex(([, X, Y, w, h]) => a >= X && a < X + w && b >= Y && b < Y + h), ocupado = (a, b) => fixos.some(([m, X, Y]) => { const [w, h] = Moveis.medidas(m, 0); return a >= X && a < X + w && b >= Y && b < Y + h; });
    for (let b = 0; b < F; b++) for (let a = 0; a < L; a++) { if (a && qual(a, b) !== qual(a - 1, b)) e[g.borda('X', a, b)] = 1; if (b && qual(a, b) !== qual(a, b - 1)) e[g.borda('Y', b, a)] = 1; } d.forEach(q => { e[g.borda(...q)] = 2; });
    // up to three panes in the middle of each stretch of outer wall, away from corners and from what is fixed there
    [['Y', L, t => [t, 0]], ['X', F, t => [0, t]]].forEach(([ax, n, em]) => { for (let a = 0; a < n;) { const q = qual(...em(a)); let b = a; while (b < n && qual(...em(b)) === q) b++; if (!FRIO[c[q]?.[0]]) { const livre = []; for (let t = a + 1; t < b - 1; t++) if (!ocupado(...em(t))) livre.push(t); const s = Math.max(0, Math.floor((livre.length - 3) / 2)); livre.slice(s, s + 3).forEach(t => { e[g.borda(ax, 0, t)] = 1; }); } a = b; } });
    let sala = null; for (let b = F - 2; b >= 0 && !sala; b--) if (qual(4, b) < 0) sala = [4, b]; const z = [...c.map(([k, a, b]) => [a, b, k === 'suite' ? 'quarto' : k]), [...sala, 'sala']];
    // the name of a room of comodos(): a suite is a bedroom with another name
    const conta = {}, nomes = {}; c.forEach(([k, a, b]) => { const n = k === 'suite' ? 'Suíte' : Planta.TIPOS[k][0]; conta[n] = (conta[n] || 0) + 1; nomes[a + ',' + b] = n + (conta[n] > 1 ? ' ' + conta[n] : ''); });
    return { nome, tipo: t, preco: TIPOS[predio][t].preco, tam, g, p: { e, z }, fixos, comodo: q => nomes[q.ponto.join()] || q.nome };
  }
  const PLANTAS = OPCOES.map((l, p) => l.map(o => faz(p, o)));

  // the drawing of a plan, for the buttons
  function mini(o, S = 9) {
    const [L, F] = o.tam, c = document.createElement('canvas'), g = c.getContext('2d'), { de, lista } = o.g.comodos(o.p); c.width = L * S + 4; c.height = F * S + 4; g.fillStyle = '#1d2130'; g.fillRect(0, 0, c.width, c.height); g.translate(2, 2);
    for (let y = 0; y < F; y++) for (let x = 0; x < L; x++) { g.fillStyle = Planta.TIPOS[lista[de[y * L + x]].tipo][1]; g.fillRect(x * S, y * S, S, S); } o.fixos.forEach(([m, x, y]) => { const [w, d] = Moveis.medidas(m, 0); g.fillStyle = '#8f9aa8'; g.fillRect(x * S + 2, y * S + 2, w * S - 4, d * S - 4); });
    for (let i = 0; i < o.g.DENTRO; i++) if (o.p.e[i]) { const [ax, l, t] = o.g.deBorda(i); g.fillStyle = o.p.e[i] === 2 ? '#d08a3c' : '#1d2130'; ax === 'X' ? g.fillRect(l * S - 1, t * S - 1, 2, S + 2) : g.fillRect(t * S - 1, l * S - 1, S + 2, 2); }
    g.fillStyle = '#d08a3c'; g.fillRect(4 * S, F * S - 1, 2 * S, 3); c.style.cssText = 'width:100%;max-width:' + L * 9 + 'px;height:auto;image-rendering:pixelated'; c.setAttribute('aria-hidden', 'true'); return c;
  }
  return { TIPOS, PLANTAS, MAIOR, mini };
})();
