/* A parte da página na versão em site: pede a senha e oferece ao jogo o mesmo window.claude.use(...) que ele usa dentro do Claude,
   só que ligado ao servidor deste repositório (site/servidor.js). Existem 'room' (presença e canais) e 'db' (conversa e lugares).
   Sem servidor, como em um arquivo aberto do computador, o jogo segue para uma pessoa só. */
(() => {
  if (window.claude) return;
  const guarda = { get(k) { try { return localStorage.getItem('tamo.' + k); } catch { return null; } }, set(k, v) { try { v === null ? localStorage.removeItem('tamo.' + k) : localStorage.setItem('tamo.' + k, v); } catch { /* janela privada */ } } };
  const sorteia = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => (b % 36).toString(36)).join(''), erro = c => Object.assign(Error(c), { code: c });
  let ap = guarda.get('aparelho'); if (!/^[a-z0-9]{24}$/.test(ap || '')) guarda.set('aparelho', ap = sorteia()); const aba = sorteia();

  /* ---------- a conexão ---------- */
  let ws = null, eu = '', ligado = false, minha = {}, enviada = {}, espera = 0, ultimo = 0, tenta = 0, bate = 0, n = 0; const outros = new Map(), canais = new Map(), pedidos = new Map(), ouvePeers = new Set(), ouveLiga = new Set(), colecoes = new Map();
  let pronto; const primeira = new Promise(ok => { pronto = ok; });
  const manda = o => { if (ws?.readyState !== 1) return false; ws.send(JSON.stringify(o)); return true; };
  const faz = p => Object.freeze({ ...p, presence: p.presence }), euMesmo = () => faz({ peer: eu, sameTab: true, isMe: true, kind: 'viewer', guest: false, by: null, presence: minha }), peers = () => [euMesmo(), ...outros.values()];
  const avisa = (m = {}) => { const c = { peers: peers(), joined: [], left: [], updated: [], ...m }; ouvePeers.forEach(f => { try { f(c); } catch (e) { console.error(e); } }); }, liga = v => { if (v === ligado) return; ligado = v; ouveLiga.forEach(f => f(v)); };
  // a presença sai no máximo 8 vezes por segundo, e só o que mudou
  function envia(tudo) {
    clearTimeout(espera); espera = 0; if (!ligado) return; const p = {}; if (tudo) Object.assign(p, minha); else { for (const k in minha) if (JSON.stringify(minha[k]) !== enviada[k]) p[k] = minha[k]; for (const k in enviada) if (!(k in minha)) p[k] = null; if (!Object.keys(p).length) return; }
    if (manda({ k: 'p', p, t: tudo ? 1 : 0 })) { ultimo = performance.now(); enviada = Object.fromEntries(Object.entries(minha).map(([k, v]) => [k, JSON.stringify(v)])); }
  }
  const outro = (d, a, p) => faz({ peer: d, sameTab: false, isMe: false, kind: 'viewer', guest: false, by: a || null, presence: p });
  const limpa = p => Object.fromEntries(Object.entries(p).filter(([, v]) => v !== null));
  const CHEGA = {
    ola(m) {
      eu = m.eu; tenta = 0; const antes = new Map(outros); outros.clear(); m.g.forEach(([d, a, p]) => outros.set(d, outro(d, a, p))); liga(true); canais.forEach((_, c) => manda({ k: 'j', c })); envia(true);
      avisa({ joined: [...outros.values()].filter(o => !antes.has(o.peer)), left: [...antes.values()].filter(o => !outros.has(o.peer)) }); colecoes.forEach(c => c.busca()); pronto(true);
    },
    p(m) { const v = outros.get(m.d), o = outro(m.d, m.a || v?.by, limpa(m.t || !v ? m.p : { ...v.presence, ...m.p })); outros.set(m.d, o); avisa(v ? { updated: [o] } : { joined: [o] }); },
    sai(m) { const v = outros.get(m.d); if (v) { outros.delete(m.d); avisa({ left: [v] }); } },
    e(m) { canais.get(m.c)?.forEach(c => c.f.get(m.t)?.({ peer: m.d, sameTab: false, topic: m.t, data: m.v })); },
    r(m) { const p = pedidos.get(m.n); pedidos.delete(m.n); if (p) m.erro ? p[1](erro(m.erro)) : p[0](m); }, bd(m) { colecoes.get(m.c)?.muda(m.d, m.v); }, rep() { envia(true); }
  };
  function abre() {
    const w = ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ao-vivo/sala', ['tamo', guarda.get('passe') || 'x']); let ouvi = performance.now();
    w.onopen = () => { w.send(JSON.stringify({ k: 'oi', s: aba, a: ap })); clearInterval(bate); bate = setInterval(() => { if (performance.now() - ouvi > 50000) return w.close(); if (w.readyState === 1) w.send('ping'); }, 20000); };
    w.onmessage = e => { ouvi = performance.now(); if (e.data === 'pong' || ws !== w) return; let m; try { m = JSON.parse(e.data); } catch { return; } Object.hasOwn(CHEGA, m.k) && CHEGA[m.k](m); };
    w.onclose = e => {
      if (ws !== w) return; clearInterval(bate); ws = null; liga(false); pedidos.forEach(p => p[1](erro('unavailable'))); pedidos.clear(); if (e.code === 4001) { guarda.set('passe', null); return porta('A senha mudou. Digite a nova para voltar a jogar junto.'); } if (e.code === 4004) return;
      tenta++; setTimeout(abre, e.code === 4002 ? 20000 : Math.min(30000, 700 * 2 ** Math.min(tenta, 6)) * (.7 + Math.random() * .6));
    };
  }
  const pede = o => new Promise((ok, no) => { const k = ++n; pedidos.set(k, [ok, no]); if (!manda({ ...o, n: k })) { pedidos.delete(k); return no(erro('unavailable')); } setTimeout(() => { if (pedidos.delete(k)) no(erro('unavailable')); }, 12000); });

  /* ---------- 'room' ---------- */
  const room = {
    peers, connected: () => ligado, presence(p) { minha = { ...minha, ...JSON.parse(JSON.stringify(p)) }; for (const k in p) if (p[k] === undefined) delete minha[k]; if (!espera) { const f = 125 - (performance.now() - ultimo); if (f <= 0) envia(); else espera = setTimeout(envia, f); } return Promise.resolve(); },
    onPeers(f) { ouvePeers.add(f); queueMicrotask(() => f({ peers: peers(), joined: [...outros.values()], left: [], updated: [] })); return () => ouvePeers.delete(f); }, onConnection(f) { ouveLiga.add(f); queueMicrotask(() => f(ligado)); return () => ouveLiga.delete(f); },
    async join(c) { const eu = { f: new Map() }; if (!canais.has(c)) { canais.set(c, new Set()); manda({ k: 'j', c }); } canais.get(c).add(eu); return { on(t, f) { eu.f.set(t, f); }, async emit(t, v) { manda({ k: 'e', c, t, v }); }, async leave() { const l = canais.get(c); l?.delete(eu); if (l && !l.size) { canais.delete(c); manda({ k: 'l', c }); } } }; }
  };

  /* ---------- 'db': só o que o jogo usa. A página guarda uma cópia de cada coleção e o servidor avisa o que muda ---------- */
  function colecao(nome) {
    if (colecoes.has(nome)) return colecoes.get(nome).api; const real = nome === 'conversa' || nome === 'lugares', docs = new Map(), ouve = new Set(); let veio = !real, buscando = false;
    const foto = (id, v) => ({ id, exists: v !== undefined, data: () => v, metadata: { fromCache: !veio } }), avisa = () => ouve.forEach(f => f());
    const c = {
      async busca() { if (!real || buscando) return; buscando = true; try { const r = await pede({ k: 'bl', c: nome }); docs.clear(); r.v.forEach(([d, v]) => docs.set(d, v)); veio = true; avisa(); } catch { /* na próxima conexão */ } buscando = false; },
      muda(d, v) { v === null ? docs.delete(d) : docs.set(d, v); avisa(); }
    };
    const consulta = (campo, desce, lim) => ({
      orderBy: (k, o) => consulta(k, o === 'desc', lim), limit: q => consulta(campo, desce, q),
      onSnapshot(f) {
        let antes = new Map(), fim = false; const roda = () => {
          if (fim) return; let l = [...docs]; if (campo) l.sort((a, b) => ((a[1][campo] ?? 0) - (b[1][campo] ?? 0)) * (desce ? -1 : 1)); if (lim) l = l.slice(0, lim); const hoje = new Map(l), m = []; antes.forEach((v, d) => { if (!hoje.has(d)) m.push({ type: 'removed', doc: foto(d, v) }); }); hoje.forEach((v, d) => { if (!antes.has(d)) m.push({ type: 'added', doc: foto(d, v) }); else if (antes.get(d) !== v) m.push({ type: 'modified', doc: foto(d, v) }); }); antes = hoje;
          f({ docs: l.map(([d, v]) => foto(d, v)), size: l.length, metadata: { fromCache: !veio }, docChanges: () => m });
        }; ouve.add(roda); queueMicrotask(roda); return () => { fim = true; ouve.delete(roda); };
      }
    });
    c.api = { ...consulta(null, false, 0), doc: d => ({
      id: d, async get() { return foto(d, docs.get(d)); }, onSnapshot(f) { let antes = {}; const roda = () => { const v = docs.get(d); if (v !== antes) { antes = v; f(foto(d, v)); } }; ouve.add(roda); queueMicrotask(roda); return () => ouve.delete(roda); },
      async set(v) { if (!real) return; const r = await pede({ k: 'bs', c: nome, d, v }); if (r.d) c.muda(d, r.d); }, async delete() { if (real) await pede({ k: 'ba', c: nome, d }); }
    }) };
    colecoes.set(nome, c); if (ligado) c.busca(); return c.api;
  }

  /* ---------- a porta: senha antes de entrar ---------- */
  let folha = null;
  function porta(aviso = '') {
    if (!document.body) return addEventListener('DOMContentLoaded', () => porta(aviso), { once: true }); if (folha) { folha.querySelector('[role=status]').textContent = aviso; return; }
    folha = document.createElement('dialog'); folha.id = 'porta'; folha.setAttribute('aria-labelledby', 'portat'); folha.innerHTML = `<style>#porta{border:2px solid #1d2130;background:#f3ece0;color:#1d2130;padding:22px 24px;width:min(380px,calc(100% - 24px));font:16px/1.45 "Atkinson Hyperlegible",Verdana,sans-serif}#porta::backdrop{background:rgba(20,24,40,.72)}#porta h2{font:600 30px/1.1 "Pixelify Sans","Courier New",monospace;margin:0 0 8px}#porta p{margin:0 0 12px}#porta label{display:block;font-weight:700;margin-bottom:4px}#porta .l{display:flex;gap:8px}#porta input{flex:1;min-width:0;font:inherit;padding:9px 10px;border:2px solid #1d2130;background:#fffaf0;color:inherit;border-radius:0}#porta button{font:700 16px "Atkinson Hyperlegible",Verdana,sans-serif;min-height:46px;padding:6px 16px;border:2px solid #1d2130;background:#f2b13c;color:inherit;cursor:pointer;border-radius:0}#porta button:disabled{opacity:.6}#porta :focus-visible{outline:3px solid #b0472a;outline-offset:2px}#porta [role=status]{margin:10px 0 0;min-height:1.45em;color:#8e2f1b}</style>
<h2 id="portat">tamoAI</h2><p>Só entra quem tem a senha. Peça para quem mandou o link.</p><form><label for="portas">Senha</label><div class="l"><input id="portas" type="password" autocomplete="current-password" autocapitalize="none" spellcheck="false" required><button>Entrar</button></div><p role="status"></p></form>`;
    folha.addEventListener('cancel', e => e.preventDefault()); folha.addEventListener('keydown', e => e.stopPropagation()); folha.addEventListener('close', () => { if (folha) folha.showModal(); }); document.documentElement.append(folha); /* fora do body: a capa deixa o resto do body inerte */ const diz = t => { folha.querySelector('[role=status]').textContent = t; }, bt = folha.querySelector('button'), ca = folha.querySelector('input'); diz(aviso); folha.showModal(); ca.focus();
    folha.querySelector('form').onsubmit = async e => {
      e.preventDefault(); bt.disabled = true; diz('Conferindo…'); let r = null, o = {}; try { r = await fetch('/ao-vivo/entrar', { method: 'POST', body: JSON.stringify({ senha: ca.value }) }); o = await r.json(); } catch { /* sem rede */ } bt.disabled = false;
      if (o.passe) { guarda.set('passe', o.passe); const f = folha; folha = null; f.close(); f.remove(); document.getElementById('jogar')?.focus(); return abre(); }
      diz(o.erro === 'senha' ? 'Essa senha não confere.' : o.erro === 'espere' ? 'Muitas tentativas. Espere dez minutos e tente de novo.' : o.erro === 'sem-senha' ? 'O dono do jogo ainda não escolheu a senha deste site.' : 'O servidor não respondeu. Tente de novo daqui a pouco.'); ca.select();
    };
  }
  const site = /^https?:$/.test(location.protocol) ? fetch('/ao-vivo/ola', { cache: 'no-store' }).then(async r => { const o = await r.json(); return typeof o.erro === 'string'; }).catch(() => false) : Promise.resolve(false);
  site.then(ok => { if (!ok) return pronto(false); guarda.get('passe') ? abre() : porta(); });
  window.claude = { site: true, async use(q) { if (q !== 'room' && q !== 'db' || !await site) return null; await primeira; return q === 'room' ? room : { collection: colecao }; } };
})();
