/* Conversa com histórico, sem dependências. O artefato declara as capacidades db e room.

   const conversa = Conversa.criar({lista: <ol>, nota: <p>, limpar: <button>});
   conversa.nova({id, nome, texto, minha, gravo})   mensagem ao vivo, minha ou de outra pessoa
   conversa.aviso('Ana entrou na sala')             linha que não fica guardada
   conversa.podeGravar                              true/false; divulgue em room.presence como w: 1 ou 0
   conversa.aoMudar = f                             chamada quando podeGravar muda: divulgue de novo
   Conversa.eleita(room.peers())                    true se esta página grava pelas pessoas que não podem

   id: "<peer>-<número da mensagem>", igual em todas as páginas; é o que evita linha repetida.
     Minha: peer de quem tem sameTab em room.peers(). De outra pessoa: o peer dela.
   gravo: na minha mensagem, true. Na de outra pessoa: !presence.w && Conversa.eleita(room.peers())

   Quem tem papel de Leitor não consegue gravar no db. Por isso, uma página que pode gravar guarda
   também as mensagens dessas pessoas. Se ninguém na sala puder gravar, a mensagem só aparece ao vivo.
   Ficam guardadas as últimas GUARDA mensagens; as mais antigas são apagadas aos poucos.
   A lista pode ficar escondida; o botão "limpar" só aparece para quem pode editar o artefato. */
