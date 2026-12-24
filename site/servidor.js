/* O servidor do tamoAI em site: Cloudflare Worker com um Durable Object, a "Sala", que liga todo mundo.
   POST /ao-vivo/entrar {senha}   confere a senha (segredo SENHA) e devolve um passe
   GET  /ao-vivo/sala             WebSocket; subprotocolos "tamo" e o passe
   O resto são os arquivos do jogo, servidos direto. Mudar a SENHA invalida todos os passes.

   Mensagens (JSON). Da página: oi {s: segredo da aba, a: segredo do aparelho}, p {p: o que mudou na presença, t: 1 se é inteira},
   j/l {c: canal}, e {c, t, v: pacote}, bl {n, c: coleção}, bs {n, c, d, v}, ba {n, c, d}.
   Do servidor: ola {eu, g: [[peer, aparelho, presença]]}, p {d, a?, p, t}, sai {d}, e {d, c, t, v}, r {n, v | erro}, bd {c, d, v}, rep.
   A Sala dorme quando ninguém manda nada; ao acordar, pede a presença de todos de novo (rep). */
import { DurableObject } from 'cloudflare:workers';

const PESSOAS = 40, TEXTO = 9000, GUARDA = 350, OBJETOS = 400;
const CANAL = /^[\w:.~-]{1,60}$/, CHAVE = /^[\w.~-]{1,90}$/, SEGREDO = /^[a-z0-9]{16,40}$/;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const resumo = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function passe(senha) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('tamoai-passe-1'))); }
const igual = async (a, b) => { const [x, y] = await Promise.all([resumo(a), resumo(b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return !d; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);

export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (!u.pathname.startsWith('/ao-vivo/')) return env.ASSETS.fetch(req);
    const o = req.headers.get('Origin'); if (o && new URL(o).host !== u.host) return json({ erro: 'origem' }, 403); // só a própria página conversa com a Sala
    return env.SALA.get(env.SALA.idFromName('tamoai')).fetch(req);
  }
};

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.vivos = new Map(); this.erros = new Map(); this.limites = new WeakMap(); // vivos: peer -> presença
    this.sql.exec('CREATE TABLE IF NOT EXISTS docs (c TEXT, d TEXT, t INTEGER, v TEXT, PRIMARY KEY (c, d))'); this.sql.exec('CREATE INDEX IF NOT EXISTS docs_t ON docs (c, t)');
    ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); const l = ctx.getWebSockets(); if (l.length) l.forEach(w => this.manda(w, { k: 'rep' }));
  }
  manda(w, o) { try { w.send(typeof o === 'string' ? o : JSON.stringify(o)); } catch { /* já fechou */ } }
  ficha(w) { return w.deserializeAttachment() || {}; }
  todos(o, menos, vale = f => f.peer) { const s = JSON.stringify(o); for (const w of this.ctx.getWebSockets()) if (w !== menos && vale(this.ficha(w))) this.manda(w, s); }

  async fetch(req) {
    const u = new URL(req.url), senha = this.env.SENHA || ''; if (senha.length < 6) return json({ erro: 'sem-senha' }, 503);
    const ip = req.headers.get('CF-Connecting-IP') || '?', agora = Date.now(), e = (this.erros.get(ip) || []).filter(t => agora - t < 6e5);
    const errou = () => { e.push(agora); if (this.erros.size > 2000) this.erros.clear(); this.erros.set(ip, e); return json({ erro: 'senha' }, 403); };
    if (u.pathname === '/ao-vivo/entrar' && req.method === 'POST') {
      if (e.length >= 10) return json({ erro: 'espere' }, 429);
      let s = ''; try { const t = await req.text(); s = t.length < 500 ? String(JSON.parse(t).senha ?? '') : ''; } catch { return json({ erro: 'pedido' }, 400); }
      return await igual(s.trim(), senha.trim()) ? json({ passe: await passe(senha) }) : errou();
    }
    if (u.pathname !== '/ao-vivo/sala' || req.headers.get('Upgrade') !== 'websocket') return json({ erro: 'nada-aqui' }, 404);
    const [, meu = ''] = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim()), [a, b] = Object.values(new WebSocketPair());
    const recusa = (c, r) => { b.accept(); b.close(c, r); return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'tamo' } }); };
    if (!await igual(meu, await passe(senha))) { return recusa(4001, 'senha'); } if (this.ctx.getWebSockets().length >= PESSOAS) return recusa(4002, 'cheia');
    this.ctx.acceptWebSocket(b); return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'tamo' } });
  }

  // até 40 mensagens por segundo por pessoa, com folga de 80; quem insiste cai
  cabe(w) { const t = Date.now(), l = this.limites.get(w) || { t, n: 80, x: 0 }; l.n = Math.min(80, l.n + (t - l.t) * .04); l.t = t; this.limites.set(w, l); if (l.n < 1) { if (++l.x > 400) w.close(4003, 'rapido'); return false; } l.n--; return true; }

  async webSocketMessage(w, s) {
    if (typeof s !== 'string' || s.length > TEXTO || !this.cabe(w)) return; let m; try { m = JSON.parse(s); } catch { return; } if (!objeto(m)) return; const f = this.ficha(w);
    if (m.k === 'oi') {
      if (f.peer || !SEGREDO.test(m.s) || !SEGREDO.test(m.a)) return; const peer = 's' + (await resumo('aba' + m.s)).slice(0, 14), ap = (await resumo('aparelho' + m.a)).slice(0, 14);
      for (const o of this.ctx.getWebSockets()) if (o !== w && this.ficha(o).peer === peer) { o.serializeAttachment({}); o.close(4004, 'outra'); } // a mesma aba voltou antes de a conexão velha cair
      w.serializeAttachment({ peer, ap, c: [] }); this.vivos.delete(peer); return this.manda(w, { k: 'ola', eu: peer, g: this.ctx.getWebSockets().map(o => this.ficha(o)).filter(o => o.peer && o.peer !== peer && this.vivos.has(o.peer)).map(o => [o.peer, o.ap, this.vivos.get(o.peer)]) });
    }
    if (!f.peer) return;
    if (m.k === 'p') { if (!objeto(m.p)) return; const v = this.vivos.get(f.peer), t = m.t || !v; if (!m.t && !v) return this.manda(w, { k: 'rep' }); const p = t ? m.p : { ...v, ...m.p }; for (const k in p) if (p[k] === null) delete p[k]; if (JSON.stringify(p).length > TEXTO) return; this.vivos.set(f.peer, p); return this.todos({ k: 'p', d: f.peer, ...(v ? {} : { a: f.ap }), p: m.p, t: t ? 1 : 0 }, w); }
    if (m.k === 'j' || m.k === 'l') { if (!CANAL.test(m.c)) return; const c = f.c.filter(x => x !== m.c); if (m.k === 'j') c.push(m.c); return w.serializeAttachment({ ...f, c: c.slice(-6) }); }
    if (m.k === 'e') { if (f.c.includes(m.c) && CANAL.test(m.t)) this.todos({ k: 'e', d: f.peer, c: m.c, t: m.t, v: m.v }, w, o => o.c?.includes(m.c)); return; }
    if (['bl', 'bs', 'ba'].includes(m.k)) { const r = this.banco(w, m); this.manda(w, { k: 'r', n: m.n, ...r }); }
  }
  // o que fica guardado: a conversa, que só cresce e perde as mais antigas, e as coisas dos lugares
  banco(w, { k, c, d, v }) {
    if (c !== 'conversa' && c !== 'lugares') return { erro: 'invalid_argument' };
    if (k === 'bl') return { v: this.sql.exec('SELECT d, v FROM docs WHERE c = ? ORDER BY t DESC LIMIT ?', c, OBJETOS).toArray().map(o => [o.d, JSON.parse(o.v)]) };
    if (!CHAVE.test(d)) return { erro: 'invalid_argument' }; if (k === 'ba') return { erro: 'permission_denied' };
    if (!objeto(v) || JSON.stringify(v).length > 7000) return { erro: 'invalid_argument' }; const t = Date.now(), tem = this.sql.exec('SELECT 1 FROM docs WHERE c = ? AND d = ?', c, d).toArray().length;
    if (c === 'conversa') {
      if (tem) return { v: 1 }; if (typeof v.n !== 'string' || typeof v.s !== 'string') return { erro: 'invalid_argument' }; v = { n: v.n.slice(0, 40), s: v.s.slice(0, 600), t };
      const velhas = this.sql.exec('SELECT d FROM docs WHERE c = ? ORDER BY t DESC LIMIT 50 OFFSET ?', c, GUARDA).toArray(); velhas.forEach(o => { this.sql.exec('DELETE FROM docs WHERE c = ? AND d = ?', c, o.d); this.todos({ k: 'bd', c, d: o.d, v: null }); });
    } else if (!tem && this.sql.exec('SELECT COUNT(*) AS n FROM docs WHERE c = ?', c).one().n >= OBJETOS) return { erro: 'resource_exhausted' };
    this.sql.exec('INSERT OR REPLACE INTO docs (c, d, t, v) VALUES (?, ?, ?, ?)', c, d, t, JSON.stringify(v)); this.todos({ k: 'bd', c, d, v }, w); return { v: 1, d: v };
  }
  sai(w) { const { peer } = this.ficha(w); if (!peer) return; w.serializeAttachment({}); this.vivos.delete(peer); this.todos({ k: 'sai', d: peer }, w); }
  webSocketClose(w) { this.sai(w); } webSocketError(w) { this.sai(w); }
}
