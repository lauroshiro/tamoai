// tamoAI alpha 0.6: the top-down test scene. It lives on its own layer over the 2.0 and is loaded only when chosen on the cover.
(() => {
  const D = window.ALPHA_DADOS, base = document.currentScript.src.replace(/[^/]*$/, ''), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FW = 48, FH = 72, FOOT = 66, C = 4, DIR = { down: 0, up: 1, left: 2, right: 2 }, STEP = { fam3: 3.1, menino: 3.6, vovo: 3 }; // STEP: world pixels per drawing
  const FAMILIA = [['fam1', 'Família 1'], ['fam2', 'Família 2'], ['fam3', 'Família 3']];
  const GENTE = [
    { id: 'padeiro', nome: 'Seu Anselmo', x: 992, y: 466, dir: 'down', falas: ['Gostou da padaria nova? Tem pão quentinho na banca aqui do lado.', 'Vocês estão mais altos ou é impressão minha?'] },
    { id: 'ferreiro', nome: 'Brás', x: 748, y: 590, dir: 'left', falas: ['Fui eu que preguei cada tábua daquela ponte.', 'Pode pular em cima que ela aguenta.'] },
    { id: 'vovo', nome: 'Dona Celeste', x: 590, y: 536, dir: 'down', falas: ['Que cachorra linda! Ela pode comer bolinho de chuva?', 'Eu venho aqui só para ouvir a fonte.'] },
    { id: 'dandara', nome: 'Dandara', x: 700, y: 604, dir: 'left', anda: 44, falas: ['Ensaio aqui na pracinha toda tarde. Repara no giro da saia!', 'Lá em cima da escada tem um bosque de pinheiros bem bonito.'] },
    { id: 'carteiro', nome: 'Nilo', x: 226, y: 514, dir: 'left', falas: ['Carta para a casa do jeep! Vou deixar na caixinha vermelha.', 'Sempre toco a campainha e quem responde é a Lani.'] },
    { id: 'professor', nome: 'Professor Ravi', x: 1462, y: 500, dir: 'left', anda: 40, falas: ['A biblioteca ganhou telhado novo e janelas acesas. Ficou aconchegante!', 'Uma cidade inteira cabe em peças de dezesseis pontos. Fascinante!'] },
    { id: 'yumi', nome: 'Yumi', x: 660, y: 700, dir: 'left', falas: ['Contei quinze vitórias-régias no lago.', 'Se ficar parada, dá para ver a borboleta pousar.'] },
    { id: 'menino', nome: 'Caju', x: 430, y: 552, dir: 'right', anda: 40, falas: ['Aposto corrida até a cachoeira!', 'Segura o Shift que você corre também!'] },
    { id: 'mecanica', nome: 'Rute', x: 374, y: 474, dir: 'left', falas: ['Esse jeep está tinindo. Só faltava uma lavada.', 'Motor bom é motor que ninguém escuta.'] }];
  const PORTAS = [['Nossa casa', 139, 442, ['A porta de ripado está encostada. Por dentro, a casa ainda está sendo desenhada neste visual.']], ['Padaria', 958, 448, ['Que cheiro bom! O balcão de dentro chega em uma próxima versão.']], ['Biblioteca', 1416, 448, ['Aberta para visita em breve. Os livros já estão na janela.']]].map(([nome, x, y, falas]) => ({ porta: true, nome, x, y, falas }));
  const imgs = {}, load = n => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(imgs[n] = i); i.onerror = no; i.src = base + n + '.webp'; });
  const solid = (cx, cy) => cx < 0 || cy < 0 || cx >= D.bw || cy >= D.bh || parseInt(D.bl[(cy * D.bw + cx) >> 2], 16) >> (3 - (cx & 3)) & 1;
  const wall = (x, y) => { for (const dx of [-5, 0, 4]) for (const dy of [-3, 0]) if (solid(Math.floor((x + dx) / C), Math.floor((y + dy) / C))) return true; return x < 10 || y < 40 || x > D.w - 10 || y > D.h - 6; };

  const css = `#alfa{position:fixed;inset:0;z-index:60;background:#295249;overflow:hidden;color:var(--stone);touch-action:none;user-select:none;-webkit-user-select:none}
#alfa canvas{display:block;image-rendering:pixelated}#alfa>canvas{position:absolute;inset:0;width:100%;height:100%}
#alfa-topo{position:absolute;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top));display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start;pointer-events:none}#alfa-topo>*{pointer-events:auto}
#alfa-topo p{margin:0 auto 0 0;padding:7px 14px 8px;background:var(--ink);line-height:1.2;font-size:15px}#alfa-topo strong{display:block;font:600 26px/1.05 "Pixelify Sans","Courier New",monospace}
#alfa-fala{position:absolute;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);width:min(560px,calc(100% - 24px));padding:14px 18px;text-align:left;font:inherit;font-size:18px;line-height:1.4;color:var(--ink);background:#fbf5e6;border:3px solid var(--ink);box-shadow:inset 0 0 0 3px #c79763;min-height:92px}#alfa-fala b{display:block;color:var(--rust);font-size:16px}
#alfa-dica{position:absolute;left:50%;bottom:calc(20px + env(safe-area-inset-bottom));transform:translateX(-50%);padding:8px 14px;background:var(--ink);white-space:nowrap;font-size:16px;border:0;color:var(--stone)}
#alfa-quem{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;padding:20px;text-align:center;background:#1d2130cc}#alfa-quem h2{margin:0;font:600 34px/1.1 "Pixelify Sans","Courier New",monospace;color:#fff1c4}#alfa-quem div{display:flex;gap:10px;justify-content:center}#alfa-quem div button{padding:10px 8px 8px;width:min(150px,29vw);font-weight:700}#alfa-quem canvas{width:100%;height:auto;margin:0 auto 6px}#alfa-quem p{margin:0;max-width:46ch}
#alfa-setas{position:absolute;left:14px;bottom:calc(16px + env(safe-area-inset-bottom));width:156px;height:156px;display:none;grid-template:repeat(3,1fr)/repeat(3,1fr);touch-action:none}#alfa-setas i{background:#f4ede0d9;border:2px solid var(--ink);display:grid;place-items:center}#alfa-setas i.on{background:#fff}#alfa-setas svg{width:26px;color:var(--ink)}
@media(any-pointer:coarse){#alfa-setas{display:grid}#alfa-dica{left:auto;right:14px;bottom:calc(60px + env(safe-area-inset-bottom));transform:none;min-height:56px}#alfa-fala{z-index:2}}`;
  const ARROW = 'M6 2h1v1h1v1h1v1h1v1h1v1h1v2H8v3H5V9H1V7h1V6h1V5h1V4h1V3h1z', PADS = [['ArrowUp', 2, 1, 0], ['ArrowLeft', 1, 2, 270], ['ArrowRight', 3, 2, 90], ['ArrowDown', 2, 3, 180]];
  let root, cv, g, raf = 0, last = 0, T = 0, scale = 3, me, dog, npcs, trail, keys = new Set(), pad = new Set(), talk = null, done, near = null, route = null, choosing = true, cam = { x: 0, y: 0 }, petals = [];
  const el = (t, a = {}, ...k) => { const e = document.createElement(t); Object.assign(e, a); e.append(...k); return e; };

  function build() {
    root = el('section', { id: 'alfa' }); root.setAttribute('aria-label', 'tamoAI alpha 0.6');
    const st = el('style', { textContent: css }); cv = el('canvas'); cv.setAttribute('aria-label', 'Cena vista de cima. Setas ou W, A, S e D andam; Shift corre; E conversa.'); cv.setAttribute('role', 'img'); g = cv.getContext('2d');
    const top = el('div', { id: 'alfa-topo' }, el('p', {}, el('strong', { textContent: 'tamoAI' }), 'alpha 0.6, visual novo'), el('button', { type: 'button', textContent: 'Trocar pessoa', onclick: choose }), el('button', { type: 'button', textContent: 'Voltar à capa', onclick: close }));
    const say = el('button', { id: 'alfa-fala', type: 'button', hidden: true, onclick: next }); say.setAttribute('aria-live', 'polite');
    const hint = el('button', { id: 'alfa-dica', type: 'button', hidden: true, onclick: speak }), quem = el('div', { id: 'alfa-quem', hidden: true }), setas = el('div', { id: 'alfa-setas' }); setas.setAttribute('aria-hidden', 'true');
    PADS.forEach(([k, c, r, a]) => { const i = el('i'); i.dataset.k = k; i.style.gridArea = r + '/' + c; i.innerHTML = `<svg viewBox="0 0 13 13" shape-rendering="crispEdges"><path fill="currentColor" transform="rotate(${a} 6.5 6.5)" d="${ARROW}"/></svg>`; setas.append(i); });
    const press = e => { const b = setas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width * 2 - 1, y = (e.clientY - b.top) / b.height * 2 - 1; pad.clear(); if (Math.hypot(x, y) > .18) { if (Math.abs(x) > Math.abs(y) * .45) pad.add(x > 0 ? 'ArrowRight' : 'ArrowLeft'); if (Math.abs(y) > Math.abs(x) * .45) pad.add(y > 0 ? 'ArrowDown' : 'ArrowUp'); } lit(); };
    const lit = () => [...setas.children].forEach(i => i.classList.toggle('on', pad.has(i.dataset.k))); let finger = null;
    setas.addEventListener('pointerdown', e => { e.preventDefault(); if (finger !== null) return; finger = e.pointerId; try { setas.setPointerCapture(finger); } catch {} route = null; press(e); });
    setas.addEventListener('pointermove', e => { if (e.pointerId === finger) press(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => setas.addEventListener(t, e => { if (e.pointerId === finger) { finger = null; pad.clear(); lit(); } }));
    cv.addEventListener('pointerdown', e => { if (choosing) return; if (talk) return next(); const [x, y] = world(e); const p = npcs.find(n => Math.abs(n.x - x) < 13 && y < n.y + 4 && y > n.y - 58); if (p) { if (dist(p, me) < 34) { near = p; speak(); } else { goTo(p.x, p.y + 14, p); } } else goTo(x, y); });
    root.append(st, cv, top, setas, hint, say, quem); document.body.append(root); size();
  }
  const world = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width / scale + cam.x, (e.clientY - r.top) * cv.height / r.height / scale + cam.y]; };
  const dist = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.2);
  function size() { const r = Math.min(3, devicePixelRatio || 1); cv.width = Math.round(innerWidth * r); cv.height = Math.round(innerHeight * r); scale = Math.max(1, Math.ceil(cv.width / D.w), Math.ceil(cv.height / D.h), Math.round(Math.min(cv.width / (innerWidth < 560 ? 300 : 360), cv.height / 250))); }

  function choose() {
    choosing = true; keys.clear(); route = null; hush(); const q = root.querySelector('#alfa-quem'), row = el('div');
    FAMILIA.forEach(([id, nome]) => { const c = el('canvas', { width: 34, height: 62 }), k = c.getContext('2d'); k.drawImage(imgs.gente, 0, D.gente.indexOf(id) * FH + 6, FW, 62, -7, 0, FW, 62); row.append(el('button', { type: 'button', onclick: () => { me.id = id; q.hidden = true; choosing = false; cv.focus(); } }, c, nome)); });
    q.replaceChildren(el('h2', { textContent: 'Quem vai passear?' }), row, el('p', { textContent: matchMedia('(any-pointer: coarse)').matches ? 'Ande pelas setinhas ou tocando no chão. Toque em alguém para conversar.' : 'Setas ou W, A, S, D andam. Shift corre. E conversa. Também dá para clicar no chão.' })); q.hidden = false; row.firstChild.focus();
  }

  /* ---------- talking ---------- */
  const box = () => root.querySelector('#alfa-fala');
  function speak() { if (!near || talk) return; const p = near, dx = me.x - p.x, dy = me.y - p.y; if (p.porta) { me.dir = 'up'; route = null; talk = { p, i: 0 }; return line(); } p.dir = Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 'right' : 'left' : dy > 0 ? 'down' : 'up'; me.dir = { left: 'right', right: 'left', up: 'down', down: 'up' }[p.dir]; route = null; talk = { p, i: 0 }; line(); }
  function line() { const b = box(); b.replaceChildren(el('b', { textContent: talk.p.nome }), talk.p.falas[talk.i]); b.hidden = false; }
  function next() { if (!talk) return; if (++talk.i < talk.p.falas.length) line(); else hush(); }
  function hush() { talk = null; const b = box(); if (b) b.hidden = true; }

  /* ---------- walking ---------- */
  function goTo(x, y, then) { // breadth first over cells of eight pixels
    const S = 8, W = D.w / S, H = D.h / S, ok = i => !wall((i % W) * S + 4, Math.floor(i / W) * S + 6), at = (x, y) => Math.max(0, Math.min(H - 1, Math.floor(y / S))) * W + Math.max(0, Math.min(W - 1, Math.floor(x / S))), a = at(me.x, me.y), b = at(x, y), from = new Int32Array(W * H).fill(-1), q = [a]; from[a] = a; let best = a, bd = 1e9;
    for (let h = 0; h < q.length; h++) { const i = q[h], cx = i % W, cy = Math.floor(i / W), d = Math.hypot(cx - b % W, cy - Math.floor(b / W)); if (d < bd) { bd = d; best = i; } if (!d) break; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const n = (cy + v) * W + cx + u; if (cx + u < 0 || cx + u >= W || cy + v < 0 || cy + v >= H || from[n] >= 0 || !ok(n) || u && v && (!ok(cy * W + cx + u) || !ok((cy + v) * W + cx))) continue; from[n] = i; q.push(n); } }
    const l = []; for (let i = best; i !== a; i = from[i]) l.push([(i % W) * S + 4, Math.floor(i / W) * S + 6]); route = { l: l.reverse(), then, stuck: 0 };
  }
  function walk(p, vx, vy, dist) { // moves and turns; returns how far it got
    const n = Math.hypot(vx, vy); if (!n) return 0; vx /= n; vy /= n; let left = dist, x = p.x, y = p.y;
    while (left > 0) { const s = Math.min(1, left); left -= s; const X = p.x + vx * s, Y = p.y + vy * s; if (!wall(X, Y)) { p.x = X; p.y = Y; } else if (vx && !wall(X, p.y)) p.x = X; else if (vy && !wall(p.x, Y)) p.y = Y; else break; }
    if (Math.abs(vx) > .35 && (Math.abs(vx) >= Math.abs(vy) * .9 || p.dir === (vx > 0 ? 'right' : 'left'))) p.dir = vx > 0 ? 'right' : 'left'; else p.dir = vy > 0 ? 'down' : 'up';
    const d = Math.hypot(p.x - x, p.y - y); p.step += d / (STEP[p.id] || 4.4); p.moving = d > .02; return d;
  }
  const down = k => keys.has(k) || pad.has(k);
  function update(dt) {
    T += dt; me.moving = dog.moving = false; npcs.forEach(n => { n.moving = false; });
    if (!choosing && !talk) {
      let vx = (down('ArrowRight') || keys.has('d')) - (down('ArrowLeft') || keys.has('a')), vy = (down('ArrowDown') || keys.has('s')) - (down('ArrowUp') || keys.has('w')); const v = (me.id === 'fam3' ? 66 : 76) * (keys.has('shift') ? 1.7 : 1) * dt;
      if (vx || vy) { route = null; walk(me, vx, vy, v); }
      else if (route) { const t = route.l[0]; if (!t) { const p = route.then; route = null; if (p && dist(p, me) < 40) { near = p; speak(); } } else { const dx = t[0] - me.x, dy = t[1] - me.y, d = Math.hypot(dx, dy); if (d < 1.5) route.l.shift(); else if (walk(me, dx, dy, Math.min(d, v)) < .01 && ++route.stuck > 12) route = null; } }
      const e = trail[trail.length - 1]; if (Math.hypot(e[0] - me.x, e[1] - me.y) > 3) { trail.push([me.x, me.y]); if (trail.length > 400) trail.shift(); }
    }
    // Lani walks the same path as the person, some steps behind
    const far = Math.hypot(dog.x - me.x, dog.y - me.y); while (trail.length > 1 && Math.hypot(trail[0][0] - dog.x, trail[0][1] - dog.y) < 2.5) trail.shift();
    if (far > 34 && trail.length) { const t = trail[0]; dog.x += 0; const d = Math.hypot(t[0] - dog.x, t[1] - dog.y); walk(dog, t[0] - dog.x, t[1] - dog.y, Math.min(d, (far > 80 ? 150 : 84) * dt)); if (!dog.moving && trail.length > 1) { trail.shift(); } }
    if (far > 260) { dog.x = me.x; dog.y = me.y; trail = [[me.x, me.y]]; }
    npcs.forEach(n => { if (!n.anda || talk?.p === n) return; n.wait -= dt; if (n.wait > 0) return; const d = n.goal - n.x; if (Math.abs(d) < 1) { n.wait = 1.5 + Math.random() * 3; n.goal = n.home + (Math.random() * 2 - 1) * n.anda; return; } if (dist({ x: n.x + Math.sign(d) * 12, y: n.y }, me) < 14 || !walk(n, d, 0, Math.min(Math.abs(d), 40 * dt))) { n.wait = 1.5; n.goal = n.home; } });
    near = choosing ? null : [...npcs, ...PORTAS].reduce((b, n) => dist(n, me) < (n.porta ? 20 : 36) && (!b || dist(n, me) < dist(b, me)) ? n : b, null);
    const h = root.querySelector('#alfa-dica'), txt = near && !talk ? (near.porta ? 'Ver a porta: ' : 'Conversar com ') + near.nome : ''; if (h.dataset.t !== txt) { h.dataset.t = txt; h.textContent = txt; h.hidden = !txt; }
  }

  /* ---------- drawing ---------- */
  function person(p, x, y) {
    const f = p.moving ? 1 + Math.floor(p.step) % 8 : 0, row = D.gente.indexOf(p.id) * FH, sx = (DIR[p.dir] * 9 + f) * FW, br = !p.moving && !calm && Math.sin(T * 2.4 + p.seed) > .2 ? 1 : 0;
    g.save(); g.translate(x, y); g.fillStyle = 'rgba(29,40,70,.3)'; g.fillRect(-7, -2, 14, 4); g.fillRect(-9, -1, 18, 2); if (p.dir === 'right') g.scale(-1, 1);
    const cut = 44; if (br) { g.drawImage(imgs.gente, sx, row + cut, FW, FH - cut, -FW / 2, cut - FOOT, FW, FH - cut); g.drawImage(imgs.gente, sx, row, FW, cut, -FW / 2, 1 - FOOT, FW, cut); } else g.drawImage(imgs.gente, sx, row, FW, FH, -FW / 2, -FOOT, FW, FH); g.restore();
  }
  function hound(x, y) { const f = dog.moving ? 1 + Math.floor(dog.step) % 8 : 0; g.save(); g.translate(x, y); g.fillStyle = 'rgba(29,40,70,.3)'; const w = DIR[dog.dir] === 2 ? 15 : 8; g.fillRect(-w, -2, w * 2, 4); if (dog.dir === 'right') g.scale(-1, 1); g.drawImage(imgs.lani, (DIR[dog.dir] * 9 + f) * 52, 0, 52, 44, -26, -41, 52, 44); g.restore(); }
  function draw() {
    const vw = cv.width / scale, vh = cv.height / scale, tx = Math.max(0, Math.min(D.w - vw, me.x - vw / 2)), ty = Math.max(0, Math.min(D.h - vh, me.y - 24 - vh / 2)); cam.x = Math.round(tx * scale) / scale; cam.y = Math.round(ty * scale) / scale;
    g.setTransform(scale, 0, 0, scale, -Math.round(cam.x * scale), -Math.round(cam.y * scale)); g.imageSmoothingEnabled = false;
    const sx = Math.max(0, Math.floor(cam.x)), sy = Math.max(0, Math.floor(cam.y)), sw = Math.min(D.w - sx, Math.ceil(vw) + 1), sh = Math.min(D.h - sy, Math.ceil(vh) + 1); g.drawImage(imgs.chao, sx, sy, sw, sh, sx, sy, sw, sh);
    const [qx, qy, qw, qh] = D.queda, fr = calm ? 0 : Math.floor(T * 9) % 4; g.drawImage(imgs.queda, fr * qw, 0, qw, qh, qx, qy, qw, qh);
    if (!calm) D.brilho.forEach(([x, y], i) => { const p = (T * .5 + i * .37) % 1; if (p < .55) { const w = p < .12 || p > .42 ? 3 : 7; g.fillStyle = i % 3 ? '#86d3cb' : '#f0fbf0'; g.fillRect(x - (w >> 1), y, w, 1); } });
    const px = p => [Math.round(p.x), Math.round(p.y)], out = (x, y, w, h) => x > cam.x + vw || x + w < cam.x || y > cam.y + vh || y + h < cam.y, list = [];
    D.ob.forEach(([n, x, y, f]) => { const s = D.pos[n === 'fonte' ? 'fonte' + (calm ? 0 : Math.floor(T * 7) % 4) : n]; if (out(x, y, s[2], s[3])) return; const hide = /^(arv|pin)/.test(n) && me.y < f && me.x > x + 6 && me.x < x + s[2] - 6 && me.y - 8 > y && me.y - 40 < f; list.push([f, () => { g.globalAlpha = hide ? .5 : 1; g.drawImage(imgs.pecas, s[0], s[1], s[2], s[3], x, y, s[2], s[3]); g.globalAlpha = 1; }]); });
    [me, ...npcs].forEach(p => { const [x, y] = px(p); if (!out(x - 24, y - 66, 48, 72)) list.push([p.y, () => person(p, x, y)]); }); { const [x, y] = px(dog); list.push([dog.y - .5, () => hound(x, y)]); }
    list.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
    if (!calm) petals.forEach(p => { const x = ((p.x + T * p.v) % (D.w + 40)), y = (p.y + T * p.v * .55 + Math.sin(T * 1.3 + p.s) * 7) % D.h; if (p.b) { const X = p.x + Math.sin(T * .5 + p.s) * 40 + Math.sin(T * 2.1 + p.s) * 6, Y = p.y + Math.cos(T * .4 + p.s) * 22, w = Math.floor(T * 9 + p.s) % 2; g.fillStyle = p.c; g.fillRect(Math.round(X) - (w ? 2 : 1), Math.round(Y) - 1, w ? 2 : 1, w ? 2 : 3); g.fillRect(Math.round(X) + 1, Math.round(Y) - 1, w ? 2 : 1, w ? 2 : 3); g.fillStyle = '#211c30'; g.fillRect(Math.round(X), Math.round(Y) - 1, 1, 3); } else { g.fillStyle = p.c; g.fillRect(Math.round(x), Math.round(y), 2, 1 + (Math.floor(T * 4 + p.s) & 1)); } });
    if (near && !talk && !near.porta) { const [x, y] = px(near), b = calm ? 0 : Math.round(Math.sin(T * 5)); g.fillStyle = '#211c30'; g.fillRect(x - 6, y - 76 + b, 13, 10); g.fillRect(x - 1, y - 66 + b, 3, 2); g.fillStyle = '#fbf5e6'; g.fillRect(x - 5, y - 75 + b, 11, 8); g.fillStyle = '#b0472a'; [-3, 0, 3].forEach(d => g.fillRect(x + d, y - 72 + b, 1, 2)); }
  }
  function loop(t) { raf = requestAnimationFrame(loop); const dt = Math.max(0, Math.min(.05, (t - last) / 1000 || 0)); last = t; update(dt); draw(); }

  const NAME = e => e.key.length === 1 ? e.key.toLowerCase() : e.key === 'Shift' ? 'shift' : e.key;
  function key(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const k = NAME(e), dn = e.type === 'keydown'; e.stopImmediatePropagation(); if (!dn) return void keys.delete(k);
    if (choosing) return; if (/^Arrow/.test(k) || k === ' ') e.preventDefault(); const on = document.activeElement?.tagName === 'BUTTON' && document.activeElement.closest('#alfa-topo');
    if (!e.repeat && (k === 'e' || (k === 'Enter' || k === ' ') && !on)) { e.preventDefault(); talk ? next() : speak(); return; } if (k === 'Escape') return hush(); keys.add(k);
  }
  const blur = () => { keys.clear(); pad.clear(); };
  async function open(fim) {
    done = fim; await Promise.all(['chao', 'pecas', 'gente', 'lani', 'queda'].map(n => imgs[n] || load(n))); A.aberto = true;
    const p = (id, x, y, dir) => ({ id, x, y, dir, step: 0, moving: false, seed: x % 7 }); me = p('fam1', 612, 672, 'up'); dog = p('lani', 640, 684, 'left'); trail = [[me.x, me.y]]; talk = null; keys.clear();
    npcs = GENTE.map(n => ({ ...p(n.id, n.x, n.y, n.dir), ...n, home: n.x, goal: n.x + (n.anda || 0) * .8, wait: 1 + Math.random() * 2 }));
    petals = Array.from({ length: 34 }, (_, i) => ({ x: Math.random() * D.w, y: 60 + Math.random() * (D.h - 90), v: 7 + Math.random() * 8, s: i * 1.7, b: i < 12, c: i < 12 ? ['#f7d26a', '#fff6e4', '#eda5ad', '#8bb2cf'][i % 4] : '#eda5ad' }));
    build(); ['keydown', 'keyup'].forEach(t => addEventListener(t, key, true)); addEventListener('resize', size); addEventListener('blur', blur); last = performance.now(); loop(last); choose();
  }
  function close() { cancelAnimationFrame(raf); ['keydown', 'keyup'].forEach(t => removeEventListener(t, key, true)); removeEventListener('resize', size); removeEventListener('blur', blur); root.remove(); A.aberto = false; done?.(); }
  const A = window.Alfa = { aberto: false, open, close, get estado() { return { me, dog, npcs, near, talk, route, scale, cam }; }, wall, goTo };
})();
