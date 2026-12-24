/* Estádio: gol a gol, um chute de cada vez, até cinco gols. Precisa de arcade.js.
   Estadio(Arcade) devolve { criar, voo, julgar }. No fim do arquivo está o cenário (ilha 29).
   Cada pessoa divulga o próprio chute e o que aconteceu com o chute do outro. Quem defende decide se foi gol: assim o
   goleiro joga com a bola que ele vê, sem depender da demora da rede. As medidas são em metros, vistas de quem chuta. */
const Estadio = A => {
  const { INK, PAPEL, OURO, num, int, mistura, Grupo } = A, D = 11, MEIO = 2.4, ALTO = 2.2, SAI = 2, META = 5;
  // chute: [número, x na linha do gol, altura no gol, força 0..1, curva -1..1]
  const dura = q => 1.45 - q[3] * .68;
  const voo = (q, t) => { const u = Math.min(1, t / dura(q)); return { x: q[1] * u + q[4] * 1.5 * Math.sin(Math.PI * u), y: SAI + (D - SAI) * u, z: .16 + (q[2] - .16) * u + (.5 + q[2] * .5) * 4 * u * (1 - u) * .55, u }; };
  // 0 defesa, 1 gol, 2 fora, 3 trave. g: onde o goleiro está, no lado de quem chuta
  function julgar(q, g) { const a = Math.abs(q[1]), z = q[2]; if (a > MEIO + .16 || z > ALTO + .16) return 2; if (a > MEIO - .1 || z > ALTO - .1) return 3; return Math.abs(q[1] - g) < (z > 1.45 ? .55 : .74) ? 0 : 1; }

  function criar(amb) {
    const { som } = amb, G = new Grupo(amb.eu, 2), PC = { id: 'pc', nome: 'Computador', look: { age: 'adulto', hair: 'moicano', top: 'regata', topColor: '#7c58ab', bottom: 'bermuda', bottomColor: '#23262e' }, pc: 1 };
    let adv = null, m = 1, k = null, s = [0, 0], c = 0, gx = 0, alvoX = 0, pc = null, fase = 'pausa', t = 0, T = 0, chute = null, res = null, fim = false, ruido = 0, mira = { x: 0, f: .45, c: 0 }, traco = null, seta = [0, 0], ox = 0, sobe = 0, cam = [-2, 1.7], faixa = '', pago = false, recado = '';
    const r2 = v => Math.round(v * 100) / 100, vai = f => { fase = f; t = 0; };
    const zera = () => { k = null; s = [0, 0]; c = 0; pc = { k: null, s: [0, 0], c: 0, gx: 0 }; chute = null; fim = false; pago = false; res = null; faixa = ''; mira = { x: 0, f: .45, c: 0 }; traco = null; vai('pausa'); };
    const deles = () => { if (!adv) return pc; const j = G.pares.get(adv)?.j; return j && j.v === amb.eu.id && j.m === m ? j : null; };
    const outro = () => adv ? { id: adv, ...G.pares.get(adv) } : PC;
    zera();
    // começa quem está na partida há mais tempo; na revanche, troca
    const primeiro = () => { const l = G.membros(); return ((l[0].eu ? 0 : 1) + m - 1) % 2 === 0; };
    const minhas = () => k ? k[0] : 0, dele = () => deles()?.k?.[0] || 0, feitos = () => deles()?.c || 0;
    const minhaVez = () => { const a = minhas(), b = dele(); return primeiro() ? a === b : a < b; };
    const acabou = () => minhas() === dele() && minhas() > 0 && (deles()?.s[0] || 0) === minhas() && s[0] === dele() && Math.max(c, feitos()) >= META && c !== feitos();
    function chutar(q) { k = [minhas() + 1, r2(q.x), r2(q.z), r2(q.f), r2(q.c)]; chute = { meu: true, q: k }; res = null; ox = 0; vai('voo'); traco = null; som.nota(130, .12, 'triangle', .12, .28, 60); }
    function dispara() { const g = () => (Math.random() + Math.random() - 1) * .22; chutar({ x: num(mira.x + g(), -3.4, 3.4), z: num(.18 + Math.pow(mira.f, 1.6) * 2.7 + g() * mira.f, .16, 3.4), f: mira.f, c: mira.c }); }
    function placar(rs, meu) {
      res = rs; faixa = ['Defendeu!', 'GOOOL!', 'Para fora…', 'Na trave!'][rs]; vai('fim'); ruido = rs === 1 ? 1 : rs === 0 ? .6 : .35; som.chiado(rs === 1 ? 1.6 : .7, 900, rs === 1 ? .12 : .06); if (rs === 1) { som.festa(); if (meu) amb.avisar(`Gol! ${amb.eu.nome} ${feitos()} x ${c} ${outro().nome || 'Visita'}`); } else if (rs === 3) som.nota(1500, .25, 'triangle', .07); else if (rs === 0) som.nota(180, .1, 'triangle', .1);
    }
    return {
      titulo: 'Gol a gol. Arraste a partir da bola para chutar e mova o goleiro para defender.',
      get dica() { return { fase, minha: minhaVez(), c, f: feitos(), chute, gx, fim, t }; },
      estado: () => ({ g: G.g, i: G.i, ab: !adv && minhas() + dele() < 2 ? 1 : 0, lv: minhas() + dele() === 0 ? 1 : 0, v: adv || '', m, k, s, c, x: r2(gx) }),
      vale(j) {
        if (typeof j.v !== 'string' || j.v.length > 64 || !int(j.m, 1, 999) || !int(j.c, 0, 99) || !Array.isArray(j.s) || !int(j.s[0], 0, 99) || !int(j.s[1], 0, 3)) return null; let q = null; if (j.k !== null) { if (!Array.isArray(j.k) || j.k.length !== 5 || !int(j.k[0], 1, 99) || !j.k.every(Number.isFinite)) return null; q = [j.k[0], num(j.k[1], -3.4, 3.4), num(j.k[2], .16, 3.4), num(j.k[3], 0, 1), num(j.k[4], -1, 1)]; }
        return { g: j.g, i: j.i, ab: j.ab ? 1 : 0, lv: j.lv ? 1 : 0, v: j.v, m: j.m, k: q, s: [j.s[0], j.s[1]], c: j.c, x: num(j.x, -MEIO, MEIO, 0) };
      },
      chega(id, p) { G.por(id, p); G.ajeitar(!adv && minhas() + dele() === 0); this.confere(); }, sai(id) { G.tira(id); this.confere(); },
      confere() { const o = G.outros()[0], id = o?.id || null; if (id === adv) return; recado = id ? `${o.nome} entrou no gol do outro lado!` : `${recado = ''}A outra pessoa saiu. Agora é contra o computador.`; adv = id; m = 1; zera(); },
      passo(dt) {
        t += dt; T += dt; ruido = Math.max(0, ruido - dt * .35); const o = deles(); sobe = 0;
        if (seta[0] && fase !== 'mira') alvoX = num(gx + seta[0] * 1.2, -MEIO, MEIO); if (seta[0] === 0 && this.tec && fase !== 'mira') alvoX = gx; const d = num(alvoX - gx, -4.2 * dt, 4.2 * dt); if (fase !== 'mira' && !(fase === 'fim' && !chute?.meu)) gx = num(gx + d, -MEIO + .1, MEIO - .1);
        if (o) ox += (o.pc ? 0 : -(o.x ?? o.gx) - ox) * Math.min(1, dt * 9);
        if (fase === 'mira') { if (!minhaVez()) return vai('pausa'); mira.x = num(mira.x + seta[0] * dt * 2.2, -3.2, 3.2); mira.f = num(mira.f + seta[1] * dt * .6, .1, 1); return; }
        if (fase === 'pausa') {
          if (acabou()) { if (!fim) { fim = true; if (!pago) { pago = true; const g = feitos() > c; som.nota(2100, .5, 'square', .04); amb.resultado({ jogo: 'estadio', gente: !!adv, venceu: g, pontos: g ? 8 : 3, texto: g ? `Vitória por ${feitos()} a ${c}` : 'Bom jogo, mesmo perdendo' }); if (g) amb.avisar(`${amb.eu.nome} ganhou de ${outro().nome} por ${feitos()} a ${c}!`); } } return; }
          if (!o) return; if ((o.k?.[0] || 0) > s[0]) { chute = { meu: false, q: o.k }; res = null; return vai('voo'); }
          if (minhaVez() && o.s[0] === minhas() && t > .3) { mira.c = 0; return vai('mira'); }
          if (!adv && !minhaVez() && t > 1.3) { const f = .22 + Math.random() * .36; pc.k = [dele() + 1, r2((Math.random() * 2 - 1) * 2.9), r2(.2 + Math.pow(f, 1.6) * 2.7 * (.6 + Math.random() * .55)), r2(f), r2((Math.random() - .5) * .9)]; }
          return;
        }
        const corre = .32, tv = t - corre;
        if (fase === 'voo') {
          if (chute.meu) {
            if (!adv && tv > .3) { const e = chute.erro ??= (Math.random() - .5) * 2.6; pc.gx = num(pc.gx + num(chute.q[1] + e - pc.gx, -2.3 * dt, 2.3 * dt), -MEIO, MEIO); ox = pc.gx; if (tv >= dura(chute.q)) { const r = julgar(chute.q, pc.gx); pc.s = [chute.q[0], r]; if (r === 1) pc.c++; } }
            const q = deles(); if (q && q.s[0] === chute.q[0] && (tv >= dura(chute.q))) placar(q.s[1], true); else if (adv && tv > dura(chute.q) + .1) sobe = 1;
          } else if (tv >= dura(chute.q)) { const r = julgar(chute.q, -gx); s = [chute.q[0], r]; if (r === 1) c++; placar(r, false); }
        }
        if (fase === 'fim' && t > 1.9) { chute = null; faixa = ''; if (!adv) pc.gx = 0; vai('pausa'); }
      },
      aviso() {
        const n = outro().nome || 'Visita', o = deles(); if (fim) return (feitos() > c ? 'Você ganhou' : `${n} ganhou`) + ` por ${Math.max(feitos(), c)} a ${Math.min(feitos(), c)}.` + (adv && G.pares.get(adv)?.j.m > m ? ` ${n} quer revanche!` : '');
        if (!o) return `Esperando ${n} para a revanche.`; if (fase === 'mira') return traco ? 'Solte para chutar.' : (recado ? recado + ' ' : '') + 'Sua vez: arraste da bola para o gol e solte.'; if (fase === 'voo') return chute.meu ? sobe ? 'Será que entrou?' : 'Lá vai a bola!' : 'Defenda!'; if (fase === 'fim') return faixa; return `Vez de ${n}. Arraste para mover o goleiro.`.replace('de Computador', 'do computador');
      },
      botoes() { const b = []; if (fase === 'mira') b.push({ id: 'chuta', texto: 'Chutar', forte: 1 }); if (fim) b.push({ id: 'nova', texto: 'Jogar de novo', forte: 1 }); if (!adv) { const p = [...G.pares.values()].find(p => p.j.g !== G.g && !p.j.v); if (p) b.push({ id: 'com:' + p.j.g, texto: 'Jogar com ' + p.nome }); } return b; },
      acao(id) { if (id === 'chuta' && fase === 'mira') dispara(); else if (id === 'nova' && fim) { m = adv ? Math.max(m + 1, G.pares.get(adv)?.j.m || 0) : m + 1; zera(); } else if (id.startsWith('com:') && !adv) { const g = id.slice(4); if (G.de(g).length === 1) { G.entrar(g); this.confere(); } } },
      aperta(x, y, id) { this.tec = false; recado = ''; if (fase === 'mira') traco = { id, p: [[x, y]], ini: { ...mira } }; else this.leva(x); },
      leva(x) { const v = this.vista; if (v) alvoX = num((x - v.W / 2) / v.s, -MEIO, MEIO); },
      move(x, y, id, on) { if (fase === 'mira') { if (!traco || traco.id !== id || !on) return; traco.p.push([x, y]); if (traco.p.length > 60) traco.p.splice(1, 1); const v = this.vista || { W: 180, H: 240 }, [a, b] = traco.p[0], dx = x - a, dy = b - y, l = Math.hypot(dx, dy); if (l < 6) return; mira.x = num(dx / (v.W * .3) * 2.9, -3.2, 3.2); mira.f = num(dy / (v.H * .42), .1, 1); let q = 0; for (const [u, w] of traco.p) { const e = ((u - a) * dy + (w - b) * dx) / l; if (Math.abs(e) > Math.abs(q)) q = e; } mira.c = Math.abs(q) < l * .05 ? 0 : num(q / l * 2.6, -1, 1); traco.ok = dy > 8; } else if (on || this.mouse !== false) { this.tec = false; this.leva(x); } },
      solta(x, y, id, cancelou) { const a = traco; traco = null; if (a && a.id === id && !cancelou && a.ok && fase === 'mira') dispara(); },
      tecla(c, on, rep) { const i = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [1, -1], ArrowUp: [1, 1] }[c]; if (i) { this.tec = true; if (on) seta[i[0]] = i[1]; else if (seta[i[0]] === i[1]) seta[i[0]] = 0; return true; } if (c === 'Space' || c === 'Enter') { if (on && !rep) { recado = ''; if (fase === 'mira') dispara(); else if (fim) this.acao('nova'); } return true; } return false; },
      larga() { seta = [0, 0]; }, pintar(p) { pintar(p, this); }
    };

    /* ---------- desenho ---------- */
    function pintar(p, eu) {
      const W = p.W, H = p.H, defesa = fase === 'pausa' ? !minhaVez() && !fim : chute ? !chute.meu : false, alvo = defesa ? [-6.4, 2.5] : [-2.1, 1.75]; cam[0] += (alvo[0] - cam[0]) * .12; cam[1] += (alvo[1] - cam[1]) * .12;
      const C = A.camera(p, { y: cam[0], z: cam[1], foco: 1.08, horizonte: .38 }); eu.vista = { W, H, s: C.em(1, .6)[0] - C.em(0, .6)[0] }; const hy = Math.round(C.em(0, 60)[1]), base = C.em(0, D + 2.2)[1];
      // arquibancada
      p.px(0, 0, W, hy + 2, '#27406e'); p.px(0, 0, W, H * .05, '#1d2f55'); const l0 = Math.round(H * .13), passo = 6; for (let y = l0, f = 0; y < base - 6; y += passo, f++) {
        p.px(0, y, W, passo, f % 2 ? '#3a4a78' : '#435587'); for (let x = f % 2 * 3 - 2, i = 0; x < W + 4; x += 6, i++) { const q = (i * 7 + f * 13) % 17; if (q === 3) continue; const pulo = ruido > .05 ? Math.max(0, Math.sin(T * 13 + i * 1.7 + f)) * 3 * Math.min(1, ruido * 1.6) : Math.sin(T * 1.5 + i + f * 2) > .93 ? 1 : 0, lado = x < W / 2, cor = [lado ? '#cf4632' : '#2f9c95', lado ? '#ff8a6b' : '#7ed0c0', '#f2b13c', '#fffaf0'][q % 4]; p.px(x, y + 1 - pulo, 4, 5, cor); p.px(x + .5, y - 2 - pulo, 3, 3, ['#ffdcc0', '#dc9c6c', '#87502f', '#573422'][(q + f) % 4]); if (ruido > .3 && q % 5 === 0) { p.px(x - 1, y - 3 - pulo, 1, 4, cor); p.px(x + 4, y - 3 - pulo, 1, 4, cor); } }
      }
      [[.1, '#cf4632'], [.3, '#ff8a6b'], [.7, '#7ed0c0'], [.9, '#2f9c95']].forEach(([u, cor], i) => { const x = W * u + Math.sin(T * 2 + i) * 3, y = l0 + 8 + i % 2 * 9; p.px(x, y, 1, 20, INK); for (let j = 0; j < 12; j++) p.px(x + 1 + j, y + Math.sin(T * 5 + j * .6 + i) * 1.4, 1, 8, j % 6 < 3 ? cor : '#fffaf0'); });
      const h0 = C.em(0, D + 2.2, .75)[1]; p.px(0, h0 - 1, W, base - h0 + 1, INK); const pl = ['TAMO JUNTO', 'GOL A GOL', 'PIPOCA QUENTE', 'TAMOAI'], pw = Math.max(70, W / 3.4); for (let i = -1; i * pw < W; i++) { const x = i * pw + (T * 7) % pw; p.px(x + 1, h0, pw - 2, base - h0 - 1, ['#f2b13c', '#fffaf0', '#7ed0c0', '#ff8a6b'][(i + 40 - Math.floor(T * 7 / pw) % 4) % 4]); p.texto(pl[(i + 40 - Math.floor(T * 7 / pw) % 4) % 4], x + pw / 2, (h0 + base) / 2, { tam: Math.max(11, (base - h0) * p.k * .62), titulo: true, lado: 'center' }); }
      // gramado e linhas
      p.px(0, base, W, H - base, '#4f9a4c'); for (let y = D + 2; y > cam[0] + .4; y -= 1) if (Math.floor(y + 40) % 2) { const a = C.em(0, y)[1], b = C.em(0, Math.max(cam[0] + .35, y - 1))[1]; p.px(0, a, W, b - a, '#5aa855'); }
      const faixaL = (x0, y0, x1, y1, g = .05) => { const n = cam[0] + .4; if (Math.max(y0, y1) < n) return; y0 = Math.max(y0, n); y1 = Math.max(y1, n); const v = Math.abs(x1 - x0) > Math.abs(y1 - y0) ? [0, g] : [g, 0]; p.forma([C.em(x0 - v[0], y0 - v[1]), C.em(x0 + v[0], y0 + v[1]), C.em(x1 + v[0], y1 + v[1]), C.em(x1 - v[0], y1 - v[1])], '#e9f5df'); };
      [[0, 1], [D, -1]].forEach(([y, q]) => { faixaL(-8, y, 8, y); faixaL(-3.4, y, -3.4, y + q * 2.6); faixaL(3.4, y, 3.4, y + q * 2.6); faixaL(-3.4, y + q * 2.6, 3.4, y + q * 2.6); }); faixaL(-8, D / 2, 8, D / 2); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, b = (i + 1) / 28 * 6.283; const u = C.em(Math.cos(a) * 1.4, D / 2 + Math.sin(a) * 1.4), v = C.em(Math.cos(b) * 1.4, D / 2 + Math.sin(b) * 1.4); p.linha(u[0], u[1], v[0], v[1], '#e9f5df'); }
      const gol = (y, q, leve) => { const e = (x, z, b = 0) => C.em(x, y + b * q, z), cor = leve ? 'rgba(255,255,255,.38)' : 'rgba(255,255,255,.75)', n = leve ? 9 : 12, dl = (a, b, k = cor) => p.linha(a[0], a[1], b[0], b[1], k); for (let i = 0; i <= n; i++) { const x = -MEIO + i / n * MEIO * 2; dl(e(x, 0, 1), e(x, ALTO * .92, .8)); dl(e(x, ALTO * .92, .8), e(x, ALTO)); } for (let i = 1; i < 6; i++) dl(e(-MEIO, ALTO * i / 6, 1), e(MEIO, ALTO * i / 6, 1)); for (const x of [-MEIO, MEIO]) for (let i = 1; i < 5; i++) dl(e(x, ALTO * i / 5), e(x, ALTO * i / 5, 1)); };
      const trave = y => { const g = Math.max(1, C.em(0, y)[2] * .09), P = (a, b) => { p.linha(a[0] - g / 2 - 1, a[1] - g / 2 - 1, b[0] - g / 2 - 1, b[1] - g / 2 - 1, INK, Math.round(g) + 2); }, Q = (a, b) => p.linha(a[0] - g / 2, a[1] - g / 2, b[0] - g / 2, b[1] - g / 2, '#ffffff', Math.max(1, Math.round(g))), a = C.em(-MEIO, y), b = C.em(-MEIO, y, ALTO), c = C.em(MEIO, y, ALTO), d = C.em(MEIO, y); [[a, b], [b, c], [c, d]].forEach(l => P(...l)); [[a, b], [b, c], [c, d]].forEach(l => Q(...l)); };
      const gente = (look, x, y, dir, pulo = 0, pose) => { const a = C.em(x, y), e = Math.max(.25, Math.round(a[2] * 1.62 / 44 * 4) / 4), g = p.g; p.disco(a[0], a[1], a[2] * .32, a[2] * .1, 'rgba(29,33,48,.35)'); g.save(); g.translate(Math.round(a[0]), Math.round(a[1])); if (pulo) { g.translate(pulo * a[2] * .3, -a[2] * .55); g.rotate(pulo * 1.15); g.translate(0, a[2] * .35); } p.boneco(look, 0, 0, e, dir, pose); g.restore(); return a; };
      const bola = (b, som2 = true) => { const a = C.em(b.x, b.y, b.z), q = Math.max(1.5, a[2] * .17), c = C.em(b.x, b.y, 0); if (som2) p.disco(c[0], c[1], q, q * .3, 'rgba(29,33,48,.35)'); p.disco(a[0], a[1], q + 1, q + 1, INK); p.disco(a[0], a[1], q, q, '#fffaf0'); const w = T * 9; if (q > 2.5) for (let i = 0; i < 3; i++) p.disco(a[0] + Math.cos(w + i * 2.1) * q * .55, a[1] + Math.sin(w * .8 + i * 2.1) * q * .55, q * .24, q * .24, INK); };
      // onde está a bola, no meu ponto de vista
      const o = outro(), tv = t - .32; let b = null; if (chute) { const q = chute.q; if (fase === 'voo') b = voo(q, Math.max(0, tv)); else { b = voo(q, 99); const f = t; if (res === 1) { b.y = D + .55; b.x *= 1; b.z = Math.max(.16, b.z - f * f * 5); } else if (res === 2) { b.y = D + f * 6; b.z += f * 1.4; b.x *= 1 + f * .3; } else { b.y = D - f * 3.2; b.x += Math.sign(q[1] || 1) * f * 1.2; b.z = Math.max(.16, b.z + f * 1.2 - f * f * 4); } } if (!chute.meu) { b.x = -b.x; b.y = D - b.y; } }
      const perto = u => chute && ((fase === 'voo' && tv > dura(chute.q) - .2) || (fase === 'fim' && t < .7)) && res !== 2 ? u : 0, mergulho = (alvoB, g, meu) => { if (!chute || chute.meu === meu) return 0; const d = alvoB - g; return perto(1) && Math.abs(d) > .25 && Math.abs(d) < 1.6 ? Math.sign(d) : 0; };
      gol(D, 1); trave(D); if (b && b.y > D) bola(b, res !== 1);
      const mj = chute?.meu ? mergulho(chute.q[1], ox, false) : 0, corre = q => chute && fase === 'voo' && t < .32 ? q * (1 - t / .32) : 0; if (o) { const cx = !defesa ? ox : .45; gente(o.look, cx, defesa ? D - SAI + .3 + corre(1.2) : D - .35, 's', mj, defesa && corre(1) ? 'w' + (Math.floor(t * 20) % 8) : undefined); p.etiqueta(o.nome || 'Visita', C.em(cx, D)[0], C.em(cx, D, defesa ? 2.35 : 2.75)[1] - 4, { tam: 12, fundo: '#ffe7b3' }); }
      if (b && b.y <= D && b.y > 2.4) bola(b); if (!b && defesa) bola({ x: 0, y: D - SAI, z: .17 });
      if (!defesa) { if (!b) bola({ x: 0, y: SAI, z: .17 }); gente(amb.eu.look, -.62 - corre(.2), SAI - .25 - corre(.9), 'ne', 0, corre(1) ? 'w' + (Math.floor(t * 20) % 8) : undefined); if (b && b.y <= 2.4) bola(b); }
      else { const e = chute && !chute.meu ? mergulho(-chute.q[1], gx, true) : 0; if (b && b.y > .4 && b.y <= 2.4) bola(b); gente(amb.eu.look, gx, .35, 'n', e); if (b && b.y <= .4) bola(b); trave(0); gol(0, -1, true); }
      if (fase === 'mira') { const z = .18 + Math.pow(mira.f, 1.6) * 2.7, q = [0, mira.x, z, mira.f, mira.c]; for (let i = 1; i < 13; i++) { const v = voo(q, dura(q) * i / 12), a = C.em(v.x, v.y, v.z), r = Math.max(1.2, a[2] * .05); p.disco(a[0], a[1], r + 1, r + 1, INK); p.disco(a[0], a[1], r, r, i === 12 ? '#ff8a6b' : OURO); } }
      const n = u => u / p.k, nome = p.eu, txt = `Você ${feitos()} x ${c} ${o.nome || 'Visita'}`; p.etiqueta(txt, W / 2, n(17), { tam: 18, titulo: true }); if (faixa) { if (res === 1) for (let i = 0; i < 40; i++) { const x = (i * 47 % 100) / 100 * W, y = (t * (60 + i % 7 * 14) + i * 31) % H; p.px(x + Math.sin(t * 5 + i) * 4, y, 2, 3, [OURO, '#7ed0c0', '#ff8a6b', '#fffaf0'][i % 4]); } p.etiqueta(faixa, W / 2, H * .52, { tam: res === 1 ? 36 : 26, titulo: true, fundo: res === 1 ? OURO : PAPEL }); } if (fim) p.etiqueta(feitos() > c ? 'Você ganhou!' : 'Fim de jogo', W / 2, H * .5, { tam: 30, titulo: true, fundo: OURO });
    }
  }
  return { criar, voo, julgar, dura };
};
if (typeof module !== 'undefined') module.exports = Estadio;

