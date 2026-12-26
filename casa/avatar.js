/* Avatar: boneco em pixel art, sem dependências.
   Avatar.draw(ctx, look, {x, y, scale, dir, pose, gesture, breath, carry})  (x, y) = ponto no chão entre os pés
   dir, na tela: "e" direita, "w" esquerda, "s" de frente, "n" de costas, e as diagonais "se" "sw" "ne" "nw".
   pose: "stand", "sit", um quadro da caminhada ou do dash ("d0" a "d3", em ciclo).
   Caminhada: pose = Avatar.walkPose(d, look), com d = distância andada na tela em pixels do sprite. Há um desenho por
   pixel andado, então o pé apoiado fica parado no chão. Avatar.stride(look) é a distância de um ciclo (dois passos);
   Avatar.STRIDE é a do adulto. "w0" a "w7" ainda funcionam, com menos quadros.
   gesture: "joia" (polegar para cima) ou "highfive" (braço erguido) ou "canta" (microfone na boca) ou "continencia" (mão na testa) ou "soco" e "guarda" (luva de boxe esticada e recolhida) ou "baixo", "viraE" e "viraD" (a cabeça, para dizer sim e não) ou "dorme" (olhos fechados, cabeça para trás e baba, que cresce com breath), junto com stand, sit ou caminhada, ou "bebe" (mão na boca), "duas" (as duas mãos na boca) e "vira" (mão na boca e cabeça para trás). Como pose também valem.
   Avatar.hand(look, dir, gesture, pose, breath) dá a posição da mão em relação ao ponto do chão, em pixels do sprite.
   breath: 0, 1 ou 2, respiração em "stand" e "sit"; use Avatar.breathe(ms, seed), seed de 0 a 1 para cada pessoa.
   pose "lie": dormindo, sem óculos nem chapéu, com a cabeça para cima e à direita na tela, como as camas da casa. (x, y) = meio
   do travesseiro. cover: cor "#rrggbb" da coberta (sem ela, deita por cima); breath vale. Tela própria: Avatar.LIE (W, H, AX, AY).
   Avatar.together(ctx, "beijo" | "abraco", [looks], {x, y, scale, t, breath}) desenha duas ou três pessoas juntas, no lugar dos
   bonecos separados. looks da esquerda para a direita na tela; (x, y) = chão no meio do grupo; t = ms desde o começo (corações).
   Beijo só entre dois adultos; em outro caso vira abraço. Com três, o menor fica no meio. Bebê não entra (devolve false).
   Dança: Avatar.draw(ctx, look, {x, y, scale, ...Avatar.dance(nome, ms, bpm)}); nomes em Avatar.DANCES. Dois passos por batida.
   look.eyes: "padrao" | "asiatico", formato do olho, separado da cor.
   look.brow: formato da sobrancelha (Avatar.PARTS.brow); a cor é look.browColor ('igual' = a do cabelo).
   look.pintas: até 30 pintas no rosto, cada uma [coluna -6 a 5, linha -5 a 6, tamanho 1 (S) ou 2 (M)], contadas do meio do rosto visto de frente.
   Sentado, as direções retas usam a diagonal vizinha. Bebê também, e não faz gesto nem dash.
   Sprite de 32x52, âncora em (16, 46); use Avatar.W/H/AX/AY em vez de números fixos.
   look.eyeColor: cor da íris (Avatar.COLORS.eyeColor); a primeira, preta, é o padrão.
   look.age: bebe | pequena | crianca | adolescente | adulto | velho; look.height e look.weight: S | M | L | XL.
   Em "sit" o quadril fica sempre na mesma altura; quem tem perna curta fica com o pé no ar.
   Bebê: "stand" e "sit" sentado, na caminhada engatinha.
   carry: look de um bebê (age "bebe") em Avatar.draw(..., {carry}) desenha o bebê no colo, em qualquer pose.
   Só vale se Avatar.canCarry(look): adolescente, adulto ou velho. Não desenhe o bebê à parte enquanto isso.
   look.cadeira: "nada" | "manual" | "esportiva" | "motorizada", cadeira de rodas, com look.cadeiraColor. Vale em todas as poses menos
   "sit" e "lie", que são a pessoa já no sofá, no banco ou na cama: ali a cadeira fica ao lado, com Avatar.vazia(ctx, look, {x, y, dir}).
   Andando, as rodas giram e os dois braços empurram juntos. foguete: ms em Avatar.draw acende os foguetinhos da cadeira.
   Avatar.clean(obj) valida um look vindo de fora. */
