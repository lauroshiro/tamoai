/* Pintas: put moles on a character's face, on a close-up seen from the front.
   Pintas.monta(place, { ler, mudar }) builds the panel inside "place".
     ler()          returns the look being edited
     mudar(pintas)  receives the new list, in the format of look.pintas
   It returns { desenha } to call when the look changes elsewhere.
   A tap adds a mole or takes away the one under the finger. Only spots that show can be tapped, so nothing is placed under hair or glasses. */
window.Pintas = (() => {
  const LADO = 60, MAX = 30, FOLGA = 3;
  const retrato = (L, pintas) => { const c = document.createElement('canvas'); c.width = LADO; c.height = 90; Avatar.draw(c.getContext('2d', { willReadFrequently: true }), { ...L, pintas }, { x: 30, y: 78, dir: 's', pose: 'stand' }); return c; };
  const pontos = c => new Uint32Array(c.getContext('2d').getImageData(0, 0, LADO, 90).data.buffer);
  // where each spot of the face lands on the drawing: found by drawing one mole at a time and looking at what changed
  function mapa(L) {
    const liso = pontos(retrato(L, [])), m = new Map();
    for (let l = -5; l <= 6; l++) for (let c = -6; c <= 5; c++) { const p = pontos(retrato(L, [[c, l, 1]])), i = p.findIndex((v, k) => v !== liso[k]); if (i >= 0 && !m.has(i)) m.set(i, [c, l]); }
    return m;
  }
  function monta(lugar, { ler, mudar }) {
    let tam = 1, m = null, chave = '', x0 = 0, y0 = 0, n = 20;
    const cria = (tag, pai, txt) => { const x = document.createElement(tag); if (txt) x.textContent = txt; pai.append(x); return x; };
    const tela = cria('canvas', lugar), linha = cria('div', lugar), aviso = cria('p', lugar);
    tela.className = 'pintas-rosto'; tela.setAttribute('role', 'img'); tela.setAttribute('aria-label', 'Rosto de perto. Toque para pôr ou tirar uma pinta.'); linha.className = 'fila'; aviso.setAttribute('role', 'status');
    const tams = [[1, 'Pequena (S)'], [2, 'Média (M)']].map(([t, nome]) => { const b = cria('button', linha, nome); b.type = 'button'; b.onclick = () => { tam = t; desenha(); }; return [t, b]; });
    const limpa = cria('button', linha, 'Tirar todas'); limpa.type = 'button'; limpa.onclick = () => { mudar([]); desenha(); };
    function desenha() {
      const L = Avatar.clean(ler()), k = JSON.stringify({ ...L, pintas: 0, name: 0 });
      if (k !== chave) {
        chave = k; m = mapa(L); const xs = [...m.keys()].map(i => i % LADO), ys = [...m.keys()].map(i => Math.floor(i / LADO));
        if (xs.length) { const a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys), d = Math.max(...ys); n = Math.max(b - a, d - c) + 1 + FOLGA * 2; x0 = Math.round((a + b + 1 - n) / 2); y0 = Math.round((c + d + 1 - n) / 2); }
        tela.width = tela.height = n;
      }
      const g = tela.getContext('2d'); g.fillStyle = '#8fb879'; g.fillRect(0, 0, n, n); g.drawImage(retrato(L, L.pintas), -x0, -y0);
      for (const [t, b] of tams) b.setAttribute('aria-pressed', t === tam);
      limpa.disabled = !L.pintas.length;
      aviso.textContent = L.pintas.length >= MAX ? `São ${MAX} pintas, o máximo. Toque em uma para tirar.` : L.pintas.length ? `${L.pintas.length} ${L.pintas.length === 1 ? 'pinta' : 'pintas'}. Toque em uma para tirar.` : 'Toque no rosto para pôr uma pinta.';
    }
    tela.onclick = ev => {
      const r = tela.getBoundingClientRect(), px = (ev.clientX - r.left) / r.width * n + x0, py = (ev.clientY - r.top) / r.height * n + y0, L = Avatar.clean(ler()), onde = new Map([...m].map(([i, q]) => [q.join(), i]));
      const longe = i => Math.hypot(i % LADO + .5 - px, Math.floor(i / LADO) + .5 - py);
      // a mole already there comes first; the medium one is two dots wide
      const ja = L.pintas.findIndex(([c, l, t]) => { const i = onde.get([c, l].join()); return i !== undefined && (longe(i) < .8 || (t === 2 && longe(i + (c < 0 ? 1 : -1)) < .8)); });
      if (ja >= 0) { mudar(L.pintas.filter((_, i) => i !== ja)); return desenha(); }
      let alvo = null, d = 1.3; for (const [i, q] of m) { const e = longe(i); if (e < d) { d = e; alvo = q; } }
      if (alvo && L.pintas.length < MAX) { mudar([...L.pintas, [...alvo, tam]]); desenha(); }
    };
    return { desenha };
  }
  return { monta };
})();
