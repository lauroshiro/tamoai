/* Moradores da pracinha: pessoas inventadas que vivem na rua (ilha 2). Sem DOM.
   O lugar de cada um depende só do relógio, então todas as páginas mostram a mesma cena sem trocar mensagens.

   Moradores.LISTA            [{id, nome, look, seat, falas: {oi, papo, sozinho, ...}}]
   Moradores.onde(m, t)       t em segundos: {x, y, dx, dy, dir, andou}; andou = pixels andados desde a última parada, 0 se parado
   Moradores.fala(m, t)       frase dita sozinho agora: [texto, número da vez] ou null */
const Moradores = (() => {
  const X0 = 2 * Casa.UP + 12, PASSO = 56; // X0: a pracinha começa depois do lote da casa
  const custo = (dx, dy) => Math.hypot((dx - dy) * 16, (dx + dy) * 8 * 1.6);
  // rota: [x, y, segundos parado, para onde olha]; quem tem banco fica sentado
  const LISTA = [
    { id: 'zeca', nome: 'Seu Zeca', rota: [[15, 13, 26, 'sw'], [15, 14, 9, 's'], [12, 14, 14, 'sw']], look: { age: 'velho', weight: 'L', skin: '#b87346', hair: 'raspado', hairColor: '#b9bcc9', beard: 'bigode', head: 'palha', headColor: '#e5cdae', top: 'listrada', topColor: '#cf4632', bottomColor: '#2f3448', shoe: 'classico', shoes: '#23262e' },
      falas: { oi: ['Ô, freguês! Bem-vindo à pracinha!', 'Chegou na hora: essa pipoca acabou de estourar!'], papo: ['O segredo da pipoca é não ter pressa. O resto é manteiga.', 'Tem gente que mistura doce com salgada. Eu respeito.', 'Trinta anos de carrinho e nunca queimei uma panela. Quase nunca.', 'Quando chove eu vendo guarda-chuva. Mentira, eu vou para casa.'], sozinho: ['Olha a pipocaaa!', 'Pipoca quentinha!', 'Tem doce e tem salgada!'] } },
    { id: 'lurdes', nome: 'Dona Lurdes', banco: ['banco4', 1], look: { age: 'velho', height: 'S', skin: '#ffdcc0', hair: 'coque', hairColor: '#eceff1', face: 'redondos', glassesColor: '#d9a832', top: 'trico', topColor: '#7c58ab', bottom: 'longa', bottomColor: '#8e4a60', shoe: 'classico', shoes: '#80553a' },
      falas: { oi: ['Oi, meu bem! Senta aqui um pouquinho.', 'Que bom ver gente nova na praça!'], papo: ['Estou fazendo um cachecol. Já tem quatro metros.', 'Eu ganhava de todo mundo nas damas. Vá treinar com o computador e depois conversamos.', 'Já comeu hoje? Tem certeza?', 'Leve um casaquinho, viu? Esfria de noite.'], sozinho: ['Um ponto, dois pontos…', 'Que ventinho bom.', 'Cadê minha agulha? Ah, está na mão.'] } },
    { id: 'bento', nome: 'Bento', ritmo: 2, corre: true, rota: [[21, 7], [28, 7], [30, 11], [28, 16], [21, 16], [19, 11, 3, 'e']], look: { age: 'adulto', height: 'L', build: 'forte', skin: '#87502f', hair: 'raspado', hairColor: '#2b2230', beard: 'rala', head: 'fones', headColor: '#f2cf56', top: 'regata', topColor: '#2f9c95', bottom: 'bermuda', bottomColor: '#23262e', shoe: 'corrida', shoes: '#ea9a3e' },
      falas: { oi: ['Opa! Dez segundinhos de pausa eu tenho.', 'E aí! Vem correr comigo?'], papo: ['Hoje são cinquenta voltas na fonte. Estou na terceira… eu acho.', 'O espaço é o dash. Usa sem moderação!', 'Eu corro por causa da pipoca. Literalmente.', 'Alongar é importante. Amanhã eu começo.'], sozinho: ['Mais uma volta!', 'Um, dois! Um, dois!', 'Ufa…'] } },
    { id: 'teo', nome: 'Téo', ritmo: 1.4, corre: true, rota: [[33, 12, 5, 'e'], [31, 11], [26, 9, 6, 's'], [31, 9], [33, 9, 5, 'se'], [35, 15, 4, 'ne']], acoes: (J, p) => [['Perguntar do sapo', () => J.falaMorador('teo', 'O nome dele é Jujuba! É segredo: serve para entrar na casa na árvore.')]], look: { age: 'crianca', skin: '#dc9c6c', hair: 'cachos', hairColor: '#5a3524', head: 'bone', headColor: '#3d68b2', top: 'estampada', topColor: '#f2cf56', bottom: 'bermuda', bottomColor: '#3d68b2', shoe: 'skate', shoes: '#cf4632' },
      falas: { oi: ['Oi! Quer brincar?', 'Eu sou o mais rápido da praça!'], papo: ['Eu desci o escorregador sete vezes. SETE!', 'Se jogar moeda na fonte o pedido acontece. Eu pedi um dinossauro.', 'Minha mãe disse só mais cinco minutos. Isso faz uma hora.', 'A Lani, a golden da família da casa bonita, é a melhor cachorra do mundo! Eu queria ter uma igual.'], sozinho: ['Uhuuuu!', 'Está com você!', 'Olha o que eu sei fazer!'] } },
    { id: 'duda', nome: 'Duda', rota: [[17, 2, 9, 'ne'], [22, 3], [24, 8, 12, 'sw'], [18, 10], [16, 5, 5, 'n']], look: { age: 'adolescente', skin: '#573422', hair: 'black', hairColor: '#2b2230', head: 'flor', headColor: '#e58bab', top: 'moletom', topColor: '#4f9e5e', bottom: 'rasgada', bottomColor: '#35557a', shoe: 'canoalto', shoes: '#f5efe0' },
      falas: { oi: ['Oi, oi! Tudo certo?', 'Psiu, você também gosta de ler?'], papo: ['Peguei três livros na biblioteca. Vou devolver… um dia.', 'A sala de jogos abriu! Meu recorde na Cobrinha é sete. Não ria.', 'O melhor lugar para ler é perto da lareira da biblioteca.', 'Estou escrevendo uma história. Tem um personagem parecido com você.'], sozinho: ['Só mais um capítulo…', 'Que plot twist!', 'Vou ali bater meu recorde.'] } },
    { id: 'iris', nome: 'Íris', rota: [[10, 17, 8, 'nw'], [10, 9, 10, 'w'], [10, 3, 7, 'e'], [18, 11, 11, 'e'], [12, 11]], look: { age: 'adulto', skin: '#f3bd94', hair: 'chanel', hairColor: '#c4492e', face: 'escuros', glassesColor: '#1f2433', top: 'bolsa', topColor: '#fbfcff', bottom: 'saia', bottomColor: '#ea9a3e', shoe: 'sandalia', shoes: '#80553a' },
      falas: { oi: ['Olá! Você mora por aqui?', 'Oi! Pode ficar ali para eu tirar uma foto?'], papo: ['Vim passar um dia e já faz duas semanas.', 'Aquela casa com o painel de madeira é linda! De quem será?', 'Tirei oitenta fotos da fonte. Oitenta e uma.', 'De tardezinha o céu daqui fica cor-de-rosa. Já viu?'], sozinho: ['Que fachada linda!', 'Clique! Ficou ótima.', 'Essa luz está perfeita.'] } }
  ];
  LISTA.push({ id: 'haiku', nome: 'Haiku', rota: [[12, 3, 1e6, 's']], guia: true, modelo: 'claude-haiku-5-5', look: { age: 'velho', skin: '#dc9c6c', hair: 'longo', hairColor: '#eceff1', beard: 'longa', head: 'cartola', headColor: '#7c58ab', top: 'vestido', topColor: '#7c58ab', shoe: 'pantufa', shoes: '#fbfcff' },
      falas: { oi: ['🔮 Eu já sabia que você viria. Pergunte qualquer coisa sobre o jogo!', '🔮 A bola de cristal está limpinha. Quer saber onde trabalhar, o que fazer ou como algo funciona?'], papo: ['🌫️ As brumas não mostram isso. Pergunte do jeito mais simples: onde trabalhar, como ganhar moedas, o que fazer primeiro…', '🔮 Hmm, a bola embaçou. Diga o nome de um lugar, de uma profissão ou de um botão, que eu explico.', '🤔 Isso nem eu sei! Mas sei de trabalho, casas, missões, gestos e de todos os lugares da ilha.'], sozinho: ['Vejo… vejo… pipoca!', 'Perguntas? Eu tenho respostas!', 'O futuro é pixelado.'] } });
  const PARA = { se: [1, 0], sw: [0, 1], nw: [-1, 0], ne: [0, -1], e: [1, -1], s: [1, 1], w: [-1, 1], n: [-1, -1] };
  const ELAS = new Set('Ana Bia Celeste Cida Cora Dandara Dona Duda Ester Helena Iara Íris Jade Ju Jurema Lia Lua Magda Manu Marina Marlene Mel Nanda Nina Nonna Odete Olívia Pipa Professora Reitora Rosa Rosângela Rute Sofia Soninha Suzi Yumi Zulmira'.split(' '));
  function prepara(m, k, X0) {
    m.look = Avatar.clean({ v: 1, name: '', genero: !m.look.beard && ELAS.has(m.nome.split(' ')[0]) ? 'ela' : 'ele', ...m.look }); m.fase = k * 37;
    if (m.banco) { m.seat = Casa.ITEMS.find(i => i.id === m.banco[0]).seats[m.banco[1]]; return m; }
    // the round trip as a list of steps with the time each one starts
    m.passos = []; let t = 0; const R = m.rota.map(([x, y, ...o]) => [x + X0, y, ...o]);
    R.forEach(([x, y, pausa = 0, dir], i) => {
      if (pausa) { m.passos.push({ t, x, y, dx: 0, dy: 0, dur: pausa, dir }); t += pausa; }
      const [a, b] = R[(i + 1) % R.length]; let px = x, py = y, andou = 0; const c = Casa.path(x, y, [[a, b]]); if (!c) throw Error('sem caminho: ' + m.id + ' ' + i);
      c.forEach(([qx, qy]) => { const dx = qx - px, dy = qy - py, l = custo(dx, dy), dur = l / (PASSO * (m.ritmo || .8)); m.passos.push({ t, x: px, y: py, dx, dy, dur, andou, l }); t += dur; andou += l; [px, py] = [qx, qy]; });
    });
    m.volta = t; return m;
  }
  LISTA.forEach((m, k) => prepara(m, k, X0));
  function onde(m, t) {
    if (m.seat) return { x: m.seat.x, y: m.seat.y, dx: 0, dy: 0, andou: 0 };
    const u = ((t + m.fase) % m.volta + m.volta) % m.volta; let a = 0, b = m.passos.length - 1; while (a < b) { const c = (a + b + 1) >> 1; if (m.passos[c].t <= u) a = c; else b = c - 1; }
    const p = m.passos[a], f = Math.min(1, (u - p.t) / p.dur); return { x: p.x + p.dx * f, y: p.y + p.dy * f, dx: p.dx, dy: p.dy, dir: p.dir, andou: p.l ? p.andou + p.l * f + .01 : 0 };
  }
  function fala(m, t) { const n = 46, u = t + m.fase * 1.7, k = Math.floor(u / n); return u - k * n < 5 ? [m.falas.sozinho[(k * 7 + m.fase) % m.falas.sozinho.length], k] : null; }
  return { LISTA, prepara, onde, fala, PARA };
})();
