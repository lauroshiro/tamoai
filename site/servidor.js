/* O servidor do tamoAI em site: Cloudflare Worker com um Durable Object, a "Sala", que liga todo mundo.
   POST /ao-vivo/entrar {senha}   confere a senha (segredo SENHA) e devolve um passe
   POST /ao-vivo/conta {fazer, ...}   contas de jogador, só com o passe (cabeçalho x-passe):
     criar {u, pin, dados}, entrar {u, pin}, trocar {s, pin, novo}, ler {s}, salvar {s, dados, base}, sair {s}
   POST /ao-vivo/dono {dono, fazer: 'lista' | 'criar' | 'pin' | 'alfa' | 'lar' | 'dados' | 'resumo' | 'rosto', u, v}   só com o segredo DONO: vê os usuários, cria conta, dá PIN provisório
     e escolhe quem vê o visual novo na tela de início (alfa, v: 1 ou 0)
     e quem é dono da casa original da rua (lar, v: 1 ou 0)
     dados: números de jogo de todas as contas, sem usuário, conversa nem PIN, para análise
   GET  /ao-vivo/resumo           público e sem senha: totais do jogo (online, contas, ativos, tempo por dia, lugares), a versão no ar
   POST /ao-vivo/rosto            corpo: o PNG do rosto (rosto.js); cabeçalhos x-passe e x-sessao. A página desenha, porque aqui não há canvas. Um por conta
   POST /ao-vivo/dono com fazer 'resumo' inclui jogadores; 'rosto' recebe j e devolve PNG.
   GET  /ao-vivo/sala             WebSocket; subprotocolos "tamo" e o passe
   O resto são os arquivos do jogo, servidos direto. Mudar a SENHA invalida todos os passes.

   Mensagens (JSON). Da página: oi {s: segredo da aba, a: segredo do aparelho}, p {p: o que mudou na presença, t: 1 se é inteira},
   j/l {c: canal}, e {c, t, v: pacote}, bl {n, c: coleção}, bs {n, c, d, v}, ba {n, c, d}.
   zc {n, s: sessão da conta} liga esta aba a uma conta; z {n, f: lista | gente | cria | poe | abre | manda | lida | sai, ...} são as conversas privadas (WhatsUp).
   t {n, f: compra | grava | devolve, l: número do lote, v} são os terrenos: a Sala decide quem comprou primeiro, um por conta, e só o dono muda o seu.
     Nas casas prontas (lotes 1 a 4): pronta (compra), aluga, paga, deve, efetiva (quem aluga compra) e sai. O lote alugado tem al: [último dia, dívida], e só a Sala mexe nele.
     O lote 0 é a casa original: só tem grava, e só para as contas com lar.
   x {n, f, ...} é o xadrez que vale rating, e xm o aviso de volta: ver xadrez-juiz.js.
   Conversa privada: a Sala só responde e só entrega a quem está no grupo, conferindo a sessão a cada pedido. Ela não é cifrada: quem cuida do servidor consegue ler.
   Do servidor: zm {g, m}, zg {} (os grupos mudaram), ola {eu, g: [[peer, aparelho, presença]]}, p {d, a?, p, t}, sai {d}, e {d, c, t, v}, r {n, v | erro}, bd {c, d, v}, rep.
   O PIN nunca é guardado: fica só o resumo dele (PBKDF2, com sal próprio). Cinco erros seguidos travam a conta por um tempo.
   A Sala dorme quando ninguém manda nada; ao acordar, pede a presença de todos de novo (rep). */
import { DurableObject } from 'cloudflare:workers';
import { Juiz } from './xadrez-juiz.js';
import { resumoInterno } from './resumo.js';
import { pngDeRosto, PESO } from './rosto.js';

const PESSOAS = 40, TEXTO = 9000, GUARDA = 350, OBJETOS = 400;
const CANAL = /^[\w:.~-]{1,60}$/, CHAVE = /^[\w.~-]{1,90}$/, SEGREDO = /^[a-z0-9]{16,40}$/;
const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
const resumo = async s => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
async function passe(senha) { const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']); return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode('tamoai-passe-1'))); }
const igual = async (a, b) => { const [x, y] = await Promise.all([resumo(a), resumo(b)]); let d = 0; for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i); return !d; };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const objeto = v => !!v && typeof v === 'object' && !Array.isArray(v);

const USUARIO = /^[\p{L}\p{N}_.-]{3,16}$/u, PIN = /^\d{6,12}$/, SESSAO = /^[0-9a-f]{48}$/, ITEM = /^(eu|moedas|notas|missoes|dados|onde|senha\.[\w.-]{1,40}|lugar\.[\w.-]{1,60}|recorde\.[\w.-]{1,60})$/;
const CONTAS = 300, DADOS = 60000, DIA = 864e5, VALE = 180 * DIA, PROVISORIO = 7 * DIA;
const sorteio = n => hex(crypto.getRandomValues(new Uint8Array(n))), chaveDe = u => u.normalize('NFKC').toLowerCase();
const embaralha = async (pin, sal) => hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(sal), iterations: 100000 }, await crypto.subtle.importKey('raw', new TextEncoder().encode(pin), 'PBKDF2', false, ['deriveBits']), 256));
const facil = p => /^(\d)\1+$/.test(p) || '01234567890123456789'.includes(p) || '98765432109876543210'.includes(p);
// o que a página pode guardar na conta: textos curtos com nomes conhecidos
const dadosDe = v => { if (!objeto(v)) return null;
  // A carteira é um inteiro serializado pelo jogo. Contas novas podem não ter saldo ainda.
  if (Object.hasOwn(v, 'moedas') && (typeof v.moedas !== 'string' || !/^(0|[1-9][0-9]{0,4})$/.test(v.moedas))) return null;
  const l = Object.entries(v); if (l.length > 200 || !l.every(([k, x]) => ITEM.test(k) && typeof x === 'string')) return null; const s = JSON.stringify(v); return s.length > DADOS ? null : s; };

