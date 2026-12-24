/* O juiz do xadrez no servidor do site. A Sala cria um Juiz e passa a ele os pedidos 'x' das abas com conta.
   Ele refaz a partida lance a lance com as mesmas regras da página, marca o tempo pela própria hora e calcula o rating (Elo, um por versão).
   Pedidos (sempre da conta da aba): meu | comeca {g, com: aba do outro, k, cor} | lance {g, n, l} | oferta {g, n} | fim {g, q, eu} | retoma {g} | levantei {g}
   Aviso aos dois: {k: 'xm', g, vale, n, e: [ratings], r, q, d: [[antes, depois] das brancas, das pretas]}
   A partida só vale depois que as duas contas a anunciam com a mesma versão e cores opostas. */
import R from '../casa/xadrez-regras.js';

const INICIO = 1200, SUMIU = 55000, FOLGA = 1500, BANCO = 8000, MODOS = [[5, 0], [15, 10], null, [0, 0]], MIN = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60, 90], INC = [0, 1, 2, 3, 5, 10, 15, 30], MAXIMO = 2600, SEMANA = 7 * 864e5, FAZ = { meu: 1, comeca: 1, lance: 1, oferta: 1, fim: 1, retoma: 1, levantei: 1 };
const ritmo = k => Array.isArray(k) && Number.isInteger(k[0]) && k[0] >= 0 && k[0] < 4 && (k[0] === 2 ? MIN.includes(k[1]) && INC.includes(k[2]) : k[1] === MODOS[k[0]][0] && k[2] === MODOS[k[0]][1]), numero = g => Number.isInteger(g) && g > 0 && g < 1e15;

export class Juiz {
  // sala: { sql, contaDa(peer) -> conta ligada àquela aba, presente(conta) -> tem aba aberta, avisa(contas, mensagem) }
  constructor(sala) {
    this.s = sala; this.sql = sala.sql; this.cache = new Map();
    this.sql.exec('CREATE TABLE IF NOT EXISTS xadrez (u TEXT, modo INTEGER, r INTEGER, v INTEGER, e INTEGER, d INTEGER, PRIMARY KEY (u, modo))');
    // b e p: contas das brancas e das pretas; quem: quem já anunciou (1 brancas, 2 pretas); tb e tp: tempo que resta; bb e bp: folga já gasta com a demora da rede; fb e fp: desde quando está fora
    this.sql.exec('CREATE TABLE IF NOT EXISTS xpartidas (id TEXT PRIMARY KEY, g INTEGER, b TEXT, p TEXT, modo INTEGER, inc INTEGER, com INTEGER, quem INTEGER, l TEXT, tb INTEGER, tp INTEGER, bb INTEGER DEFAULT 0, bp INTEGER DEFAULT 0, t INTEGER, ob INTEGER DEFAULT -1, op INTEGER DEFAULT -1, fb INTEGER DEFAULT 0, fp INTEGER DEFAULT 0, r INTEGER, q INTEGER, da TEXT)');
    this.sql.exec('CREATE INDEX IF NOT EXISTS xp_b ON xpartidas (b, q)'); this.sql.exec('CREATE INDEX IF NOT EXISTS xp_p ON xpartidas (p, q)');
  }
  pede(u, f, o) { if (!Object.hasOwn(FAZ, f)) return { erro: 'pedido' }; if (f === 'meu') return { v: [0, 1, 2, 3].map(m => { const x = this.ficha(u, m); return [x.r, x.v, x.e, x.d]; }) }; if (!numero(o.g)) return { erro: 'pedido' }; return this[f](u, o); }
  ficha(u, modo) { return this.sql.exec('SELECT r, v, e, d FROM xadrez WHERE u = ? AND modo = ?', u, modo).toArray()[0] || { r: INICIO, v: 0, e: 0, d: 0 }; }
  acha(u, g) { return this.sql.exec('SELECT * FROM xpartidas WHERE g = ? AND (b = ? OR p = ?) ORDER BY quem DESC LIMIT 1', g, u, u).toArray()[0]; }
  jogo(x) { let j = this.cache.get(x.id); if (!j || j.l !== x.l) { j = { ...R.partida(x.l), l: x.l }; if (this.cache.size > 30) this.cache.clear(); this.cache.set(x.id, j); } return j; }
  estado(x) { const o = { g: x.g, vale: x.quem === 3 ? 1 : 0, n: this.jogo(x).lista.length }; if (x.quem === 3) o.e = [this.ficha(x.b, x.modo).r, this.ficha(x.p, x.modo).r]; if (x.q) { o.r = x.r; o.q = x.q; if (x.da) o.d = JSON.parse(x.da); } return o; }
  avisa(x, o) { this.s.avisa([x.b, x.p], { k: 'xm', g: x.g, ...o }); }
  muda(x, o) { const k = Object.keys(o); this.sql.exec(`UPDATE xpartidas SET ${k.map(c => c + ' = ?').join(', ')} WHERE id = ?`, ...Object.values(o), x.id); return Object.assign(x, o); }

