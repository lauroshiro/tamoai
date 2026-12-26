/* Editor de personagem da casa. Adaptado de personagem/index.html; depende só de avatar.js.
   const ed = Editor.criar({ raiz, sortear, mudou })   raiz: elemento que recebe prévia e opções
   ed.abrir(look), ed.look(), ed.fechar()
   Editor.conta(): { ler(), gravar(look) } guarda o personagem na conta de quem está logado. */
const Editor = (() => {
  const A = Avatar, SK = A.COLORS.skin, HA = A.COLORS.hairColor, CL = A.COLORS.topColor, FR = A.COLORS.glassesColor, EY = A.COLORS.eyeColor;
  const m = (skin, hair, hc, top, tc, bottom, bc, shoes, o) => ({ skin: SK[skin], hair, hairColor: HA[hc], top, topColor: CL[tc], bottom, bottomColor: CL[bc], shoes: CL[shoes], ...o });
  const MODELS = [
    ['Família 1', m(1, 'social', 0, 'camiseta', 22, 'calca', 16, 18, { face: 'oculos', glassesColor: '#55617b', beard: 'bigodebarbicha', eyes: 'asiatico', weight: 'S', genero: 'ele', hairBase: 'undercut' })],
    ['Família 2', m(1, 'ondam', 11, 'trico', 19, 'calca', 20, 0, { shoe: 'solabranca', height: 'S', weight: 'S', genero: 'ela', hairLuzes: 'sim', hairColor: '#7a5236', browColor: '#7a5236', pintas: [[-4, 2, 1]] })],
    ['Família 3', m(2, 'cachos', 1, 'babado', 21, 'calca', 21, 0, { age: 'pequena', genero: 'ela', shoe: 'sandalia', head: 'flor', headColor: CL[21], eyes: 'asiatico' })],
    ['Skate', m(2, 'curto', 1, 'moletom', 4, 'bermuda', 1, 3, { shoe: 'canoalto', age: 'adolescente', head: 'bone', headColor: CL[7] })],
    ['Café', m(4, 'coque', 0, 'macacao', 11, 'calca', 1, 0, {})],
    ['Vovô', m(1, 'curto', 6, 'social', 8, 'calca', 11, 1, { age: 'velho', weight: 'L', beard: 'bigode', face: 'redondos' })],
    ['Escola', m(3, 'chiquinhas', 0, 'cachecol', 5, 'saia', 12, 0, { age: 'crianca' })],
    ['Soneca', m(1, 'textura', 2, 'camiseta', 8, 'calca', 1, 0, { age: 'bebe' })],
    ['Foguete', m(3, 'cachos', 1, 'estrela', 9, 'jogging', 1, 4, { cadeira: 'esportiva', cadeiraColor: CL[4], shoe: 'luzinha', age: 'adolescente' })],
    ['Rock', m(0, 'moicano', 5, 'jaqueta', 1, 'rasgada', 2, 1, { shoe: 'bota', face: 'escuros', height: 'L' })],
    ['Praia', m(3, 'ondulado', 3, 'regata', 5, 'bermuda', 7, 4, { shoe: 'chinelo', head: 'palha', headColor: CL[3] })],
    ['Leitura', m(5, 'black', 0, 'polo', 8, 'longa', 5, 11, { face: 'oculos', glassesColor: '#d9a832' })],
    ['Brejo', m(2, 'curto', 0, 'listrada', 5, 'jogging', 12, 3, { age: 'pequena', head: 'sapo', headColor: CL[6] })],
    ['Academia', m(4, 'raspado', 0, 'regata', 3, 'jogging', 1, 3, { shoe: 'corrida', build: 'forte', height: 'L', beard: 'cavanhaque' })],
    ['Som', m(3, 'topete', 0, 'time', 12, 'calca', 16, 8, { shoe: 'listras', weight: 'L', beard: 'bigodebarbicha', head: 'fones', headColor: CL[5] })],
    ['Tricô', m(0, 'coque', 15, 'vestido', 9, 'saia', 9, 11, { age: 'velho', height: 'S', weight: 'L', face: 'redondos' })],
    ['Realeza', m(4, 'longo', 0, 'vestido', 13, 'saia', 9, 5, { head: 'coroa', headColor: CL[5] })],
    ['Inverno', m(0, 'chanel', 5, 'moletom', 10, 'calca', 9, 1, { head: 'gorro', headColor: CL[9] })],
    ['Outro planeta', m(6, 'careca', 0, 'jaqueta', 9, 'calca', 2, 5, { shoe: 'coturno', height: 'XL', weight: 'S' })]];
  const NAMES = new Map([
    [SK, ['Bem clara', 'Clara', 'Média', 'Morena', 'Escura', 'Bem escura', 'Verde', 'Azul']],
    [HA, ['Preto', 'Castanho escuro', 'Castanho', 'Loiro escuro', 'Loiro', 'Ruivo', 'Grisalho', 'Rosa', 'Azul', 'Verde', 'Preto acastanhado', 'Castanho claro', 'Mel', 'Areia', 'Turquesa', 'Branco']],
    [CL, ['Creme', 'Grafite', 'Cinza', 'Vermelho', 'Laranja', 'Amarelo', 'Verde', 'Turquesa', 'Azul', 'Roxo', 'Rosa', 'Marrom', 'Azul-marinho', 'Vinho', 'Verde acinzentado', 'Bege', 'Jeans', 'Oliva', 'Preto', 'Rosa queimado', 'Jeans claro', 'Mostarda', 'Branco']],
    [FR, ['Preta', 'Vermelha', 'Dourada', 'Transparente', 'Marrom', 'Azul', 'Azul acinzentada']],
    [EY, ['Preto', 'Castanho', 'Mel', 'Verde', 'Azul', 'Cinza', 'Violeta']]]);
  const colorName = (k, v) => { for (const [list, names] of NAMES) if ((k === 'glassesColor') === (list === FR) && (k === 'eyeColor') === (list === EY) && list.includes(v)) return names[list.indexOf(v)]; return v; };
  // [title, shape key, color key, jump label, layout]
  const GROUPS = [['Idade', 'age', null, 'Corpo', 'age'], ['Gênero', 'genero', null, , 'seg'], ['Altura', 'height', null, , 'seg'], ['Peso', 'weight', null, , 'seg'], ['Porte', 'build', null, , 'seg'], ['Cadeira de rodas', 'cadeira', 'cadeiraColor', 'Cadeira', 'age'], ['Pele', null, 'skin'], ['Cabelo', 'hair', 'hairColor', 'Cabelo'], ['Olhos', 'eyes', 'eyeColor', 'Rosto'], ['Sobrancelhas', 'brow', 'browColor'], ['Óculos', 'face', 'glassesColor'], ['Barba e bigode', 'beard', 'beardColor'], ['Parte de cima', 'top', 'topColor', 'Roupa'], ['Parte de baixo', 'bottom', 'bottomColor'], ['Tênis e calçados', 'shoe', 'shoes'], ['Cabeça', 'head', 'headColor', 'Cabeça'], ['Celular', 'phone', 'phoneColor', 'Celular']];
  // Crops of the 32x48 sprite of an average adult: x, y, w, h
  const CROP = { eyes: [4, 17, 24, 18], hair: [4, 14, 24, 20], face: [4, 17, 24, 18], beard: [4, 18, 24, 19], head: [4, 14, 24, 20], top: [4, 31, 24, 17], bottom: [4, 36, 24, 12], shoe: [9, 34, 14, 14] };
  const ONE = ['macacao', 'vestido', 'babado'], VIEWS = [['se', 'frente direita'], ['s', 'frente'], ['sw', 'frente esquerda'], ['w', 'esquerda'], ['nw', 'costas esquerda'], ['n', 'costas'], ['ne', 'costas direita'], ['e', 'direita']];
  // The family models changed after some people had saved them. A look that still matches an earlier version
  // exactly follows the model; anything the person edited stays as it is
  function atual(raw) {
    const L = A.clean(raw); if (!raw) return L; const [fam1, fam2, fam3] = MODELS.map(q => q[1]), franja = { ...fam1, hair: 'franja', hairBase: 'natural' }, solta = { ...fam2, hairColor: HA[11], browColor: 'igual', pintas: [] }, old = raw.eyeColor === undefined;
    const M = { ...franja, weight: 'M' }, hit = [[franja, fam1], [M, fam1], [solta, fam2], [fam3, fam3], [{ ...M, eyes: 'padrao' }, fam1], [{ ...fam3, eyes: 'padrao' }, fam3], old && [{ ...M, eyes: 'padrao', top: 'jaqueta', topColor: CL[18], shoes: CL[1] }, fam1], old && [{ ...solta, height: 'M', weight: 'M' }, fam2]].find(q => q && same(L, A.clean({ ...q[0], genero: L.genero })));
    return hit ? A.clean({ ...hit[1], name: L.name, genero: L.genero === 'nada' ? hit[1].genero : L.genero }) : L;
  }
  const same = (a, b) => JSON.stringify({ ...a, name: '' }) === JSON.stringify({ ...b, name: '' });

  // Hair: a style, then its length, side, shaved sides and highlights. look.hair is the drawing of that length
  const doCabelo = h => A.ESTILOS.find(x => x.cortes.some(c => c[0] === h)) || A.ESTILOS[0], corteDe = (x, h) => x === doCabelo(h) ? h : (x.cortes[doCabelo(h).cortes.findIndex(c => c[0] === h)] || x.cortes[1])[0];
  const SEMLATERAL = new Set('careca raspado moicano moicanom moicanol samurai nago ondam boxeadora topete'.split(' ')), SEMLUZ = new Set(['careca', 'raspado', 'nago']);

  function criar({ raiz, sortear }) {
    const el = (tag, cls, txt) => { const n = document.createElement(tag); if (cls) n.className = cls; if (txt) n.textContent = txt; return n; };
    const button = (txt, cls) => { const b = el('button', cls, txt); b.type = 'button'; return b; };
    const canvas = (w, h) => { const c = el('canvas'); c.width = w; c.height = h; return c; };
    let look = A.clean({}), dir = 0, step = 0, timer = 0, past = [], hairBefore = null;

    /* build */
    const side = el('div', 'ed-lado'), view = canvas(51, 68), turn = button('Girar'), walk = button('Andar'), rand = button('Sortear'), undo = button('Desfazer'), tools = el('div', 'ed-acoes');
    view.setAttribute('role', 'img'); tools.append(turn, walk, rand, undo); side.append(view, tools);
    const opts = el('div', 'ed-opcoes'), jump = el('nav', 'ed-ir'), models = el('div', 'ed-fila'), sets = {}, cells = [], swatches = {}, shapes = {};
    jump.setAttribute('aria-label', 'Partes do personagem');
    const set = (title, ...kids) => { const f = el('fieldset'); f.append(el('legend', '', title), ...kids); opts.append(f); return f; };
    set('Modelos prontos', models);
    const modelBtns = MODELS.map(([t, l]) => { const b = button('', ''), c = canvas(36, 56); b.append(c, t); b.onclick = () => change({ ...l, genero: l.genero || look.genero }); models.append(b); return { b, c, l }; });
    // length, side, shaved sides and highlights of the hair
    const ajustes = el('div'), linha = nome => { const l = el('div', 'ed-op'), s = el('div', 'ed-seg'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', nome); l.append(el('span', '', nome), s); ajustes.append(l); return s; }, corte = linha('Comprimento');
    const opcao = [['Lado', 'hairVira'], ['Laterais', 'hairBase', SEMLATERAL], ['Luzes', 'hairLuzes', SEMLUZ]].map(([nome, k, sem]) => { const s = linha(nome); return { k, sem, l: A.PARTS[k].map(([v, t]) => { const b = button(t); b.onclick = () => choose(k, v); s.append(b); return [b, v]; }) }; });
    // hair tie: only for the cuts that have one
    const liga = el('div'), bolinhas = el('div', 'ed-cores ed-liga'); bolinhas.setAttribute('role', 'group'); bolinhas.setAttribute('aria-label', 'Cor do elástico'); liga.append(el('span', '', 'Cor do elástico'), bolinhas); ajustes.append(liga);
    A.COLORS.ligaColor.forEach(v => { const b = v === 'igual' ? button('Automático', 'ed-igual') : button(''); if (v !== 'igual') { b.style.background = v; b.title = colorName('ligaColor', v); b.setAttribute('aria-label', 'Elástico: ' + b.title); } b.onclick = () => choose('ligaColor', v); bolinhas.append(b); cells.push({ b, k: 'ligaColor', v }); });
    const pintaAjustes = () => {
      liga.hidden = !A.LIGAS.has(look.hair);
      const x = doCabelo(look.hair); corte.previousSibling.textContent = x.cortes.some(c => c[1] === 'Curto') && x.cortes.some(c => c[1] === 'Longo') ? 'Comprimento' : 'Tipo';
      if (corte.dataset.de !== x.id) { corte.dataset.de = x.id; corte.replaceChildren(...x.cortes.map(([h, t]) => { const b = button(t); b.dataset.h = h; b.onclick = () => choose('hair', h); return b; })); }
      for (const b of corte.children) b.setAttribute('aria-pressed', b.dataset.h === look.hair);
      opcao.forEach(({ k, sem, l }) => { const nao = !!sem?.has(look.hair); l.forEach(([b, v]) => { b.disabled = nao; b.setAttribute('aria-pressed', !nao && look[k] === v); }); });
    };
    // moles: the close-up of the face (pintas.js) opens under the eyebrows
    const pintas = { abre: button('Pintas no rosto'), lugar: el('div', 'ed-pintas') }; pintas.lugar.hidden = true; pintas.abre.setAttribute('aria-expanded', false);
    const zoom = Pintas.monta(pintas.lugar, { ler: () => look, mudar: l => change({ ...look, pintas: l }) });
    pintas.abre.onclick = () => { const v = pintas.lugar.hidden; pintas.lugar.hidden = !v; pintas.abre.setAttribute('aria-expanded', v); pintas.abre.textContent = v ? 'Fechar as pintas' : 'Pintas no rosto'; if (v) zoom.desenha(); };
    GROUPS.forEach(([title, k, ck, go, lay]) => {
      const kids = [], id = k || ck;
      if (k) {
        const box = shapes[k] = el('div', lay === 'seg' ? 'ed-seg' : 'ed-grade' + (lay === 'age' ? ' ed-idade' : ''));
        (k === 'hair' ? A.ESTILOS.map(x => [x.id, x.nome]) : A.PARTS[k]).forEach(([v, t]) => { const b = button('', ''); let c = null; if (lay === 'seg') b.setAttribute('aria-label', `${title}: ${t}`); else b.append(c = canvas(lay ? 36 : k === 'shoe' ? 28 : 24, lay ? 56 : k === 'shoe' ? 28 : 24)); b.append(t); b.onclick = () => choose(k, k === 'hair' ? corteDe(A.ESTILOS.find(x => x.id === v), look.hair) : v); box.append(b); cells.push({ b, c, k, v }); });
        if (k === 'hair') kids.push(ajustes); kids.push(box);
      }
      if (ck) {
        const box = swatches[ck] = el('div', 'ed-cores');
        A.COLORS[ck].forEach(v => { const b = v === 'igual' ? button('Igual ao cabelo', 'ed-igual') : button(''); if (v !== 'igual') { b.style.background = v; b.title = colorName(ck, v); b.setAttribute('aria-label', `${title}: ${b.title}`); } b.onclick = () => choose(ck, v); box.append(b); cells.push({ b, k: ck, v }); });
        kids.push(box);
      }
      if (k === 'brow') kids.push(pintas.abre, pintas.lugar);
      sets[id] = set(title, ...kids);
      if (go) { const b = button(go); b.onclick = () => { opts.scrollTop += sets[id].getBoundingClientRect().top - opts.getBoundingClientRect().top; }; jump.append(b); }
    });
    jump.style.overflowX = 'auto'; [...jump.children].forEach(b => { b.style.flex = '1 0 auto'; b.style.padding = '0 8px'; }); // seven labels slide sideways on a phone
    raiz.append(side, jump, opts);

    /* change */
    // Turning old suggests grey hair; leaving that age brings the previous color back
    const ageLook = (L, v) => { const n = { ...L, age: v }; if (v === 'velho' && L.age !== 'velho') n.hairColor = HA[6]; else if (L.age === 'velho' && v !== 'velho' && L.hairColor === HA[6] && hairBefore) n.hairColor = hairBefore; return A.clean(n); };
    function choose(k, v) {
      if (k === 'age') { const n = ageLook(look, v); if (v === 'velho' && look.age !== 'velho') hairBefore = look.hairColor; return change(n); }
      const n = { ...look, [k]: v }; if (k === 'bottom' && ONE.includes(look.top)) n.top = 'camiseta'; change(n);
    }
    function change(n) { n = A.clean(n); if (same(n, look)) return; past.push(look); if (past.length > 60) past.shift(); look = n; paint(); }

    /* paint */
    function frame() {
      const q = view.getContext('2d'); q.clearRect(0, 0, 51, 68);
      q.fillStyle = '#efe4cf'; for (let j = -8; j <= 8; j++) { const w = (8 - Math.abs(j)) * 2; q.fillRect(25 - w, 58 + j, w * 2 + 1, 1); }
      A.draw(q, look, { x: 25, y: 59, dir: VIEWS[dir][0], pose: timer ? A.walkPose(step * 2, look) : 'stand' });
    }
    // The thumbnails are drawn a few at a time, the ones in view first, so a tap answers at once even on a slow phone
    let fila = [], marcado = 0;
    function adianta() { if (!marcado && fila.length) marcado = setTimeout(() => { marcado = 0; const t = performance.now(); while (fila.length && performance.now() - t < 10) fila.shift()(); adianta(); }, 0); }
    function miniatura(c, k, v) {
      const q = c.getContext('2d'); q.clearRect(0, 0, c.width, c.height);
      if (k === 'age') return A.draw(q, ageLook(look, v), { x: 17, y: 51, dir: 'se' });
      if (k === 'cadeira') return A.draw(q, { ...look, cadeira: v }, { x: 17, y: 51, dir: 'se' });
      if (k === 'phone') return A.phoneArt(q, v, look.phoneColor, 3, 0, 3);
      const t = { ...look, [k]: k === 'hair' ? corteDe(A.ESTILOS.find(x => x.id === v), look.hair) : v, age: 'adulto', height: 'M', weight: 'M', build: 'regular' };
      if (k === 'hair' || k === 'beard' || k === 'eyes' || k === 'brow') t.head = 'nada'; if (k === 'beard' || k === 'eyes' || k === 'brow') t.face = 'nada'; if (k === 'bottom' && ONE.includes(t.top)) t.top = 'camiseta';
      q.imageSmoothingEnabled = false; A.peca(q, t, k, c.width, c.height);
    }
    function paint() {
      frame(); view.setAttribute('aria-label', `Seu personagem visto de ${VIEWS[dir][1]}`);
      fila = []; const h = innerHeight, vista = b => { const r = b.getBoundingClientRect(); return r.height && r.bottom > 0 && r.top < h; };
      cells.forEach(({ b, c, k, v }) => {
        b.setAttribute('aria-pressed', k === 'hair' ? doCabelo(look.hair).id === v : look[k] === v); if (c) fila.push([b, () => miniatura(c, k, v)]);
      });
      modelBtns.forEach(({ b, c, l }) => { const L = A.clean({ ...l, genero: l.genero || look.genero }), q = c.getContext('2d'); b.setAttribute('aria-pressed', same(L, look)); fila.push([b, () => { q.clearRect(0, 0, 36, 56); A.draw(q, L, { x: 17, y: 51, dir: 'se' }); }]); });
      const perto = [], longe = []; for (const [b, f] of fila) (vista(b) ? perto : longe).push(f); fila = [...perto, ...longe]; adianta();
      pintaAjustes(); if (!pintas.lugar.hidden) zoom.desenha();
      const baby = look.age === 'bebe', show = (n, v) => { n.hidden = !v; };
      show(swatches.headColor, !['nada', 'oculos'].includes(look.head)); show(swatches.glassesColor, look.face !== 'nada' || look.head === 'oculos');
      show(sets.cadeira, !baby); show(swatches.cadeiraColor, look.cadeira !== 'nada'); show(sets.beard, !A.YOUNG.includes(look.age)); show(swatches.beardColor, look.beard !== 'nada'); show(sets.build, !baby); show(sets.bottom, !baby);
      show(shapes.shoe, !baby); show(swatches.shoes, baby || look.shoe !== 'descalco'); show(shapes.top, !baby); show(swatches.bottomColor, !ONE.includes(look.top));
      sets.top.firstChild.textContent = baby ? 'Cor da roupinha' : 'Parte de cima'; undo.disabled = !past.length;
    }
    const walking = v => { clearInterval(timer); timer = v ? setInterval(() => { step++; frame(); }, 36) : 0; walk.setAttribute('aria-pressed', !!v); frame(); };
    turn.onclick = () => { dir = (dir + 1) % 8; paint(); }; walk.onclick = () => walking(!timer); rand.onclick = () => change({ ...sortear(), genero: look.genero, cadeira: look.cadeira, cadeiraColor: look.cadeiraColor });
    undo.onclick = () => { if (past.length) { look = past.pop(); paint(); } }; walking(false);
    return { abrir(l) { look = A.clean(l); past = []; dir = 0; paint(); opts.scrollTop = 0; }, look: () => look, mexeu: () => past.length > 0, fechar: () => walking(false) };
  }

  // Same document path the standalone editor uses, inside this artifact's own database
  function conta() {
    const doc = (async () => { try { const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]), id = db && user && await user.id?.(); return id ? db.doc(`data/users/${id}/personagem`) : null; } catch { return null; } })();
    const late = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
    return {
      async ler() { try { const d = await doc, s = d && await late(d.get(), 8000); return s?.exists ? atual(s.data()) : null; } catch { return null; } },
      async gravar(l) { try { const d = await doc; if (!d) return false; await late(d.set({ ...l }), 10000); return true; } catch { return false; } }
    };
  }
  return { criar, conta, atual, PADRAO: MODELS[0][1], familia: () => MODELS.slice(0, 3).map(q => q[1]) };
})();
