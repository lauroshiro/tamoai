/* The arrival: whoever plays for the first time gets off a bus at the terminal, in front of the square (island 2), with a suitcase.
   The bus waits while the person makes the character, then goes away up the avenue. Only the person who arrives sees it.
     Chegada.PONTO        tiles where people get off, in the grid
     Chegada.espera()     the bus is at the stop
     Chegada.parte()      it closes the door and leaves
     Chegada.coisas(n)    what to draw on island n, in the shape of the `coisas` of a place */
const Chegada = (() => {
  const { I, P, art, dim, INK } = Casa.kit, UP = Casa.UP, AZUL = '#2f7f8f', CREME = '#f7ecd0', PONTO = [[12, 11], [13, 11], [12, 12], [13, 12], [13, 10]].map(([x, y]) => [x + 2 * UP, y]);
  const lado = porta => art(96, 40, r => { // the side with the door; porta = where it is, in px
    r(0, 0, 96, 40, AZUL); r(0, 0, 96, 3, CREME); r(0, 24, 96, 4, CREME); r(0, 37, 96, 3, INK); [4, 20, 36, 52, 68, 82].forEach(x => { if (Math.abs(x - porta) < 8) return; r(x, 7, 12, 13, INK); r(x + 1, 8, 10, 11, '#a9dfe9'); r(x + 2, 9, 2, 7, '#e9fafc'); });
    r(porta - 1, 6, 14, 32, INK); r(porta, 7, 6, 30, '#6fb2c0'); r(porta + 6, 7, 6, 30, '#8fd0da'); [12, 78].forEach(x => { r(x - 6, 31, 13, 9, INK); r(x - 3, 33, 7, 7, '#a5a9ae'); }); });
  const ponta = frente => art(38, 40, r => { r(0, 0, 38, 40, AZUL); r(0, 0, 38, 3, CREME); r(4, 10, 30, 15, INK); r(5, 11, 28, 13, '#a9dfe9'); r(8, 12, 3, 9, '#e9fafc'); r(0, 27, 38, 3, CREME); r(0, 37, 38, 3, INK); [3, 30].forEach(x => r(x, 31, 5, 4, frente ? '#ffe9a8' : '#e2453a')); if (frente) { r(5, 4, 28, 5, INK); Casa.kit.escreve(r, 'TAMOAI', 7, 4, 1, '#ffd35c'); } else r(13, 31, 12, 4, '#fffaf0'); });
  // two drawings are enough: going up the screen to the right (north) and down to the right (east)
  const onibus = { n: I('chegaN', 0, 0, 3, 6, () => [P([.2, 0, 0, 2.4, 6, 50], p => { p.box(.2, 0, 4, 2.4, 6, 42, AZUL, CREME); p.decal([2.61, 0, 46], 'x', lado(26)); p.decal([.2, 6.01, 46], 'y', ponta(false)); p.box(.8, 1, 46, 1.2, 1.2, 4, '#d8cdb4', '#efe6d6'); p.box(.8, 3.6, 46, 1.2, 1.2, 4, '#d8cdb4', '#efe6d6'); })]),
    e: I('chegaE', 0, 0, 6, 3, () => [P([0, .2, 0, 6, 2.4, 50], p => { p.box(0, .2, 4, 6, 2.4, 42, AZUL, CREME); p.decal([0, 2.61, 46], 'y', lado(26)); p.decal([6.01, .2, 46], 'x', ponta(true)); p.box(1, .8, 46, 1.2, 1.2, 4, '#d8cdb4', '#efe6d6'); p.box(3.6, .8, 46, 1.2, 1.2, 4, '#d8cdb4', '#efe6d6'); })]) };
  const mala = I('chegaMala', 0, 0, 1, 1, () => [P([.2, .2, 0, .6, .6, 18], p => { p.box(.2, .3, 1, .6, .35, 12, '#a8573f', '#c9785a'); p.box(.3, .29, 1, .07, .37, 12.3, '#e8b53a'); p.box(.62, .29, 1, .07, .37, 12.3, '#e8b53a'); const [a, b] = p.pt(.5, .48, 13); p.px(a - 3, b - 4, 7, 1, INK); p.px(a - 3, b - 4, 1, 4, INK); p.px(a + 3, b - 4, 1, 4, INK); })]);
  // drawn from the middle of the thing
  const pinta = (it, w, d) => (g, X, Y) => { const [a, b] = Casa.toScreen(w / 2, d / 2); Casa.itemSprites(it, false, 0).forEach(s => { Casa.place(s); g.drawImage(s.img, Math.round(X + s.sx - a), Math.round(Y + s.sy - b)); }); };
  // the way out: north along the bay, east to the street, north again to the avenue
  const RUMO = [[10, 9.6], [10, 2.6], [19.5, 2.6], [19.5, -13]], TRECHOS = RUMO.slice(1).map((q, i) => [RUMO[i], q, Math.hypot(q[0] - RUMO[i][0], q[1] - RUMO[i][1])]), TOTAL = TRECHOS.reduce((a, t) => a + t[2], 0);
  let la = false, saiu = 0, malaAte = 0;
  const onde = agora => { if (!saiu) return [...RUMO[0], 'n', 1]; const t = Math.max(0, (agora - saiu) / 1000 - .8), s = t < 2.5 ? 1.1 * t * t : 6.875 + (t - 2.5) * 5.5; if (s > TOTAL) return null; let q = s; for (const [[a, b], [c, d], l] of TRECHOS) { if (q <= l) return [a + (c - a) * q / l, b + (d - b) * q / l, c > a ? 'e' : 'n', Math.min(1, (TOTAL - s) / 4)]; q -= l; } return null; };
  return {
    PONTO, espera() { la = true; saiu = 0; malaAte = Infinity; }, parte() { if (!la || saiu) return; saiu = performance.now(); malaAte = saiu + 45000; },
    coisas(n) {
      if (n !== 2 || !la) return []; const agora = performance.now(), l = [], q = onde(agora);
      if (q) { const [x, y, d, a] = q, w = d === 'n' ? 3 : 6, e = 9 - w; l.push({ x, y, w: w - .7, d: e - .5, h: 50, r: 110, a, pinta: pinta(onibus[d], w, e) }); }
      if (agora < malaAte) l.push({ x: 14.3, y: 11.4, w: .5, d: .4, h: 14, r: 24, pinta: pinta(mala, 1, 1) }); if (!q && agora >= malaAte) la = false; return l;
    }
  };
})();