  comeca(u, { g, com, k, cor }) {
    if (!ritmo(k) || cor !== 1 && cor !== -1) return { erro: 'pedido' }; const t = Date.now(); let x = this.acha(u, g);
    if (x && (x.quem === 3 || x.quem === (x.b === u ? 1 : 2))) { if (x.b === u ? x.fb : x.fp) this.muda(x, x.b === u ? { fb: 0 } : { fp: 0 }); return x.quem === 3 ? { v: this.estado(x) } : { v: { g, vale: 0, n: 0 } }; }
    if (Math.abs(t - g) > 9e5) return { erro: 'pedido' }; const v = this.s.contaDa(com); if (!v) return { erro: 'sem-conta' }; if (v === u) return { erro: 'mesma-conta' };
    if (!x) {
      const [b, p] = cor > 0 ? [u, v] : [v, u], id = g + ' ' + b + ' ' + p; this.sql.exec('DELETE FROM xpartidas WHERE t < ?', t - SEMANA); this.sql.exec('INSERT INTO xpartidas (id, g, b, p, modo, inc, com, quem, l, tb, tp, t, q) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)', id, g, b, p, k[0], k[2] * 1000, k[1] * 6e4, cor > 0 ? 1 : 2, '', k[1] * 6e4, k[1] * 6e4, t); return { v: { g, vale: 0, n: 0 } };
    }
    if ((cor > 0 ? x.b : x.p) !== u || (cor > 0 ? x.p : x.b) !== v || x.modo !== k[0] || x.inc !== k[2] * 1000 || x.com !== k[1] * 6e4) return { erro: 'diferente' };
    for (const c of [u, v]) this.larga(c, x.id); this.muda(x, { quem: 3, t }); this.avisa(x, this.estado(x)); return { v: this.estado(x) };
  }
  // começou outra sem terminar a anterior: quem saiu perde; se os dois saíram, ela é anulada
  larga(u, menos) { for (const x of this.sql.exec('SELECT * FROM xpartidas WHERE (b = ? OR p = ?) AND q = 0 AND quem = 3 AND id <> ?', u, u, menos).toArray()) { const fora = x.b === u ? x.fp : x.fb; fora ? this.acaba(x, 0, 13) : this.acaba(x, x.b === u ? -1 : 1, 12); } }
  viva(u, g) { const x = this.acha(u, g); return !x ? { erro: 'fora' } : x.quem !== 3 ? { erro: 'cedo' } : { x, cor: x.b === u ? 1 : -1 }; }
  gasto(x, n) { return x.com && n > 1 ? Math.max(0, Date.now() - x.t) : 0; } // o relógio só vale depois do primeiro lance de cada um
  lance(u, { g, n, l }) {
    const { x, cor, erro } = this.viva(u, g); if (erro) return { erro }; if (x.q) return { v: this.estado(x) }; const j = this.jogo(x), feitos = j.lista.length; if (n < feitos) return { v: { n: feitos } }; if (n > feitos || j.p.v !== cor) return { erro: 'cedo' };
    const m = typeof l === 'string' && l.length < 4 ? R.ler(l) : null; if (m?.length !== 1 || !R.permitido(j.p, m[0])) return { erro: 'pedido' };
    // cada lance tem uma folga para a demora da rede, e a folga tem um total por partida
    const [tc, bc, fc] = cor > 0 ? ['tb', 'bb', 'fb'] : ['tp', 'bp', 'fp'], g0 = this.gasto(x, feitos), folga = Math.min(g0, FOLGA, BANCO + feitos * 100 - x[bc]), resta = x[tc] - (g0 - Math.max(0, folga)); if (x.com && resta <= 0) return this.acabou(x, -cor, 3);
    this.muda(x, { l: x.l + l, t: Date.now(), [tc]: Math.min(864e5, resta + (feitos > 1 ? x.inc : 0)), [bc]: x[bc] + Math.max(0, folga - 300), [fc]: 0 }); j.p = R.jogar(j.p, m[0]); j.lista.push(m[0]); j.l = x.l; const c = R.chave(j.p); j.vezes.set(c, (j.vezes.get(c) || 0) + 1);
    const f = R.fim(j.p, j.vezes) || (x.l.length >= MAXIMO ? { r: 0, q: 13 } : null); if (f) return this.acabou(x, f.r, f.q); this.avisa(x, { n: feitos + 1 }); return { v: { n: feitos + 1 } };
  }
  oferta(u, { g, n }) { const { x, cor, erro } = this.viva(u, g); if (erro) return { erro }; if (x.q) return { v: this.estado(x) }; const a = this.jogo(x).lista.length; if (n > a) return { erro: 'cedo' }; if (n === a) this.muda(x, cor > 0 ? { ob: n } : { op: n }); return { v: { n: a } }; }
  fim(u, { g, q, eu }) {
    const { x, cor, erro } = this.viva(u, g); if (erro) return { erro }; if (x.q) return { v: this.estado(x) }; const j = this.jogo(x), n = j.lista.length, vez = j.p.v;
    if (q === 2 && eu) return this.acabou(x, -cor, 2); if ((q === 5 || q === 6) && R.podePedir(j.p, j.vezes) === q) return this.acabou(x, 0, q);
    if (q === 8) { const o = cor > 0 ? x.op : x.ob; if (o >= 0 && (n === o || n === o + 1 && (o % 2 ? -1 : 1) === -cor)) return this.acabou(x, 0, 8); }
    if (q === 3 && x.com && n > 1) { if (eu && vez === cor) return this.acabou(x, -cor, 3); if (!eu && vez === -cor && this.gasto(x, n) >= (vez > 0 ? x.tb : x.tp) + FOLGA) return this.acabou(x, cor, 3); }
    if (q === 12) {
      const f = cor > 0 ? x.fp : x.fb, outro = cor > 0 ? x.p : x.b; if (f && Date.now() - f >= SUMIU) return this.acabou(x, cor, 12); if (!f && !this.s.presente(outro)) this.muda(x, cor > 0 ? { fp: Date.now() } : { fb: Date.now() }); // o servidor pode ter reiniciado: começa a contar agora
    }
    return { erro: 'cedo' };
  }
  retoma(u, { g }) { const x = this.acha(u, g); if (!x) return { erro: 'fora' }; if (!x.q && (x.b === u ? x.fb : x.fp)) this.muda(x, x.b === u ? { fb: 0 } : { fp: 0 }); return { v: this.estado(x) }; }
  levantei(u, { g }) { const x = this.acha(u, g); if (x && !x.q) this.muda(x, x.b === u ? { fb: Date.now() } : { fp: Date.now() }); return { v: 1 }; }
  // a última aba da conta fechou
  saiu(u) { const t = Date.now(); this.sql.exec('UPDATE xpartidas SET fb = ? WHERE b = ? AND q = 0 AND fb = 0', t, u); this.sql.exec('UPDATE xpartidas SET fp = ? WHERE p = ? AND q = 0 AND fp = 0', t, u); }

  acabou(x, r, q) { this.acaba(x, r, q); return { v: this.estado(x) }; }
  acaba(x, r, q) {
    const j = this.jogo(x); if (q === 3 && !R.podeMate(j.p, r)) { r = 0; q = 11; } if (j.lista.length < 2) { r = 0; q = 13; } let da = null;
    if (q !== 13) {
      const B = this.ficha(x.b, x.modo), P = this.ficha(x.p, x.modo), s = r === 0 ? .5 : r > 0 ? 1 : 0, nb = R.elo(B.r, P.r, s, B.v + B.e + B.d), np = R.elo(P.r, B.r, 1 - s, P.v + P.e + P.d); da = [[B.r, nb], [P.r, np]];
      const poe = (u, o, n, w) => this.sql.exec('INSERT OR REPLACE INTO xadrez (u, modo, r, v, e, d) VALUES (?, ?, ?, ?, ?, ?)', u, x.modo, n, o.v + (w === 1), o.e + (w === .5), o.d + (w === 0)); poe(x.b, B, nb, s); poe(x.p, P, np, 1 - s);
    }
    this.muda(x, { r, q, da: da && JSON.stringify(da) }); this.avisa(x, this.estado(x)); this.cache.delete(x.id);
  }
}
