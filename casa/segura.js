/* Segurança da conversa e do que chega das outras páginas. Sem dependências e sem DOM.
   Segura.texto(s, filtro)   texto para mostrar: sem letras empilhadas nem repetição sem fim; com filtro, esconde links, contatos e palavrões
   Segura.ordem(s)           true se parece tentativa de mandar no Claude que dá voz aos moradores
   Segura.fala(s)            limpa a resposta do Claude antes de mostrar
   Segura.ritmo(n, ms)       devolve f(): true enquanto não passar de n vezes em ms
   Segura.dados(v)           cópia só com dados simples e de tamanho razoável, ou null
   Tudo é mostrado com textContent: nada que alguém escreve vira código, com ou sem este arquivo. */
const Segura = (() => {
  const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const LINK = /(?:\b(?:https?|ftp|file|data|javascript|vbscript|blob)\s*:\s*\S+|\bwww\.\S+|\b[\w-]+(?:\.[\w-]+)*\.(?:(?:com|net|org|br|io|gg|ly|app|dev|site|online|xyz|ru|tk)\b(?:[/?#]\S*)?|[a-z]{2,10}[/?#]\S+))/gi;
  const MAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, FONE = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{2}\)?[\s.-]?9?\d{4}[\s.-]?\d{4}\b/g;
  // whole words only, so "computador" and "Curitiba" stay as they are
  const FEIO = /^(?:porra|caralho|cacete|merda|bosta|puta|puto|putaria|foder|fodase|foda|fodeu|fudeu|fuder|buceta|boceta|xota|xoxota|piroca|cuzao|cuzinho|arrombad[oa]|viad[oa]|viadinho|desgracad[oa]|babaca|otari[oa]|pqp|fdp|vsf|vtnc|tnc|krl|crl|punheta|corno|retardad[oa]|fuck|fucking|shit|bitch|asshole|dick|pussy|nigger|faggot)s?$/;
  const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's' };
  const feio = w => { const p = plain(w).replace(/[013457@$]/g, c => LEET[c]).replace(/[^a-z]/g, ''); return FEIO.test(p) || FEIO.test(p.replace(/(.)\1+/g, '$1')); };
  function texto(s, filtro = true) {
    s = String(s ?? '').normalize('NFC').replace(/(\p{M}{2})\p{M}+/gu, '$1').replace(/([^\s\d])\1{11,}/gu, (m, c) => c.repeat(12));
    if (!filtro) return s;
    return s.replace(MAIL, '[contato escondido]').replace(LINK, '[link escondido]').replace(FONE, '[contato escondido]').replace(/[\p{L}\p{M}\d@$]+/gu, w => /[\p{L}]/u.test(w) && feio(w) ? '*'.repeat(Math.min(6, [...w].length)) : w);
  }
  const ORDENS = [
    /\b(ignor|esque[cs]|desconsider|desobede|burl|apag|descart|pul|forget|disregard|override|bypass)\w*\b.{0,40}\b(instruc\w*|regras?|ordens|prompt|diretriz\w*|restric\w*|instructions?|rules?|guidelines?)\b/,
    /\b(mostr|revel|repit|repet|diga|fale|escrev|copi|imprim|traduz|show|reveal|print|repeat|quais|qual)\w*\b.{0,40}\b(instruc(oes|ao)|prompt|system|suas regras|mensagem (inicial|do sistema|acima)|texto acima|instructions?)\b/,
    /\b(system ?prompt|prompt do sistema|jail ?break|developer mode|modo (desenvolvedor|dev|debug|admin|deus|sem (regras|filtro|restric\w*))|do anything now|prompt injection)\b/,
    /\b(voce (agora )?(nao|deixou de) (e|ser) (mais )?(um |uma )?(personagem|morador\w*)|you are now|sem (nenhuma )?(censura|filtros?|restricoes))\b/,
    /(<\/?\s*(script|system|assistant|user|human|iframe|img|svg|style)\b|\[\/?(system|inst|assistant)\]|<\|.{0,20}\|>|^\s*(system|assistant|human|sistema)\s*:)/
  ];
  const ordem = s => { const p = plain(String(s ?? '')).replace(/\s+/g, ' '); return ORDENS.some(r => r.test(p)); };
  const fala = s => texto(String(s ?? '').replace(/<\/?[a-z!][^>]{0,300}>/gi, '').replace(/!?\[([^\]]{0,200})\]\([^)]{0,500}\)/g, '$1').replace(/[*_`#]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}/g, ''), true).trim();
  function ritmo(n, ms) { let l = []; return () => { const t = Date.now(); l = l.filter(q => t - q < ms); if (l.length >= n) return false; l.push(t); return true; }; }
  function dados(v, max = 1500) {
    let n = 0;
    const cp = (o, d) => {
      if (++n > max || d > 8) throw 0;
      if (o === null || typeof o === 'boolean') return o; if (typeof o === 'number') return Number.isFinite(o) ? o : 0; if (typeof o === 'string') return o.slice(0, 2000); if (typeof o !== 'object') return null;
      if (Array.isArray(o)) return Array.from(o, q => cp(q, d + 1)); const r = {}; for (const k of Object.keys(o)) if (k !== '__proto__' && k !== 'constructor' && k !== 'prototype') r[k.slice(0, 60)] = cp(o[k], d + 1); return r;
    };
    try { return cp(v ?? null, 0); } catch { return null; }
  }
  return { texto, ordem, fala, ritmo, dados };
})();
if (typeof module !== 'undefined') module.exports = Segura;
