/* Trilhas sonoras 8-bit do kentAI. Sem dependências e sem arquivos de áudio: a música é sintetizada na página.
   Trilhas: natal, lofi, indie, rock, medieval, vila, aventura, batalha, descanso e silencio.

   const trilha = Trilha.criar({contexto: () => audioContext});  // "contexto" é opcional: use para dividir o AudioContext da voz
   trilha.botao(elemento)    põe um botão "Trilha" que abre o painel de escolha (para a tela do jogo)
   trilha.painel(elemento)   põe o painel direto na página
   trilha.tocar('rock')      troca com transição suave; 'silencio' para
   trilha.volume = 0.5       de 0 a 1
   trilha.abaixar(true)      reduz a música enquanto alguém fala; abaixar(false) devolve
   trilha.calar(true)        silencia a trilha onde o lugar já tem som próprio (cinema, balada); calar(false) devolve
   Trilha.sintetizar(x)      x = id ou uma partitura no formato de MUSICAS; devolve as amostras a Trilha.TAXA por segundo
   trilha.aoMudar(f)         f({id, volume}) a cada mudança

   A escolha e o volume ficam no navegador de cada pessoa. Quem nunca escolheu começa em silêncio.
   O navegador só libera som após um clique, então a trilha lembrada começa no primeiro clique ou tecla.
   Cores do painel: --tr-fundo, --tr-tinta, --tr-destaque. */
