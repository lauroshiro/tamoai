/* WhatsUp: as conversas privadas do jogo, só na versão em site, para quem tem conta.
   Zap.criar({ zap, janela, botao, conta, pessoa, filtro, abriu, novas, toca, topo }) -> { abre(v), aberto }
     zap      a ponte com o servidor (ao-vivo.js): nome, ouve(f), pede(o que, dados)
     pessoa   (peer) -> { name, look } de quem está jogando agora, ou undefined
   O servidor só entrega cada mensagem a quem é do grupo. Aqui tudo entra com textContent. */
const Zap = (() => {
  const MAX = 10, ERROS = { 'nao-existe': q => `Não achei a conta ${q || ''}.`, 'ja-esta': q => `${q} já está no grupo.`, cheio: () => `O grupo vai até ${MAX} pessoas.`, muitos: q => `${q || 'Você'} já está em conversas demais.`, espere: () => 'Calma! Espere uns segundinhos.', fora: () => 'Você não está mais nessa conversa.', 'so-voce': () => 'Escolha outra pessoa.', sessao: () => 'Entre na sua conta de novo.' };
  const AVISO = 'Só quem está na conversa recebe as mensagens. Elas ficam guardadas, e quem cuida do servidor do jogo consegue ler.';
  const hora = t => { const d = new Date(t); return d.toDateString() === new Date().toDateString() ? d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  const cria = (t, cls, texto) => { const e = document.createElement(t); if (cls) e.className = cls; if (texto) e.textContent = texto; if (t === 'button') e.type = 'button'; return e; };

  function criar(A) {
    const { zap, janela: W } = A; let lista = [], tela = 'lista', atual = null, vez = 0;
    const volta = cria('button', 'zvolta', '‹'), titulo = cria('h2'), mais = cria('button', 'zmais'), fecha = cria('button', 'zmais', '×'), cab = cria('div', 'zcab'), corpo = cria('div', 'zcorpo'), diz = cria('p', 'zdiz');
    volta.setAttribute('aria-label', 'Voltar'); fecha.setAttribute('aria-label', 'Fechar o WhatsUp'); diz.setAttribute('role', 'status'); cab.append(volta, titulo, mais, fecha); W.append(cab, corpo, diz); fecha.onclick = () => abre(false);
    const fala = t => { diz.textContent = t || ''; }, erro = r => { if (r?.erro) fala((ERROS[r.erro] || (() => 'Sem conexão agora. Tente de novo.'))(r.quem)); return !!r?.erro; };
    const outros = o => o.gente.filter(n => n !== zap.nome), nomeDe = o => o.nome || outros(o).join(', ') || 'Só você', limpo = t => Segura.texto(t, A.filtro());
    const conta = () => A.novas(lista.reduce((s, o) => s + o.novas, 0));
    const busca = async () => { const r = await zap.pede('lista'); if (!r.erro) { lista = r.v; conta(); } return r; };
    function monta(t, nome, acao, ...filhos) { tela = t; volta.hidden = t === 'lista'; titulo.textContent = nome; titulo.className = nome === 'WhatsUp' ? '' : 'zt'; mais.hidden = !acao; if (acao) { mais.textContent = acao[0]; mais.setAttribute('aria-label', acao[1]); mais.onclick = acao[2]; } fala(''); corpo.className = 'zcorpo z' + t; corpo.replaceChildren(...filhos); }

    function semConta() { const b = cria('button', 'vai', 'Entrar ou criar conta'); b.onclick = A.conta; atual = null; monta('lista', 'WhatsUp', null, cria('p', '', 'O WhatsUp é o celular do tamoAI: conversas privadas com até ' + MAX + ' pessoas.'), cria('p', '', 'Ele precisa de uma conta, para o servidor saber a quem entregar cada mensagem.'), b); }
    async function telaLista(puxa = true) {
      if (!zap.nome) return semConta(); atual = null; const v = ++vez, ul = cria('ul', 'zlista');
      const enche = () => ul.replaceChildren(...(lista.length ? lista.map(o => {
        const li = cria('li'), b = cria('button'), d = cria('span', 'zq'), n = cria('b', '', nomeDe(o)), f = cria('small', '', o.fim ? limpo((o.fim.de ? (o.fim.de === zap.nome ? 'Você' : o.fim.de) + ': ' : '') + o.fim.s) : 'Conversa nova'); d.append(n, f); b.append(d, cria('time', '', hora(o.t))); if (o.novas) { const i = cria('i', '', o.novas > 99 ? '99+' : String(o.novas)); i.setAttribute('aria-label', o.novas + ' não lidas'); b.append(i); } b.onclick = () => conversa(o.g); li.append(b); return li;
      }) : [cria('li', 'zvazio', 'Nenhuma conversa ainda. Toque em + para começar uma.')]));
      monta('lista', 'WhatsUp', ['+', 'Nova conversa', () => escolhe()], ul, cria('p', 'zaviso', AVISO)); enche(); if (puxa) { const r = await busca(); if (v !== vez) return; if (!erro(r)) enche(); }
    }
    // pick who comes: people playing now show their character, anybody else by the user name. g: adding to a group that exists
    async function escolhe(g) {
      const v = ++vez, tem = g ? lista.find(o => o.g === g)?.gente || [] : [zap.nome], quer = new Set(), ul = cria('ul', 'zgente'), f = cria('form', 'zform'), i = cria('input'), ad = cria('button', '', 'Incluir'), nome = cria('input'), vai = cria('button', 'vai', g ? 'Colocar no grupo' : 'Começar'), cab2 = tem.length;
      i.maxLength = 16; i.placeholder = 'Nome de usuário'; i.setAttribute('aria-label', 'Nome de usuário'); i.autocapitalize = 'none'; i.autocomplete = nome.autocomplete = 'off'; ad.type = 'submit'; f.append(i, ad); nome.maxLength = 24; nome.placeholder = 'Nome do grupo (se quiser)'; nome.setAttribute('aria-label', 'Nome do grupo'); nome.className = 'znome';
      const conta2 = () => { vai.disabled = !quer.size; nome.hidden = !!g || quer.size < 2; fala(quer.size ? `${cab2 + quer.size} de ${MAX} pessoas` : ''); };
      const poe = (n, p, marcado) => { const li = cria('li'), l = cria('label'), c = cria('input'), q = cria('canvas'), t = cria('span', 'zq'); c.type = 'checkbox'; q.width = q.height = 24; if (p) Avatar.draw(q.getContext('2d'), p.look, { x: 12, topo: 5, dir: 's', pose: 'stand' }); t.append(cria('b', '', p ? p.name : n)); if (p && p.name !== n) t.append(cria('small', '', 'conta ' + n)); c.onchange = () => { if (c.checked && cab2 + quer.size >= MAX) { c.checked = false; return fala(ERROS.cheio()); } c.checked ? quer.add(n) : quer.delete(n); conta2(); }; l.append(c, q, t); li.append(l); ul.append(li); if (marcado) { c.checked = true; c.onchange(); } };
      f.onsubmit = e => { e.preventDefault(); const n = i.value.trim(); if (!n) return; if ([...tem, ...quer].some(x => x.toLowerCase() === n.toLowerCase())) return fala(`${n} já está na lista.`); ul.querySelector('.zvazio')?.remove(); poe(n, null, true); i.value = ''; };
      vai.onclick = async () => {
        vai.disabled = true; if (!g) { const r = await zap.pede('cria', { gente: [...quer], nome: nome.value.trim() }); if (erro(r)) { vai.disabled = false; return; } await busca(); return conversa(r.v); }
        for (const u of quer) { const r = await zap.pede('poe', { g, u }); if (erro(r)) { quer.delete(u); vai.disabled = false; return; } quer.delete(u); } await busca(); conversa(g);
      };
      monta('escolhe', g ? 'Colocar gente' : 'Nova conversa', null, cria('p', '', 'Jogando agora:'), ul, f, nome, vai); if (g) corpo.prepend(cria('p', 'zaviso', 'Quem entra agora só lê o que for escrito daqui em diante.')); conta2(); volta.onclick = () => g ? conversa(g) : inicio();
      const r = await zap.pede('gente'); if (v !== vez || erro(r)) return; const l = r.v.filter(o => !tem.includes(o.nome)); l.forEach(o => poe(o.nome, A.pessoa(o.peer))); if (!l.length && !ul.children.length) ul.append(cria('li', 'zvazio', 'Ninguém com conta está aqui agora. Inclua pelo nome de usuário.'));
    }
    function sobre(g) {
      ++vez; const o = lista.find(x => x.g === g); if (!o) return inicio(); const ul = cria('ul', 'zgente'), sai = cria('button', '', 'Sair da conversa'), ad = cria('button', 'vai', 'Colocar mais gente'); let certo = 0; o.gente.forEach(n => ul.append(cria('li', '', n + (n === zap.nome ? ' (você)' : '')))); ad.disabled = o.gente.length >= MAX; ad.onclick = () => escolhe(g);
      sai.onclick = async () => { if (Date.now() > certo) { certo = Date.now() + 5000; sai.textContent = 'Sair mesmo?'; setTimeout(() => { sai.textContent = 'Sair da conversa'; }, 5000); return; } if (!erro(await zap.pede('sai', { g }))) inicio(); };
      monta('sobre', nomeDe(o), null, cria('p', '', `${o.gente.length} de ${MAX} pessoas`), ul, ad, sai, cria('p', 'zaviso', AVISO)); volta.onclick = () => conversa(g);
    }
    async function conversa(g) {
      const v = ++vez, o = lista.find(x => x.g === g); if (!o) return inicio(); const ol = cria('ol', 'zlinhas'), f = cria('form', 'zform'), i = cria('input'), b = cria('button', 'vai', 'Enviar'); let ult = 0; ol.setAttribute('aria-live', 'polite');
      i.maxLength = 300; i.autocomplete = 'off'; i.placeholder = 'Mensagem'; i.setAttribute('aria-label', 'Mensagem'); b.type = 'submit'; f.append(i, b); volta.onclick = () => inicio();
      const poe = m => { if (m.i <= ult) return; ult = m.i; const li = cria('li', !m.de ? 'zjogo' : m.de === zap.nome ? 'zmeu' : ''); if (m.de && m.de !== zap.nome) li.append(cria('b', '', m.de)); li.append(cria('span', '', limpo(m.s))); if (m.de) li.append(cria('time', '', hora(m.t))); const fim = ol.scrollHeight - ol.scrollTop - ol.clientHeight < 60; ol.append(li); if (fim || m.de === zap.nome) ol.scrollTop = 1e6; };
      f.onsubmit = async e => { e.preventDefault(); const s = i.value.trim(); if (!s) return; i.value = ''; const r = await zap.pede('manda', { g, s }); if (erro(r)) { if (!i.value) i.value = s; return; } fala(''); poe(r.v); };
      atual = null; monta('conversa', nomeDe(o), ['⋯', 'Quem está na conversa', () => sobre(g)], ol, f); ol.append(cria('li', 'zaviso', AVISO)); if (!A.toque) i.focus(); const r = await zap.pede('abre', { g }); if (v !== vez) return; if (erro(r)) return; r.v.forEach(poe); ol.scrollTop = 1e6; o.novas = 0; conta(); atual = { g, poe, busca: async () => { const q = await zap.pede('abre', { g }); if (v === vez && !q.erro) q.v.forEach(poe); } };
    }
    const inicio = () => { atual = null; telaLista(); };

    zap.ouve(async (k, m) => {
      if (k === 'liga') { await busca(); if (W.hidden) return; atual ? atual.busca() : tela === 'lista' && telaLista(false); return; }
      if (k === 'recado') {
        const aqui = !W.hidden && atual?.g === m.g && !document.hidden; if (!W.hidden && atual?.g === m.g) atual.poe(m.m); if (aqui) zap.pede('lida', { g: m.g }); else if (m.m.de && m.m.de !== zap.nome) A.toca();
        const o = lista.find(x => x.g === m.g); if (!o) await busca(); else { o.t = m.m.t; o.fim = { de: m.m.de, s: m.m.s }; if (!aqui && m.m.de && m.m.de !== zap.nome) o.novas++; lista.sort((a, b) => b.t - a.t); conta(); }
      } else await busca();
      if (W.hidden) return; if (tela === 'lista') telaLista(false); else if (atual && k === 'grupos') { const o = lista.find(x => x.g === atual.g); if (o) titulo.textContent = nomeDe(o); else inicio(); }
    });
    function abre(v) { if (v === !W.hidden) return; W.hidden = !v; A.abriu(v); if (v) { telaLista(); (A.toque ? W : mais.hidden ? fecha : mais).focus({ preventScroll: true }); } else { ++vez; atual = null; tela = 'lista'; } A.botao.setAttribute('aria-expanded', v); }
    volta.onclick = () => inicio(); W.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); abre(false); } });
    return { abre, get aberto() { return !W.hidden; } };
  }
  return { criar };
})();
