// A área kids do Royal Parc (ilha 95), em um andar só dela: piscina de bolinhas, escorregador, amarelinha e brinquedos. Sobe-se pelo elevador do saguão.
{
  const n = 95, UP = Casa.UP, { I, P, plant, ponha, muro, lit } = Casa.kit, BOLAS = [9, 6, 15, 11], CORES = ['#e2453a', '#ffd35c', '#4f9e5e', '#3d8fd0', '#e27ba8', '#fffaf0'];
  const escorrega = I('kdEscorrega', 2, 4, 3, 1, () => [P([0, .1, 0, 3, .8, 40], p => Coisas.em(p, 'escorrega'))], { label: 'Escorregador', verb: 'Escorregar', slide: [[2.1, 4], [5, 4]], use: [[1, 4, 'px']] });
  const borda = (id, x, y, w, d) => I(id, x, y, w, d, () => [P([0, 0, 0, w, d, 12], p => { const X = w > d, m = X ? w : d; for (let i = 0; i < m; i++) X ? p.box(i, .55, 0, 1, .4, 10, CORES[i % 4], lit(CORES[i % 4], .3)) : p.box(.55, i, 0, .4, 1, 10, CORES[(i + 1) % 4], lit(CORES[(i + 1) % 4], .3)); })], { noShadow: true });
  const brinquedos = [['fogaozinho', 1, 0], ['lousinha', 4, 0], ['mesaBl', 11, 1], ['foguete', 14, 1], ['pianinho', 1, 7]].filter(([m]) => Moveis.CAT[m]).map(([m, x, y], i) => { const o = Moveis.cria(m, 'kdB' + i, x, y, 0); delete o.movel; return o; });
  const amarelinha = I('kdPula', 2, 10, 6, 1, () => [], { label: 'Amarelinha', verb: 'Pular', noSolid: true, noShadow: true, brinca: ['Um, dois, três… pisei na linha!', 'Do inferno ao céu sem cair!', 'Joguei a pedrinha no sete.'], use: [[1, 10, 'px']] });
  const PULA = { 2: '#e2453a', 3: '#f2b13c', 4: '#4f9e5e', 5: '#3d8fd0', 6: '#7c5a8f', 7: '#e27ba8' };
  const piso = (x, y) => {
    const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b;
    if (x >= BOLAS[0] && x < BOLAS[2] && y >= BOLAS[1] && y < BOLAS[3]) { const i = Math.floor(x * 4), j = Math.floor(y * 4), p = x * 4 - i - .5, q = y * 4 - j - .5; return Math.hypot(p, q) > .5 ? '#a8462f' : Math.hypot(p + .15, q + .15) < .15 ? '#ffffff' : CORES[(i * 7 + j * 3) % 5]; }
    if (b === 10 && PULA[a]) return u < .08 || v < .08 || u > .92 || v > .92 ? '#fffaf0' : PULA[a]; if (Math.hypot(x - 5.5, y - 6.5) < 1.6 && y < 7) return '#fff1c4';
    return ['#f7d7a8', '#f5c4c4', '#c4e0c0', '#c0d8ee'][((a >> 1) + (b >> 1) * 3) % 4];
  };
  const mural = (r, w, h) => { // sky, hills, sun, clouds and a rainbow
    r(0, 0, w, h, '#bfe3f2'); for (let x = 0; x < w; x++) { const c = Math.round(14 + Math.sin(x / 19) * 6), d = Math.round(9 + Math.sin(x / 13 + 2) * 4); r(x, h - c - 6, 1, c, '#a5d08a'); r(x, h - d - 6, 1, d, '#7fb069'); }
    CORES.slice(0, 5).forEach((c, i) => { for (let a = 0; a <= 60; a++) { const t = Math.PI * a / 60, R = 34 - i * 3; r(Math.round(w * .45 + Math.cos(t) * R), Math.round(h - 14 - Math.sin(t) * R), 3, 3, c); } }); for (let y = -7; y <= 7; y++) { const q = Math.round(Math.sqrt(49 - y * y)); r(w - 26 - q, 16 + y, q * 2, 1, '#ffd35c'); }
    [[14, 12], [w * .3 | 0, 20], [w * .7 | 0, 10]].forEach(([x, y]) => { r(x, y, 20, 5, '#ffffff'); r(x + 4, y - 3, 11, 3, '#ffffff'); }); r(0, 0, w, 3, '#fffaf0'); r(0, h - 6, w, 6, '#f2b13c');
  };
  Casa.juntar({ n, nome: 'Área kids do Royal Parc', rect: [0, 0, 16, 12], paisagem: [1, 0, 2], entrada: [8, 2, 's'], slab: ['#c98a2e', '#fff1c4'], floor: piso, andando: true, zones: { kd: ['Área kids do Royal Parc', '', [n * UP + 7, 6]] }, zone: () => 'kd', lamps: [[4, 3, 120], [12, 3, 120], [4, 9, 110], [12, 9, 120]],
    walls: muro(n, [{ id: 'kdFundo', ax: 'Y', c: 0, a: 0, b: 16, h: 70, tall: () => true, face: mural }, { id: 'kdLado', ax: 'X', c: 0, a: 0, b: 12, h: 70, tall: () => true, face: mural }]),
    items: ponha(n, [Condominios.elevador('kdElev', 8, 0), escorrega, ...brinquedos, amarelinha, borda('kdBo0', 9, 5, 6, 1), borda('kdBo1', 8, 6, 1, 2), borda('kdBo2', 8, 9, 1, 2), I('kdV0', 7, 0, 1, 1, () => plant('#e27ba8', true)), I('kdV1', 0, 11, 1, 1, () => plant('#3d8fd0', true))]),
    gente: [{ id: 'kdNina', nome: 'Nina', ritmo: 1.3, rota: [[11, 8, 9, 's'], [6, 6, 4, 'e'], [13, 9, 8, 'w']], look: { age: 'crianca', skin: '#f3bd94', hair: 'chanel', hairColor: '#96592e', top: 'listrada', topColor: '#ffd35c', bottom: 'jeans', bottomColor: '#3d4a63' }, falas: { oi: ['Mergulha nas bolinhas comigo!', 'Oi! Eu moro no quinto andar.'], papo: ['Eu achei uma meia na piscina de bolinhas. Não é minha.', 'Eu já desci o escorregador cem vezes. Ou dez.'], sozinho: ['Uhuuu!', 'Cadê meu sapato?'] } }],
    boneco(g, p, como) {
      if (p.dog || p.seat) return false; const x = p.x - n * UP, y = p.y; if (!(x > BOLAS[0] - .5 && x < BOLAS[2] - .5 && y > BOLAS[1] - .5 && y < BOLAS[3] - .5)) return false;
      Condominios.afunda(g, p, como, /crianca|bebe/.test(p.look?.age) ? 9 : 14); for (let i = 0; i < 7; i++) { g.fillStyle = CORES[(i * 3 + (x | 0)) % 5]; g.beginPath(); g.arc(-12 + i * 4, i % 2 ? 1 : -1, 3, 0, 7); g.fill(); } return true;
    }
  });
}