const Trilha=(()=>{
const TAXA=22050;

/* ---------- Partituras ----------
   Notas "nome.duração", em semicolcheias; "-" é pausa. baixo: semitons acima da fundamental do acorde.
   arp: índice da nota do acorde. ritmo: quando o acorde inteiro toca. "C,G" = dois acordes no compasso.
   bateria: um caractere por semicolcheia: k bumbo, s caixa, h chimbal, o chimbal aberto, b guizo, t tambor. */
const MUSICAS={
 natal:{nome:'Natal',bpm:184,passos:16,onda:.25,eco:.22,
  baixo:'0.4 7.4 0.4 7.4',arp:'0.2 2.2 1.2 2.2 3.2 2.2 1.2 2.2',arpVol:.13,
  bateria:['k.......k.......','....s.......s...','b...b.b.b...b.b.'],
  // Refrão de Jingle Bells (1857) e Deck the Halls (tradicional): as duas em domínio público.
  partes:{A:{acordes:'G G G G C G Am D G G G G C G D G',solo:`
    b4.4 b4.4 b4.8  b4.4 b4.4 b4.8  b4.4 d5.4 g4.6 a4.2  b4.16
    c5.4 c5.4 c5.6 c5.2  c5.4 b4.4 b4.4 b4.2 b4.2  b4.4 a4.4 a4.4 b4.4  a4.8 d5.8
    b4.4 b4.4 b4.8  b4.4 b4.4 b4.8  b4.4 d5.4 g4.6 a4.2  b4.16
    c5.4 c5.4 c5.6 c5.2  c5.4 b4.4 b4.4 b4.2 b4.2  d5.4 d5.4 c5.4 a4.4  g4.16`},
   B:{acordes:'G G D,G D,G G G D,G D,G D G,D G,A D G G C,G D,G',solo:`
    d5.6 c5.2 b4.4 a4.4  g4.4 a4.4 b4.4 g4.4  a4.2 b4.2 c5.2 a4.2 b4.6 a4.2  g4.4 f#4.4 g4.8
    d5.6 c5.2 b4.4 a4.4  g4.4 a4.4 b4.4 g4.4  a4.2 b4.2 c5.2 a4.2 b4.6 a4.2  g4.4 f#4.4 g4.8
    a4.6 b4.2 c5.4 a4.4  b4.6 c5.2 d5.4 a4.4  b4.2 c#5.2 d5.4 e5.2 f#5.2 g5.4  f#5.4 e5.4 d5.8
    d5.6 c5.2 b4.4 a4.4  g4.4 a4.4 b4.4 g4.4  e5.2 e5.2 e5.2 e5.2 d5.6 c5.2  b4.4 a4.4 g4.8`}},
  forma:'A B'},
 lofi:{nome:'Lo-fi',bpm:76,passos:16,onda:'tri',swing:.28,eco:.3,abafar:2600,chiado:.012,soloVol:.42,
  baixo:'0.6 -.2 0.2 7.4 -.2',ritmo:'x.7 -.3 x.4 -.2',ritmoVol:.075,
  bateria:['k......k..k.....','....s.......s...','h.h.h.hhh.h.h.h.'],batVol:.6,
  partes:{A:{acordes:'Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 Am7',solo:`
    -.4 a4.2 c5.2 e5.4 d5.2 c5.2  b4.6 -.2 g4.2 a4.2 b4.4  g4.8 -.4 e4.2 g4.2  a4.6 g4.2 e4.4 -.4
    -.4 a4.2 c5.2 f5.4 e5.2 d5.2  d5.4 b4.2 g4.2 -.4 f4.4  e4.6 g4.2 b4.4 a4.4  a4.10 -.6`},
   B:{acordes:'Fmaj7 Em7 Dm7 Cmaj7 Fmaj7 Em7 Dm7 G7',solo:`
    c5.4 a4.4 e5.6 c5.2  b4.4 g4.4 d5.6 b4.2  a4.4 f4.4 c5.6 a4.2  g4.12 -.4
    c5.2 e5.2 a5.4 g5.4 e5.4  d5.2 e5.2 g5.4 e5.4 b4.4  c5.4 a4.4 f4.4 a4.4  b4.12 -.4`}},
  forma:'A B'},
 indie:{nome:'Indie',bpm:132,passos:16,onda:.5,eco:.28,soloVol:.22,
  baixo:'0.2 0.2 0.2 0.2 0.2 0.2 7.2 12.2',arp:'0.2 2.2 3.2 2.2 4.2 2.2 3.2 1.2',arpVol:.15,
  bateria:['k...k...k...k...','....s.......s...','..o...o...o...o.'],
  partes:{A:{acordes:'D A Bm G D A G A',solo:`
    f#5.4 e5.2 d5.2 -.2 a4.2 d5.2 e5.2  e5.6 c#5.2 a4.4 -.4  d5.2 d5.2 f#5.4 e5.2 d5.2 b4.4  d5.8 b4.4 a4.4
    f#5.4 e5.2 d5.2 -.2 a4.2 d5.2 f#5.2  a5.6 e5.2 c#5.4 e5.4  g5.4 f#5.2 d5.2 b4.4 d5.4  e5.12 -.4`},
   B:{acordes:'Em G D A Em G A A',bateria:['k.....k.k.......','....s.......s.s.','h.h.h.h.h.h.h.h.'],solo:`
    b4.6 g4.2 b4.4 e5.4  d5.6 b4.2 g4.4 b4.4  a4.4 d5.4 f#5.6 e5.2  e5.8 c#5.4 a4.4
    g5.6 e5.2 b4.4 e5.4  g5.4 f#5.4 d5.4 b4.4  c#5.4 e5.4 a5.8  g5.4 e5.4 c#5.4 e5.4`}},
  forma:'A B A'},
 rock:{nome:'Rock',bpm:152,passos:16,onda:.25,eco:.12,sujeira:1.8,soloVol:.24,
  baixo:'0.2 0.2 0.2 0.2 0.2 0.2 0.2 0.2',ritmo:'x.2 x.2 -.2 x.2 x.2 -.2 x.2 x.2',ritmoVol:.1,quintas:true,batVol:1.15,
  bateria:['k.....k.k.k.....','....s.......s...','h.h.h.h.h.h.h.o.'],
  partes:{A:{acordes:'Em Em G A Em Em C D',solo:`
    e4.2 e4.2 g4.2 e4.2 a4.2 e4.2 b4.2 a4.2  g4.2 e4.2 d4.2 e4.6 -.4  g4.2 g4.2 b4.2 g4.2 d5.2 b4.2 g4.4  a4.2 a4.2 c#5.2 e5.2 d5.2 c#5.2 a4.4
    e4.2 e4.2 g4.2 e4.2 a4.2 e4.2 b4.2 a4.2  g4.2 e4.2 d4.2 e4.2 b4.2 d5.2 e5.4  e5.4 c5.2 g4.2 c5.4 e5.4  d5.4 a4.2 d5.2 f#5.8`},
   B:{acordes:'C D Em Em C D G B',bateria:['k...k...k...k...','....s.......s.ss','o...o...o...o...'],solo:`
    g5.4 e5.2 c5.2 g5.2 e5.2 c5.4  a5.4 f#5.2 d5.2 a5.2 f#5.2 d5.4  b5.6 a5.2 g5.2 a5.2 g5.2 e5.2  e5.2 g5.2 e5.2 d5.2 b4.4 d5.4
    e5.2 g5.2 c6.4 b5.2 g5.2 e5.4  f#5.2 a5.2 d6.4 c6.2 a5.2 f#5.4  b5.4 g5.2 b5.2 d6.4 b5.4  f#5.4 d#5.4 b4.8`}},
  forma:'A A B'},
 medieval:{nome:'Medieval',bpm:144,passos:12,onda:.125,eco:.25,soloVol:.27,
  baixo:'0.6 7.6',arp:'0.2 2.2 3.2 4.2 3.2 2.2',arpVol:.15,batVol:.8,
  bateria:['t.....t...t.','....h.....h.'],
  partes:{A:{acordes:'Dm Dm C C Dm Am G Dm',solo:`
    d5.4 e5.2 f5.4 e5.2  d5.4 a4.2 a4.6  c5.4 d5.2 e5.4 d5.2  c5.4 g4.2 g4.6
    a4.4 b4.2 c5.4 d5.2  e5.4 f5.2 e5.2 d5.2 c5.2  d5.4 c5.2 b4.2 a4.2 c5.2  d5.12`},
   B:{acordes:'F C Dm Am F C Dm,Am Dm',solo:`
    a5.4 g5.2 f5.4 g5.2  e5.4 f5.2 g5.6  f5.4 e5.2 d5.4 e5.2  c5.4 b4.2 a4.6
    a5.4 a5.2 g5.4 f5.2  e5.4 c5.2 g5.4 e5.2  f5.2 e5.2 d5.2 e5.4 c5.2  d5.12`}},
  // O apóstrofo repete a parte com uma segunda voz uma quarta abaixo, como no canto medieval.
  forma:"A A' B B'"},
 // Quatro faixas originais no clima dos jogos de aventura de console portátil. Nenhuma cita melodia existente.
 vila:{nome:'Vilarejo',bpm:108,passos:16,onda:.25,eco:.3,
  baixo:'0.6 7.2 12.4 7.4',arp:'0.2 1.2 2.2 1.2 3.2 1.2 2.2 1.2',arpVol:.13,batVol:.55,
  bateria:['k.......k.......','....h.......h...'],
  partes:{A:{acordes:'F C Dm A# F Gm C F',solo:`
    a4.6 c5.2 f5.8  e5.6 d5.2 c5.8  d5.4 f5.4 a5.6 g5.2  f5.4 d5.4 a#4.8
    a4.4 c5.4 a5.6 f5.2  g5.4 a#5.4 a5.4 g5.4  e5.6 g5.2 c5.4 e5.4  f5.12 -.4`},
   B:{acordes:'Dm Am A# F Gm C A# C7',solo:`
    f5.4 e5.4 d5.8  c5.4 e5.4 a4.8  a#4.4 d5.4 f5.6 e5.2  c5.12 -.4
    d5.4 g5.4 a#5.6 a5.2  g5.4 e5.4 c5.8  d5.4 f5.4 g5.4 a5.4  g5.12 -.4`}},
  forma:'A B'},
 aventura:{nome:'Aventura',bpm:144,passos:16,onda:.5,eco:.2,soloVol:.22,
  baixo:'0.4 7.4 0.4 7.2 12.2',arp:'0.2 2.2 1.2 2.2 0.2 2.2 1.2 2.2',arpVol:.13,batVol:.8,
  bateria:['k.......k.......','....s.......s.ss','h...h.h.h...h.h.'],
  partes:{A:{acordes:'A E F#m D A Bm E A',solo:`
    e5.3 e5.1 a5.4 c#6.4 b5.2 a5.2  g#5.4 b5.4 e5.8  a5.3 a5.1 c#6.4 a5.4 f#5.4  f#5.2 g#5.2 a5.4 d5.8
    c#5.4 e5.4 a5.6 b5.2  d6.4 c#6.2 b5.2 f#5.8  g#5.4 a5.2 b5.2 e6.4 d6.4  c#6.4 a5.4 a5.4 -.4`},
   B:{acordes:'D E C#m F#m D E A E7',solo:`
    f#5.6 g#5.2 a5.8  b5.6 a5.2 g#5.8  e5.4 g#5.4 c#6.6 b5.2  a5.8 f#5.8
    d6.4 c#6.2 b5.2 a5.4 f#5.4  g#5.4 b5.4 e6.8  c#6.3 b5.1 a5.4 e5.8  g#5.2 a5.2 b5.4 d6.4 b5.4`}},
  forma:'A A B'},
 batalha:{nome:'Batalha',bpm:176,passos:16,onda:.125,eco:.14,soloVol:.27,
  baixo:'0.2 0.2 12.2 0.2 0.2 12.2 0.2 10.2',arp:'0.1 1.1 2.1 3.1 0.1 1.1 2.1 3.1',arpVol:.11,
  bateria:['k..k..k.k..k..k.','....s.......s...','h.h.h.h.h.h.h.h.'],
  partes:{A:{acordes:'Am Am F G Am Am A# E',solo:`
    a4.2 c5.2 e5.2 a5.2 g#5.2 a5.2 e5.4  c5.2 e5.2 a5.2 c6.2 b5.2 a5.2 e5.4  a5.4 f5.2 c5.2 f5.4 a5.4  b5.4 g5.2 d5.2 g5.4 b5.4
    c6.4 b5.2 a5.2 e5.4 a5.4  e5.2 e5.2 a5.2 e5.2 c6.2 b5.2 a5.4  a#5.4 f5.4 d5.4 f5.4  g#5.4 b5.4 e5.8`},
   B:{acordes:'Dm Am F C Dm Am E E7',bateria:['k...k...k...k...','....s.......s.ss','h.h.h.h.h.h.h.o.'],solo:`
    d6.6 c6.2 a5.4 f5.4  e5.4 a5.4 c6.8  c6.6 a5.2 f5.4 a5.4  g5.4 e5.4 g5.8
    f5.2 a5.2 d6.4 c6.4 a5.4  c6.4 b5.4 a5.4 e5.4  g#5.2 a5.2 b5.4 g#5.4 e5.4  e6.4 d6.2 b5.2 g#5.4 b5.4`}},
  forma:'A A B'},
 descanso:{nome:'Descanso',bpm:112,passos:12,onda:'tri',eco:.35,soloVol:.4,
  baixo:'0.4 7.4 7.4',arp:'0.2 2.2 3.2 4.2 3.2 2.2',arpVol:.13,batVol:.5,
  bateria:['k...........','....h...h...'],
  partes:{A:{acordes:'D A Bm F#m G D Em A7',solo:`
    f#5.4 a5.4 d6.4  c#6.6 b5.2 a5.4  b5.4 f#5.4 d5.4  a5.8 f#5.4
    g5.4 b5.4 d6.4  a5.6 g5.2 f#5.4  e5.4 g5.4 b5.4  a5.8 -.4`},
   B:{acordes:'G A F#m Bm Em A D D',solo:`
    d6.4 b5.4 g5.4  c#6.4 a5.4 e5.4  a5.4 f#5.4 c#5.4  d5.8 f#5.4
    g5.4 f#5.4 e5.4  c#5.4 e5.4 a5.4  f#5.6 e5.2 d5.4  d5.8 -.4`}},
  forma:'A B'}
};
const LISTA=[...Object.entries(MUSICAS).map(([id,m])=>({id,nome:m.nome})),{id:'silencio',nome:'Silêncio'}];

/* ---------- Síntese ---------- */
const TOM={c:0,d:2,e:4,f:5,g:7,a:9,b:11},TIPO={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11]};
const nota=t=>{const m=/^([a-g])(#?)(\d)$/.exec(t);if(!m)throw new Error('Nota inválida: '+t);return TOM[m[1]]+(m[2]?1:0)+12*(+m[3]+1)};
const hz=n=>440*2**((n-69)/12);
const le=s=>s.trim().split(/\s+/).map(t=>{const p=t.lastIndexOf('.');return[t.slice(0,p),+t.slice(p+1)]});
const acorde=s=>{const m=/^([A-G])(#?)(.*)$/.exec(s),t=m&&TIPO[m[3]];if(!t)throw new Error('Acorde inválido: '+s);return{raiz:TOM[m[1].toLowerCase()]+(m[2]?1:0),tons:t}};
const pausa=()=>new Promise(r=>setTimeout(r,0));

/* Monta a música inteira em um bloco de som. Caudas que passam do fim entram no começo: a repetição não tem emenda. */
async function sintetizar(qual){ // id de MUSICAS ou uma partitura avulsa no mesmo formato
  const m=typeof qual==='object'?qual:MUSICAS[qual],id=m.nome,seg=15/m.bpm,forma=m.forma.split(' ');
  const compassos=forma.map(f=>m.partes[f[0]].acordes.split(' ').length);
  const N=Math.round(compassos.reduce((a,b)=>a+b)*m.passos*seg*TAXA),mix=new Float32Array(N);
  let semente=7;const acaso=()=>(semente=(semente*16807)%2147483647)/1073741823.5-1;
  const quando=p=>(p+(m.swing&&Math.floor(p)%2?m.swing:0))*seg;
  const degrau=v=>Math.round(v*15)/15; // volume em 16 níveis, como nos consoles de 8 bits
  const blep=(t,d)=>t<d?(t/=d,t+t-t*t-1):t>1-d?(t=(t-1)/d,t*t+t+t+1):0; // tira o chiado digital da onda quadrada
  function som(ini,dur,n,vol,onda,{queda=.5,vibra=0}={}){
    const a=Math.round(ini*TAXA),L=Math.round(dur*TAXA),solta=Math.round(.03*TAXA),f=hz(n);let fase=0;
    for(let i=0;i<L+solta;i++){
      const t=i/TAXA,d=f*(1+(vibra&&t>.18?vibra*Math.sin(t*36):0))/TAXA;fase=(fase+d)%1;
      let y;
      if(onda==='tri')y=Math.round((4*Math.abs(fase-.5)-1)*7.5)/7.5;
      else y=(fase<onda?1:-1)+blep(fase,d)-blep((fase+1-onda)%1,d)-(2*onda-1);
      const env=Math.min(1,i/50)*(i<L?1:1-(i-L)/solta)*degrau(1-queda+queda*Math.exp(-t*5));
      mix[(a+i)%N]+=y*env*vol;
    }
  }
  function bater(ini,c,vol){
    const a=Math.round(ini*TAXA),dur={k:.16,s:.16,h:.04,o:.13,b:.09,t:.2}[c];if(!dur)throw new Error('Batida inválida: '+c);
    let fase=0,r=0,ant=0;const cada={s:2,k:1,t:6}[c]||1;
    for(let i=0;i<dur*TAXA;i++){
      const t=i/TAXA,e=1-t/dur;if(i%cada===0){ant=r;r=acaso()}
      let y;
      if(c==='k'||c==='t'){fase+=(c==='k'?48+150*Math.exp(-t*38):88+70*Math.exp(-t*25))/TAXA;y=(4*Math.abs(fase%1-.5)-1)*(c==='k'?.95:.7)*e+r*(t<.008?.3:0)}
      else if(c==='s'){fase+=190/TAXA;y=(r*.5+Math.sin(fase*6.283)*.25)*e*e}
      else if(c==='b')y=((r-ant)*.13+Math.sin(t*6.283*5200)*.09)*e*e*(t<.03||t>.045?1:.4);
      else y=(r-ant)*(c==='o'?.13:.15)*e*e;
      mix[(a+i)%N]+=y*vol*Math.min(1,i/12);
    }
  }
  let base=0;
  for(let q=0;q<forma.length;q++){
    const parte=m.partes[forma[q][0]],dobra=forma[q].endsWith("'"),lista=parte.acordes.split(' ').map(c=>c.split(',').map(acorde));
    const total=lista.length*m.passos,em=p=>{const c=lista[Math.floor(p/m.passos)];return c[Math.floor(p%m.passos/m.passos*c.length)]};
    const cada=(texto,f)=>{const ev=le(texto),soma=ev.reduce((a,e)=>a+e[1],0);
      if(total%soma)throw new Error(`${id} ${forma[q]}: ${soma} passos não cabem em ${total}`);
      for(let p=0;p<total;)for(const [t,d] of ev){if(t!=='-')f(t,p,d);p+=d}};
    const dur=(p,d)=>quando(base+p+d)-quando(base+p);
    cada(parte.solo,(t,p,d)=>{
      const n=nota(t),v=m.soloVol||.24,op={queda:.45,vibra:d>5?.006:0},ini=quando(base+p),L=dur(p,d)*.92;
      som(ini,L,n,v,m.onda,op);
      if(m.eco)som(ini+3*seg,L,n,v*m.eco,m.onda,op);
      if(dobra)som(ini,L,n-5,v*.5,m.onda,op);
    });
    await pausa();
    cada(m.baixo,(t,p,d)=>{const c=em(p);som(quando(base+p),dur(p,d)*.86,c.raiz+(c.raiz>7?24:36)+ +t,.34,'tri',{queda:.25})});
    if(m.arp)cada(m.arp,(t,p,d)=>{const c=em(p).tons;som(quando(base+p),dur(p,d)*.8,em(p).raiz+(em(p).raiz>7?48:60)+c[t%c.length]+12*Math.floor(t/c.length),m.arpVol,.125,{queda:.8})});
    if(m.ritmo)cada(m.ritmo,(t,p,d)=>{const c=em(p);for(const n of m.quintas?[0,7,12]:c.tons)som(quando(base+p),dur(p,d)*.8,c.raiz+(c.raiz>7?36:48)+(m.quintas?0:12)+n,m.ritmoVol,m.quintas?.5:.25,{queda:.6})});
    await pausa();
    for(const linha of parte.bateria||m.bateria){if(linha.length!==m.passos)throw new Error(id+': bateria fora do compasso');
      for(let p=0;p<total;p++){const c=linha[p%m.passos];if(c!=='.')bater(quando(base+p),c,.5*(m.batVol||1))}}
    base+=total;await pausa();
  }
  if(m.chiado)for(let i=0;i<N;i++){const r=acaso();mix[i]+=r*m.chiado*.5+(Math.abs(r)>.9996?r*.12:0)} // disco de vinil
  if(m.abafar){const k=1-Math.exp(-6.283*m.abafar/TAXA);let a=0,b=0;for(let v=0;v<2;v++)for(let i=0;i<N;i++){a+=(mix[i]-a)*k;b+=(a-b)*k;if(v)mix[i]=b}}
  if(m.sujeira)for(let i=0;i<N;i++)mix[i]=Math.tanh(mix[i]*m.sujeira);
  let s=0;for(const x of mix)s+=x*x;const g=.15/Math.sqrt(s/N); // mesma altura para todas as trilhas
  for(let i=0;i<N;i++){const x=mix[i]*g,a=Math.abs(x);mix[i]=a<.6?x:Math.sign(x)*(.6+.35*Math.tanh((a-.6)/.35))}
  return mix;
}

/* ---------- Tocador ---------- */
const CHAVE='kentai-trilha',valida=id=>LISTA.some(t=>t.id===id);
function criar({contexto}={}){
  let ctx=null,mestre=null,analise=null,atual=null,pedido=0,baixo=false,calada=false,estado={id:'silencio',volume:.5};
  const ouvintes=new Set(),blocos=new Map();
  try{const s=JSON.parse(localStorage.getItem(CHAVE));if(s){if(valida(s.id))estado.id=s.id;if(s.volume>=0&&s.volume<=1)estado.volume=s.volume}}catch{}
  const avisa=()=>{try{localStorage.setItem(CHAVE,JSON.stringify(estado))}catch{}for(const f of ouvintes)f({...estado})};
  const nivel=()=>document.hidden||calada?0:estado.volume**1.6*(baixo?.3:1);
  const ajusta=()=>mestre&&mestre.gain.setTargetAtTime(nivel(),ctx.currentTime,.08);
  function acordar(){
    if(!ctx){ctx=contexto?.()||new (window.AudioContext||window.webkitAudioContext)();
      mestre=ctx.createGain();mestre.gain.value=nivel();analise=ctx.createAnalyser();analise.fftSize=512;mestre.connect(ctx.destination)}
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function solta(){if(!atual)return;const {no,ganho}=atual;atual=null;ganho.gain.cancelScheduledValues(ctx.currentTime);ganho.gain.setTargetAtTime(0,ctx.currentTime,.12);no.stop(ctx.currentTime+.8);no.onended=()=>ganho.disconnect()}
  async function toca(){
    const n=++pedido,id=estado.id;
    if(id==='silencio'){solta();return}
    if(atual?.id===id)return;
    acordar();
    let b=blocos.get(id);
    if(!b){const d=await sintetizar(id);b=ctx.createBuffer(1,d.length,TAXA);b.copyToChannel(d,0);blocos.set(id,b)}
    if(n!==pedido)return; // a pessoa já escolheu outra
    solta();
    const no=ctx.createBufferSource(),ganho=ctx.createGain();no.buffer=b;no.loop=true;ganho.gain.value=0;ganho.gain.setTargetAtTime(1,ctx.currentTime,.12);
    no.connect(ganho);ganho.connect(mestre);ganho.connect(analise);no.start();atual={id,no,ganho};
  }
  const gestos=['pointerup','keydown'];
  const primeiro=()=>{for(const g of gestos)removeEventListener(g,primeiro,true);if(estado.id!=='silencio')falha(toca())};
  const falha=p=>p.catch(e=>console.error('Trilha:',e));
  for(const g of gestos)addEventListener(g,primeiro,true);
  document.addEventListener('visibilitychange',ajusta);

  const api={
    lista:LISTA,
    get id(){return estado.id},
    get analise(){return analise},
    get tocando(){return atual?.id||null},
    tocar(id){if(!valida(id))throw new Error('Trilha desconhecida: '+id);estado.id=id;avisa();return falha(toca())},
    get volume(){return estado.volume},
    set volume(v){estado.volume=Math.min(1,Math.max(0,+v||0));ajusta();avisa()},
    calar(sim){if(calada!==!!sim){calada=!!sim;ajusta()}},
    abaixar(sim){if(baixo!==!!sim){baixo=!!sim;ajusta()}},
    aoMudar(f){ouvintes.add(f);return()=>ouvintes.delete(f)},
    painel(el){
      estilo();const n=++serie,d=document.createElement('div');d.className='tr-painel';
      d.innerHTML=`<fieldset><legend>Trilha sonora</legend>${LISTA.map(t=>`<label><input type="radio" name="tr-${n}" id="tr-${n}-${t.id}" value="${t.id}"><span>${icone(t.id)}${t.nome}</span></label>`).join('')}</fieldset><label class="tr-vol" for="tr-${n}-vol">Volume<input type="range" id="tr-${n}-vol" min="0" max="100" step="5"><output></output></label>`;
      const vol=d.querySelector('[type=range]'),mostra=e=>{for(const r of d.querySelectorAll('[type=radio]'))r.checked=r.value===e.id;vol.value=Math.round(e.volume*100);d.querySelector('output').textContent=vol.value+'%'};
      d.addEventListener('change',e=>{if(e.target.type==='radio')api.tocar(e.target.value)});
      vol.addEventListener('input',()=>{api.volume=vol.value/100});
      d.addEventListener('keydown',e=>e.stopPropagation()); // as setas trocam a trilha sem mover o personagem
      api.aoMudar(mostra);mostra(estado);el.append(d);return d;
    },
    botao(el){
      estilo();const cx=document.createElement('div'),b=document.createElement('button'),p=document.createElement('div');
      cx.className='tr-caixa';b.type='button';b.className='tr-botao';p.className='tr-solto';p.hidden=true;b.setAttribute('aria-expanded','false');
      const nome=e=>{b.innerHTML=icone(e.id)+'<span>Trilha: '+LISTA.find(t=>t.id===e.id).nome+'</span>'};
      const abre=s=>{p.hidden=!s;b.setAttribute('aria-expanded',s);if(!s)return;
        p.style.translate='';p.classList.toggle('tr-baixo',b.getBoundingClientRect().top<innerHeight/2);
        const r=p.getBoundingClientRect();p.style.translate=(r.right>innerWidth-8?innerWidth-8-r.right:r.left<8?8-r.left:0)+'px'};
      b.onclick=()=>abre(p.hidden);
      document.addEventListener('pointerdown',e=>{if(!cx.contains(e.target))abre(false)});
      cx.addEventListener('keydown',e=>{if(e.key==='Escape'&&!p.hidden){abre(false);b.focus()}},true);
      api.painel(p);api.aoMudar(nome);nome(estado);cx.append(b,p);el.append(cx);return b;
    }
  };
  return api;
}

/* ---------- Aparência do painel ---------- */
let serie=0;
const DES={ // ícones de 9x9 pixels
 natal:'....#....|...###...|....#....|...###...|..#####..|...###...|..#####..|.#######.|....#....',
 lofi:'...#.#...|..#.#....|.........|.######..|.######.#|.######.#|.#######.|.######..|########.',
 indie:'....#....|.#..#..#.|..#####..|..#####..|#########|..#####..|..#####..|.#..#..#.|....#....',
 rock:'.....###.|....###..|....##...|...##....|..##.....|.##......|.#.......|#........|.........',
 medieval:'#.#.#.#.#|#########|.#######.|.#######.|.#######.|.##...##.|.##...##.|.##...##.|.##...##.',
 vila:'....#....|...###...|..#####..|.#######.|#########|.#######.|.##...##.|.##...##.|.##...##.',
 aventura:'..#......|..####...|..######.|..####...|..#......|..#......|..#......|..#......|.###.....',
 batalha:'.......##|......###|.....###.|#...###..|##.###...|.####....|..##.....|.####....|##..##...',
 descanso:'.........|.##...##.|####.####|#########|#########|.#######.|..#####..|...###...|....#....',
 silencio:'...#.....|..##.#.#.|####..#..|####.#.#.|####.....|..##.....|...#.....|.........|.........'};
const icone=id=>`<svg viewBox="0 0 9 9" width="18" height="18" aria-hidden="true" shape-rendering="crispEdges" fill="currentColor">${DES[id].split('|').map((l,y)=>[...l].map((c,x)=>c==='#'?`<path d="M${x} ${y}h1v1h-1z"/>`:'').join('')).join('')}</svg>`;
function estilo(){
  if(document.getElementById('tr-estilo'))return;
  const s=document.createElement('style');s.id='tr-estilo';
  s.textContent=`.tr-caixa{position:relative;display:inline-block}
.tr-painel,.tr-botao{--f:var(--tr-fundo,#fff3dc);--t:var(--tr-tinta,#1b2029);--d:var(--tr-destaque,#c8431f);color:var(--t);font:16px/1.3 "Atkinson Hyperlegible",Verdana,sans-serif}
.tr-botao{display:flex;align-items:center;gap:8px;min-height:44px;padding:6px 14px;font-weight:700;background:var(--f);border:2px solid var(--t);border-radius:0;cursor:pointer}
.tr-botao:focus-visible{outline:3px solid #ffb648;outline-offset:2px}
.tr-solto{position:absolute;left:0;bottom:calc(100% + 8px);width:min(320px,calc(100vw - 16px));z-index:30}.tr-solto.tr-baixo{bottom:auto;top:calc(100% + 8px)}.tr-solto[hidden]{display:none}
.tr-painel{background:var(--f);border:2px solid var(--t);padding:12px}
.tr-painel fieldset{border:0;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.tr-painel legend{padding:0;margin:0 0 8px;font-weight:700}
.tr-painel fieldset label{position:relative;cursor:pointer}
.tr-painel [type=radio]{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}
.tr-painel fieldset span{display:flex;align-items:center;gap:10px;min-height:46px;padding:6px 12px;border:2px solid var(--t)}
.tr-painel fieldset label:hover span{background:color-mix(in srgb,var(--t) 9%,transparent)}
.tr-painel [type=radio]:checked+span{background:var(--d);color:#fff;font-weight:700}
.tr-painel [type=radio]:focus-visible+span{outline:3px solid #2f7fd6;outline-offset:1px}
.tr-vol{display:flex;align-items:center;gap:12px;margin-top:10px;min-height:44px;font-weight:700}
.tr-vol input{flex:1;min-width:0;height:44px;margin:0;accent-color:var(--d);cursor:pointer}.tr-vol output{min-width:3.2em;text-align:right;font-weight:400}`;
  document.head.append(s);
}
return{criar,sintetizar,LISTA,TAXA};
})();
if(typeof module!=='undefined')module.exports=Trilha;