if (typeof Casa !== 'undefined') {
  const n = 29, { I, P, seat, lit, dim, art, ponha, muro, escreve, INK } = Casa.kit;
  let mesa; const M = () => mesa ||= Arcade.mesa('estadio', 'Gol a gol', (a, op) => Estadio(Arcade).criar(a, op), r => r.pontos), joga = J => [['Jogar gol a gol', () => M().abrir(J)]], itens = [];
  const PELE = ['#ffdcc0', '#dc9c6c', '#87502f', '#573422'], TIME = [['#cf4632', '#ff8a6b', '#f2b13c'], ['#2f9c95', '#7ed0c0', '#fffaf0']];
  // arquibancada em blocos, com a torcida pulando em dois quadros
  for (let k = 0; k < 6; k++) { const x = 3 + k * 4, lado = k < 3 ? 0 : 1; itens.push(I('estArq' + k, x, 0, 4, 3, (on, f) => [2, 1, 0].reverse().map(l => P([0, l, 0, 4, 1, 40 - l * 11 + 20], p => {
    const z = 34 - l * 11; p.box(0, l, 0, 4, 1, z, l % 2 ? '#8d8f98' : '#7d8496', '#b4b6bd'); for (let i = 0; i < 7; i++) { const q = (i * 5 + l * 7 + k * 3) % 11; if (q === 4) continue; const [a, b0] = p.pt(.3 + i * .56, l + .5, z).map(Math.round), b = b0 - ((q + f) % 2 ? 2 : 0), c = TIME[lado][q % 3]; p.px(a - 4, b - 17, 9, 17, INK); p.px(a - 3, b - 9, 7, 8, c); p.px(a - 3, b - 16, 7, 7, PELE[(q + l) % 4]); p.px(a - 3, b - 16, 7, 2, ['#2b2230', '#5a3524', '#d9a04a', '#b9bcc9'][(q + k) % 4]); p.px(a - 1, b - 12, 1, 1, INK); p.px(a + 2, b - 12, 1, 1, INK); if (q % 3 === 0 && f) { p.px(a - 6, b - 16, 3, 8, INK); p.px(a - 5, b - 15, 1, 6, c); p.px(a + 4, b - 16, 3, 8, INK); p.px(a + 5, b - 15, 1, 6, c); } }
  })), { label: 'Torcida', verb: 'Puxar um grito', anim: 2, always: true, use: k === 1 ? [[7, 4, 'ny'], [8, 4, 'ny']] : k === 2 ? [[13, 4, 'ny'], [14, 4, 'ny']] : [[x + 1, 4, 'ny'], [x + 2, 4, 'ny']], acoes: J => [['Puxar um grito', () => { J.anuncia(J.sorteia(['Olê, olê, olê!', 'Tamo junto!', 'Eu acredito!', 'Vai, vai, vai!'])); J.pose('joia'); setTimeout(() => J.pose(''), 1600); }]] })); }
  itens.push(I('estBancos', 9, 4, 4, 1, () => [P([.1, .2, 0, 3.8, .6, 9], p => { [.2, 1.9, 3.6].forEach(a => p.box(a, .3, 0, .15, .4, 6, INK)); p.box(.05, .2, 6, 3.9, .6, 3, '#f2b13c'); })], { label: 'Banco de reservas', verb: 'Sentar', seats: [0, 1, 2, 3].map(i => seat(9 + i, 4, 'py', 9)) }));
  // traves de lado: boca para o meio do campo
  const trave = (id, x, s) => I(id, x, 8, 1, 4, () => { const b = s > 0 ? .85 : .1, f = s > 0 ? .1 : .85; return [P([.05, 0, 0, .9, .15, 40], p => { p.box(b, 0, 0, .1, .1, 38, '#fffaf0'); }), P([.05, .15, 0, .9, 3.7, 40], p => { for (let i = 0; i <= 8; i++) { const y = .1 + i * .47; p.quad([[f, y, 0], [f, y + .05, 0], [b, y + .05, 37], [b, y, 37]], '#ffffff'); } for (let i = 1; i < 6; i++) { const u = i / 6, x2 = f + (b - f) * u; p.quad([[x2, .1, 37 * u], [x2, 3.9, 37 * u], [x2, 3.9, 37 * u + 1], [x2, .1, 37 * u + 1]], '#dfe8ea'); } p.box(b, .05, 36, .1, 3.9, 3, '#fffaf0'); }), P([.05, 3.86, 0, .9, .12, 40], p => { p.box(b, 3.86, 0, .1, .1, 38, '#fffaf0'); })]; }, { label: 'Gol', verb: 'Jogar', acoes: joga, use: [[x + s, 9, s > 0 ? 'nx' : 'px'], [x + s, 10, s > 0 ? 'nx' : 'px']], noShadow: true });
  itens.push(trave('estGol1', 4, 1), trave('estGol2', 25, -1));
  itens.push(I('estBola', 14, 9, 1, 1, () => [P([.25, .25, 0, .5, .5, 14], p => { const [a, b] = p.pt(.5, .5).map(Math.round); p.oval(a, b, 7, 3, '#3f7d3e'); p.oval(a, b - 6, 7, 7, INK); p.oval(a, b - 6, 6, 6, '#fffaf0'); p.px(a - 1, b - 8, 3, 3, INK); p.px(a - 5, b - 6, 2, 2, INK); p.px(a + 4, b - 6, 1, 2, INK); p.px(a - 2, b - 12, 2, 1, INK); p.px(a + 1, b - 2, 2, 1, INK); })], { label: 'Bola', verb: 'Jogar', acoes: joga, use: [[13, 9, 'px'], [14, 10, 'ny'], [15, 9, 'nx']], noShadow: true }));
  const band = (id, x, y, c) => I(id, x, y, 1, 1, () => [P([.4, .4, 0, .2, .2, 26], p => { const [a, b] = p.pt(.5, .5).map(Math.round); p.px(a, b - 24, 2, 24, INK); p.px(a + 2, b - 24, 9, 7, INK); p.px(a + 2, b - 23, 8, 5, c); })], { label: 'Escanteio', soft: true, noShadow: true });
  itens.push(band('estB1', 4, 5, '#cf4632'), band('estB2', 25, 5, '#2f9c95'), band('estB3', 4, 14, '#cf4632'), band('estB4', 25, 14, '#2f9c95'));
  itens.push(I('estCarrinho', 6, 16, 2, 1, () => [P([.05, .1, 0, 1.9, .8, 20], p => { p.box(.1, .15, 4, 1.8, .7, 15, '#cf4632', '#fffaf0'); for (let i = 0; i < 4; i++) p.quad([[.2 + i * .44, .85, 5], [.42 + i * .44, .85, 5], [.42 + i * .44, .85, 18], [.2 + i * .44, .85, 18]], '#fffaf0'); [[.4, .86], [1.6, .86]].forEach(([a, b]) => { const [u, v] = p.pt(a, b, 3).map(Math.round); p.oval(u, v, 5, 5, INK); p.oval(u, v, 3, 3, '#8d8f98'); }); }), P([.1, .15, 20, 1.8, .7, 28], p => { [[.12, .2], [1.8, .2], [.12, .78], [1.8, .78]].forEach(([a, b]) => p.box(a, b, 19, .08, .08, 22, INK)); p.box(.3, .3, 19, .7, .4, 8, '#ffe9a8', '#fff3c9'); p.box(0, .1, 41, 2, .8, 4, '#f2b13c'); })],
    { label: 'Carrinho de lanches', verb: 'Pedir', use: [[6, 17, 'ny'], [7, 17, 'ny']], loja: [{ nome: 'Pipoca', preco: 4, tipo: 'pipoca', frase: 'Pipoca de estádio tem outro sabor!' }, { nome: 'Refrigerante', preco: 4, tipo: 'refri', frase: 'Geladinho!' }, { nome: 'Hambúrguer', preco: 8, tipo: 'hamburguer', frase: 'Comer no intervalo é tradição.' }] }));
  itens.push(I('estTaca', 20, 16, 1, 1, () => [P([.15, .15, 0, .7, .7, 44], p => { p.box(.15, .15, 0, .7, .7, 18, '#39425c', '#f3ece0'); const [a, b] = p.pt(.5, .5, 18).map(Math.round), k = (x, y, w, h, c) => p.px(a + x, b - y, w, h, c); k(-5, 4, 10, 4, INK); k(-4, 3, 8, 2, '#c98a22'); k(-2, 8, 4, 5, '#f2b13c'); p.oval(a, b - 15, 9, 9, INK); p.oval(a, b - 15, 8, 8, '#f2b13c'); k(-9, 25, 18, 9, INK); k(-8, 24, 16, 8, '#f2b13c'); k(-6, 23, 3, 12, '#ffe9a8'); k(-13, 23, 5, 9, INK); k(-12, 21, 3, 5, '#39425c'); k(8, 23, 5, 9, INK); k(9, 21, 3, 5, '#39425c'); })], { label: 'Taça', verb: 'Admirar', use: [[20, 17, 'ny'], [19, 16, 'px']], brinca: ['Taça Tamo Junto. Todo mundo que joga já ganhou um pedacinho.', 'Brilha tanto que dá para ajeitar o cabelo.', 'Dizem que ela dá sorte nos pênaltis.'] }));
  itens.push(I('estSaida', 14, 18, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => { p.flat(.1, .15, 1.8, .75, 1, INK); p.flat(.2, .24, 1.6, .57, 1, '#f2b13c'); })], { label: 'Saída', verb: 'Sair', saida: true, noSolid: true, noShadow: true, use: [[14, 18, 'py'], [15, 18, 'py']] }));
  const S = (x, y) => (Math.sin(x * 12.9898 + y * 78.233) * 43758.5453 % 1 + 1) % 1;
  const chao = (x, y) => {
    if (x > 4.4 && x < 25.6 && y > 5 && y < 15) {
      const L = '#e9f5df', q = (a, b, g = .07) => Math.abs(a - b) < g, X = Math.min(x - 5, 25 - x); if (x > 5 - .07 && x < 25.07 && y > 5.23 && y < 14.77) { if (q(X, 0) || q(y, 5.3) || q(y, 14.7) || q(x, 15) || q(Math.hypot(x - 15, y - 10), 2) || Math.hypot(x - 15, y - 10) < .16) return L; if (X < 3 && y > 6.6 && y < 13.4 && (q(X, 2.95) || q(y, 6.67) || q(y, 13.33))) return L; }
      const r = S(Math.floor(x * 16), Math.floor(y * 16)), l = Math.floor((x - 5) / 2) % 2; return r < .06 ? '#6cb862' : l ? '#5aa855' : '#4f9a4c';
    }
    if (y < 3.2) return '#6d7480'; const r = S(Math.floor(x * 16), Math.floor(y * 16)); if (y < 15.4) return r < .1 ? '#c4573f' : '#b84a35'; return x % 1 < .05 || y % 1 < .06 ? '#a89b87' : r < .06 ? '#c4b69c' : '#d3c4a8';
  };
  const fundo = (r, w, h) => { r(0, 0, w, h, '#27406e'); r(0, 0, w, 6, '#1d2f55'); r(0, 6, w, 2, '#f2b13c'); for (let i = 0; i < 9; i++) { const x = 20 + i * 52, c = i < 4 ? '#cf4632' : '#2f9c95'; r(x, 12, 30, 12, INK); r(x + 1, 13, 28, 10, c); r(x + 1, 16, 28, 3, '#fffaf0'); } r(196, 8, 92, 36, INK); r(198, 10, 88, 32, '#17121f'); escreve(r, 'TAMO', 204, 15, 2, '#ff8a6b'); escreve(r, 'AI', 262, 15, 2, '#7ed0c0'); escreve(r, '2', 214, 29, 2, '#f2b13c'); escreve(r, 'X', 238, 29, 2, '#fffaf0'); escreve(r, '2', 264, 29, 2, '#f2b13c'); };
  const lado = (r, w, h) => { r(0, 0, w, h, '#30497c'); r(0, 0, w, 6, '#1d2f55'); r(0, 6, w, 2, '#f2b13c'); r(0, h - 12, w, 12, '#8d8f98'); ['TAMO JUNTO', 'GOL A GOL'].forEach((t, i) => { const x = 20 + i * 130; r(x, 34, 108, 22, INK); r(x + 2, 36, 104, 18, i ? '#7ed0c0' : '#f2b13c'); escreve(r, t, x + 14 + i * 4, 40, 2, INK); }); };
  // duas crianças trocando passes: a bola vai e volta pelo relógio
  const passe = () => { const t = Date.now() / 1400, u = t % 2 < 1 ? t % 1 : 1 - t % 1, x = 18.6 + 3.8 * u, z = Math.sin(t % 1 * Math.PI) * 10; return [{ x, y: 12.6, z: 0, h: 20, r: 6, pinta: (g, X, Y) => { const q = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(X + a, Math.round(Y + b), w, h); }; q(-4, -1, 8, 2, '#3f7d3e'); q(-4, -9 - z, 8, 8, INK); q(-3, -10 - z, 6, 10, INK); q(-3, -8 - z, 6, 6, '#fffaf0'); q(Math.floor(t * 8) % 2 ? -2 : 0, -6 - z, 2, 2, INK); } }]; };
  Casa.juntar({
    n, nome: 'Estádio', rect: [0, 0, 30, 19], entrada: [14, 17, 'ne'], slab: ['#39425c', '#8d8f98'], precisa: Lugares.junto('arcade'), zones: { estadio: ['Estádio', '', [n * Casa.UP + 14, 16]] }, zone: () => 'estadio', floor: chao, lamps: [[8, 9, 150], [15, 9, 160], [22, 9, 150], [6, 16, 80], [15, 17, 90], [24, 16, 80], [10, 2, 90], [20, 2, 90]],
    walls: muro(n, [{ id: 'estFundo', ax: 'Y', c: 0, a: 0, b: 30, h: 96, tall: () => true, face: fundo }, { id: 'estLado', ax: 'X', c: 0, a: 0, b: 19, h: 96, tall: () => true, face: lado }]), items: ponha(n, itens), coisas: passe, saiu: J => mesa?.fecha(J), recebe: (J, p) => mesa?.recebe(J, p),
    gente: [
      { id: 'estBia', nome: 'Bia', rota: [[18, 12, 30, 'e']], look: { age: 'crianca', skin: '#dc9c6c', hair: 'rabo', hairColor: '#5a3524', top: 'regata', topColor: '#cf4632', bottom: 'bermuda', bottomColor: '#fbfcff' }, falas: { oi: ['Oi! Quer entrar no time?', 'Eu chuto com as duas!'], papo: ['Chute colocado ganha de chute forte. Quase sempre.', 'Se você arrastar fazendo curva, a bola faz curva também!', 'Muito forte vai para a lua. Testei.'], sozinho: ['Toca aqui!', 'Olha a bola!'] } },
      { id: 'estLeo', nome: 'Léo', rota: [[23, 12, 30, 'w']], look: { age: 'crianca', skin: '#87502f', hair: 'cachos', hairColor: '#2b2230', top: 'listrada', topColor: '#2f9c95', bottom: 'bermuda', bottomColor: '#23262e' }, falas: { oi: ['E aí! Eu sou goleiro.', 'Hoje ninguém me vaza!'], papo: ['Goleiro bom olha a bola, não olha o chute.', 'Fica no meio e corre no último segundo.', 'Já defendi três seguidas. A Bia diz que foram duas.'], sozinho: ['Devolve!', 'Boa, Bia!'] } },
      { id: 'estOsmar', nome: 'Seu Osmar', rota: [[9, 16, 14, 'sw'], [12, 16, 8, 'nw'], [17, 16, 7, 'ne']], look: { age: 'velho', weight: 'L', skin: '#f3bd94', hair: 'raspado', hairColor: '#eceff1', beard: 'bigode', head: 'bone', headColor: '#f2b13c', top: 'jaqueta', topColor: '#3d68b2', bottomColor: '#2f3448' }, falas: { oi: ['Bem-vindo ao maior estádio do bairro! É o único.', 'Chegou bem na hora do jogo!'], papo: ['Eu narro todos os gols. Até os que não entram.', 'A torcida vermelha canta mais. A verde pula mais.', 'Sessenta anos de estádio e ainda fecho o olho no pênalti.'], sozinho: ['É do Brasiiil… digo, do bairro!', 'Que lance!'] } }
    ]
  });
}
