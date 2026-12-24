/* O que o Haiku, oráculo da pracinha, sabe sobre o jogo. Uma fonte só: vai inteira no pedido ao Claude
   e responde sozinha, por palavras, quando o Claude não está disponível.
   Guia.LISTA            [[palavras (regex sobre texto sem acento), resposta curta]]
   Guia.responde(texto)  melhor resposta pronta ou null
   Guia.IDEIAS           perguntas prontas para os botões */
const Guia = (() => {
  const LISTA = [
    ['joystick|anda|andar|mover|movimento|caminh|setas?|setinhas?|wasd|controle', 'Para andar, use as setas ou W, A, S e D, ou clique no chão. No celular, use o joystick da tela, com três tamanhos em Opções; lá, tocar no chão não faz andar.'],
    ['dash|correr|corrida rapida|rapido|espaco|backspace', 'O dash é no Espaço ou no Backspace. No celular, é o botão Dash.'],
    ['gestos?|teclas?|atalhos?|comandos?|botoes', 'Gestos: J faz joia, F bate continência, P dá um soco de luva no ar, Y diz sim, N diz não, B cumprimenta quem está perto e Espaço dá um dash. No celular, toque em Gestos.'],
    ['joia|joinha|high ?five|bater as maos', 'Aperte J para fazer joia. Segure J perto de outra pessoa e vira um high-five.'],
    ['continencia|salute', 'Aperte F para bater continência. No celular, o botão se chama Salute.'], ['soco|luva|boxe', 'Aperte P para dar um soco de luva. Ninguém se machuca: quem está na frente bloqueia.'],
    ['(diz|dizer|fazer|falar) (sim|nao)|balanc\\w* a cabeca|assent', 'Y diz sim com a cabeça e N diz não.'],
    ['cumpriment\\w*|saudar|abrac\\w*|beij\\w*|adoleta|aperto de mao|cafune', 'Chegue pertinho de alguém e aperte B, ou toque em Saudar. O cumprimento muda com a dupla: crianças brincam de adoleta, homens dão um aperto firme, avós fazem cafuné. A família se abraça!'],
    ['conversa\\w*|digita\\w*|chat|mensage\\w*|falar com|escrev\\w*', 'Aperte Enter para abrir a conversa e digitar, e Enter vazio para fechar. No celular, toque no botão do balãozinho. Ela abre por cima de tudo, até dos jogos: durante uma partida, Enter chama a conversa e Espaço joga. Para falar com um morador, clique nele e escolha Conversar.'],
    ['contas?|login|logar|pin|salv\\w*|outro (aparelho|celular|computador)', 'No site do jogo dá para criar uma conta com usuário e PIN: o personagem, as moedas e as missões voltam em qualquer aparelho. Fica em Opções. Quem esquece o PIN pede um provisório a quem cuida do jogo.'],
    ['afk|ausente|dormir|dormindo|cochil\\w*|zzz|volto ja', 'Vai sair um pouquinho? Aperte Enter, escreva /afk e mande. O seu personagem dorme e todo mundo vê o AFK no seu nome. Para acordar, mande /afk de novo ou ande.'],
    ['microfone|voz|audio', 'Toque em Microfone para falar. Só ouve quem está perto, no mesmo ambiente.'],
    ['som|musica|trilha|toca.?discos|vitrola|volume', 'O botão com o desenho da trilha, no alto da tela, troca a música. Na opção Do lugar, cada ambiente toca a própria música, feita para o jogo. Na casa, o toca-discos toca para todos que estão perto.'],
    ['silenci\\w*|bloque\\w*|incomod\\w*|filtro|palavr\\w*', 'Toque na placa tamoAI para ver quem está online: lá dá para silenciar alguém. O filtro que esconde links e palavrões fica em Opções.'],
    ['online|quem esta|quem ta|encontrar (alguem|a pessoa)|cade', 'Toque na placa tamoAI, no canto de cima. Ela mostra quem está online, onde cada um está e tem um botão para ir até lá. Quem ainda está na capa ou montando o personagem aparece em Na entrada.'],
    ['mapa|mapinha|mini ?mapa', 'O mini mapa mostra a ilha inteira: você é o ponto laranja, a Lani é o amarelo e os azuis são as outras pessoas. Toque nele, ou no botão do mundinho, escolha um lugar e pronto: você aparece lá na hora!'],
    ['chegar|chego|ir para|vou para|viaj\\w*|onibus|a pe|ruas?|cidade|ilha|mundo|norte|sul|sair da casa', 'A cidade é uma ilha só, e dá para ir a pé a todo lugar, sem portal nenhum! No norte ficam a serra gelada e a Vila de Natal. No meio, a pracinha, o ponto de ônibus e as ruas; no oeste, a Rua dos Bordos, com as casas. No sul, a orla e a praia. Com pressa? Toque em um lugar no Mapa e você aparece lá.'],
    ['rua das delicias|delicias|lojas', 'A Rua das Delícias fica no fim da alameda do burgerQueen. Lá estão padaria, sorveteria, restaurante japonês, pizzaria, pet shop, loja de roupas e escolinha.'],
    ['avenida( da diversao)?', 'A Avenida da Diversão fica subindo a rua da pracinha. Lá estão museu, karaokê, balada, cinema, boliche, kartódromo e estádio.'],
    ['campina|patos?', 'O laguinho dos patos fica na Campina, entre a Rua das Delícias e a praia. O pato amarelo se chama Amarelo.'],
    ['opcoes|configur\\w*|esconder|tela', 'Em Opções você escolhe a velocidade ao andar e liga e desliga joystick, gestos, mini mapa, zoom, nomes e o filtro da conversa.'],
    ['noite|dia|tarde|manha|horario|relogio|periodo', 'O período do dia segue o relógio do seu aparelho. Para fixar manhã, dia, tardezinha ou noite, toque no botão do sol (de noite, vira lua).'],
    ['personagem|roupa|visual|cabelo|avatar|aparencia|trocar de', 'Mude o visual no botão da carinha, no alto da tela, no armário do quarto ou na Loja de roupas, que tem looks prontos.'],
    ['moedas?|dinheiro|ganhar|ganho|rico', 'Você começa com 60 moedas de mentirinha. Ganhe mais nas missões dos moradores, na Sala de jogos, no boliche, no kart, no karaokê, na balada, na escolinha, no museu, no camping e na Vila de Natal. Fale com a Nanda na Sala de jogos se as suas acabarem.'],
    ['lani|cachorr\\w*|golden', 'A Lani é a golden da família da casa. Escreva "lani, vem!", "senta", "deita" ou "pega a bola" no chat, ou clique nela. No Pet shop dá para dar banho e vestir a Lani.'],
    ['montanhas?|serra|neve|degelo|mirante|pinheir\\w*|frio', 'As montanhas ficam no norte da ilha: Serra Gelada, Mirante da neve e Pinheiral nevado, com a Vila de Natal no meio. Descendo, a neve derrete na Mata do degelo até virar o verde do lago e do bosque.'],
    ['orla|mar|oceano|sul|calcadao', 'A Orla atravessa o sul da ilha inteirinha, com calçadão, coqueiros e guarda-sóis. Na ponta leste está a Praia, com quiosque e surfe. Dá para molhar os pés em qualquer pedaço!'],
    ['rio|riacho|ponte|beco|rotatoria|fundos', 'O rio nasce ao pé da montanha, passa pelo camping e vira um laguinho atrás da Rua das Delícias, onde chega também o riacho do bosque. Nos fundos das lojas há um beco para passear, e a Avenida termina em uma rotatória, a caminho do lago.'],
    ['campo|pomar|vale|trilhas?', 'Entre um lugar e outro há campos para passear: o Campo da colina ao lado do ponto de ônibus, o Pomar logo abaixo, a Campina dos patos e o Vale verde perto do camping.'],
    ['corr(er|o)|velocidade|rapid[oa]|andar mais', 'Em Opções, escolha a velocidade ao andar: Normal, Rápida ou Muito rápida. No teclado, segurar Shift também faz correr, e Espaço dá um dash.'],
    ['miss(ao|oes)|quests?|pedidos?|enigmas?', 'São dez missões. Quem tem uma para dar aparece com um sinal amarelo no nome: clique na pessoa e escolha Missão. O botão do pergaminho, no alto da tela, mostra as pistas e as que já foram completas. Todas dão moedas!'],
    ['xadrez|xeque|rating|en passant|roque', 'A mesa de xadrez fica na pracinha, ao lado da mesa de damas: Blitz, Padrão, Com tempo ou Sem tempo. Contra pessoas vale rating. Sozinho, você joga contra o computador, e o nível fácil é bem fácil.'],
    ['damas|tabuleiro', 'A mesa de damas fica na pracinha. Sente em um banquinho: se outra pessoa sentar, vocês jogam juntos. Sozinho, você joga contra o computador, com nível fácil também.'],
    ['bairro|bordos|terrenos?|lotes?|vizinh\\w*|morar|condominio', 'A Rua dos Bordos é o bairro novo, no oeste da ilha: siga a Avenida da Diversão até o fim, depois do museu. É uma rua sem saída, com um jardim redondo no meio, a casa tamoAI e nove terrenos à venda.'],
    ['casa|cozinha|quarto|geladeira|sala|garagem', 'A casa tamoAI fica na Rua dos Bordos e tem dois andares: cozinha, sala com TV e toca-discos, escritório, garagem com o carro, uma fogueira no deck dos fundos e os quartos em cima. Clique nos móveis para usar.'],
    ['pracinha|fonte|pipoca|praca', 'Na pracinha tem fonte dos desejos, pipoca do Seu Zeca, balanço, escorregador, rampa de skate, mesa de damas e mesa de xadrez.'],
    ['biblioteca|livros?|ler', 'A Biblioteca tem livrinhos por tema nas estantes, lareira, pufes e um globo que gira. A porta fica na pracinha.'],
    ['sinuca|bilhar|taco', 'Tem mesa de sinuca no Boliche e na Sala de jogos. Clique na mesa, toque no pano para mirar e puxe a barra de força. Dá para jogar com alguém ou contra o computador.'], ['sala de jogos|cobrinha|fliperama|hoquei|ursinhos', 'Na Sala de jogos tem Cobrinha, Quebra-blocos, Repete as luzes, hóquei de mesa, sinuca, máquina de ursinhos e máquina de dança.'],
    ['burger\\w*|hamburguer|lanche', 'No burgerQueen você pede no balcão ou no totem. A área das crianças tem piscina de bolinhas, pula-pula e castelo.'],
    ['patin\\w*|gelo|pirueta|estrelas', 'A pista de patinação fica na Vila de Natal. Segure uma direção para ganhar velocidade e solte para deslizar. Sem andar, o Espaço ou o botão Dash vira pirueta. No balcão do Gelson tem o desafio das estrelas, que dá moedas!'],
    ['natal|papai noel', 'A Vila de Natal fica no norte, entre as montanhas. Lá dá para patinar, abrir presentes, jogar bola de neve, sentar com o Papai Noel e escrever cartinha.'],
    ['praia|surf\\w*|tesouro|areia', 'A Praia fica na ponta leste da orla, no sul da ilha. Lá dá para surfar, construir castelo, catar conchinhas, bater bola e cavar o X na areia. Lá tem surpresa!'],
    ['parque|roda.?gigante|montanha.?russa|carrossel', 'O Parque de diversões tem roda-gigante, montanha-russa, carrossel, marreta da força, tiro aos patinhos e os doces da Cora.'],
    ['zoo\\w*|savana|fazendinha|aquario|borboletas?|trenzinho|bichos?|animais|capivaras?|leao|girafa', 'O Zoológico fica entre a pracinha e a orla e é enorme; a entrada é pelo lado da orla. Tem savana, fazendinha, aquário e borboletas. Um trenzinho leva seis pessoas. No caderno cabem 26 bichos: são 5 moedas a cada 5 bichos, e quem completa ganha mais 40 e libera a Capivara Dourada.'],
    ['bosque|floresta|esquilo|pacoca', 'O Bosque fica entre o lago e o camping, atrás da Rua das Delícias. No meio dele está a árvore gigante com a casa em cima. O esquilo Paçoca se esconde nas moitas, e cada achado vale moedas.'],
    ['catedral|igreja|orgao|sino|culto|pastor', 'A Catedral reformada fica de frente para a pracinha, com a torre do sino. Dentro tem vitrais, órgão e bancos, e quem recebe é o Pastor Augusto.'],
    ['lago|pesc\\w*|peixes?', 'No Lago você pesca com a vara do píer. São 22 achados para completar o caderno, e à noite alguns aparecem mais. As criaturas raras acordam conforme a coleção cresce: a lula gigante vem com 4 achados diferentes, e a Lula-rainha só com 14!'],
    ['camping|marshmallow|fogueira|telescopio|estrelas', 'No Camping dá para assar marshmallow, tocar violão e achar constelações no telescópio.'],
    ['museu|quadros?|pintar', 'No Museu você pinta um quadro no cavalete e pendura para todo mundo ver. Tem também um dinossauro que ruge.'],
    ['arvore|senha|sapo|tirolesa', 'A Casa na árvore fica no meio do Bosque, ao lado do lago, e tem tirolesa, forte de almofadas e teatro de sombras. Ela pede uma senha que eu não conto: pergunte ao Téo, aqui na pracinha, sobre o sapo dele.'],
    ['padaria|pao', 'Na Padaria você enrola pão de queijo com a Zulmira, toma café e faz carinho no gato Farofa.'], ['sorvet\\w*|picole', 'Na Sorveteria você monta o sorvete com os sabores que quiser.'],
    ['japones|sushi|carpas', 'No Restaurante japonês os pratos passam na esteira. Tem laguinho de carpas e um gato da sorte.'], ['pizza\\w*', 'Na Pizzaria você monta a pizza, põe no forno e tira na hora certa.'],
    ['comer|comida|fome|restaurante', 'Para comer: burgerQueen, Padaria, Sorveteria, Restaurante japonês e Pizzaria. E a pipoca do Seu Zeca é aqui do lado.'],
    ['cinema|filmes?', 'No Cinema você escolhe a sessão no cartaz, pega pipoca e senta. Quem está lá vê junto.'], ['karaoke|cantar', 'No Karaokê clique no microfone, escolha a música e cante. A letra acende na hora certa.'],
    ['balada|danc\\w*|passinho|dj', 'Na Balada anos 80, faça o passinho que aparece com estrela para ganhar moedas. O DJ Fita aceita pedidos.'], ['boliche|strike', 'No Boliche clique numa pista, nos pinos ou nas bolas para jogar. Lá também tem mesa de sinuca. Dá para jogar com quem estiver lá.'],
    ['kart\\w*|corrida', 'No Kartódromo suba em um kart e corra, com outras pessoas ou sem ninguém.'], ['estadio|futebol|gol|penalti\\w*', 'No Estádio você bate e defende pênaltis, contra outra pessoa ou contra o computador.'],
    ['pet|gatos?|hamster', 'No Pet shop dá para dar banho na Lani, escolher roupinhas e brincar com o hamster Pingo.'], ['escol\\w*|lousa|atividade', 'Na Escolinha tem lousa para desenhar, massinha e atividades que dão moedas.'],
    ['lugares|o que tem|onde (ir|vou)|passe\\w*|fazer|diversao|jogos?', 'São mais de vinte lugares! Passeios: praia, parque, zoológico, lago, camping, museu, Vila de Natal, bosque com casa na árvore e catedral. Diversão: cinema, karaokê, balada, boliche, kart, estádio e sala de jogos. Tem ainda cinco lugares para comer, pet shop, loja de roupas e escolinha.'],
    ['whats\\w*|zap|dm|mensage\\w* privad\\w*|privad\\w*|celular|telefone', 'O WhatsUp é a conversa privada, para grupos de até 10 pessoas. Fica no botão do celular verde, no alto da tela, só no jogo do site e para quem tem conta. A cor e o modelo do seu celular você escolhe na tela do personagem.'],
    ['novidades?|atualizac\\w*|o que (mudou|ha de novo)|log|versao', 'Toque no número da versão, na tela de início ou no fim das Opções: lá está o que mudou em cada versão do jogo.'],
    ['(meus|seus) dados|estatisticas?|medalhas?|recordes?|placar|metros|coco', 'O botão com três barrinhas coloridas, ao lado das missões, abre os Seus dados: tempo, metros, bolinhas, comidas, placar de cada jogo e as medalhas. Tem até contador de cocôs.'],
    ['mao|beber|bebo|tomar|jogar fora|lixo|copo|tecla i', 'Com algo na mão, aperte I (no celular, toque no botão com o desenho do item). Toque curto dá um golinho ou uma mordida; segurar acaba de uma vez. Vazio, o I joga fora, e o lixo some sozinho.'],
    ['o que voce (faz|sabe)|haiku|oraculo|voce e|e voce', 'Eu sou o Haiku, o oráculo da pracinha. Pergunte sobre lugares, gestos, moedas ou qualquer segredinho do jogo. Quase qualquer um.']
  ].map(([k, t]) => [RegExp('\\b(?:' + k + ')\\b', 'g'), t]);
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // longer words that match say more about the question than short ones; on a tie the first in the list wins
  function responde(s) { const p = plain(s); let best = null, top = 0; for (const [r, t] of LISTA) { const n = (p.match(r) || []).reduce((a, w) => a + w.length, 0); if (n > top) { top = n; best = t; } } return best; }
  return { LISTA, responde, IDEIAS: ['Que lugares existem?', 'Quais gestos eu posso fazer?', 'Como ganho moedas?', 'Como chamo a Lani?'] };
})();
if (typeof module !== 'undefined') module.exports = Guia;
