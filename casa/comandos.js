// What people type to the dog. Chamado.entender(text, called) returns one of
// 'vem' | 'casa' | 'bola' | 'deita' | 'senta' | 'carinho' | 'solta' | null.
// `called` = she was called a moment ago, so "senta!" alone is also for her.
const Chamado = (() => {
  // "Laaaaniiii!!" -> "lani", "vééém" -> "vem", "la - ni" -> "lani"
  const limpar = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z]+/g, ' ').replace(/([a-z])\1+/g, '$1').trim().replace(/\bl ?a ?n ?i\b/g, 'lani');
  const NOME = /^(lan[iy]([ea]?h?)|la[iy]n|l[n]ai|alni|lanin?ha|lani(zinha|nha|ta|oca)|lanoca|(dona)?lanicatarina|catarina|lanivem|vemlani)$/, VEM = /^(vem|ven|vme|evm|vemca|vemk|vemka|vemaqui|venha|vema|vemla|vemlani|lanivem|vemvem)$/;
  // words that only decorate a call: "vem cá, menina, vem"
  const ENFEITE = /^(aqui|ca|k|ka|pra|para|perto|de|mim|comigo|junto|menina|garota|princesa|filha|amor|linda|cachorinha|cadela|dog|au|psiu|ei|ow|o|oi|a|cade|voce|vc|corre|corendo|rapido|logo|bora|vamos|ja|agora|por|favor|pf|pfv|tchutchuca|bebe|nenem|fofa)$/;
  function entender(s, called) {
    const t = limpar(s), w = t.split(' ').filter(Boolean); if (!w.length) return null;
    const nome = w.some(x => NOME.test(x)), vem = w.some(x => VEM.test(x)), so = w.every(x => NOME.test(x) || VEM.test(x) || ENFEITE.test(x)), has = r => r.test(t);
    if (!nome && !(vem && so) && !(called && w.length < 4)) return null;
    if (has(/\b(sai|xo|solta|livre|pode ir|vai embora|vai (pasear|brincar)|chega|dispensada)\b/)) return 'solta';
    if (has(/\b(casinha|(pra|para) (a )?casa|vai dormir)\b/)) return 'casa';
    if (has(/\b(bola|bolinha|busca|pega)\b/)) return 'bola';
    if (has(/\bfica (aqui|comigo|perto|por perto|junto|do meu lado|ao meu lado)\b/)) return 'vem';
    if (vem) return 'vem';
    if (has(/\b(deita|deitar|deitada|dorme|dormir|nana|mimir)\b/)) return 'deita';
    if (has(/\b(senta|sentar|sentada|fica|quieta|para|parada|espera)\b/)) return 'senta';
    if (has(/\b(boa|linda|fofa|fofinha|amo|princesa|gostosa|carinho|parabens|muito bem)\b/)) return 'carinho';
    return nome ? 'vem' : null;
  }
  return { entender, limpar };
})();
if (typeof module !== 'undefined') module.exports = Chamado;
