/* Boliche: partida de dez quadros, com regra e placar de verdade, até quatro pessoas na mesma pista ou contra o computador.
   Precisa de arcade.js. Boliche(Arcade) devolve { criar, regras }: criar é o jogo para Arcade.montar e regras roda sem tela.
   No fim do arquivo está o salão (ilha 27).
   Cada pessoa divulga só o próprio placar e os números do último arremesso; as outras páginas refazem a bola com a mesma
   física e, no fim, valem os pinos que a dona do arremesso divulgou. */
const Boliche = A => {
  const { INK, PAPEL, OURO, num, int, mistura, Grupo } = A;

  /* ---------- placar ---------- */
  // r: pinos de cada arremesso. Devolve null se a lista não existe no boliche.
  function placar(r) {
    const q = []; let i = 0;
    while (q.length < 10 && i < r.length) {
      const a = r[i], b = r[i + 1], c = r[i + 2], fim = q.length === 9;
      if (a > 10 || (a < 10 && b !== undefined && a + b > 10)) return null;
      if (fim) {
        const l = r.slice(i); if (l.length > 3) return null; if (a < 10 && b !== undefined && a + b < 10 && c !== undefined) return null;
        if (a === 10 && b !== undefined && b < 10 && c !== undefined && b + c > 10) return null;
        const extra = a === 10 || a + (b ?? 0) === 10; q.push({ r: l, vale: extra ? (l.length === 3 ? a + b + c : null) : l.length === 2 ? a + b : null, feito: extra ? l.length === 3 : l.length === 2 }); i += l.length; break;
      }
      if (a === 10) { q.push({ r: [10], vale: c === undefined ? null : 10 + b + c, feito: true }); i++; }
      else if (b === undefined) { q.push({ r: [a], vale: null, feito: false }); i++; }
      else { q.push({ r: [a, b], vale: a + b < 10 ? a + b : c === undefined ? null : 10 + c, feito: true }); i += 2; }
    }
    if (i < r.length) return null; let s = 0; for (const f of q) { if (f.vale === null) { s = null; f.total = null; } else if (s !== null) { s += f.vale; f.total = s; } else f.total = null; }
    const feitos = q.filter(f => f.feito).length, u = q.at(-1); let base = 0; for (const f of q) if (f.total !== null) base = f.total;
    // pinos em pé antes do próximo arremesso
    let cheio = !u || u.feito; if (u && !u.feito && q.length === 10) { const l = u.r; cheio = (l.length === 1 && l[0] === 10) || (l.length === 2 && (l[1] === 10 || l[0] + l[1] === 10) && !(l[0] === 10 && l[1] < 10)); }
    return { q, feitos, total: base, cheio, acabou: feitos === 10 };
  }
  const sinal = f => f.r.map((v, i) => v === 10 && (i === 0 || f.r[i - 1] === 10 || (i === 2 && f.r[0] !== 10 && f.r[0] + f.r[1] === 10)) ? 'X' : i > 0 && f.r[i - 1] + v === 10 && !(i === 2 && f.r[0] !== 10) && f.r[i - 1] !== 10 ? '/' : v === 0 ? '-' : String(v));

  /* ---------- física: pista de 1,05 m, vista de cima, passo fixo ---------- */
  const VARRE = .024, LARG = 1.05, FIM = 11, RB = .109, RP = .058, DT = 1 / 240;
  const PINOS = []; for (let l = 0; l < 4; l++) for (let c = 0; c <= l; c++) PINOS.push([(c - l / 2) * .3048, FIM + l * .264]);
  // j: {p posição -1..1, a mira -1..1, f força 0..1, e efeito -1..1}, m: máscara dos pinos em pé
  function lancar(j, m) {
    const v0 = 5.6 + j.f * 3.4, ang = j.a * .062, s = { t: 0, vivo: true, b: { x: j.p * .4, y: 0, vx: v0 * ang, vy: v0, calha: 0, giro: 0 }, e: j.e, bateu: 0,
      pinos: PINOS.map(([x, y], i) => ({ i, x, y, x0: x, y0: y, vx: 0, vy: 0, cai: 0, dx: 0, dy: 1, em: !!(m >> i & 1) })) };
    return s;
  }
  function choque(a, b, ma, mb, r, e) {
    const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy; if (d2 >= r * r || !d2) return 0;
    const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, k = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, s = (r - d) / (ma + mb); a.x -= nx * s * mb; a.y -= ny * s * mb; b.x += nx * s * ma; b.y += ny * s * ma; if (k <= 0) return 0;
    const i = (1 + e) * k * ma * mb / (ma + mb); a.vx -= i / ma * nx; a.vy -= i / ma * ny; b.vx += i / mb * nx; b.vy += i / mb * ny; return k;
  }
  function passo(s) {
    const b = s.b; s.t += DT; let som = 0;
    if (b.y < 20) {
      if (!b.calha) { if (b.y > 4.5 && b.y < FIM) b.vx += s.e * .62 * DT * (b.y - 4.5) / 2.2; if (Math.abs(b.x) > LARG / 2 && b.y < FIM + 1.05) { b.calha = Math.sign(b.x); b.vx = 0; } }
      if (b.calha) b.x += (b.calha * (LARG / 2 + .11) - b.x) * .06;
      b.x += b.vx * DT; b.y += b.vy * DT;
    }
    const P = s.pinos;
    for (const p of P) {
      if (!p.em) continue; if (p.cai) { p.x += p.vx * DT; p.y += p.vy * DT; const f = Math.exp(-2.1 * DT); p.vx *= f; p.vy *= f; p.cai = Math.min(1, p.cai + DT * 4.5); }
      if (!b.calha && p.y - b.y < .5 && b.y < FIM + 2) { const k = choque(b, p, 6.6, 1.55, RB + RP, .62); if (k) { cair(p); som = Math.max(som, k); } }
    }
    // o pino que cai varre mais espaço do que em pé
    for (let i = 0; i < 10; i++) for (let k = i + 1; k < 10; k++) {
      const p = P[i], q = P[k]; if (!p.em || !q.em || (!p.cai && !q.cai)) continue; const solto = p.cai && q.cai, r = solto ? RP * 1.6 : RP * 2 + VARRE;
      const f = choque(p, q, 1.55, 1.55, r, .58); if (f > .12) { cair(p); cair(q); som = Math.max(som, f); }
    }
    for (const p of P) if (p.cai && Math.abs(p.x) > LARG / 2 + .16) { p.x = Math.sign(p.x) * (LARG / 2 + .16); p.vx *= -.45; }
    s.bateu = som; if (s.t > 9 || (b.y > FIM + 1.6 && P.every(p => !p.cai || (p.cai === 1 && p.vx * p.vx + p.vy * p.vy < .09)))) s.vivo = false; return s;
  }
  function cair(p) { if (p.cai) return; const v = Math.hypot(p.vx, p.vy) || 1; p.cai = .01; p.dx = p.vx / v; p.dy = p.vy / v; }
  const empe = s => s.pinos.reduce((m, p) => p.em && !p.cai ? m | 1 << p.i : m, 0), conta = m => { let n = 0; for (; m; m &= m - 1) n++; return n; };
  function resolver(j, m) { const s = lancar(j, m); while (s.vivo) passo(s); return empe(s); }
  const r3 = v => Math.round(v * 1000) / 1000;
  // o computador mira no encaixe do pino da frente, ou no pino que sobrou, e erra um pouco
  function doPc(m, sorte) {
    const g = () => (sorte() + sorte() + sorte() - 1.5) * .8; if (m === 1023) { const lado = sorte() < .5 ? 1 : -1; return { p: r3(num(lado * .2 + g() * .3, -1, 1)), a: r3(num(g() * .26, -1, 1)), f: r3(num(.62 + g() * .2, 0, 1)), e: 0 }; }
    const v = PINOS.filter((_, i) => m >> i & 1), x = v[0][0]; return { p: r3(num(x / .4 * .55 + g() * .45, -1, 1)), a: r3(num((x * .45) / FIM / .062 + g() * .36, -1, 1)), f: r3(num(.6 + g() * .2, 0, 1)), e: 0 };
  }
  const regras = { placar, sinal, resolver, lancar, passo, empe, conta, doPc, PINOS };

  /* ---------- jogo ---------- */
  function criar(amb) {
    const { som } = amb, G = new Grupo(amb.eu, 4); let r = [], l = null, pc = null, mostrados = new Map(), fase = 'mira', pos = 0, efeito = 0, mira = 0, forca = 0, rel = 0, rola = null, fim = 0, faixa = null, seta = 0, arrasta = null, visto = new Set(), espera = 0, contado = false;
    const PC = { id: 'pc', nome: 'Computador', look: { age: 'adulto', hair: 'curto' }, pc: true };
    const zera = () => { r = []; l = null; pc = null; mostrados = new Map(); fase = 'mira'; rola = null; pos = 0; fim = 0; faixa = null; contado = false; visto.clear(); espera = 0; };
    // o que já apareceu na tela, para o placar não contar antes da bola chegar
    const todos = () => { const m = G.membros().map(p => p.eu ? { ...p, r } : { ...p, r: mostrados.get(p.id)?.r ?? p.j.r, l: p.j.l }); if (m.length === 1) { pc ||= { r: [] }; m.push({ ...PC, r: pc.r }); } return m; };
    const vez = () => { const T = todos().map(p => ({ ...p, s: placar(p.r) })), v = T.filter(p => !p.s.acabou).sort((a, b) => a.s.feitos - b.s.feitos || T.indexOf(a) - T.indexOf(b))[0]; return { T, v }; };
    const livre = () => r.length === 0, aberta = () => (placar(r)?.feitos ?? 0) <= 1;
    function comeca(quem, j, antes, depois) { rola = { quem, s: lancar(j, antes), antes, depois, resta: 0, calha: false }; fase = 'rola'; rel = 0; faixa = null; som.chiado(.5, 260, .1); }
    function meuLance() {
      const s = placar(r), antes = s.cheio ? 1023 : l?.[6] ?? 1023, j = { p: r3(pos), a: r3(mira), f: r3(forca), e: efeito }, depois = resolver(j, antes); r = [...r, conta(antes) - conta(depois)]; l = [r.length, j.p, j.a, j.f, j.e, antes, depois]; comeca('eu', j, antes, depois);
    }
    // próximo arremesso de outra pessoa que ainda não mostrei
    function dosOutros() {
      for (const p of G.outros()) {
        const v = mostrados.get(p.id), u = p.j.r, L = p.j.l; if (!v || v.g !== p.j.g) { mostrados.set(p.id, { g: p.j.g, r: u }); continue; } if (u.length === v.r.length && u.every((x, i) => x === v.r[i])) continue;
        const um = u.length === v.r.length + 1 && v.r.every((x, i) => x === u[i]) && L && L[0] === u.length && conta(L[5]) - conta(L[6]) === u.at(-1) && (L[5] & L[6]) === L[6];
        if (um) { comeca(p.id, { p: L[1], a: L[2], f: L[3], e: L[4] }, L[5], L[6]); return true; } mostrados.set(p.id, { g: p.j.g, r: u });
      }
      return false;
    }
    function acabaBola() {
      const q = rola, nome = q.quem === 'eu' ? 'Você' : q.quem === 'pc' ? 'Computador' : G.pares.get(q.quem)?.nome || 'Visita'; if (q.quem === 'pc') pc.r = [...pc.r, conta(q.antes) - conta(q.depois)]; else if (q.quem !== 'eu') { const p = G.pares.get(q.quem); if (p) mostrados.set(q.quem, { g: p.j.g, r: p.j.r }); }
      const n = conta(q.antes) - conta(q.depois), s = q.depois === 0 ? (q.antes === 1023 ? 'STRIKE!' : 'SPARE!') : n === 0 ? (q.s.b.calha ? 'Canaleta…' : 'Passou…') : n + (n === 1 ? ' pino' : ' pinos'); faixa = { s, nome, t: 0, bom: q.depois === 0 };
      if (q.depois === 0) { som.festa(); if (q.quem === 'eu') amb.avisar(q.antes === 1023 ? `${amb.eu.nome} fez um strike!` : `${amb.eu.nome} fechou um spare!`); }
      fase = 'pausa'; rel = 0; rola.fim = true;
    }
    function acabou(T) {
      if (contado) return; contado = true; const eu = T.find(p => p.eu), rec = amb.ler('boliche', 0); if (eu.s.total > rec) amb.guardar('boliche', eu.s.total); fim = eu.s.total > rec ? 2 : 1; som.festa();
      const rival = T.filter(p => !p.eu), topo = Math.max(...rival.map(p => p.s.total)); amb.resultado({ jogo: 'boliche', gente: rival.some(p => !p.pc), venceu: eu.s.total > topo, empate: eu.s.total === topo, pontos: eu.s.total, texto: `${amb.eu.nome} fez ${eu.s.total} pontos no boliche` });
    }
    const confirma = () => { const { v } = vez(); if (!v?.eu || (fase !== 'mira' && fase !== 'seta' && fase !== 'forca')) return; if (fase === 'mira') { fase = 'seta'; rel = 0; som.nota(330, .07); } else if (fase === 'seta') { fase = 'forca'; rel = 0; som.nota(440, .07); } else meuLance(); };

    return {
      titulo: 'Boliche. Escolha o lugar, depois toque para fixar a direção e a força.',
      estado: () => ({ g: G.g, i: G.i, ab: aberta() ? 1 : 0, lv: livre() ? 1 : 0, r, l }),
      vale(j) {
        if (!Array.isArray(j.r) || j.r.length > 21 || !j.r.every(v => int(v, 0, 10)) || !placar(j.r)) return null; let L = null;
        if (Array.isArray(j.l) && j.l.length === 7 && int(j.l[0], 1, 21) && j.l.slice(1, 5).every(Number.isFinite) && int(j.l[5], 1, 1023) && int(j.l[6], 0, 1023)) L = [j.l[0], num(j.l[1], -1, 1), num(j.l[2], -1, 1), num(j.l[3], 0, 1), num(j.l[4], -1, 1), j.l[5], j.l[6]];
        return { g: j.g, i: j.i, ab: j.ab ? 1 : 0, lv: j.lv ? 1 : 0, r: j.r, l: L };
      },
      chega(id, p) { G.por(id, p); if (G.ajeitar(livre())) zera(); },
      sai(id) { G.tira(id); mostrados.delete(id); if (rola?.quem === id) { rola = null; fase = 'mira'; } },
      passo(dt) {
        rel += dt; if (faixa) faixa.t += dt;
        if (fase === 'rola') { if (!rola) { fase = 'mira'; return; } rola.resta += dt; while (rola.resta > DT && rola.s.vivo) { rola.resta -= DT; passo(rola.s); if (rola.s.bateu > .5) { som.chiado(.06, 900 + Math.random() * 1500, Math.min(.12, rola.s.bateu * .03)); som.nota(700 + Math.random() * 500, .05, 'triangle', .04); } } if (!rola.s.vivo) acabaBola(); return; }
        if (fase === 'pausa') { if (rel > 1.5) { rola = null; fase = 'mira'; rel = 0; faixa = null; } return; }
        if (dosOutros()) return; const { T, v } = vez(); if (!v) { acabou(T); return; }
        if (v.pc) { espera += dt; if (espera > 1.1) { espera = 0; const s = v.s, antes = s.cheio ? 1023 : pc.m, j = doPc(antes, Math.random), d = resolver(j, antes); pc.m = d; comeca('pc', j, antes, d); } return; } espera = 0;
        if (!v.eu) return; if (seta) pos = num(pos + seta * dt * .9, -1, 1);
        if (fase === 'seta') mira = Math.sin(rel * 2.5); if (fase === 'forca') forca = .5 - .5 * Math.cos(rel * 3.1);
      },
      aviso() {
        const { T, v } = vez(); if (!v) { const o = [...T].sort((a, b) => b.s.total - a.s.total), e = o[0].s.total === o[1]?.s.total; return (e ? 'Empate!' : o[0].eu ? 'Você ganhou!' : `${o[0].nome} ganhou.`) + (fim === 2 ? ' E é o seu recorde.' : ''); }
        if (fase === 'rola' || fase === 'pausa') return faixa ? `${faixa.nome}: ${faixa.s}` : `Bola de ${rola.quem === 'eu' ? 'você' : rola.quem === 'pc' ? 'Computador' : G.pares.get(rola.quem)?.nome || 'Visita'} na pista.`.replace('Bola de você', 'Sua bola').replace('de Computador', 'do computador');
        if (!v.eu) return `Quadro ${v.s.feitos + 1}: vez de ${v.nome}.`.replace('de Computador', 'do computador'); return `Quadro ${Math.min(10, v.s.feitos + 1)}. ` + (fase === 'mira' ? 'Arraste para se posicionar e toque em Mirar.' : fase === 'seta' ? 'Toque quando a seta apontar para onde você quer.' : 'Toque para soltar com essa força.');
      },
      botoes() {
        const { v } = vez(), b = [], fora = [...G.pares.values()].filter(p => p.j.g !== G.g && p.j.ab && !G.cheio(p.j.g));
        if (v?.eu && ['mira', 'seta', 'forca'].includes(fase)) { b.push({ id: 'vai', texto: { mira: 'Mirar', seta: 'Direção', forca: 'Jogar' }[fase], forte: 1 }); if (fase === 'mira') b.push({ id: 'ef', texto: 'Efeito: ' + (efeito < 0 ? 'esquerda' : efeito > 0 ? 'direita' : 'reto') }); }
        if (!v) b.push({ id: 'nova', texto: 'Jogar de novo', forte: 1 }); if (fora.length && fase === 'mira') b.push({ id: 'com:' + fora[0].j.g, texto: 'Jogar com ' + fora[0].nome }); return b;
      },
      acao(id) { if (id === 'vai') confirma(); else if (id === 'ef') efeito = efeito === 0 ? 1 : efeito > 0 ? -1 : 0; else if (id === 'nova') { G.nova(); zera(); G.ajeitar(true); } else if (id.startsWith('com:')) { const g = id.slice(4); if (G.de(g).length && !G.cheio(g)) { zera(); G.entrar(g); } } },
      aperta(x, y, id) { arrasta = { id, x, x0: x, p: pos, andou: false }; },
      move(x, y, id, on) { if (!arrasta || arrasta.id !== id || !on) return; if (Math.abs(x - arrasta.x0) > 4) arrasta.andou = true; if (fase === 'mira' && arrasta.andou) pos = num(arrasta.p + (x - arrasta.x0) / (this.larg || 60), -1, 1); },
      solta(x, y, id, cancelou) { const a = arrasta; arrasta = null; if (a && a.id === id && !cancelou && (fase === 'seta' || fase === 'forca')) confirma(); },
      tecla(c, on, rep) { if (c === 'ArrowLeft' || c === 'ArrowRight') { const d = c === 'ArrowLeft' ? -1 : 1; seta = on ? d : seta === d ? 0 : seta; return true; } if (c === 'Space' || c === 'Enter') { if (on && !rep) confirma(); return true; } if (c === 'KeyE' && on) { if (fase === 'mira') this.acao('ef'); return true; } return false; },
      larga() { seta = 0; }, pintar(t) { pintar(t, this); }
    };

    /* ---------- desenho ---------- */
    function pino(t, C, x, y, cai, dx, dy, z0 = 0) {
      const an = cai * Math.PI / 2, H = .38, perfil = [[0, .032], [.12, .05], [.3, .06], [.5, .045], [.66, .024], [.8, .03], [.92, .034], [1, .02]], n = Math.max(6, Math.round(C.em(x, y)[2] * H / 1.4)), raio = u => { let i = 0; while (i < 6 && perfil[i + 1][0] < u) i++; const [a, b] = perfil[i], [c, d] = perfil[i + 1]; return b + (d - b) * (u - a) / (c - a); };
      const ca = Math.cos(an), sa = Math.sin(an), [sx, sy, s0] = C.em(x + dx * sa * .15, y + dy * sa * .15); t.disco(sx, sy, s0 * (.07 + sa * .1), s0 * .025, 'rgba(29,33,48,.35)');
      const pt = u => C.em(x + dx * sa * u * H, y + dy * sa * u * H, z0 + ca * u * H + sa * .055);
      for (let i = 0; i <= n; i++) { const [a, b, s] = pt(i / n), q = raio(i / n) * s; t.disco(a, b, q + 1, q + 1, INK); }
      for (let i = 0; i <= n; i++) { const u = i / n, [a, b, s] = pt(u), q = Math.max(.7, raio(u) * s), v = (u > .6 && u < .65) || (u > .7 && u < .75); t.disco(a, b, q, q, v ? '#cf4632' : '#cfc3ae'); if (!v) t.disco(a - q * .25, b, q * .72, q * .8, '#fffaf0'); }
    }
    function bola(t, C, b, cor) {
      const z = b.calha ? .02 : RB, [x, y, s] = C.em(b.x, b.y, z), q = RB * s; t.disco(x, y + q * .9, q, q * .3, 'rgba(29,33,48,.4)'); t.disco(x, y, q + 1, q + 1, INK); t.disco(x, y, q, q, cor); t.disco(x - q * .12, y - q * .15, q * .8, q * .78, mistura(cor, '#ffffff', .18)); t.disco(x - q * .35, y - q * .4, q * .24, q * .2, '#ffffff');
      const g = b.y * 9 % 6.28; if (Math.cos(g) > -.1 && q > 4) for (const [a, h] of [[-.2, 0], [.2, 0], [0, .3]]) t.disco(x + a * q, y - Math.sin(g) * q * .6 + h * q, Math.max(1, q * .1), Math.max(1, q * .1), INK);
    }
    function pintar(t, eu) {
      const { T, v } = vez(), W = t.W, H = t.H, deitado = W > H * 1.25, b = rola?.s.b;
      const zoom = b ? num(b.y - 3.4, -1.7, FIM - 5.2) : -1.7, C = A.camera(t, { y: zoom, z: 1.18, foco: 1.12, horizonte: deitado ? .27 : .4 }); eu.larg = C.em(.4, 0)[2] * .4 || 60;
      // fundo e pistas vizinhas
      t.px(0, 0, W, H, '#2a2440'); const yf = FIM + 1.25, topo = C.em(0, yf, 0)[1];
      for (let k = -3; k <= 3; k++) { const c = k * 1.75, q = (a, b2, cor, y0 = zoom + .55, y1 = yf) => t.forma([C.em(a, y1), C.em(b2, y1), C.em(b2, y0), C.em(a, y0)], cor); q(c - .875, c + .875, '#4d3a5e'); q(c - .72, c - .54, '#1d2130'); q(c + .54, c + .72, '#1d2130'); q(c - .54, c + .54, k ? '#a87846' : '#d9a563'); if (!k) for (let i = -4; i <= 4; i += 2) q(i * .12 - .06, i * .12 + .06, i % 4 ? '#d39c59' : '#e3b272'); }
      if (zoom < 0) t.forma([C.em(-.54, .04), C.em(.54, .04), C.em(.54, -.02), C.em(-.54, -.02)], INK);
      for (let i = -3; i <= 3; i++) { const y = 4.4 - Math.abs(i) * .28; if (y > zoom + .5) t.forma([C.em(i * .13, y + .3), C.em(i * .13 + .035, y), C.em(i * .13 - .035, y)], '#8a4a2e'); }
      // parede do fundo, com desenho de lua, bola e pinos
      const p0 = C.em(-6, yf, 1.9), p1 = C.em(6, yf, .62); t.px(0, 0, W, p1[1], '#392d5c'); const faixaY = p0[1], fh = p1[1] - p0[1]; t.px(0, faixaY, W, fh, '#5b3f8c');
      for (let i = 0; i < 26; i++) { const x = C.em((i * 37 % 100) / 100 * 7 - 3.5, yf)[0]; t.px(x, faixaY + fh * ((i * 53 % 60) / 100 + .1), Math.max(1, fh * .035), Math.max(1, fh * .035), '#ffe9a8'); }
      const m = C.em(0, yf, 1.27), s = m[2]; t.disco(m[0] + s * .95, m[1] - s * .05, s * .28, s * .28, '#ffd77a'); t.disco(m[0] + s * 1.06, m[1] - s * .12, s * .24, s * .24, '#5b3f8c'); t.disco(m[0], m[1] + s * .06, s * .3, s * .3, '#e0554a'); t.disco(m[0] - s * .1, m[1] - s * .06, s * .09, s * .08, '#ff9c8a'); for (let k = 1; k < 5; k++) t.px(m[0] - s * (.3 + k * .22), m[1] + s * (.02 + k % 2 * .1), s * .16, Math.max(1, s * .035), k % 2 ? '#7ed0c0' : '#f2b13c');
      t.px(0, p1[1] - 1, W, 2, INK); t.px(0, p1[1] + 1, W, Math.max(0, topo - p1[1] - 1), '#17121f'); for (let k = -3; k <= 3; k++) { const x = C.em(k * 1.75 + .875, yf)[0]; t.px(x - s * .12, p1[1], s * .24, topo - p1[1] + 1, '#6d5a86'); }
      // pinos e bola, de trás para a frente
      const mask = rola ? 0 : v ? (v.s.cheio ? 1023 : v.pc ? pc.m : v.eu ? l?.[6] : v.l?.[6]) ?? 1023 : 1023, ps = rola ? rola.s.pinos.filter(p => p.em).map(p => rola.fim ? { ...p, em: true, cai: rola.depois >> p.i & 1 ? 0 : Math.max(p.cai, 1), x: rola.depois >> p.i & 1 && !p.cai ? p.x0 : p.x } : p) : PINOS.map(([x, y], i) => ({ x, y, i, cai: 0, dx: 0, dy: 1, em: mask >> i & 1 })).filter(p => p.em);
      for (let k = -1; k <= 1; k += 2) for (let i = 9; i >= 0; i--) { const [x, y] = PINOS[i], q = C.em(x + k * 1.75, y); if (q[0] > -20 && q[0] < W + 20) { t.px(q[0] - q[2] * .045, q[1] - q[2] * .36, q[2] * .09, q[2] * .36, '#a99fb4'); } }
      const cor = !b ? '#3d68b2' : rola.quem === 'eu' ? '#3d68b2' : rola.quem === 'pc' ? '#4f9e5e' : '#cf4632'; let posta = !b; [...ps].sort((a, c) => c.y - a.y).forEach(p => { if (!posta && b.y > p.y) { bola(t, C, b, cor); posta = true; } pino(t, C, p.x, p.y, p.cai, p.dx, p.dy); }); if (!posta) { const w = C.em(b.x, b.y); if (w[1] < H + 40) bola(t, C, b, cor); }
      // quem vai jogar, de costas, na linha
      if (!rola && v) {
        const minha = !!v.eu, x = minha ? pos * .4 : 0, c = C.em(x, 0), esc = Math.max(1, Math.round(c[2] * 1.05 / 46 * 2) / 2);
        t.boneco(v.look, c[0] - c[2] * .34, Math.min(H - 4, C.em(0, -.35)[1]), esc, 'n'); bola(t, C, { x, y: 0, calha: 0 }, minha ? '#3d68b2' : v.pc ? '#4f9e5e' : '#cf4632');
        if (minha) {
          const ang = fase === 'mira' ? 0 : mira, cor2 = fase === 'mira' ? '#fff3c9' : OURO; for (let i = 1; i < 9; i++) { const y = .35 + i * .34, u = C.em(x + ang * .062 * y * 2.2, y), q = Math.max(1.5, u[2] * .022); t.disco(u[0], u[1], q + 1, q * .7 + 1, INK); t.disco(u[0], u[1], q, q * .7, cor2); }
          if (fase === 'forca') { const h = H * .38, w = 10, bx = deitado ? W * .5 + c[2] * .75 : W - 20, by = H - h - 10; t.caixa(bx, by, w + 4, h + 4); for (let i = 0; i < h; i++) { const u = 1 - i / h; if (u <= forca) t.px(bx + 2, by + 2 + i, w, 1, u > .85 ? '#cf4632' : u > .45 ? OURO : '#4f9e5e'); } t.px(bx - 3, by + 2 + h * (1 - forca) - 1, w + 10, 2, INK); }
        }
      }
      if (faixa) { const e = Math.min(1, faixa.t * 5), y = H * (deitado ? .62 : .56); if (faixa.bom) for (let i = 0; i < 26; i++) { const a = i * 2.4, d = faixa.t * (30 + i * 3); t.px(W / 2 + Math.cos(a) * d, y + Math.sin(a) * d * .7 + faixa.t * faixa.t * 30, 3, 3, [OURO, '#7ed0c0', '#ff8a6b', '#fff3c9'][i % 4]); } t.etiqueta(faixa.s, W / 2, y - (1 - e) * 10, { tam: faixa.bom ? 34 : 24, titulo: true, fundo: faixa.bom ? OURO : PAPEL }); }
      cartela(t, T, v, deitado);
    }
    function cartela(t, T, v, deitado) {
      const u = 1 / t.k, ln = 26 * u, nome = deitado ? 74 * u : 0, W = t.W; let y = 3 * u;
      T.forEach(p => {
        const larg = Math.min(W - 6 * u, 560 * u), x0 = (W - larg) / 2, alto = deitado ? ln : ln + 18 * u, on = p === v, q = (larg - nome) / 10.6; t.caixa(x0, y, larg, alto, on ? '#ffe7b3' : PAPEL);
        const yl = deitado ? y : y + 17 * u; t.texto(p.eu ? 'Você' : p.nome, x0 + 6 * u, y + (deitado ? 13 : 10) * u, { tam: 13, max: deitado ? nome - 8 * u : larg * .6 }); t.texto(p.s.total, x0 + larg - 6 * u, y + (deitado ? 13 : 10) * u, { tam: 15, lado: 'right', titulo: true });
        for (let i = 0; i < 10; i++) { const f = p.s.q[i], x = x0 + nome + 2 * u + i * q * (deitado ? .96 : 1.05), w = q * (deitado ? .96 : 1.05); if (i || deitado) { t.g.fillStyle = '#b9ad9b'; t.g.fillRect(x, yl + 2 * u, u, ln - 4 * u); }; if (f) t.texto(sinal(f).join(i === 9 ? '' : ' '), x + w / 2, yl + ln / 2, { tam: 12, lado: 'center' }); else if (on && i === p.s.feitos) t.texto('•', x + w / 2, yl + ln / 2, { tam: 12, lado: 'center', cor: A.FERRO }); }
        y += alto + 3 * u;
      });
    }
  }
  return { criar, regras };
};
if (typeof module !== 'undefined') module.exports = Boliche;

