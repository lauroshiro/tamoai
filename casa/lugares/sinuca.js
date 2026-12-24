/* Sinuca: bola 8, lisas contra listradas, para duas pessoas ou contra o computador.
   Precisa de arcade.js. Sinuca(Arcade) devolve { criar, regras }; Sinuca.mesa() é a mesa pronta para abrir(J), recebe e fecha.
   O desenho da mesa no cenário é Casa.kit.sinuca(id, x, y).
   Quem dá a tacada divulga a tacada e como a mesa ficou. A outra página refaz as bolas com a mesma física (só soma, conta e
   raiz, que dão igual em todo navegador) e no fim vale a mesa divulgada. */
const Sinuca = A => {
  const { INK, PAPEL, OURO, num, int, mistura, Grupo, Pincel } = A;

  /* ---------- física: pano de 200 por 100, bola 0 é a branca ---------- */
  const L = 200, H = 100, R = 2.75, DT = 1 / 480, Q = 6, CANTO = 6.4, MEIO = 5.1;
  const BOCAS = [[-.8, -.8, CANTO], [100, -2.4, MEIO], [200.8, -.8, CANTO], [-.8, 100.8, CANTO], [100, 102.4, MEIO], [200.8, 100.8, CANTO]];
  const ORDEM = [[1], [9, 2], [10, 8, 3], [4, 14, 5, 11], [6, 12, 7, 13, 15]];
  const q = v => Math.round(v * Q) / Q;
  // b: 16 posições [x, y], ou null para quem já caiu
  function arruma() { const b = Array(16).fill(null); b[0] = [50, 50]; ORDEM.forEach((l, i) => l.forEach((n, k) => { b[n] = [q(146 + i * R * 1.76), q(50 + (k - i / 2) * R * 2.03)]; })); return b; }
  const escreve = b => b.map(p => p ? [p[0], p[1]].map(v => Math.round(v * Q).toString(36).padStart(2, '0')).join('') : '----').join('');
  function le(s) {
    if (typeof s !== 'string' || !/^(?:[0-9a-z]{4}|----){16}$/.test(s)) return null; const b = [];
    for (let i = 0; i < 16; i++) { const p = s.slice(i * 4, i * 4 + 4); if (p === '----') { b.push(null); continue; } const x = parseInt(p.slice(0, 2), 36) / Q, y = parseInt(p.slice(2), 36) / Q; if (x > L || y > H) return null; b.push([x, y]); }
    return b[0] ? b : null;
  }
  // t: [x, y da branca, direção dx, dy, força 0..100, efeito -1 volta, 0, 1 segue], tudo inteiro
  function tacada(b, t) {
    const d = Math.sqrt(t[2] * t[2] + t[3] * t[3]) || 1, f = t[4] / 100, v = 26 + 300 * (.42 * f + .58 * f * f), s = { t: 0, vivo: true, caiu: [], primeira: 0, tabela: 0, bateu: 0, buraco: 0, ef: t[5], ux: t[2] / d, uy: t[3] / d, b: [] };
    b.forEach((p, i) => { if (p) s.b.push({ i, x: p[0], y: p[1], vx: 0, vy: 0 }); }); const w = s.b[0]; w.x = t[0] / Q; w.y = t[1] / Q; w.vx = s.ux * v; w.vy = s.uy * v; return s;
  }
  function passo(s) {
    const b = s.b; s.t += DT; s.bateu = 0; s.buraco = 0; let anda = false;
    for (const p of b) {
      if (!p.vx && !p.vy) continue; p.x += p.vx * DT; p.y += p.vy * DT; const v = Math.sqrt(p.vx * p.vx + p.vy * p.vy), n = v * (1 - .42 * DT) - 21 * DT; if (n <= 0) { p.vx = p.vy = 0; } else { p.vx *= n / v; p.vy *= n / v; anda = true; }
      for (const c of BOCAS) { const dx = p.x - c[0], dy = p.y - c[1]; if (dx * dx + dy * dy < c[2] * c[2]) { p.fora = true; break; } }
      if (p.fora) { s.caiu.push(p.i); s.buraco = 1; continue; }
      const meio = Math.abs(p.x - 100) < 4.3; let m = 0;
      if (p.x < R) { p.x = R; m = -p.vx; p.vx = Math.abs(p.vx) * .76; } else if (p.x > L - R) { p.x = L - R; m = p.vx; p.vx = -Math.abs(p.vx) * .76; }
      if (!meio) { if (p.y < R) { p.y = R; m = Math.max(m, -p.vy); p.vy = Math.abs(p.vy) * .76; } else if (p.y > H - R) { p.y = H - R; m = Math.max(m, p.vy); p.vy = -Math.abs(p.vy) * .76; } }
      if (m > 0) s.tabela = Math.max(s.tabela, m);
    }
    if (s.buraco) s.b = b.filter(p => !p.fora); const l = s.b;
    for (let i = 0; i < l.length; i++) for (let k = i + 1; k < l.length; k++) {
      const p = l[i], o = l[k], dx = o.x - p.x; if (dx > 2 * R || dx < -2 * R) continue; const dy = o.y - p.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * R * R || !d2) continue;
      if (!p.vx && !p.vy && !o.vx && !o.vy) continue; const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, j = (2 * R - d) / 2, c = (p.vx - o.vx) * nx + (p.vy - o.vy) * ny; p.x -= nx * j; p.y -= ny * j; o.x += nx * j; o.y += ny * j; if (c <= 0) continue;
      const e = c * .975; p.vx -= e * nx; p.vy -= e * ny; o.vx += e * nx; o.vy += e * ny; s.bateu = Math.max(s.bateu, c); anda = true;
      if (p.i === 0 && !s.primeira) { s.primeira = o.i; if (s.ef) { p.vx += s.ux * c * .42 * s.ef; p.vy += s.uy * c * .42 * s.ef; } }
    }
    if (!anda || s.t > 25) s.vivo = false; return s;
  }
  const mesaDe = s => { const b = Array(16).fill(null); s.b.forEach(p => { b[p.i] = [q(num(p.x, 0, L)), q(num(p.y, 0, H))]; }); return b; };
  const cabe = (b, x, y) => x >= R && x <= L - R && y >= R && y <= H - R && b.every((p, i) => !i || !p || (p[0] - x) ** 2 + (p[1] - y) ** 2 > 4 * R * R + .5);
  function vaga(b, x, y) { if (cabe(b, x, y)) return [q(x), q(y)]; for (let r = 1; r < 130; r += 1) for (let a = 0; a < 16; a++) { const u = q(x + Math.cos(a * Math.PI / 8) * r), v = q(y + Math.sin(a * Math.PI / 8) * r); if (cabe(b, u, v)) return [u, v]; } return [50, 50]; }

  /* ---------- regras ----------
     e: { n tacadas dadas, z de quem é a vez 0|1, gr grupo de quem abriu (0 aberto, 1 lisas, 2 listradas), f quem ganhou (0, 1 ou 2), m bola na mão, k o que houve, b mesa } */
  const novo = () => ({ n: 0, z: 0, gr: 0, f: 0, m: 0, k: 0, b: arruma() }), tipo = i => i === 8 || !i ? 0 : i < 8 ? 1 : 2, grupo = (e, z) => !e.gr ? 0 : z ? 3 - e.gr : e.gr;
  const restam = (b, g) => b.filter((p, i) => p && tipo(i) === g).length;
  function joga(e, t) {
    const s = tacada(e.b, t); while (s.vivo) passo(s); const b = mesaDe(s), g = grupo(e, e.z), limpo = g && !restam(e.b, g), a = { n: e.n + 1, z: e.z, gr: e.gr, f: 0, m: 0, k: 0, b }, p = s.primeira;
    let falta = !b[0] ? 1 : !p ? 2 : g && (limpo ? p !== 8 : tipo(p) !== g) ? 3 : 0;
    if (s.caiu.includes(8)) { if (!e.n) { b[8] = vaga(b, 146, 50); } else { a.f = (limpo && !falta ? e.z : 1 - e.z) + 1; a.k = limpo && !falta ? 6 : 7; b[0] ||= vaga(b, 50, 50); return a; } }
    b[0] ||= vaga(b, 50, 50); const cor = s.caiu.filter(i => i && i !== 8); if (!g && cor.length && !falta) { a.gr = e.z ? 3 - tipo(cor[0]) : tipo(cor[0]); a.k = 5; }
    if (falta) { a.m = 1; a.z = 1 - e.z; a.k = falta; } else if (cor.some(i => !g || tipo(i) === g)) a.k ||= 4; else a.z = 1 - e.z; return a;
  }
  // caminho livre de (x, y) até (u, v), sem contar as bolas em fora
  const livre = (b, x, y, u, v, fora, r = 2 * R) => { const dx = u - x, dy = v - y, d = Math.sqrt(dx * dx + dy * dy) || 1; return b.every((p, i) => { if (!p || fora.includes(i)) return true; const s = ((p[0] - x) * dx + (p[1] - y) * dy) / d; if (s < 0 || s > d) return true; return Math.abs((p[0] - x) * dy - (p[1] - y) * dx) / d > r * .97; }); };
  // o computador escolhe a bola mais fácil e erra um pouco, de propósito
  function doPc(e, sorte) {
    const b = e.b.slice(), g = grupo(e, e.z), limpo = g && !restam(b, g), alvos = b.map((p, i) => i).filter(i => i && b[i] && (limpo ? i === 8 : g ? tipo(i) === g : i !== 8)), op = [], branca = b[0];
    for (const i of alvos) for (const c of BOCAS) {
      const [x, y] = b[i], cx = num(c[0], 1, L - 1), cy = num(c[1], 0, H), dx = cx - x, dy = cy - y, d = Math.sqrt(dx * dx + dy * dy) || 1, gx = x - dx / d * 2 * R, gy = y - dy / d * 2 * R, ax = gx - branca[0], ay = gy - branca[1], D = Math.sqrt(ax * ax + ay * ay) || 1, corte = (ax * dx + ay * dy) / D / d;
      if (corte < .25 || gx < R || gy < R || gx > L - R || gy > H - R || !livre(b, x, y, cx, cy, [0, i]) || !livre(b, branca[0], branca[1], gx, gy, [0, i])) continue; op.push({ ax: ax / D, ay: ay / D, f: num((26 + d * .22 + D * .12) / corte, 24, 88), v: corte * 90 - d * .35 - D * .2 });
    }
    op.sort((p, o) => o.v - p.v); const erro = () => (sorte() + sorte() + sorte() - 1.5) * .036, monta = (ax, ay, f) => { const r = erro(), c = 1 - r * r / 2; return [Math.round(branca[0] * Q), Math.round(branca[1] * Q), Math.round((ax * c - ay * r) * 1e4), Math.round((ay * c + ax * r) * 1e4), Math.round(f), 0]; };
    if (!e.n) return monta(1, 0, 92); let ultima;
    for (let k = 0; k < 9; k++) { const o = op[k % 3]; if (o) ultima = monta(o.ax, o.ay, o.f); else { const i = alvos[Math.floor(sorte() * alvos.length)], [x, y] = b[i], dx = x - branca[0], dy = y - branca[1], d = Math.sqrt(dx * dx + dy * dy) || 1; ultima = monta(dx / d, dy / d, 45 + sorte() * 25); } const r = joga(e, ultima); if (r.k === 6 || r.k === 4 || r.k === 5 || !r.k) break; }
    return ultima;
  }
  const regras = { arruma, escreve, le, tacada, passo, joga, novo, doPc, restam, grupo, tipo, cabe, mesaDe, R, Q };

  /* ---------- jogo ---------- */
  const CORES = ['#fffaf0', '#f2b13c', '#3d68b2', '#d8453a', '#7c58ab', '#ee8434', '#3f9a5a', '#8e2f3c', '#23262e', '#f2b13c', '#3d68b2', '#d8453a', '#7c58ab', '#ee8434', '#3f9a5a', '#8e2f3c'];
  function criar(amb) {
    const { som } = amb, G = new Grupo(amb.eu, 2); let e = novo(), v = e, ult = null, lado = 0, rola = null, dx = 1, dy = 0, forca = 0, medindo = false, ef = 0, rel = 0, espera = 0, dedo = null, gira = 0, contado = false, faixa = null, plano = null, some = [], T0 = null;
    const PC = { id: 'pc', nome: 'Computador', pc: true };
    const outro = () => G.outros()[0], zera = () => { e = v = novo(); ult = null; lado = 0; rola = null; dx = 1; dy = 0; forca = 0; medindo = false; ef = 0; espera = 0; contado = false; faixa = null; plano = null; some = []; dedo = null; };
    const meu = () => e.n ? lado : Math.max(0, G.membros().findIndex(m => m.eu)), quem = z => z === meu() ? { nome: amb.eu.nome, eu: true } : outro() || PC, minha = () => !rola && !e.f && e.z === meu();
    function comeca(t, depois) { rola = { s: tacada(e.b, t), depois, resta: 0, z: e.z, t }; lado = meu(); v = e; e = depois; medindo = false; forca = 0; plano = null; som.nota(210, .05, 'triangle', .09); som.chiado(.04, 2200, .06); }
    function taca(f) { if (!minha()) return; const b = e.b[0], t = [Math.round(b[0] * Q), Math.round(b[1] * Q), Math.round(dx * 1e4), Math.round(dy * 1e4), Math.round(num(f, .03, 1) * 100), ef]; ult = t; comeca(t, joga(e, t)); ef = 0; }
    const FRASES = ['', 'A branca caiu!', 'Não acertou nenhuma', 'Bola errada primeiro', 'Encaçapou!', '', 'Bola 8! Vitória!', 'A 8 caiu fora de hora'];
    function parou() {
      const r = rola; rola = null; v = e; espera = 0; const k = e.k, eu = r.z === lado; faixa = k ? { s: k === 5 ? (grupo(e, r.z) === 1 ? 'Lisas para ' : 'Listradas para ') + (eu ? 'você' : quem(r.z).nome) : FRASES[k], bom: k > 3 && k < 7, t: 0 } : null;
      if (k === 4 || k === 5) som.nota(660, .1, 'square', .04); else if (k && k < 4) som.nota(170, .25, 'sawtooth', .04);
      const w = e.b[0]; let alvo = null, m = 1e9; if (e.z === lado && !e.f) { const g = grupo(e, lado), so8 = g && !restam(e.b, g); e.b.forEach((p, i) => { if (!i || !p || (so8 ? i !== 8 : g ? tipo(i) !== g : i === 8)) return; const d = (p[0] - w[0]) ** 2 + (p[1] - w[1]) ** 2; if (d < m) { m = d; alvo = p; } }); if (alvo) mira(alvo[0], alvo[1]); }
      if (e.f && !contado) { contado = true; const venci = e.f - 1 === lado, n = amb.ler('sinuca', 0) + (venci ? 1 : 0); if (venci) { amb.guardar('sinuca', n); som.festa(); amb.avisar(`${amb.eu.nome} ganhou na sinuca!`); } amb.resultado({ jogo: 'sinuca', gente: !outro()?.pc && !!outro(), venceu: venci, pontos: venci ? 1 : 0, texto: venci ? `${amb.eu.nome} ganhou uma partida de sinuca` : `${amb.eu.nome} jogou uma partida de sinuca` }); }
    }
    function mira(x, y) { const w = e.b[0], a = x - w[0], b = y - w[1], d = Math.sqrt(a * a + b * b); if (d > 1) { dx = a / d; dy = b / d; } }
    function roda(r) { const c = Math.cos(r), s = Math.sin(r), a = dx * c - dy * s; dy = dx * s + dy * c; dx = a; }
    function dosOutros() {
      const o = outro(); if (!o || o.j.n <= e.n) return false; const j = o.j; if (!e.n) lado = 1 - j.e; const d = { n: j.n, z: j.z, gr: j.gr, f: j.f, m: j.m, k: j.k, b: j.b };
      if (j.n === e.n + 1 && j.t && e.z !== meu()) { const l = lado; comeca(j.t, d); lado = l; if (d.n === 1) lado = 1 - j.e; } else { e = v = d; lado = 1 - j.e; if (e.f) contado = true; } return true;
    }
    const move = (x, y) => { e = v = { ...e, b: e.b.map((p, i) => i ? p : [q(x), q(y)]) }; };
    const solta = () => { if (medindo && medindo !== 'puxa') taca(forca); };
    const jogo = {
      titulo: 'Sinuca. Toque no pano para mirar e puxe a barra de força para dar a tacada.',
      estado: () => ({ g: G.g, i: G.i, ab: e.n ? 0 : 1, lv: e.n ? 0 : 1, e: meu(), n: e.n, z: e.z, gr: e.gr, f: e.f, m: e.m, k: e.k, b: escreve((e.m && !rola ? { b: T0 || e.b } : e).b), t: ult }),
      vale(j) {
        const b = le(j.b), t = j.t; if (!b || !int(j.n, 0, 999) || !int(j.z, 0, 1) || !int(j.e, 0, 1) || !int(j.gr, 0, 2) || !int(j.f, 0, 2) || !int(j.m, 0, 1) || !int(j.k, 0, 7)) return null;
        const ok = Array.isArray(t) && t.length === 6 && int(t[0], 0, L * Q) && int(t[1], 0, H * Q) && int(t[2], -11000, 11000) && int(t[3], -11000, 11000) && int(t[4], 0, 100) && int(t[5], -1, 1);
        return { g: j.g, i: j.i, ab: j.ab ? 1 : 0, lv: j.lv ? 1 : 0, e: j.e, n: j.n, z: j.z, gr: j.gr, f: j.f, m: j.m, k: j.k, b, t: ok ? t : null };
      },
      chega(id, p) { G.por(id, p); if (G.ajeitar(!e.n)) zera(); }, sai(id) { G.tira(id); },
      passo(dt) {
        rel += dt; if (faixa && (faixa.t += dt) > 2.2) faixa = null; some = some.filter(p => (p.t += dt) < .35);
        if (rola) {
          if (rola.espera === undefined) rola.espera = rola.z === lado ? 0 : .55; if (rola.espera > 0) { rola.espera -= dt; return; } rola.resta = Math.min(.12, rola.resta + dt); const s = rola.s; let c = 0, tb = 0;
          while (rola.resta > DT && s.vivo) { rola.resta -= DT; const antes = s.buraco ? null : s.b; s.tabela = 0; passo(s); c = Math.max(c, s.bateu); tb = Math.max(tb, s.tabela); if (s.buraco) { (antes || []).filter(p => p.fora).forEach(p => some.push({ ...p, t: 0 })); som.nota(150, .14, 'sine', .12, 0, 70); som.chiado(.12, 500, .06, .04); } }
          if (c > 6) { som.nota(1500 + Math.random() * 300, .03, 'triangle', Math.min(.1, .015 + c * .0006)); som.chiado(.02, 3200, Math.min(.08, c * .0005)); } if (tb > 25) som.nota(120, .05, 'sine', Math.min(.08, tb * .0005)); if (!s.vivo) parou(); return;
        }
        if (dosOutros() || e.f) return; if (e.z !== meu()) {
          if (outro()) return; espera += dt; if (!plano && espera > .3) { if (e.m) move(...vaga(e.b, 50, 50)); plano = doPc(e, Math.random); const d = Math.sqrt(plano[2] ** 2 + plano[3] ** 2); dx = plano[2] / d; dy = plano[3] / d; } if (plano && espera > 1.4) { const t = plano; ult = null; comeca(t, joga(e, t)); rola.espera = 0; } return;
        }
        if (gira) roda(gira * dt * .22); if (medindo && medindo !== 'puxa') { forca = .5 - .5 * Math.cos((rel - medindo) * 2.4); }
      },
      aviso() {
        if (e.f && !rola) return e.f - 1 === lado ? `Você ganhou! ${amb.ler('sinuca', 0)} ${amb.ler('sinuca', 0) === 1 ? 'vitória' : 'vitórias'} até agora.` : `${quem(1 - lado).nome} ganhou essa. Revanche?`; const z = (rola ? v : e).z, p = z === (rola ? lado : meu());
        if (rola) return p ? 'Sua tacada…' : `Tacada de ${quem(1 - lado).nome}.`.replace('de Computador', 'do computador'); if (!p) return `Vez de ${quem(1 - meu()).nome}.`.replace('de Computador', 'do computador');
        const g = grupo(e, z), n = g && restam(e.b, g); return (e.m ? 'Bola na mão: arraste a branca para onde quiser. ' : '') + (!e.n ? 'Você abre o jogo. ' : !g ? 'Mesa aberta: a primeira que cair escolhe o seu grupo. ' : !n ? 'Só falta a bola 8! ' : g === 1 ? 'As suas são as lisas. ' : 'As suas são as listradas. ') + 'Toque no pano para mirar e puxe a barra para tacar.';
      },
      botoes() {
        if (e.f && !rola) return [{ id: 'nova', texto: 'Jogar de novo', forte: 1 }]; const b = []; if (minha()) b.push({ id: 'vai', texto: medindo ? 'Soltar!' : 'Tacar', forte: 1 }, { id: 'e', texto: '◀', nome: 'Mirar um pouco para a esquerda' }, { id: 'd', texto: '▶', nome: 'Mirar um pouco para a direita' }, { id: 'ef', texto: 'Efeito: ' + ['volta', 'normal', 'segue'][ef + 1] });
        const f = [...G.pares.values()].find(p => p.j.g !== G.g && p.j.ab && !G.cheio(p.j.g)); if (f && !outro() && !rola) b.push({ id: 'com:' + f.j.g, texto: 'Jogar com ' + f.nome }); return b;
      },
      acao(id) {
        if (id === 'nova') { G.nova(); zera(); G.ajeitar(true); } else if (id.startsWith('com:')) { const g = id.slice(4); if (G.de(g).length && !G.cheio(g)) { zera(); G.entrar(g); } } else if (!minha()) return;
        else if (id === 'vai') { if (medindo) solta(); else { medindo = rel || .001; som.nota(330, .06); } } else if (id === 'ef') ef = ef === 0 ? -1 : ef < 0 ? 1 : 0; else if (id === 'e' || id === 'd') roda(id === 'e' ? -.012 : .012);
      },
      aperta(x, y, id) {
        if (!minha() || !tl || dedo) return; const [a, b] = tl.para(x, y), w = e.b[0], perto = tl.toque; if (tl.naBarra(x, y)) { medindo = 'puxa'; forca = 0; dedo = { id, m: 'forca', y }; return; }
        if (medindo) return solta(); if (e.m && (a - w[0]) ** 2 + (b - w[1]) ** 2 < perto * perto) { dedo = { id, m: 'branca' }; T0 = e.b; return; } dedo = { id, m: 'mira' }; mira(a, b);
      },
      move(x, y, id, on) {
        if (!dedo || dedo.id !== id || !on || !minha()) return; if (dedo.m === 'forca') { forca = num((y - dedo.y) / tl.barraH / .8 * tl.pp, 0, 1); return; } const [a, b] = tl.para(x, y);
        if (dedo.m === 'branca') { const u = num(a, R, L - R), w = num(b, R, H - R); if (cabe(e.b, u, w)) move(u, w); } else mira(a, b);
      },
      solta(x, y, id, cancelou) { const d = dedo; if (!d || d.id !== id) return; dedo = null; T0 = null; if (d.m === 'forca') { const f = forca; medindo = false; forca = 0; if (!cancelou && f > .04) taca(f); } },
      tecla(c, on, rep) {
        if (c === 'ArrowLeft' || c === 'ArrowRight') { const d = c === 'ArrowLeft' ? -1 : 1; gira = on ? d : gira === d ? 0 : gira; if (on && !rep) roda(d * .004); return true; } if (c === 'ArrowUp' || c === 'ArrowDown') { gira = on ? (c === 'ArrowUp' ? -6 : 6) : 0; return true; }
        if (c === 'Space' || c === 'Enter') { if (on && !rep) this.acao(e.f && !rola ? 'nova' : 'vai'); return true; } if (c === 'KeyE') { if (on && !rep) this.acao('ef'); return true; } return false;
      },
      larga() { gira = 0; }, pintar
    };
    Object.defineProperty(jogo, 'dados', { get: () => ({ e, lado, rola: !!rola, meu: meu(), tl, dx, dy, outro: outro()?.nome }) });

    /* ---------- desenho: pixels mais finos que os do Arcade, porque a bola é pequena ---------- */
    let tl = null, fundo = null, fk = '';
    function bola(t, i, x, y, r) {
      const c = CORES[i], P = '#fffaf0'; t.disco(x + r * .25, y + r * .45, r, r * .9, 'rgba(12,40,30,.4)'); t.disco(x, y, r + .9, r + .9, INK); if (i > 8) { t.disco(x, y, r, r, P); for (let k = Math.round(y - r * .5); k < Math.round(y + r * .5); k++) { const u = (k + .5 - y) / r, w = r * Math.sqrt(Math.max(0, 1 - u * u)); t.px(x - w, k, w * 2, 1, c); } } else { t.disco(x, y, r, r, i ? mistura(c, '#000000', .16) : '#d8d0c0'); t.disco(x - r * .12, y - r * .14, r * .84, r * .84, c); }
      if (i === 8) t.disco(x + r * .1, y + r * .12, r * .42, r * .42, P); t.disco(x - r * .38, y - r * .42, Math.max(.8, r * .22), Math.max(.8, r * .2), '#ffffff');
    }
    function pintar(t0) {
      const d = devicePixelRatio || 1, css = Math.min(t0.W, t0.H) * t0.k, p = Math.max(1, Math.round((css < 560 ? 1 : 1.5) * d)) / d, m = t0.k / p, g = t0.g; g.save(); g.scale(1 / m, 1 / m); const t = new Pincel(g, Math.ceil(t0.W * m), Math.ceil(t0.H * m), p), W = t.W, HH = t.H, pe = HH > W, topo = 34 / p, barra = 40 / p, borda = 8;
      const s = Math.min((W - barra - 22 / p) / ((pe ? H : L) + borda * 2), (HH - topo - 6 / p) / ((pe ? L : H) + borda * 2)), lw = (pe ? H : L) * s, lh = (pe ? L : H) * s, ox = Math.round((W - barra - lw) / 2), oy = Math.round(topo + (HH - topo - lh) / 2), em = (x, y) => pe ? [ox + y * s, oy + (L - x) * s] : [ox + x * s, oy + y * s];
      const bx = ox + lw + borda * s + 10 / p, bh = Math.min(lh, 300 / p), by = oy + (lh - bh) / 2, bw = 18 / p; tl = { para: (x, y) => { x *= m; y *= m; return pe ? [L - (y - oy) / s, (x - ox) / s] : [(x - ox) / s, (y - oy) / s]; }, naBarra: (x, y) => x * m > bx - 8 / p && y * m > by - 20 / p && y * m < by + bh + 20 / p, barraH: bh, pp: m, toque: Math.max(8, 24 / p / s), de: (x, y) => em(x, y).map(v => v / m), barra: [(bx + bw / 2) / m, (by + 8 / p) / m, bh / m] };
      const chave = [W, HH, p, pe].join(); if (fk !== chave) { fk = chave; fundo = document.createElement('canvas'); fundo.width = W; fundo.height = HH; const f = new Pincel(fundo.getContext('2d'), W, HH, p); mesa(f, W, HH, pe, s, ox, oy, lw, lh, em, borda); } g.imageSmoothingEnabled = false; g.drawImage(fundo, 0, 0);
      const r = R * s, B = rola ? rola.s.b : v.b.map((q, i) => q && { i, x: q[0], y: q[1] }).filter(Boolean), at = !rola || rola.espera > 0, z = (rola ? v : e).z, mim = z === (rola ? lado : meu());
      if (at && !e.f && (mim || plano || rola)) taco(t, B, r, s, em, mim, rola ? [rola.s.ux, rola.s.uy] : [dx, dy]);
      for (const q of some) { const [x, y] = em(q.x, q.y); bola(t, q.i, x, y, r * (1 - q.t * 2)); } for (const q of B) { const [x, y] = em(q.x, q.y); bola(t, q.i, x, y, r); }
      if (at && e.m && mim && !e.f && !rola) { const [x, y] = em(...e.b[0]), u = r * (1.8 + Math.sin(rel * 5) * .25); for (let a = 0; a < 12; a++) t.px(x + Math.cos(a * Math.PI / 6 + rel) * u - 1, y + Math.sin(a * Math.PI / 6 + rel) * u - 1, 2, 2, OURO); }
      // barra de força: puxar para baixo
      const f = medindo ? forca : 0; t.caixa(bx - 2 / p, by - 2 / p, bw + 4 / p, bh + 4 / p, '#17121f'); for (let i = 0; i < bh; i++) { const u = i / bh; t.px(bx, by + i, bw, 1, u <= f ? u > .8 ? '#cf4632' : u > .4 ? OURO : '#4f9e5e' : '#2b2640'); } const my = by + f * (bh - 16 / p); t.caixa(bx - 4 / p, my, bw + 8 / p, 16 / p, mim && at && !e.f ? OURO : '#8d86a0'); if (mim && at && !e.f && !medindo) for (let k = 0; k < 3; k++) { const y = by + (26 + k * 13 + rel * 14 % 13) / p; for (let j = 0; j < 4; j++) t.px(bx + bw / 2 - (4 - j) / p, y + j / p, (8 - j * 2) / p, 1 / p, '#6d6488'); }
      placar(t, W, topo, p, z);
      if (faixa) { const a = Math.min(1, faixa.t * 5); t.etiqueta(faixa.s, ox + lw / 2, oy + lh * .5 - (1 - a) * 12, { tam: 22, titulo: true, fundo: faixa.bom ? OURO : PAPEL }); } g.restore();
    }
    function mesa(t, W, HH, pe, s, ox, oy, lw, lh, em, bo) {
      t.px(0, 0, W, HH, '#2a2440'); for (let y = 0; y < HH; y += 12) for (let x = y / 12 % 2 * 12; x < W; x += 24) t.px(x, y, 12, 12, '#2f2849'); const b = bo * s; t.px(ox - b + 3, oy - b + 5, lw + b * 2, lh + b * 2, 'rgba(10,8,20,.45)');
      t.px(ox - b - 1, oy - b - 1, lw + b * 2 + 2, lh + b * 2 + 2, INK); t.px(ox - b, oy - b, lw + b * 2, lh + b * 2, '#6d3a24'); t.px(ox - b, oy - b, lw + b * 2, Math.max(1, s), '#a35d38'); t.px(ox - b, oy - b, Math.max(1, s), lh + b * 2, '#8a4a2e'); for (let i = 0; i < lh + b * 2; i += 5) t.px(ox - b + 2, oy - b + i + 2, b * .6, 1, '#7a432b');
      const c = 3.1 * s; t.px(ox - c - 1, oy - c - 1, lw + 2 * c + 2, lh + 2 * c + 2, INK); t.px(ox - c, oy - c, lw + 2 * c, lh + 2 * c, '#1f6b4c'); t.px(ox, oy, lw, lh, '#2f8a63'); for (let i = 0; i < lw * lh / 90; i++) t.px(ox + i * 97.3 % lw, oy + i * 53.7 % lh, 1, 1, i % 2 ? '#338f68' : '#2b825c'); t.px(ox, oy, lw, Math.max(1, s * .9), '#256f50'); t.px(ox, oy, Math.max(1, s * .9), lh, '#287655');
      const [ax, ay] = em(50, 0), [zx, zy] = em(50, 100); pe ? t.px(ax, ay, zx - ax, 1, '#5fae8a') : t.px(ax, ay, 1, zy - ay, '#5fae8a'); { const [x, y] = em(146, 50); t.disco(x, y, 1.5, 1.5, '#5fae8a'); }
      for (const k of [25, 50, 75, 125, 150, 175]) for (const y of [-5.6, 105.6]) { const [a, d] = em(k, y); t.disco(a, d, Math.max(1, s * .7), Math.max(1, s * .7), '#ffe9a8'); } for (const k of [25, 50, 75]) for (const x of [-5.6, 205.6]) { const [a, d] = em(x, k); t.disco(a, d, Math.max(1, s * .7), Math.max(1, s * .7), '#ffe9a8'); }
      for (const [x, y, q] of BOCAS) { const [a, d] = em(x, y), n = (q > 6 ? 5.2 : 4.6) * s; t.disco(a, d, n + s * .9, n + s * .9, '#c79a3e'); t.disco(a, d, n + 1, n + 1, INK); t.disco(a, d, n, n, '#0d0a13'); }
    }
    function taco(t, B, r, s, em, mim, [ux, uy]) {
      const w = B.find(q => q.i === 0); if (!w) return; let d = 400, alvo = null; for (const q of B) { if (!q.i) continue; const a = q.x - w.x, b = q.y - w.y, pr = a * ux + b * uy, l2 = a * a + b * b - pr * pr; if (pr <= 0 || l2 >= 4 * R * R) continue; const c = pr - Math.sqrt(4 * R * R - l2); if (c < d) { d = Math.max(0, c); alvo = q; } }
      const lim = (p, u, a, b) => u > 1e-6 ? (b - p) / u : u < -1e-6 ? (a - p) / u : 1e9, par = Math.min(lim(w.x, ux, R, L - R), lim(w.y, uy, R, H - R)); if (par < d) { d = Math.max(0, par); alvo = null; }
      if (mim) {
        const n = d * s / 6; for (let i = 1; i < n; i++) { const [x, y] = em(w.x + ux * i * 6 / s, w.y + uy * i * 6 / s); if (i * 6 > r * 1.4) t.px(x - 1, y - 1, 2, 2, '#fff3c9'); } const gx = w.x + ux * d, gy = w.y + uy * d, [a, b] = em(gx, gy); for (let k = 0; k < 20; k++) t.px(a + Math.cos(k * Math.PI / 10) * r - .5, b + Math.sin(k * Math.PI / 10) * r - .5, 1.5, 1.5, '#fffaf0');
        if (alvo) { const ex = (alvo.x - gx) / (2 * R), ey = (alvo.y - gy) / (2 * R); for (let i = 1; i < 7; i++) { const [x, y] = em(alvo.x + ex * (R + i * 2.6), alvo.y + ey * (R + i * 2.6)); t.px(x - 1, y - 1, 2, 2, OURO); } }
      }
      const f = R + 2 + (mim ? forca * 26 : 3 + Math.sin(rel * 5) * 2), P = (k, o) => em(w.x - ux * k - uy * o, w.y - uy * k + ux * o), haste = (a, b, wa, wb, c) => t.forma([P(a, wa), P(b, wb), P(b, -wb), P(a, -wa)], c); haste(f - .6, f + 86, 1.15, 2.1, INK); haste(f, f + 2, .6, .65, '#7ed0f0'); haste(f + 2, f + 5, .65, .7, '#fffaf0'); haste(f + 5, f + 54, .7, 1.25, '#e0b878'); haste(f + 54, f + 85, 1.25, 1.6, mim ? '#8e2f3c' : '#39425c'); haste(f + 57, f + 59, 1.3, 1.35, OURO);
    }
    function placar(t, W, topo, p, z) {
      const lg = Math.min(W / 2 - 5 / p, 300 / p), y = 3 / p, h = topo - 8 / p; [0, 1].forEach(k => {
        const eu = !k, i = eu ? (rola ? lado : meu()) : 1 - (rola ? lado : meu()), x = eu ? W / 2 - lg - 2 / p : W / 2 + 2 / p, on = !e.f && z === i, g = grupo(v, i); t.caixa(x, y, lg, h, on ? '#ffe7b3' : PAPEL); if (on) t.px(x + 2 / p, y + h - 5 / p, lg - 4 / p, 3 / p, OURO);
        const nome = eu ? 'Você' : quem(i).nome, bola2 = 5 / p, passo = 12.5 / p; t.texto(nome, x + 7 * 1 / p, y + h / 2, { tam: 13, max: lg - (g ? 100 : 60) / p }); if (!g) { t.texto('aberto', x + lg - 7 / p, y + h / 2, { tam: 12, lado: 'right', cor: '#6b6478' }); return; }
        const l = v.b.map((q, n) => n).filter(n => v.b[n] && tipo(n) === g); if (!l.length) l.push(8); l.forEach((n, j) => bola(t, n, x + lg - 9 / p - j * passo, y + h / 2 - 1 / p, bola2));
      });
    }
    return jogo;
  }
  return { criar, regras };
};
Sinuca.mesa = () => Arcade.mesa('sinuca', 'Sinuca', a => Sinuca(Arcade).criar(a), r => r.pontos ? 8 : 2);
if (typeof module !== 'undefined') module.exports = Sinuca;
