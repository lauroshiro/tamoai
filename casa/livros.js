// Short original books for the library shelves. Livros.de(tema) lists the titles of one shelf.
const Livros = (() => {
  const L = {
    'Infantil': [
      ['A bolinha da Lani', ['A Lani Catarina tinha uma bolinha verde.\nEra a melhor bolinha do mundo.', 'Um dia, a bolinha rolou, rolou… e sumiu!\nNão estava no sofá. Não estava na casinha.', 'A Lani cheirou o tapete. Cheirou a escada.\nCheirou até o pé de todo mundo.', 'Aí alguém riu. A bolinha estava embaixo dela o tempo todo!\nFim. Au!']],
      ['O sapo que queria um casaco', ['O sapo sentia frio na lagoa e pediu um casaco à aranha.', 'A aranha teceu um casaco lindo, brilhante e bem fininho.\n“Mas ele é molhado!”, disse o sapo.', '“Claro”, disse a aranha. “Você mora na água.”\nO sapo pensou, pensou e pulou na lagoa de casaco e tudo.']]
    ],
    'Aventura': [['O mapa no bule', ['O mapa estava dobrado dentro do bule da avó, com uma mancha de café bem em cima do tesouro.', '“Norte é para lá”, disse Bento, apontando para o sul. Foi assim que descobriram a cachoeira que ninguém procurava.', 'O tesouro nunca apareceu. Mas todo domingo eles voltam à cachoeira, e a avó leva o bule.']]],
    'Mistério': [['Quem comeu o último pedaço?', ['Às 22h14 havia um pedaço de bolo. Às 22h16, só o prato. Quatro suspeitos, um garfo.', 'O detetive examinou as migalhas: formavam uma trilha até o sofá. No sofá, uma almofada quente.', '“O culpado está nesta sala”, disse ele, limpando o canto da boca com um guardanapo.']]],
    'Romance': [['Duas xícaras', ['Ela pedia café sem açúcar. Ele pedia sempre dois sachês e nunca usava nenhum.', 'Levou três meses para ela perguntar por quê. “Para você ter motivo de pedir um emprestado.”', 'Hoje a casa tem um açucareiro enorme, sempre cheio, e ninguém ali toma café com açúcar.']]],
    'Ficção científica': [['Estação 9, bom dia', ['O robô da Estação 9 dizia “bom dia” a cada nascer do sol. Lá, isso acontece dezesseis vezes por dia.', 'A tripulação pediu silêncio. Ele obedeceu, e a estação ficou quieta demais.', 'No dia seguinte, dezesseis pessoas diferentes disseram “bom dia” primeiro.']]],
    'Receitas': [['Bolo de caneca para dois', ['Em uma caneca grande, misture 1 ovo, 3 colheres de leite e 2 de óleo.', 'Junte 4 colheres de farinha, 3 de açúcar, 2 de chocolate em pó e 1 pitada de fermento.', 'Três minutos no micro-ondas. Duas colheres, uma caneca. Sem briga pelo fundo.']]],
    'Viagens': [['Guia do quarteirão', ['Primeira parada: a fonte da pracinha. Leve uma moeda e um pedido pequeno, os grandes demoram mais.', 'Siga pelo calçadão de ondas até o carrinho de pipoca. A doce acaba primeiro.', 'Termine no balanço, no fim da tarde. É a melhor vista da cidade, e só cabe em dois.']]],
    'Poesia': [['Versos de varanda', ['A noite estende a toalha,\na lua serve o jantar.\nNinguém repara na louça:\nestão todos a olhar.', 'Casa é onde o chinelo\nsabe o caminho de cor\ne o barulho da chave\nvem com notícia de amor.']]],
    'Arte e música': [['Como ouvir um disco', ['Limpe o disco. Baixe a agulha devagar. O chiado do começo também é música.', 'Não pule faixas. A terceira do lado B existe para quem teve paciência.', 'Quando acabar, vire o disco. Ou a página, neste caso.']]]
  };
  return { de: t => (L[t] || []).map(([titulo, paginas]) => ({ titulo, paginas })), temas: Object.keys(L) };
})();
