/* Coisas dos lugares que ficam guardadas para todos (quadros do museu, lousa, roupinha da Lani). Coleção "lugares" do db.
   Nuvem.gravar(chave, objeto)   até 6000 letras; devolve true se guardou para todos
   Nuvem.ler(chave)              último valor conhecido ou null
   Nuvem.aoMudar(chave, f)       chama f(valor) agora, se já houver, e a cada mudança; devolve a função que para de ouvir
   Sem banco (arquivo local, visitante) o valor fica só neste navegador. O que vem daqui é texto de outras pessoas: confira. */
const Nuvem = (() => {
  const val = {}, subs = {}, on = {}, K = /^[a-zA-Z][\w-]{0,40}$/; let col = null;
  const local = { get(k) { try { return JSON.parse(localStorage.getItem('casa.nuvem.' + k)); } catch { return null; } }, set(k, v) { try { localStorage.setItem('casa.nuvem.' + k, JSON.stringify(v)); } catch { /* blocked */ } } };
  const abrir = () => col ||= Promise.resolve(window.claude?.use?.('db')).then(db => db ? db.collection('lugares') : null).catch(() => null);
  const novo = (k, v) => { val[k] = v; subs[k]?.forEach(f => { try { f(v); } catch (e) { console.error(e); } }); };
  function ouvir(k) {
    if (on[k]) return; on[k] = true;
    abrir().then(c => { if (!c) { const v = local.get(k); if (v && val[k] === undefined) novo(k, v); return; } c.doc(k).onSnapshot(s => { const d = s.exists ? s.data() : null; let v = null; try { v = typeof d?.v === 'string' && d.v.length <= 6000 ? Segura.dados(JSON.parse(d.v), 7000) : null; } catch { /* not ours */ } if (v !== null) novo(k, v); }, () => { on[k] = false; }); });
  }
  return {
    ler: k => { ouvir(k); return val[k] ?? null; },
    aoMudar(k, f) { if (!K.test(k)) throw Error('chave: ' + k); (subs[k] ||= new Set()).add(f); if (val[k] !== undefined) try { f(val[k]); } catch (e) { console.error(e); } ouvir(k); return () => subs[k].delete(f); },
    async gravar(k, v) { const s = JSON.stringify(v); if (!K.test(k) || s.length > 6000) throw Error('Nuvem: chave ou tamanho inválido'); novo(k, v); const c = await abrir(); if (!c) { local.set(k, v); return false; } try { await c.doc(k).set({ v: s, t: Date.now() }); return true; } catch { return false; } }
  };
})();
