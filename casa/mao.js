/* O que está na mão: a tecla I (ou o botão com o desenho do item) usa o que a pessoa segura.
   Toque curto: um golinho ou uma mordida. Segurar: tudo de uma vez. Vazio, o próximo I joga a embalagem no chão, e ela some sozinha.
   Cada item tem o seu jeito (COISAS) e cada idade também (IDADE).
   Mao.criar(ajuda) -> { pega(p, tipo, conta), aperta(), solta(), passo(dt), como(p), pinta(g, p, X, Y, dir), lixo(ilha), ouve(p, a), nivel(p, v), dica() }
   p.mao = { c: tipo, q: quanto resta, de 1 a 0, conta: o que somar em "Seus dados", usa: { k, t0, ms } } */
const Mao = (() => {
  const K = '#1d2130', cor = c => c[0] === '#';
  // modo: bebe | morde | lambe | pega (um a um) | outro. n: quantos toques até acabar. resto: o que sobra na mão. cx: onde fica o líquido no desenho
  const B = (nome, conta, tinta, mais) => ({ nome, conta, modo: 'bebe', n: 8, resto: 'copo', tinta, ...mais }), M = (nome, conta, tinta, mais) => ({ nome, conta, modo: 'morde', n: 4, resto: '', tinta, ...mais });
  const COISAS = {
    '#bfe6f2': B('água', 'agua', '#9fd8ec', { fim: ['Hidratação em dia!'] }), '#f2a03c': B('suco de laranja', 'suco', '#f2a03c'), '#a8562c': B('guaraná', 'refri', '#a8562c', { gas: 1 }), '#cfe08a': B('limonada', 'suco', '#cfe08a', { gole: ['Uh, azedinha!', 'Refrescou!'] }), '#eef6e0': B('água de coco', 'coco', '#eef6e0'),
    refri: B('refrigerante', 'refri', '#c4362f', { gas: 1, cx: [3, 5, 7, 7] }), milkshake: B('milkshake', 'milkshake', '#f3b6cf', { cx: [3, 4, 7, 8], gole: ['Tem que puxar com força!', 'Shhhlup!'], vira: 'Aaai! Congelou o cérebro!', gela: 1 }), cafe: B('café', 'cafe', '#6b4a32', { cx: [2, 5, 7, 6], quente: 1, gole: ['Fffu… quentinho.', 'Acordei!'], vira: 'Ai, ai! Queimei a língua!' }), chocolate: B('chocolate quente', 'chocolate', '#6b4a32', { cx: [3, 5, 7, 7], quente: 1, gole: ['Fffu… bigode de chocolate!', 'Que abraço quentinho.'] }), coco: B('água de coco', 'coco', '#eef6e0', { cx: [3, 3, 7, 2] }),
    hamburguer: M('hambúrguer', 'hamburguer', '#d9913f', { n: 5, resto: 'papel', gole: ['Nhac!', 'Caiu um gergelim!', 'Que suculento!'], vira: 'NHAC NHAC NHAC! Nem vi passar.' }), batata: M('batata', 'batata', '#f6cf5b', { modo: 'pega', n: 8, resto: 'papel', gole: ['Croc!', 'Essa estava crocante.', 'Peguei a maior!'], vira: 'Todas de uma vez! Croc croc croc!' }), nuggets: M('nuggets', 'nuggets', '#dba043', { modo: 'pega', n: 6, resto: 'papel', gole: ['Um a menos.', 'Croc!'] }),
    sorvete: M('sorvete', 'sorvete', '#f7b9cf', { modo: 'lambe', n: 6, gole: ['Slurp!', 'Lambe rápido que pinga!'], vira: 'Aaai! Congelou o cérebro!', gela: 1 }), picole: M('picolé', 'picole', '#8fd3e0', { modo: 'lambe', n: 6, resto: 'palito', gole: ['Slurp!', 'Geladinho!'], vira: 'Aaai! Meus dentes!', gela: 1 }), algodao: M('algodão-doce', 'algodao', '#f7b9cf', { n: 5, resto: 'palito', gole: ['Derreteu na boca!', 'Grudou no nariz!'] }),
    pizza: M('pizza', 'pizza', '#f6cf5b', { gole: ['Olha o queijo esticando!', 'Nhac!'], vira: 'Dobrei e engoli!' }), sushi: M('sushi', 'japa', '#f28c5a', { n: 2, gole: ['Itadakimasu!', 'Fresquinho!'] }), temaki: M('temaki', 'temaki', '#2d5a48', { gole: ['Croc! A alga estalou.', 'Segura que o arroz foge!'] }), peixe: M('peixe', 'peixe', '#74bccf', { resto: 'espinha', gole: ['Cuidado com a espinha!', 'Na brasa é outra coisa.'] }),
    paodequeijo: M('pão de queijo', 'paodequeijo', '#f2cf7a', { n: 3, gole: ['Puxou queijo!', 'Uai, que trem bão!'] }), pao: M('pão', 'pao', '#d9913f', { n: 4, gole: ['Croc! Que casquinha.', 'Nhac!'] }), bolo: M('bolo', 'bolo', '#f7dc96', { gole: ['Só mais um pedacinho.', 'Guardei a cereja para o fim.'] }), biscoito: M('biscoito', 'biscoito', '#c98a3c', { n: 3, gole: ['Crec!', 'Comi a perninha primeiro.'] }), maca: M('maçã do amor', 'maca', '#c4362f', { n: 5, resto: 'miolo', gole: ['Croc! Grudou no dente.', 'Que caramelo!'] }), marshmallow: M('marshmallow', 'marshmallow', '#fffaf0', { n: 2, resto: 'palito', gole: ['Esticou até aqui!', 'Quente, quente, quente!'] }),
    pipoca: M('pipoca', 'pipoca', '#fff1c4', { modo: 'pega', n: 10, resto: 'papel', gole: ['Pof!', 'Só mais uma…', 'Peguei uma com manteiga!'], vira: 'Chuva de pipoca!', chuva: 1 }), '#f6d98a': M('pipoca', 'pipoca', '#f6d98a', { modo: 'pega', n: 10, resto: 'papel', gole: ['Pof!', 'Só mais uma…'], vira: 'Chuva de pipoca!', chuva: 1 }), '#f08bb4': M('pipoca doce', 'pipoca', '#f08bb4', { modo: 'pega', n: 10, resto: 'papel', gole: ['Docinha!', 'Pof!'], vira: 'Chuva de pipoca doce!', chuva: 1 }),
    presente: { nome: 'presente', conta: 'abriu', modo: 'outro', verbo: 'chacoalhar', tudo: 'abrir', n: 1e9, resto: 'papel', tinta: '#f2b13c', gole: ['Chac, chac… o que será?', 'Faz barulhinho!', 'É leve. Meias?'], vira: '' }, flor: { nome: 'flor', conta: 'flores', modo: 'outro', verbo: 'cheirar', tudo: 'brincar de bem me quer', n: 1e9, resto: 'cabo', tinta: '#d9478a', gole: ['Que perfume!', 'Atchim!', 'Cheirinho de jardim.'], vira: 'Bem me quer, mal me quer…' },
    racao: { nome: 'ração', conta: 'petiscos', modo: 'lani', verbo: 'dar para a Lani', n: 1 }, prancha: { nome: 'prancha', modo: 'outro', verbo: 'fazer pose', tudo: 'surfar no seco', n: 1e9, eterna: 1, gole: ['Aloha!', 'Cadê a onda?'], vira: 'Uhuuu! Tubo perfeito!' },
    ...Brinquedos.COISAS // anima draws the toy while somebody plays; toca is its sound; dura, the time of one touch
  };
  const SURPRESAS = ['Era um par de meias!', 'Ganhei um ursinho!', 'Uma caneca com a cara da Lani!', 'Outra caixa menor… com outra caixa menor…', 'Um pião! Que relíquia.', 'Um cachecol de cinco metros. Foi a Dona Lurdes!'];
  /* o jeito de cada idade: ms de um gole, tudo = segundos para acabar segurando, sinal da mão, tremida, pulinho, altura do arremesso, frases */
  const IDADE = {
    bebe: { ms: 1300, tudo: 3.4, sinal: '', balanca: 1, alto: 30, tras: 1, bebe: ['Glub… gugu!', 'Dá, dá, dá!', 'Nham nham!'], fim: ['Cabô! Bababá!', 'Buuurp… hihi!'], joga: ['Weee! (jogou para trás)', 'Tchau, tchau!'] },
    pequena: { ms: 1100, tudo: 2.8, sinal: 'duas', pinga: 1, balanca: 1, alto: 20, bebe: ['Seguro com as duas mãos!', 'Mais! Mais!', 'Derramou um pouquinho…'], fim: ['Cabou! Quero mais!', 'Tomei tudinho!'], joga: ['Voa, copinho!', 'Lá longe!'] },
    crianca: { ms: 850, tudo: 2, sinal: 'duas', bolhas: 1, pulo: 2, alto: 34, bebe: ['Blublublub!', 'Slurp slurp!', 'Aposto que acabo primeiro!'], fim: ['Acabei! Ganhei!', 'Olha meu bigode!'], joga: ['Super arremesso!', 'E a torcida vai à loucura!'] },
    adolescente: { ms: 700, tudo: 1.2, sinal: 'bebe', alto: 44, bebe: ['Brabo.', 'Suave.', 'Muito bom, na moral.'], fim: ['GG.', 'Zerei.'], joga: ['De três!', 'Nem olhei. Cesta!'] },
    adulto: { ms: 950, tudo: 1.8, sinal: 'bebe', alto: 24, bebe: ['Hmm, que delícia.', 'Aaah…', 'Era disso que eu precisava.'], fim: ['Estava ótimo.', 'Pronto, até a última gota.'], joga: ['Foi!', 'Prometo que é a última vez.'] },
    velho: { ms: 1700, tudo: 3.2, sinal: 'bebe', treme: 1, sopra: 1, alto: 12, bebe: ['Fffu… devagarinho.', 'Ô coisa boa!', 'No meu tempo custava um tostão.'], fim: ['Ué, já acabou?', 'Desceu redondo.'], joga: ['Ai, minhas costas!', 'Ainda tenho braço, viu?'] }
  }, idade = p => IDADE[p.look?.age] || IDADE.adulto;
  const VOO = 650, FICA = 40000, pick = l => l[Math.random() * l.length | 0];

  // the leftovers, drawn in a 13x13 box like the food
  const RESTO = {
    copo: r => { r(3, 3, 8, 9, K); r(4, 4, 6, 7, '#eef3f6'); r(4, 4, 6, 1, '#b9c4cf'); r(5, 5, 1, 5, '#ffffff'); }, papel: r => { r(3, 4, 8, 7, K); r(2, 5, 10, 5, K); r(4, 5, 6, 5, '#fffaf0'); r(3, 6, 8, 3, '#fffaf0'); r(5, 6, 3, 1, '#c9bda8'); r(7, 8, 3, 1, '#c9bda8'); r(4, 8, 1, 1, '#c4362f'); }, palito: r => { r(5, 2, 4, 10, K); r(6, 3, 2, 8, '#e0b878'); }, cabo: r => { r(5, 3, 3, 9, K); r(6, 4, 1, 7, '#4f8446'); r(7, 6, 3, 3, K); r(7, 7, 2, 1, '#6da159'); },
    miolo: r => { r(3, 3, 7, 3, K); r(5, 4, 3, 6, K); r(3, 8, 7, 4, K); r(4, 4, 5, 1, '#c4362f'); r(6, 4, 1, 6, '#f7e3b0'); r(4, 9, 5, 2, '#c4362f'); r(6, 1, 1, 3, '#6f4224'); }, espinha: r => { r(1, 5, 11, 3, K); [4, 6, 8].forEach(x => r(x - 1, 3, 3, 7, K)); r(1, 4, 3, 5, K); r(2, 6, 9, 1, '#fffaf0'); [4, 6, 8].forEach(x => r(x, 4, 1, 5, '#fffaf0')); r(2, 5, 1, 3, '#fffaf0'); r(10, 5, 1, 3, '#fffaf0'); }
  };
  // the ink around the item turns into a deep tone of its own colors, like the contour of the people (shade, in avatar.js)
  const amacia = g => {
    const im = g.getImageData(0, 0, 13, 13), d = im.data, o = d.slice(), at = (x, y) => (y * 13 + x) * 4, cheio = (x, y) => x >= 0 && y >= 0 && x < 13 && y < 13 && d[at(x, y) + 3] > 0, ink = i => d[i] === 29 && d[i + 1] === 33 && d[i + 2] === 48;
    for (let y = 0; y < 13; y++) for (let x = 0; x < 13; x++) { const i = at(x, y); if (!d[i + 3] || !ink(i)) continue; const l = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]], v = l.map(([a, b]) => [x + a, y + b]); if (v.every(q => cheio(...q))) continue;
      const q = v.filter(q => cheio(...q)).map(q => at(...q)).filter(i => !ink(i)); [58, 31, 63].forEach((k, n) => { if (q.length) o[i + n] = Math.round(q.reduce((s, j) => s + d[j + n], 0) / q.length * .5 + k * .5); }); }
    im.data.set(o); g.putImageData(im, 0, 0);
  };
  const feitos = new Map(), tela = (k, f) => { let c = feitos.get(k); if (!c) { c = document.createElement('canvas'); c.width = c.height = 13; const g = c.getContext('2d'); f((x, y, w, h, q) => { g.fillStyle = q; g.fillRect(x, y, w, h); }, g); amacia(g); if (feitos.size > 600) feitos.clear(); feitos.set(k, c); } return c; };
  // the item as it is now: fuller or emptier, whole or bitten. Bites come from the side of the mouth (left; mirrored when facing left)
  function desenho(c, q) {
    const o = COISAS[c]; if (!o) return null; if (q <= 0) return o.resto ? tela(o.resto, RESTO[o.resto]) : null; const e = Math.max(1, Math.ceil(q * 8));
    return tela(c + e, (r, g) => {
      if (cor(c)) { const pip = o.modo === 'pega'; r(3, 3, 7, 9, K); r(4, 4, 5, 7, pip ? '#c4362f' : '#eef6f7'); const h = Math.max(1, Math.round((pip ? 4 : 6) * e / 8)); if (pip) { r(4, 7, 5, 4, '#fffaf0'); r(5, 7, 1, 4, '#c4362f'); r(7, 7, 1, 4, '#c4362f'); r(3, 2, 7, 2, K); r(4, 7 - h, 5, h, c); } else r(4, 11 - h, 5, h, c); return; }
      Comidas.pinta(g, c, 0, 0); if (e === 8) return;
      if (o.modo === 'bebe') { const [x, y, w, h] = o.cx, v = c === 'cafe' ? e < 4 ? 2 : 0 : Math.round(h * (1 - e / 8)); if (v) r(x, y, w, v, c === 'cafe' ? '#d9cfc0' : '#eef3f6'); return; }
      if (o.modo === 'outro') return; if (o.modo === 'pega') { const v = Math.round(6 * (1 - e / 8)); g.clearRect(0, 0, 13, v); r(2, v, 9, 1, K); return; }
      // bitten: everything on that side goes away, with a wavy edge in ink
      const lado = o.modo === 'lambe' || c === 'algodao' || c === 'marshmallow' ? 'cima' : 'lado', alt = c === 'picole' ? 8 : c === 'sorvete' ? 11 : c === 'marshmallow' || c === 'algodao' ? 7 : 12, v = Math.max(1, Math.round(alt * (1 - e / 8)));
      const d = g.getImageData(0, 0, 13, 13).data, tem = (x, y) => x >= 0 && y >= 0 && x < 13 && y < 13 && d[(y * 13 + x) * 4 + 3] > 0; for (let i = 0; i < 13; i++) { const n = v + [0, 1, 1, 0][i % 4]; if (lado === 'cima') { if (c !== 'picole' && c !== 'marshmallow' || i !== 5 && i !== 6) g.clearRect(i, 0, 1, n); if (tem(i, n)) r(i, n, 1, 1, K); } else { g.clearRect(0, i, n, 1); if (tem(n, i)) r(n, i, 1, 1, K); } }
    });
  }
  // babies drink from a bottle
  const mamadeira = (c, q) => { const e = Math.max(0, Math.ceil(q * 6)), k = COISAS[c]?.tinta || '#ffffff'; return tela('mama' + k + e, r => { r(5, 0, 3, 2, K); r(6, 0, 1, 2, '#f2cf7a'); r(3, 2, 7, 2, K); r(4, 2, 5, 1, '#e58bab'); r(3, 4, 7, 9, K); r(4, 4, 5, 8, '#f4fbff'); if (e) r(4, 12 - e, 5, e, k); r(8, 5, 1, 1, K); r(8, 7, 1, 1, K); r(8, 9, 1, 1, K); }); };

  function criar(A) {
    const me = A.me, lixos = [], calmo = A.calmo, agora = () => performance.now(); let desde = 0, virando = false, usou = A.lembra('lugar.usouI', 0), tT = 0;
    const boca = new Map(), ondeBoca = (p, dir, sinal, pose) => { const k = JSON.stringify([p.look, dir, sinal, pose]); let h = boca.get(k); if (h === undefined) { h = Avatar.hand(p.look, dir, p.look.age === 'bebe' ? 'bebe' : sinal === 'vira' ? 'vira' : 'bebe', pose === 'sit' ? 'sit' : 'stand') || { x: 5, y: -24 }; if (boca.size > 300) boca.clear(); boca.set(k, h); } return h; };
    const nome = c => COISAS[c]?.nome || 'isso', verbo = o => o.verbo || (o.modo === 'bebe' ? 'beber' : 'comer');
    function pega(p, c, conta) { p.mao = c ? { c, q: 1, conta: conta || COISAS[c]?.conta } : null; if (p !== me) return; desde = 0; virando = false; A.botao(); if (c && COISAS[c] && !usou) { clearTimeout(tT); tT = setTimeout(() => { if (me.mao?.c === c) A.diz(dica(), 6000); }, 2800); } }
    function dica() { const o = COISAS[me.mao?.c]; if (!o) return ''; const t = A.toque() ? 'Toque no botão do item' : 'Aperte I'; if (me.mao.q <= 0) return `${t} para jogar fora.`; return o.modo === 'lani' ? `${t} para ${verbo(o)}.` : `${t} para ${verbo(o)}. Segure para ${o.tudo || 'acabar de uma vez'}.`; }
    const usa = (p, k, ms) => { p.mao && (p.mao.usa = { k, t0: agora(), ms }); A.age(p, ms); };
    const som = o => { if (o.toca) o.toca(A.bip); else if (o.modo === 'bebe') { A.bip(230, .07, 'sine', .07); A.bip(170, .08, 'sine', .07, .12); } else if (o.modo === 'lambe') A.bip(520, .09, 'sine', .05); else if (o.modo === 'outro') A.bip(400, .06, 'triangle', .05); else { A.bip(140, .04, 'square', .04); A.bip(110, .05, 'square', .04, .09); } };
    const contaToque = o => A.soma(o.modo === 'bebe' ? 'goles' : o.modo === 'lambe' ? 'lambidas' : o.modo === 'outro' ? 'brincou' : 'mordidas');

    function acaba(o, deUma) {
      const m = me.mao, I = idade(me); m.q = 0; virando = false; if (m.conta) A.comeu(m.conta); if (deUma && o.modo !== 'outro') A.soma('viradas'); const frase = deUma && o.vira ? o.vira : me.mao.c === 'presente' ? pick(SURPRESAS) : me.mao.c === 'flor' ? pick(['Bem me quer!', 'Mal me quer… de novo, a flor errou.']) : pick(o.fim || I.fim);
      if (m.c === 'presente' || m.c === 'pipoca') [659, 784, 988].forEach((f, i) => A.bip(f, .1, 'square', .04, i * .08)); else A.bip(300, .18, 'sine', .06);
      if (deUma && o.gela) usa(me, 'gela', 1500); else usa(me, 'fim', 700);
      if (o.gas && (deUma || Math.random() < .25)) { A.soma('arrotos'); setTimeout(() => { A.anuncia(me.look.age === 'bebe' ? 'Burp! Hihi!' : me.look.age === 'velho' ? 'Burp! Perdão…' : pick(['BUUURP!', 'Buuurp! Foi mal!'])); A.bip(90, .35, 'sawtooth', .06); }, 500); } else A.diz(frase);
      if (!o.resto) { setTimeout(() => { if (me.mao === m) A.larga(); }, 650); } else setTimeout(() => { if (me.mao === m && !(usou > 2)) A.diz(dica(), 5000); }, 2600);
      A.envia('fim'); A.botao();
    }
    function fora() {
      const m = me.mao, I = idade(me), o = COISAS[m.c], alvo = A.alvo(!!I.tras); usa(me, 'arremessa', 500); A.soma('lixos'); voa({ r: o.resto, de: [me.x, me.y], x: alvo.x, y: alvo.y, alto: I.alto, cesta: alvo.cesta }); A.envia('joga', [Object.keys(RESTO).indexOf(o.resto), alvo.x, alvo.y].join()); A.bip(420, .12, 'triangle', .05); A.bip(260, .1, 'triangle', .05, .35);
      if (alvo.cesta) { A.soma('cestas'); setTimeout(() => A.bip(988, .15, 'square', .04), 600); } A.diz(alvo.cesta ? 'Cesta! Lixo no lixo.' : pick(I.joga)); me.mao = null; A.larga();
    }
    function voa(l) { lixos.push({ ...l, t0: agora() }); if (lixos.length > 40) lixos.shift(); }
    function golinho(o) {
      const m = me.mao, I = idade(me); if (m.usa && agora() < m.usa.t0 + m.usa.ms * .7) return; contaToque(o); som(o); if (o.modo !== 'outro') m.q = Math.max(0, Math.round((m.q - 1 / o.n) * 100) / 100); if (m.q < .03) return acaba(o, false);
      usa(me, 'gole', o.dura || I.ms); A.envia('gole'); if (Math.random() < .5) A.diz(pick(o.modo === 'outro' || o.gole && Math.random() < .6 ? o.gole : I.bebe), 2200); A.botao();
    }
    const segundos = o => idade(me).tudo * (o.modo === 'outro' ? .8 : 1);
    const api = {
      COISAS, pega, dica, desenho, usa,
      aperta() {
        if (desde) return; if (A.lugar()) return; const m = me.mao, o = COISAS[m?.c]; if (!o) return A.vazia?.() || A.diz('Sua mão está vazia. Pegue algo na geladeira ou em uma das lojas!'); if (m.usa && ['fim', 'gela', 'arremessa'].includes(m.usa.k) && agora() < m.usa.t0 + m.usa.ms) return;
        usou = Math.min(9, usou + 1); A.guarda('lugar.usouI', usou); if (o.modo === 'lani') { A.lani(m.c === 'racao' ? 'A Lani comeu tudinho!' : 'Croc! A Lani adorou.'); A.soma('petiscos'); m.usa = null; return A.larga(); } if (m.q <= 0) return fora(); desde = agora();
      },
      solta() { if (!desde) return; desde = 0; const o = COISAS[me.mao?.c]; if (virando) { virando = false; if (me.mao && me.mao.q > 0) { me.mao.usa = null; A.age(me, 0); A.envia('para'); if (o?.modo !== 'outro') A.diz('Ufa… guardei um pouquinho.', 2000); } return; } if (o && me.mao.q > 0) golinho(o); },
      passo(dt) {
        for (let i = lixos.length; i--;) if (agora() - lixos[i].t0 > (lixos[i].cesta ? VOO : FICA)) lixos.splice(i, 1);
        if (!desde) return; const m = me.mao, o = COISAS[m?.c]; if (!o || m.q <= 0) { desde = 0; virando = false; return; } if (agora() - desde < 300) return;
        if (!virando) { virando = true; usa(me, 'vira', 1e5); A.envia('vira'); if (o.vira && o.modo === 'outro') A.diz(o.vira, 2500); if (o.toca) { o.toca(A.bip); contaToque(o); } }
        const antes = Math.floor(m.q * 8); if (o.eterna) return; m.q -= dt / segundos(o); if (Math.floor(m.q * 8) !== antes) { som(o); if (o.modo !== 'outro') contaToque(o); A.botao(); } if (m.q <= 0) acaba(o, true);
      },
      // the others: what they do and how much is left
      nivel(p, c, v) { if (!c) { p.mao = null; return; } if (p.mao?.c !== c) p.mao = { c, q: 1 }; if (Number.isFinite(v) && !(p.mao.usa?.k === 'vira' && agora() < p.mao.usa.t0 + 6000)) p.mao.q = Math.max(0, Math.min(1, v / 20)); },
      ouve(p, k) {
        const I = idade(p); if (typeof k !== 'string') return; if (k === 'gole') usa(p, 'gole', COISAS[p.mao?.c]?.dura || I.ms); else if (k === 'vira') usa(p, 'vira', 9000); else if (k === 'para') { if (p.mao) p.mao.usa = null; A.age(p, 0); } else if (k === 'fim') { if (p.mao) p.mao.q = 0; usa(p, 'fim', 700); }
        else { const m = /^joga,(\d),(-?\d{1,6}),(\d{1,2})$/.exec(k), r = m && Object.keys(RESTO)[+m[1]]; if (!r || Math.hypot(+m[2] - p.x, +m[3] - p.y) > 9) return; if (lixos.filter(l => l.quem === p.id).length > 5) return; voa({ r, de: [p.x, p.y], x: +m[2], y: +m[3], alto: I.alto, quem: p.id }); A.age(p, 500); p.mao = null; }
      },
      // how the body moves while using it: changes to the options of Avatar.draw
      como(p, dir) {
        const u = p.mao?.usa, t = agora() - (u?.t0 ?? 0); if (!u || t > u.ms) return null; const I = idade(p), f = t / u.ms, frente = { n: 's', ne: 'se', nw: 'sw' }[dir] || dir, o = COISAS[p.mao.c], q = calmo ? 0 : 1, h = { dir: frente };
        if (o?.modo === 'outro' && u.k !== 'fim') { if (p.mao.c === 'prancha') { h.gesture = 'joia'; h.y = -Math.round(Math.abs(Math.sin(t / 220)) * 5 * q); h.x = Math.round(Math.sin(t / 300) * 3 * q); } else { h.gesture = p.mao.c === 'flor' ? 'bebe' : ''; if (p.mao.c === 'presente') h.x = Math.round(Math.sin(t / 32) * q); } return h; }
        if (u.k === 'gole') { if (f > .15 && f < .82) { h.gesture = I.sinal; h.boca = true; } if (I.balanca) h.y = f > .15 && f < .82 && Math.floor(t / 180) % 2 ? -1 * q : 0; if (I.treme) h.x = Math.floor(t / 70) % 2 * q; if (I.pulo && f > .82) h.y = -I.pulo * q; }
        else if (u.k === 'vira') { h.gesture = I.sinal ? o?.modo === 'bebe' ? 'vira' : Math.floor(t / 170) % 2 ? 'bebe' : 'baixo' : ''; h.boca = true; if (I.treme) h.x = Math.floor(t / 60) % 2 * q; if (I.balanca || I.pulo) h.y = -(Math.floor(t / 130) % 2) * q; }
        else if (u.k === 'gela') { h.x = (Math.floor(t / 45) % 3 - 1) * q; h.gesture = 'cobre'; h.dir = 's'; } else if (u.k === 'fim' && (I.pulo || I.balanca)) h.y = -Math.round(Math.abs(Math.sin(f * Math.PI * 2)) * 3 * q);
        return h;
      },
      // draws the item in the hand, or at the mouth while eating and drinking
      pinta(g, p, X, Y, dir, como, senta, m) {
        if (!p.mao) return; const { c, q, usa: u } = p.mao, o = COISAS[c], bebe = p.look.age === 'bebe', d = como?.dir || dir; if (d[0] === 'n') return; const c13 = bebe && o?.modo === 'bebe' && q > 0 ? mamadeira(c, q) : desenho(c, q); if (!c13) return;
        const E = d.includes('w'), t = u ? agora() - u.t0 : 0, vira = u?.k === 'vira' && como; let x, y, gira = 0;
        if (como?.boca || como && c === 'flor' && como.gesture === 'bebe') { const h = ondeBoca(p, d, como.gesture, senta ? 'sit' : 'stand'); x = X + h.x + (d === 's' ? como.gesture === 'vira' ? 3 : 1 : (o?.modo === 'bebe' ? 4 : 2) * (E ? -1 : 1)); y = Y + h.y + (o?.modo !== 'bebe' ? 0 : d === 's' ? 2 : bebe || vira ? 0 : -3); if (o?.modo === 'bebe') gira = vira || bebe ? 1 : .5; }
        else { x = X + (m && !bebe ? m.x + (E ? -1 : 1) : ({ se: 8, sw: -8, s: 8, e: 7, w: -8 }[d]) + (bebe ? E ? 2 : -2 : 0)); y = Y + (m && !bebe ? m.y - 2 : -9); if (como && c === 'presente' && u.k !== 'fim') { x = X + (E ? -5 : 5); y -= 4 + (Math.floor(t / 60) % 2); } }
        if (como && o?.anima && (u.k === 'gole' || u.k === 'vira')) { const s = E ? -1 : 1, q = calmo ? u.ms > 5000 ? 600 : u.ms * .3 : t; return o.anima((a, b, w, h, k) => { g.fillStyle = k; g.fillRect(a, b, w, h); }, { x, y, X, Y, s, t: q, f: Math.min(1, q / u.ms), forte: u.k === 'vira', icone: (a, b, giro = 0, vira = 1, leve) => { g.save(); g.translate(Math.round(a), Math.round(b)); g.scale(s * vira, 1); if (giro) g.rotate(leve ? Math.floor(giro) * Math.PI / 2 : giro); g.drawImage(c13, -6, -6); g.restore(); } }); }
        x = Math.round(x + (como?.x || 0)); y = Math.round(y + (como?.y || 0)); g.save(); g.translate(x, y); if (E) g.scale(-1, 1); if (gira === 1) g.rotate(-Math.PI / 2); g.drawImage(c13, -6, gira === .5 ? -4 : -6); g.restore();
        if (como && u) respinga(g, p, o, u, t, X + (como.x || 0), x, y, E);
      },
      lixo: n => lixos.filter(l => A.ilha(l.x) === n).map(l => {
        const t = agora() - l.t0, f = Math.min(1, t / VOO), x = l.de[0] + (l.x - l.de[0]) * f, y = l.de[1] + (l.y - l.de[1]) * f, some = t > FICA - 1500 ? (t - FICA + 1500) / 1500 : 0; return { x: x + .5, y: y + .5, z: 0, h: 60, r: 14, pinta: (g, X, Y) => {
          const alto = f < 1 ? 14 * (1 - f) + Math.sin(f * Math.PI) * l.alto : t < VOO + 260 ? Math.sin((t - VOO) / 260 * Math.PI) * 4 : 0, c = tela(l.r, RESTO[l.r]); g.save(); g.globalAlpha *= 1 - some; g.fillStyle = 'rgba(29,33,48,.25)'; g.fillRect(X - 5, Y - 1, 10, 3); g.translate(Math.round(X), Math.round(Y - 4 - alto)); g.rotate((f < 1 && !calmo ? Math.floor(t / 80) : 1) * Math.PI / 2); g.drawImage(c, -6, -6); g.restore();
          if (some) for (let i = 0; i < 5; i++) { const a = i * 1.26, k = 4 + some * 12; g.fillStyle = i % 2 ? '#fff4c2' : '#ffffff'; g.fillRect(Math.round(X + Math.cos(a) * k), Math.round(Y - 5 + Math.sin(a) * k * .7 - some * 5), 2, 2); } } };
      })
    };
    // drops, crumbs, bubbles and steam. No memory: everything comes from the time since the gesture started
    function respinga(g, p, o, u, t, X, x, y, E) {
      if (calmo || !o || u.k === 'arremessa') return; const I = idade(p), s = E ? -1 : 1, r = (a, b, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(a), Math.round(b), w, h); }, seg = t / 1000;
      if (u.k === 'gela') { for (let i = 0; i < 4; i++) { const f = (seg * 1.4 + i / 4) % 1; r(X - 11 + i * 7, y - 22 - f * 9, 2, 2, i % 2 ? '#ffffff' : '#8fd3e0'); } return; }
      if (o.modo === 'outro') { if (u.k !== 'vira') return; for (let i = 0; i < 9; i++) { const f = (seg * .9 + i / 9) % 1; r(x + (i - 4) * 3 * f * 1.6, y - 4 - Math.sin(f * Math.PI) * 18 + f * 12, 2, 2, ['#e2453a', '#f2b13c', '#5fae4a', '#3d68b2'][p.mao.c === 'flor' ? 0 : i % 4]); } return; }
      const ativo = u.k === 'vira' || t > u.ms * .2 && t < u.ms * .85; if (!ativo) return;
      if (o.modo !== 'bebe') { if (o.chuva && u.k === 'vira') { for (let i = 0; i < 8; i++) { const f = (seg * 1.1 + i / 8) % 1; r(x + s * 6 * Math.sin(i) - s * 4 * f, y + 4 - Math.sin(f * Math.PI) * 24, 3, 3, K); r(x + s * 6 * Math.sin(i) - s * 4 * f, y + 4 - Math.sin(f * Math.PI) * 24, 2, 2, o.tinta); } return; } for (let i = 0; i < (u.k === 'vira' ? 6 : 3); i++) { const f = (seg * 1.7 + i * .29) % 1; r(x - s * 3 + s * (i - 1) * 3 * f, y + 3 + f * f * 16, i % 2 ? 2 : 1, i % 2 ? 2 : 1, o.tinta); } return; }
      if (I.pinga || u.k === 'vira' && !I.sopra) for (let i = 0; i < 2; i++) { const f = (seg * 1.3 + i / 2) % 1; r(x - s * (2 + i * 2), y + 4 + f * f * 18, 1, 2, o.tinta); }
      if (I.bolhas) for (let i = 0; i < 4; i++) { const f = (seg * 1.2 + i / 4) % 1; r(x + s * 3 + Math.sin(seg * 9 + i * 2) * 2, y - 5 - f * 12, 2, 2, i % 2 ? '#ffffff' : o.tinta); }
      if (o.quente || I.sopra) for (let i = 0; i < 3; i++) { const f = (seg * .8 + i / 3) % 1; g.globalAlpha = 1 - f; r(x + s * 3 + Math.sin(f * 6 + i) * 2, y - 6 - f * 11, 2, 2, '#ffffff'); g.globalAlpha = 1; }
    }
    return api;
  }
  return { criar, COISAS, IDADE, desenho };
})();
