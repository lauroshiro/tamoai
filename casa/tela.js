/* A tela em volta do jogo: a placa pequena, a lista rápida de quem está online, o Menu do celular e o mini mapa de perto.
   Tela.compacta        -> true em tela estreita ou baixa (celular); body ganha a classe "compacta"
   Tela.criar({gente, tudo, vai}) -> gente(): {l: [{nome, onde, look, eu, vai}], entrada: [nomes], nota}; tudo(): abre a lista completa; vai(p): vai até a pessoa
   Tela.pinta()         -> refaz a lista rápida, se estiver aberta
   Tela.fecha()         -> fecha a lista rápida e o Menu
   Tela.sobe()          -> quantos pixels a câmera desce para a cena caber acima do painel aberto embaixo
   Tela.recorte(u, v, W, H, img) -> pedaço do mapa em volta do ponto (u, v), de 0 a 1: [x, y, w, h] na imagem */
const Tela = (() => {
  const $ = i => document.getElementById(i), mq = matchMedia('(max-width:620px),(max-height:520px)'), B = document.body;
  const css = document.createElement('style'); css.textContent = `
#placa{display:grid;grid-template-columns:auto auto;align-items:center;gap:0 12px;padding:6px 12px;max-width:340px}#placa strong{grid-row:1/3;font-size:24px}
#placa .l{font-size:15px;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#placa .l2{display:flex;align-items:center;gap:0 10px}#placa #gente{text-decoration:none;flex:none}#placa #gente::after{content:'';width:0;height:0;border:5px solid transparent;border-top-color:currentColor;border-bottom:0}#placa[aria-expanded=true] #gente::after{border-top:0;border-bottom:5px solid currentColor}#placa #mic{grid-column:1/-1}#placa #mic[hidden]{display:none}
#quem{position:fixed;z-index:21;width:min(300px,calc(100% - 20px));max-height:min(340px,52dvh);overflow-y:auto;background:var(--stone);border:2px solid var(--ink);box-shadow:0 4px 0 #1d213066;padding:8px 10px 10px}#quem ul{list-style:none;margin:0;padding:0}#quem li{display:grid;grid-template-columns:34px 1fr auto;gap:8px;align-items:center;min-height:44px;border-bottom:2px solid #1d213022}#quem canvas{width:34px;height:34px;image-rendering:pixelated;background:#cbbda5}#quem b,#quem small{display:block;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#quem small{font-size:14px;color:#5b4f3f}#quem li button{min-height:38px;padding:0 10px;font-size:14px}#quem p{margin:8px 0 0;font-size:14px;line-height:1.35}#quem>button{width:100%;margin-top:10px}
#resto{display:contents}#bmenu{display:none}#bmic,#bconversa{order:1}#bzap,#bopcoes,#som{order:2}
.quem:has(.balao){z-index:1}.quem.eu:has(.balao){z-index:2}
body.compacta header{padding:calc(10px + env(safe-area-inset-top)) 10px 10px}body.compacta #placa{grid-template-columns:minmax(0,1fr);padding:5px 10px;min-height:44px}body.compacta #placa strong{display:none}body.compacta #placa .l{font-size:14px}body.compacta #comodo{font-weight:700}
body.compacta #botoes{flex:none;margin-left:auto;flex-wrap:nowrap}body.compacta #botoes .ic{width:44px;height:44px}body.compacta #bmenu{display:grid;order:3}body.compacta #bmenu[aria-expanded=true]{background:var(--ink);color:var(--stone)}
body.compacta #botoes:has(#resto :is([data-n],[data-sinal],.nova)) #bmenu::after{content:'';position:absolute;right:-5px;top:-5px;width:13px;height:13px;background:var(--rust);border:2px solid var(--ink)}
body.compacta #resto{position:fixed;right:10px;top:calc(62px + env(safe-area-inset-top));z-index:7;display:none;grid-template-columns:repeat(3,1fr);gap:8px;width:min(300px,calc(100% - 20px));padding:10px;background:var(--stone);border:2px solid var(--ink);box-shadow:0 4px 0 #1d213066}body.compacta.menu-aberto #resto{display:grid}body.compacta.menu-aberto header{z-index:21!important}body.compacta #som .tr-solto{position:fixed;left:auto;right:10px;top:calc(62px + env(safe-area-inset-top));bottom:auto;width:min(320px,calc(100% - 20px));max-height:calc(100dvh - 74px);overflow-y:auto}
body.compacta #resto .tr-caixa{display:block}body.compacta #resto :is(.ic,.tr-botao){width:100%;height:64px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:0}body.compacta #resto [hidden]{display:none}body.compacta #resto :is(.ic,.tr-botao)::before{content:attr(data-t);position:static;order:1;font-size:13px;line-height:1.1;font-weight:400}body.compacta #resto svg{width:26px;height:26px}body.compacta #resto .ic[data-n]::after{right:4px;top:4px}
body.compacta .nome{font-size:12px;padding:0 5px}body.compacta .balao{font-size:15px;padding:4px 8px}body.compacta .balao.grande{font-size:30px}
body.compacta #minhacasa{top:calc(66px + env(safe-area-inset-top))!important}body.compacta :is(#turno,#novidade){top:calc(158px + env(safe-area-inset-top))}
body.compacta #menu{left:50%!important;top:auto!important;bottom:calc(10px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 20px));max-height:46dvh;grid-template-columns:1fr 1fr;gap:8px;padding:0 10px 10px;z-index:8}body.compacta #menu strong{grid-column:1/-1;margin:0 -10px;position:sticky;top:0;z-index:1;font-size:17px}body.compacta #menu label{grid-column:1/-1;padding:4px 0}
body.compacta #menu button{min-height:48px;padding:4px 10px;line-height:1.2;border:2px solid var(--ink);background:#fff;text-align:center}body.compacta #menu button:last-child:nth-child(even){grid-column:1/-1}body.compacta #menu button[aria-pressed=true]{background:var(--ink);color:var(--stone)}body.compacta #menu button[aria-pressed=true]::before{display:none}
body.compacta:has(:is(#menu,#papo):not([hidden])) :is(#setas,#gestos,#zoom,#aovivo-barra,#minhacasa){display:none!important}
body.compacta:has(#papo:not([hidden])) .morador .balao{display:none}
body.compacta #papo{padding:8px 10px 10px;max-height:min(300px,44dvh)}body.compacta #papocara{width:36px;height:36px}body.compacta #papo .cab{gap:8px}body.compacta #papo .cab h2{font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}body.compacta #papo .cab button{flex:none;min-height:40px;padding:0 10px;font-size:15px}
@media(max-width:620px){body.compacta #zoom{grid-auto-flow:column}body.compacta #zoom .z{width:44px;height:44px}body.compacta #gestos{bottom:calc(72px + env(safe-area-inset-bottom))}body.canhoto #aovivo-barra{left:auto;right:10px}}
@media(max-width:380px){body.compacta #moedas span{display:none}body.compacta #moedas::before{content:'';display:inline-block;width:9px;height:9px;margin-right:4px;border-radius:50%;background:currentColor}}
@media(max-width:350px){body.compacta #botoes{gap:5px}}`; document.head.append(css);
  const placa = $('placa'), menu = $('bmenu'), quem = document.createElement('section'); quem.id = 'quem'; quem.hidden = true; quem.setAttribute('aria-label', 'Quem está online'); placa.closest('header').after(quem); placa.setAttribute('aria-controls', 'quem'); placa.setAttribute('aria-expanded', 'false');
  let op = null, antes = '';
  const abreMenu = v => { B.classList.toggle('menu-aberto', v); menu.setAttribute('aria-expanded', v); };
  const abreQuem = v => { quem.hidden = !v; placa.setAttribute('aria-expanded', v); antes = ''; if (v) { const r = placa.getBoundingClientRect(); quem.style.left = r.left + 'px'; quem.style.top = r.bottom + 6 + 'px'; pinta(); } };
  const fecha = () => { abreMenu(false); if (!quem.hidden) abreQuem(false); };
  function pinta() {
    if (quem.hidden || !op) return; const { l, entrada, nota } = op.gente(), k = JSON.stringify([l.map(p => [p.nome, p.onde, p.look, p.eu]), entrada, nota]); if (k === antes) return; antes = k;
    const no = (t, x) => { const e = document.createElement(t); if (x) e.textContent = x; return e; }, ul = no('ul'), sai = [ul];
    l.forEach(p => { const li = no('li'), c = no('canvas'), d = no('div'); c.width = c.height = 44; Avatar.draw(c.getContext('2d'), p.look, { x: 22, topo: 7, dir: 's', pose: 'stand' }); d.append(no('b', p.nome + (p.eu ? ' (você)' : '')), no('small', p.onde)); li.append(c, d); if (!p.eu) { const b = no('button', 'Ir até lá'); b.type = 'button'; b.setAttribute('aria-label', 'Ir até ' + p.nome); b.onclick = () => { fecha(); op.vai(p.vai); }; li.append(b); } ul.append(li); });
    if (entrada.length) sai.push(no('p', 'Na entrada: ' + entrada.join(', ') + '.')); if (nota) sai.push(no('p', nota));
    const t = no('button', 'Ver lista completa'); t.type = 'button'; t.onclick = () => { fecha(); op.tudo(); }; quem.replaceChildren(...sai, t);
  }
  const muda = () => { B.classList.toggle('compacta', mq.matches); fecha(); }; mq.addEventListener('change', muda); muda();
  menu.onclick = () => { const v = !B.classList.contains('menu-aberto'); fecha(); abreMenu(v); };
  // a choice in the Menu closes it; the music button opens its own list there
  $('resto').addEventListener('click', e => { if (e.target.closest('.ic')) abreMenu(false); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#quem,#placa,#botoes')) fecha(); });
  document.addEventListener('keydown', e => { if (e.key !== 'Escape' || quem.hidden && !B.classList.contains('menu-aberto')) return; const f = quem.hidden ? menu : placa; fecha(); f.focus(); });
  return {
    get compacta() { return mq.matches; }, pinta, fecha,
    criar(o) { op = o; placa.onclick = () => { if (!o.pode()) return; const v = quem.hidden; fecha(); abreQuem(v); }; },
    sobe() { if (!mq.matches) return 0; const e = [$('papo'), $('menu')].find(q => !q.hidden); if (!e) return 0; const t = e.getBoundingClientRect().top; return Math.max(0, innerHeight / 2 - (t + 60) / 2 - 20); },
    recorte(u, v, W, H, img) { const w = Math.min(img.naturalWidth, 560), h = w * H / W, lim = (c, t, m) => Math.max(0, Math.min(m - t, c - t / 2)); return [lim(u * img.naturalWidth, w, img.naturalWidth), lim(v * img.naturalHeight, h, img.naturalHeight), w, h]; }
  };
})();
