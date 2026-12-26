/* Namoro entre quem joga: um pede, o outro aceita ou recusa, e qualquer um dos dois termina quando quiser.
   Só adultos com adultos, e adolescentes com adolescentes. Beijo é só dos adultos; adolescentes dão as mãos e se abraçam.
   Vai na presença: nq (quem sou, um resumo), np (o resumo de quem namoro), nm [pede | sim | nao, aba, hora] e mh (a aba de quem estou de mãos dadas).
   O par fica em lugar.par = { q, n }. Só é casal quem aponta um para o outro. */
const Namoro = (() => {
  const GERAL = { adulto: 2, velho: 2, adolescente: 1 }, TIPOS = { pede: 1, sim: 1, nao: 1 };
  const resumo = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return 'q' + (a >>> 0).toString(36) + (b >>> 0).toString(36); };
  // o: { eu, J, quem() -> id, manda() -> envia a presença, diz, livre() -> dá para abrir um painel, peer() }
  function criar({ eu, J, quem, manda, diz, livre, peer }) {
    let recado, pedi = null, pediu = null; const id = () => { const q = quem(); return q ? resumo('tamo ' + q) : ''; }, idade = p => GERAL[p.look.age || 'adulto'] || 0;
    const par = () => { const p = J.lembra('par', null); return p && typeof p.q === 'string' && typeof p.n === 'string' ? p : null; }, combina = (a, b) => idade(a) > 0 && idade(a) === idade(b), poe = p => { J.guarda('par', p); eu.par0 = Date.now(); };
    const cq = p => p.mine ? id() : p.last?.nq, cp = p => p.mine ? par()?.q || '' : p.last?.np, casal = (a, b) => !a.npc && !b.npc && !!cq(a) && !!cq(b) && cq(a) === cp(b) && cq(b) === cp(a) && combina(a, b), adultos = (a, b) => idade(a) === 2 && idade(b) === 2;
    const envia = (t, p) => { recado = [t, p.id, Date.now()]; manda(); }, comeca = p => { poe({ q: p.last.nq, n: p.name }); pediu = pedi = null; J.bip(659, .14, 'triangle', .06); J.bip(784, .14, 'triangle', .06, .15); J.bip(1047, .3, 'triangle', .06, .3); J.anuncia('Agora eu namoro ' + p.name + '!'); };
    function pede(p) {
      if (!id()) return diz('Namoro é para quem tem conta. Crie a sua, é só um usuário e um PIN.'); if (!p.last?.nq) return diz(p.name + ' ainda não tem conta. Namoro é para quem tem.'); if (par()) return diz('Você já namora ' + par().n + '.'); if (pedi && Date.now() - pedi.t < 15000) return diz('Calma, coração! Espere a resposta.');
      pedi = { q: p.last.nq, t: Date.now() }; envia('pede', p); diz('Pedido enviado para ' + p.name + '. Dedos cruzados!');
    }
    const aceita = p => { if (par() || !combina(eu, p)) return; envia('sim', p); comeca(p); manda(); }, recusa = p => { pediu = null; envia('nao', p); diz('Tudo bem, você recusou com carinho.'); };
    function termina() { const p = par(); if (!p) return; poe(null); eu.mh = null; manda(); diz('Você e ' + p.n + ' não namoram mais.'); }
    function pergunta(p) {
      const d = document.createElement('div'), t = document.createElement('p'), l = document.createElement('div'); d.style.cssText = 'display:grid;gap:12px;max-width:420px'; l.style.cssText = 'display:flex;gap:8px;flex-wrap:wrap'; t.style.margin = 0; t.textContent = p.name + ' quer namorar você. Dá para terminar quando quiser.'; d.append(t, l); const fecha = J.painel('Um pedido de namoro!', d);
      [['Aceitar', aceita, 'background:#c4362f;color:#fff;font-weight:700'], ['Recusar', recusa, '']].forEach(([n, f, c]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.style.cssText = 'min-height:44px;padding:6px 14px;' + c; b.onclick = () => { fecha(); if (vale(p)) f(p); }; l.append(b); });
    }
    const vale = p => pediu && pediu.q === p.last?.nq && Date.now() - pediu.t < 12e4 && combina(eu, p) && !par();
    return {
      casal, adultos, par, termina, get campos() { return { nq: id() || undefined, np: par()?.q || '', nm: recado, mh: eu.mh || undefined }; },
      ouve(p) { // a presença de p mudou
        const q = p.last, m = q.nm, meu = par(); if (typeof q.nq !== 'string' || q.nq.length > 24) return;
        if (Array.isArray(m) && Object.hasOwn(TIPOS, m[0]) && Number.isFinite(m[2]) && m[2] !== p.nmT) { p.nmT = m[2]; if (m[1] === peer() && Math.abs(Date.now() - m[2]) < 20000 && !p.mudo) {
          if (m[0] === 'pede' && combina(eu, p) && id()) { if (meu) envia('nao', p); else if (!pediu || Date.now() - pediu.t > 15000 || pediu.q !== q.nq) { pediu = { q: q.nq, t: Date.now() }; livre() ? pergunta(p) : diz(p.name + ' pediu você em namoro! Toque em ' + p.name + ' para responder.', 8000); } }
          if (m[0] !== 'pede' && pedi?.q === q.nq && Date.now() - pedi.t < 13e4) { if (m[0] === 'sim' && combina(eu, p) && !meu) { comeca(p); manda(); } else { pedi = null; diz(p.name + ' preferiu continuar na amizade.'); } } } }
        if (meu && q.nq === meu.q && q.np === '' && Date.now() - (eu.par0 ||= Date.now()) > 15000) { poe(null); eu.mh = null; manda(); diz(meu.n + ' terminou o namoro. Um abraço ajuda.', 6000); }
      },
      opcoes(p, perto) {
        const o = []; if (vale(p)) o.push(['Aceitar namorar ' + p.name, () => aceita(p)], ['Recusar o pedido', () => recusa(p)]);
        else if (casal(eu, p)) o.push(eu.mh === p.id ? ['Soltar as mãos', () => { eu.mh = null; manda(); }] : ['Dar as mãos', () => perto(() => { eu.mh = p.id; manda(); diz('De mãos dadas! Você acompanha ' + p.name + '. Ande sozinho para soltar.', 5000); })], ['Terminar o namoro', termina]);
        else if (combina(eu, p) && !par()) o.push(['Pedir em namoro', () => pede(p)]); return o;
      }
    };
  }
  // the two arms of a couple holding hands, over the drawings that are already there
  function bracos(g, a, b, xa, ya, xb, yb) {
    if (xa > xb) [a, b, xa, ya, xb, yb] = [b, a, xb, yb, xa, ya]; const alto = p => Avatar.altura(p.look) * .34, x0 = xa + 8, x1 = xb - 8, y0 = Math.round(ya - alto(a)), y1 = Math.round(yb - alto(b)), n = Math.max(1, Math.round(x1 - x0)); if (n > 34) return;
    for (let i = 0; i <= n; i++) { const k = i / n, y = Math.round(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 3), p = k < .5 ? a : b; g.fillStyle = Avatar.dk ? Avatar.dk(p.look.skin, .35) : '#8a5a3a'; g.fillRect(Math.round(x0 + i), y + 3, 1, 1); g.fillStyle = p.look.skin; g.fillRect(Math.round(x0 + i), y, 1, 3); }
  }
  return { criar, bracos };
})();
