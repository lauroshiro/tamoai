/* Arcade: o que boliche, lago, estádio e kartódromo têm em comum. Sem dependências e sem rede.
   Desenho em pixels, botões, sons curtos, grupos de jogadores e o laço de quadros.

   const m = Arcade.montar(elemento, criarJogo, ambiente)
     elemento: um bloco com tamanho definido; recebe o canvas, o aviso e os botões do jogo e acompanha o tamanho dele.
     ambiente: { eu: {id, nome, look}, publicar(estado), avisar?(texto), resultado?({jogo, pontos, texto}), audio?(): AudioContext, ler?(k), guardar?(k, v) }
     m.chega(id, {nome, look, j}): estado que outra pessoa divulgou para este jogo.   m.sai(id): ela saiu do jogo.
     m.fechar(): para tudo.   m.tecla(evento, apertou): devolve true se o jogo usou a tecla.
   O estado é sempre absoluto. O que chega dos outros é conferido antes de usar. */
(function (root) {
  const INK = '#1d2130', PAPEL = '#f3ece0', OURO = '#f2b13c', FERRO = '#b0472a';
  const num = (v, a, b, d = a) => Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d;
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const nomeDe = v => String(v ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2060-\u206f]/g, '').trim().slice(0, 16) || 'Visita';
  const sorte = s => () => { s |= 0; s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mistura = (a, b, t) => { const A = rgb(a), B = rgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* ---------- pincel ---------- */
  class Pincel {
    constructor(g, W, H, k) { this.g = g; this.W = W; this.H = H; this.k = k; }
    px(x, y, w, h, c) { this.g.fillStyle = c; const a = Math.round(x), b = Math.round(y); this.g.fillRect(a, b, Math.round(x + w) - a, Math.round(y + h) - b); }
    disco(x, y, rx, ry, c) {
      this.g.fillStyle = c; const y0 = Math.round(y - ry), y1 = Math.round(y + ry);
      if (y1 - y0 < 2) return this.g.fillRect(Math.round(x - rx), y0, Math.max(1, Math.round(rx * 2)), 1);
      for (let i = y0; i < y1; i++) { const u = (i + .5 - y) / ry, w = rx * Math.sqrt(Math.max(0, 1 - u * u)), a = Math.round(x - w), b = Math.round(x + w); if (b > a) this.g.fillRect(a, i, b - a, 1); }
    }
    // polígono por linhas, sem borda borrada
    forma(p, c) {
      this.g.fillStyle = c; const ys = p.map(q => q[1]), a = Math.max(0, Math.floor(Math.min(...ys))), b = Math.min(this.H, Math.ceil(Math.max(...ys)));
      for (let y = a; y < b; y++) {
        const m = y + .5, xs = []; p.forEach((q, i) => { const r = p[(i + 1) % p.length]; if ((q[1] <= m) !== (r[1] <= m)) xs.push(q[0] + (m - q[1]) / (r[1] - q[1]) * (r[0] - q[0])); }); xs.sort((u, v) => u - v);
        for (let i = 0; i + 1 < xs.length; i += 2) { const s = Math.round(xs[i]), e = Math.round(xs[i + 1]); if (e > s) this.g.fillRect(s, y, e - s, 1); }
      }
    }
    linha(x0, y0, x1, y1, c, e = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); this.g.fillStyle = c; for (let i = 0; i <= n; i++) this.g.fillRect(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), e, e); }
    // letras na resolução real da tela; tam em pixels de CSS, para nunca ficar pequeno demais
    fonte(tam, titulo) { this.g.font = `${titulo ? 700 : 600} ${tam / this.k}px ${titulo ? '"Pixelify Sans"' : '"Atkinson Hyperlegible"'}, system-ui, sans-serif`; }
    largura(s, tam = 14, titulo) { this.fonte(tam, titulo); return this.g.measureText(s).width; }
    texto(s, x, y, { tam = 14, cor = INK, lado = 'left', titulo = false, max } = {}) {
      const g = this.g; this.fonte(tam, titulo); s = String(s); if (max) while (s.length > 1 && g.measureText(s).width > max) s = s.slice(0, -2) + '…';
      g.fillStyle = cor; g.textAlign = lado; g.textBaseline = 'middle'; g.fillText(s, x, y); g.textAlign = 'left';
    }
    caixa(x, y, w, h, c = PAPEL, b = INK) { const e = 2 / this.k; this.g.fillStyle = b; this.g.fillRect(x, y, w, h); this.g.fillStyle = c; this.g.fillRect(x + e, y + e, w - 2 * e, h - 2 * e); }
    etiqueta(s, x, y, { tam = 13, cor = INK, fundo = PAPEL, titulo } = {}) {
      const w = this.largura(s, tam, titulo) + 12 / this.k, h = (tam + 9) / this.k; x = Math.min(this.W - w - 1, Math.max(1, x - w / 2)); this.caixa(x, y - h / 2, w, h, fundo); this.texto(s, x + w / 2, y + .5 / this.k, { tam, cor, lado: 'center', titulo });
    }
    boneco(look, x, y, escala, dir, pose = 'stand', mais) { if (root.Avatar) root.Avatar.draw(this.g, look || {}, { x: Math.round(x), y: Math.round(y), scale: escala * .62, dir, pose, ...mais }); else { this.px(x - 4 * escala, y - 30 * escala, 8 * escala, 30 * escala, '#3d68b2'); this.disco(x, y - 34 * escala, 6 * escala, 6 * escala, '#dc9c6c'); } }
  }

  /* ---------- pessoas na mesma partida ----------
     Cada um divulga g (a partida), i (quando entrou) e ab (1 = ainda aceita gente). Duas pessoas livres sempre
     convergem para a menor partida, sem depender de quem viu quem primeiro. */
  class Grupo {
    constructor(eu, max) { this.eu = eu; this.max = max; this.pares = new Map(); this.nova(); }
    nova() { this.g = Math.random().toString(36).slice(2, 8).padEnd(6, '0'); this.i = Date.now(); }
    por(id, p) { this.pares.set(id, p); }
    tira(id) { return this.pares.delete(id); }
    de(g) { return [...this.pares].filter(([, p]) => p.j.g === g).map(([id, p]) => ({ id, ...p })); }
    membros() { return [{ id: this.eu.id, nome: this.eu.nome, look: this.eu.look, eu: true, i: this.i }, ...this.de(this.g).map(p => ({ ...p, i: p.j.i }))].sort((a, b) => a.i - b.i || (a.id < b.id ? -1 : 1)).slice(0, this.max); }
    outros() { return this.membros().filter(m => !m.eu); }
    cheio(g) { return this.de(g).length + (g === this.g ? 1 : 0) >= this.max; }
    // livre: ainda não comecei a jogar. Devolve true se mudei de partida.
    ajeitar(livre) {
      if (!this.membros().some(m => m.eu)) { this.nova(); return true; }
      if (!livre || this.de(this.g).length) return false;
      const alvo = [...new Set([...this.pares.values()].map(p => p.j.g))].filter(g => { const l = this.de(g); return l.length < this.max && l.every(p => p.j.ab) && (l.length > 1 || !l[0].j.lv || g < this.g); }).sort()[0];
      if (!alvo) return false; this.entrar(alvo); return true;
    }
    entrar(g) { this.g = g; this.i = Date.now(); }
    static vale(j) { return !!j && typeof j === 'object' && typeof j.g === 'string' && /^[0-9a-z]{6}$/.test(j.g) && Number.isFinite(j.i); }
  }

  /* ---------- sons curtos ---------- */
  function caixaDeSom(audio) {
    let mudo = false; const ac = () => { if (mudo) return null; try { const a = audio?.(); return a && a.state === 'running' ? a : null; } catch { return null; } };
    const sai = (a, v, d, quando) => { const g = a.createGain(), t = a.currentTime + quando; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(a.destination); return [g, t]; };
    return {
      mudo(v) { mudo = v; },
      nota(f, d = .12, tipo = 'square', v = .05, quando = 0, ate) { const a = ac(); if (!a) return; const [g, t] = sai(a, v, d, quando), o = a.createOscillator(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate) o.frequency.exponentialRampToValueAtTime(ate, t + d); o.connect(g); o.start(t); o.stop(t + d); },
      chiado(d = .2, f = 1800, v = .08, quando = 0) {
        const a = ac(); if (!a) return; const n = Math.ceil(a.sampleRate * d), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < n; i++) c[i] = Math.random() * 2 - 1;
        const [g, t] = sai(a, v, d, quando), s = a.createBufferSource(), q = a.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .7; s.buffer = b; s.connect(q); q.connect(g); s.start(t);
      },
      festa() { [523, 659, 784, 1047].forEach((f, i) => this.nota(f, .16, 'square', .045, i * .09)); }
    };
  }

  /* ---------- montagem ---------- */
  const CSS = `.arc{display:flex;flex-direction:column;width:100%;height:100%;min-height:0;font-family:"Atkinson Hyperlegible",system-ui,sans-serif;color:${INK}}
.arc-tela{flex:1 1 0;min-height:0;position:relative;overflow:hidden;background:${INK}}
.arc-tela canvas{position:absolute;inset:0;display:block;touch-action:none;image-rendering:pixelated;outline:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.arc-tela canvas:focus-visible{outline:3px solid ${OURO};outline-offset:-3px}
.arc-pe{flex:none;display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;padding:8px 10px;background:${PAPEL};border-top:2px solid ${INK}}
.arc-aviso{flex:1 1 180px;margin:0;font-size:15px;line-height:1.3;min-height:1.3em}
.arc-bot{display:flex;flex-wrap:wrap;gap:6px}
.arc-bot button{font:600 15px "Atkinson Hyperlegible",system-ui,sans-serif;min-height:44px;min-width:44px;padding:6px 12px;border:2px solid ${INK};border-radius:0;background:#fffaf0;color:${INK};cursor:pointer;touch-action:manipulation}
.arc-bot button:hover{background:#ffe7b3}.arc-bot button.forte{background:${OURO}}.arc-bot button[aria-pressed=true]{background:${INK};color:${PAPEL}}.arc-bot button:focus-visible{outline:3px solid ${FERRO};outline-offset:2px}
/* celular deitado: o quadro da casa ocupa a altura toda e os botões vão para o lado */
@media (max-height:480px){#quadro:has(.arc){top:4px;bottom:calc(62px + var(--teclado,0px));padding:4px 8px;z-index:6;width:calc(100% - 12px)}#quadro:has(.arc) .cab{margin-bottom:4px}#quadro:has(.arc) h2{font-size:20px}.arc{flex-direction:row}.arc-pe{width:168px;flex-direction:column;align-items:stretch;border-top:0;border-left:2px solid ${INK};padding:6px 8px;overflow:auto}.arc-aviso{font-size:14px;flex:0 0 auto}.arc-bot button{flex:1 1 auto}}`;
  function montar(el, criar, amb) {
    if (!document.getElementById('arc-css')) { const s = document.createElement('style'); s.id = 'arc-css'; s.textContent = CSS; document.head.append(s); }
    const cx = document.createElement('div'), area = document.createElement('div'), cv = document.createElement('canvas'), pe = document.createElement('div'), av = document.createElement('p'), bt = document.createElement('div');
    cx.className = 'arc'; area.className = 'arc-tela'; pe.className = 'arc-pe'; av.className = 'arc-aviso'; bt.className = 'arc-bot'; av.setAttribute('role', 'status'); cv.tabIndex = 0; cv.setAttribute('role', 'img'); area.append(cv); pe.append(av, bt); cx.append(area, pe); el.replaceChildren(cx);
    const g = cv.getContext('2d'), pn = new Pincel(g, 1, 1, 1), memoria = {};
    let vivo = true, ultimo = '', dito = '', bots = '', antes = performance.now(), enviado = 0, espera = 0;
    const jogo = criar({
      eu: { id: String(amb.eu.id), nome: nomeDe(amb.eu.nome), look: amb.eu.look }, som: caixaDeSom(amb.audio), avisar: s => amb.avisar?.(s), resultado: r => amb.resultado?.(r),
      ler: (k, d) => { try { const v = amb.ler ? amb.ler(k) : JSON.parse(localStorage.getItem('tamo.' + k)); return v ?? d; } catch { return memoria[k] ?? d; } },
      guardar: (k, v) => { memoria[k] = v; try { amb.guardar ? amb.guardar(k, v) : localStorage.setItem('tamo.' + k, JSON.stringify(v)); } catch { /* fica só nesta visita */ } }
    });
    cv.setAttribute('aria-label', jogo.titulo);
    function medir() {
      const w = area.clientWidth, h = area.clientHeight, d = devicePixelRatio || 1; if (!w || !h) return;
      const k = Math.max(1, Math.min(4 * d, Math.floor(d * Math.min(w / 176, h / 150)))) / d;
      const W = Math.ceil(w / k), H = Math.ceil(h / k); if (pn.W === W && pn.H === H && pn.k === k) return;
      cv.width = Math.round(W * k * d); cv.height = Math.round(H * k * d); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px'; g.setTransform(k * d, 0, 0, k * d, 0, 0); g.imageSmoothingEnabled = false; pn.W = W; pn.H = H; pn.k = k; pn.nova = true;
    }
    // no máximo 6 envios por segundo, e só quando algo mudou
    function divulga(ja) {
      const s = JSON.stringify(jogo.estado()); if (s === ultimo) return; const agora = performance.now(); clearTimeout(espera);
      if (!ja && agora - enviado < 165) { espera = setTimeout(divulga, 170 - agora + enviado); return; } ultimo = s; enviado = agora; amb.publicar(JSON.parse(s));
    }
    function pe_() {
      const a = jogo.aviso(); if (a !== dito) { dito = a; av.textContent = a; }
      const l = jogo.botoes(), k = JSON.stringify(l); if (k === bots) return; bots = k; const foco = bt.contains(document.activeElement) ? document.activeElement.dataset.id : null;
      bt.replaceChildren(...l.map(b => { const e = document.createElement('button'); e.type = 'button'; e.dataset.id = b.id; e.textContent = b.texto; if (b.forte) e.className = 'forte'; if (b.on !== undefined) e.setAttribute('aria-pressed', b.on); if (b.nome) e.setAttribute('aria-label', b.nome); e.onclick = () => { jogo.acao(b.id); passo(0); }; return e; }));
      if (foco) ([...bt.children].find(e => e.dataset.id === foco) || cv).focus({ preventScroll: true });
    }
    function passo(dt) { jogo.passo(dt); divulga(); pe_(); }
    function quadro(t) { if (!vivo) return; requestAnimationFrame(quadro); const dt = Math.min(.1, (t - antes) / 1000); antes = t; if (dt <= 0) return; medir(); passo(dt); if (pn.W > 1) { g.imageSmoothingEnabled = false; jogo.pintar(pn); pn.nova = false; } }
    // com a aba escondida os quadros param; quem está jogando comigo não pode ficar esperando
    const oculto = setInterval(() => { if (document.hidden) for (let i = 0; i < 10; i++) passo(.05); }, 500);
    const onde = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / pn.k, (e.clientY - r.top) / pn.k]; };
    cv.addEventListener('pointerdown', e => { if (e.button) return; e.preventDefault(); cv.focus({ preventScroll: true }); try { cv.setPointerCapture(e.pointerId); } catch { /* ponteiro já solto */ } jogo.aperta(...onde(e), e.pointerId); });
    cv.addEventListener('pointermove', e => jogo.move(...onde(e), e.pointerId, e.buttons > 0));
    ['pointerup', 'pointercancel'].forEach(k => cv.addEventListener(k, e => jogo.solta(...onde(e), e.pointerId, k === 'pointercancel')));
    cv.addEventListener('contextmenu', e => e.preventDefault());
    const tecla = (e, on) => { if (e.ctrlKey || e.metaKey || e.altKey) return false; if (e.target?.closest?.('button') && (e.code === 'Space' || e.code === 'Enter')) return false; const usou = !!jogo.tecla(e.code, on, e.repeat); if (usou) e.preventDefault?.(); return usou; };
    const solta = () => jogo.larga?.(); addEventListener('blur', solta);
    pe_(); divulga(true); requestAnimationFrame(quadro);
    return {
      jogo, canvas: cv, tecla, foco: () => cv.focus({ preventScroll: true }),
      chega(id, p) { if (!vivo || id === amb.eu.id) return; const j = p?.j; if (!Grupo.vale(j) && !jogo.solto) return; if (!j || typeof j !== 'object') return; const q = jogo.vale(j); if (!q) return; jogo.chega(String(id), { nome: nomeDe(p.nome), look: p.look, j: q }); divulga(); pe_(); },
      sai(id) { if (vivo) { jogo.sai(String(id)); divulga(); pe_(); } },
      fechar() { if (!vivo) return; vivo = false; clearInterval(oculto); clearTimeout(espera); removeEventListener('blur', solta); jogo.fim?.(); amb.publicar(null); el.replaceChildren(); }
    };
  }

  /* câmera em perspectiva, dividida por boliche e estádio: x para a direita, y para a frente, z para cima */
  function camera(t, { x = 0, y = 0, z = 1.5, foco = 1, horizonte = .3 }) {
    const F = foco * Math.min(t.W, t.H * 1.05), hy = t.H * horizonte;
    return { F, hy, em(px, py, pz = 0) { const d = Math.max(.12, py - y), s = F / d; return [t.W / 2 + (px - x) * s, hy + (z - pz) * s, s]; } };
  }

  root.Arcade = { INK, PAPEL, OURO, FERRO, num, int, nomeDe, sorte, mistura, tela, Pincel, Grupo, montar, camera };
})(typeof window === 'undefined' ? globalThis : window);