if (typeof Casa !== 'undefined') {
  const n = 27, { I, P, seat, plant, art, lit, dim, ponha, muro, escreve, INK } = Casa.kit;
  let bilhar; const B = () => bilhar ||= Sinuca.mesa();
  let mesa; const M = () => mesa ||= Arcade.mesa('boliche', 'Boliche', (a, op) => Boliche(Arcade).criar(a, op), r => 2 + r.pontos / 25);
  const joga = J => [['Jogar boliche', () => M().abrir(J)]], PISTAS = 6, X0 = 5, FIM = 1.2, LINHA = 10;
  const itens = [], cores = ['#e0554a', '#3d68b2', '#4f9e5e', '#f2b13c', '#7c58ab', '#2f9c95'];
  // desenho de um pino em pé, visto da sala
  const pino = (p, x, y) => { const [a, b] = p.pt(x, y, 0).map(Math.round); p.px(a - 2, b - 10, 5, 11, INK); p.px(a - 3, b - 6, 7, 5, INK); p.px(a - 1, b - 9, 3, 9, '#fffaf0'); p.px(a - 2, b - 5, 5, 3, '#fffaf0'); p.px(a - 1, b - 6, 3, 1, '#cf4632'); p.px(a + 2, b - 5, 1, 4, '#cfc3ae'); };
  const pista = k => ({ label: `Pista ${k + 1}: jogar boliche`, verb: 'Jogar', use: [[X0 + k * 2, LINHA, 'ny'], [X0 + k * 2 + 1, LINHA, 'ny']], acoes: joga });
  const BOLAS = ['Essa tem o seu número: pesa mais do que parece.', 'Os três furos servem certinho.', 'A roxa sempre vai para a canaleta. Dizem.'];
  for (let k = 0; k < PISTAS; k++) {
    const x = X0 + k * 2;
    itens.push(I('bolPinos' + k, x, 1, 2, 2, () => [[0, .35], [1, .75], [2, 1.15], [3, 1.55]].flatMap(([l, y]) => [P([.3, y - .15, 0, 1.4, .3, 12], p => { for (let c = 3 - l; c >= 0; c--) pino(p, 1 + (c - (3 - l) / 2) * .34, y); })]), { ...pista(k), noShadow: true }));
    // a pista não é caminho: uma peça vazia ocupa o chão, e chao faz o clique no piso valer
    itens.push(I('bolPista' + k, x, 3, 2, 7, () => [P([0, 0, 0, 2, 7, 1], () => {})], { ...pista(k), chao: true, noShadow: true }));
  }
  // retorno das bolas: um para cada duas pistas
  [0, 1, 2].forEach(k => { const x = X0 + k * 4 + 1; itens.push(I('bolRet' + k, x, 11, 2, 1, () => [P([.05, .1, 0, 1.9, .8, 18], p => { p.box(.05, .1, 0, 1.9, .8, 9, '#39425c', '#66728f'); [[.4, '#e0554a'], [.85, '#4f9e5e'], [1.3, '#f2b13c'], [1.68, '#7c58ab']].forEach(([a, c]) => { const [u, v] = p.pt(a, .5, 9).map(Math.round); p.oval(u, v - 4, 6, 6, INK); p.oval(u, v - 4, 5, 5, c); p.px(u - 2, v - 7, 2, 2, '#ffffff'); p.px(u + 1, v - 5, 1, 1, INK); }); })], { label: 'Bolas', verb: 'Escolher uma bola', acoes: J => [...joga(J), ['Escolher uma bola', () => J.diz(BOLAS[Math.random() * BOLAS.length | 0])]], use: [[x, 10, 'py'], [x + 1, 10, 'py'], [x, 12, 'ny']] })); });
  const sofa = (id, x, cor, y = 13) => I(id, x, y, 3, 1, () => [P([0, .1, 0, 3, .85, 11], p => { p.box(.05, .15, 0, 2.9, .75, 4, INK); p.box(0, .1, 4, 3, .8, 6, cor); }), P([0, .72, 10, 3, .22, 14], p => { p.box(0, .72, 10, 3, .22, 12, dim(cor, .1)); for (let i = 1; i < 6; i++) p.quad([[i * .5, .94, 11], [i * .5 + .04, .94, 11], [i * .5 + .04, .94, 21], [i * .5, .94, 21]], dim(cor, .35)); })], { label: 'Sofá', verb: 'Sentar', seats: [0, 1, 2].map(i => seat(x + i, y, 'ny', 10)) });
  itens.push(sofa('bolSofa1', 6, '#cf4632'), sofa('bolSofa2', 12, '#2f9c95'));
  itens.push(I('bolBalcao', 1, 4, 2, 6, () => [P([.1, .1, 0, 1.2, 5.8, 20], p => {
    p.box(.1, .1, 0, 1.2, 5.8, 18, '#5b3f8c', '#f3ece0'); p.quad([[1.3, .3, 3], [1.3, 5.7, 3], [1.3, 5.7, 5], [1.3, .3, 5]], '#f2b13c'); for (let i = 0; i < 5; i++) { const [a, b] = p.pt(1.3, .9 + i * 1.05, 11); p.px(a - 3, b - 2, 6, 5, INK); p.px(a - 2, b - 1, 4, 3, cores[i]); }
  }), P([.3, .6, 18, .7, 1, 14], p => { p.box(.35, .7, 18, .6, .8, 11, '#39425c'); p.quad([[.95, .78, 20], [.95, 1.42, 20], [.95, 1.42, 27], [.95, .78, 27]], '#7ed0c0'); }), P([.3, 4.4, 18, .8, 1.1, 14], p => { p.box(.35, 4.5, 18, .7, .9, 11, '#c4362f', '#ffe9a8'); const [a, b] = p.pt(1.05, 4.95, 23); p.px(a - 3, b - 3, 6, 6, '#fff3c9'); })],
  { label: 'Lanchonete', verb: 'Pedir', use: [[3, 5, 'nx'], [3, 7, 'nx'], [3, 9, 'nx']], loja: [{ nome: 'Batata frita', preco: 6, tipo: 'batata', frase: 'Crocante! Cuidado com o dedo engordurado na bola.' }, { nome: 'Refrigerante', preco: 4, tipo: 'refri', frase: 'Geladinho!' }, { nome: 'Pizza', preco: 8, tipo: 'pizza', frase: 'Uma fatia entre um strike e outro.' }] }));
  itens.push(I('bolSapatos', 1, 11, 1, 3, () => [P([.05, .05, 0, .6, 2.9, 40], p => { p.box(.05, .05, 0, .6, 2.9, 38, '#8a4a2e'); for (let l = 0; l < 3; l++) for (let i = 0; i < 4; i++) { const y = .2 + i * .68, z = 3 + l * 12; p.quad([[.65, y, z], [.65, y + .56, z], [.65, y + .56, z + 9], [.65, y, z + 9]], '#4d2519'); const [a, b] = p.pt(.65, y + .28, z); p.px(a - 3, b - 4, 6, 3, cores[(l * 3 + i) % 6]); p.px(a - 3, b - 1, 6, 1, '#fffaf0'); } })], { label: 'Sapatos', verb: 'Calçar', use: [[2, 12, 'nx']], brinca: ['Sapato de boliche: feio em qualquer cor, perfeito para deslizar.', 'Número certo, cadarço trocado. Faz parte.', 'Agora sim. O piso agradece.'] }));
  const mesinha = (id, x, y) => I(id, x, y, 1, 1, () => [P([.1, .1, 0, .8, .8, 24], p => { p.cyl(.5, .5, 0, 2, 14, INK); p.cyl(.5, .5, 14, 11, 2, '#f3ece0', '#fffaf0'); const [a, b] = p.pt(.5, .5, 16); p.px(a - 4, b - 7, 5, 7, INK); p.px(a - 3, b - 6, 3, 5, '#e0554a'); p.px(a + 3, b - 3, 4, 3, '#f2b13c'); })], { label: 'Mesinha' });
  itens.push(mesinha('bolMesa1', 10, 13), I('bolVaso1', 17, 13, 1, 1, () => plant('#f2b13c', true)), I('bolVaso2', 4, 1, 1, 1, () => plant('#e0554a', true)));
  itens.push(I('bolPlacar', 17, 10, 1, 1, (on, f) => [P([.2, .2, 0, .6, .6, 46], p => { p.box(.4, .3, 0, .2, .4, 24, INK); p.box(.12, .3, 24, .76, .4, 20, '#39425c'); p.decal([.12, .7, 43], 'y', art(12, 18, r => { r(1, 1, 10, 16, '#17121f'); escreve(r, f ? 'X' : '9', 5, 3, 1, '#f2b13c'); r(2, 10, 8, 1, '#7ed0c0'); r(2, 12, f ? 8 : 5, 1, '#e0554a'); r(2, 14, f ? 5 : 7, 1, '#fff3c9'); })); })], { label: 'Placar', verb: 'Ver recorde', anim: 2, always: true, use: [[16, 10, 'px'], [17, 11, 'ny']], acoes: J => [['Ver o meu recorde', () => { const r = J.lembra('boliche', 0); J.diz(r ? `Seu recorde no boliche é ${r}.` : 'Você ainda não terminou uma partida.'); }]] }));
  // canto da sinuca: a mesa, os tacos na parede e um lugar para esperar a vez
  itens.push(Casa.kit.sinuca('bolSinuca', 3, 16, B), mesinha('bolMesa2', 13, 17), I('bolVaso3', 17, 18, 1, 1, () => plant('#2f9c95', true)));
  itens.push(I('bolTacos', 1, 16, 1, 2, () => [P([.02, .1, 0, .3, 1.8, 50], p => { p.box(.02, .1, 0, .3, 1.8, 5, '#4d2519', '#8a4a2e'); p.box(.02, .1, 32, .22, 1.8, 4, '#4d2519', '#8a4a2e'); for (let i = 0; i < 5; i++) { const y = .3 + i * .35, [a, b] = p.pt(.3, y, 5).map(Math.round); p.px(a - 1, b - 43, 3, 43, INK); p.px(a, b - 42, 1, 26, '#e0b878'); p.px(a, b - 16, 1, 15, cores[i]); p.px(a, b - 42, 1, 2, '#7ed0f0'); } })], { label: 'Tacos', verb: 'Escolher um taco', use: [[2, 16, 'nx'], [2, 17, 'nx']], acoes: J => [['Jogar sinuca', () => B().abrir(J)], ['Escolher um taco', () => J.diz(['Este está retinho. Hoje vai!', 'Giz na ponta e fé.', 'O verde é o da sorte.'][Math.random() * 3 | 0])]] }));
  itens.push(sofa('bolSofa3', 14, '#7c58ab', 18));
  itens.push(I('bolSaida', 9, 19, 2, 1, () => [P([.1, .15, 0, 1.8, .7, 1], p => { p.flat(.1, .15, 1.8, .75, 1, INK); p.flat(.2, .24, 1.6, .57, 1, '#7c58ab'); })], { label: 'Saída', verb: 'Sair', saida: true, noSolid: true, noShadow: true, use: [[9, 19, 'py'], [10, 19, 'py']] }));
  const fundo = (r, w, h) => {
    r(0, 0, w, h, '#392d5c'); r(0, h - 8, w, 8, '#241c3d'); const a = X0 * 16, L = PISTAS * 32; for (let i = 0; i < 46; i++) r(i * 67 % w, 3 + i * 29 % 24, 1, 1, i % 3 ? '#8f7fc0' : '#ffe9a8');
    r(a - 6, 34, L + 12, 34, INK); r(a - 4, 36, L + 8, 30, '#5b3f8c'); for (let k = 0; k < PISTAS; k++) { const x = a + k * 32; r(x + 2, 38, 28, 13, cores[k]); r(x + 2, 38, 28, 2, lit(cores[k], .3)); escreve(r, String(k + 1), x + 13, 41, 2, '#fffaf0'); r(x + 1, 53, 30, 27, '#17121f'); r(x + 1, 53, 30, 2, '#0d0a13'); }
    const t = 'BOLICHE', x = a + L / 2 - 7 * 8 * 1.5 + 4; r(x - 8, 4, 7 * 12 + 14, 26, INK); r(x - 6, 6, 7 * 12 + 10, 22, '#17121f'); escreve(r, t, x, 10, 3, '#ff8a6b'); escreve(r, t, x, 9, 3, '#ffd77a');
  };
  const lado = (r, w, h) => { r(0, 0, w, h, '#443470'); r(0, h - 8, w, 8, '#241c3d'); r(0, h - 34, w, 3, '#f2b13c'); r(0, h - 30, w, 1, '#7ed0c0'); for (let i = 0; i < 3; i++) { const x = 26 + i * 72; r(x, 12, 34, 28, INK); r(x + 2, 14, 30, 24, ['#e0554a', '#2f9c95', '#f2b13c'][i]); for (let j = 0; j < 12; j++) { const q = Math.round(Math.sqrt(36 - (j - 5.5) ** 2)); r(x + 17 - q, 20 + j, q * 2, 1, i === 1 ? '#17121f' : '#fffaf0'); } r(x + 14, 23, 2, 2, INK); r(x + 18, 23, 2, 2, INK); r(x + 16, 27, 2, 2, INK); } };
  // bolas das outras pistas, pelo relógio: iguais para todos
  const rolando = () => { const t = Date.now() / 1000, l = []; [[1, 9.5, 0], [4, 12.5, 5]].forEach(([k, ciclo, f], i) => { const u = (t + f) % ciclo / 1.9; if (u < 1) l.push({ x: X0 + k * 2 + .5 + Math.sin(Math.floor((t + f) / ciclo) * 2.3) * .3, y: LINHA - .6 - u * 6.8, z: 0, h: 9, r: 6, pinta: (g, X, Y) => { for (let j = 0; j < 10; j++) { const q = Math.round(Math.sqrt(25 - (j - 4.5) ** 2)); g.fillStyle = INK; g.fillRect(X - q - 1, Y - 10 + j, q * 2 + 2, 1); g.fillStyle = j < 4 ? lit(cores[k], .25) : cores[k]; g.fillRect(X - q, Y - 10 + j, q * 2, 1); } } }); }); return l; };
  Casa.juntar({
    n, nome: 'Boliche', rect: [0, 0, 19, 20], entrada: [9, 18, 'ne'], slab: ['#241c3d', '#6d5a86'], precisa: Lugares.junto('arcade').then(ok => ok && Lugares.junto('sinuca')), zones: { boliche: ['Boliche', '', [n * Casa.UP + 9, 12]] }, zone: () => 'boliche',
    floor(x, y) {
      if (y < LINHA && x >= X0 && x < X0 + PISTAS * 2) { const u = (x - X0) % 2; if (u < .2 || u > 1.8) return '#241c3d'; if (u < .34 || u > 1.66) return '#4d3a5e'; if (y < 1) return '#17121f'; if (y > LINHA - .12) return INK; if (y > 6 && y < 6.5 && Math.abs(Math.abs(u - 1) * 1.4 - (y - 6)) < .1) return '#8a4a2e'; return Math.floor(u * 7) % 2 ? '#dca866' : '#d49e5a'; }
      if (y < LINHA + 1 && x >= X0) return Math.floor(x * 2) % 2 ? '#c98f50' : '#c1874a';
      const a = Math.floor(x * 1.5), b = Math.floor(y * 1.5), k = (a * 7 + b * 13) % 11, u = x * 1.5 % 1, v = y * 1.5 % 1; return k === 0 && u > .3 && u < .7 && v > .3 && v < .7 ? '#f2b13c' : k === 4 && Math.abs(u - v) < .16 ? '#2f9c95' : k === 7 && u > .4 && u < .6 ? '#e0554a' : (a + b) % 2 ? '#3b3059' : '#382d55';
    },
    lamps: [[8, 11, 120], [14, 11, 120], [3, 7, 90], [8, 3, 80], [14, 3, 80], [10, 14, 80], [5, 17, 110], [14, 17, 80]],
    walls: muro(n, [{ id: 'bolFundo', ax: 'Y', c: 0, a: 0, b: 19, h: 88, tall: () => true, face: fundo }, { id: 'bolLado', ax: 'X', c: 0, a: 0, b: 20, h: 88, tall: () => true, face: lado }]),
    items: ponha(n, itens), coisas: rolando, chegou: () => {}, saiu: J => { mesa?.fecha(J); bilhar?.fecha(J); }, recebe: (J, p) => { mesa?.recebe(J, p); bilhar?.recebe(J, p); },
    gente: [
      { id: 'bolNeco', nome: 'Neco', rota: [[3, 6, 14, 'w'], [3, 8, 9, 'w'], [4, 10, 7, 'e']], look: { age: 'adulto', weight: 'L', skin: '#b87346', hair: 'curto', hairColor: '#2b2230', beard: 'bigode', top: 'listrada', topColor: '#7c58ab', bottomColor: '#23262e' }, falas: { oi: ['Bem-vindo! As pistas estão enceradas.', 'Opa! Vai uma partidinha?'], papo: ['Mira um pouco ao lado do pino da frente. É ali que mora o strike.', 'Meu recorde é 299. Um pino. Um pino só.', 'Com efeito a bola entra de lado. Capricha na posição.'], sozinho: ['Pista três liberada!', 'Olha o strike!'] } },
      { id: 'bolCida', nome: 'Cida', rota: [[13, 10, 8, 'ne'], [13, 12, 4, 'ne'], [15, 12, 6, 'nw']], look: { age: 'velho', height: 'S', skin: '#dc9c6c', hair: 'coque', hairColor: '#b9bcc9', face: 'redondos', top: 'jaqueta', topColor: '#cf4632', bottomColor: '#2f3448' }, falas: { oi: ['Oi, querido! Hoje eu estou impossível.', 'Chegou na hora do meu strike!'], papo: ['Jogo toda quarta há trinta anos. E nas outras noites também.', 'Não olha para a bola, olha para as setas do chão.', 'Quem perde paga a batata. É a lei.'], sozinho: ['Vai, vai, vai…', 'Canaleta não vale!'] } }
    ]
  });
}
