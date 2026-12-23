/* Pincel: small pixel drawing board, shared by the museum and the school. Depends on nothing.
   const b = Pincel.criar({ w, h, cores: [[hex, nome], ...], tela, fundo, mudou })
     tela: string with one letter per pixel (0-9 a-f, index in cores); fundo: letter used by the eraser
     mudou(lista): pixels the person has just changed, [[index, letter], ...]
   b.el  the element, b.ler()  the string, b.por(tela)  replaces it, b.pinta(lista)  changes pixels without calling mudou
   Pincel.vale(t, w, h)  checks a string that came from somebody else. Works by touch, mouse and keyboard. */
const Pincel = (() => {
  const L = '0123456789abcdef', vale = (t, w, h) => typeof t === 'string' && t.length === w * h && /^[0-9a-f]+$/.test(t);
  const css = `.pincel{display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}.pincel canvas{display:block;width:100%;margin:0 auto;touch-action:none;image-rendering:pixelated;cursor:crosshair;border:2px solid var(--ink,#1d2130);background:#1d2130}
.pincel canvas:focus-visible{outline:3px solid #c4562f;outline-offset:2px}.pincel .cores{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:4px}.pincel .cores button{min-height:36px;min-width:0;padding:0;border:2px solid var(--ink,#1d2130)}.pincel .cores button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #fff,inset 0 0 0 5px #1d2130}
.pincel .uso{display:flex;flex-wrap:wrap;gap:6px}.pincel .uso button{min-height:40px;padding:0 10px}.pincel .uso button[aria-pressed=true]{background:#1d2130;color:#fff}
@media(min-width:640px){.pincel{grid-template-columns:minmax(0,1fr) 216px;align-items:start}.pincel .cores{grid-template-columns:repeat(4,1fr)}.pincel .lado{display:grid;gap:10px}}@media(max-width:639px){.pincel .lado{display:grid;gap:8px}}`;
  function criar({ w, h, cores, tela, fundo = '0', mudou, rotulo = 'Tela de pintura' }) {
    if (!document.getElementById('pincel-css')) { const s = document.createElement('style'); s.id = 'pincel-css'; s.textContent = css; document.head.append(s); }
    const Z = 12, el = document.createElement('div'), cv = document.createElement('canvas'), side = document.createElement('div'), pal = document.createElement('div'), uso = document.createElement('div'), g = cv.getContext('2d');
    let t = [...(vale(tela, w, h) ? tela : fundo.repeat(w * h))], cor = L[cores.length > 1 ? 1 : 0], modo = 'lapis', tam = 1, last = null, past = [], cur = null, on = false;
    el.className = 'pincel'; side.className = 'lado'; pal.className = 'cores'; uso.className = 'uso'; cv.width = w * Z; cv.height = h * Z; cv.style.maxWidth = `max(220px, calc((100vh - 130px) * ${w / h}))`; cv.tabIndex = 0; cv.setAttribute('role', 'application'); cv.setAttribute('aria-label', rotulo + '. Setas movem o pincel, espaço pinta.');
    const cel = i => { const x = i % w, y = i / w | 0; g.fillStyle = cores[L.indexOf(t[i])]?.[0] || cores[0][0]; g.fillRect(x * Z, y * Z, Z, Z); g.fillStyle = 'rgba(29,33,48,.07)'; g.fillRect(x * Z + Z - 1, y * Z, 1, Z); g.fillRect(x * Z, y * Z + Z - 1, Z, 1); };
    const all = () => { for (let i = 0; i < w * h; i++) cel(i); mark(); }, mark = () => { if (cur && document.activeElement === cv && !on) { g.lineWidth = 2; g.strokeStyle = '#1d2130'; g.strokeRect(cur[0] * Z + 1, cur[1] * Z + 1, Z - 2, Z - 2); g.strokeStyle = '#ffffff'; g.strokeRect(cur[0] * Z + 3, cur[1] * Z + 3, Z - 6, Z - 6); } };
    const troca = l => { const d = l.filter(([i, c]) => i >= 0 && i < w * h && t[i] !== c); d.forEach(([i, c]) => { t[i] = c; cel(i); }); return d; }, faz = l => { const d = troca(l); if (d.length) mudou?.(d); };
    const ponto = (x, y) => { const c = modo === 'borracha' ? fundo : cor, l = []; for (let a = 0; a < tam; a++) for (let b = 0; b < tam; b++) if (x + a < w && y + b < h) l.push([(y + b) * w + x + a, c]); faz(l); };
    const linha = (a, b) => { const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]), 1); for (let i = 0; i <= n; i++) ponto(Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n)); };
    function balde(x, y) { const de = t[y * w + x]; if (de === cor) return; const vis = new Set([y * w + x]), q = [[x, y]]; while (q.length) { const [a, b] = q.pop(); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([i, j]) => { const X = a + i, Y = b + j, k = Y * w + X; if (X >= 0 && Y >= 0 && X < w && Y < h && t[k] === de && !vis.has(k)) { vis.add(k); q.push([X, Y]); } }); } faz([...vis].map(i => [i, cor])); }
    const salva = () => { past.push(t.join('')); if (past.length > 30) past.shift(); }, onde = e => { const r = cv.getBoundingClientRect(), s = getComputedStyle(cv), B = parseFloat(s.borderLeftWidth) || 0, W = r.width - 2 * B, H = r.height - 2 * B, k = Math.min(W / w, H / h); return [Math.floor((e.clientX - r.left - B - (W - w * k) / 2) / k), Math.floor((e.clientY - r.top - B - (H - h * k) / 2) / k)]; }, dentro = ([x, y]) => x >= 0 && y >= 0 && x < w && y < h;
    cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); cv.focus({ preventScroll: true }); const p = onde(e); if (!dentro(p)) return; on = true; salva(); cur = p; all(); if (modo === 'balde') { balde(...p); on = false; return; } try { cv.setPointerCapture(e.pointerId); } catch { /* synthetic pointer */ } last = p; ponto(...p); });
    cv.addEventListener('pointermove', e => { if (!on) return; (e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]).forEach(q => { const p = onde(q); if (last && (p[0] !== last[0] || p[1] !== last[1])) { linha(last, p.map((v, i) => Math.max(0, Math.min((i ? h : w) - 1, v)))); last = p; } }); });
    ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, () => { on = false; last = null; }));
    cv.addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); cur = cur ? [Math.max(0, Math.min(w - 1, cur[0] + d[0])), Math.max(0, Math.min(h - 1, cur[1] + d[1]))] : [w >> 1, h >> 1]; all(); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); if (!cur) cur = [w >> 1, h >> 1]; if (!e.repeat) salva(); modo === 'balde' ? balde(...cur) : ponto(...cur); mark(); } else if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); volta(); } });
    cv.addEventListener('blur', all); cv.addEventListener('focus', mark);
    const volta = () => { const a = past.pop(); if (a) faz([...a].map((c, i) => [i, c])); };
    const bot = (txt, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = txt; b.onclick = f; return b; };
    const cs = cores.map(([hex, nome], i) => { const b = bot('', () => { cor = L[i]; if (modo === 'borracha') modo = 'lapis'; ui(); }); b.style.background = hex; b.title = nome; b.setAttribute('aria-label', nome); return b; }); pal.append(...cs);
    const ms = [['lapis', 'Lápis'], ['balde', 'Balde'], ['borracha', 'Borracha']].map(([k, n]) => { const b = bot(n, () => { modo = k; ui(); }); b.dataset.k = k; return b; }), gr = bot('', () => { tam = tam % 3 + 1; ui(); });
    uso.append(...ms, gr, bot('Desfazer', volta), bot('Limpar', () => { salva(); faz(t.map((_, i) => [i, fundo])); }));
    const ui = () => { cs.forEach((b, i) => b.setAttribute('aria-pressed', modo !== 'borracha' && L[i] === cor)); ms.forEach(b => b.setAttribute('aria-pressed', b.dataset.k === modo)); gr.textContent = 'Ponta ' + tam; };
    side.append(pal, uso); el.append(cv, side); ui(); all();
    return { el, lado: side, ler: () => t.join(''), por: s => { if (vale(s, w, h)) { t = [...s]; all(); } }, pinta: l => troca(l) };
  }
  return { criar, vale };
})();