/* Liga um jogo do Arcade à casa: Arcade.mesa('boliche', 'Boliche', () => criar) devolve { abrir(J), recebe(J, m), fecha(J) }.
   O estado de cada pessoa viaja em J.divulga como { ...estado, jg: id do jogo }. */
Arcade.mesa = (id, titulo, criar, premio = () => 0) => {
  let m = null, fechaTela = null;
  const passa = p => { if (!m) return; const d = p.dados; if (p.saiu || !d || typeof d !== 'object' || d.jg !== id) m.sai(p.id); else m.chega(p.id, { nome: p.nome, look: p.look, j: d }); };
  const limpa = J => { if (!m) return; const x = m; m = null; fechaTela = null; x.fechar(); J.divulga(null); };
  return {
    get aberto() { return !!m; },
    abrir(J, op) {
      if (m) return; const el = document.createElement('div'); el.className = 'arc-moldura';
      fechaTela = J.quadro(titulo, el, { aoFechar: () => limpa(J), aoTeclar: (e, desceu) => !!m?.tecla(e, desceu) });
      m = Arcade.montar(el, a => criar(a, op), {
        eu: { id: J.meuId || 'eu', nome: J.eu.name || 'Você', look: J.eu.look }, publicar: s => J.divulga(s && { ...s, jg: id }), avisar: s => J.anuncia(s), audio: () => J.som,
        ler: (k, d) => J.lembra(k, d), guardar: (k, v) => J.guarda(k, v), resultado: r => { if (r.venceu !== undefined) J.placar?.(id, r); const n = Math.round(premio(r) * 3); if (n > 0) J.ganha(n, r.texto + '. Mais ' + n + ' moedas!'); }
      });
      J.outros().forEach(p => passa({ ...p, dados: p.dados })); m.foco();
    },
    recebe(J, p) { passa(p); }, fecha(J) { if (fechaTela) { const f = fechaTela; f(); limpa(J); } }
  };
};