(function (root) {
  const W = 32, H = 52, AX = 16, AY = 46, GW = 24, GH = 40, INK = '#1d2130', LINE = '#line'; // LINE: contour, painted at the end in a deep tone of whatever it surrounds
  const SKIN = ['#ffdcc0', '#f3bd94', '#dc9c6c', '#b87346', '#87502f', '#573422', '#93cf86', '#9db0ea'];
  const HAIRC = ['#2b2230', '#5a3524', '#96592e', '#d9a04a', '#f1d78a', '#c4492e', '#b9bcc9', '#e36f9f', '#3f8fc4', '#5fae6b', '#3a2a24', '#7a5236', '#b88a55', '#cfae6e', '#3d9b93', '#eceff1'];
  const CLOTH = ['#f5efe0', '#2f3448', '#7d8496', '#cf4632', '#ea9a3e', '#f2cf56', '#4f9e5e', '#2f9c95', '#3d68b2', '#7c58ab', '#e58bab', '#80553a', '#243560', '#8e4a60', '#4c5f5a', '#e5cdae', '#35557a', '#66774a', '#23262e', '#c9616b', '#a9bfd4', '#dca24e', '#fbfcff'];
  const FRAME = ['#1f2433', '#a8462f', '#d9a832', '#cfd6dc', '#80553a', '#3d68b2', '#55617b'];
  const EYES = [INK, '#6e4128', '#a86a2c', '#4b9a50', '#3a86d6', '#8391a8', '#8a62c8'];
  // Order matters only for the editor; ids are what gets saved
  const SIZES = [['S', 'S'], ['M', 'M'], ['L', 'L'], ['XL', 'XL']];
  const PARTS = {
    genero: [['nada', 'Neutro'], ['ele', 'Ele'], ['ela', 'Ela']], // changes the height a little and the greeting two people do
    age: [['bebe', 'Bebê de colo'], ['pequena', 'Criança pequena'], ['crianca', 'Criança'], ['adolescente', 'Adolescente'], ['adulto', 'Adulto'], ['velho', 'Velho']],
    height: SIZES, weight: SIZES, build: [['regular', 'Regular'], ['forte', 'Forte']],
    hairVira: [['normal', 'Normal'], ['espelhado', 'Espelhado']], hairBase: [['natural', 'Natural'], ['undercut', 'Undercut']], hairLuzes: [['nao', 'Sem luzes'], ['sim', 'Com luzes']],
    hair: [['careca', 'Bem curto careca'], ['raspado', 'Bem curto máquina'], ['curto', 'Bem curto curto'], ['textura', 'Bem curto texturizado'], ['pixie', 'Liso pixie'], ['chanel', 'Liso chanel'], ['longo', 'Liso longo'], ['chanelfranja', 'Franja reta chanel'], ['franjam', 'Franja reta médio'], ['franjareta', 'Franja reta longo'], ['cortina', 'Ondulado curto'], ['ondam', 'Ondulado médio'], ['ondulado', 'Ondulado longo'], ['cachos', 'Cacheado curto'], ['cachem', 'Cacheado médio'], ['cacheado', 'Cacheado longo'], ['blackc', 'Black power curto'], ['black', 'Black power médio'], ['blackg', 'Black power longo'], ['social', 'De lado curto'], ['delado', 'De lado médio'], ['franja', 'De lado longo'], ['topete', 'Topete curto'], ['topetem', 'Topete médio'], ['pompadour', 'Topete longo'], ['espetadoc', 'Espetado curto'], ['espetado', 'Espetado médio'], ['espetadol', 'Espetado longo'], ['moicano', 'Moicano curto'], ['moicanom', 'Moicano médio'], ['moicanol', 'Moicano longo'], ['mulletc', 'Mullet curto'], ['mullet', 'Mullet médio'], ['mulletl', 'Mullet longo'], ['nago', 'Tranças nagô'], ['boxeadora', 'Tranças boxeadora'], ['trancasm', 'Tranças médio'], ['trancas', 'Tranças longo'], ['dreadsc', 'Dreads curto'], ['dreads', 'Dreads médio'], ['dreadsl', 'Dreads longo'], ['samurai', 'Coque samurai'], ['coque', 'Coque alto'], ['preso', 'Coque baixo'], ['raboc', 'Rabo de cavalo curto'], ['rabo', 'Rabo de cavalo médio'], ['rabol', 'Rabo de cavalo longo'], ['trancac', 'Trança de lado curto'], ['tranca', 'Trança de lado médio'], ['trancal', 'Trança de lado longo'], ['chiquinhasc', 'Chiquinhas curto'], ['chiquinhas', 'Chiquinhas médio'], ['chiquinhasl', 'Chiquinhas longo']],
    top: [['camiseta', 'Camiseta'], ['listrada', 'Listrada'], ['regata', 'Regata'], ['moletom', 'Moletom'], ['jaqueta', 'Jaqueta'], ['social', 'Camisa'], ['macacao', 'Macacão'], ['polo', 'Polo'], ['estampada', 'Estampada'], ['cachecol', 'Cachecol'], ['bolsa', 'Bolsa de lado'], ['time', 'Camisa de time'], ['vestido', 'Vestido'], ['babado', 'Vestido com babado'], ['trico', 'Tricô'], ['coracao', 'Camiseta de coração'], ['estrela', 'Camiseta de estrela'], ['capivara', 'Camiseta de capivara'], ['florida', 'Camisa florida'], ['flanela', 'Camisa xadrez'], ['blazer', 'Blazer'], ['natal', 'Suéter de Natal']],
    bottom: [['calca', 'Calça'], ['bermuda', 'Bermuda'], ['saia', 'Saia'], ['longa', 'Saia longa'], ['jogging', 'Jogging'], ['rasgada', 'Calça rasgada'], ['cargo', 'Calça cargo'], ['pijama', 'Calça listrada']],
    shoe: [['classico', 'Tênis clássico'], ['solabranca', 'Casual'], ['lona', 'Lona cano baixo'], ['canoalto', 'Lona cano alto'], ['xadrez', 'Slip-on xadrez'], ['skate', 'Skate'], ['listras', 'Três listras'], ['corrida', 'Corrida'], ['basquete', 'Basquete'], ['bota', 'Botinha'], ['luzinha', 'Tênis de luzinha'], ['patins', 'Patins'], ['galocha', 'Galocha'], ['pantufa', 'Pantufa de coelho'], ['sapatilha', 'Sapatilha'], ['coturno', 'Coturno'], ['salto', 'Salto'], ['chinelo', 'Chinelo de dedo'], ['slide', 'Slide com meia'], ['sandalia', 'Sandália'], ['descalco', 'Descalço']],
    face: [['nada', 'Nada'], ['oculos', 'Óculos'], ['redondos', 'Redondos'], ['escuros', 'Óculos escuros'], ['coracao', 'Óculos de coração'], ['gatinho', 'Óculos gatinho']],
    beard: [['nada', 'Nada'], ['rala', 'Por fazer'], ['bigode', 'Bigode'], ['bigodebarbicha', 'Bigode e barbicha'], ['barbicha', 'Barbicha'], ['cavanhaque', 'Cavanhaque'], ['barba', 'Barba'], ['longa', 'Barba longa']],
    head: [['nada', 'Nada'], ['bone', 'Boné'], ['gorro', 'Gorro'], ['fones', 'Fones'], ['coroa', 'Coroa'], ['gato', 'Orelhas de gato'], ['sapo', 'Capuz de sapo'], ['oculos', 'Óculos na cabeça'], ['laco', 'Laço'], ['flor', 'Flor no cabelo'], ['palha', 'Chapéu de palha'], ['natal', 'Gorro de Natal'], ['cartola', 'Cartola'], ['coelho', 'Orelhas de coelho'], ['chef', 'Chapéu de chef'], ['capivara', 'Capuz de capivara'], ['marinheiro', 'Quepe de capitão']]
  };
  PARTS.cadeira = [['nada', 'Sem cadeira'], ['manual', 'Manual'], ['esportiva', 'Esportiva'], ['motorizada', 'Motorizada']];
  PARTS.eyes = [['padrao', 'Padrão'], ['asiatico', 'Asiático']];
  PARTS.brow = [['natural', 'Natural'], ['aberta', 'Arqueada aberta'], ['fechada', 'Arqueada fechada'], ['reta', 'Reta'], ['caida', 'Caída'], ['grossa', 'Grossa'], ['fina', 'Fina'], ['unida', 'Monocelha'], ['nada', 'Sem']];
  PARTS.phone = [['liso', 'Liso'], ['camera', 'Duas câmeras'], ['coracao', 'Capinha de coração'], ['coelho', 'Capinha de coelho'], ['dobravel', 'De dobrar'], ['antena', 'Tijolão']];
  // the phone from behind, as the others see it. C case, D its shadow, S screen, W light, K outline, R heart
  const PHONES = {
    liso: ['.KKKK.', 'KCCCCK', 'KCCCCK', 'KCWWCK', 'KCWWCK', 'KCCCCK', 'KDDDDK', '.KKKK.'], camera: ['.KKKK.', 'KKKCCK', 'KWKCCK', 'KKKCCK', 'KWKCCK', 'KKKCCK', 'KDDDDK', '.KKKK.'],
    coracao: ['.KKKK.', 'KCCCCK', 'KRCCRK', 'KRRRRK', 'KCRRCK', 'KCCCCK', 'KDDDDK', '.KKKK.'], coelho: ['KK..KK', 'KCKKCK', 'KCCCCK', 'KKCCKK', 'KCWWCK', 'KCCCCK', 'KDDDDK', '.KKKK.'],
    dobravel: ['.KKKK.', 'KCCCCK', 'KCWWCK', 'KCCCCK', 'KKKKKK', 'KDDDDK', 'KCCCCK', '.KKKK.'], antena: ['....K.', '....K.', 'KKKKKK', 'KCSSCK', 'KCCCCK', 'KDWDWK', 'KWDWDK', 'KKKKKK']
  };
  const COLORS = { cadeiraColor: CLOTH, phoneColor: CLOTH, skin: SKIN, hairColor: HAIRC, topColor: CLOTH, bottomColor: CLOTH, shoes: CLOTH, headColor: CLOTH, glassesColor: FRAME, eyeColor: EYES, beardColor: ['igual', ...HAIRC], browColor: ['igual', ...HAIRC], ligaColor: ['igual', ...CLOTH] }; // 'igual' follows the hair color; for the hair tie it picks one that stands out
  // Hair: few styles, each with three lengths. look.hair keeps the drawing itself, so what was saved before still works
  const ESTILOS = [{ id: 'raspado', nome: 'Bem curto', cortes: [['careca', 'Careca'], ['raspado', 'Máquina'], ['curto', 'Curto'], ['textura', 'Texturizado']] }, { id: 'liso', nome: 'Liso', cortes: [['pixie', 'Pixie'], ['chanel', 'Chanel'], ['longo', 'Longo']] }, { id: 'franja', nome: 'Franja reta', cortes: [['chanelfranja', 'Chanel'], ['franjam', 'Médio'], ['franjareta', 'Longo']] }, { id: 'ondulado', nome: 'Ondulado', cortes: [['cortina', 'Curto'], ['ondam', 'Médio'], ['ondulado', 'Longo']] }, { id: 'cacheado', nome: 'Cacheado', cortes: [['cachos', 'Curto'], ['cachem', 'Médio'], ['cacheado', 'Longo']] }, { id: 'black', nome: 'Black power', cortes: [['blackc', 'Curto'], ['black', 'Médio'], ['blackg', 'Longo']] }, { id: 'lado', nome: 'De lado', cortes: [['social', 'Curto'], ['delado', 'Médio'], ['franja', 'Longo']] }, { id: 'topete', nome: 'Topete', cortes: [['topete', 'Curto'], ['topetem', 'Médio'], ['pompadour', 'Longo']] }, { id: 'espetado', nome: 'Espetado', cortes: [['espetadoc', 'Curto'], ['espetado', 'Médio'], ['espetadol', 'Longo']] }, { id: 'moicano', nome: 'Moicano', cortes: [['moicano', 'Curto'], ['moicanom', 'Médio'], ['moicanol', 'Longo']] }, { id: 'mullet', nome: 'Mullet', cortes: [['mulletc', 'Curto'], ['mullet', 'Médio'], ['mulletl', 'Longo']] }, { id: 'trancas', nome: 'Tranças', cortes: [['nago', 'Nagô'], ['boxeadora', 'Boxeadora'], ['trancasm', 'Médio'], ['trancas', 'Longo']] }, { id: 'dreads', nome: 'Dreads', cortes: [['dreadsc', 'Curto'], ['dreads', 'Médio'], ['dreadsl', 'Longo']] }, { id: 'coque', nome: 'Coque', cortes: [['samurai', 'Samurai'], ['coque', 'Alto'], ['preso', 'Baixo']] }, { id: 'rabo', nome: 'Rabo de cavalo', cortes: [['raboc', 'Curto'], ['rabo', 'Médio'], ['rabol', 'Longo']] }, { id: 'trancalado', nome: 'Trança de lado', cortes: [['trancac', 'Curto'], ['tranca', 'Médio'], ['trancal', 'Longo']] }, { id: 'chiquinhas', nome: 'Chiquinhas', cortes: [['chiquinhasc', 'Curto'], ['chiquinhas', 'Médio'], ['chiquinhasl', 'Longo']] }];
  // cuts tied with a hair tie, that takes look.ligaColor
  const LIGAS = new Set('boxeadora trancasm trancas preso raboc rabo rabol trancac tranca trancal chiquinhasc chiquinhas chiquinhasl'.split(' '));
  // drawings that became a style plus options
  const ANTIGO = { mechas: { hair: 'ondam', hairLuzes: 'sim' }, medio: { hair: 'chanel' } };
  const BASE = { v: 1, name: '', cadeira: 'nada', cadeiraColor: CLOTH[8], genero: 'nada', age: 'adulto', height: 'M', weight: 'M', build: 'regular', skin: SKIN[1], hair: 'curto', hairVira: 'normal', hairBase: 'natural', hairLuzes: 'nao', hairColor: HAIRC[1], top: 'camiseta', topColor: CLOTH[7], bottom: 'calca', bottomColor: CLOTH[1], shoes: CLOTH[0], face: 'nada', glassesColor: FRAME[0], eyeColor: INK, eyes: 'padrao', brow: 'natural', browColor: 'igual', ligaColor: 'igual', pintas: [], beard: 'nada', beardColor: 'igual', shoe: 'classico', head: 'nada', headColor: CLOTH[3], phone: 'liso', phoneColor: CLOTH[6] };

  // the newest pieces, shown first at the clothes shop
  const NOVAS = { top: ['coracao', 'estrela', 'capivara', 'florida', 'flanela', 'blazer', 'natal'], bottom: ['cargo', 'pijama'], shoe: ['luzinha', 'patins', 'galocha', 'pantufa', 'sapatilha'], face: ['coracao', 'gatinho'], head: ['natal', 'cartola', 'coelho', 'chef', 'capivara', 'marinheiro'] };
  const LONG = ['moletom', 'jaqueta', 'social', 'trico', 'flanela', 'blazer', 'natal'];
  const YOUNG = ['bebe', 'pequena', 'crianca'];
  // Rows and columns of the base drawing to drop (in this order) or repeat, so pixels stay crisp
  const CUT = { torso: [21, 23, 20, 22], col: [10, 13, 9, 14] };
  const ADD = { torso: [21, 23], col: [10, 13] };
  // age: [leg rows, torso rows, body columns]
  const AGE = { pequena: [-3, -3, -2], crianca: [-2, -1, -2], adolescente: [-1, 0, -1], adulto: [0, 0, 0], velho: [0, 0, 0] };
  const TALL = { S: [-1, -1], M: [0, 0], L: [1, 1], XL: [3, 2] }, TALLK = { S: [0, -1], M: [0, 0], L: [1, 0], XL: [1, 1] };
  // From the teenage years on, a man of a size is a little taller than a woman of the same size
  const tallOf = L => { const kid = YOUNG.includes(L.age), [l, t] = (kid ? TALLK : TALL)[L.height], top = !kid && L.height === 'XL'; return [['adolescente', 'adulto', 'velho'].includes(L.age) ? l + (L.genero === 'ele' && !top ? 1 : L.genero === 'ela' && top ? -1 : 0) : l, t]; };
  const WIDE = { S: -2, M: 0, L: 2, XL: 4 }, WIDEK = { S: -1, M: 0, L: 2, XL: 3 };
  function lines(from, to, n, cut, add) {
    const drop = n < 0 ? cut.slice(0, -n) : [], r = [];
    for (let i = from; i <= to; i++) { if (drop.includes(i)) continue; r.push(i); for (let k = 0; k < n; k++) if (add[k % add.length] === i) r.push(i); }
    return r;
  }

  function clean(o) {
    o = o && typeof o === 'object' ? o : {};
    const r = Object.assign({}, BASE);
    if (Object.hasOwn(ANTIGO, o.hair)) o = { ...o, ...ANTIGO[o.hair] };
    r.name = typeof o.name === 'string' ? [...o.name.replace(/\s+/g, ' ')].slice(0, 16).join('') : '';
    for (const k in PARTS) if (PARTS[k].some(p => p[0] === o[k])) r[k] = o[k];
    for (const k in COLORS) if (COLORS[k].includes(o[k])) r[k] = o[k];
    r.pintas = []; if (Array.isArray(o.pintas)) for (const q of o.pintas.slice(0, 30)) if (Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[0] >= -6 && q[0] <= 5 && q[1] >= -5 && q[1] <= 6 && (q[2] === 1 || q[2] === 2)) r.pintas.push([q[0], q[1], q[2]]);
    if (o.beard === undefined && (o.face === 'barba' || o.face === 'bigode')) r.beard = o.face; // looks saved before beard had its own key
    if (YOUNG.includes(r.age)) r.beard = 'nada';
    if (r.age === 'bebe') { r.build = 'regular'; r.cadeira = 'nada'; }
    return r;
  }
  function mix(a, b, t) {
    const n = s => [1, 3, 5].map(i => parseInt(s.substr(i, 2), 16)), p = n(a), q = n(b);
    return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const dk = (c, t = .26) => mix(c, '#2a2350', t), lt = (c, t = .28) => mix(c, '#fff4d8', t);

  // Feet, toe to the right. Rows: ankle, instep, toe box, sole. F shoe, f light, D dark, W white, C sock,
  // A accent, G gum, S skin, s skin shadow, K ink, L lace (white in front, shoe color from behind), . empty
  const FOOT = {
    classico: ['CCCC..', 'FFLF..', 'FFFFFf', 'WWWWWW'],
    solabranca: ['CCCC..', 'DFLF..', 'DDFFFF', 'WWWWWW'],
    lona: ['CCCC..', 'FFLF..', 'FFFLWW', 'WWWWWW'],
    canoalto: ['FFLF..', 'FWFL..', 'FFFLWW', 'WWWWWW'],
    xadrez: ['CCCC..', 'FWFW..', 'WFWFFF', 'WWWWWW'],
    skate: ['CCCC..', 'FFLF..', 'WWFFFF', 'GGGGGG'],
    listras: ['CCCC..', 'FWFW..', 'WFWFWF', 'GGGGGG'],
    corrida: ['CCCC..', 'AFLF..', 'FAAFFf', 'AWWWWA'],
    basquete: ['FAFL..', 'FFLFF.', 'FAAFFF', 'WWWAAW'],
    bota: ['FDFF..', 'FDFF..', 'FFFFFf', 'KKDKKK'],
    coturno: ['FFLF..', 'FFLFF.', 'FFFFFf', 'GGGGGG'],
    salto: ['SSSS..', 'FSSS..', 'FFSSFF', 'F..FFF'],
    chinelo: ['SSSS..', 'FSSS..', 'SFFFSS', 'FFFFFF'],
    slide: ['CCCC..', 'CCCC..', 'CFFFFC', 'DDDDDD'],
    sandalia: ['SSSS..', 'FSFS..', 'FSFFSS', 'GGGGGG'],
    luzinha: ['CCCC..', 'FFLF..', 'FFFFFf', 'AWAWAW'],
    patins: ['FFLF..', 'FFLFF.', 'WWWWWW', 'K.KK.K'],
    galocha: ['FfFF..', 'FfFF..', 'FfFFFF', 'DDDDDD'],
    pantufa: ['SSSS..', 'FFFF..', 'FFFKFA', 'ffffff'],
    sapatilha: ['SSSS..', 'SSSS..', 'FSSSFF', 'DFFFFF'],
    descalco: ['SSSS..', 'SSSS..', 'SSSSSS', 'sSSSsS']
  };

  // Eyes by age, drawn from column x and row 12. K pupil, C iris, k lighter iris, W glint, l lashes, . skin
  const EYE = {
    bebe: ['WKK', 'CKC', 'CCk'],
    pequena: ['WK', 'CC', 'kC'],
    crianca: ['WK', 'CK', 'CC'],
    adolescente: ['ll', 'WK', 'CC'],
    adulto: ['..', 'WK', 'CC'],
    velho: ['..', 'WK', 'CC']
  };

  // Almond shape with a soft lid line that runs one pixel past the outer corner (column 0, mirrored for the other eye)
  const ALMOND = {
    bebe: ['....', 'lKKK', '.WCC', '.CCC'],
    pequena: ['...', 'lKK', '.WC', '.CC'],
    crianca: ['...', 'lKK', '.WC', '.CC'],
    adolescente: ['...', 'lKK', '.WC'],
    adulto: ['...', 'lKK', '.WC'],
    velho: ['...', 'lKK', '.WC']
  };

  // Arms for dancing: [arm on the left of the screen, arm on the right]
  const UPARM = [[0, 0], [3, -3], [3, -10]], OUTARM = [[0, 0], [3, 1], [6, 0]], DISCO = [[0, 0], [3, -3], [6, -9]], HIP = [[0, 0], [3, 3], [0, 5]], CHOP = [[0, 0], [4, 1], [4, -4]], DROP = [[0, 0], [4, 1], [4, 6]], CLAP = [[0, 0], [2, -7], [-3, -13]], CHEST = [[0, 0], [2, 3], [-2, 3]], LOW = [[0, 0], [3, 4], [5, 6]];
  const ARMS = { alto: [UPARM, UPARM], lados: [OUTARM, OUTARM], aponta: [HIP, DISCO], apontaE: [DISCO, HIP], ladoD: [CHEST, OUTARM], ladoE: [OUTARM, CHEST], peito: [CHEST, CHEST], roboA: [CHOP, DROP], roboB: [DROP, CHOP], roboC: [DROP, DROP], palmas: [CLAP, CLAP], timidoE: [HIP, LOW], timidoD: [LOW, HIP], onda: [LOW, UPARM], ondaE: [UPARM, LOW] };
  const colOf = (u, c) => [c, c + 1, c - 1, c + 2, c - 2].map(q => u.indexOf(q)).find(i => i >= 0) ?? 0; // children lose some columns
  const REACH = { maoA: [[0, 0], [4, -3], [8, -7]], maoF: [[0, 0], [4, 3], [9, 2]], maoB: [[0, 0], [4, 4], [8, 6]], cotovelo: [[0, 0], [7, 1], [3, 4]] };
  let CHIN = 0, BODY = null; // where the last drawing put the head, the shoulders and the near arm
  let hand = null; // where the last gesture put the hand, relative to the anchor
  function build(L, view, pose, K, sign, breath = 0, vazia = false) {
    // view: "se" and "ne" are the diagonals, "e" the profile, "s" the front, "n" the back. The left ones are mirrored
    const back = view[0] === 'n', side = view === 'e', front = view === 's', rear = view === 'n', flat = side || front || rear;
    // Three layers on a 24x40 base grid: hair behind the body, body, head.
    // Head x 6..17, y 5..17. Torso x 8..15, y 18..24 (arms 6..7 and 16..17). Legs y 25..32.
    const grid = () => new Array(GW * GH).fill(null), G = [grid(), grid(), grid(), grid(), grid(), grid()], feet = {};
    let g = G[1];
    const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < GW && y < GH) g[y * GW + x] = c; };
    const box = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
    const blob = (x, y, w, h, c, r = 1) => { for (let j = 0; j < h; j++) { const t = Math.max(0, r - j, r - (h - 1 - j)); box(x + t, y + j, w - 2 * t, 1, c); } };
    const ell = (cx, cy, rx, ry, c) => { for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c); };
    const R = (y, a, b, c) => box(a, y, b - a + 1, 1, c);
    const sit = pose === 'sit', dash = /^d[0-3]$/.test(pose), ph = pose[0] === 'p' ? pose.slice(1) / FRAMES : dash ? pose[1] / 4 : -1, wk = ph >= 0, fr = wk ? Math.floor(ph * 8) : -1, d = sit ? 2 : 0;
    // Foot cycle. On the ground (first half) it moves back at the speed of the floor, so it never slides.
    // In the air it swings forward, heel up first and toe up before landing. f along the path, tilt 1 heel up, -1 toe up
    const step = p => {
      p %= 1; if (p < .5) return { f: 1 - 4 * p, up: 0, knee: p < .25 ? .5 : 0, tilt: p < .04 ? -1 : p > .4 ? 1 : 0 };
      const q = (p - .5) * 2; return { f: -Math.cos(Math.PI * q), up: 2.6 * Math.sin(Math.PI * Math.pow(q, .8)), knee: 2.2 * Math.sin(Math.PI * Math.min(1, q * 1.1)), tilt: q < .45 ? 1 : q > .75 ? -1 : 0 };
    };
    // In a wheelchair both arms push at the same time, and the hands stay on the armrests when there is a motor
    const wheels = L.cadeira !== 'nada' && L.age !== 'bebe' && !sit && pose !== 'lie' ? L.cadeira : '', push = !wheels || wheels === 'motorizada' || dash ? null : step(ph * 2);
    const still = { f: 0, up: 0, knee: 0, tilt: 0 }, near = wheels ? wk && push || still : wk ? step(ph) : still, far0 = wheels ? near : wk ? step(ph + .5) : still;
    const lean = dash && !wheels ? 1 : 0, drop = !wheels && (dash || wk && Math.abs(near.f) > .55) ? 1 : 0;         // body sinks when the legs are apart
    const baby = L.age === 'bebe', old = L.age === 'velho', kid = YOUNG.includes(L.age);
    const [al, at, ac] = AGE[L.age] || [0, 0, 0], [hl, ht] = tallOf(L);
    const N = 5 + al + hl, reach = reachOf(N) + lean;  // trouser rows and stride
    const S = L.skin, Sd = dk(S, .2), T = L.topColor, Td = dk(T, .22), Tm = dk(T, .1), Tl = lt(T, .22), CR = '#fff1d8', CRd = dk(CR, .16);
    const over = L.top === 'macacao', frill = L.top === 'babado', dress = L.top === 'vestido' || frill, B = over || dress ? T : L.bottomColor, Bd = dk(B, .2), F = L.shoes, Fd = dk(F, .22);
    const kind = over ? 'calca' : dress ? 'saia' : L.bottom, style = ['jogging', 'rasgada', 'cargo', 'pijama'].includes(kind) ? 'calca' : kind;
    const HC = L.hairColor, Hd = dk(HC, .3), Hl = lt(HC, .25);
    const BC = L.beardColor === 'igual' ? HC : L.beardColor, BCd = dk(BC, .3), BCl = lt(BC, .25);

    if (baby) babyBody(); else {
      // Legs: trousers, light hem or sock, shoe. The hip stays, the foot follows the step
      g = G[3];
      // The far foot stands one row higher, which gives the pair some depth
      const leg = (x, y, len, far, st) => {
        g = G[far ? 3 : 4];
        const n = Math.max(1, len - (far ? 1 : 0)), at = () => x;
        const c = far ? Bd : B, s = far ? Sd : S, cut = style === 'calca' ? n : style === 'bermuda' ? Math.min(n, Math.round(len * .6)) : 0;
        for (let j = 0; j < n; j++) { const a = at(j); box(a, y + j, 4, 1, j < cut ? c : s); if (kind === 'jogging' && !far && j < cut) px(a, y + j, CR); if (kind === 'rasgada' && n > 2 && j === n >> 1) box(a + 1, y + j, 2, 1, s); }
        feet[far ? 'far' : 'near'] = [at(n), y + n];
      };
      if (sit) {
        const c = Math.max(-1, Math.min(0, N - 5));
        leg(back ? 13 : 14, 27, 2 + c, true, still); leg(back ? 9 : 10, 27, 2 + c, false, still);
        box(8, 25, back ? 9 : 10, 3, B); R(27, 8, back ? 16 : 17, Bd);
        if (style === 'bermuda' || style === 'saia') box(back ? 15 : 16, 25, 2, 3, S);
      } else if (!wk && !flat && !wheels) { leg(12, 25, N, true, far0); leg(8, 25, N, false, near); }
      if (!sit && !wheels && (style === 'saia' || style === 'longa')) {
        g = G[5]; const n = frill ? Math.max(3, N - 1) : style === 'saia' ? Math.max(2, N - 1) : N + 1, sw = wk && !front && !rear ? Math.round(near.f) : 0;
        if (side) { box(9, 25, 6, 1, B); box(8, 26, 8, n - 1, B); box(8, 25, 2, n, Bd); R(24 + n, 8 + Math.min(0, sw), 15 + Math.max(0, sw), Bd); box(12 + sw, 27, 1, Math.max(0, n - 3), Bd); }
        else { box(8, 25, 8, 1, B); box(7, 26, 10, n - 1, B); box(15, 25, 2, n, Bd); R(24 + n, 7 + Math.min(0, sw), 16 + Math.max(0, sw), Bd); for (const a of [10, 13]) box(a + sw, 27, 1, Math.max(0, n - 3), Bd); }
        if (frill && side) { R(25, 9, 14, CR); if (n > 2) R(26, 8, 15, CR); if (n > 3) for (let i = 8; i < 16; i += 2) px(i, 27, CR); }
        else if (frill) { box(8, 25, 7, 1, CR); px(15, 25, CRd); if (n > 2) { R(26, 7, 15, CR); px(16, 26, CRd); } if (n > 3) for (let i = 7; i < 16; i += 2) px(i, 27, CR); }
      }
      g = G[1];

      // Torso and arms
      const y = 18 + d, shirt = over || frill ? CR : T, sh = dk(shirt, .22), sm = dk(shirt, .1), light = lt(shirt, .22);
      const long = LONG.includes(L.top), bare = L.top === 'regata' || frill;
      // both: the two hands hold the thing, so neither arm swings. busy: in profile the only arm in sight is the one holding
      const both = ['duas', 'cel', 'cel2'].includes(sign), busy = both || ['bebe', 'vira', 'canta'].includes(sign);
      const arm = (x, st, far) => {
        // Arms swing against the legs. Seen from the front or the back they get shorter instead of moving sideways
        const f = K ? 0 : -st.f, sw = side ? f * (kid ? 3 : 4) * (dash ? 1.2 : 1) : front || rear ? 0 : f * (kid ? 1.4 : 2.4) * (dash ? 1.3 : 1);
        const n = K ? 4 : front || rear ? (f > .3 ? 4 : f < -.3 ? 5 : 6) : Math.abs(sw) > 2 ? 5 : 6, c = far ? sh : wk ? dk(shirt, .16) : sm, s = far && !front && !rear ? Sd : S, sl = bare ? 0 : long ? (K ? n : n - 1) : 2;
        for (let j = 0; j < n; j++) {
          const a = x + Math.round(sw * j / (n - 1)); box(a, y + 1 + j, 2, 1, j < sl ? c : s);
          if (j === 1 && ['listrada', 'time', 'polo'].includes(L.top)) R(y + 2, a, a + 1, L.top === 'polo' ? light : far ? CRd : CR);
        }
        if (L.top === 'estampada') px(x + (far ? 0 : 1), y + 1, CR);
      };
      if (side) { if (wk && !busy) arm(12, far0, true); } else if (!sign) arm(16, far0, true);
      if (side) sideTorso(); else {
      box(8, y, 8, 7, shirt); box(15, y + 1, 1, 6, sh); R(y + 6, 8, 15, sh);
      px(7, y, bare ? S : sm); px(16, y, bare ? Sd : sh);
      if (!back && !long && !['polo', 'cachecol'].includes(L.top)) R(y, 11, 14, Sd);
      if (bare && !back) { px(10, y, shirt); R(y, 11, 14, S); R(y + 1, 12, 13, S); }
      if (L.top === 'listrada') for (const i of [1, 3, 5]) { R(y + i, 8, 14, CR); px(15, y + i, CRd); }
      if (L.top === 'moletom') { if (back) { R(y, 9, 14, Td); R(y + 1, 10, 13, Td); } else { R(y, 9, 14, Td); px(11, y + 1, CR); px(13, y + 1, CR); px(11, y + 2, CR); px(13, y + 2, CR); box(10, y + 4, 5, 2, Td); } }
      if (L.top === 'trico') { for (const i of [9, 11, 13]) box(i, y + 1, 1, 5, Tl); for (const i of [10, 12, 14]) for (const j of [2, 4]) px(i, y + j, Td); if (!back) { R(y, 11, 14, S); R(y + 1, 12, 13, Sd); } R(y + 6, 8, 15, Td); }
      if (L.top === 'jaqueta') { if (!back) { box(11, y, 1, 7, Td); box(14, y, 1, 7, Td); box(12, y, 2, 7, CR); px(9, y + 1, Tl); px(9, y + 2, Tl); } else R(y + 1, 9, 14, Td); }
      if (L.top === 'social') { if (!back) { box(12, y, 1, 7, Td); px(11, y, Tl); px(13, y, Tl); px(10, y + 1, Tl); px(14, y + 1, Tl); px(12, y + 2, CR); px(12, y + 4, CR); R(y + 3, 9, 10, Td); } else R(y + 1, 8, 15, Td); }
      if (L.top === 'polo') { R(y, 9, 14, Tl); if (!back) { box(12, y + 1, 1, 2, Td); px(12, y + 1, CR); } }
      if (L.top === 'estampada') for (let j = 1; j < 6; j++) for (let i = 8; i < 16; i++) if ((i + j) % 2 && i > 8 - (j % 2)) px(i, y + j, i > 13 ? CRd : CR);
      const deco = (rows, x, yy, pal) => rows.forEach((row, j) => [...row].forEach((c, i) => { if (pal[c]) px(x + i, yy + j, pal[c]); })), warm = ['#cf4632', '#8e4a60', '#c9616b', '#e58bab', '#ea9a3e', '#dca24e'].includes(T);
      if (!back) {
        if (L.top === 'coracao') deco(['h.h', 'hhh', '.h.'], 10, y + 2, { h: warm ? CR : '#cf4632' });
        if (L.top === 'estrela') deco(['..e..', 'eeeee', '.eee.', '.e.e.'], 9, y + 2, { e: ['#f2cf56', '#dca24e', '#ea9a3e'].includes(T) ? '#7c58ab' : '#f2cf56' });
        if (L.top === 'capivara') deco(['b..b.', 'bbbbb', 'bkbkb', '.nnn.'], 9, y + 1, { b: '#a5703f', k: INK, n: '#5a3a26' });
      }
      if (L.top === 'florida') { const k = warm ? '#f2cf56' : '#e58bab'; for (const [i, j] of [[9, 1], [13, 2], [10, 4], [14, 5], [8, 5], [12, 0]]) { px(i, y + j, k); px(i + 1, y + j, CR); px(i, y + j + 1, '#4f9e5e'); } if (!back) { box(12, y + 1, 1, 6, Td); px(11, y, S); px(12, y, S); px(13, y, S); } }
      if (L.top === 'flanela') { for (const j of [1, 4]) R(y + j, 8, 15, Td); for (const i of [9, 12, 15]) for (let j = 0; j < 7; j++) px(i, y + j, j === 1 || j === 4 ? dk(T, .5) : Td); for (const j of [2, 5]) R(y + j, 10, 11, Tl); if (!back) { px(11, y, Tl); px(13, y, Tl); px(12, y, CR); } }
      if (L.top === 'blazer') { if (back) box(12, y + 2, 1, 5, Td); else { box(11, y, 3, 4, '#fbfcff'); px(12, y + 4, '#fbfcff'); box(12, y, 1, 4, warm ? '#2f3448' : '#cf4632'); for (const [i, j] of [[10, 0], [10, 1], [11, 3], [14, 0], [14, 1], [13, 3]]) px(i, y + j, Td); px(12, y + 5, '#f2cf56'); px(9, y + 2, '#fbfcff'); } }
      if (L.top === 'natal') { for (let i = 8; i < 16; i++) { px(i, y + 1, i % 2 ? CR : Td); px(i, y + 5, i % 2 ? Td : CR); } if (!back) { deco(['a..a', '.bb.', '.kk.', '.rr.'], 10, y + 2, { a: '#e5cdae', b: '#a5703f', k: '#80553a', r: '#fbfcff' }); px(11, y + 5, '#cf4632'); px(12, y + 5, '#cf4632'); } R(y, 10, 14, Td); R(y + 6, 8, 15, CR); }
      if (L.top === 'time') { for (const a of [9, 13]) box(a, y, 2, 7, CR); if (back) { box(10, y + 2, 4, 3, INK); px(11, y + 3, CR); px(12, y + 3, CR); } else R(y, 11, 14, Sd); }
      if (over) { box(8, y + 3, 8, 4, T); box(15, y + 3, 1, 4, Td); box(9, y, 1, 3, T); box(14, y, 1, 3, Td); if (!back) { px(9, y + 3, '#f2cf56'); px(14, y + 3, '#f2cf56'); R(y + 5, 11, 12, Td); } }
      if (frill) { box(9, y, 1, 2, T); box(14, y, 1, 2, Td); if (!back) { px(9, y + 2, '#e8a58c'); px(14, y + 2, '#e8a58c'); } R(y + 5, 8, 14, mix(CR, '#e8a58c', .6)); }
      else if (dress) { R(y + 4, 8, 15, Td); if (!back) { px(12, y + 2, Tl); } R(y + 6, 8, 15, T); }
      if (L.top === 'bolsa') for (let i = 0; i < 7; i++) px(back ? 8 + i : 15 - i, y + i, '#5e3b26');
      }
      if (!side) { if (!ARMS[sign] && (!both || back)) arm(6, near, false); } else if (!sign) arm(11, near, false);
      if (L.top === 'bolsa' && side) { blob(8, y + 5, 6, 5, '#80553a'); R(y + 6, 9, 12, '#b07f55'); px(11, y + 7, '#f2cf56'); }
      else if (L.top === 'bolsa' && !back) { blob(5, y + 5, 6, 5, '#80553a'); R(y + 6, 6, 9, '#b07f55'); px(8, y + 7, '#f2cf56'); }
      if (L.top === 'cachecol' && !side) { const k = ['#cf4632', '#ea9a3e', '#8e4a60', '#e58bab'].includes(T) ? CR : '#cf4632'; R(y, 7, 16, k); R(y + 1, 8, 15, dk(k)); if (!back) { box(9, y + 1, 3, 4, k); box(11, y + 1, 1, 4, dk(k)); R(y + 5, 9, 11, lt(k, .6)); } }
    }

    // Torso in profile, chest to the right
    function sideTorso() {
      const y = 18, shirt = over || frill ? CR : T, sh = dk(shirt, .22);
      box(9, y, 6, 7, shirt); box(9, y + 1, 1, 6, sh); R(y + 6, 9, 14, sh);
      if (![...LONG, 'polo', 'cachecol', 'florida'].includes(L.top)) R(y, 12, 14, Sd);
      if (L.top === 'regata' || frill) { R(y, 10, 14, S); px(14, y + 1, S); }
      if (L.top === 'listrada') for (const i of [1, 3, 5]) { R(y + i, 10, 14, CR); px(9, y + i, CRd); }
      if (L.top === 'moletom') { box(8, y, 3, 3, Td); R(y, 9, 14, Td); px(14, y + 1, CR); px(14, y + 2, CR); box(13, y + 4, 2, 2, Td); }
      if (L.top === 'trico') { box(10, y + 1, 1, 5, Tl); box(13, y + 1, 1, 5, Tl); for (const j of [2, 4]) { px(12, y + j, Td); px(14, y + j, Td); } R(y, 13, 14, S); R(y + 6, 9, 14, Td); }
      if (L.top === 'jaqueta') { box(14, y, 1, 7, CR); box(13, y, 1, 7, Td); }
      if (L.top === 'social') { R(y, 12, 14, Tl); box(14, y + 1, 1, 6, Td); px(14, y + 2, CR); px(14, y + 4, CR); }
      if (L.top === 'polo') { R(y, 10, 14, Tl); px(14, y + 1, CR); }
      if (L.top === 'estampada') for (let j = 1; j < 6; j++) for (let i = 9; i < 15; i++) if ((i + j) % 2) px(i, y + j, i < 11 ? CRd : CR);
      const warm = ['#cf4632', '#8e4a60', '#c9616b', '#e58bab', '#ea9a3e', '#dca24e'].includes(T);
      if (L.top === 'coracao') { box(13, y + 2, 2, 2, warm ? CR : '#cf4632'); px(14, y + 4, warm ? CR : '#cf4632'); }
      if (L.top === 'estrela') { const k = ['#f2cf56', '#dca24e', '#ea9a3e'].includes(T) ? '#7c58ab' : '#f2cf56'; box(13, y + 3, 2, 2, k); px(14, y + 2, k); }
      if (L.top === 'capivara') { box(13, y + 2, 2, 2, '#a5703f'); px(14, y + 4, '#5a3a26'); px(13, y + 1, '#a5703f'); }
      if (L.top === 'florida') { const k = warm ? '#f2cf56' : '#e58bab'; for (const [i, j] of [[10, 1], [13, 3], [10, 5], [12, 0]]) { px(i, y + j, k); px(i + 1, y + j, CR); px(i, y + j + 1, '#4f9e5e'); } }
      if (L.top === 'flanela') { for (const j of [1, 4]) R(y + j, 9, 14, Td); for (const i of [11, 14]) box(i, y, 1, 7, Td); }
      if (L.top === 'blazer') { box(14, y, 1, 3, '#fbfcff'); px(13, y, '#fbfcff'); box(13, y + 1, 1, 6, Td); px(14, y + 5, '#f2cf56'); }
      if (L.top === 'natal') { for (let i = 9; i < 15; i++) { px(i, y + 1, i % 2 ? CR : Td); px(i, y + 5, i % 2 ? Td : CR); } R(y + 6, 9, 14, CR); }
      if (L.top === 'time') box(12, y, 2, 7, CR);
      if (over) { box(9, y + 3, 6, 4, T); box(9, y + 3, 1, 4, Td); box(11, y, 1, 3, T); px(14, y + 3, '#f2cf56'); }
      if (frill) { box(11, y, 1, 2, T); R(y + 5, 9, 14, mix(CR, '#e8a58c', .6)); }
      else if (dress) { R(y + 4, 9, 14, Td); R(y + 6, 9, 14, T); }
      if (L.top === 'bolsa') for (let i = 0; i < 6; i++) px(14 - i, y + i, '#5e3b26');
      if (L.top === 'cachecol') { const k = ['#cf4632', '#ea9a3e', '#8e4a60', '#e58bab'].includes(T) ? CR : '#cf4632'; R(y, 8, 15, k); R(y + 1, 9, 14, dk(k)); box(13, y + 1, 2, 4, k); R(y + 5, 13, 14, lt(k, .6)); }
    }

    function babyBody() {
      if (wk) {
        // Crawling
        const a = [1, 1, 0, -1, -1, -1, 0, 1][fr];
        box(13 + a, 32, 2, 3, Td); R(35, 13 + a, 14 + a, Sd);
        blob(4, 28, 12, 6, T, 2); R(33, 6, 14, Td); R(28, 6, 11, Tl);
        blob(4 + a, 31, 5, 5, Tm); box(2 + a, 34, 3, 2, F); box(10 - a, 32, 3, 3, Tm); R(35, 10 - a, 12 - a, S);
      } else {
        box(16, 30, 2, 3, Fd); box(13, 31, 4, 2, Td);
        blob(7, 27, 10, 9, T, 2); box(15, 29, 1, 5, Td); R(35, 9, 14, Td);
        if (!back) { px(12, 28, CR); px(12, 30, CR); }
        box(back ? 9 : 10, 32, 6, 3, Tm); box(back ? 15 : 16, 32, 2, 4, F); px(back ? 16 : 17, 35, Fd);
        blob(5, 28, 3, 4, Tm); box(5, 31, 2, 2, S); box(17, 28, 1, 3, Td); px(17, 31, Sd);
      }
    }

    // Head
    const mechas = L.hair === 'mechas', st = mechas ? 'ondulado' : L.hair, curl = (x, y) => { blob(x, y, 3, 3, HC); px(x + 1, y + 1, Hd); px(x, y + 1, Hl); }, tall = ['bone', 'gorro', 'sapo', 'palha', 'natal', 'cartola', 'chef', 'capivara', 'marinheiro'].includes(L.head) ? 8 : L.head === 'coroa' ? 5 : 0;
    const cap = c => { R(5, 8, 16, c); R(6, 7, 16, c); box(6, 7, 12, 3, c); };
    const shine = () => { R(7, 10, 12, Hl); R(8, 8, 9, Hl); px(14, 6, Hd); px(14, 7, Hd); R(8, 12, 13, Hd); R(9, 9, 11, Hd); };
    const tie = '#cf4632';
    g = G[0];
    if (side) {
      if (st === 'rabo') { blob(1, 9, 6, 11, HC, 2); box(3, 12, 1, 6, Hd); }
      if (st === 'preso') { blob(3, 10, 4, 5, HC); px(4, 13, Hd); }
      if (st === 'black') ell(10.5, 9.5, 9, 8.6, HC);
      if (st === 'cachos') for (const [a, b] of [[4, 8], [3, 11], [4, 14]]) curl(a, b);
    } else if (!back) {
      if (st === 'longo') blob(5, 7, 14, 17, Hd, 2);
      if (st === 'chanel') blob(5, 7, 14, 11, Hd, 2);
      if (st === 'ondulado') { blob(5, 7, 14, 14, Hd, 2); for (let i = 9; i < 20; i += 3) { px(4, i, HC); px(19, i, Hd); } }
      if (st === 'medio') blob(5, 7, 14, 10, Hd, 2);
      if (st === 'cachos') { blob(4, 8, 16, 9, Hd, 2); for (const [a, b] of [[3, 9], [2, 12], [3, 15], [18, 9], [19, 12], [18, 15]]) curl(a, b); }
      if (st === 'rabo') { blob(2, 8, 5, 11, HC, 2); box(4, 11, 1, 6, Hd); }
      if (st === 'preso') { blob(3, 9, 4, 5, HC); px(4, 12, Hd); }
      if (st === 'chiquinhas') { blob(2, 10, 5, 8, HC); box(3, 12, 1, 4, Hd); blob(17, 10, 5, 8, Hd); }
      if (st === 'black') ell(11.5, 9.5, 9, 8.6, HC);
    }
    const eye = (x, lens) => {
      if (sign === 'abraco' && !lens) { const c = front ? (x < 12 ? 8 : 15) : 15; px(c, 13, INK); px(c - 1, 14, INK); px(c + 1, 14, INK); return; } // happy closed eyes
      if (pose === 'lie' || sign === 'beijo' || sign === 'abraco' || sign === 'dorme') { const w = baby ? 3 : 2; R(14, x, x + w - 1, INK); px(x < 12 ? x - 1 : x + w, 13, dk(S, .4)); return; } // asleep: closed lids
      const almond = L.eyes === 'asiatico', w = baby && !lens ? 3 : 2, right = x > 12; // which way the outer corner points
      (almond ? ALMOND : EYE)[lens && baby ? 'pequena' : L.age].forEach((row, j) => [...row].forEach((c, i) => {
        if (c === '.' || lens && (c === 'l' || j > 2 || almond && !i)) return;
        const at = !almond ? x + i : side ? x + w - i : right ? x + w - i : x - 1 + i;
        px(at, 12 + j, { K: INK, C: L.eyeColor, k: L.eyeColor === INK ? '#5a4a6b' : lt(L.eyeColor), W: '#fbfdff', l: dk(S, .4) }[c]);
      }));
    };
    g = G[2];
    R(5, 8, 15, S); R(6, 7, 16, S); box(6, 7, 12, 10, S); R(17, 7, 16, Sd);
    if (side) sideFace(); else if (!back) {
      const brow = old ? '#e6e4e4' : null, blush = mix(S, '#e8604c', .4), mouth = mix(S, '#7a1f2b', .5);
      const specs = L.face !== 'nada', m = front ? 2 : 0; // mouth and whiskers sit in the middle when seen from the front
      if (!specs) for (const x of front ? [8, 14] : baby ? [9, 14] : [10, 15]) { eye(x); if (brow) R(12, x, x + 1, brow); }
      px(front ? 7 : 9, 15, blush); px(front ? 16 : 17, 15, blush); R(16, 13 - m, 14 - m, mouth);
      if (old) { for (const [a, b] of front ? [[7, 14], [10, 14], [13, 14], [16, 14], [9, 16], [14, 16]] : [[9, 14], [12, 14], [17, 14], [11, 16], [16, 16]]) px(a, b, Sd); }
      if (baby) { blob(12, 15, 4, 3, '#8fd0ea'); R(16, 13, 14, '#fbfdff'); }
      const b = L.beard, stache = () => R(16, 11 - m, 15 - m + (front ? 1 : 0), BC);
      // Whiskers keep a skin row between mustache and chin when they are meant not to touch
      if (b === 'rala') { const t = mix(S, BC, .36); box(8, 15, 2, 1, t); R(16, 8, 17, t); R(17, 7, 16, dk(t, .15)); R(16, 13 - m, 14 - m, mouth); }
      if (b === 'bigode') { stache(); }
      if (b === 'bigodebarbicha') { stache(); R(17, 13 - m, 14 - m, mouth); if (front) { R(18, 10, 13, BC); R(19, 11, 12, BC); } else { R(18, 12, 14, BC); px(13, 19, BC); } }
      if (b === 'barbicha') { if (front) { R(17, 10, 13, BC); R(18, 11, 12, BC); } else { R(17, 12, 14, BC); px(13, 18, BC); } }
      if (b === 'cavanhaque') { stache(); if (front) { px(9, 17, BC); px(14, 17, BC); R(17, 10, 13, mouth); R(18, 9, 14, BC); } else { px(11, 17, BC); px(15, 17, BC); R(17, 12, 14, mouth); R(18, 11, 15, BC); } }
      if (b === 'barba' || b === 'longa') { box(6, 14, 2, 3, BC); R(15, 8, 9, BC); box(8, 16, 10, 1, BC); px(17, 15, BC); R(17, 7, 17, BC); R(16, 13 - m, 14 - m, mouth); R(18, front ? 8 : 9, 15, BCd); if (front) { box(16, 14, 2, 3, BC); R(15, 14, 15, BC); } }
      if (b === 'longa') { box(9, 18, 8, 2, BC); R(20, 10, 15, BC); R(21, 11, 13, BCd); box(15, 18, 2, 2, BCd); box(11, 18, 1, 2, BCl); }
    } else if (rear) { if (L.beard === 'barba' || L.beard === 'longa') { px(6, 16, BC); px(17, 16, BC); } }
    else { box(15, 13, 1, 2, Sd); if (L.beard === 'barba' || L.beard === 'longa') box(16, 15, 2, 2, BC); }

    // Face in profile: one eye near the front edge, a nose, the ear further back
    function sideFace() {
      const blush = mix(S, '#e8604c', .4), mouth = mix(S, '#7a1f2b', .5), b = L.beard;
      box(18, 14, 1, 2, S); box(10, 13, 2, 2, Sd); px(11, 13, S); px(13, 15, blush); R(16, 16, 17, mouth);
      if (L.face === 'nada') { eye(15); if (old) R(12, 15, 16, '#e6e4e4'); }
      if (old) { px(13, 14, Sd); px(14, 16, Sd); }
      if (b === 'rala') { const t = mix(S, BC, .36); R(16, 11, 15, t); R(17, 9, 16, dk(t, .15)); px(11, 15, t); }
      if (['bigode', 'bigodebarbicha', 'cavanhaque'].includes(b)) R(16, 14, 17, BC);
      if (b === 'bigodebarbicha') { R(17, 16, 17, mouth); R(18, 14, 17, BC); px(16, 19, BC); }
      if (b === 'barbicha') { R(17, 14, 17, BC); R(18, 15, 16, BC); }
      if (b === 'cavanhaque') { px(14, 17, BC); R(17, 15, 17, mouth); R(18, 14, 17, BC); }
      if (b === 'barba' || b === 'longa') { box(10, 14, 2, 3, BC); R(15, 10, 13, BC); R(16, 10, 17, BC); R(17, 9, 17, BC); R(16, 16, 17, mouth); R(18, 11, 16, BCd); }
      if (b === 'longa') { box(12, 18, 6, 2, BC); R(20, 13, 17, BC); R(21, 14, 16, BCd); }
    }

    // Hair on the head
    if (side) sideHair();
    else if (st === 'raspado') { const t = mix(S, HC, .62), u = dk(t, .15); cap(t); R(7, 10, 12, lt(t, .15)); if (back) { box(6, 10, rear ? 12 : 10, 5, t); box(rear ? 16 : 14, 9, 2, 6, u); } else { box(6, 10, 2, 3, t); R(10, 8, 9, t); px(17, 10, u); } }
    else if (st === 'moicano') {
      const t = mix(S, HC, .3); cap(t); if (back) box(6, 10, rear ? 12 : 9, 5, t); else box(6, 10, 2, 3, t);
      blob(9, 1, 6, 9, HC); box(10, 2, 1, 5, Hl); box(13, 3, 1, 6, Hd); if (back) { box(9, 9, 4, 7, HC); box(12, 9, 1, 7, Hd); } else R(10, 11, 14, HC);
    } else if (st !== 'careca') {
      const wide = ['longo', 'chanel', 'ondulado', 'medio'].includes(st);
      cap(HC);
      if (back) {
        const to = { longo: 24, chanel: 17, ondulado: 20, cachos: 16, medio: 16, topete: 13, preso: 13, espetado: 14 }[st] || 15, x = wide ? 5 : 6, w = wide ? 11 : 10;
        box(x, 10, w, to - 10, HC); R(to, x + 1, x + w - 2, Hd); box(x + w - 1, 11, 1, to - 11, Hd); box(16, 10, 2, 1, HC); px(17, 11, HC);
        if (rear) { const e = wide ? 18 : 17; box(x + w, 10, e - x - w + 1, to - 10, HC); box(x + w - 1, 11, 1, to - 11, HC); box(e, 11, 1, to - 11, Hd); R(to, x + 1, e - 1, Hd); }
        if (wide) { box(5, 8, 1, 3, HC); box(9, 12, 1, to - 13, Hd); }
        if (st === 'ondulado') for (let i = 9; i < 20; i += 3) { px(4, i, HC); px(7, i + 1, Hl); px(12, i, Hd); }
      } else {
        const F = {
          curto: [[10, 6, 17], [11, 6, 9], [11, 15, 17], [12, 6, 7], [13, 6, 6]],
          topete: [[10, 6, 8], [11, 6, 7], [12, 6, 6]],
          chanel: [[10, 5, 18], [11, 5, 18], [12, 5, 7], [12, 17, 18]],
          longo: [[10, 5, 11], [10, 15, 18], [11, 5, 9], [11, 17, 18], [12, 5, 7]],
          rabo: [[10, 6, 11], [10, 17, 17], [11, 6, 8], [12, 6, 6]],
          coque: [[10, 6, 9], [10, 16, 17], [11, 6, 7], [12, 6, 6]],
          black: [[10, 4, 19], [11, 4, 9], [11, 16, 19], [12, 4, 7], [13, 4, 6], [14, 4, 5]],
          espetado: [[10, 6, 10], [10, 12, 14], [10, 16, 17], [11, 6, 8], [11, 13, 13], [12, 6, 6]],
          delado: [[10, 6, 17], [11, 6, 7], [11, 11, 17], [12, 15, 17], [12, 6, 6]],
          ondulado: [[10, 5, 12], [10, 15, 18], [11, 5, 10], [11, 17, 18], [12, 5, 8]],
          preso: [[10, 6, 6], [11, 6, 6]],
          cachos: [[10, 6, 8], [10, 16, 17], [11, 6, 7], [11, 17, 17], [12, 6, 6]],
          medio: [[10, 5, 10], [10, 14, 18], [11, 5, 8], [11, 17, 18], [12, 5, 7]],
          franja: [[10, 6, 14], [10, 17, 17], [11, 6, 11], [11, 17, 17], [12, 6, 8], [13, 6, 7]],
          textura: [[10, 6, 17], [11, 6, 8], [11, 10, 11], [11, 13, 13], [11, 16, 17], [12, 6, 7]],
          chiquinhas: [[10, 6, 17], [11, 6, 10], [11, 16, 17], [12, 6, 6]]
        }[st];
        for (const [y, a, b] of F) if (!front || y < 12) R(y, a, b, HC); else { if (a < 8) R(y, a, Math.min(b, 7), HC); if (b > 15) R(y, Math.max(a, 16), b, HC); }
        if (front && st !== 'preso') { box(17, 10, 1, 3, HC); px(16, 11, HC); } // both temples show
        // Hair falling in front of the shoulders
        const lock = (to, w) => { box(5, 12, w, to - 12, HC); R(to, 6, 4 + w, Hd); box(4 + w, 13, 1, to - 13, Hd); };
        if (st === 'longo') { lock(22, 3); box(18, 11, 1, 10, Hd); }
        if (st === 'chanel') { lock(17, 3); box(18, 12, 1, 5, HC); px(17, 13, HC); }
        if (st === 'ondulado') { lock(19, 3); for (let i = 9; i < 19; i += 3) { px(4, i, HC); px(6, i + 1, Hl); } }
        if (st === 'cachos') { curl(4, 11); curl(5, 14); px(17, 12, HC); }
        if (st === 'medio') { lock(16, 3); px(18, 12, HC); }
      }
      shine();
      if (st === 'cachos') { if (back) for (const [a, b] of [[4, 9], [3, 12], [4, 15], [8, 15], [12, 15], [15, 13], [8, 11], [12, 11]]) curl(a, b); box(12, 6, 1, 2, Hd); }
      // Side parting with lighter strands, more of them toward the ends
      if (mechas) { const M = mix(HC, '#f6dc9c', .62); blob(6, 4, 9, 4, HC); R(5, 8, 13, M); R(7, 6, 10, M); R(6, 12, 14, HC); for (const [a, b] of back ? [[6, 12], [8, 11], [10, 13], [13, 11], [7, 16], [11, 16]] : [[5, 12], [7, 14], [5, 16], [18, 13]]) box(a, b, 1, 3, M); }
      if (st === 'topete') { blob(8, 2, 11, 6, HC, 2); R(3, 10, 14, Hl); R(4, 9, 10, Hl); R(6, 11, 16, Hd); R(7, 13, 17, Hd); }
      if (st === 'delado') { blob(7, 3, 11, 4, HC); R(4, 9, 13, Hl); R(6, 8, 10, Hd); }
      if (st === 'coque') { blob(9, 1, 6, 5, HC); R(2, 10, 11, Hl); R(4, 12, 13, Hd); R(5, 9, 14, tie); }
      if (st === 'espetado') for (const [a, b] of [[6, 4], [9, 2], [12, 3], [15, 3]]) { box(a, b + 1, 3, 4, HC); px(a + 1, b, HC); px(a + 1, b + 1, Hl); px(a + 2, b + 3, Hd); }
      if (st === 'textura') { for (const [a, b] of [[6, 5], [8, 3], [12, 3], [14, 4]]) blob(a, b, 4, 4, HC); for (const [a, b] of [[8, 5], [10, 4], [13, 4], [15, 6]]) { R(b, a, a + 1, Hl); px(a + 2, b + 1, Hd); } }
      if (st === 'rabo') { if (back) { const o = rear ? 2 : 0; box(8 + o, 9, 4, 1, tie); blob(7 + o, 10, 6, 12, HC, 2); box(11 + o, 12, 1, 8, Hd); } else px(6, 12, tie); }
      if (st === 'preso' && back) { const o = rear ? 2 : 0; blob(7 + o, 11, 6, 6, HC); R(11, 8 + o, 11 + o, tie); box(11 + o, 13, 1, 3, Hd); }
      if (st === 'chiquinhas') { if (back) { blob(2, 10, 5, 8, HC); blob(16, 10, 5, 8, HC); box(19, 11, 1, 6, Hd); px(16, 11, tie); } px(6, 11, tie); if (!back) px(17, 11, tie); }
      if (st === 'black') { if (back) ell(11.5, 9.5, 9, 8.6, HC); for (const [a, b] of [[8, 3], [12, 2], [15, 4], [5, 7], [10, 6], [17, 8], [4, 10], [13, 8]]) { px(a, b, Hl); px(a + 1, b + 1, Hd); } if (back && !rear) box(17, 13, 1, 3, S); }
    }

    function sideHair() {
      if (st === 'careca') return;
      if (st === 'raspado' || st === 'moicano') {
        const t = mix(S, HC, st === 'raspado' ? .62 : .3), u = dk(t, .15); cap(t); box(6, 10, 4, 5, t); box(6, 11, 1, 4, u); R(10, 10, 12, t);
        if (st === 'raspado') R(7, 10, 12, lt(t, .15));
        else { blob(5, 1, 12, 8, HC, 2); box(5, 6, 4, 9, HC); box(5, 8, 1, 7, Hd); R(3, 8, 13, Hl); R(7, 9, 15, Hd); }
        return;
      }
      const open = ['topete', 'rabo', 'coque', 'preso', 'cachos', 'espetado', 'longo', 'medio', 'ondulado', 'black'].includes(st), wide = ['longo', 'chanel', 'ondulado', 'medio'].includes(st);
      const to = { longo: 23, chanel: 17, ondulado: 20, cachos: 16, medio: 16, topete: 13, preso: 13, espetado: 14, delado: 14 }[st] || 15;
      cap(HC); R(10, 6, open ? 13 : 17, HC); R(11, 6, open ? 11 : 12, HC); R(12, 6, 10, HC); px(12, 12, HC);
      if (!open) R(11, 15, 17, HC);
      if (st === 'franja') { R(11, 13, 17, HC); px(17, 12, HC); }
      if (wide) { const w = st === 'medio' ? 6 : 7; box(5, 8, 1, 4, HC); box(5, 12, w, to - 12, HC); R(to, 6, 3 + w, Hd); box(4 + w, 13, 1, to - 13, Hd); box(7, 13, 1, to - 14, Hd); }
      else { box(6, 12, 4, to - 12, HC); R(to, 7, 9, Hd); }
      if (st === 'ondulado') for (let i = 9; i < 20; i += 3) { px(4, i, HC); px(6, i + 1, Hl); }
      if (st === 'black') { ell(8, 8.5, 6.6, 7.4, HC); R(4, 6, 16, HC); box(6, 4, 11, 6, HC); R(10, 4, 14, HC); for (const [a, b] of [[8, 3], [12, 2], [15, 4], [4, 7], [10, 6], [16, 7], [3, 10], [12, 8], [7, 12]]) { px(a, b, Hl); px(a + 1, b + 1, Hd); } }
      if (st === 'cachos') { for (const [a, b] of [[4, 9], [4, 12], [7, 11], [6, 14]]) curl(a, b); box(12, 6, 1, 2, Hd); }
      if (st !== 'black') shine();
      if (mechas) { const M = mix(HC, '#f6dc9c', .62); blob(6, 4, 9, 4, HC); R(5, 8, 13, M); R(7, 6, 10, M); for (const [a, b] of [[5, 12], [8, 13], [6, 16], [10, 15]]) box(a, b, 1, 3, M); }
      if (st === 'topete') { blob(8, 2, 11, 6, HC, 2); R(3, 10, 14, Hl); R(4, 9, 10, Hl); R(6, 11, 16, Hd); R(7, 13, 17, Hd); }
      if (st === 'delado') { blob(7, 3, 11, 4, HC); R(4, 9, 13, Hl); R(6, 8, 10, Hd); }
      if (st === 'coque') { blob(7, 1, 6, 5, HC); R(2, 8, 9, Hl); R(4, 10, 11, Hd); R(5, 7, 12, tie); }
      if (st === 'espetado') for (const [a, b] of [[6, 4], [9, 2], [12, 3], [15, 3]]) { box(a, b + 1, 3, 4, HC); px(a + 1, b, HC); px(a + 1, b + 1, Hl); px(a + 2, b + 3, Hd); }
      if (st === 'textura') { for (const [a, b] of [[6, 5], [8, 3], [12, 3], [14, 4]]) blob(a, b, 4, 4, HC); for (const [a, b] of [[8, 5], [10, 4], [13, 4], [15, 6]]) { R(b, a, a + 1, Hl); px(a + 2, b + 1, Hd); } }
      if (st === 'rabo') px(6, 11, tie);
      if (st === 'chiquinhas') { blob(6, 12, 5, 8, HC); box(9, 13, 1, 6, Hd); R(12, 7, 9, tie); }
    }

    // Glasses go over the hair: tall clear lenses with the same eyes underneath
    if (L.face !== 'nada') {
      const c = L.glassesColor, round = L.face === 'redondos';
      if (rear) { px(6, 13, c); px(17, 13, c); }
      else if (back) R(13, 16, 17, c);
      else {
        if (side) R(13, 11, 13, c); else if (front) { px(6, 13, c); px(17, 13, c); R(13, 11, 12, c); } else { px(7, 13, c); px(8, 13, c); px(13, 13, c); }
        for (const x of side ? [14] : front ? [7, 13] : [9, 14]) {
          if (round) R(11, x + 1, x + 2, c); else R(11, x, x + 3, c);
          box(x, 12, 1, 3, c); box(x + 3, 12, 1, 3, c); R(15, x + 1, x + 2, c);
          if (L.face === 'gatinho') { px(side || x > 9 ? x + 3 : x, 10, c); if (!side) px(x + (x > 9 ? 3 : 0), 10, c); }
          if (L.face === 'escuros') { box(x + 1, 12, 2, 3, '#262a3a'); px(x + 1, 12, '#8fa2c4'); px(x + 2, 12, '#4a5570'); px(x + 1, 13, '#4a5570'); }
          else if (L.face === 'coracao') { box(x + 1, 12, 2, 2, mix(c, '#ffffff', .25)); px(x + 1, 12, '#ffffff'); px(x, 14, null); px(x + 3, 14, null); }
          else eye(x + 1, true); // clear lens: skin or hair shows through
        }
      }
    }
    // Hats
    const C = L.headColor, Cd = dk(C), Cl = lt(C);
    for (let r = 0; r < tall; r++) for (let i = 0; i < GW; i++) G[0][r * GW + i] = G[2][r * GW + i] = null;
    const dome = (c, e) => { R(4, 8, 15, c); R(5, 7, 16, c); box(6, 6, 12, 4, c); box(15, 6, 3, 4, e); };
    if (L.head === 'bone') { dome(C, Cd); R(5, 9, 12, Cl); R(6, 8, 9, Cl); if (rear) { R(9, 8, 15, Cd); R(10, 10, 13, C); } else if (front) { R(9, 6, 17, Cd); R(10, 5, 18, C); R(11, 6, 17, Cd); } else if (side) { R(10, 12, 21, C); R(11, 14, 21, Cd); } else if (back) { R(9, 8, 12, Cd); R(10, 17, 20, Cd); } else { R(10, 9, 20, C); R(11, 11, 20, Cd); } }
    if (L.head === 'gorro') { dome(C, Cd); R(5, 9, 11, Cl); box(5, 8, 14, 3, Cl); for (let i = 6; i < 19; i += 3) box(i, 8, 1, 3, C); blob(10, 1, 4, 3, Cl); }
    if (L.head === 'natal') { dome('#cf4632', dk('#cf4632')); R(3, 9, 13, '#cf4632'); R(4, 9, 11, lt('#cf4632')); R(8, 5, 18, '#fbfcff'); R(9, 5, 18, '#fbfcff'); R(10, 6, 17, dk('#fbfcff', .14)); const x = back || rear ? 17 : 3; box(x + (x < 9 ? 2 : -1), 4, 2, 2, '#cf4632'); blob(x, 5, 4, 4, '#fbfcff'); }
    if (L.head === 'cartola') { box(7, 1, 10, 8, C); box(14, 1, 3, 8, Cd); R(1, 8, 13, Cl); box(7, 6, 10, 2, ['#cf4632', '#8e4a60', '#c9616b'].includes(C) ? CR : '#cf4632'); R(9, 4, 19, C); R(10, 5, 18, Cd); }
    if (L.head === 'coelho') for (const a of side ? [9] : [7, 13]) { blob(a, 1, 4, 7, C); box(a + 3, 2, 1, 5, Cd); if (!back && !rear) box(a + 1, 2, 1, 5, mix(C, '#ffb3c4', .75)); }
    if (L.head === 'chef') { blob(5, 1, 6, 6, '#fbfcff', 2); blob(9, 1, 6, 6, '#fbfcff', 2); blob(13, 2, 6, 5, dk('#fbfcff', .1), 2); box(7, 6, 11, 4, '#fbfcff'); box(15, 6, 3, 4, dk('#fbfcff', .14)); R(9, 7, 17, C); }
    if (L.head === 'capivara') {
      const a = '#a5703f', b = '#c08a54', e = '#7f522c'; R(4, 7, 16, b); box(5, 5, 14, 5, a); R(5, 6, 13, b); box(16, 6, 3, 4, e);
      if (rear) { box(5, 10, 14, 6, a); R(16, 6, 17, e); box(17, 7, 2, 9, e); } else if (side) { R(10, 5, 17, a); box(5, 11, 7, 5, a); R(16, 5, 11, e); box(11, 11, 1, 5, e); } else if (back) { box(5, 10, 11, 6, a); R(16, 6, 14, e); box(14, 7, 2, 9, e); } else { R(10, 5, 18, a); box(5, 11, 3, 5, a); R(16, 5, 7, e); box(8, 11, 1, 1, e); box(18, 11, 1, 5, e); }
      for (const q of side ? [7] : [5, 16]) { box(q, 3, 3, 3, e); px(q + 1, 4, '#d9a37a'); } if (!back && !rear) { const m = side ? 14 : front ? 9 : 11; box(m, 7, 6, 3, e); px(m + 1, 8, INK); px(m + 4, 8, INK); if (!side) { px(m - 2, 7, INK); px(m + 7, 7, INK); } else px(m - 2, 7, INK); } box(11, 1, 4, 3, '#f28c28'); px(12, 1, '#ffc27a'); px(13, 0, '#4f9e5e'); }
    if (L.head === 'marinheiro') { const k = '#2f3448', q = dk(k, .3); R(3, 9, 14, k); R(4, 7, 16, k); R(5, 5, 18, k); box(4, 6, 16, 3, k); R(8, 4, 19, C); R(9, 6, 17, q); if (!back && !rear) { const m = side ? 14 : 11; box(m, 5, 3, 2, '#fbfcff'); px(m, 6, INK); px(m + 2, 6, INK); px(m + 1, 7, '#fbfcff'); } }
    if (L.head === 'fones') { const w = st === 'black' ? 3 : st === 'topete' ? 2 : 0; const cup = x => { blob(x, 10, 4, 6, C); box(x + 1, 11, 1, 3, Cl); box(x + 3, 11, 1, 4, Cd); };
      if (side) { box(11, 4 - w, 2, 7 + w, C); cup(9); }
      else { R(4 - w, 8, 15, C); if (flat) { for (const a of [5, 17]) box(a, 5 - w, 2, 6 + w, C); cup(3); cup(17); } else { box(back ? 16 : 6, 5 - w, 2, 6 + w, C); cup(back ? 14 : 5); } } }
    if (L.head === 'coroa') { box(7, 4, 10, 3, C); box(14, 4, 3, 3, Cd); for (const a of [7, 11, 15]) box(a, 2, 2, 2, a > 13 ? Cd : C); R(6, 7, 16, Cl); px(9, 5, CR); px(12, 5, CR); }
    if (L.head === 'gato') for (const a of [6, 13]) { box(a, 3, 5, 3, C); R(2, a + 1, a + 2, C); box(a + 4, 4, 1, 2, Cd); if (!back) box(a + 1, 4, 2, 2, mix(C, '#ffb3c4', .7)); }
    if (L.head === 'sapo') {
      R(4, 7, 16, C); box(5, 5, 14, 5, C); box(16, 6, 3, 4, Cd);
      if (rear) { box(5, 10, 14, 6, C); R(16, 6, 17, Cd); box(17, 7, 2, 9, Cd); } else if (side) { R(10, 5, 17, C); box(5, 11, 7, 5, C); R(16, 5, 11, Cd); box(11, 11, 1, 5, Cd); } else if (back) { box(5, 10, 11, 6, C); R(16, 6, 14, Cd); box(14, 7, 2, 9, Cd); } else { R(10, 5, 18, C); box(5, 11, 3, 5, C); R(16, 5, 7, Cd); box(8, 11, 1, 1, Cd); box(18, 11, 1, 5, Cd); }
      for (const a of [5, 14]) { blob(a, 1, 5, 5, C); if (!back) { box(a + 1, 2, 3, 2, '#fbfdff'); box(a + 2, 2, 1, 2, INK); } }
    }
    if (L.head === 'oculos') { const c = L.glassesColor; if (rear) { px(6, 8, c); px(17, 8, c); } else if (side) { R(7, 9, 17, c); R(9, 14, 17, c); px(14, 8, c); px(17, 8, c); } else if (back) R(8, 16, 17, c); else { R(7, 6, 17, c); for (const a of [8, 13]) { R(9, a, a + 3, c); px(a, 8, c); px(a + 3, 8, c); } } }
    if (L.head === 'laco') { blob(5, 2, 5, 5, C); blob(12, 2, 5, 5, Cd); R(3, 6, 7, Cl); box(9, 3, 4, 3, Cl); }
    if (L.head === 'flor') { const x = back ? 13 : 5; blob(x, 6, 4, 4, C); R(6, x + 1, x + 2, Cl); box(x + 1, 7, 2, 2, Cd); px(x + 1, 7, Cl); px(x + 3, 9, '#4f9e5e'); }
    if (L.head === 'palha') { const p = '#e3bf73', q = dk(p, .2); blob(7, 3, 10, 6, p); box(14, 4, 3, 4, q); R(4, 9, 11, lt(p)); box(7, 7, 10, 2, C); box(14, 7, 3, 2, Cd); R(9, 3, 20, p); R(10, 4, 19, q); }

    // Assemble: column 12 of the base sits on the anchor, the head rests on the first body row
    const out = new Array(W * H).fill(null), wide = (kid ? WIDEK : WIDE)[L.weight];
    let rows, cols, legs = [], bottom = AY;
    if (baby) {
      rows = lines(27, 35, { S: -1, M: 0, L: 1, XL: 2 }[L.height], [29], [29]);
      cols = lines(0, 23, wide, [10], [10, 13]);
      if (sit) bottom = AY - 5;
    } else {
      const last = sit ? 32 + Math.max(-1, Math.min(0, N - 5)) : 28 + N;
      for (let i = sit ? 27 : 25; i <= last; i++) legs.push(i);
      rows = lines(18, 24, at + ht, CUT.torso, ADD.torso).map(i => i + d);
      cols = lines(0, 23, ac + wide, CUT.col, ADD.col);
      if (!kid && L.weight === 'XL') cols.splice(cols.indexOf(6), 0, 6);
      if (sit) bottom -= 6 - legs.length;
      if (sit) legs.unshift(25, 26);
      if (wheels) { legs = []; bottom = kid ? AY - 8 : AY - 9; }
    }
    // Strong build: wider shoulders, chest and arms, same legs
    let upper = cols, nUpper = 0;
    if (L.build === 'forte' && !baby) {
      upper = cols.flatMap(i => [7, 9, 14, 16].includes(i) ? [i, i] : [i]);
      nUpper = rows.length;
    }
    if (sit && !baby) rows = rows.filter(i => i < 25);
    // Breathing: the shoulders go up first, then the head follows. Hips and feet stay
    if (breath) rows.splice(rows.indexOf(baby ? 30 : 21 + d) < 0 ? 2 : rows.indexOf(baby ? 30 : 21 + d), 0, baby ? 30 : 21 + d);
    const cel = sign === 'cel' || sign === 'cel2'; const yl = bottom - legs.length + 1, y0 = yl - rows.length + (baby ? 0 : drop);
    const hx = AX - 12 + (old ? 1 : 0) + (baby ? wk ? 4 : 0 : lean * 3) + (sign === 'viraE' ? -2 : sign === 'viraD' ? 2 : 0), hy = y0 - 18 + (sign === 'baixo' || cel ? 2 : 0) + (breath === 1 ? 1 : 0) + (old ? 1 : 0) + (baby ? wk ? 4 : 1 : 0);
    const put = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < W && y < H) out[y * W + x] = c; };
    CHIN = 17 + hy; // last row of the head
    const headLayer = q => { for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) put(i + hx, j + hy, q[j * GW + i]); };
    // asleep: the head falls back. Rows lean away from the face and the columns in front go up, so it turns without breaking the drawing
    if ((sign === 'dorme' || sign === 'vira') && pose !== 'lie' && !baby) {
      const nap = q => { const o = new Array(GW * GH).fill(null); for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) { const x = i + Math.round((17 - j) * .3), y = j + Math.round((x - 9) * .22); if (x >= 0 && x < GW && y >= 0 && y < GH) o[j * GW + i] = q[y * GW + x]; } return o; };
      if (!back && sign === 'dorme') { const m = front ? 13 : side ? 17 : 15, q = G[2], D = (x, y, c) => { q[y * GW + x] = c; }; D(m - 1, 16, '#5a1f2b'); D(m, 16, '#5a1f2b'); D(m, 17, '#8fd4f5'); if (breath) D(m, 18, '#8fd4f5'); if (breath === 2) D(m, 19, '#d9f3ff'); }
      G[0] = nap(G[0]); G[2] = nap(G[2]);
    }
    if (wheels) chairBehind();
    headLayer(G[0]);
    if (K && back) heldBaby();
    const body = (q, r, y, u, dx = 0) => u.forEach((c, i) => put(AX - u.indexOf(12) + i + dx, y, q[r * GW + c]));
    // Feet are drawn after the body is resized, so shoe details never stretch; only the instep grows or shrinks with the leg
    const foot = far => {
      const f = feet[far ? 'far' : 'near']; if (!f) return;
      const idx = cols.map((c, i) => c >= f[0] && c < f[0] + 4 ? i : -1).filter(i => i >= 0);
      shoe(AX - cols.indexOf(12) + idx[0] - (far ? 0 : 1), yl + f[1] - legs[0], idx.length, far, 0);
    };
    // w: ankle width. tilt: 1 lifts the heel, -1 lifts the toe
    function shoe(x0, y, w, far, tilt) {
      const q = [], acc = ['#f2cf56', '#ea9a3e'].includes(L.shoes) ? '#cf4632' : '#f2cf56', F = L.shoes, facing = front || rear;
      const pal = { F, f: lt(F, .22), D: dk(F, .3), W: F === CLOTH[0] ? dk(CR, .22) : CR, C: CR, A: acc, G: '#b98552', S, s: Sd, K: INK, L: back ? F : F === CLOTH[0] ? dk(CR, .22) : CR };
      FOOT[L.shoe].forEach((row, j) => {
        let k = [...row]; const more = w - 4;
        if (facing) { const e = j < 2 ? k[0] : front ? k[5] : k[0], m = j < 2 ? k[2] : front ? k[4] : k[1]; k = [e, ...Array(w - 2).fill(m === '.' ? e : m), e]; }
        else {
          if (more > 0) k.splice(1, 0, ...Array(more).fill(k[1])); else if (more < 0) k.splice(1, -more);
          if (back) k = k.slice(0, -1);
        }
        k.forEach((c, i) => { if (c !== '.') q.push([x0 + i, y + j - (facing ? 0 : tilt > 0 && i < 2 || tilt < 0 && i > k.length - 3 ? 1 : 0), far ? dk(pal[c], .16) : pal[c]]); });
      });
      if (!far || wk) for (const [a, b] of q) if (b > y) for (const [i, j] of [[1, 0], [0, -1]]) if (out[(b + j) * W + a + i] && !q.some(p => p[0] === a + i && p[1] === b + j) && b + j > y) put(a + i, b + j, LINE);
      for (const [a, b, c] of q) put(a, b, c);
    };
    // Legs drawn at their final size, one row at a time from the hip through the knee to the ankle, so a planted foot stays exactly on the same spot of the floor
    const newLeg = (far, st) => {
      const at0 = c => AX - cols.indexOf(12) + cols.indexOf(c), lw = cols.filter(c => c >= 8 && c < 12).length, hip = side ? at0(12) - (lw >> 1) : far ? at0(12) : at0(12) - lw;
      const mid = flat ? hip : wk ? (at0(12) - (lw >> 1)) + (far ? 1 : -1) : hip, kx = side ? 1 : front || rear ? 0 : .894, ky = side ? 0 : front || rear ? .34 : .2;
      const spread = front || rear ? (far ? 0 : -1) : 0, fx = mid + spread + Math.round(st.f * reach * kx), lift = Math.round(st.up);
      const fy = yl + N + Math.round(st.f * reach * ky * (back ? -1 : 1)) - lift - (side ? 0 : front || rear ? 0 : far ? 1 : 0), n = Math.max(1, fy - yl);
      const c = far && !front && !rear ? Bd : B, s = far && !front && !rear ? Sd : S, cut = style === 'calca' ? n : style === 'bermuda' ? Math.min(n, Math.round(N * .6)) : 0;
      for (let j = 0; j < n; j++) {
        const t = (j + .5) / n, bend = st.knee * kx * 4 * t * (1 - t), a = Math.round(hip + (fx - hip) * t + bend), col = j < cut ? c : s;
        for (let i = 0; i < lw; i++) put(a + i, yl + j, col);
        if ((front || rear) && j < cut) put(far ? a : a + lw - 1, yl + j, Bd);
        if (kind === 'jogging' && j < cut && (!far || front || rear)) put(side ? a + 1 : far ? a + lw - 1 : a, yl + j, CR);
        if (kind === 'pijama' && j < cut && j % 2) for (let i = 0; i < lw; i++) put(a + i, yl + j, dk(CR, far && !front && !rear ? .3 : .08));
        if (kind === 'cargo' && n > 3 && (j === (n >> 1) || j === (n >> 1) + 1) && (!far || front || rear)) { const o = far ? lw - 2 : 0; put(a + o, yl + j, j === n >> 1 ? lt(B, .3) : Bd); put(a + o + 1, yl + j, j === n >> 1 ? lt(B, .3) : Bd); }
        if (kind === 'rasgada' && n > 2 && j === n >> 1 && !rear) { put(a + 1, yl + j, S); put(a + 2, yl + j, S); }
      }
      shoe(fx, fy, lw, far && !front && !rear, wk ? st.tilt : 0);
    };
    if (wheels) { /* the legs come after the body, bent over the seat */ }
    else if (!baby && !sit && (wk || flat)) {
      const order = [[true, far0], [false, near]];
      if ((front && near.f < far0.f) || (rear && near.f > far0.f)) order.reverse(); // the foot closer to the viewer goes on top
      for (const [far, st] of order) newLeg(far, st);
    } else {
      legs.forEach((r, j) => body(G[3], r, yl + j, cols)); foot(true);
      legs.forEach((r, j) => body(G[4], r, yl + j, cols)); foot(false);
    }
    legs.forEach((r, j) => body(G[5], r, yl + j, cols));
    rows.forEach((r, j) => body(G[1], r, y0 + j, nUpper ? upper : cols, baby ? 0 : Math.round(lean * 3 * (1 - j / rows.length))));
    if (!baby) for (let r = 25; r < 32; r++) body(G[1], r, y0 + rows.length + r - 25, cols); // bag and hands below the waist
    if (wheels) chairFront();
    if (K && !back) heldBaby();
    headLayer(G[2]);
    BODY = { y0, chin: CHIN, back: AX - cols.indexOf(12) + cols.indexOf(9), chest: AX - cols.indexOf(12) + cols.lastIndexOf(14), low: y0 + rows.length };
    if ((sign === 'joia' || sign === 'highfive') && !baby) gesture();
    if (ARMS[sign] && !baby) danceArms();
    if (['canta', 'bebe', 'duas', 'vira'].includes(sign) && !baby || cel) singArm();
    if (['bebe', 'vira'].includes(sign)) { const m = baby ? front ? 12 : 16 : side ? 19 : front ? 13 : 15; hand = [hx + m - AX, CHIN + (baby ? -1 : sign === 'vira' ? -2 : 0) - AY]; } // where the mouth is
    if (['continencia', 'soco', 'guarda'].includes(sign) && !baby) bravoArm();
    if (REACH[sign] && !baby) reachArm();
    if (sign === 'cobre' && !baby) for (const a of [front ? 6 : 10, front ? 13 : 15]) for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) put(hx + a + i, hy + 9 + j, i === 4 || j === 3 ? Sd : S);
    if (/^timido/.test(sign) && !baby) for (const a of [6, 7, 16, 17]) put(hx + a, hy + 13, '#f08a8a');

    // The wheelchair, in final pixels: b is the row where the body meets the seat. The near wheel is a circle in profile, an ellipse
    // in the diagonals and a bar from the front and the back. It has its own floor line, whatever the size of the person
    function chairBehind() {
      const m = metal(), b = yl - 1, motor = wheels === 'motorizada', low = wheels === 'esportiva', top = motor ? y0 - 1 : low ? y0 + 3 : y0 + 1;
      if (side) { pad(9 - m.w, top, 3, b - top + 1, m.c); if (!low && !motor) pad(6 - m.w, top, 4, 1, m.g); if (motor) pad(9 - m.w, y0 - 5, 3, 3, m.d); }
      else if (view === 'se') { ring(20 + m.w, AY - m.r + 1 - 3, m.r * .62, m.r - .5, true); pad(9 - m.w, top, 12 + m.w, b - top, m.d); pad(9 - m.w, top, 12 + m.w, 1, m.l); }
      else if (front) { pad(10 - m.w, top, 12 + 2 * m.w, b - top, m.d); pad(10 - m.w, top, 12 + 2 * m.w, 1, m.l); }
      else if (view === 'ne') { ring(11 - m.w, AY - m.r + 1 - 3, m.r * .62, m.r - .5, true); if (!motor) lap(true); }
      if (front || rear) for (const q of [0, 1]) bar(q);
    }
    function chairFront() {
      const m = metal(), b = yl - 1, motor = wheels === 'motorizada', low = wheels === 'esportiva', top = motor ? y0 - 1 : low ? y0 + 3 : y0 + 1;
      if (side) { pad(10 - m.w, b + 2, 12, 1, m.d); lap(); if (motor) base(8, 17); else { pad(20, b + 3, 1, 3, m.g); caster(21); } if (motor) arms(12, 8); ring(14 - (kid ? 1 : 0), AY - m.r + .5, m.r, m.r); rimArm(12, 14 - (kid ? 1 : 0), m.r); }
      else if (view === 'se') { pad(9 - m.w, b + 2, 12 + m.w, 1, m.d); lap(); if (motor) base(8 - m.w, 13); else caster(15); if (motor) arms(10 - m.w, 5); ring(10 - m.w, AY - m.r + .5, m.r * .68, m.r); rimArm(10 - m.w, 10 - m.w, m.r * .68); }
      else if (front) { lap(); if (motor) { arms(9 - m.w, 2); arms(21 + m.w, 3); } }
      else {
        const x = rear ? 11 - m.w : 10 - m.w, w = rear ? 10 + 2 * m.w : 10 + m.w; if (motor) base(rear ? x : x + 1, w);
        pad(x, top, w, b - top + 2, m.c); pad(x, top, w, 1, m.l); pad(x + w - 1, top + 1, 1, b - top + 1, m.d); pad(x, b + 1, w, 1, m.d);
        if (motor) pad(x + 2, top - 4, w - 4, 3, m.d); else { if (!low) for (const q of [x, x + w - 1]) { pad(q, top - 2, 1, 2, m.g); } for (let i = 0; i < 4; i++) { put(x + 2 + i, b + 2 + i, m.g); put(x + w - 3 - i, b + 2 + i, m.g); } }
        if (view === 'ne') { ring(20 + m.w, AY - m.r + .5, m.r * .68, m.r); rimArm(20 + m.w, 20 + m.w, m.r * .68); }
      }
    }
    function metal() { const c = L.cadeiraColor; return { c, d: dk(c, .3), l: lt(c, .3), g: '#8b95a8', r: wheels === 'motorizada' ? 4 : kid ? 5.5 : 6.5, w: Math.max(0, Math.ceil(wide / 2)) + (nUpper ? 1 : 0) }; }
    function pad(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(Math.round(x) + i, y + j, c); }
    // Four spokes that turn with the distance; the hand rim takes the color of the chair
    function ring(cx, cy, rx, ry, far) {
      const m = metal(), a0 = ph >= 0 ? (dash ? ph * 2 : ph) * Math.PI * 1.5 : .4, tyre = far ? '#3a4152' : '#2b3040';
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
        const u = (x + .5 - cx) / rx, v = (y + .5 - cy) / ry, q = Math.hypot(u, v); if (q > 1.02) continue;
        const a = Math.atan2(v, u) - a0, e = Math.abs(Math.sin(a * 2)) * q * ry, k = wheels === 'motorizada';
        put(x, y, q > 1 - 1.35 / ry ? tyre : q > 1 - 2.5 / ry && !k ? far ? m.d : m.c : q < .2 ? m.d : e < 1.15 ? '#e8edf4' : far ? '#6d7689' : '#98a2b5');
      }
    }
    // The near arm over the wheel: the hand holds the top of the rim, goes forward with the push and comes back
    function rimArm(x, cx, rx) {
      if (vazia || wheels === 'motorizada' || sign) return;
      const m = metal(), a = (near.f ? -near.f : .1) * .75, tx = Math.round(cx + Math.sin(a) * (rx - 1)) - 1, ty = Math.round(AY - m.r + .5 - Math.cos(a) * (m.r - 1.5)), sy = y0 + 2, n = Math.max(2, ty - sy + 1);
      const shirt = dk(['macacao', 'babado'].includes(L.top) ? CR : T, .12), sl = ['regata', 'babado'].includes(L.top) ? 0 : LONG.includes(L.top) ? n - 1 : 2;
      for (let j = 0; j < n; j++) { const q = Math.round(x - 1 + (tx - x + 1) * j / (n - 1)); pad(q, sy + j, 2, 1, j < sl ? shirt : S); put(q + (view === 'ne' ? 2 : -1), sy + j, LINE); }
      pad(tx, ty, 2, 2, S); put(tx + 1, ty + 1, Sd);
    }
    function bar(q) {
      const m = metal(), h = Math.round(m.r * 2), tilt = wheels === 'esportiva' ? 2 : 0, x0 = q ? 22 + m.w : 8 - m.w, t = ph >= 0 ? Math.floor(ph * 24) : 0;
      for (let j = 0; j < h; j++) { const x = x0 + (q ? 1 : -1) * Math.round(tilt * (j / h - .3)), y = AY - h + 1 + j; pad(x, y, 2, 1, (j + t * (front ? 1 : -1) + 240) % 4 ? '#2b3040' : '#4b5367'); if (j > 1 && j < h - 2 && wheels !== 'motorizada') put(q ? x - 1 : x + 2, y, m.c); }
    }
    function caster(x) { pad(x, AY - 2, 3, 3, '#2b3040'); put(x + 1, AY - 1, '#98a2b5'); }
    function base(x, w) { const m = metal(); pad(x, yl + 2, w, AY - yl - 3, m.d); pad(x, yl + 2, w, 1, m.c); pad(x + w - 4, AY - 2, 3, 3, '#2b3040'); }
    function arms(x, w) { const y = yl - 4; pad(x, y, w, 1, '#2b3040'); pad(x + (w >> 1), y + 1, 1, 3, '#8b95a8'); put(x + w - 1, y - 1, '#2b3040'); put(x + w - 1, y - 2, '#cf4632'); }
    // Thighs along the seat, shins down to the footrest
    function lap(far) {
      if (vazia) return;
      const at0 = c => AX - cols.indexOf(12) + cols.indexOf(c), lw = cols.filter(c => c >= 8 && c < 12).length, y = yl - 2, long = ['calca', 'longa'].includes(style), low = long ? B : S, skirt = style === 'saia' || style === 'longa';
      const fy = AY - 5, n = Math.max(1, fy - y - 3), pal = kind === 'pijama' ? (j => j % 2 ? dk(CR, .08) : B) : () => low, plate = (x, w) => pad(x, AY - 1, w, 1, '#8b95a8');
      if (far) { pad(at0(15), y + 1, 5, 3, Bd); shoe(at0(15) + 3, y + 1, 4, true, 0); return; }
      if (side) {
        const x = at0(11), e = x + 8 - (kid ? 2 : 0); pad(x, y, e - x, 3, B); pad(x, y + 2, e - x, 1, Bd); if (!long) pad(e - (skirt ? 2 : 3), y, skirt ? 2 : 3, 3, S);
        if (kind === 'rasgada') pad(e - 3, y, 2, 1, S); if (kind === 'jogging') pad(x, y + 1, e - x, 1, CR);
        for (let j = 0; j < n; j++) pad(e - 3 + (j ? 1 : 0), y + 3 + j, 3, 1, pal(j)); shoe(e - 3, fy, 4, false, 0); plate(e - 3, 7);
      } else if (front) {
        for (const q of [0, 1]) { const x = q ? at0(12) : at0(12) - lw; pad(x, y, lw, 3, B); pad(q ? x : x + lw - 1, y + 1, 1, 2, Bd); if (!long) pad(x, y + 2, lw, 1, S); if (kind === 'rasgada') pad(x + 1, y + 1, 2, 1, S); if (kind === 'jogging') pad(q ? x + lw - 1 : x, y, 1, 3, CR); for (let j = 0; j < n; j++) { pad(x, y + 3 + j, lw, 1, pal(j)); put(q ? x : x + lw - 1, y + 3 + j, dk(pal(j), .2)); } shoe(x + (q ? 0 : -1) + (q ? 0 : 0), fy, lw, false, 0); }
        if (skirt) pad(at0(12) - 1, y, 2, 2, B); plate(at0(12) - lw - 1, lw * 2 + 2);
      } else {
        const x = at0(8), xf = at0(12) + 2, xn = xf - lw; pad(x, y, xf + lw - x, 3, B); pad(xf, y + 2, lw, 1, Bd); if (!long) { pad(xf + lw - 2, y, 2, 3, S); pad(xn + lw - 2, y + 2, 2, 1, S); }
        if (kind === 'jogging') pad(x, y + 1, xn - x + 2, 1, CR); if (kind === 'rasgada') pad(xn + 1, y + 1, 2, 1, S);
        for (let j = 0; j < n - 1; j++) pad(xf, y + 3 + j, lw, 1, j < n && !long ? Sd : Bd); shoe(xf, fy - 1, lw, true, 0);
        for (let j = 0; j < n; j++) pad(xn, y + 3 + j, lw, 1, pal(j)); shoe(xn, fy, lw, false, 0); plate(xn, lw * 2 + 3);
      }
    }

    // One arm stretched towards the other person: high, at the chest or low; or only the elbow
    function reachArm() {
      const u = nUpper ? upper : cols, sx = AX - u.indexOf(12) + colOf(u, side ? 13 : 15), q = new Map(), pts = REACH[sign].map(([a, b]) => [Math.min(W - 4, sx + Math.round(a * (kid ? .8 : 1))), y0 + 1 + Math.round(b * (kid ? .8 : 1))]);
      const shirt = ['macacao', 'babado'].includes(L.top) ? CR : L.topColor, bare = ['regata', 'babado'].includes(L.top), long = LONG.includes(L.top), line = [];
      for (let j = 0; j + 1 < pts.length; j++) { const [a, b] = pts[j], [c, d] = pts[j + 1], n = Math.max(1, Math.abs(c - a), Math.abs(d - b)); for (let t = j ? 1 : 0; t <= n; t++) line.push([Math.round(a + (c - a) * t / n), Math.round(b + (d - b) * t / n)]); }
      line.forEach(([a, b], t) => { const c = t >= line.length - 2 || bare || !long && t > 2 ? S : dk(shirt, .1); for (const [v, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) q.set((a + v) + ',' + (b + w), v && w ? dk(c, .12) : c); });
      const cells = [...q].map(([z, c]) => [...z.split(',').map(Number), c]);
      for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && !(b >= y0 + 1 && b < y0 + 3 && a + i < sx)) put(a + i, b + j, LINE);
      for (const [a, b, c] of cells) put(a, b, c);
      const far = Math.max(...pts.map(p => p[0])), at = pts.find(p => p[0] === far); hand = [far + 2 - AX, at[1] + 1 - AY];
    }

    // The salute (flat hand at the brow, elbow out) and the boxing glove, thrown forward or kept by the chin
    function bravoArm() {
      const u = nUpper ? upper : cols, sx = AX - u.indexOf(12) + colOf(u, side ? 13 : 16), q = new Map(), salute = sign === 'continencia', out1 = sign === 'soco';
      const shirt = ['macacao', 'babado'].includes(L.top) ? CR : L.topColor, bare = ['regata', 'babado'].includes(L.top), near = bare ? S : dk(shirt, .1), low = LONG.includes(L.top) ? near : S;
      const one = (x, y, c) => q.set(x + ',' + y, c), dot = (x, y, c) => { for (const [v, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) one(x + v, y + w, v && w ? dk(c, .12) : c); };
      const seg = (a, b, c, d, k) => { const n = Math.max(1, Math.abs(c - a), Math.abs(d - b)); for (let t = 0; t <= n; t++) dot(Math.round(a + (c - a) * t / n), Math.round(b + (d - b) * t / n), k); };
      if (salute) {
        const bx = hx + (side ? 15 : rear ? 18 : 17), by = hy + 7, ex = Math.min(W - 4, Math.max(sx + 4, bx + 5)), ey = y0 - 1;
        seg(sx, y0 + 1, ex, ey, near); seg(ex, ey, bx + 3, by + 3, low); for (let i = 0; i < 5; i++) { one(bx + i, by + (i >> 1), S); one(bx + i, by + 1 + (i >> 1), S); one(bx + i, by + 2 + (i >> 1), Sd); }
      } else {
        const gx = out1 ? front ? sx - 3 : rear ? sx + 1 : Math.min(W - 8, sx + (side ? 9 : 8)) : side ? sx + 3 : sx, gy = y0 + (out1 ? front ? 3 : rear ? -5 : back ? -2 : 1 : -1), w = out1 && front ? 8 : 6, h = w - (w > 6 ? 1 : 0);
        seg(sx, y0 + 1, out1 ? sx + Math.sign(gx - sx) * 3 : sx + 1, y0 + (out1 ? 1 : 3), near); seg(out1 ? sx + Math.sign(gx - sx) * 3 : sx + 1, y0 + (out1 ? 1 : 3), gx + 1, gy + 2, low);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (!((i === 0 || i === w - 1) && (j === 0 || j === h - 1))) one(gx + i, gy + j, j === h - 1 || i === w - 1 ? '#9e2a24' : j === 1 && i > 0 && i < 3 ? '#ff8a7a' : '#d8362f');
        if (!front) for (let j = 1; j < h - 1; j++) one(gx - 1, gy + j, '#fffaf0');
      }
      const cells = [...q].map(([z, c]) => [...z.split(',').map(Number), c]);
      for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && !(b >= y0 + 1 && b < y0 + 3 && a + i < sx)) put(a + i, b + j, LINE);
      for (const [a, b, c] of cells) put(a, b, c);
    }

    // Singing: the raised hand holds a microphone near the mouth. From behind only the elbow shows
    function singArm() {
      const u = nUpper ? upper : cols, sx = AX - u.indexOf(12) + colOf(u, side ? 13 : 16), mx = hx + (side ? cel ? 17 : 19 : front ? 13 : 15), my = CHIN + (cel ? kid ? 4 : 5 : 1), q = new Map();
      const shirt = ['macacao', 'babado'].includes(L.top) ? CR : L.topColor, long = LONG.includes(L.top), bare = ['regata', 'babado'].includes(L.top), near = bare ? S : dk(shirt, .1), low = long ? near : S;
      const dot = (x, y, c) => { for (const [v, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) q.set((x + v) + ',' + (y + w), v && w ? dk(c, .12) : c); };
      // in profile the elbow hangs close to the body and the forearm goes up to the hand
      const ex = side ? sx + (cel ? 1 : 2) : Math.max(sx + 2, mx + 1), ey = y0 + (side ? 6 : 4) - (side && kid ? 1 : 0), seg = (a, b, c, d, k) => { const n = Math.max(1, Math.abs(c - a), Math.abs(d - b)); for (let t = 0; t <= n; t++) dot(Math.round(a + (c - a) * t / n), Math.round(b + (d - b) * t / n), k); };
      if (baby) return phone(mx, CHIN - 2);
      seg(sx, y0 + 1, ex, ey, near); if (!back) { seg(ex, ey, mx + 1, my + 1, low); dot(mx + 1, my, S); if ((sign === 'duas' || cel) && !side) { const fx = AX - u.indexOf(12) + colOf(u, side ? 10 : 7); if (cel) { const bx = Math.min(fx, mx - 4), by = my + (kid ? 0 : 1); seg(bx, y0 + 1, bx, by, near); seg(bx + 1, by, mx - 3, by, low); } else { seg(fx, y0 + 2, mx - 2, my + 2, low); dot(mx - 2, my + 1, S); } } if (sign === 'canta') for (const [a, b, c] of [[0, -2, '#8391a8'], [1, -2, '#565b66'], [0, -1, '#565b66'], [1, -1, INK]]) q.set((mx + a) + ',' + (my + b), c); }
      const cells = [...q].map(([z, c]) => [...z.split(',').map(Number), c]);
      for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && !(b >= y0 + 1 && b < y0 + 3 && a + i < sx)) put(a + i, b + j, LINE);
      for (const [a, b, c] of cells) put(a, b, c); if (cel && !back) phone(mx, my);
    }
    // the phone in front of the chest, a thumb on each side; the second drawing taps
    function phone(mx, my) {
      if (back) return; const l = PHONES[L.phone], tap = sign === 'cel2' ? 1 : 0, x0 = mx - (side ? 0 : 2), y1 = my - 5, pal = { C: L.phoneColor, D: dk(L.phoneColor, .3), S: '#bfe6dc', W: lt(L.phoneColor, .6), K: dk(L.phoneColor, .6), R: L.phoneColor === CLOTH[3] ? CR : CLOTH[3] };
      l.forEach((r, j) => [...r].forEach((c, i) => { if (c === '.' || side && (i === 2 || i === 3)) return; put(x0 + (side && i > 3 ? i - 2 : i), y1 + j, pal[c]); }));
      const e = x0 + (side ? 3 : 5); put(x0, y1 + 5 - tap, S); put(x0, y1 + 6 - tap, S); put(e, y1 + 4 + tap, S); put(e, y1 + 5 + tap, S);
    }

    // Dancing, seen from the front or the back: each arm is a line through a few points, measured outward and down from the shoulder
    function danceArms() {
      const u = nUpper ? upper : cols, x0 = AX - u.indexOf(12), ends = [x0 + u.indexOf(7), x0 + u.lastIndexOf(16)], pair = ARMS[sign], tops = [];
      const shirt = ['macacao', 'babado'].includes(L.top) ? CR : L.topColor, long = LONG.includes(L.top), bare = ['regata', 'babado'].includes(L.top), k = kid ? .75 : 1;
      ends.forEach((sx, i) => {
        const dir = i ? 1 : -1, pts = pair[i].map(([a, b]) => [Math.max(2, Math.min(W - 4, sx + dir * Math.round(a * k))), y0 + 1 + Math.round(b * k)]), q = new Map(), line = [];
        for (let j = 0; j + 1 < pts.length; j++) { const [a, b] = pts[j], [c, d] = pts[j + 1], n = Math.max(1, Math.abs(c - a), Math.abs(d - b)); for (let t = j ? 1 : 0; t <= n; t++) line.push([Math.round(a + (c - a) * t / n), Math.round(b + (d - b) * t / n)]); }
        line.forEach(([a, b], t) => { const c = t >= line.length - 2 || bare || !long && t > 2 ? S : dk(shirt, .1); for (const [v, w] of [[0, 0], [1, 0], [0, 1], [1, 1]]) q.set((a + v) + ',' + (b + w), v && w ? dk(c, .12) : c); });
        tops.push([[...q].map(([z, c]) => [...z.split(',').map(Number), c]), q]);
      });
      for (const [cells, q] of tops) { for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && b > y0 - 20 && !(a + i > ends[0] && a + i < ends[1] && b + j > y0 && b + j < y0 + 3)) put(a + i, b + j, LINE); for (const [a, b, c] of cells) put(a, b, c); }
    }

    // Leading arm raised in front of the body, drawn last so hair and hats never hide the hand
    function gesture() {
      const u = nUpper ? upper : cols, x = Math.min(W - 10, AX - u.indexOf(12) + colOf(u, side ? 14 : 16) + (side ? 0 : u.filter(c => c === 16 || c === 17).length > 2 ? 1 : 0)), q = new Map();
      const p = (a, b, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.set((x + a + i) + ',' + (y0 + b + j), c); };
      const shirt = ['macacao', 'babado'].includes(L.top) ? CR : L.topColor, long = LONG.includes(L.top);
      const near = ['regata', 'babado'].includes(L.top) ? S : dk(shirt, .1), low = long ? near : S, lowd = dk(low, .14);
      if (sign === 'joia') {
        p(0, 1, 2, 3, near); p(0, 3, 4, 2, low); p(0, 4, 4, 1, lowd);
        p(3, 2, 3, 3, S); p(3, 0, 1, 2, S); p(4, 4, 2, 1, Sd); p(5, 3, 1, 1, Sd);
      } else {
        p(0, 0, 3, 3, near); p(2, -2, 2, 3, near); p(3, -4, 2, 3, low); p(4, -5, 2, 2, lowd);
        p(4, -8, 4, 3, S); p(4, -10, 1, 2, S); p(6, -10, 1, 2, S); p(5, -9, 1, 1, S); p(7, -9, 1, 1, S); p(5, -6, 3, 1, Sd);
      }
      const cells = [...q].map(([k, c]) => [...k.split(',').map(Number), c]);
      for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && !(b >= y0 + 1 && a + i < x)) put(a + i, b + j, LINE);
      for (const [a, b, c] of cells) put(a, b, c);
      hand = sign === 'joia' ? [x + 4 - AX, y0 + 2 - AY] : [x + 6 - AX, y0 - 7 - AY];
    }

    // Baby in arms: a small drawing of its own, placed on the chest so body size never stretches it
    function heldBaby() {
      const q = new Map(), ox = AX - 12, p = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) q.set((x + i) + ',' + (y + j), c); };
      const hat = !['nada', 'fones', 'oculos', 'flor'].includes(K.head), k = K.skin, kd = dk(k, .2), t = K.topColor, td = dk(t, .22);
      const hr = hat ? K.headColor : K.hair === 'careca' ? k : K.hairColor;
      if (back) {
        p(15, 5, 5, 3, t); p(19, 5, 1, 3, td);
        p(15, 0, 5, 1, hr); p(14, 1, 7, 1, hr); p(14, 2, 7, 4, k); p(14, 2, 4, 2, hr); p(19, 3, 1, 1, INK); p(20, 4, 1, 1, '#8fd0ea'); p(15, 5, 5, 1, kd);
      } else {
        p(11, 4, 6, 3, t); p(12, 3, 4, 1, t); p(12, 3, 3, 1, lt(t)); p(11, 6, 6, 1, td); p(17, 3, 2, 3, K.shoes); p(17, 5, 2, 1, dk(K.shoes, .22));
        p(7, 0, 5, 1, hr); p(6, 1, 7, 1, hr); p(6, 2, 7, 4, k); p(6, 2, 2, 2, hr); p(8, 2, 2, 1, hr); p(7, 5, 5, 1, kd);
        p(9, 3, 1, 2, INK); p(12, 3, 1, 1, INK); p(12, 4, 1, 1, INK); p(10, 5, 2, 1, '#8fd0ea');
      }
      const has = (x, y) => q.has(x + ',' + y), cells = [...q].map(([a, c]) => [...a.split(',').map(Number), c]);
      for (const [x, y] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has(x + i, y + j)) put(ox + x + i, y0 + y + j, LINE);
      for (const [x, y, c] of cells) put(ox + x, y0 + y, c);
      if (back) return;
      // Forearm under the baby, starting at the near arm whatever the body width
      const sl = L.top === 'regata' || !LONG.includes(L.top) ? S : dk(L.topColor, .12), u = nUpper ? upper : cols, from = AX - u.indexOf(12) + u.indexOf(6);
      for (let x = from; x < ox + 16; x++) { put(x, y0 + 7, LINE); put(x, y0 + 8, x > ox + 13 ? S : sl); put(x, y0 + 9, x > ox + 13 ? Sd : dk(sl, .15)); put(x, y0 + 10, LINE); }
      for (const j of [5, 6, 7]) { put(from, y0 + j, sl); put(from + 1, y0 + j, sl); }
      put(ox + 16, y0 + 8, LINE); put(ox + 16, y0 + 9, LINE);
    }

    if (vazia && wheels) { out.fill(null); chairBehind(); chairFront(); }
    if (pose === 'lie') return out;
    // Automatic one pixel outline
    return outline(out, W, H);
  }

  function outline(g, W, H) {
    const o = g.slice();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (!g[j * W + i] &&
      ((i && g[j * W + i - 1]) || (i < W - 1 && g[j * W + i + 1]) || (j && g[(j - 1) * W + i]) || (j < H - 1 && g[(j + 1) * W + i]))) o[j * W + i] = LINE;
    return o;
  }

  const cache = new Map(), DIRS = ['se', 'sw', 'nw', 'ne', 'e', 'w', 's', 'n'];
  const canCarry = l => ['adolescente', 'adulto', 'velho'].includes(clean(l).age);
  // Two or three people in one drawing, so arms can go around the other person. Everybody closes their eyes.
  // looks go from left to right on the screen. A kiss is for two grown-ups only; anything else becomes a hug.
  const GR = { W: 72, H: 72, AX: 36, AY: 60 };
  function group(kind, looks, breath) {
    const L = looks.map(l => Object.assign(clean(l), { name: '' })).filter(l => l.age !== 'bebe').slice(0, 3), grown = l => l.age === 'adulto' || l.age === 'velho';
    if (L.length < 2) return null;
    const kiss = kind === 'beijo' && L.length === 2 && L.every(grown), out = new Array(GR.W * GR.H).fill(null), put = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < GR.W && y < GR.H) out[y * GR.W + x] = c; };
    const make = (l, view, left) => { const g = build(l, view, 'stand', null, kiss ? 'beijo' : 'abraco', breath); return { l, g, m: BODY, left, x: 0, dy: 0 }; };
    const stamp = p => { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) put(p.x + (p.left ? i - AX : AX - i - 1), j - AY + GR.AY + p.dy, p.g[j * W + i]); };
    // Points on a person, in the shared drawing. Left people look right
    const X = (p, i) => p.x + (p.left ? i - AX : AX - i - 1), Y = (p, j) => j - AY + GR.AY + p.dy;
    const arm = (p, x0, y0, x1, y1, only) => {
      const l = p.l, long = LONG.includes(l.top), bare = l.top === 'regata' || l.top === 'babado', shirt = dk(l.top === 'macacao' ? '#fff1d8' : l.topColor, .1);
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), q = new Map();
      for (let k = 0; k <= n; k++) { const x = Math.round(x0 + (x1 - x0) * k / n), y = Math.round(y0 + (y1 - y0) * k / n), c = k > n - 2 || bare || !long && k > 2 ? l.skin : shirt; if (only && k < n - 2) continue; q.set(x + ',' + y, c); q.set(x + ',' + (y + 1), dk(c, .14)); }
      const cells = [...q].map(([a, c]) => [...a.split(',').map(Number), c]);
      for (const [a, b] of cells) for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!q.has((a + i) + ',' + (b + j)) && (only || Math.abs(a + i - x0) > 1)) put(a + i, b + j, LINE);
      for (const [a, b, c] of cells) put(a, b, c);
    };
    if (L.length === 3) {
      // The smallest one goes in the middle, facing us, between the other two
      const tall = L.map(l => { build(l, 's', 'stand', null, '', 0); return BODY.y0; }), mid = tall.indexOf(Math.max(...tall)), kid = L.splice(mid, 1)[0];
      const a = make(L[0], 'e', true), b = make(L[1], 'e', false), c = make(kid, 's', true); a.x = GR.AX - 11; b.x = GR.AX + 11; c.x = GR.AX; c.dy = 2;
      stamp(a); stamp(b); stamp(c);
      const u = [...Array(W).keys()].filter(i => c.g[(c.m.y0 + 2) * W + i]), y = Y(c, c.m.y0 + 1);
      arm(a, X(a, a.m.chest) - 2, Y(a, a.m.y0) + 3, X(c, u[0]) + 1, y, true); arm(b, X(b, b.m.chest) + 2, Y(b, b.m.y0) + 3, X(c, u[u.length - 1]) - 1, y, true);
      return out;
    }
    const a = make(L[0], 'e', true), b = make(L[1], 'e', false), gap = a.m.chin - b.m.chin, small = gap < 0 ? b : a, big = gap < 0 ? a : b, d = Math.abs(gap);
    const far = (kiss ? 13 : 10) + (L.some(l => l.cadeira !== 'nada') ? 7 : 0); a.x = GR.AX - (far >> 1); b.x = a.x + far;
    if (kiss || d <= 3) small.dy = -Math.min(2, d); // tiptoes
    if (d > 5) {
      // A child against a grown-up: the child holds the waist, the grown-up's hand rests on the child's back
      stamp(big); stamp(small);
      arm(small, X(small, small.m.chest - 2), Y(small, small.m.y0) + 2, X(big, big.m.back + 1), Y(big, big.m.low) - 2);
      arm(big, X(big, big.m.chest - 1), Y(big, big.m.y0) + 2, X(small, small.m.back + 1), Y(small, small.m.y0) + 2, true);
    } else {
      stamp(b); stamp(a);
      arm(b, X(b, b.m.chest - 2), Y(b, b.m.y0) + 3, X(a, a.m.back + (kiss ? 2 : 1)), Y(a, a.m.y0) + 5);
      arm(a, X(a, a.m.chest - 2), Y(a, a.m.y0) + 2, X(b, b.m.back + (kiss ? 2 : 1)), Y(b, b.m.y0) + 2);
    }
    return out;
  }
  const HEART = ['.XX.XX.', 'XWXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
  // t: milliseconds since it started. Hearts float up during a kiss
  function together(ctx, kind, looks, o) {
    const s = o.scale || 1, br = o.breath ? 1 : 0, k = JSON.stringify([kind, looks.map(l => Object.assign(clean(l), { name: '' })), br]); let c = cache.get(k);
    if (!c) { const g = group(kind, looks, br); if (!g) return false; c = paint(g, GR.W, GR.H, false); keep(k, c); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(o.x - GR.AX * s), Math.round(o.y - GR.AY * s), GR.W * s, GR.H * s);
    if (kind === 'beijo' && looks.length === 2 && o.t !== undefined && looks.every(l => ['adulto', 'velho'].includes(clean(l).age))) for (const [i, off] of [0, .5].entries()) {
      const p = o.t / 1600 - off; if (p < 0) continue; const q = p % 1, x = Math.round(o.x + ((i ? 5 : -5) + Math.round(Math.sin(q * 6)) - 3) * s), y = Math.round(o.y - (50 + Math.round(q * 12)) * s);
      ctx.globalAlpha = q > .8 ? .5 : 1; HEART.forEach((r, j) => [...r].forEach((v, h) => { if (v !== '.') { ctx.fillStyle = v === 'W' ? '#ffd9d9' : j > 3 ? '#b52c3c' : '#e2475a'; ctx.fillRect(x + h * s, y + j * s, s, s); } })); ctx.globalAlpha = 1;
    }
    return true;
  }

  // Lying down on a bed whose pillow is up and to the right on the screen. The front drawing is laid on its side and
  // follows the slope of the mattress, one row down every two columns. Anchor: the middle of the pillow, under the head
  const LW = 72, LH = 64, LX = 52, LY = 20;
  function lying(L, breath, cover) {
    const baby = L.age === 'bebe', g = build(Object.assign({}, L, { head: 'nada', face: 'nada' }), baby ? 'se' : 's', 'lie', null, '', 0), out = new Array(LW * LH).fill(null), quilt = new Set();
    let top = 0; while (!g.slice(top * W, (top + 1) * W).some(Boolean)) top++;
    let end = H - 1; while (!g.slice(end * W, (end + 1) * W).some(Boolean)) end--;
    const chin = CHIN, mid = chin - 7, put = (x, y, c) => { if (x >= 0 && y >= 0 && x < LW && y < LH) out[y * LW + x] = c; };
    const at = (i, j) => [LX - (j - mid), LY + i - AX + Math.round((j - mid) / 2)];
    for (let j = top; j <= end; j++) for (let i = 0; i < W; i++) { const c = g[j * W + i]; if (c) put(...at(i, j), c); }
    // Blanket from the chest to past the feet. Breathing lifts its upper edge by a pixel
    if (cover) {
      // It has no ink line, so it reads as a bump in the quilt and not as a separate thing
      const from = chin + 4, row = g.slice((chin + 3) * W, (chin + 4) * W), a = row.findIndex(Boolean), b = W - 1 - [...row].reverse().findIndex(Boolean), n = end - from + 3, c = mix(cover, '#fff6e0', .2), rim = dk(cover, .3);
      for (let j = from; j <= end; j++) for (let i = 0; i < W; i++) if (g[j * W + i]) put(...at(i, j), null);
      for (let j = 0; j <= n; j++) {
        const up = breath && j < n * .6 ? 1 : 0, r = [5, 3, 2, 1, 1][n - j] || 0, u = a - 1 - up + r, v = b + 1 - r;
        for (let i = u; i <= v; i++) { const [x, y] = at(i, from + j); quilt.add(y * LW + x); put(x, y, i === v ? rim : i > v - 3 ? cover : j < 3 ? mix(cover, '#fffaf0', .6) : i < u + 2 ? mix(cover, '#fff6e0', .5) : c); }
      }
    } else if (breath) {
      // Without a blanket the chest rises instead
      for (let j = chin + 1; j < chin + 8; j++) { const i = [...Array(W).keys()].find(q => g[j * W + q]); if (i) { const [x, y] = at(i, j); put(x, y - 1, g[j * W + i]); } }
    }
    // Ink around the person only; the blanket gets a line in its own color
    const o = outline(out, LW, LH); if (!cover) return o;
    for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) if (o[y * LW + x] === LINE && !out[y * LW + x]) {
      const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < LW && b < LH && out[b * LW + a]);
      if (near.every(([a, b]) => quilt.has(b * LW + a))) o[y * LW + x] = dk(cover, .3);
    }
    return o;
  }

  // The straight directions fall back to a diagonal drawing where the body is not standing: sitting, and babies
  const DIAG = { e: 'se', w: 'sw', s: 'se', n: 'ne' }, SIGNS = ['joia', 'highfive', 'canta', 'continencia', 'soco', 'guarda', 'baixo', 'viraE', 'viraD', 'maoA', 'maoF', 'maoB', 'cotovelo', 'cobre', 'dorme', 'bebe', 'duas', 'vira', 'cel', 'cel2', ...Object.keys(ARMS)];
  function sprite(look, dir, pose, carry, gesture, breath, cover) {
    const L = clean(look);
    if (pose === 'lie') {
      cover = /^#[0-9a-f]{6}$/i.test(cover) ? cover : ''; breath = breath ? 1 : 0;
      const k = JSON.stringify([Object.assign({}, L, { name: '' }), 'lie', breath, cover]); let c = cache.get(k);
      if (!c) { c = paint(lying(L, breath, cover), LW, LH, false); keep(k, c); }
      return c;
    }
    dir = DIRS.includes(dir) ? dir : 'se';
    breath = breath === 1 || breath === 2 ? breath : 0;
    if (SIGNS.includes(pose)) { gesture = pose; pose = 'stand'; }
    if (!SIGNS.includes(gesture) || L.age === 'bebe' && !['dorme', 'cel', 'cel2'].includes(gesture) || ARMS[gesture] && (!['s', 'n'].includes(dir) || pose === 'sit')) gesture = '';
    pose = { walk1: 'w0', walk2: 'w4' }[pose] || pose;
    if (/^w[0-7]$/.test(pose)) pose = 'p' + pose[1] * FRAMES / 8;
    if (L.age === 'bebe') { if (/^d[0-3]$/.test(pose)) pose = 'p' + pose[1] * FRAMES / 4; if (pose[0] === 'p') pose = 'p' + Math.floor(pose.slice(1) * 8 / FRAMES) * FRAMES / 8; }
    if (L.cadeira !== 'nada' && pose[0] === 'p') pose = 'p' + Math.floor(pose.slice(1) / 10) * 10; // 24 drawings are enough for wheels
    if (pose[0] === 'p' || pose[0] === 'd') breath = 0;
    if (DIAG[dir] && (pose === 'sit' || L.age === 'bebe')) dir = DIAG[dir];
    const K = carry && canCarry(L) && clean(carry).age === 'bebe' ? clean(carry) : null, k = JSON.stringify([Object.assign({}, L, { name: '' }), dir, pose, gesture, breath, K && Object.assign({}, K, { name: '' })]);
    let c = cache.get(k); if (c) return c;
    const flip = dir.includes('w'), g = build(L, flip ? dir.replace('w', 'e') : dir, pose, K, gesture, breath);
    c = paint(g, W, H, flip); keep(k, c); return c;
  }
  // The chair alone, waiting beside the sofa or the bed
  function vazia(ctx, look, o) {
    const L = clean(look), s = o.scale || 1, dir = DIRS.includes(o.dir) ? o.dir : 'se'; if (L.cadeira === 'nada') return false;
    const flip = dir.includes('w'), k = 'vazia' + [L.cadeira, L.cadeiraColor, dir, YOUNG.includes(L.age), L.weight, L.build]; let c = cache.get(k);
    if (!c) { c = paint(build(L, flip ? dir.replace('w', 'e') : dir, 'stand', null, '', 0, true), W, H, flip); keep(k, c); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(o.x - AX * s), Math.round(o.y - AY * s), W * s, H * s); return true;
  }
  // Two little rockets on the back of the chair. The flame points away from where the person is heading
  const BACK = { e: [-9, 0, -1, 0], w: [8, 0, 1, 0], s: [0, -6, 0, -1], n: [0, 0, 0, 1], se: [-7, -5, -.9, -.4], sw: [7, -5, .9, -.4], ne: [-7, 0, -.9, .5], nw: [7, 0, .9, .5] };
  function rockets(ctx, o, s) {
    const dir = DIRS.includes(o.dir) ? o.dir : 'se', BB = BACK[dir], t = Math.floor(o.foguete / 55), px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(o.x + Math.round(x) * s), Math.round(o.y - (o.up || 0) * s + Math.round(y) * s), w * s, h * s); };
    for (const q of [-1, 1]) {
      const [bx, by, ux, uy] = dir === 's' ? [q * 5, 0, q * .75, -.6] : BB; // seen from the front, one flame on each side
      const x = bx + (ux && uy ? q * 2 : ux ? 0 : q * 4), y = by - 9 + (uy && !ux ? 0 : q * 2.5), len = 9 + (t + (q > 0 ? 1 : 0)) % 3 * 2;
      for (let i = len; i >= 0; i--) { const r = i / len, w = r > .75 ? 1 : r > .35 ? 2 : 3, a = x + ux * (3 + i), b = y + uy * (3 + i) + (r > .4 && t % 2 ? .6 : 0); px(a - (w >> 1), b - (w >> 1), w, w, r > .7 ? '#e2583a' : r > .38 ? '#f59a2f' : r > .15 ? '#ffd94d' : '#fff7d6'); }
      for (let i = -2; i <= 2; i++) px(x + ux * i - 1, y + uy * i - 1, 3, 3, i > 0 ? '#565b66' : '#e6ebf2'); px(x - ux * 2 - 1, y - uy * 2 - 1, 3, 3, '#cf4632'); px(x, y, 1, 1, '#3d68b2');
    }
  }
  const keep = (k, c) => { if (cache.size > 1500) cache.clear(); cache.set(k, c); };
  // The contour takes the color of its neighbours, darkened: no black ring around the person
  const soft = new Map();
  function shade(g, W, H) {
    const o = g.slice();
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (g[j * W + i] === LINE) {
      let near = [[1, 0], [-1, 0], [0, 1], [0, -1]], q = [];
      for (const w of [near, [[1, 1], [-1, 1], [1, -1], [-1, -1]]]) { if (!q.length) q = w.map(([a, b]) => i + a >= 0 && i + a < W && j + b >= 0 && j + b < H ? g[(j + b) * W + i + a] : null).filter(c => c && c !== LINE); }
      const k = q.join(); if (!soft.has(k)) { let c = q[0] || INK; for (let n = 1; n < q.length; n++) c = mix(c, q[n], 1 / (n + 1)); soft.set(k, mix(c, '#3a1f3f', .44)); }
      o[j * W + i] = soft.get(k);
    }
    return o;
  }
  function paint(g, W, H, flip) {
    g = shade(g, W, H);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const q = c.getContext('2d');
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const v = g[j * W + i]; if (v) { q.fillStyle = v; q.fillRect(flip ? W - 1 - i : i, j, 1, 1); } }
    return c;
  }
  // Dances, eight steps each: [dir, pose, arms, sideways, up]
  const DANCES = {
    passinho: [['s', 'p60', 'ladoE', -2, 0], ['s', 'stand', 'peito', -1, 1], ['s', 'p60', 'ladoE', -3, 0], ['s', 'stand', 'peito', -1, 1], ['s', 'p180', 'ladoD', 2, 0], ['s', 'stand', 'peito', 1, 1], ['s', 'p180', 'ladoD', 3, 0], ['s', 'stand', 'peito', 1, 1]],
    disco: [['s', 'stand', 'aponta', 1, 0], ['s', 'p180', 'peito', 0, 0], ['s', 'stand', 'aponta', 1, 1], ['s', 'p180', 'peito', 0, 0], ['s', 'stand', 'apontaE', -1, 0], ['s', 'p60', 'peito', 0, 0], ['s', 'stand', 'apontaE', -1, 1], ['s', 'p60', 'peito', 0, 0]],
    pulo: [['s', 'stand', 'alto', 0, 0], ['s', 'stand', 'alto', 0, 5], ['s', 'stand', 'lados', 0, 0], ['s', 'stand', 'alto', 0, 5], ['s', 'stand', 'alto', 0, 0], ['n', 'stand', 'alto', 0, 5], ['n', 'stand', 'lados', 0, 0], ['s', 'stand', 'alto', 0, 5]],
    giro: [['s', 'stand', 'lados', 0, 0], ['se', 'p60', '', 0, 1], ['e', 'p0', '', 1, 0], ['ne', 'p60', '', 0, 1], ['n', 'stand', 'lados', 0, 0], ['nw', 'p60', '', 0, 1], ['w', 'p0', '', -1, 0], ['s', 'stand', 'alto', 0, 2]],
    robo: [['s', 'stand', 'roboA', 0, 0], ['s', 'stand', 'roboC', 0, 0], ['s', 'stand', 'roboB', 0, 0], ['s', 'stand', 'roboC', 0, 0], ['s', 'p60', 'roboA', -1, 0], ['s', 'stand', 'lados', 0, 0], ['s', 'p180', 'roboB', 1, 0], ['s', 'stand', 'lados', 0, 0]],
    palmas: [['s', 'p60', 'palmas', -1, 0], ['s', 'stand', 'alto', 0, 1], ['s', 'p180', 'palmas', 1, 0], ['s', 'stand', 'alto', 0, 1], ['s', 'p60', 'palmas', -1, 0], ['s', 'stand', 'alto', 0, 1], ['s', 'p180', 'palmas', 1, 0], ['s', 'stand', 'alto', 0, 1]],
    onda: [['s', 'stand', 'onda', 1, 0], ['s', 'stand', 'lados', 0, 1], ['s', 'stand', 'ondaE', -1, 0], ['s', 'stand', 'lados', 0, 1], ['s', 'p60', 'onda', 2, 0], ['s', 'stand', 'lados', 0, 1], ['s', 'p180', 'ondaE', -2, 0], ['s', 'stand', 'lados', 0, 1]]
  };
  // Options for draw(): Avatar.draw(ctx, look, {x, y, scale, ...Avatar.dance('disco', ms, bpm)}). Two steps per beat
  function dance(name, ms, bpm = 120) { const l = DANCES[name] || DANCES.passinho, [dir, pose, gesture, dx, up] = l[Math.floor(ms / 30000 * bpm) % 8]; return { dir, pose, gesture, dx, up }; }

  function draw(ctx, look, o) {
    if (o.passeio && look?.cadeira) look = Object.assign({}, look, { cadeira: 'nada' }); // on a ride the chair stays on the ground
    const s = o.scale || 1, c = sprite(look, o.dir || 'se', o.pose || 'stand', o.carry, o.gesture, o.breath, o.cover), lie = o.pose === 'lie', fire = o.foguete !== undefined && clean(look).cadeira !== 'nada' && !lie && o.pose !== 'sit', over = /^n/.test(o.dir || ''); ctx.imageSmoothingEnabled = false;
    if (fire && !over) rockets(ctx, o, s);
    ctx.drawImage(c, Math.round(o.x + (o.dx || 0) * s - (lie ? LX : AX) * s), Math.round(o.y - (o.up || 0) * s - (lie ? LY : AY) * s), c.width * s, c.height * s);
    if (fire && over) rockets(ctx, o, s);
  }
  // Pixels of floor covered by one full cycle (two steps). Shorter legs take shorter steps
  const STRIDE = 24, FRAMES = 240, reachOf = n => n < 4 ? 4 : n < 5 ? 5 : 6;
  function stride(look) {
    const L = clean(look); if (L.age === 'bebe') return 16;
    return 4 * reachOf(5 + AGE[L.age][0] + tallOf(L)[0]);
  }
  // One drawing per pixel walked: the planted foot moves back exactly as much as the body moves forward
  const walkPose = (d, look) => { const s = look ? stride(look) : STRIDE; return 'p' + (Math.floor(d) % s + s) % s * FRAMES / s; };
  // 0, 1 or 2 for the breath option, from a clock in milliseconds. seed keeps people out of step with each other
  const breathe = (ms, seed = 0) => [0, 0, 0, 1, 2, 2, 2, 1][Math.floor((ms / 3600 + seed) % 1 * 8)];
  function handAt(look, dir, pose = 'highfive', body = 'stand', breath = 0) {
    const L = clean(look); if (L.age === 'bebe' && pose !== 'bebe' || !['joia', 'highfive', 'bebe', 'vira', ...Object.keys(REACH)].includes(pose)) return null;
    dir = DIRS.includes(dir) ? dir : 'se'; if (/^w[0-7]$/.test(body)) body = 'p' + body[1] * FRAMES / 8;
    if (body[0] === 'p' || body[0] === 'd') breath = 0;
    if ((body === 'sit' || L.age === 'bebe') && DIAG[dir]) dir = DIAG[dir];
    const flip = dir.includes('w'); build(L, flip ? dir.replace('w', 'e') : dir, body, null, pose, breath);
    return { x: flip ? W - 1 - 2 * AX - hand[0] : hand[0], y: hand[1] };
  }
  function phoneArt(g, model, color, x, y, z = 1) { const pal = { C: color, D: dk(color, .3), S: '#bfe6dc', W: lt(color, .6), K: INK, R: color === CLOTH[3] ? CLOTH[0] : CLOTH[3] }; (PHONES[model] || PHONES.liso).forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') { g.fillStyle = pal[c]; g.fillRect(x + i * z, y + j * z, z, z); } })); }
  root.Avatar = { NOVAS, vazia, FOOT, traseira: d => (BACK[d] || BACK.se).slice(2), phoneArt, GESTURES: SIGNS, dance, DANCES: Object.keys(DANCES), together, GROUP: GR, hand: handAt, walkPose, stride, breathe, canCarry, STRIDE, LIE: { W: LW, H: LH, AX: LX, AY: LY }, W, H, AX, AY, INK, YOUNG, PARTS, ESTILOS, LIGAS, COLORS, BASE, clean, sprite, draw, dirs: DIRS };
})(typeof window !== 'undefined' ? window : globalThis);
