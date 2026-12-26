/* o resumo público: os totais do jogo e, em "jogadores", o que cada conta mostra a todos: nome da conta, nome do personagem, tempo de jogo e rosto.
   Nada mais de uma pessoa sai daqui: nem conversa, nem PIN, nem moedas, nem por onde ela andou.
   Fica fora de servidor.js porque o Worker só pode exportar a página e a Sala.
   contas: [{ u, nome, criada, dia, dados }], fotos: [{ u, dia, v }] em ordem de dia, rostos: Map de u para o endereço da imagem. Os contadores só crescem, então o tempo de um dia é a diferença entre duas fotos seguidas.
   A primeira foto de uma conta mais velha é só ponto de partida: não se sabe em que dias aquele tempo foi jogado. */
const DIA = 864e5, JOGADORES = 100, INVISIVEL = /[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff]/g;
const personagem = dados => { try { const n = JSON.parse(JSON.parse(dados).eu).name; return typeof n === 'string' && [...n.replace(INVISIVEL, ' ').trim()].slice(0, 20).join('').trim() || null; } catch { return null; } };
export const resumoPublico = (contas, fotos, { dia, paraAnalise, rostos = new Map(), agora = Date.now() }) => {
  const hoje = dia(agora), dias = Array.from({ length: 7 }, (_, i) => dia(agora - (6 - i) * DIA)), seg = Object.fromEntries(dias.map(d => [d, 0])), jogou = Object.fromEntries(dias.map(d => [d, new Set()])), lugares = {}, por = new Map(), jogadores = []; let total = 0;
  for (const f of fotos) { let v = f.v; if (typeof v === 'string') try { v = JSON.parse(v); } catch { continue; } if (por.has(f.u)) por.get(f.u).push([f.dia, v?.n?.tempo || 0]); else por.set(f.u, [[f.dia, v?.n?.tempo || 0]]); }
  for (const c of contas) {
    const v = paraAnalise(c.dados), t = v.n.tempo || 0, l = por.get(c.u) || []; total += t; if (c.dia && (!l.length || l.at(-1)[0] < c.dia)) l.push([c.dia, t]);
    let meu = 0, antes = l.length && l[0][0] === dia(c.criada) ? 0 : null; for (const [d, x] of l) { if (antes !== null && d in seg) { const n = Math.min(86400, Math.max(0, x - antes)); seg[d] += n; if (d === hoje) meu += n; if (n) jogou[d].add(c.u); } antes = x; }
    jogadores.push({ nome: c.nome, personagem: personagem(c.dados), s: Math.round(t), hoje: Math.round(meu), rosto: rostos.get(c.u) || null });
    if (c.dia in jogou) jogou[c.dia].add(c.u); for (const [k, [s, n]] of Object.entries(v.t)) { const o = lugares[k] ||= [0, 0]; o[0] += s; o[1] += n; }
  }
  return { formato: 1, feito: agora, contas: contas.length, ativos: jogou[hoje].size, tempo: Math.round(total), dias: dias.map(d => ({ dia: d, s: Math.round(seg[d]), ativos: jogou[d].size })), lugares: Object.entries(lugares).map(([n, [s, e]]) => ({ n: +n, s: Math.round(s), visitas: Math.round(e) })).sort((a, b) => b.visitas - a.visitas || b.s - a.s).slice(0, 8), jogadores: jogadores.sort((a, b) => b.s - a.s).slice(0, JOGADORES) };
};