// para a análise: só números com nomes conhecidos; nenhum texto escrito por alguém passa daqui
const dia = t => new Date(t - 108e5).toISOString().slice(0, 10), FOTOS = 400; // dia no horário de Brasília; fotos guardadas por 400 dias
const paraAnalise = texto => {
  const abre = s => { try { const o = JSON.parse(s); return objeto(o) ? o : {}; } catch { return {}; } }, n = v => Number.isFinite(v) && v >= 0 ? v : 0, tudo = abre(texto), d = abre(tudo.dados), lista = (v, q) => Array.from({ length: q }, (_, i) => n(v?.[i]));
  const mapa = (o, chave, f) => Object.fromEntries(Object.entries(objeto(o) ? o : {}).filter(([k]) => chave.test(k)).slice(0, 200).map(([k, v]) => [k, f(v)])), NOME = /^[a-z]{1,16}$/;
  return { desde: n(d.desde), moedas: n(+tudo.moedas), n: mapa(d.n, NOME, n), j: mapa(d.j, NOME, v => ({ pc: lista(v?.pc, 3), gente: lista(v?.gente, 3) })), i: (Array.isArray(d.i) ? d.i : []).filter(v => Number.isInteger(v) && v >= 0 && v < 200).slice(0, 200), t: mapa(d.t, /^\d{1,3}$/, v => lista(v, 2)), missoes: mapa(abre(tudo.missoes), NOME, v => n(v?.p)) };
};

