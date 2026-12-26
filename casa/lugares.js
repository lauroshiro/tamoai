/* The list of places. Each one lives in its own file (lugares/<id>.js), read only when somebody goes there.
   n = island number, id = file name, grupo = heading in the map, pronto = already open to the public.
   Lugares.carregar(n) resolves to true when the island is on the grid. */
const Lugares = (() => {
  const T = [
    [4, 'jogos', 'Sala de jogos', 'Bairro', 1], [5, 'burger', 'burgerQueen', 'Bairro', 1],
    [39, 'natal', 'Vila de Natal', 'Passeios', 1], [11, 'praia', 'Praia', 'Passeios', 1], [13, 'parque', 'Parque de diversões', 'Passeios', 1], [14, 'zoo', 'Zoológico', 'Passeios', 1], [30, 'lago', 'Lago', 'Passeios', 1], [31, 'camping', 'Camping', 'Passeios', 1], [16, 'museu', 'Museu', 'Passeios', 1], [42, 'bosque', 'Bosque', 'Passeios', 1], [41, 'catedral', 'Catedral reformada', 'Passeios', 1], [40, 'arvore', 'Casa na árvore', 'Passeios', 0],
    [20, 'padaria', 'Padaria', 'Comer', 1], [21, 'sorveteria', 'Sorveteria', 'Comer', 1], [22, 'japones', 'Restaurante japonês', 'Comer', 1], [23, 'pizzaria', 'Pizzaria', 'Comer', 1],
    [12, 'cinema', 'Cinema', 'Diversão', 1], [25, 'karaoke', 'Karaokê', 'Diversão', 1], [26, 'balada', 'Balada anos 80', 'Diversão', 1], [27, 'boliche', 'Boliche', 'Diversão', 1], [28, 'kart', 'Kartódromo', 'Diversão', 1], [29, 'estadio', 'Estádio', 'Diversão', 1],
    [99, 'exemplo', 'Exemplo', 'Teste', 0], [33, 'pet', 'Pet shop', 'Serviços', 1], [34, 'roupas', 'Loja de roupas', 'Serviços', 1], [37, 'escolinha', 'Escolinha', 'Serviços', 1], [35, 'faculdade', 'Faculdade', 'Serviços', 1], [36, 'coworking', 'Coworking', 'Serviços', 1],
    [17, 'meloy', 'MeloyRerlin', 'Compras', 1], [15, 'topstop', 'Topstop', 'Compras', 1], [19, 'carros', 'Geep', 'Compras', 1], [24, 'brinquedos', 'MenteDivertida', 'Compras', 1],
    [86, 'central', 'Royal Parc', 'Apartamentos', 1], [94, 'cobertura', 'Cobertura do Royal Parc', 'Apartamentos', 1], [84, 'academia', 'Academia do Royal Parc', 'Apartamentos', 1], [95, 'kids', 'Área kids do Royal Parc', 'Apartamentos', 1], [85, 'ipes', 'El Meridiano', 'Apartamentos', 1]
  ].map(([n, id, nome, grupo, pronto]) => ({ n, id, nome, grupo, pronto: !!pronto })), arvore = T.find(l => l.id === 'arvore'); arvore.senha = 'jujuba'; arvore.dica = 'Só entra quem sabe o nome do sapo do Téo. Ele vive na pracinha.';
  const por = Object.fromEntries(T.map(l => [l.n, l])), wait = {};
  function carregar(n) {
    if (n < 4 || Casa.PLACES[n]) return wait[n] || Promise.resolve(true); if (!por[n]) return Promise.resolve(false);
    return wait[n] ||= new Promise(ok => {
      const s = document.createElement('script'); s.src = 'lugares/' + por[n].id + '.js'; const t = setTimeout(() => s.onerror(), 20000);
      s.onload = async () => { clearTimeout(t); await Casa.PLACES[n]?.precisa; if (Casa.PLACES[n]) return ok(true); s.onerror(); }; s.onerror = () => { clearTimeout(t); delete wait[n]; s.remove(); ok(false); }; document.head.append(s);
    });
  }
  // a file shared by several places, read once: lugares/<nome>.js. A place that needs one says precisa: Lugares.junto('nome')
  const extra = {}, junto = nome => extra[nome] ||= nome === 'natureza' && typeof Natureza !== 'undefined' ? Promise.resolve(true) : new Promise(ok => { const s = document.createElement('script'); s.src = 'lugares/' + nome + '.js'; s.onload = () => ok(true); s.onerror = () => { delete extra[nome]; s.remove(); ok(false); }; document.head.append(s); });
  return { LISTA: T, por, carregar, junto };
})();
