/* Things to eat and drink, 13x13 px, held in the hand or shown in a menu. No dependencies.
   Comidas.TIPOS            names, in a fixed order (presence sends the index: only add at the end)
   Comidas.pinta(g, tipo, x, y)   draws with the top left corner at x, y
   Comidas.icone(tipo)      canvas 13x13 */
const Comidas = (() => {
  const K = '#1d2130', cup = (r, c, tampa = '#fffaf0') => { r(2, 2, 9, 11, K); r(3, 4, 7, 8, c); r(3, 3, 7, 2, tampa); r(3, 4, 1, 8, '#ffffff'); };
  const A = {
    hamburguer: r => { r(1, 2, 11, 10, K); r(2, 1, 9, 12, K); r(2, 3, 9, 3, '#d9913f'); r(3, 2, 7, 1, '#e9ab5a'); r(4, 3, 1, 1, '#fff1c4'); r(7, 3, 1, 1, '#fff1c4'); r(2, 6, 9, 1, '#6da159'); r(2, 7, 9, 1, '#f2b13c'); r(2, 8, 9, 2, '#6d3a24'); r(2, 10, 9, 2, '#d9913f'); },
    batata: r => { r(1, 0, 11, 13, K); r(2, 1, 2, 6, '#f6cf5b'); r(5, 1, 1, 6, '#ffe08a'); r(7, 1, 2, 6, '#f6cf5b'); r(10, 2, 1, 5, '#ffe08a'); r(4, 2, 1, 5, '#e0a83a'); r(6, 2, 1, 5, '#e0a83a'); r(2, 6, 9, 6, '#c4362f'); r(5, 7, 3, 3, '#f2b13c'); },
    milkshake: r => { r(7, 0, 2, 5, '#e2583a'); cup(r, '#f3b6cf'); r(3, 2, 7, 2, '#fffaf0'); r(5, 1, 2, 2, '#c4362f'); },
    refri: r => { r(7, 0, 1, 4, '#ffffff'); cup(r, '#c4362f'); r(3, 7, 7, 2, '#fffaf0'); },
    nuggets: r => { r(1, 3, 11, 9, K); r(2, 7, 9, 4, '#c4362f'); r(2, 4, 4, 3, '#dba043'); r(7, 4, 4, 3, '#c98a3c'); r(5, 5, 3, 3, '#e9b85a'); },
    sorvete: r => { r(2, 0, 9, 7, K); r(3, 6, 7, 4, K); r(4, 9, 5, 3, K); r(5, 11, 3, 2, K); r(3, 1, 7, 5, '#f7b9cf'); r(4, 1, 3, 1, '#ffffff'); r(3, 4, 3, 2, '#fff1c4'); r(4, 7, 5, 2, '#d9913f'); r(5, 9, 3, 2, '#c98a3c'); r(6, 11, 1, 1, '#d9913f'); },
    pizza: r => { for (let i = 0; i < 11; i++) { const w = 11 - i; r(1 + (i >> 1), 1 + i, w + 1, 2, K); } for (let i = 0; i < 9; i++) r(2 + (i >> 1) + (i & 1), 3 + i, Math.max(1, 9 - i), 1, '#f6cf5b'); r(2, 2, 9, 2, '#c98a3c'); r(4, 5, 2, 2, '#c4362f'); r(7, 6, 2, 2, '#c4362f'); },
    sushi: r => { r(1, 3, 11, 8, K); r(2, 6, 9, 4, '#fffaf0'); r(2, 4, 9, 3, '#f28c5a'); r(4, 4, 1, 3, '#ffd0b0'); r(8, 4, 1, 3, '#ffd0b0'); r(5, 4, 2, 6, '#2d4038'); },
    temaki: r => { r(2, 0, 9, 6, K); r(3, 5, 7, 4, K); r(4, 8, 5, 3, K); r(5, 10, 3, 3, K); r(3, 1, 7, 3, '#fffaf0'); r(4, 1, 3, 2, '#f28c5a'); r(7, 2, 2, 1, '#6da159'); r(3, 4, 7, 2, '#2d5a48'); r(4, 6, 5, 3, '#2d4038'); r(5, 9, 3, 2, '#2d5a48'); },
    paodequeijo: r => { r(1, 3, 11, 9, K); r(3, 1, 6, 11, K); r(2, 5, 5, 6, '#f2cf7a'); r(4, 3, 5, 4, '#f7dc96'); r(7, 6, 4, 5, '#e9bd5e'); r(4, 6, 1, 1, '#c98a3c'); r(9, 8, 1, 1, '#c98a3c'); },
    cafe: r => { r(1, 4, 9, 8, K); r(9, 5, 3, 5, K); r(10, 6, 1, 3, '#fffaf0'); r(2, 5, 7, 6, '#fffaf0'); r(2, 5, 7, 2, '#6b4a32'); r(3, 1, 1, 2, '#ffffff'); r(6, 0, 1, 3, '#ffffff'); },
    pao: r => { r(1, 4, 11, 6, K); r(2, 5, 9, 4, '#d9913f'); r(2, 5, 9, 1, '#f0c078'); [4, 7].forEach(x => r(x, 5, 1, 2, '#fff1c4')); },
    bolo: r => { r(1, 2, 11, 10, K); r(2, 5, 9, 2, '#f7dc96'); r(2, 3, 9, 2, '#f7b9cf'); r(2, 7, 9, 1, '#c4362f'); r(2, 8, 9, 3, '#f7dc96'); r(5, 1, 3, 3, '#c4362f'); },
    pipoca: r => { r(1, 0, 11, 13, K); r(2, 1, 9, 5, '#fff1c4'); r(3, 2, 2, 2, '#f6cf5b'); r(8, 2, 2, 1, '#f6cf5b'); for (let i = 0; i < 9; i++) r(2 + i, 6, 1, 6, i % 3 ? '#fffaf0' : '#c4362f'); },
    picole: r => { r(2, 0, 8, 9, K); r(3, 1, 6, 7, '#8fd3e0'); r(4, 1, 1, 6, '#e9fafc'); r(3, 6, 6, 2, '#f08bb4'); r(5, 8, 2, 5, '#e0b878'); },
    coco: r => { r(1, 3, 11, 9, K); r(2, 4, 9, 7, '#6da159'); r(3, 3, 7, 2, '#fffaf0'); r(3, 6, 2, 4, '#8fc06f'); r(7, 0, 1, 4, '#c4362f'); },
    algodao: r => { r(1, 0, 11, 8, K); r(2, 1, 9, 6, '#f7b9cf'); r(3, 1, 4, 2, '#ffe3ee'); r(7, 4, 3, 2, '#e58bab'); r(6, 7, 1, 6, '#fffaf0'); },
    maca: r => { r(2, 3, 9, 9, K); r(3, 4, 7, 7, '#c4362f'); r(4, 5, 2, 2, '#ff9a8a'); r(6, 0, 1, 4, '#e0b878'); },
    marshmallow: r => { r(2, 1, 9, 7, K); r(3, 2, 7, 5, '#fffaf0'); r(3, 5, 7, 2, '#e9c48a'); r(6, 8, 1, 5, '#8a5a3a'); },
    chocolate: r => { cup(r, '#6b4a32'); r(4, 1, 3, 2, '#fffaf0'); r(7, 2, 2, 1, '#f7b9cf'); },
    biscoito: r => { r(3, 0, 7, 6, K); r(1, 4, 11, 4, K); r(3, 7, 7, 6, K); r(4, 1, 5, 11, '#c98a3c'); r(2, 5, 9, 2, '#c98a3c'); r(5, 2, 1, 1, K); r(7, 2, 1, 1, K); r(6, 6, 1, 1, '#c4362f'); r(6, 8, 1, 1, '#c4362f'); r(4, 11, 2, 1, '#fffaf0'); r(7, 11, 2, 1, '#fffaf0'); },
    peixe: r => { r(1, 3, 8, 7, K); r(8, 2, 4, 9, K); r(2, 4, 7, 5, '#74bccf'); r(9, 3, 2, 7, '#5fa8bf'); r(3, 5, 1, 1, K); r(3, 7, 5, 1, '#c5ecf2'); },
    presente: r => { r(1, 2, 11, 11, K); r(2, 4, 9, 8, '#c4362f'); r(5, 3, 3, 9, '#f2b13c'); r(2, 6, 9, 1, '#f2b13c'); r(3, 1, 3, 3, '#f2b13c'); r(7, 1, 3, 3, '#f2b13c'); },
    racao: r => { r(1, 5, 11, 7, K); r(2, 6, 9, 5, '#3f6f78'); r(3, 4, 7, 2, '#8a4a2e'); r(4, 8, 5, 1, '#fffaf0'); },
    flor: r => { r(3, 0, 7, 7, K); r(4, 1, 5, 5, '#d9478a'); r(6, 3, 1, 1, '#fff1c4'); r(6, 6, 1, 7, '#4f8446'); r(7, 8, 2, 2, '#6da159'); },
    prancha: r => { r(4, 0, 5, 13, K); r(5, 1, 3, 11, '#8fd3e0'); r(6, 1, 1, 11, '#e2583a'); }
  };
  Object.assign(A, Brinquedos.ICONES); // the toys to carry
  const TIPOS = Object.keys(A), pinta = (g, t, x, y) => A[t]?.((a, b, w, h, c) => { g.fillStyle = c; g.fillRect(x + a, y + b, w, h); });
  const icone = t => { const c = document.createElement('canvas'); c.width = c.height = 13; pinta(c.getContext('2d'), t, 0, 0); return c; };
  return { TIPOS, pinta, icone };
})();