// a planta da casa (planta.js): duas, uma por andar, cada uma null ou [traço, cômodos]
const TRACO = /^[012]{356}[01]{28}$/, planta = a => a === undefined || Array.isArray(a) && a.length === 2 && a.every(p => p === null || Array.isArray(p) && p.length === 2 && typeof p[0] === 'string' && TRACO.test(p[0]) && Array.isArray(p[1]) && p[1].length <= 24 && p[1].every(q => Array.isArray(q) && q.length === 3 && Number.isInteger(q[0]) && q[0] >= 0 && q[0] < 16 && Number.isInteger(q[1]) && q[1] >= 0 && q[1] < 12 && typeof q[2] === 'string' && /^[a-z]{1,12}$/.test(q[2])));
// a fachada (fachada.js): nove valores, ou null
const LIMITES = [6, 3, 0, 3, 4, 4, 4, 1, 1], fachada = f => f === undefined || f === null || Array.isArray(f) && f.length === 9 && f.every((q, i) => i === 2 ? typeof q === 'string' && /^[01]{25}$/.test(q) : Number.isInteger(q) && q >= 0 && q <= LIMITES[i]);
const LOTES = 9, TERRA = { compra: 1, grava: 1, devolve: 1, pronta: 1, aluga: 1, paga: 1, deve: 1, efetiva: 1, sai: 1 };
// casas prontas do Hanami, lotes 1 a 4: o aluguel por dia, igual ao de casa/hanami.js. Dia, juros e teto são os dos apartamentos
const ALUGUEIS = { 1: 120, 2: 160, 3: 210, 4: 260 };
// apartamentos: 40 por prédio. Dia, juros (10% por dia jogado) e teto (20 diárias) iguais aos de casa/aluguel.js; DIARIAS, o preço de cada planta de casa/apartamentos.js
// PADRAO, a planta de fábrica de cada apartamento, igual a padrao em casa/aluguel.js; NPCS, os apartamentos dos moradores do jogo (casa/vizinhos.js)
const PADRAO = [[[0, 1], [2, 3, 4], [5, 6, 7], [3, 4, 2]], [[0, 1, 2], [1, 2, 0], [3, 4, 5], [4, 5, 3]]], plantaApe = (p, i) => { const k = Math.floor(i / 4), j = i % 4, l = p && k > 7 && j < 2 ? [[3, 4, 5], [5, 3, 4]][j] : PADRAO[p][j]; return l[k % l.length]; }, NPCS = [[0, 3, 7, 17, 26, 33], [1, 11, 12, 22, 29, 39]];
const APES = 40, hojeApe = () => Math.floor((Date.now() - 3 * 36e5) / 864e5), DIARIAS = [[30, 30, 40, 40, 40, 50, 50, 50], [70, 70, 70, 100, 100, 100]], somaApe = (v, d) => Math.min(20 * v, Math.ceil(d * 110 / 100) + v), APE = { aluga: 1, compra: 1, paga: 1, deve: 1, planta: 1, sai: 1, grava: 1 };
const GRUPO = 10, GRUPOS = 40, RECADOS = 300, ZAP = { lista: 1, gente: 1, cria: 1, poe: 1, abre: 1, manda: 1, lida: 1, sai: 1 }, LIMPA = /[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;

export default {
  async fetch(req, env) {
    const u = new URL(req.url); if (!u.pathname.startsWith('/ao-vivo/')) return env.ASSETS.fetch(req);
    const o = req.headers.get('Origin'); if (o && new URL(o).host !== u.host) return json({ erro: 'origem' }, 403); // só a própria página conversa com a Sala
    const r = await env.SALA.get(env.SALA.idFromName('tamoai')).fetch(req); if (u.pathname !== '/ao-vivo/resumo' || !r.ok) return r;
    // os nomes dos lugares e a versão vêm dos arquivos do próprio jogo, para nunca ficarem velhos aqui
    const le = async p => { try { const a = await env.ASSETS.fetch(new URL(p, u)); return a.ok ? await a.text() : ''; } catch { return ''; } }, [o1, lista, novo] = await Promise.all([r.json(), le('/lugares.js'), le('/novidades.js')]);
    const nomes = { 0: 'Casa', 2: 'Pracinha', 3: 'Biblioteca', 6: 'Rua das Delícias', 7: 'Avenida da Diversão', 91: 'Rua dos Bordos' }; for (const [, n, nome] of lista.matchAll(/\[(\d{1,3}), '\w+', '([^']+)'/g)) nomes[n] = nome;
    const v = novo.match(/\['([\d.]+)', '(\d\d\/\d\d)', '([^']+)'/); return json({ ...o1, lugares: o1.lugares.map(l => ({ nome: nomes[l.n] || 'Outro lugar', visitas: l.visitas, s: l.s })), versao: v ? { n: v[1], dia: v[2], titulo: v[3] } : null });
  }
};

export class Sala extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env); this.sql = ctx.storage.sql; this.vivos = new Map(); this.erros = new Map(); this.limites = new WeakMap(); // vivos: peer -> presença
    this.sql.exec('CREATE TABLE IF NOT EXISTS docs (c TEXT, d TEXT, t INTEGER, v TEXT, PRIMARY KEY (c, d))'); this.sql.exec('CREATE INDEX IF NOT EXISTS docs_t ON docs (c, t)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS contas (u TEXT PRIMARY KEY, nome TEXT, sal TEXT, pin TEXT, prov INTEGER, criada INTEGER, vista INTEGER, erros INTEGER, trava INTEGER, versao INTEGER, dados TEXT)'); this.sql.exec('CREATE TABLE IF NOT EXISTS sessoes (s TEXT PRIMARY KEY, u TEXT, t INTEGER)');
    if (!this.sql.exec('PRAGMA table_info(contas)').toArray().some(c => c.name === 'alfa')) this.sql.exec('ALTER TABLE contas ADD COLUMN alfa INTEGER DEFAULT 0');
    if (!this.sql.exec('PRAGMA table_info(contas)').toArray().some(c => c.name === 'lar')) this.sql.exec('ALTER TABLE contas ADD COLUMN lar INTEGER DEFAULT 0');
    // dia: o dia da última gravação. fotos: como a conta estava no fim de cada dia jogado
    if (!this.sql.exec('PRAGMA table_info(contas)').toArray().some(c => c.name === 'dia')) this.sql.exec('ALTER TABLE contas ADD COLUMN dia TEXT'); this.sql.exec('CREATE TABLE IF NOT EXISTS fotos (u TEXT, dia TEXT, v TEXT, PRIMARY KEY (u, dia))');
    this.sql.exec('CREATE TABLE IF NOT EXISTS rostos (u TEXT PRIMARY KEY, id TEXT, h TEXT, png BLOB)'); this.sql.exec('CREATE INDEX IF NOT EXISTS rostos_id ON rostos (id)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS grupos (g TEXT PRIMARY KEY, nome TEXT, t INTEGER)'); this.sql.exec('CREATE TABLE IF NOT EXISTS membros (g TEXT, u TEXT, desde INTEGER, lida INTEGER, PRIMARY KEY (g, u))'); this.sql.exec('CREATE INDEX IF NOT EXISTS membros_u ON membros (u)');
    this.sql.exec('CREATE TABLE IF NOT EXISTS recados (i INTEGER PRIMARY KEY AUTOINCREMENT, g TEXT, u TEXT, t INTEGER, s TEXT)'); this.sql.exec('CREATE INDEX IF NOT EXISTS recados_g ON recados (g, i)');
    const abas = () => ctx.getWebSockets().map(w => this.ficha(w)).filter(f => f.peer && this.daConta(f));
    this.juiz = new Juiz({ sql: this.sql, contaDa: p => abas().find(f => f.peer === p)?.u, presente: u => abas().some(f => f.u === u), avisa: (l, o) => this.todos(o, null, f => l.includes(f.u) && this.daConta(f)) });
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
    if (u.pathname === '/ao-vivo/dono' && req.method === 'POST') {
      const chave = (this.env.DONO || '').trim(); if (chave.length < 10) return json({ erro: 'sem-dono' }, 503); if (e.length >= 10) return json({ erro: 'espere' }, 429);
      const m = await this.pedido(req, 1000); if (!m) return json({ erro: 'pedido' }, 400); if (!await igual(String(m.dono ?? '').trim(), chave)) return errou();
      if (m.fazer === 'resumo') return json(this.resumo());
      if (m.fazer === 'rosto') return this.rosto(m.j);
      return json(await this.dono(m));
    }
    if (u.pathname === '/ao-vivo/conta' && req.method === 'POST') {
      if (!await igual(req.headers.get('x-passe') || '', await passe(senha))) return json({ erro: 'passe' }, 403);
      const m = await this.pedido(req, DADOS + 2000); if (!m) return json({ erro: 'pedido' }, 400); const f = { criar: 1, entrar: 1, trocar: 1, ler: 1, salvar: 1, sair: 1 }; return json(Object.hasOwn(f, m.fazer) ? await this['conta_' + m.fazer](m, ip) : { erro: 'pedido' });
    }
    if (u.pathname === '/ao-vivo/rosto' && req.method === 'POST') {
      if (!await igual(req.headers.get('x-passe') || '', await passe(senha))) return json({ erro: 'passe' }, 403); const r = await this.poeRosto(req); return json(r, r.erro === 'sessao' ? 403 : r.erro === 'espere' ? 429 : r.erro ? 400 : 200);
    }
    if (u.pathname === '/ao-vivo/resumo' && req.method === 'GET') {
      // Lista explícita para que novos campos administrativos nunca saiam pelo resumo público.
      const { formato, feito, contas, ativos, tempo, dias, lugares, online } = this.resumo();
      return json({ formato, feito, contas, ativos, tempo, dias, lugares, online, jogadores: [] });
    }
    if (u.pathname !== '/ao-vivo/sala' || req.headers.get('Upgrade') !== 'websocket') return json({ erro: 'nada-aqui' }, 404);
    const [, meu = ''] = (req.headers.get('Sec-WebSocket-Protocol') || '').split(',').map(s => s.trim()), [a, b] = Object.values(new WebSocketPair());
    const recusa = (c, r) => { b.accept(); b.close(c, r); return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'tamo' } }); };
    if (!await igual(meu, await passe(senha))) { return recusa(4001, 'senha'); } if (this.ctx.getWebSockets().length >= PESSOAS) return recusa(4002, 'cheia');
    this.ctx.acceptWebSocket(b); return new Response(null, { status: 101, webSocket: a, headers: { 'Sec-WebSocket-Protocol': 'tamo' } });
  }

  /* ---------- contas ---------- */
  async pedido(req, max) { if (+req.headers.get('content-length') > max * 3) return null; try { const t = await req.text(), m = t.length <= max ? JSON.parse(t) : null; return objeto(m) ? m : null; } catch { return null; } }
  conta(u) { return typeof u === 'string' && u.length < 40 ? this.sql.exec('SELECT * FROM contas WHERE u = ?', chaveDe(u.trim())).toArray()[0] : undefined; }
  async sessao(u) { const s = sorteio(24), t = Date.now(); this.sql.exec('DELETE FROM sessoes WHERE t < ?', t - VALE); this.sql.exec('INSERT INTO sessoes (s, u, t) VALUES (?, ?, ?)', await resumo(s), u, t); return s; }
  async dona(s) { if (typeof s !== 'string' || !SESSAO.test(s)) return null; const l = this.sql.exec('SELECT * FROM sessoes WHERE s = ? AND t > ?', await resumo(s), Date.now() - VALE).toArray()[0]; return l ? this.conta(l.u) || null : null; }
  // o erro é contado antes de conferir, para muitas tentativas ao mesmo tempo não passarem do limite
  async confere(c, pin) {
    const t = Date.now(); c = this.conta(c.u); if (c.trava > t) return { erro: 'travada', min: Math.ceil((c.trava - t) / 6e4) }; const n = c.erros + 1; this.sql.exec('UPDATE contas SET erros = ?, trava = ? WHERE u = ?', n, n >= 5 ? t + Math.min(60, 15 * 2 ** (n - 5)) * 6e4 : 0, c.u);
    if (typeof pin !== 'string' || !PIN.test(pin) || !await igual(await embaralha(pin, c.sal), c.pin)) return { erro: 'nao-confere' }; if (c.prov && t > c.prov) return { erro: 'provisorio-velho' };
    this.sql.exec('UPDATE contas SET erros = 0, trava = 0, vista = ? WHERE u = ?', t, c.u); return null;
  }
  async conta_criar({ u, pin, dados }, ip) {
    u = typeof u === 'string' ? u.trim().normalize('NFKC') : ''; if (!USUARIO.test(u)) return { erro: 'usuario' }; if (typeof pin !== 'string' || !PIN.test(pin)) return { erro: 'pin' }; if (facil(pin)) return { erro: 'pin-facil' }; const d = dadosDe(dados ?? {}); if (!d) return { erro: 'dados' };
    const t = Date.now(), k = 'nova ' + ip, l = (this.erros.get(k) || []).filter(x => t - x < 36e5); if (l.length >= 10) return { erro: 'espere' }; if (this.conta(u)) return { erro: 'existe' }; if (this.sql.exec('SELECT COUNT(*) AS n FROM contas').one().n >= CONTAS) return { erro: 'cheio' };
    this.erros.set(k, [...l, t]); const sal = sorteio(16), h = await embaralha(pin, sal); if (this.conta(u)) return { erro: 'existe' }; this.sql.exec('INSERT INTO contas (u, nome, sal, pin, prov, criada, vista, erros, trava, versao, dados) VALUES (?, ?, ?, ?, 0, ?, ?, 0, 0, 1, ?)', chaveDe(u), u, sal, h, t, t, d); return { s: await this.sessao(chaveDe(u)), nome: u, versao: 1 };
  }
  async conta_entrar({ u, pin }) { const c = this.conta(u); if (!c) { await embaralha(String(pin).slice(0, 12), 'ninguem'); return { erro: 'nao-confere' }; } const e = await this.confere(c, pin); if (e) return e; const s = await this.sessao(c.u); return c.prov ? { s, nome: c.nome, trocar: 1 } : { s, nome: c.nome, versao: c.versao, dados: JSON.parse(c.dados) }; }
  async conta_trocar({ s, pin, novo }) {
    const c = await this.dona(s); if (!c) return { erro: 'sessao' }; if (typeof novo !== 'string' || !PIN.test(novo)) return { erro: 'pin' }; if (facil(novo)) return { erro: 'pin-facil' }; if (novo === pin) return { erro: 'pin-igual' };
    const e = await this.confere(c, pin); if (e) return e; await this.poePin(c.u, novo, 0); const v = this.conta(c.u); return { s: await this.sessao(c.u), nome: v.nome, versao: v.versao, dados: JSON.parse(v.dados) };
  }
  // PIN novo derruba quem estava com a conta aberta
  async poePin(u, pin, prov) { const sal = sorteio(16), h = await embaralha(pin, sal); this.sql.exec('UPDATE contas SET sal = ?, pin = ?, prov = ?, erros = 0, trava = 0 WHERE u = ?', sal, h, prov, u); this.sql.exec('DELETE FROM sessoes WHERE u = ?', u); }
  async conta_ler({ s }) { const c = await this.dona(s); return !c ? { erro: 'sessao' } : c.prov ? { nome: c.nome, trocar: 1 } : { nome: c.nome, versao: c.versao, alfa: c.alfa ? 1 : 0, dados: JSON.parse(c.dados) }; }
  // base: a versão de onde a página partiu; se outra página gravou depois, esta não passa por cima
  async conta_salvar({ s, dados, base }) {
    const d = dadosDe(dados); if (!d) return { erro: 'dados' }; const c = await this.dona(s); if (!c || c.prov) return { erro: 'sessao' }; if (d === c.dados) return { versao: c.versao }; if (base !== c.versao) return { erro: 'outra' };
    // primeira gravação do dia: antes de trocar, guarda como a conta terminou o dia anterior. É uma linha por conta por dia
    const t = Date.now(), hoje = dia(t); if (c.dia !== hoje) { this.sql.exec('INSERT OR REPLACE INTO fotos (u, dia, v) VALUES (?, ?, ?)', c.u, c.dia || dia(t - DIA), JSON.stringify(paraAnalise(c.dados))); this.sql.exec('DELETE FROM fotos WHERE u = ? AND dia < ?', c.u, dia(t - FOTOS * DIA)); }
    this.sql.exec('UPDATE contas SET dados = ?, versao = ?, vista = ?, dia = ? WHERE u = ?', d, c.versao + 1, t, hoje, c.u); return { versao: c.versao + 1 };
  }
  // refeito no máximo uma vez por minuto; quem está online é sempre de agora
  resumo() {
    if (!(Date.now() - this.resumoT < 6e4)) { this.resumoV = resumoInterno(this.sql.exec('SELECT u, nome, criada, dia, dados FROM contas').toArray(), this.sql.exec('SELECT u, dia, v FROM fotos WHERE dia >= ? ORDER BY dia', dia(Date.now() - 40 * DIA)).toArray(), { dia, paraAnalise, rostos: new Map(this.sql.exec('SELECT u, id FROM rostos').toArray().map(r => [r.u, r.id])) }); this.resumoT = Date.now(); }
    return { ...this.resumoV, online: this.ctx.getWebSockets().filter(w => this.ficha(w).peer).length };
  }
  async poeRosto(req) {
    const c = await this.dona(req.headers.get('x-sessao')); if (!c || c.prov) return { erro: 'sessao' }; if (+req.headers.get('content-length') > PESO) return { erro: 'imagem' };
    const b = new Uint8Array(await req.arrayBuffer()); if (!await pngDeRosto(b)) return { erro: 'imagem' }; const h = hex(await crypto.subtle.digest('SHA-256', b)).slice(0, 16); if (this.sql.exec('SELECT h FROM rostos WHERE u = ?', c.u).toArray()[0]?.h === h) return { v: h };
    const t = Date.now(), k = 'rosto ' + c.u, l = (this.erros.get(k) || []).filter(x => t - x < 36e5); if (l.length >= 60) return { erro: 'espere' }; this.erros.set(k, [...l, t]);
    let sal = await this.ctx.storage.get('sal-rosto'); if (!sal) await this.ctx.storage.put('sal-rosto', sal = sorteio(24)); const id = (await resumo(sal + c.u)).slice(0, 24);
    this.sql.exec('INSERT OR REPLACE INTO rostos (u, id, h, png) VALUES (?, ?, ?, ?)', c.u, id, h, b); this.resumoT = 0; return { v: h };
  }
  rosto(j) {
    const r = typeof j === 'string' && /^[0-9a-f]{24}$/.test(j || '') && this.sql.exec('SELECT png FROM rostos WHERE id = ?', j).toArray()[0]; if (!r) return json({ erro: 'nada-aqui' }, 404);
    return new Response(r.png, { headers: { 'content-type': 'image/png', 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } });
  }
  async conta_sair({ s }) { if (typeof s === 'string' && SESSAO.test(s)) this.sql.exec('DELETE FROM sessoes WHERE s = ?', await resumo(s)); return {}; }
  async dono({ fazer, u, v }) {
    if (fazer === 'lista') return { contas: this.sql.exec('SELECT nome, criada, vista, prov, trava, alfa, lar FROM contas ORDER BY vista DESC').toArray() };
    if (fazer === 'dados') {
      let sal = await this.ctx.storage.get('sal-analise'); if (!sal) await this.ctx.storage.put('sal-analise', sal = sorteio(24)); const cod = new Map(), l = this.sql.exec('SELECT u, criada, vista, dia, lar, dados FROM contas').toArray(); // o código é sempre o mesmo para a mesma conta e não volta para o usuário
      for (const c of l) cod.set(c.u, 'j' + (await resumo(sal + c.u)).slice(0, 12)); const fotos = this.sql.exec('SELECT u, dia, v FROM fotos ORDER BY dia').toArray().filter(f => cod.has(f.u));
      return { formato: 1, feito: Date.now(), contas: l.map(c => ({ jogador: cod.get(c.u), criada: dia(c.criada), dia: c.dia || (c.vista ? dia(c.vista) : null), casa: c.lar ? 1 : 0, v: paraAnalise(c.dados) })), fotos: fotos.map(f => ({ jogador: cod.get(f.u), dia: f.dia, v: JSON.parse(f.v) })) };
    }
    if (fazer === 'criar') {
      // nasce vazia e com PIN provisório; no primeiro acesso a página traz o que a pessoa já tinha no aparelho
      u = typeof u === 'string' ? u.trim().normalize('NFKC') : ''; if (!USUARIO.test(u)) return { erro: 'usuario' }; if (this.conta(u)) return { erro: 'existe' }; if (this.sql.exec('SELECT COUNT(*) AS n FROM contas').one().n >= CONTAS) return { erro: 'cheio' };
      this.sql.exec("INSERT INTO contas (u, nome, sal, pin, prov, criada, vista, erros, trava, versao, dados) VALUES (?, ?, '', '', 1, ?, 0, 0, 0, 1, '{}')", chaveDe(u), u, Date.now()); fazer = 'pin';
    }
    if (fazer !== 'pin' && fazer !== 'alfa' && fazer !== 'lar') return { erro: 'pedido' }; const c = this.conta(u); if (!c) return { erro: 'nao-existe' };
    if (fazer === 'alfa') { this.sql.exec('UPDATE contas SET alfa = ? WHERE u = ?', v ? 1 : 0, c.u); return { nome: c.nome, alfa: v ? 1 : 0 }; }
    if (fazer === 'lar') { this.sql.exec('UPDATE contas SET lar = ? WHERE u = ?', v ? 1 : 0, c.u); return { nome: c.nome, lar: v ? 1 : 0 }; }
    let pin; do { pin = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1e6).padStart(6, '0'); } while (facil(pin)); await this.poePin(c.u, pin, Date.now() + PROVISORIO); return { nome: c.nome, pin };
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
    if (m.k === 'zc') { const c = await this.dona(m.s); if (!c || c.prov) return this.manda(w, { k: 'r', n: m.n, erro: 'sessao' }); w.serializeAttachment({ ...this.ficha(w), u: c.u, sh: await resumo(m.s) }); return this.manda(w, { k: 'r', n: m.n, v: c.nome, id: await this.idDono(c.u), lar: c.lar ? 1 : 0 }); }
    if (m.k === 'z') return this.manda(w, { k: 'r', n: m.n, ...(!this.daConta(f) ? { erro: 'sessao' } : Object.hasOwn(ZAP, m.f) ? this['zap_' + m.f](f.u, m, f) : { erro: 'pedido' }) });
    if (m.k === 't') return this.manda(w, { k: 'r', n: m.n, ...(this.daConta(f) ? await this.terra(w, f.u, m) : { erro: 'sessao' }) });
    if (m.k === 'ap') return this.manda(w, { k: 'r', n: m.n, ...(this.daConta(f) ? await this.ape(w, f.u, m) : { erro: 'sessao' }) });
    if (m.k === 'x') return this.manda(w, { k: 'r', n: m.n, ...(this.daConta(f) ? this.juiz.pede(f.u, m.f, objeto(m.o) ? m.o : {}) : { erro: 'sessao' }) });
    if (['bl', 'bs', 'ba'].includes(m.k)) { const r = this.banco(w, m); this.manda(w, { k: 'r', n: m.n, ...r }); }
  }
  /* ---------- terrenos: documentos lote-1 a lote-9 da coleção "lugares", no formato de nuvem.js ({ v: texto, t }) ---------- */
  // o que os outros veem como dono é um resumo da conta, nunca o usuário
  async idDono(u) { return 'c' + (await resumo('dono de terreno ' + u)).slice(0, 16); }
  // a casa original, no formato de lar.js: r conta as mudanças, e quem partiu de uma versão velha refaz a sua em cima da nova
  lar(w, conta, f, v) {
    if (f !== 'grava' || !objeto(v) || !Array.isArray(v.m) || !Array.isArray(v.t)) return { erro: 'pedido' }; if (!this.conta(conta)?.lar) return { erro: 'fora' }; const r = (this.lote(0)?.r || 0) + 1; if (v.r !== r) return { erro: 'outra' };
    const novo = { u: 'lar', r, p: v.p ? 1 : 0, m: v.m, t: v.t }, s = JSON.stringify(novo); if (s.length > 6000) return { erro: 'pedido' }; return this.poeLote(w, 0, novo, s);
  }
  poeLote(w, l, novo, s) { const t = Date.now(), d = 'lote-' + l, doc = { v: s, t }; this.sql.exec("INSERT OR REPLACE INTO docs (c, d, t, v) VALUES ('lugares', ?, ?, ?)", d, t, JSON.stringify(doc)); this.todos({ k: 'bd', c: 'lugares', d, v: doc }, w); return { v: novo, doc }; }
  lote(l) { const o = this.sql.exec("SELECT v FROM docs WHERE c = 'lugares' AND d = ?", 'lote-' + l).toArray()[0]; try { const v = JSON.parse(JSON.parse(o.v).v); return objeto(v) && v.u ? v : null; } catch { return null; } }
  async terra(w, conta, { f, l, v }) {
    if (!Object.hasOwn(TERRA, f) || !Number.isInteger(l) || l < 0 || l > LOTES) return { erro: 'pedido' }; if (!l) return this.lar(w, conta, f, v); const id = await this.idDono(conta), tem = this.lote(l); let novo; // daqui em diante não há espera: ninguém entra no meio
    const certa = () => objeto(v) && planta(v.a) && fachada(v.f), nome = String(v?.n ?? '').replace(LIMPA, ' ').trim().slice(0, 16), dia = hojeApe(), casa = ALUGUEIS[l];
    if (['pronta', 'aluga', 'paga', 'deve', 'efetiva', 'sai'].includes(f)) {
      if (!casa) return { erro: 'pedido' };
      if (f === 'pronta' || f === 'aluga') { if (tem) return { erro: 'vendido' }; for (let i = 1; i <= LOTES; i++) if (this.lote(i)?.u === id) return { erro: 'ja-tem' }; if (!certa()) return { erro: 'pedido' }; const { al, ...resto } = v; novo = { ...resto, u: id, n: nome, ...(f === 'aluga' ? { al: [dia, 0] } : {}) }; }
      else { if (tem?.u !== id || !Array.isArray(tem.al)) return { erro: 'fora' }; const [d, deve] = tem.al;
        if (f === 'paga' || f === 'deve') { if (d >= dia && (f === 'deve' || !deve)) return { erro: 'pago' }; novo = { ...tem, al: [dia, f === 'deve' ? somaApe(casa, deve) : 0] }; }
        else { if (deve || f === 'efetiva' && d < dia) return { erro: 'deve' }; if (f === 'sai') novo = { u: '' }; else { if (!certa()) return { erro: 'pedido' }; const { al, ...resto } = v; novo = { ...resto, u: id }; } } }
    }
    else if (f === 'compra') { if (casa) return { erro: 'pedido' }; if (tem) return { erro: 'vendido' }; for (let i = 1; i <= LOTES; i++) if (this.lote(i)?.u === id) return { erro: 'ja-tem' }; novo = { u: id, n: String(v?.n ?? '').replace(LIMPA, ' ').trim().slice(0, 16) }; }
    else { if (tem?.u !== id) return { erro: 'fora' }; if (f === 'devolve') { if (tem.al) return { erro: 'deve' }; novo = { u: '' }; } else { if (!objeto(v) || !planta(v.a) || !fachada(v.f)) return { erro: 'pedido' }; novo = { ...v, u: id }; delete novo.al; if (tem.al) { for (const k of ['c', 's', 'p', 'r', 'a', 'f']) novo[k] = tem[k]; novo.al = tem.al; } } }
    const s = JSON.stringify(novo); if (s.length > 6000) return { erro: 'pedido' }; return this.poeLote(w, l, novo, s);
  }
  /* ---------- apartamentos: contratos em predio-0 e predio-1 ({ a: { posição: [conta, nome, último dia contado, dívida, planta, dono (1 de quem comprou)] } }), móveis em ape-<conta> ---------- */
  // o dia é o do relógio daqui. As moedas ainda são conferidas só na página, como nos terrenos
  guardaDoc(w, d, novo) { const s = JSON.stringify(novo); if (s.length > 6000) return { erro: 'pedido' }; const t = Date.now(), doc = { v: s, t }; this.sql.exec("INSERT OR REPLACE INTO docs (c, d, t, v) VALUES ('lugares', ?, ?, ?)", d, t, JSON.stringify(doc)); this.todos({ k: 'bd', c: 'lugares', d, v: doc }, w); return { v: novo, d, doc }; }
  predio(p) { const o = this.sql.exec("SELECT v FROM docs WHERE c = 'lugares' AND d = ?", 'predio-' + p).toArray()[0]; try { const v = JSON.parse(JSON.parse(o.v).v); return objeto(v?.a) ? v.a : {}; } catch { return {}; } }
  async ape(w, conta, { f, p, i, v }) {
    if (!Object.hasOwn(APE, f) || p !== 0 && p !== 1 || !Number.isInteger(i) || i < 0 || i >= APES) return { erro: 'pedido' }; const id = await this.idDono(conta), hoje = hojeApe(); // daqui em diante não há espera: ninguém entra no meio
    const a = this.predio(p), meu = a[i]?.[0] === id, nome = String(v?.n ?? '').replace(LIMPA, ' ').trim().slice(0, 16), l = v?.l ?? 0; if (f === 'planta' && (!Number.isInteger(l) || DIARIAS[p][l] === undefined)) return { erro: 'pedido' };
    if (f === 'aluga' || f === 'compra' && !meu) { if (a[i] || NPCS[p].includes(i)) return { erro: 'ocupado' }; if ([a, this.predio(1 - p)].some(q => Object.values(q).some(e => e[0] === id))) return { erro: 'ja-tem' }; a[i] = [id, nome, hoje, 0, plantaApe(p, i), f === 'compra' ? 1 : 0]; }
    else if (!meu) return { erro: 'fora' };
    else if (f === 'compra') { if (a[i][5]) return { erro: 'ja-tem' }; if (a[i][3] || a[i][2] < hoje) return { erro: 'deve' }; a[i] = [...a[i].slice(0, 5), 1]; }
    else if (f === 'paga' || f === 'deve') { if (a[i][5]) return { erro: 'pago' }; const d = a[i][3] || 0; if (a[i][2] >= hoje && (f === 'deve' || !d)) return { erro: 'pago' }; a[i] = [id, nome || a[i][1], hoje, f === 'deve' ? somaApe(DIARIAS[p][a[i][4]], d) : 0, a[i][4], 0]; }
    else if (f === 'planta') { if (!a[i][5]) return { erro: 'aluguel' }; a[i] = [...a[i].slice(0, 4), l, 1]; }
    else if (f === 'sai') { if (a[i][3]) return { erro: 'deve' }; delete a[i]; }
    else { if (!objeto(v) || !Array.isArray(v.m) || v.m.length > 90) return { erro: 'pedido' }; return this.guardaDoc(w, 'ape-' + id, { m: v.m, i: String(v.i ?? '').slice(0, 9), f: String(v.f ?? '').slice(0, 9) }); }
    return this.guardaDoc(w, 'predio-' + p, { a });
  }
  /* ---------- WhatsUp: conversas privadas ---------- */
  // a aba ainda é da conta? Sair ou trocar o PIN apaga a sessão, e a partir daí ela não lê nem recebe mais nada
  daConta(f) { return !!f.u && this.sql.exec('SELECT 1 FROM sessoes WHERE s = ? AND u = ? AND t > ?', f.sh, f.u, Date.now() - VALE).toArray().length > 0; }
  membro(g, u) { return typeof g === 'string' && g.length < 40 ? this.sql.exec('SELECT * FROM membros WHERE g = ? AND u = ?', g, u).toArray()[0] : undefined; }
  nomes(g) { return this.sql.exec('SELECT c.nome FROM membros m JOIN contas c ON c.u = m.u WHERE m.g = ? ORDER BY m.rowid', g).toArray().map(o => o.nome); }
  avisaGrupo(g, o, mais = []) { const l = new Set([...this.sql.exec('SELECT u FROM membros WHERE g = ?', g).toArray().map(m => m.u), ...mais]); this.todos(o, null, f => l.has(f.u) && this.daConta(f)); }
  // de: conta que escreveu, ou '' para as linhas do próprio jogo ("Ana saiu")
  recado(g, de, s) {
    const t = Date.now(), { i } = this.sql.exec('INSERT INTO recados (g, u, t, s) VALUES (?, ?, ?, ?) RETURNING i', g, de, t, s).one(); this.sql.exec('UPDATE grupos SET t = ? WHERE g = ?', t, g);
    this.sql.exec('DELETE FROM recados WHERE g = ? AND i <= (SELECT i FROM recados WHERE g = ? ORDER BY i DESC LIMIT 1 OFFSET ?)', g, g, RECADOS); const m = { i, de: de && this.conta(de)?.nome || '', t, s }; this.avisaGrupo(g, { k: 'zm', g, m }); return m;
  }
  entra(g, u) { const i = this.sql.exec('SELECT MAX(i) AS i FROM recados').one().i || 0; this.sql.exec('INSERT OR IGNORE INTO membros (g, u, desde, lida) VALUES (?, ?, ?, ?)', g, u, i, i); }
  cheia(u) { return this.sql.exec('SELECT COUNT(*) AS n FROM membros WHERE u = ?', u).one().n >= GRUPOS; }
  zap_lista(u) {
    return { v: this.sql.exec('SELECT g.g, g.nome, g.t, m.desde, m.lida FROM membros m JOIN grupos g ON g.g = m.g WHERE m.u = ? ORDER BY g.t DESC', u).toArray().map(o => {
      const m = this.sql.exec('SELECT i, u, t, s FROM recados WHERE g = ? AND i > ? ORDER BY i DESC LIMIT 1', o.g, o.desde).toArray()[0];
      return { g: o.g, nome: o.nome, t: o.t, gente: this.nomes(o.g), novas: this.sql.exec("SELECT COUNT(*) AS n FROM recados WHERE g = ? AND i > ? AND u <> ? AND u <> ''", o.g, Math.max(o.desde, o.lida), u).one().n, fim: m ? { de: m.u && this.conta(m.u)?.nome || '', s: m.s } : null };
    }) };
  }
  // quem está jogando agora com conta: o jogo mostra o apelido e o boneco pela aba (peer)
  zap_gente(u) { const l = new Map(); for (const w of this.ctx.getWebSockets()) { const f = this.ficha(w); if (f.peer && f.u && f.u !== u && !l.has(f.u) && this.daConta(f)) l.set(f.u, { peer: f.peer, nome: this.conta(f.u)?.nome || '' }); } return { v: [...l.values()] }; }
  zap_cria(u, { gente, nome }) {
    if (!Array.isArray(gente) || !gente.length || gente.length > GRUPO - 1) return { erro: 'cheio' }; const l = new Map(); for (const x of gente) { const c = this.conta(x); if (!c) return { erro: 'nao-existe', quem: String(x).slice(0, 20) }; if (c.u !== u) l.set(c.u, c.nome); } if (!l.size) return { erro: 'so-voce' };
    nome = typeof nome === 'string' ? nome.replace(LIMPA, ' ').trim().slice(0, 24) : '';
    if (l.size === 1 && !nome) { const [o] = l.keys(), a = this.sql.exec("SELECT a.g FROM membros a JOIN membros b ON b.g = a.g AND b.u = ? JOIN grupos g ON g.g = a.g WHERE a.u = ? AND g.nome = '' AND (SELECT COUNT(*) FROM membros c WHERE c.g = a.g) = 2", o, u).toArray()[0]; if (a) return { v: a.g }; }
    if (this.cheia(u)) return { erro: 'muitos' }; for (const [k, n] of l) if (this.cheia(k)) return { erro: 'muitos', quem: n };
    const g = sorteio(12); this.sql.exec('INSERT INTO grupos (g, nome, t) VALUES (?, ?, ?)', g, nome, Date.now()); this.entra(g, u); for (const k of l.keys()) this.entra(g, k); this.avisaGrupo(g, { k: 'zg' }); return { v: g };
  }
  // quem entra depois só lê o que for escrito dali em diante
  zap_poe(u, { g, u: x }) {
    if (!this.membro(g, u)) return { erro: 'fora' }; const c = this.conta(x); if (!c) return { erro: 'nao-existe', quem: String(x).slice(0, 20) }; if (this.membro(g, c.u)) return { erro: 'ja-esta', quem: c.nome }; if (this.nomes(g).length >= GRUPO) return { erro: 'cheio' }; if (this.cheia(c.u)) return { erro: 'muitos', quem: c.nome };
    this.entra(g, c.u); this.recado(g, '', this.conta(u).nome + ' colocou ' + c.nome + ' no grupo'); this.avisaGrupo(g, { k: 'zg' }); return { v: 1 };
  }
  zap_abre(u, { g }) { const m = this.membro(g, u); if (!m) return { erro: 'fora' }; const l = this.sql.exec('SELECT r.i, r.t, r.s, c.nome AS de FROM recados r LEFT JOIN contas c ON c.u = r.u WHERE r.g = ? AND r.i > ? ORDER BY r.i DESC LIMIT ?', g, m.desde, RECADOS).toArray().reverse(); this.zap_lida(u, { g }); return { v: l.map(o => ({ ...o, de: o.de || '' })), gente: this.nomes(g) }; }
  zap_lida(u, { g }) { if (!this.membro(g, u)) return { erro: 'fora' }; this.sql.exec('UPDATE membros SET lida = (SELECT COALESCE(MAX(i), 0) FROM recados WHERE g = ?) WHERE g = ? AND u = ?', g, g, u); return { v: 1 }; }
  zap_manda(u, { g, s }) {
    if (!this.membro(g, u)) return { erro: 'fora' }; s = typeof s === 'string' ? Array.from(s.replace(LIMPA, ' ').trim()).slice(0, 300).join('') : ''; if (!s) return { erro: 'pedido' };
    const k = 'zap ' + u, t = Date.now(), l = (this.erros.get(k) || []).filter(x => t - x < 1e4); if (l.length >= 12) return { erro: 'espere' }; this.erros.set(k, [...l, t]); const m = this.recado(g, u, s); this.zap_lida(u, { g }); return { v: m };
  }
  zap_sai(u, { g }) {
    if (!this.membro(g, u)) return { erro: 'fora' }; this.sql.exec('DELETE FROM membros WHERE g = ? AND u = ?', g, u);
    if (!this.nomes(g).length) { this.sql.exec('DELETE FROM recados WHERE g = ?', g); this.sql.exec('DELETE FROM grupos WHERE g = ?', g); } else this.recado(g, '', this.conta(u).nome + ' saiu'); this.avisaGrupo(g, { k: 'zg' }, [u]); return { v: 1 };
  }
  // o que fica guardado: a conversa, que só cresce e perde as mais antigas, e as coisas dos lugares
  banco(w, { k, c, d, v }) {
    if (c !== 'conversa' && c !== 'lugares') return { erro: 'invalid_argument' };
    if (k === 'bl') return { v: this.sql.exec('SELECT d, v FROM docs WHERE c = ? ORDER BY t DESC LIMIT ?', c, OBJETOS).toArray().map(o => [o.d, JSON.parse(o.v)]) };
    if (!CHAVE.test(d)) return { erro: 'invalid_argument' }; if (k === 'ba' || c === 'lugares' && /^(lote|predio|ape)-/.test(d)) return { erro: 'permission_denied' };
    if (!objeto(v) || JSON.stringify(v).length > 7000) return { erro: 'invalid_argument' }; const t = Date.now(), tem = this.sql.exec('SELECT 1 FROM docs WHERE c = ? AND d = ?', c, d).toArray().length;
    if (c === 'conversa') {
      if (tem) return { v: 1 }; if (typeof v.n !== 'string' || typeof v.s !== 'string') return { erro: 'invalid_argument' }; v = { n: v.n.slice(0, 40), s: v.s.slice(0, 600), t };
      const velhas = this.sql.exec('SELECT d FROM docs WHERE c = ? ORDER BY t DESC LIMIT 50 OFFSET ?', c, GUARDA).toArray(); velhas.forEach(o => { this.sql.exec('DELETE FROM docs WHERE c = ? AND d = ?', c, o.d); this.todos({ k: 'bd', c, d: o.d, v: null }); });
    } else if (!tem && this.sql.exec('SELECT COUNT(*) AS n FROM docs WHERE c = ?', c).one().n >= OBJETOS) return { erro: 'resource_exhausted' };
    this.sql.exec('INSERT OR REPLACE INTO docs (c, d, t, v) VALUES (?, ?, ?, ?)', c, d, t, JSON.stringify(v)); this.todos({ k: 'bd', c, d, v }, w); return { v: 1, d: v };
  }
  sai(w) { const { peer, u } = this.ficha(w); if (!peer) return; w.serializeAttachment({}); this.vivos.delete(peer); this.todos({ k: 'sai', d: peer }, w); if (u && !this.ctx.getWebSockets().some(o => o !== w && this.ficha(o).u === u)) this.juiz.saiu(u); }
  webSocketClose(w) { this.sai(w); } webSocketError(w) { this.sai(w); }
}
