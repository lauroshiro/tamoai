# tamoAI

Jogo em pixel art no navegador, no estilo Habbo: uma casa para andar, sentar, dormir, ouvir música, conversar e brincar com a Lani, a golden retriever.

Tudo é HTML, canvas e JavaScript puro. Não há dependências nem etapa de build.

Quer aprender a jogar? O [wiki](wiki/README.md) explica as profissões, a faculdade, a casa, os lugares, as missões e os controles, com imagens.

## O mapa

![A ilha do tamoAI vista de cima: montanhas de neve no norte, a cidade no meio e a praia no sul](casa/mapa.webp)

A cidade é uma ilha só, e dá para atravessá-la a pé. No norte ficam as montanhas e a Vila de Natal; no meio, a casa, a pracinha, as lojas, o lago, o bosque e o camping; no sul, o parque, o zoológico e a praia. A imagem é tirada do próprio jogo.

## Pastas

- `casa/`: o jogo. `casa.js` tem o mapa e os móveis, `jogo.js` o movimento, os menus e as ações, `bairro.js` a rua e a biblioteca, `cidade.js` as ruas e as fachadas, `terras.js` a ilha que junta tudo, `mapa.webp` a imagem do mapa, tirada do próprio jogo, `avatar.js` e `boneco.js` os bonecos, `lani.js` a cachorra, `editor.js` a tela de personagem, `trilha.js` e `caixa.js` a música, `conversa.js` o chat, `ponte.js` o caminho reserva para jogar junto, `voz.js` a voz por proximidade, `segura.js` o filtro do chat e a conferência do que chega de outras pessoas, `missoes.js` as missões, `icones.js` os ícones dos botões, `dados.js` os contadores, o placar e as medalhas de cada pessoa, `mao.js` o que se faz com o que está na mão, `zap.js` o WhatsUp, as conversas privadas da versão em site, `arvores.js`, `mato.js`, `mar.js` e `piso.js` a arte das árvores, das plantas e pedras, da água e do chão, `telhados.js`, `volumes.js`, `coisas.js` e `bichos.js` o volume dos prédios, das coisas e dos bichos, `luzes.js` o que brilha à noite, `tela.js` a placa, a lista de quem está online e o Menu do celular, `novidades.js` o que mudou em cada versão, `guia.js` o que o oráculo da pracinha sabe sobre o jogo.
- `casa/lugares/`: um arquivo por lugar do bairro (zoológico, museu, pet shop, loja de roupas, escolinha e outros). `arcade.js` é a base do boliche, da sinuca, do lago, do estádio e do kart. `pincel.js` é a tela de desenho do museu e da lousa.
- `casa/alpha/`: o visual novo, visto de cima, ainda em teste. Na tela de início, só aparece para quem está no teste.
- `site/`: o servidor da versão em site.
- `editor/`: o editor de personagem em uma página só dele. O `avatar.js` daqui é a versão mais nova do desenho dos bonecos; o cabeçalho do arquivo descreve como usar.
- `wiki/`: o guia de quem joga, com imagens de cada minigame e lugar.
- `trilhas/`: tocador das músicas 8-bit.

## Rodar

```
python3 -m http.server 8000
```

Depois abra `http://localhost:8000/casa/`. Assim o jogo roda para uma pessoa só. Para jogar junto ele precisa dos recursos dos artefatos do Claude ou do servidor abaixo.

## Em site, para jogar junto

`site/servidor.js` é um Worker da Cloudflare com um Durable Object. Ele confere a senha, junta as pessoas, passa a conversa e a voz e guarda as últimas mensagens e as contas. `casa/ao-vivo.js` é a parte da página: pede a senha e faz para o jogo o papel que o Claude faz lá.

1. No painel da Cloudflare, em Workers & Pages, crie um projeto importando este repositório. Não é preciso mudar nada na tela.
2. Nas configurações do projeto, em Variables and Secrets, crie um segredo chamado `SENHA`, com pelo menos 6 letras. Sem ele ninguém entra.

A senha nunca fica no repositório. Trocar o segredo desconecta quem entrou com a antiga assim que a pessoa recarregar.

### Contas

Depois da senha, cada pessoa pode criar uma conta com usuário e PIN. O personagem, as moedas, as missões e as coleções ficam no servidor e voltam em qualquer aparelho. Quem não quer conta joga como visitante, e tudo fica só no aparelho. O servidor não pede e-mail e não guarda o PIN, só um resumo dele.

Para ajudar quem esquece o PIN, crie outro segredo, chamado `DONO`, com pelo menos 10 letras, diferente da `SENHA`. Depois abra `/dono.html` no site e entre com ele: a página lista os usuários e dá um PIN provisório, que a pessoa troca ao entrar.

### Resumo público

`GET /ao-vivo/resumo` devolve sem senha apenas totais, contagem de conexões online, lugares mais visitados e versão. O widget pode usar esses totais. O campo `jogadores` continua sendo uma lista, agora sempre vazia. Em grupos pequenos, os totais ainda podem dar pistas sobre a atividade de uma pessoa.

### Resumo do dono

Use `POST /ao-vivo/dono` com JSON contendo `dono` (segredo DONO) e `fazer` igual a `resumo`. A resposta inclui até 100 jogadores com nome de conta, personagem, segundos totais e de hoje e identificador de rosto. Para ler o PNG, envie outra requisição à mesma rota com `dono`, `fazer` igual a `rosto` e `j` igual ao identificador. Não coloque DONO no widget, em links ou nos arquivos públicos. O antigo GET de rostos deixa de funcionar. Cópias já armazenadas em cache podem durar até 24 horas.

### Validação e testes

O servidor aceita saldos inteiros de 0 a 99.999 em texto ou uma conta ainda sem saldo. Ainda falta validar a origem dos ganhos e gastos. Rode `node --test tests/*.mjs` com Node 24 para testar as rotas localmente.

Para testar no computador, ponha `SENHA=alguma-coisa` em um arquivo `.dev.vars` e rode `npx wrangler dev`.
