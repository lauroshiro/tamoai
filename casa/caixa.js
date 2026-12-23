/* Caixa de som: música cujo volume cai com a distância. Sem dependências.
   const caixa = Caixa.criar({
     som: () => audioContext,                      // null enquanto a página não recebeu um clique
     faixas: [{id, nome, fazer: ctx => AudioBuffer ou Promise}],
     erro: e => {}
   });
   Caixa.trilhas(Trilha)               as músicas de trilha.js, prontas para "faixas"
   caixa.ligar(id)                     id de uma faixa, ou nada para sortear uma diferente da atual
   caixa.desligar()
   caixa.receber(estado)               estado vindo de outra pessoa; o mais recente vale. Devolve true se mudou
   caixa.estado                        {on, m: id, t}: divulgue em room.presence, para todos ouvirem a mesma música
   caixa.atualizar(dist, lado)         a cada quadro; dist em casas do piso (Infinity = outro cômodo), lado -1..1
   caixa.volume = 0.5                  0 a 1, só para quem está ouvindo nesta página
   Caixa.volume(dist)                  1 ao lado, 0.08 a 5 casas, 0 a partir de 6 */
const Caixa = (() => {
  const NIVEL = [1, 1, .6, .34, .18, .08, 0];
  const volume = d => { if (!(d < 6)) return 0; const i = Math.max(0, Math.floor(d)); return NIVEL[i] + (NIVEL[i + 1] - NIVEL[i]) * (Math.max(0, d) - i); };
  const trilhas = T => T.LISTA.filter(t => t.id !== 'silencio').map(({ id, nome }) => ({ id, nome, fazer: async c => { const d = await T.sintetizar(id), b = c.createBuffer(1, d.length, T.TAXA); b.copyToChannel(d, 0); return b; } }));
  function criar({ som, faixas, erro = () => {} }) {
    let e = { on: false, m: faixas[0].id, t: 0 }, fonte = null, vez = 0, ganho = null, lado = null, nivel = 1; const prontas = new Map();
    const parar = () => { if (fonte) { fonte.stop(); fonte.disconnect(); fonte = null; } };
    const muda = (on, m) => e = { on, m, t: Math.max(Date.now(), e.t + 1) };
    async function comecar(c) {
      const { m, t } = e;
      if (!prontas.has(m)) prontas.set(m, Promise.resolve(faixas.find(f => f.id === m).fazer(c)));
      let b; try { b = await prontas.get(m); } catch (x) { prontas.delete(m); erro(x); return; }
      if (vez !== t || !e.on) return; // trocou ou desligou enquanto a música era montada
      if (!ganho) { ganho = c.createGain(); lado = c.createStereoPanner(); ganho.gain.value = 0; ganho.connect(lado).connect(c.destination); }
      fonte = c.createBufferSource(); fonte.buffer = b; fonte.loop = true; fonte.connect(ganho);
      fonte.start(0, Math.max(0, (Date.now() - t) / 1000) % b.duration); // quem chega entra no mesmo ponto
    }
    return {
      faixas, get estado() { return e; }, get saida() { return ganho; }, get tocando() { return !!fonte; },
      get volume() { return nivel; }, set volume(v) { nivel = Math.min(1, Math.max(0, +v || 0)); },
      nome: () => faixas.find(f => f.id === e.m).nome,
      ligar(id) { const o = faixas.filter(f => f.id !== e.m || faixas.length === 1); return muda(true, faixas.some(f => f.id === id) ? id : o[Math.floor(Math.random() * o.length)].id); },
      desligar() { return muda(false, e.m); },
      receber(q) {
        if (!q || typeof q.on !== 'boolean' || !faixas.some(f => f.id === q.m) || !Number.isFinite(q.t) || q.t <= e.t || q.t > Date.now() + 60000) return false;
        const mudou = q.on !== e.on || q.m !== e.m; e = { on: q.on, m: q.m, t: q.t }; return mudou;
      },
      atualizar(dist, pan = 0) {
        const c = som(); if (!c || c.state !== 'running') return;
        if (!e.on) { parar(); vez = 0; return; }
        if (vez !== e.t) { parar(); vez = e.t; comecar(c); }
        if (!ganho) return;
        ganho.gain.setTargetAtTime(volume(dist) * nivel, c.currentTime, .08); lado.pan.setTargetAtTime(Math.max(-.7, Math.min(.7, pan)), c.currentTime, .08);
      }
    };
  }
  return { criar, volume, trilhas };
})();
