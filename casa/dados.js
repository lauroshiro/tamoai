/* Seus dados: conta o que a pessoa faz no jogo e mostra tudo em uma tela, com comparações e medalhas.
   Dados.criar(ajuda) -> { soma(chave, n), placar(jogo, { gente, venceu, empate }), visita(ilha), comeu(tipo), novas(), painel(), guarda() }
   Fica em casa.dados, neste navegador ou na conta do site: { v, desde, n: { chave: total }, j: { jogo: { pc: [v, e, d], gente: [v, e, d] } }, i: [ilhas], m: { medalha: nível }, t: { ilha: [segundos sem AFK, entradas] } }.
   Só somas pendentes ficam na memória, então duas abas abertas não apagam o que a outra contou. */
const Dados = (() => {
  const num = (v, d = 0) => Number.isFinite(v) && v >= 0 ? v : d, br = (v, c) => v.toLocaleString('pt-BR', { maximumFractionDigits: Number.isInteger(c) ? c : 0 }), um = (n, a, b) => `${br(n, n < 10 ? 1 : 0)} ${n >= 2 || n === 0 ? b : a}`;
  const METRO = .5; // cada casa do chão mede meio metro
  const JOGOS = { damas: 'Damas', xadrez: 'Xadrez', sinuca: 'Sinuca', boliche: 'Boliche', estadio: 'Gol a gol', kart: 'Kart', hoquei: 'Hóquei de mesa' };
  // what each kind of food counts as
  const COMIDA = { picole: 'sorvete', bolo: 'doce', biscoito: 'doce', algodao: 'doce', maca: 'doce', marshmallow: 'doce', paodequeijo: 'pao', temaki: 'japa', peixe: 'japa', nuggets: 'batata' }, COMES = ['hamburguer', 'pizza', 'batata', 'sorvete', 'doce', 'pao', 'pipoca', 'japa'], BEBES = ['suco', 'refri', 'cafe', 'chocolate', 'milkshake', 'coco', 'agua'];
  const tempo = s => { s = Math.floor(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return h ? `${br(h)} h${m ? ` ${m} min` : ''}` : m ? `${m} min${s % 60 ? ` ${s % 60} s` : ''}` : `${s} s`; }, dist = m => m >= 1000 ? br(m / 1000, 2) + ' km' : br(m) + ' m';

  /* cada cartão: ícone, nome, valor, como escrever, frases (a primeira aparece; tocar no cartão mostra outra) e o convite de quando está em zero */
  const GRUPOS = [
    ['Na estrada', [
      ['relogio', 'Tempo de jogo', D => D.n('tempo'), tempo, s => [s < 1800 ? `Dava para fazer ${um(s / 180, 'miojo', 'miojos')}.` : `Dava para ver ${um(s / 6600, 'filme', 'filmes')} no cinema da Avenida.`, `Seu personagem piscou umas ${br(s / 4)} vezes.`, `A Terra já girou ${br(s / 240, 1)} graus enquanto isso.`], ''],
      ['tenis', 'Caminhados', D => D.n('andou'), dist, m => [m < 500 ? `São ${um(m / 12, 'ônibus', 'ônibus')} em fila.` : `São ${um(m / 105, 'campo', 'campos')} de futebol de ponta a ponta.`, `São ${br(m / .7)} passinhos.`, m < 8849 ? `Já dá ${br(m / 88.49, 1)}% da altura do Everest.` : `Você já subiu ${um(m / 8849, 'Everest', 'Everests')}.`], 'Dê uma voltinha pela casa.'],
      ['raio', 'Corridos', D => D.n('correu'), dist, m => [`São ${um(m / 50, 'piscina olímpica', 'piscinas olímpicas')}, só que no seco.`, `Uma chita faria isso em ${tempo(Math.max(1, m / 29))}.`, `Uma tartaruga levaria ${tempo(m / .1)}.`], 'Dê um dash com Espaço ou no botão das setinhas.'],
      ['mapa', 'Lugares visitados', D => D.lugares(), (v, D) => `${v} de ${D.total}`, (v, D) => [v >= D.total ? 'Você conhece tudo. Pode virar guia!' : `Ainda ${D.total - v === 1 ? 'falta 1 lugar' : `faltam ${D.total - v} lugares`} para conhecer.`, 'O mapa leva você a qualquer um deles.'], 'Abra o mapa e escolha um lugar.'],
      ['hora3', 'Cochilando', D => D.n('afk'), tempo, s => [`Foram uns ${br(s / 3)} roncos.`, `Contou ${br(s / 2)} carneirinhos.`, `Babou ${um(s / 60 * 5, 'ml', 'ml')}. Eca!`], 'Escreva /afk na conversa e tire uma soneca.']
    ]],
    ['Com a Lani', [
      ['bola', 'Bolinhas jogadas', D => D.n('bolas'), br, (v, D) => [`A Lani correu ${dist(D.n('lanim'))} atrás delas.`, `Ela devolveu todas. Babadas, mas devolveu.`, 'Seu braço já pede massagem.'], 'Toque na Lani e jogue a bolinha.'],
      ['pata', 'Carinhos', D => D.n('carinhos'), br, v => [`Renderam ${br(v * 12)} abanadas de rabo.`, `E ${um(v * 3, 'lambida', 'lambidas')} de volta.`, 'Ela quer mais.'], 'A Lani está esperando o primeiro!'],
      ['racao', 'Petiscos para a Lani', D => D.n('petiscos'), br, v => ['Ela jura que não comeu hoje.', `Fez ${um(v * 2, 'cara', 'caras')} de pidona para cada um.`], 'O pet shop vende ração e biscoito de osso.']
    ]],
    ['Barriga cheia', [
      ['hamburguer', 'Hambúrgueres', D => D.n('hamburguer'), br, v => [`Empilhados, dariam ${v * 9 < 100 ? br(v * 9) + ' cm' : br(v * .09, 1) + ' m'}.`, `São ${br(v * 178)} gergelins, contados um por um.`, 'A Rainha do BurgerQueen agradece.'], 'O BurgerQueen fica na Rua das Delícias.'],
      ['suco', 'Sucos', D => D.n('suco'), br, v => [`Deram ${br(v * .3, 1)} ${v * .3 < 2 ? 'litro' : 'litros'}.`, `Já encheriam ${br(v / 5, 1)}% de uma banheira.`, 'Vitamina C em dia!'], 'Tem suco na geladeira de casa.'],
      ['pizza', 'Fatias de pizza', D => D.n('pizza'), br, v => [`São ${um(v / 8, 'pizza inteira', 'pizzas inteiras')}.`, 'A Nonna Pina aprovou todas.'], 'A Nonna Pina está com o forno quente.'],
      ['sorvete', 'Sorvetes', D => D.n('sorvete'), br, v => [`Cérebro congelado ${um(Math.ceil(v / 3), 'vez', 'vezes')}.`, `${um(v * 4, 'pingo caiu', 'pingos caíram')} na roupa.`], 'A sorveteria tem de vários sabores.'],
      ['bolo', 'Docinhos', D => D.n('doce'), br, v => ['O dentista mandou um abraço.', `São ${um(v * 2, 'escovada', 'escovadas')} de dente.`], 'Bolo, biscoito, algodão-doce, maçã do amor…'],
      ['pipoca', 'Pipocas', D => D.n('pipoca'), br, v => [`Estouraram ${br(v * 420)} milhos.`, `E ${br(v * 23)} não quiseram estourar.`], 'O Seu Zeca faz na hora, na pracinha.'],
      ['pao', 'Pães', D => D.n('pao'), br, v => ['Quentinhos, com manteiga.', `Deixaram ${br(v * 130)} farelos no chão.`], 'A padaria da Zulmira já abriu.'],
      ['cafe', 'Outras bebidas', D => BEBES.slice(1).reduce((a, k) => a + D.n(k), 0), br, (v, D) => [`${um(D.n('cafe'), 'café', 'cafés')} e ${um(D.n('refri'), 'refrigerante', 'refrigerantes')} no meio.`, `${um(D.n('agua') + D.n('coco'), 'foi', 'foram')} de água, para compensar.`], 'Café, refrigerante, água de coco…'],
      ['trono', 'Cocôs feitos', D => D.n('cocos'), br, v => [`Gastaram ${um(v / 6, 'rolo', 'rolos')} de papel.`, `Pesam ${br(v * .15, 1)} kg. Melhor não perguntar como sabemos.`, 'Não esqueça de lavar as mãos!', v < 10 ? 'O encanador ainda está tranquilo.' : 'O encanador já sabe o seu nome.'], 'Sente no vaso e espere a natureza agir.']
    ]],
    ['Na mão', [
      ['suco', 'Goles', D => D.n('goles'), br, v => [`Com o dedinho levantado em ${br(Math.ceil(v / 7))} deles.`, `São ${br(v * 35)} ml. Glub!`], 'Pegue uma bebida e aperte I (ou toque no botão dela).'],
      ['hamburguer', 'Mordidas e lambidas', D => D.n('mordidas') + D.n('lambidas'), br, (v, D) => [`${um(D.n('mordidas'), 'mordida', 'mordidas')} e ${um(D.n('lambidas'), 'lambida', 'lambidas')}.`, `Um jacaré levaria ${tempo(Math.max(1, v / 3))} para isso.`], 'Pegue algo gostoso e aperte I.'],
      ['raio', 'De uma vez só', D => D.n('viradas'), br, v => ['Fôlego de campeão!', `A sua avó mandaria mastigar ${br(v * 32)} vezes.`], 'Segure o I e veja no que dá.'],
      ['conversa', 'Arrotos', D => D.n('arrotos'), br, () => ['Perdão!', 'O último foi ouvido na praia.', 'Nota técnica do júri: 9,5.'], 'Refrigerante de uma vez só. Você foi avisado.'],
      ['lixo', 'Lixos jogados', D => D.n('lixos'), (v) => br(v), (v, D) => [`${um(D.n('cestas'), 'caiu', 'caíram')} na lixeira. ${D.n('cestas') * 2 >= v ? 'Que exemplo!' : 'O resto… sumiu sozinho.'}`, 'O gari invisível manda lembranças.'], 'Quando esvaziar, o I joga fora.'],
      ['presente', 'Presentes abertos', D => D.n('abriu'), br, v => [`${br(Math.ceil(v * .7))} eram meias.`, 'O papel de presente foi rasgado sem dó.'], 'Tem presentes na Vila de Natal.']
    ]],
    ['Com a turma', [
      ['conversa', 'Mensagens', D => D.n('msgs'), br, v => [v < 100 ? 'Está só esquentando os dedos.' : `Dariam ${um(v / 40, 'página', 'páginas')} de livro.`, `Seus polegares andaram ${br(v * 1.2)} metros.`], 'Aperte Enter e dê um oi.'],
      ['pessoa', 'Papos com moradores', D => D.n('papos'), br, v => ['A Dona Lurdes já contou para todo mundo.', `Ouviu ${um(v * 2, 'fofoca', 'fofocas')}. Não espalhe.`], 'Toque em um morador da cidade.'],
      ['saudar', 'Abraços e beijos', D => D.n('abracos') + D.n('beijos'), br, (v, D) => [`${um(D.n('abracos'), 'abraço', 'abraços')} e ${um(D.n('beijos'), 'beijo', 'beijos')}.`, `Aqueceram ${um(v, 'coração', 'corações')}.`], 'Chegue perto de alguém e cumprimente.'],
      ['gestos', 'Toca aqui', D => D.n('toques') + D.n('saudou'), br, v => [`Fizeram ${br(v)} “plaft!”.`, 'A mão até ficou vermelha.'], 'Segure o joia perto de alguém.'],
      ['joia', 'Joinhas', D => D.n('joias'), br, () => ['Seu polegar é uma celebridade.', 'Positivo e operante.'], 'Aperte J para fazer joia.'],
      ['soco', 'Socos no ar', D => D.n('socos'), br, v => [`O ar levou a pior ${um(v, 'vez', 'vezes')}.`, 'Ninguém se machucou. Só o vento.'], 'Aperte P e enfrente o vento.']
    ]],
    ['Aventuras', [
      ['missoes', 'Missões feitas', D => D.missoes()[0], (v, D) => `${v} de ${D.missoes()[1]}`, (v, D) => [v === D.missoes()[1] ? 'Todas! O bairro inteiro agradece.' : 'Quem tem missão aparece com um sinal amarelo.', 'O bairro dorme mais tranquilo com você por perto.'], 'Procure um sinal amarelo na pracinha.'],
      ['peixe', 'Pescarias', D => D.peixes()[0], br, (v, D) => [`O maior tinha ${br(D.peixes()[1])} cm. Ou assim você conta.`, `${um(D.peixes()[2], 'tipo diferente', 'tipos diferentes')} na coleção.`], 'O lago fica ao lado do bosque.'],
      ['moeda', 'Moedas ganhas', D => D.n('ganhou'), br, (v, D) => [`Você gastou ${br(D.n('gastou'))}. ${D.n('gastou') > v ? 'Haja economia!' : 'Que controle!'}`, `Empilhadas, dariam ${v * .2 < 100 ? br(v * .2, 1) + ' cm' : br(v * .002, 1) + ' m'}.`], 'Jogos e missões pagam em moedas.'],
      ['mapa', 'Compras para a casa', D => D.n('compras'), br, (v, D) => [`${um(D.n('moveis'), 'coisa já está no lugar', 'coisas já estão no lugar')}.`, 'O caminhão da entrega já sabe o caminho.'], 'A Topstop e a MeloyRerlin ficam atrás da avenida.'],
      ['maleta', 'Turnos de trabalho', D => D.n('turnos'), br, (v, D) => [`São ${tempo(v * 45)} de expediente.`, `${um(v / 2, 'café', 'cafés')} da firma depois…`], 'Aperte T em uma loja, no coworking ou no notebook de casa.'],
      ['diploma', 'Semestres na faculdade', D => D.n('semestres'), br, v => [v < 8 ? 'O diploma está a caminho.' : `Dá para enrolar ${um(Math.floor(v / 8), 'diploma', 'diplomas')}.`, `Foram ${br(v * 5)} perguntas de prova. No mínimo.`], 'A faculdade fica no beco atrás da Avenida.'],
      ['presente', 'Fliperamas jogados', D => D.n('fliper'), br, () => ['Os botões ainda estão quentes.', 'Só mais uma ficha. Só mais uma!'], 'A sala de jogos tem quatro máquinas.']
    ]]
  ];
  /* medalhas: ícone, nome, o que conta, valor, metas de bronze, prata e ouro, como escrever a meta */
  const NIVEL = ['', 'bronze', 'prata', 'ouro'], MEDALHAS = {
    casa: ['relogio', 'Tô em casa', 'jogando', D => D.n('tempo'), [3600, 36000, 180000], tempo], pe: ['tenis', 'Pé na estrada', 'caminhados', D => D.n('andou'), [500, 5000, 42195], dist], vento: ['raio', 'Pé de vento', 'corridos', D => D.n('correu'), [200, 2000, 10000], dist], turista: ['mapa', 'Turista', 'lugares', D => D.lugares(), [10, 20, 30], br],
    braco: ['bola', 'Braço de ouro', 'bolinhas', D => D.n('bolas'), [5, 50, 200], br], lani: ['pata', 'Xodó da Lani', 'carinhos', D => D.n('carinhos'), [10, 100, 500], br], rei: ['trono', 'Trono real', 'cocôs', D => D.n('cocos'), [1, 10, 50], br], burger: ['hamburguer', 'Realeza do burger', 'hambúrgueres', D => D.n('hamburguer'), [3, 25, 100], br],
    suco: ['suco', 'Sede de vitória', 'sucos', D => D.n('suco'), [3, 25, 100], br], garfo: ['pizza', 'Bom de garfo', 'comidas', D => COMES.reduce((a, k) => a + D.n(k), 0), [10, 50, 200], br], agente: ['missoes', 'Agente secreto', 'missões', D => D.missoes()[0], [1, 5, 10], br], robo: ['robo', 'Caça-robôs', 'vitórias no PC', D => D.vitorias('pc'), [3, 25, 100], br],
    rival: ['trofeu', 'Rival de respeito', 'vitórias em pessoas', D => D.vitorias('gente'), [1, 10, 50], br], amor: ['saudar', 'Coração mole', 'abraços e beijos', D => D.n('abracos') + D.n('beijos'), [5, 25, 100], br], fala: ['conversa', 'Tagarela', 'mensagens', D => D.n('msgs'), [20, 200, 1000], br], luva: ['soco', 'Punho de pelúcia', 'socos', D => D.n('socos'), [10, 100, 500], br],
    fundo: ['suco', 'Fundo do copo', 'de uma vez só', D => D.n('viradas'), [3, 25, 100], br], gari: ['lixo', 'Bom de mira', 'na lixeira', D => D.n('cestas'), [3, 15, 50], br],
    cracha: ['maleta', 'Crachá de ouro', 'turnos', D => D.n('turnos'), [5, 50, 250], br], beca: ['diploma', 'Beca e capelo', 'semestres', D => D.n('semestres'), [1, 8, 24], br],
    lar: ['mapa', 'Lar, doce lar', 'móveis colocados', D => D.n('moveis'), [1, 15, 60], br], pesca: ['peixe', 'Papo de pescador', 'peixes', D => D.peixes()[0], [5, 25, 100], br], soneca: ['hora3', 'Soneca olímpica', 'cochilando', D => D.n('afk'), [300, 3600, 28800], tempo]
  };
  const RECORDES = [['Cobrinha', 'Cobrinha', 'pontos'], ['Quebra-blocos', 'Quebra-blocos', 'pontos'], ['Repete as luzes', 'Repete as luzes', 'pontos'], ['padaria', 'Enrolar pão de queijo', 'pontos'], ['pizza', 'Pizza', 'pontos'], ['sorvete', 'Torre de sorvete', 'bolas'], ['parque.patos', 'Tiro ao pato', 'pontos'], ['catecismo', 'Breve Catecismo', 'certas']];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; if (t === 'button') e.type = 'button'; return e; };
  const figura = n => { if (typeof Comidas !== 'undefined' && Comidas.TIPOS.includes(n)) return Comidas.icone(n); const s = el('span', 'fig'); s.innerHTML = Icone(n); return s; };

  const CSS = `dialog:has(.dados){width:min(860px,calc(100% - 24px))}.dados canvas,.dados svg{image-rendering:pixelated;display:block}
.dados .cena{position:relative;border:2px solid var(--ink);overflow:hidden;background:#8fd0e6}.dados .cena canvas{width:100%;height:auto;cursor:pointer;touch-action:manipulation}.dados .cena p{position:absolute;left:10px;top:8px;margin:0;background:var(--ink);color:var(--stone);padding:4px 10px 5px;line-height:1.2}.dados .cena b{display:block;font:600 21px/1.1 "Pixelify Sans","Courier New",monospace;color:#fff1c4}.dados .cena span{font-size:14px}
.dados .abas{display:flex;gap:0;margin:12px 0;position:sticky;top:-20px;z-index:2;background:var(--stone);padding:6px 0}.dados .abas button{flex:1;padding:0 6px}.dados .abas button+button{border-left:0}.dados .abas [aria-pressed=true]{background:var(--ink);color:var(--stone);font-weight:700}
.dados h3{font:600 20px/1.1 "Pixelify Sans","Courier New",monospace;margin:16px 0 8px}.dados .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}
.dados .cartao{display:grid;grid-template-columns:46px 1fr;gap:0 12px;align-items:center;text-align:left;padding:10px 12px;min-height:94px;background:#fffaf0}.dados .cartao:hover{background:#fff}.dados .cartao>:first-child{width:46px;height:46px;grid-row:1/4}.dados .cartao svg{width:100%;height:100%}.dados .cartao b{font:700 26px/1.05 "Atkinson Hyperlegible",Verdana,sans-serif;font-variant-numeric:tabular-nums}.dados .cartao span{font-weight:700;font-size:15px;line-height:1.25}.dados .cartao small{font-size:14px;line-height:1.3;color:#5b4f3f;min-height:2.6em}
.dados .cartao.zero>:first-child{filter:grayscale(1);opacity:.45}.dados .cartao.zero b{color:#7a6e5c}.dados .pula>:first-child{animation:dpula .45s steps(6)}@keyframes dpula{30%{transform:translateY(-12px) rotate(-10deg)}60%{transform:translateY(0) rotate(8deg)}80%{transform:translateY(-4px)}}
.dados h3.conta{font:700 18px/1.05 "Atkinson Hyperlegible",Verdana,sans-serif}.dados .total{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.dados .total div{background:var(--ink);color:var(--stone);padding:10px 12px}.dados .total b{display:block;font:700 32px/1.05 "Atkinson Hyperlegible",Verdana,sans-serif;color:#ffd65c}.dados .total span{font-size:15px}
.dados .jogo{background:#fffaf0;border:2px solid var(--ink);padding:10px 12px}.dados .jogo>b{font:600 19px/1 "Pixelify Sans","Courier New",monospace}.dados .duelo{display:grid;grid-template-columns:62px 1fr;gap:2px 8px;align-items:center;margin-top:9px;font-size:14px}.dados .duelo em{font-style:normal;font-weight:700}.dados .duelo div{display:flex;height:16px;border:2px solid var(--ink);background:#e4d8c2}.dados .duelo i{display:block;transition:width .7s steps(12)}.dados .duelo .v{background:#5fae4a}.dados .duelo .e{background:#ffd65c}.dados .duelo .d{background:#d9472b}.dados .duelo small{grid-column:2;font-size:14px;line-height:1.3}
.dados .rec{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0 20px}.dados .rec li{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-bottom:2px solid #1d213026}.dados .rec b{white-space:nowrap}
.dados .medalhas{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:8px}.dados .medalha{display:grid;justify-items:center;text-align:center;align-content:start;gap:3px;padding:12px 8px;background:#fffaf0;border:2px solid var(--ink)}.dados .disco{position:relative;width:76px;height:92px}.dados .disco>svg{width:76px;height:92px}.dados .disco>:last-child{position:absolute;left:18.5px;top:34.5px;width:39px;height:39px}.dados .disco .fig svg{width:39px;height:39px}.dados .medalha b{font:600 17px/1.1 "Pixelify Sans","Courier New",monospace}.dados .medalha small{font-size:14px;line-height:1.25}.dados .medalha.n0 .disco{filter:grayscale(1);opacity:.5}.dados .medalha.n3{background:#fff1c4}
.dados .barra{width:100%;height:10px;border:2px solid var(--ink);background:#e4d8c2}.dados .barra i{display:block;height:100%;background:#5fae4a}.dados .medalha:not(.n0) .disco{animation:dgira .5s steps(6) both;animation-delay:var(--a,0s)}@keyframes dgira{0%{transform:scaleX(0)}60%{transform:scaleX(1.12)}}
.dados .nota{font-size:14px;margin:14px 0 0;color:#5b4f3f}#bdados.nova::after{content:'';position:absolute;right:-5px;top:-5px;width:11px;height:11px;background:var(--rust);border:2px solid var(--ink)}
@media(max-width:620px){.dados .abas{top:-14px}.dados .grade{grid-template-columns:repeat(2,minmax(0,1fr))}.dados .cartao{grid-template-columns:1fr;padding:9px 10px;gap:3px}.dados .cartao>:first-child{width:39px;height:39px;grid-row:auto}.dados .cartao b{font-size:23px}.dados .cena b{font-size:20px}.dados .cena p{position:static}.dados .jogos{grid-template-columns:1fr}.dados .medalhas{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.dados *{animation:none!important;transition:none!important}}`;

  // ribbon and disc, 19 by 23 pixels; the picture goes in the middle of the disc
  function disco(n) {
    const [c, l, s] = [['#cdbfa9', '#e4d8c2', '#9d907b'], ['#d08a4e', '#f0b47c', '#9a5b2c'], ['#c3cbd6', '#eef2f7', '#8c96a5'], ['#f2c23c', '#fff1a8', '#c08a1c']][n], r = (x, y, w, h, k) => `<path fill="${k}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`, K = '#1d2130'; let o = r(3, 0, 5, 7, K) + r(11, 0, 5, 7, K) + r(4, 0, 3, 7, '#c4362f') + r(12, 0, 3, 7, '#3d68b2');
    for (let y = 0; y < 19; y++) { const m = v => { const d = (v ** 2 - (y - 9) ** 2); return d < 0 ? -1 : Math.floor(Math.sqrt(d)); }, a = m(9.4), b = m(8.3), i = m(7.2); if (a >= 0) o += r(9 - a, y + 4, a * 2 + 1, 1, K); if (b >= 0) o += r(9 - b, y + 4, b * 2 + 1, 1, y < 9 ? l : s); if (i >= 0) o += r(9 - i, y + 4, i * 2 + 1, 1, n ? c : l); }
    return `<svg viewBox="0 0 19 23" aria-hidden="true" shape-rendering="crispEdges">${o}</svg>`;
  }

  function criar(A) {
    const le = () => { const o = A.lembra('dados', null), d = o && typeof o === 'object' ? o : {}, n = {}, j = {}, tr = l => [0, 1, 2].map(i => Math.floor(num(l?.[i]))); Object.entries(d.n || {}).forEach(([k, v]) => { if (/^[a-z]{1,16}$/.test(k)) n[k] = num(v); }); Object.keys(JOGOS).forEach(k => { const q = d.j?.[k]; if (q) j[k] = { pc: tr(q.pc), gente: tr(q.gente) }; }); const m = {}; Object.keys(MEDALHAS).forEach(k => { m[k] = Math.min(3, Math.floor(num(d.m?.[k]))); }); const t = {}; Object.entries(d.t || {}).forEach(([k, v]) => { if (/^\d{1,3}$/.test(k) && Array.isArray(v)) t[k] = [num(v[0]), Math.floor(num(v[1]))]; }); return { v: 1, desde: num(d.desde, Date.now()), n, j, i: [...new Set(Array.isArray(d.i) ? d.i.filter(v => Number.isInteger(v) && v >= 0 && v < 200) : [])], m, t, novo: !o }; };
    let base = le(), solta = { n: {}, j: [], i: [], t: {} }, mudou = base.novo, quando = 0;
    const n = k => (base.n[k] || 0) + (solta.n[k] || 0), jogo = (k, q) => { const l = (base.j[k]?.[q] || [0, 0, 0]).slice(); solta.j.forEach(([a, b, i]) => { if (a === k && b === q) l[i]++; }); return l; };
    const D = {
      n, jogo, total: A.lugares, lugares: () => new Set([...base.i, ...solta.i]).size, missoes: () => A.missoes(), vitorias: q => Object.keys(JOGOS).reduce((a, k) => a + jogo(k, q)[0], 0), partidas: q => Object.keys(JOGOS).reduce((a, k) => a + jogo(k, q).reduce((x, y) => x + y), 0),
      peixes: () => { const l = Object.values(A.lembra('lugar.peixes', {}) || {}).filter(q => Array.isArray(q) && num(q[0]) && num(q[1])); return [l.reduce((a, q) => a + q[0], 0), Math.max(0, ...l.map(q => q[1])), l.length]; }
    };
    const nivel = k => { const [, , , f, metas] = MEDALHAS[k], v = f(D); return metas.filter(m => v >= m).length; };
    // o que está guardado pode ter mudado em outra aba: relê, soma o que falta e grava
    function guarda() {
      if (!mudou || A.parado()) return; const b = le(), s = solta; Object.entries(s.n).forEach(([k, v]) => { b.n[k] = Math.round(((b.n[k] || 0) + v) * 100) / 100; }); s.j.forEach(([k, q, i]) => { (b.j[k] ||= { pc: [0, 0, 0], gente: [0, 0, 0] })[q][i]++; }); b.i = [...new Set([...b.i, ...s.i])]; Object.entries(s.t).forEach(([k, [q, e]]) => { const l = b.t[k] ||= [0, 0]; l[0] = Math.round((l[0] + q) * 10) / 10; l[1] += e; }); Object.keys(MEDALHAS).forEach(k => { b.m[k] = Math.max(b.m[k] || 0, base.m[k] || 0); });
      delete b.novo; base = b; solta = { n: {}, j: [], i: [], t: {} }; mudou = false; A.guarda('dados', b);
    }
    // confere as medalhas; a primeira vez de todas é calada, porque o que já existia conta
    let fila = [], calado = base.novo;
    function confere() {
      Object.keys(MEDALHAS).forEach(k => { const v = nivel(k); if (v <= (base.m[k] || 0)) return; base.m[k] = v; mudou = true; if (!calado) fila.push([k, v]); }); calado = false;
      if (fila.length) { const [k, v] = fila.shift(); novidade = true; A.novidade(`Medalha de ${NIVEL[v]}: ${MEDALHAS[k][1]}! Veja em “Seus dados”.`); }
    }
    let novidade = false;
    setInterval(() => { if (document.hidden) return; confere(); if (Date.now() - quando > 45000) { quando = Date.now(); guarda(); } }, 2600);
    addEventListener('pagehide', guarda, true); document.addEventListener('visibilitychange', () => { if (document.hidden) guarda(); }, true);

    const soma = (k, v = 1) => { if (!(v > 0)) return; solta.n[k] = (solta.n[k] || 0) + v; mudou = true; };
    const api = {
      soma, guarda, valor: n, D, METRO, get novas() { return novidade; },
      comeu: t => { t = COMIDA[t] || t; if (COMES.includes(t) || BEBES.includes(t)) soma(t); },
      placar(k, { gente = false, venceu = false, empate = false } = {}) { if (!JOGOS[k]) return; solta.j.push([k, gente ? 'gente' : 'pc', venceu ? 0 : empate ? 1 : 2]); mudou = true; },
      visita(i) { if (base.i.includes(i) || solta.i.includes(i)) return; solta.i.push(i); mudou = true; },
      // tempo em um lugar; entrou: acabou de chegar nele
      fica(i, s, entrou) { const l = solta.t[i] ||= [0, 0]; l[0] += s; if (entrou) l[1]++; mudou = true; },
      painel() {
        if (!document.getElementById('dados-css')) { const s = el('style'); s.id = 'dados-css'; s.textContent = CSS; document.head.append(s); }
        novidade = false; confere(); const raiz = el('div', 'dados'), corpo = el('div'), calmo = A.calmo, vivos = new Set(); let aba = 'voce', pulo = 0;

        /* a cena de cima: a pessoa e a Lani andando, com uma placa a cada tantos metros */
        const cena = el('div', 'cena'), cv = el('canvas'), g = cv.getContext('2d'), leg = el('p'), tit = el('b'), sub = el('span'); cv.width = 300; cv.height = 84; leg.append(tit, sub); cena.append(cv, leg);
        const melhor = Object.keys(MEDALHAS).map(k => [nivel(k) + Math.min(.99, MEDALHAS[k][3](D) / MEDALHAS[k][4][Math.min(2, nivel(k))]), k]).sort((a, b) => b[0] - a[0])[0]; tit.textContent = `${A.nome()}${melhor[0] >= 1 ? ', ' + MEDALHAS[melhor[1]][1] : ''}`;
        cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', 'Você passeando com a Lani'); cv.onclick = () => { if (pulo) return; pulo = performance.now(); A.bip(520, .09); A.bip(780, .12, .08); };
        const fundo = (() => { const c = el('canvas'), q = c.getContext('2d'), r = (x, y, w, h, k) => { q.fillStyle = k; q.fillRect(x, y, w, h); }; c.width = 600; c.height = 84; for (let i = 0; i < 6; i++) { const x = i * 100 + (i * 37) % 40, y = 9 + (i * 23) % 17; r(x, y + 3, 26, 5, '#fff'); r(x + 5, y, 13, 8, '#fff'); } return c; })();
        const morro = (x, p, h) => h + Math.round(6 * Math.sin((x + p) / 300 * Math.PI * 4) + 4 * Math.sin((x + p) / 300 * Math.PI * 10));
        function pinta(t) {
          const s = calmo ? 0 : t / 1000, p = s * 26, r = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); }; g.imageSmoothingEnabled = false; r(0, 0, 300, 84, '#8fd0e6'); const nv = Math.floor(s * 4) % 600; g.drawImage(fundo, -nv, 0); g.drawImage(fundo, 600 - nv, 0);
          for (let x = 0; x < 300; x += 2) { const a = morro(x, Math.floor(p * .25), 17); r(x, 64 - a, 2, a, '#8cc48a'); const b = morro(x, Math.floor(p * .5) + 90, 9); r(x, 64 - b, 2, b, '#6cb062'); }
          r(0, 63, 300, 21, '#e2c79a'); r(0, 63, 300, 2, '#4f8f48'); r(0, 82, 300, 2, '#c9a873'); for (let i = 0; i < 16; i++) r(((i * 41 - p) % 320 + 320) % 320 - 10, 68 + (i * 7) % 12, 3, 1, '#c9a873');
          const px = ((230 - p) % 420 + 420) % 420 - 60, m = dist(D.n('andou') + D.n('correu')); g.font = '600 11px "Pixelify Sans",monospace'; const w = Math.ceil(g.measureText(m).width) + 10; r(px + w / 2 - 1, 50, 3, 17, '#6f4224'); r(px, 36, w, 16, '#1d2130'); r(px + 1, 37, w - 2, 14, '#3f8a55'); g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(m, Math.round(px + 5), 45);
          let u = 0; if (pulo) { const q = (t - pulo) / 600; if (q >= 1) pulo = 0; else u = Math.round(Math.sin(q * Math.PI) * 14); }
          r(144, 75, 16, 3, '#1d213040'); r(181, 75, 24, 3, '#1d213040'); Avatar.draw(g, A.look(), { x: 152, y: 76 - u, dir: 'e', pose: calmo || u ? 'stand' : Avatar.walkPose(p, A.look()), gesture: u ? 'joia' : undefined }); const lw = Math.round(p); Lani.draw(g, { x: 194, y: 76 - (u >> 1), dir: 'se', pose: calmo ? 'stand' : Lani.walkPose(lw), wag: Math.floor(s * 6) % 2, roupa: A.roupa() });
        }
        /* números subindo; o tempo e os metros continuam correndo com a tela aberta */
        const t0 = () => performance.now(); let raf = 0, vez = 0;
        function quadro(t) { raf = requestAnimationFrame(quadro); if (t - vez < 32) return; vez = t; pinta(t); vivos.forEach(f => f(t)); sub.textContent = `${tempo(D.n('tempo'))} de jogo`; }
        const sobe = (e, f, escreve, i) => { const ini = t0() + Math.min(i, 14) * 45; let visto = null; vivos.add(t => { const q = calmo ? 1 : Math.max(0, Math.min(1, (t - ini) / 900)), v = f(), z = q < 1 ? v * (1 - (1 - q) ** 3) : v, s = escreve(q < 1 ? Math.floor(z) : z, D); if (s !== visto) e.textContent = visto = s; }); };

        function voce() {
          let i = 0; GRUPOS.forEach(([titulo, l]) => {
            const gr = el('div', 'grade'); corpo.append(el('h3', '', titulo), gr);
            l.forEach(([ic, nome, f, escreve, frases, convite]) => {
              const b = el('button', 'cartao'), v = el('b'), s = el('small'), k = i++; let fr = 0; const diz = () => { const x = f(D), q = x > 0 ? frases(x, D) : [convite]; b.classList.toggle('zero', !x); s.textContent = q[fr % q.length]; }; b.append(figura(ic), v, el('span', '', nome), s); diz(); sobe(v, () => f(D), escreve, k);
              b.onclick = () => { fr++; diz(); b.classList.remove('pula'); void b.offsetWidth; b.classList.add('pula'); A.bip(330 + (k * 5 % 12) * 45, .08); }; gr.append(b);
            });
          });
          corpo.append(el('p', 'nota', `Contando desde ${new Date(base.desde).toLocaleDateString('pt-BR')}. Toque em um cartão para ver outra comparação. ${A.onde()}`));
        }
        function duelo(rot, l) {
          const d = el('div', 'duelo'), b = el('div'), n = l[0] + l[1] + l[2]; ['v', 'e', 'd'].forEach((c, i) => { const p = el('i', c); p.style.width = calmo && n ? l[i] / n * 100 + '%' : '0'; b.append(p); if (n && !calmo) setTimeout(() => { p.style.width = l[i] / n * 100 + '%'; }, 60); });
          d.append(el('em', '', rot), b, el('small', '', n ? `${um(l[0], 'vitória', 'vitórias')}, ${l[1] ? um(l[1], 'empate', 'empates') + ', ' : ''}${um(l[2], 'derrota', 'derrotas')}` : 'Nenhuma partida ainda')); return d;
        }
        function jogos() {
          const recs = RECORDES.map(([k, nome, u]) => [nome, num(A.lembra('recorde.' + k, 0)), v => `${br(v)} ${u}`]), kt = A.lembra('lugar.kart', {}) || {}, rel = v => `${Math.floor(v / 60000)}:${(v / 1000 % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`;
          recs.unshift(['Boliche', num(A.lembra('lugar.boliche', 0)), v => `${br(v)} pontos`], ['Kart, melhor volta', num(kt.volta), rel], ['Kart, corrida', num(kt.corrida), rel], ['Sinuca, vitórias', num(A.lembra('lugar.sinuca', 0)), v => br(v)], ['Maior peixe', D.peixes()[1], v => `${br(v)} cm`]);
          const feitos = recs.filter(r => r[1]), T = el('div', 'total'); [['partidas jogadas', () => D.partidas('pc') + D.partidas('gente')], ['vitórias no computador', () => D.vitorias('pc')], ['vitórias contra pessoas', () => D.vitorias('gente')], ['recordes marcados', () => feitos.length]].forEach(([x, f], i) => { const d = el('div'), b = el('b'); d.append(b, el('span', '', x)); T.append(d); sobe(b, f, br, i * 2); });
          const J = el('div', 'grade jogos'); Object.entries(JOGOS).forEach(([k, nome]) => { const d = el('div', 'jogo'); d.append(el('b', '', nome), duelo('PC', jogo(k, 'pc'))); if (k !== 'hoquei') d.append(duelo('Pessoas', jogo(k, 'gente'))); J.append(d); });
          const R = el('ul', 'rec'); feitos.forEach(([nome, v, f]) => { const li = el('li'); li.append(el('span', '', nome), el('b', '', f(v))); R.append(li); });
          corpo.append(el('h3', '', 'Placar geral'), T, el('h3', '', 'Jogo por jogo'), J, el('h3', '', 'Seus recordes'), feitos.length ? R : el('p', 'nota', 'Nenhum ainda. A sala de jogos fica pertinho de casa!'));
        }
        function medalhas() {
          const l = Object.keys(MEDALHAS), G = el('div', 'medalhas'), tot = l.reduce((a, k) => a + nivel(k), 0); corpo.append(el('h3', 'conta', `${tot} de ${l.length * 3} medalhas`), G);
          l.map(k => [k, nivel(k)]).sort((a, b) => b[1] - a[1]).forEach(([k, v], i) => {
            const [ic, nome, oque, f, metas, escreve] = MEDALHAS[k], d = el('div', 'medalha n' + v), c = el('div', 'disco'), x = f(D); c.innerHTML = disco(v); c.append(figura(ic)); c.style.setProperty('--a', Math.min(i, 12) * .06 + 's'); d.append(c, el('b', '', nome));
            if (v < 3) { const ant = v ? metas[v - 1] : 0, b = el('div', 'barra'), p = el('i'); p.style.width = Math.max(0, Math.min(100, (x - ant) / (metas[v] - ant) * 100)) + '%'; b.append(p); d.append(el('small', '', `${escreve(metas[v])} ${oque} para ${NIVEL[v + 1]}`), b); } else d.append(el('small', '', `Ouro! ${escreve(x)} ${oque}`)); G.append(d);
          });
        }
        const T = { voce: ['Você', voce], jogos: ['Jogos', jogos], medalhas: ['Medalhas', medalhas] }, abas = el('div', 'abas'); abas.setAttribute('role', 'group'); abas.setAttribute('aria-label', 'O que ver');
        const abre = k => { aba = k; vivos.clear(); corpo.replaceChildren(); T[k][1](); [...abas.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); }; Object.entries(T).forEach(([k, [t]]) => { const b = el('button', '', t); b.dataset.k = k; b.onclick = () => { abre(k); A.bip(440, .06); }; abas.append(b); });
        raiz.append(cena, abas, corpo); abre(aba); raf = requestAnimationFrame(quadro); raiz.fecha = () => { cancelAnimationFrame(raf); vivos.clear(); guarda(); }; return raiz;
      }
    };
    return api;
  }
  return { criar, METRO, MEDALHAS, JOGOS };
})();
