// Smallest place that works: open casa/index.html?lugar=exemplo
{
  const n = 99, { I, P, seat, CHAIR, plant, art, ponha, muro, INK } = Casa.kit;
  const itens = [
    CHAIR('exCad', 4, 4, 'px', '#2f6b5d', '#6d3a24'), I('exVaso', 1, 1, 1, 1, () => plant('#c4562f', true)),
    I('exBalcao', 6, 2, 3, 1, () => [P([.05, .1, 0, 2.9, .8, 18], p => p.box(.05, .1, 0, 2.9, .8, 16, '#7a2f5d', '#f0b93a'))], { label: 'Balcão', loja: [{ nome: 'Café', preco: 3, tipo: 'cafe', frase: 'Fumegando!' }], acoes: J => [['Dizer oi', () => J.anuncia('Oi!')]], verb: 'Pedir', use: [[6, 3, 'ny'], [7, 3, 'ny'], [8, 3, 'ny']] }),
    I('exLuz', 9, 5, 1, 1, on => [P([.3, .3, 0, .4, .4, 40], p => { p.cyl(.5, .5, 0, 2, 26, INK); p.cyl(.5, .5, 26, 7, 9, on ? '#fff1a8' : '#8d8373'); })], { label: 'Luz', verb: ['Acender', 'Apagar'], say: ['Clareou.', 'Escureceu.'], use: [[8, 5, 'px'], [9, 6, 'ny']] }),
    I('saidaEx', 4, 9, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => p.flat(.1, .15, 1.8, .75, 1, '#6d3a24'))], { label: 'Saída', saida: true, use: [[4, 9, 'py'], [5, 9, 'py']] })
  ];
  let bola = 0;
  Casa.juntar({ n, nome: 'Exemplo', rect: [0, 0, 12, 10], entrada: [5, 8, 'ne'], slab: ['#4d2519', '#7a5b46'], floor: (x, y) => (Math.floor(x) + Math.floor(y)) % 2 ? '#c9b99c' : '#d3c4a8',
    zones: { exemplo: ['Exemplo', '', [n * Casa.UP + 5, 7]] }, zone: () => 'exemplo', lamps: [[6, 4, 100]],
    walls: muro(n, [{ id: 'exFundo', ax: 'Y', c: 0, a: 0, b: 12, h: 70, tall: () => true, face: (r, w, h) => { r(0, 0, w, h, '#8fcdb8'); r(0, h - 14, w, 14, '#efe6d6'); } }, { id: 'exLado', ax: 'X', c: 0, a: 0, b: 10, h: 70, tall: () => true, face: (r, w, h) => { r(0, 0, w, h, '#7fbda8'); r(0, h - 14, w, 14, '#dccfb8'); } }]),
    items: ponha(n, itens), gente: [{ id: 'exAna', nome: 'Ana', rota: [[2, 6, 4, 'se'], [9, 7, 3, 'nw']], look: { age: 'adulto', hair: 'chanel', top: 'moletom' }, falas: { oi: ['Oi!'], papo: ['Tudo bem?', 'Que lugar vazio.'], sozinho: ['La la la…'] } }],
    passo: (J, dt) => { bola += dt; }, coisas: J => [{ x: 6 + Math.cos(bola) * 2, y: 6 + Math.sin(bola) * 2, z: 2, h: 8, r: 8, pinta: (g, X, Y) => { g.fillStyle = INK; g.fillRect(X - 4, Y - 8, 8, 8); g.fillStyle = '#e2583a'; g.fillRect(X - 3, Y - 7, 6, 6); } }] });
}
