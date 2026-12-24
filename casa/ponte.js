/* Segundo caminho para jogar junto. A sala do Claude (room) às vezes não aceita quem foi convidado de fora; o banco (db) aceita
   editores convidados. Quem está sem sala deixa a sua presença em um documento e quem tem sala faz o mesmo enquanto houver
   alguém assim por perto. Sem ninguém de fora, nada é gravado.
   Ponte.criar({ sala, banco }) -> { presence, peers, onPeers, onConnection, entra(sala), get sala() }   mesmas chamadas da sala
   manda(pacotes) e onVoz(f(peer, pacotes)): a voz de quem está sem sala, ou para quem está. naPonte(peer): essa pessoa só me alcança por aqui.
   Voz: lugares/aovivo/voz/<peer>-<0 a 3> = { a: pacotes, s: ordem, t, sem }; some 12 s depois da última fala
   Documento: lugares/aovivo/gente/<peer> = { p: presença em JSON, t: relógio de quem gravou, sem: 1 se está sem sala } */
const Ponte = (() => {
  const PASSO = 700, PULSO = 15000, VIVE = 45000, LIXO = 36e5;
  function criar({ banco }) {
    const eu0 = 'b' + Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 8), gente = banco?.collection('lugares/aovivo/gente'), docs = new Map(); // peer -> { peer, presence, sem, s, visto }
    const CHAVE = 'casa.ponte'; let velho = null; try { velho = localStorage.getItem(CHAVE); localStorage.setItem(CHAVE, eu0); } catch { /* private window */ }
    if (gente && /^b[a-z0-9]{8,24}$/.test(velho || '')) gente.doc(velho).delete().catch(() => {}); // this device came back: its last page is over
    let sala = null, minha = {}, ouve = null, liga = null, desliga = null, lido = false, ligado = null, soltar = [];
    let meu = eu0, gravando = false, sujo = false, ultimo = 0, passo = PASSO, erros = 0;
    const agora = () => performance.now(), semSala = () => !sala, vivos = () => [...docs.values()].filter(o => o.peer !== meu && agora() - o.visto < VIVE && (semSala() || o.sem) && !fantasma(o));
    // a phone that closes the page without saying goodbye leaves its old self behind: when the same person comes back, the silent copy goes
    const quem = o => o.par ? o.par.presence.n + JSON.stringify(o.par.presence.l) : o.peer, fantasma = o => !!o.par?.presence.n && agora() - o.visto > PULSO + 4000 && (o.par && minha.n + JSON.stringify(minha.l) === quem(o) || [...docs.values()].some(q => q !== o && q.visto > o.visto && quem(q) === quem(o)));
    const outros = () => { const l = sala ? sala.peers().map(o => o.peer) : []; return vivos().filter(o => !l.includes(o.peer)).map(o => o.par); };
    const todos = () => [...(sala ? sala.peers() : [{ peer: meu, sameTab: true, isMe: true, kind: 'viewer', guest: false, by: null, presence: minha }]), ...outros()];
    let antes = new Map(); const avisa = (left = []) => { const l = outros(), hoje = new Map(l.map(o => [o.peer, o])), foram = [...antes.values()].filter(o => !hoje.has(o.peer)); antes = hoje; ouve?.({ peers: todos(), left: [...left, ...foram], joined: [], updated: [] }); };
    const estado = () => { const on = sala ? sala.connected?.() !== false : lido && !!gente; if (on !== ligado) { ligado = on; liga?.(on); } };
    const precisa = () => gente && (semSala() ? lido : vivos().some(o => o.sem));
    async function grava() {
      if (gravando || !sujo || !precisa() || !minha.n && !minha.lb) return; const espera = passo - (agora() - ultimo); if (espera > 0) return void setTimeout(grava, espera + 5);
      gravando = true; sujo = false; ultimo = agora(); try { await gente.doc(meu).set({ p: JSON.stringify(minha), t: Date.now(), sem: semSala() ? 1 : 0 }); passo = PASSO; erros = 0; } catch (e) { sujo = true; passo = Math.min(20000, passo * 2); if (++erros > 5 && semSala()) { gravando = false; return desliga?.({ code: 'banco-' + (e?.code || 'recusou') }); } }
      gravando = false; if (sujo) setTimeout(grava, passo);
    }
    const some = () => { if (ultimo && gente) gente.doc(meu).delete().catch(() => {}); };
    // speech, about a second per document, over four documents in turn so that none is overwritten before it is heard
    const falas = banco?.collection('lugares/aovivo/voz'), ouvidas = new Map(); let ordem = 0, fila = [], mandando = false, pausa = 0, faxina = 0, usadas = new Set(), aoOuvir = null, prontoVoz = false;
    const limpaVoz = () => { clearTimeout(faxina); usadas.forEach(k => falas.doc(k).delete().catch(() => {})); usadas = new Set(); };
    async function manda(a) {
      if (!falas || !a.length || agora() < pausa) return; fila.push(a); if (fila.length > 3) fila.shift(); if (mandando) return; mandando = true;
      while (fila.length) { const l = fila.shift(), s = ++ordem, k = meu + '-' + s % 4; usadas.add(k); try { await falas.doc(k).set({ a: l, s, t: Date.now(), sem: semSala() ? 1 : 0 }); } catch { fila = []; pausa = agora() + 4000; } }
      mandando = false; clearTimeout(faxina); faxina = setTimeout(limpaVoz, 12000);
    }
    if (falas) {
      falas.onSnapshot(q => {
        const novas = []; q.docs.slice(0, 120).forEach(d => {
          const v = d.data(); if (!v || !Array.isArray(v.a)) return; const k = v.t + '|' + v.s; if (ouvidas.get(d.id) === k) return; ouvidas.set(d.id, k); const peer = d.id.replace(/-[0-3]$/, '');
          if (!prontoVoz) { if (Math.abs(Date.now() - v.t) > 6e5) falas.doc(d.id).delete().catch(() => {}); return; } if (peer === meu || sala && v.sem !== 1) return; novas.push([+v.s || 0, peer, v.a]);
        });
        if (!q.metadata?.fromCache) prontoVoz = true; novas.sort((a, b) => a[0] - b[0]).forEach(([, p, a]) => aoOuvir?.(p, a));
      }, () => {});
      addEventListener('pagehide', limpaVoz);
    }
    if (gente) {
      gente.onSnapshot(s => {
        const vistos = new Set(); let mudou = !lido && !s.metadata?.fromCache; if (mudou) lido = true;
        s.docs.slice(0, 80).forEach(d => {
          const v = d.data(); vistos.add(d.id); if (d.id === meu || !v || typeof v.p !== 'string' || v.p.length > 6000) return; const k = v.t + '|' + v.sem, a = docs.get(d.id); if (a && a.k === k) return;
          if (!a) { const idade = Math.abs(Date.now() - v.t); if (!(idade < LIXO)) { if (lido && Number.isFinite(idade)) gente.doc(d.id).delete().catch(() => {}); return; } if (idade > VIVE * 2) return void docs.set(d.id, { peer: d.id, k, visto: -1e9 }); } // left behind: counts only when it moves
          let p = null; try { p = JSON.parse(v.p); } catch { return; } if (!p || typeof p !== 'object' || Array.isArray(p)) return;
          docs.set(d.id, { peer: d.id, k, sem: v.sem === 1, visto: agora(), par: Object.freeze({ peer: d.id, sameTab: false, isMe: false, kind: 'viewer', guest: true, by: null, presence: p }) }); mudou = true;
        });
        if (ultimo && lido && !gravando && !vistos.has(meu) && precisa()) sujo = true; // another tab of the same device cleaned it
        docs.forEach((o, k) => { if (!vistos.has(k)) { docs.delete(k); mudou = true; } });
        if (mudou) { const tinha = antes.size; avisa(); estado(); if (precisa() && (semSala() || antes.size > tinha)) { sujo = true; } grava(); }
      }, e => { lido = false; if (semSala()) desliga?.({ code: 'banco-' + (e?.code || 'erro') }); });
      const t = setInterval(() => { const n = antes.size; if (vivos().length !== n || outros().length !== n) avisa(); if (precisa() && agora() - ultimo > PULSO) { sujo = true; grava(); } }, 3000); soltar.push(() => clearInterval(t));
      addEventListener('pagehide', some);
    }
    return {
      get sala() { return sala; }, peers: todos, manda, onVoz(f) { aoOuvir = f; }, naPonte: id => outros().some(o => o.peer === id),
      presence(p) { minha = { ...minha, ...p }; sujo = true; grava(); return sala ? sala.presence(p) : Promise.resolve(); },
      onPeers(f, erro) { ouve = f; desliga = erro; queueMicrotask(() => avisa()); }, onConnection(f) { liga = f; ligado = null; queueMicrotask(estado); },
      // the room answered, now or later: it becomes the main way and the database only serves who has none
      entra(r) {
        const cai = e => { if (sala !== r) return; const foram = r.peers().filter(o => !o.sameTab); some(); sala = null; meu = eu0; ligado = null; docs.delete(meu); if (!gente) return desliga?.(e); avisa(foram); estado(); sujo = true; grava(); };
        some(); sala = r; ultimo = 0; r.onPeers(c => { if (sala !== r) return; const m = c.peers.find(o => o.sameTab); if (m) meu = m.peer; docs.delete(meu); antes = new Map(outros().map(o => [o.peer, o])); ouve?.({ ...c, peers: todos() }); }, cai); r.onConnection(estado, cai); if (minha.n) r.presence(minha).catch(() => {}); avisa();
      }
    };
  }
  return { criar };
})();
