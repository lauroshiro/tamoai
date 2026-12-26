# tamoAI

## Pendências

`casa/pendencias.json` lista tudo o que está pendente no jogo, da mais importante para a menos importante.

Sempre que uma pendência surgir, mudar ou terminar, atualize esse arquivo no mesmo commit da mudança:

- Formato: `{"atualizado":"AAAA-MM-DD","itens":[{"titulo":"...","estado":"..."}]}`.
- `titulo` tem até 40 letras. `estado` é `fazendo`, `a fazer` ou `travado` (espera uma resposta ou está em pausa).
- O que terminou sai da lista. `atualizado` recebe a data do dia.
- O arquivo é público, no repositório e no site: nada de senha, nome de jogador ou dado pessoal.