const Conversa = (() => {
  const GUARDA = 300, COLECAO = 'conversa', ID = /^[\w.~-]{1,80}$/;
  const cortar = (v, n) => Array.from(typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g, ' ') : '').slice(0, n).join('');
  const hora = t => { const d = new Date(t), h = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return d.toDateString() === new Date().toDateString() ? h : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + h; };

  // De todas as páginas abertas que podem gravar, grava a de menor peer. Todas chegam à mesma resposta.
  const eleita = peers => { const p = peers.filter(o => o.kind === 'viewer' && o.presence.w === 1).map(o => [o.peer, o.sameTab]).sort((a, b) => a[0] < b[0] ? -1 : 1)[0]; return !!p && p[1]; };

  function criar({ lista, nota, limpar }) {
    const linhas = new Map(), guardadas = new Set(), minhas = new Set();
    let col = null, pode = false, pronta = false, falhou = false, apagando = false;
    lista.setAttribute('aria-live', 'off'); setTimeout(() => lista.setAttribute('aria-live', 'polite'), 6000);

    function por(id, t, nome, texto) {
      if (linhas.has(id) || api.calado?.(id.slice(0, id.lastIndexOf('-')))) return; nome = Segura.texto(nome, api.filtro); if (nome) texto = Segura.texto(texto, api.filtro);
      const li = document.createElement('li'), h = document.createElement('time'); h.textContent = hora(t); li.append(h);
      if (nome) { const b = document.createElement('b'); b.textContent = nome + (minhas.has(id) ? ' (você)' : '') + ': '; li.append(b); }
      li.append(texto); linhas.set(id, { t, li });
      const fim = lista.scrollHeight - lista.scrollTop - lista.clientHeight < 40;
      let antes = lista.lastElementChild; while (antes && antes._t > t) antes = antes.previousElementSibling;
      li._t = t; antes ? antes.after(li) : lista.prepend(li);
      if (fim) lista.scrollTop = lista.scrollHeight;
      if (linhas.size > GUARDA + 100) { const [k] = [...linhas].sort((a, b) => a[1].t - b[1].t)[0]; tirar(k); }
    }
    function tirar(id) { linhas.get(id)?.li.remove(); linhas.delete(id); }
    function explicar() {
      if (!nota) return;
      nota.textContent = falhou ? 'Nesta visita, a conversa não fica guardada.' : !pronta ? 'Buscando a conversa anterior…'
        : pode ? `As últimas ${GUARDA} mensagens ficam guardadas. ${window.claude?.site ? 'Só quem tem a senha pode ler.' : 'Só quem foi convidado para editar ou colaborar pode ler.'}`
        : 'Você vê a conversa anterior. O que você escrever fica guardado se houver aqui alguém que possa gravar.';
    }
    const falha = () => { falhou = true; mudar(false); };
    function mudar(v) { const antes = pode; pode = v; explicar(); if (antes !== v) api.aoMudar?.(v); }

    async function gravar(id, nome, texto, t) {
      if (!col || !pode || guardadas.has(id)) return;
      const doc = { n: nome, s: texto, t };
      for (let vez = 0; vez < 2; vez++) {
        try { await col.doc(id).set(doc); return; }
        catch (e) {
          if (e?.code === 'invalid_argument') return mudar(false); // esta pessoa não pode gravar
          if (e?.code !== 'unavailable') { if (nota) nota.textContent = 'A última mensagem não foi guardada.'; return; }
          await new Promise(r => setTimeout(r, 500 + Math.random() * 1000));
        }
      }
      if (nota) nota.textContent = 'A última mensagem não foi guardada.';
    }

    const api = {
      aoMudar: null, filtro: true, calado: null,
      get podeGravar() { return pode; },
      nova({ id, nome, texto, minha, gravo }) {
        if (!ID.test(id)) return; nome = cortar(nome, 40); texto = cortar(texto, 300); if (minha) minhas.add(id);
        if (linhas.has(id)) return; const t = Date.now(); por(id, t, nome, texto); if (gravo) gravar(id, nome, texto, t);
      },
      aviso(texto) { por('aviso-' + Math.random().toString(36).slice(2), Date.now(), '', texto); }
    };

    if (limpar) {
      let armado = 0; const texto = limpar.textContent; limpar.hidden = true;
      limpar.addEventListener('click', async () => {
        if (apagando) return;
        if (Date.now() > armado) { armado = Date.now() + 5000; limpar.textContent = 'Apagar para todos?'; setTimeout(() => { if (!apagando) limpar.textContent = texto; }, 5000); return; }
        armado = 0; apagando = true; limpar.textContent = 'Apagando…'; let erro = false;
        for (const id of [...guardadas]) { try { await col.doc(id).delete(); } catch { erro = true; break; } }
        if (!erro) for (const id of [...linhas.keys()]) tirar(id); else if (nota) nota.textContent = 'Não foi possível apagar tudo. Tente de novo.';
        apagando = false; limpar.textContent = texto;
      });
    }

    explicar();
    (async () => {
      const usar = n => Promise.resolve(window.claude?.use?.(n)).catch(() => null);
      const demora = setTimeout(() => { if (!pronta && nota) nota.textContent = 'A conversa anterior ainda não chegou.'; }, 10000);
      const [db, user] = await Promise.all([usar('db'), usar('user')]);
      if (!db) { clearTimeout(demora); return falha(); }
      col = db.collection(COLECAO);
      col.orderBy('t', 'desc').limit(GUARDA + 50).onSnapshot(s => {
        for (const c of s.docChanges()) {
          const id = c.doc.id; if (c.type === 'removed') { guardadas.delete(id); tirar(id); continue; }
          const d = c.doc.data(); guardadas.add(id); if (Number.isFinite(d.t) && typeof d.s === 'string') por(id, Math.min(d.t, Date.now()), cortar(d.n, 40) || 'Visitante', cortar(d.s, 300));
        }
        if (!s.metadata.fromCache && !pronta) { pronta = true; clearTimeout(demora); explicar(); lista.scrollTop = lista.scrollHeight; }
        // só quem acabou de escrever apaga o excesso, para não haver várias páginas apagando juntas
        if (pode && !apagando && !s.metadata.fromCache && s.size > GUARDA && minhas.has(s.docs[0].id)) s.docs.slice(GUARDA).forEach(d => col.doc(d.id).delete().catch(() => {}));
      }, falha);
      const v = user ? await user.can('data.write') : null; mudar(v !== false);
      if (limpar && user && await user.canEdit()) limpar.hidden = false;
    })();
    return api;
  }
  return { criar, eleita };
})();
