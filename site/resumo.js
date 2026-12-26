/* o resumo público: soma as contas e não deixa sair nada de uma pessoa só.
   Fica fora de servidor.js porque o Worker só pode exportar a página e a Sala.
   contas: [{ u, criada, dia, dados }], fotos: [{ u, dia, v }] em ordem de dia. Os contadores só crescem, então o tempo de um dia é a diferença entre duas fotos seguidas.
   A primeira foto de uma conta mais velha é só ponto de partida: não se sabe em que dias aquele tempo foi jogado. */
const DIA = 864e5;
export const resumoPublico = (contas, fotos, { dia, paraAnalise, agora = Date.now() }) => {
  const hoje = dia(agora), dias = Array.from({ length: 7 }, (_, i) => dia(agora - (6 - i) * DIA)), seg = Object.fromEntries(dias.map(d => [d, 0])), jogou = Object.fromEntries(dias.map(d => [d, new Set()])), lugares = {}, por = new Map(); let total = 0;
  for (const f of fotos) { let v = f.v; if (typeof v === 'string') try { v = JSON.parse(v); } catch { continue; } if (por.has(f.u)) por.get(f.u).push([f.dia, v?.n?.tempo || 0]); else por.set(f.u, [[f.dia, v?.n?.tempo || 0]]); }
  for (const c of contas) {
    const v = paraAnalise(c.dados), t = v.n.tempo || 0, l = por.get(c.u) || []; total += t; if (c.dia && (!l.length || l.at(-1)[0] < c.dia)) l.push([c.dia, t]);
    let antes = l.length && l[0][0] === dia(c.criada) ? 0 : null; for (const [d, x] of l) { if (antes !== null && d in seg) { const n = Math.min(86400, Math.max(0, x - antes)); seg[d] += n; if (n) jogou[d].add(c.u); } antes = x; }
    if (c.dia in jogou) jogou[c.dia].add(c.u); for (const [k, [s, n]] of Object.entries(v.t)) { const o = lugares[k] ||= [0, 0]; o[0] += s; o[1] += n; }
  }
  return { formato: 1, feito: agora, contas: contas.length, ativos: jogou[hoje].size, tempo: Math.round(total), dias: dias.map(d => ({ dia: d, s: Math.round(seg[d]), ativos: jogou[d].size })), lugares: Object.entries(lugares).map(([n, [s, e]]) => ({ n: +n, s: Math.round(s), visitas: Math.round(e) })).sort((a, b) => b.visitas - a.visitas || b.s - a.s).slice(0, 8) };
};
