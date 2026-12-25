/* As novidades de cada versão, em linguagem de quem joga.
   A primeira da LISTA é sempre a versão no ar (VERSAO em jogo.js): toda atualização ganha a sua entrada aqui.
   Um true no fim da entrada é para ajustes pequenos, que entram na lista sem mostrar o aviso.
   Novidades.painel(vista) -> elemento; vista é a última versão que a pessoa já viu, para marcar o que é novo.
   Novidades.tem(vista) -> há algo mais novo que ela? */
const Novidades = (() => {
  const LISTA = [
    ['3.1.11', '25/12', 'A loja de carros agora é Geep', ['A tamoCAR mudou de nome: agora é Geep, no mesmo lugar e com os mesmos carros.', 'O carro da casa da Rua dos Bordos foi redesenhado: mais alto, com a grade de sete aberturas, teto preto e faróis finos. O nome também mudou, para Geep Compass Night Eagle.']],
    ['3.1.10', '25/12', 'Mãos à obra: trabalho e faculdade', ['Quinze profissões, de atendente a médico. Fale com quem atende em uma loja, sente no coworking ou abra o notebook de casa. A maleta, no alto da tela, mostra as vagas.', 'T faz um turno sozinho. O minigame da profissão paga o mesmo e dá o triplo de experiência.', 'A escadinha: JR, pleno, sênior, gerente, coordenador, diretor e CEO, com o salário subindo junto. Atendente, vendedor e cozinheiro vão até sênior e daí viram gerente de loja. Cada missão feita também conta.', 'Em dados, software e engenharia, depois de sênior você escolhe: gestão ou trilha técnica, com especialista, tech lead, principal e CTO.', 'Lugares novos no beco atrás da Avenida: a Faculdade, com seis cursos, e o Coworking.']],
    ['3.1.9', '25/12', 'Loja de brinquedos', ['A MenteDivertida abriu na Campina, em frente ao laguinho dos patos. Lá dentro pode mexer em tudo.', 'Nove brinquedos para levar na mão: pião, ioiô, bolhas de sabão, avião, dinossauro, a Lani de pelúcia e mais. Aperte I para brincar; segure para brincar mais forte.', 'Comprou, é seu: com a mão vazia, o mesmo botão abre a sua caixa de brinquedos.', 'Monte com blocos e ponha na vitrine para todo mundo ver, faça quebra-cabeças e toque piano com os pés.', 'Treze brinquedos grandes para a sua casa, do trenzinho à piscina de bolinhas.', 'Consertado: a tecla E tinha parado de funcionar.']],
    ['3.1.8', '25/12', 'Gire os móveis', ['Ao arrumar a casa, toque em um móvel e depois em Girar: camas, armários, geladeira, piano e quase todo o resto agora viram para os quatro lados. Tapetes têm duas posições.', 'Quadros e a TV também vão na outra parede. Vale para a sua casa e para o jardim.']],
    ['3.1.7', '25/12', 'Onde a gente passa o tempo', ['O jogo agora conta quanto tempo passamos em cada lugar, para sabermos onde caprichar mais.', 'São só números, sem ler conversas. No site, quem tem conta tem um resumo guardado por dia; no jogo do Claude, fica só no seu aparelho.']],
    ['3.1.6', '24/12', 'A casa da rua ganhou donos', ['Quem cuida da casa pronta da Rua dos Bordos agora pode mudar os móveis de lugar, nos dois andares, e trazer móveis das lojas.', 'Também dá para construir uma piscina no quintal ou no jardim da frente. Todo mundo que visitar vê a casa do jeito novo.']],
    ['3.1.5', '24/12', 'De frente para a rua', ['As casas dos lotes 5 a 9 agora ficam viradas para a rua, com porta, jardim, piscina e garagem desse lado.', 'Para entrar, toque na casa ou ande até a porta.', 'Consertado: dentro das casas novas, uma pessoa não via nem ouvia a outra.', 'Consertado: quem estava parado onde uma casa subia ficava preso dentro dela.']],
    ['3.1.4', '24/12', 'Ver antes de construir', ['Em “Minha casa”, o botão “Ver como vai ficar” mostra a casa pronta antes da obra.', 'As cores de dentro agora aparecem em uma sala de amostra.']],
    ['3.1.3', '24/12', 'Placa que responde', ['A placa da sua casa abre o menu certo: obra, fachada, planta e jardim.', 'Ajuste no desenho do chão, que às vezes aparecia em faixas trocadas no iPad e no iPhone.']],
    ['3.1.2', '24/12', 'Moderna de luxo', ['Modelo novo em “Mudar a fachada”, no lugar do Navio: painel de madeira, laje preta com luz embutida, garagem coberta e pergolado.', 'Dá para usar só uma parte: a garagem, a laje e o ripado também se escolhem sozinhos.', 'Nos painéis da casa, a imagem fica parada e só as opções deslizam.']],
    ['3.1.1', '24/12', 'Fachada do seu jeito', ['Em “Minha casa”, toque em “Mudar a fachada”: porta em qualquer lugar, janelas onde você quiser e quatro modelos de cada.', 'Tijolinho, madeira ou base de pedra; marquise, toldo ou varandinha; flores, chaminé e um telhado novo, de quatro águas.', 'Seis fachadas prontas para começar: Clássica, Moderna, Chalé, Tijolinho, Praia e Navio.', 'Saiu o letreiro da casa da Rua dos Bordos: agora ela é só a casa da família.']],
    ['3.1', '24/12', 'Moedas em dólar e planta livre', ['Todos os preços foram refeitos, com o dólar como base: lanche custa o preço americano; casa, carro e móveis custam um décimo.', 'Jogos, missões e bicos pagam cerca de três vezes mais.', 'Todo mundo começa com 100 moedas. Quem tinha menos foi completado até 100, e ninguém perdeu nada.', 'Em “Minha casa”, toque em “Mudar a planta” e desenhe paredes, portas e janelas de dentro, ou comece de um modelo pronto.', 'Dê nome aos cômodos. No sobrado, cada andar tem a sua planta.']],
    ['3.0', '24/12', 'Um lugar para chamar de seu', ['Compre um terreno na Rua dos Bordos e construa a sua casa por etapas: fundação, cada parede, telhado e pintura.', 'Térrea ou sobrado, com ou sem piscina, telhado de telha ou plano, e as cores que você quiser. Junte moedas, porque obra é cara!', 'Três lojas novas atrás da avenida: MeloyRerlin (casa e jardim), Topstop (móveis e decoração) e tamoCAR, com sete carros.', 'Em casa, toque em “Minha casa” para arrumar os móveis. Quem passar pode entrar e visitar.', 'Toque em outra pessoa para cumprimentar, dar as mãos ou pedir em namoro. No site, terreno e namoro precisam de conta.']],
    ['2.8', '24/12', 'Xadrez na pracinha', ['Mesa nova na pracinha, com todas as regras: roque, promoção, en passant e os empates.', 'Quatro versões: Blitz, Padrão, Com tempo (vocês escolhem) e Sem tempo.', 'Rating para cada versão nas partidas entre pessoas. No site, os dois precisam de conta.', 'Sozinho, jogue contra o computador em três níveis, com um rating separado.']],
    ['2.7.1', '24/12', 'Personagens mais lisos', ['Saiu o contorno preto: cada pessoa agora tem uma borda suave, no tom do cabelo, da pele e da roupa.'], true],
    ['2.7', '24/12', 'Bairro novo e chegada de ônibus', ['A Rua dos Bordos, no fim da avenida: uma rua sem saída com jardim no meio, a casa da família e nove terrenos à venda.', 'Quem joga pela primeira vez desce do ônibus em frente à pracinha, de mala e tudo.', 'O mapa cresceu para o oeste, com costa nova.']],
    ['2.6.2', '24/12', 'Peixe grande dá trabalho', ['Na pescaria, quanto maior o peixe, mais difícil de pegar: lambari é moleza, a lula-rainha é para mestres.', 'Antes de cada arranque aparece um “!” em cima da linha: solte na hora.', 'A barra mostra o porte do que você fisgou, de pequeno a gigante.']],
    ['2.6.1', '24/12', 'Braços no lugar', ['De lado, o braço agora leva o copo e o celular direitinho até o rosto.', 'Ninguém mais anda com um braço sobrando.'], true],
    ['2.6', '24/12', 'WhatsUp', ['No site, o celular verde no alto da tela abre as conversas privadas, em grupos de até 10 pessoas. Precisa de conta.', 'Quem está no WhatsUp aparece mexendo no celular.', 'Escolha o modelo e a cor do seu celular na tela do personagem.']],
    ['2.5.1', '24/12', 'Tela de início mais simples', ['Um botão só para começar a jogar.'], true],
    ['2.5', '24/12', 'Registro de novidades', ['Este registro! Toque no número da versão, na tela de início ou em Opções, para ver o que mudou.', 'Quando o jogo ganha versão nova, aparece um aviso depois que você entra.']],
    ['2.4.1', '24/12', 'Cobrinha retrô', ['A cobrinha voltou aos quadradinhos, andando de casa em casa.']],
    ['2.4', '24/12', 'O que está na sua mão', ['Tecla I (ou o botão no celular): um toque dá um golinho ou uma mordida, segurar acaba com tudo.', 'Copo vazio? O I joga a embalagem fora. Mire na lixeira!', 'Bebês, crianças, adolescentes, adultos e idosos bebem e comem cada um do seu jeito.', 'Cobrinha no celular é só deslizar o dedo, e ela atravessa as paredes.', 'Em Opções, escolha de que lado fica o joystick.']],
    ['2.3', '24/12', 'Seus dados', ['Tempo de jogo, metros andados, comidas, bolinhas e até cocôs: tudo contado.', 'Placar contra o computador e contra pessoas, e 54 medalhas para ganhar.', 'Você volta ao mesmo lugar onde parou.']],
    ['2.2', '24/12', 'Joystick e conversa', ['Joystick no celular e botões menores, só com ícone.', 'A conversa aparece por cima de tudo, até no meio de um jogo.', 'Digite /afk e seu personagem dorme, com direito a baba.', 'Dá para jogar a bolinha da Lani sentado.', 'No site, você pode criar uma conta com PIN para levar seu personagem a outro aparelho.']],
    ['2.1', '24/12', 'Sinuca e voz', ['Mesa de sinuca no boliche e na sala de jogos.', 'O boliche começa com um clique na pista.', 'A voz chega a todos os convidados, com ondas em cima de quem fala.']],
    ['2.0', '23/12', 'Uma ilha só', ['A cidade inteira virou uma ilha: praia ao sul, montanhas e neve ao norte, tudo a pé.', 'O mapa do mundo leva você direto para qualquer lugar.']],
    ['1.6', '23/12', 'Zoológico imenso', ['Muito mais bichos, um trenzinho e um caderno para anotar quem você já viu.']],
    ['1.5', '23/12', 'Bosque e missões', ['Bosque com casa na árvore, que só abre com senha.', 'Missões dos moradores e catedral reformada.', 'Criaturas raras na pescaria.']],
    ['1.3', '23/12', 'Cidade a pé', ['Caminhe da casa até os lugares, sem depender do ônibus.']],
    ['1.2', '23/12', 'Oráculo e mini mapa', ['Um oráculo na pracinha responde suas dúvidas sobre o jogo.', 'Mini mapa no canto da tela e fogueira nos fundos da casa.']],
    ['1.1', '23/12', 'Gestos', ['Continência, soco, sim, não e um cumprimento diferente para cada dupla.', 'Tela de Opções e filtro na conversa.']],
    ['0.99', '23/12', 'Os 21 lugares', ['Cinema, karaokê, balada, boliche, kart, estádio, lago, museu, restaurantes e muito mais.']],
    ['0.1', '23/12', 'O começo', ['Uma casa, uma família, um toca-discos e a Lani, a golden retriever.']],
  ];
  const novas = vista => { const i = LISTA.findIndex(l => l[0] === vista); return i < 0 ? 1 : i; };
  const cria = (t, texto, cls) => { const e = document.createElement(t); if (texto) e.textContent = texto; if (cls) e.className = cls; return e; };
  return {
    LISTA, tem: vista => LISTA.slice(0, novas(vista)).some(l => !l[4]),
    painel(vista) {
      const el = cria('div', '', 'novidades'), n = novas(vista);
      LISTA.forEach(([v, dia, titulo, itens], i) => {
        const d = cria('details'), s = cria('summary'), ul = cria('ul'); d.open = i < Math.max(3, Math.min(n, 5));
        s.append(cria('b', v), cria('span', titulo)); if (i < n) s.append(cria('i', 'Novo')); s.append(cria('time', dia));
        ul.append(...itens.map(t => cria('li', t))); d.append(s, ul); el.append(d);
      }); return el;
    },
  };
})();
