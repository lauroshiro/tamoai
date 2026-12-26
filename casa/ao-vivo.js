/* A parte da página na versão em site: pede a senha, cuida da conta de cada pessoa (usuário e PIN) e oferece ao jogo o mesmo window.claude.use(...) que ele usa dentro do Claude,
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
  // WhatsUp: as conversas privadas são da conta. A aba se liga a ela a cada conexão, e o servidor só entrega a quem é do grupo
  const zapOuve = new Set(); let zapLigada = '';
  // terrenos: o servidor decide quem comprou; quem grava é só o dono
  let idConta = '', donoLar = false; async function lote(f, l, v) { try { const r = await pede({ k: 't', f, l, v }); colecoes.get('lugares')?.muda('lote-' + l, r.doc); return { v: r.v }; } catch (e) { return { erro: e.code || 'unavailable' }; } }
  // apartamentos: contratos (predio-0 e predio-1) e móveis (ape-<conta>), sempre pelo servidor
  async function ape(f, p, i, v) { try { const r = await pede({ k: 'ap', f, p, i, v }); colecoes.get('lugares')?.muda(r.d, r.doc); return { v: r.v }; } catch (e) { return { erro: e.code || 'unavailable' }; } }
  async function zapLiga() { zapLigada = ''; if (!sessao || parou || !ligado) return; const s = sessao; try { const r = await pede({ k: 'zc', s }); zapLigada = r.v || ''; idConta = r.id || ''; donoLar = !!r.lar; } catch { return; } dispatchEvent(new Event('tamo-conta')); zapOuve.forEach(f => f('liga')); xadrezOuve.forEach(f => f('liga')); }
  // xadrez: os pedidos ao juiz do servidor (site/xadrez-juiz.js), que confere a partida e calcula o rating
  const xadrezOuve = new Set(), xadrez = { conta: () => zapLigada, ouve(f) { xadrezOuve.add(f); if (zapLigada) queueMicrotask(() => f('liga')); }, async pede(f, o = {}) { try { return await pede({ k: 'x', f, o }); } catch (e) { return { erro: e.code || 'unavailable' }; } } };
  const zap = { get nome() { return zapLigada; }, ouve(f) { zapOuve.add(f); if (zapLigada) queueMicrotask(() => f('liga')); }, async pede(f, o = {}) { try { return await pede({ k: 'z', ...o, f }); } catch (e) { return { erro: e.code || 'unavailable', quem: e.quem }; } } };
  const CHEGA = {
    ola(m) {
      eu = m.eu; tenta = 0; const antes = new Map(outros); outros.clear(); m.g.forEach(([d, a, p]) => outros.set(d, outro(d, a, p))); liga(true); canais.forEach((_, c) => manda({ k: 'j', c })); envia(true);
      avisa({ joined: [...outros.values()].filter(o => !antes.has(o.peer)), left: [...antes.values()].filter(o => !outros.has(o.peer)) }); colecoes.forEach(c => c.busca()); pronto(true); zapLiga();
    },
    p(m) { const v = outros.get(m.d), o = outro(m.d, m.a || v?.by, limpa(m.t || !v ? m.p : { ...v.presence, ...m.p })); outros.set(m.d, o); avisa(v ? { updated: [o] } : { joined: [o] }); },
    sai(m) { const v = outros.get(m.d); if (v) { outros.delete(m.d); avisa({ left: [v] }); } },
    e(m) { canais.get(m.c)?.forEach(c => c.f.get(m.t)?.({ peer: m.d, sameTab: false, topic: m.t, data: m.v })); },
    r(m) { const p = pedidos.get(m.n); pedidos.delete(m.n); if (p) m.erro ? p[1](Object.assign(erro(m.erro), { quem: m.quem })) : p[0](m); }, bd(m) { colecoes.get(m.c)?.muda(m.d, m.v); }, rep() { envia(true); }, zm(m) { zapOuve.forEach(f => f('recado', m)); }, zg() { zapOuve.forEach(f => f('grupos')); }, xm(m) { xadrezOuve.forEach(f => f('xadrez', m)); }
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

  /* ---------- a conta: usuário e PIN, com o personagem, as moedas e as missões guardados no servidor ----------
     O jogo lê e grava tudo no armazenamento do navegador, como sempre. Aqui esses itens vão para a conta e voltam dela. */
  const ITEM = /^(eu|moedas|notas|missoes|dados|onde|senha\.[\w.-]{1,40}|lugar\.[\w.-]{1,60}|recorde\.[\w.-]{1,60})$/;
  let sessao = guarda.get('sessao'), nomeConta = guarda.get('conta') || '', versao = +guarda.get('versao') || 0, salvo = '', salvando = false, parou = false, alfa = false;
  const itens = () => { const o = {}; try { for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('casa.') && ITEM.test(k.slice(5))) o[k.slice(5)] = localStorage.getItem(k); } } catch { /* janela privada */ } return Object.fromEntries(Object.entries(o).sort(([p], [q]) => p < q ? -1 : 1)); };
  const troca = d => { try { Object.keys(itens()).forEach(k => localStorage.removeItem('casa.' + k)); Object.entries(d || {}).forEach(([k, v]) => { if (ITEM.test(k) && typeof v === 'string') localStorage.setItem('casa.' + k, v); }); } catch { /* cheio */ } };
  const iguais = (p, q) => { const f = o => JSON.stringify(Object.entries(o || {}).sort(([x], [y]) => x < y ? -1 : 1)); return f(p) === f(q); };
  const conta = async (fazer, o = {}, mais = {}) => { try { const r = await fetch('/ao-vivo/conta', { method: 'POST', headers: { 'x-passe': guarda.get('passe') || '' }, body: JSON.stringify({ fazer, ...o }), signal: mais.keepalive ? undefined : AbortSignal.timeout(12000), ...mais }); return await r.json(); } catch { return { erro: 'rede' }; } };
  const anota = (s, nome, v) => { sessao = s; nomeConta = nome || ''; versao = v || 0; guarda.set('sessao', s || null); guarda.set('conta', nome || null); guarda.set('versao', v ? String(v) : null); };
  async function salva(fim) {
    if (!sessao || parou || salvando && !fim) return; versao = +guarda.get('versao') || versao; const d = itens(), s = JSON.stringify(d); if (s === salvo) return; salvando = true;
    const r = await conta('salvar', { s: sessao, dados: d, base: versao }, fim && s.length < 60000 ? { keepalive: true } : {}); salvando = false;
    if (r.versao) { salvo = s; versao = r.versao; guarda.set('versao', String(versao)); } else if (r.erro === 'outra') { const l = await conta('ler', { s: sessao }); if (l.versao && iguais(l.dados, d)) { salvo = s; versao = l.versao; guarda.set('versao', String(versao)); return; } parou = true; folhaConta('outra'); } else if (r.erro === 'sessao') { parou = true; caiu(); }
  }
  // a sessão acabou (PIN trocado em outro lugar): o que é da conta sai deste aparelho
  function caiu() { devolve(); anota(null); folhaConta('entrar', 'Sua conta foi desconectada neste aparelho. Entre de novo.'); }
  const devolve = () => { let v = null; try { v = JSON.parse(guarda.get('visitante')); } catch { /* nada guardado */ } troca(v); guarda.set('visitante', null); };
  // conta criada pelo dono e nunca usada: fica com o que já está neste aparelho, como em uma conta nova
  function recebe(r, nova) { nova ||= !sessao && r.versao === 1 && !Object.keys(r.dados || {}).length; if (!sessao && !nova) guarda.set('visitante', JSON.stringify(itens())); if (!nova) troca(r.dados); anota(r.s, r.nome, r.versao); guarda.set('visita', null); }
  /* o rosto que aparece no resumo do dono: 128 por 128, só a cabeça. O servidor não desenha, então quem desenha é a página, ao entrar e quando a aparência muda.
     Para achar a cabeça em qualquer idade e altura, desenha o boneco careca duas vezes e compara: o que muda com a cor do olho é o olho, e o que muda com a pele, na mesma linha, é a largura do rosto. A roupa fica de fora, e a cabeça vai no meio do quadro. */
  function desenhaRosto(look) {
    const A = window.Avatar, L = 160, X = 80, Y = 120, pinta = o => { const c = document.createElement('canvas'); c.width = c.height = L; const g = c.getContext('2d', { willReadFrequently: true }); A.draw(g, A.clean({ ...look, cadeira: 'nada', ...o }), { x: X, y: Y, scale: 1, dir: 's', pose: 'stand' }); return c; }, le = c => new Uint32Array(c.getContext('2d').getImageData(0, 0, L, L).data.buffer);
    const nu = { head: 'nada', face: 'nada', beard: 'nada', hair: 'careca' }, C = A.COLORS, muda = (a, b) => { const p = le(pinta({ ...nu, ...a })), q = le(pinta({ ...nu, ...b })); return (x, y) => p[y * L + x] !== q[y * L + x]; }, olho = muda({ eyeColor: C.eyeColor[2] }, { eyeColor: C.eyeColor[4] }), pele = muda({ skin: C.skin[0] }, { skin: C.skin[4] }), roupa = muda({ topColor: C.topColor[3] }, { topColor: C.topColor[8] });
    let x0 = L, x1 = -1, y0 = L, y1 = -1; for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) if (olho(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } if (x1 < 0) return null;
    let a = x0, b = x1; for (let y = y0; y <= y1; y++) for (let x = 0; x < L; x++) if (pele(x, y) && Math.abs(x - (x0 + x1) / 2) < 20) { a = Math.min(a, x); b = Math.max(b, x); }
    const k = Math.max(1, Math.floor(128 / ((b - a + 1) * 1.3))), n = 128 / k, m = Math.round((x0 + x1) / 2), c = document.createElement('canvas'), g = c.getContext('2d'); let q = y1 + 1; while (q < y1 + 14 && ![-2, -1, 0, 1, 2].some(i => roupa(m + i, q))) q++; c.width = c.height = 128; const tudo = pinta({}), alto = Math.max(0, le(tudo).findIndex(v => v) / L | 0), sobe = Math.max(0, Math.floor((alto - (q - n)) / 2)) * k; g.imageSmoothingEnabled = false; g.beginPath(); g.rect(0, 0, 128, 128 - sobe); g.clip(); g.drawImage(tudo, -Math.round((a + b + 1) / 2 - n / 2) * k, 128 - sobe - q * k, L * k, L * k);
    return new Promise(ok => c.toBlob(ok, 'image/png'));
  }
  let rostoFoi = '', rostoT = 0;
  async function mandaRosto() {
    if (!sessao || parou || !window.Avatar || Date.now() < rostoT) return; let l; try { l = JSON.parse(localStorage.getItem('casa.eu')).look; } catch { return; } const s = sessao, k = s + JSON.stringify(l); if (!l || k === rostoFoi) return; rostoT = Date.now() + 20000;
    let r = {}; try { const b = await desenhaRosto(l); if (b) r = await (await fetch('/ao-vivo/rosto', { method: 'POST', headers: { 'x-passe': guarda.get('passe') || '', 'x-sessao': s }, body: b, signal: AbortSignal.timeout(12000) })).json(); } catch { return; } // sem rede: tenta de novo daqui a pouco
    if (r.erro === 'espere') { rostoT = Date.now() + 6e5; return; } rostoFoi = k; rostoT = 0;
  }
  setInterval(() => { salva(); mandaRosto(); }, 5000); addEventListener('pagehide', () => salva(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) salva(true); });
  // ao abrir a página: o que está na conta vale mais, a não ser que só este aparelho tenha mudado
  async function retoma() {
    if (!sessao) { if (!guarda.get('visita')) folhaConta('escolha'); return; } const r = await conta('ler', { s: sessao }); if (r.erro === 'sessao') return caiu(); if (r.trocar) return folhaConta('novo'); if (!r.versao) return; alfa = !!r.alfa; dispatchEvent(new Event('tamo-conta')); zapLigada || zapLiga(); // sem rede: segue com a cópia deste aparelho
    nomeConta = r.nome; const d = itens(); if (iguais(r.dados, d)) { versao = r.versao; guarda.set('versao', String(versao)); salvo = JSON.stringify(d); return; } if (r.versao === versao) return salva(); troca(r.dados); guarda.set('versao', String(r.versao)); parou = true; location.reload();
  }

  /* ---------- as folhas: senha do site e conta ---------- */
  const CSS = '.folha{border:2px solid #1d2130;background:#f3ece0;color:#1d2130;padding:22px 24px;width:min(400px,calc(100% - 24px));font:16px/1.45 "Atkinson Hyperlegible",Verdana,sans-serif}.folha::backdrop{background:rgba(20,24,40,.72)}.folha h2{font:600 30px/1.1 "Pixelify Sans","Courier New",monospace;margin:0 0 8px}.folha p{margin:0 0 12px}.folha label{display:block;font-weight:700;margin-bottom:4px}.folha label+input{margin-bottom:12px}.folha .l{display:flex;gap:8px}.folha .l input{margin:0}.folha input{flex:1;min-width:0;width:100%;font:inherit;padding:9px 10px;border:2px solid #1d2130;background:#fffaf0;color:inherit;border-radius:0}.folha button{font:700 16px "Atkinson Hyperlegible",Verdana,sans-serif;min-height:46px;padding:6px 16px;border:2px solid #1d2130;background:#fffaf0;color:inherit;cursor:pointer;border-radius:0}.folha button.forte{background:#f2b13c}.folha .b{display:grid;gap:8px}.folha button:disabled{opacity:.6}.folha :focus-visible{outline:3px solid #b0472a;outline-offset:2px}.folha [role=status]{margin:10px 0 0;min-height:1.45em;color:#8e2f1b}';
  const naPagina = f => document.body ? f() : addEventListener('DOMContentLoaded', f, { once: true });
  // fica fora do body, porque a capa deixa o resto do body inerte. presa: não fecha com Esc
  function novaFolha(id, titulo, html, presa) {
    if (!document.getElementById('folha-css')) { const s = document.createElement('style'); s.id = 'folha-css'; s.textContent = CSS; document.head.append(s); }
    const d = document.createElement('dialog'); let vai = false; d.id = id; d.className = 'folha'; d.setAttribute('aria-labelledby', id + 't'); d.innerHTML = `<h2 id="${id}t">${titulo}</h2>${html}<p role="status"></p>`;
    d.addEventListener('keydown', e => e.stopPropagation()); d.addEventListener('cancel', e => { if (presa) e.preventDefault(); }); d.addEventListener('close', () => { if (presa && !vai) d.showModal(); else { d.remove(); document.getElementById('jogar')?.focus(); } });
    document.documentElement.append(d); d.showModal(); return { d, q: s => d.querySelector(s), diz: t => { d.querySelector('[role=status]').textContent = t; }, fecha() { vai = true; d.close(); } };
  }
  let folha = null;
  function porta(aviso = '') {
    if (!document.body) return naPagina(() => porta(aviso)); if (folha) return folha.diz(aviso);
    const f = folha = novaFolha('porta', 'tamoAI', '<p>Só entra quem tem a senha. Peça para quem mandou o link.</p><form><label for="portas">Senha</label><div class="l"><input id="portas" type="password" autocomplete="off" autocapitalize="none" spellcheck="false" required><button class="forte">Entrar</button></div></form>', true), bt = f.q('button'), ca = f.q('input'); f.diz(aviso); ca.focus();
    f.q('form').onsubmit = async e => {
      e.preventDefault(); bt.disabled = true; f.diz('Conferindo…'); let o = {}; try { o = await (await fetch('/ao-vivo/entrar', { method: 'POST', body: JSON.stringify({ senha: ca.value }) })).json(); } catch { /* sem rede */ } bt.disabled = false;
      if (o.passe) { guarda.set('passe', o.passe); folha = null; f.fecha(); abre(); return retoma(); }
      f.diz(o.erro === 'senha' ? 'Essa senha não confere.' : o.erro === 'espere' ? 'Muitas tentativas. Espere dez minutos e tente de novo.' : o.erro === 'sem-senha' ? 'O dono do jogo ainda não escolheu a senha deste site.' : 'O servidor não respondeu. Tente de novo daqui a pouco.'); ca.select();
    };
  }

  const ERROS = { usuario: 'O usuário precisa ter de 3 a 16 letras ou números, sem espaço.', pin: 'O PIN precisa ter de 6 a 12 números.', 'pin-facil': 'Esse PIN é muito fácil de adivinhar. Escolha outro.', 'pin-igual': 'O PIN novo precisa ser diferente do atual.', existe: 'Esse usuário já existe. Escolha outro ou entre na sua conta.', cheio: 'Não cabem mais contas neste site.', espere: 'Muitas contas novas seguidas. Tente de novo em uma hora.', 'nao-confere': 'Usuário ou PIN não confere.', 'provisorio-velho': 'Esse PIN provisório venceu. Peça outro para o dono do jogo.', dados: 'Não deu para guardar o que está neste aparelho.', sessao: 'Sua conta foi desconectada. Entre de novo.', passe: 'A senha do site mudou. Recarregue a página.', rede: 'O servidor não respondeu. Tente de novo daqui a pouco.' };
  const campoPin = (id, t, novo) => `<label for="${id}">${t}</label><input id="${id}" type="password" inputmode="numeric" maxlength="12" autocomplete="${novo ? 'new-password' : 'current-password'}" required>`, campoU = () => `<label for="contau">Usuário</label><input id="contau" maxlength="16" autocomplete="username" autocapitalize="none" spellcheck="false" required>`;
  let aberta = null;
  function folhaConta(tela, aviso = '') {
    if (!document.body) return naPagina(() => folhaConta(tela, aviso)); aberta?.fecha(); let f; const ir = t => folhaConta(t), fecha = () => { aberta = null; f.fecha(); }, abreFolha = (t, h, presa) => { f = aberta = novaFolha('conta', t, h, presa); f.diz(aviso); f.d.addEventListener('close', () => { if (aberta === f) aberta = null; }); f.q('form input, .b button')?.focus(); };
    const envia = (f_, feito) => { f.q('form').onsubmit = async e => { e.preventDefault(); const b = f.q('form .forte'), o = f_(); if (typeof o === 'string') return f.diz(o); b.disabled = true; f.diz('Um instante…'); const r = await conta(...o); b.disabled = false; if (r.erro) return f.diz(r.erro === 'travada' ? `Muitos erros seguidos. Tente de novo em ${r.min} min.` : r.erro === 'nao-confere' && o[0] === 'trocar' ? 'O PIN atual não confere.' : ERROS[r.erro] || 'Não deu certo. Tente de novo.'); feito(r); }; };
    const volta = r => { recebe(r); parou = true; f.diz('Pronto! Abrindo o seu jogo…'); location.reload(); }, val = i => f.q('#' + i).value.trim(), liga = (i, g) => { const b = f.q('#' + i); if (b) b.onclick = g; };
    if (tela === 'escolha') {
      abreFolha('Quem vai jogar?', '<p>Com uma conta, seu personagem, suas moedas e suas missões voltam em qualquer aparelho. Para melhorar o jogo, contamos os lugares e jogos mais usados, sem ler conversas. O nome da conta, o nome e o rosto do personagem e o tempo de jogo ficam disponíveis ao dono do jogo. O resumo público mostra só totais.</p><div class="b"><button id="centrar" class="forte" type="button">Entrar na minha conta</button><button id="ccriar" type="button">Criar uma conta</button><button id="cvisita" type="button">Jogar como visitante</button></div>', !guarda.get('visita'));
      liga('centrar', () => ir('entrar')); liga('ccriar', () => ir('criar')); liga('cvisita', () => { guarda.set('visita', '1'); if (parou) return location.reload(); fecha(); });
    } else if (tela === 'entrar') {
      abreFolha('Entrar na conta', `<form>${campoU()}${campoPin('contap', 'PIN')}<div class="b"><button class="forte">Entrar</button><button id="cvolta" type="button">Voltar</button></div></form><p style="margin:12px 0 0">Esqueceu o PIN? Peça um provisório para quem te convidou para o jogo.</p>`, true); liga('cvolta', () => ir('escolha'));
      envia(() => ['entrar', { u: val('contau'), pin: val('contap') }], r => { if (!r.trocar) return volta(r); const p = val('contap'); provisoria = { s: r.s, pin: p }; ir('novo'); });
    } else if (tela === 'criar') {
      abreFolha('Criar uma conta', `<p>O que você já tem neste aparelho vai junto. Não use o PIN do banco nem o do celular.</p><form>${campoU()}${campoPin('contap', 'PIN, de 6 a 12 números', 1)}${campoPin('contaq', 'Repita o PIN', 1)}<div class="b"><button class="forte">Criar</button><button id="cvolta" type="button">Voltar</button></div></form>`, true); liga('cvolta', () => ir('escolha'));
      envia(() => val('contap') !== val('contaq') ? 'Os dois PINs estão diferentes.' : ['criar', { u: val('contau'), pin: val('contap'), dados: itens() }], r => { recebe(r, true); salvo = ''; fecha(); zapLiga(); });
    } else if (tela === 'novo' || tela === 'trocar') {
      const pede = tela === 'trocar' || !provisoria; if (tela === 'novo') aviso ||= '';
      abreFolha(tela === 'novo' ? 'Escolha um PIN novo' : 'Trocar o PIN', `${tela === 'novo' ? '<p>Você entrou com um PIN provisório. Agora escolha um que só você saiba.</p>' : ''}<form>${pede ? campoPin('contaa', tela === 'novo' ? 'PIN provisório' : 'PIN atual') : ''}${campoPin('contap', 'PIN novo, de 6 a 12 números', 1)}${campoPin('contaq', 'Repita o PIN novo', 1)}<div class="b"><button class="forte">Trocar</button>${tela === 'trocar' ? '<button id="cvolta" type="button">Voltar</button>' : ''}</div></form>`, tela === 'novo'); liga('cvolta', () => ir('menu'));
      envia(() => val('contap') !== val('contaq') ? 'Os dois PINs estão diferentes.' : ['trocar', { s: provisoria?.s || sessao, pin: pede ? val('contaa') : provisoria.pin, novo: val('contap') }], r => { const nova = !!provisoria || tela === 'novo'; provisoria = null; if (nova) return volta(r); anota(r.s, r.nome, r.versao); fecha(); folhaConta('menu', 'PIN trocado. Outros aparelhos vão precisar entrar de novo.'); });
    } else if (tela === 'menu') {
      if (!sessao) return folhaConta('escolha'); abreFolha('Sua conta', '<p>Você está na conta <b id="cnome"></b>. Tudo é guardado sozinho. O nome da conta, o nome e o rosto do personagem e o tempo de jogo ficam disponíveis ao dono do jogo. O resumo público mostra só totais.</p><div class="b"><button id="ctroca" type="button">Trocar o PIN</button><button id="csair" type="button">Sair da conta</button><button id="cfecha" class="forte" type="button">Voltar ao jogo</button></div>'); f.q('#cnome').textContent = nomeConta;
      liga('ctroca', () => ir('trocar')); liga('cfecha', fecha); liga('csair', async () => { f.diz('Guardando…'); await salva(); if (parou) return; if (JSON.stringify(itens()) !== salvo) return f.diz('Não deu para guardar agora. Tente de novo daqui a pouco.'); parou = true; await conta('sair', { s: sessao }); devolve(); anota(null); location.reload(); });
    } else if (tela === 'outra') {
      abreFolha('Conta aberta em outro lugar', '<p>Você jogou com esta conta em outro aparelho ou aba. Para continuar daqui, carregue o jogo de novo com o que ficou guardado por último.</p><div class="b"><button id="cre" class="forte" type="button">Carregar de novo</button></div>', true); liga('cre', async () => { const r = await conta('ler', { s: sessao }); if (r.versao) { troca(r.dados); guarda.set('versao', String(r.versao)); } location.reload(); });
    }
  }
  let provisoria = null;
  const site = /^https?:$/.test(location.protocol) ? fetch('/ao-vivo/ola', { cache: 'no-store' }).then(async r => { const o = await r.json(); return typeof o.erro === 'string'; }).catch(() => false) : Promise.resolve(false);
  site.then(ok => { if (!ok) return pronto(false); if (guarda.get('passe')) { abre(); retoma(); } else porta(); });
  /* Página aberta há muito tempo: quando sai uma versão nova, aparece um aviso com o botão de atualizar. */
  let etiqueta = null, conferi = 0, avisei = false;
  async function versaoNova() {
    if (avisei || document.hidden || Date.now() - conferi < 60000) return; conferi = Date.now();
    const r = await fetch('jogo.js', { method: 'HEAD', cache: 'no-store' }).catch(() => null), e = r?.ok && r.headers.get('etag'); if (!e) return; if (!etiqueta) { etiqueta = e; return; } if (e === etiqueta) return;
    avisei = true; naPagina(() => {
      const d = document.createElement('div'), t = document.createElement('span'), b = document.createElement('button'), x = document.createElement('button'); d.id = 'versaonova'; d.setAttribute('role', 'status'); t.textContent = 'Saiu uma versão nova do jogo!'; b.type = x.type = 'button'; b.textContent = 'Atualizar'; b.className = 'vai'; x.textContent = 'Depois';
      d.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:60;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px 12px;width:max-content;max-width:calc(100% - 24px);padding:10px 14px;background:#1d2130;color:#f3ece0;border:2px solid #f3ece0'; b.onclick = () => location.reload(); x.onclick = () => { d.remove(); setTimeout(() => { avisei = false; }, 18e5); }; d.append(t, b, x); document.body.append(d);
    });
  }
  versaoNova(); setInterval(versaoNova, 3e5); document.addEventListener('visibilitychange', versaoNova);

  window.claude = { site: true, conta: { get nome() { return sessao ? nomeConta : ''; }, get parou() { return parou; }, get alfa() { return alfa; }, get id() { return idConta; }, get lar() { return !!sessao && donoLar; }, lote, ape, zap, xadrez, abre: () => folhaConta(sessao ? 'menu' : 'escolha') }, async use(q) { if (q !== 'room' && q !== 'db' || !await site) return null; await primeira; return q === 'room' ? room : { collection: colecao }; } };
})();
