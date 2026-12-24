/* Ferramentas dos lugares com som e tela ao vivo (cinema, karaokê e balada). Depende de casa.js e trilha.js.

   AoVivo.escreve(r, texto, x, y, cor, escala)   letras de pixel 5x7, com acentos; r(x, y, w, h, cor)
   AoVivo.largura(texto, escala)
   AoVivo.linhas(texto, larguraMaxima, escala)   quebra em linhas
   AoVivo.vivo(item, z)                          item cujo desenho muda o tempo todo: item.pintar(p, g, t) roda em AoVivo.pintar
   AoVivo.pintar(itens, t)                       repinta os itens vivos (t em ms); chame só com a pessoa no lugar
   AoVivo.ilha(n, itens), AoVivo.cercas(n, paredes)   leva coordenadas da ilha para a grade comum
   AoVivo.boneco(ritmo), barra(botoes), perto(J, titulo, tela) e repete(), olha(J, x, y, z, quanto): ver cada um
   AoVivo.tocador(() => audioContext)            música presa ao relógio: quem chega depois entra no mesmo ponto
   AoVivo.tempo(partitura)                       duração em segundos */
const AoVivo=(()=>{
/* 5x7, uma coluna por par hexadecimal, bit 0 em cima; o bit 7 desce abaixo da linha */
const F={A:'7E1111117E',B:'7F49494936',C:'3E41414122',D:'7F4141413E',E:'7F49494941',F:'7F09090901',G:'3E41495932',H:'7F0808087F',I:'417F41',J:'2040413F01',K:'7F08142241',L:'7F40404040',M:'7F020C027F',N:'7F0408107F',O:'3E4141413E',P:'7F09090906',Q:'3E4151215E',R:'7F09192946',S:'2649494932',T:'01017F0101',U:'3F4040403F',V:'1F2040201F',W:'3F4038403F',X:'6314081463',Y:'0304780403',Z:'6151494543',
a:'2054545478',b:'7F48444438',c:'3844444428',d:'384444487F',e:'3854545418',f:'087E0902',g:'18A4A4A47C',h:'7F08040478',i:'447D40',j:'80847D',k:'7F102844',l:'417F40',m:'7C04780478',n:'7C08040478',o:'3844444438',p:'FC24242418',q:'18242424FC',r:'7C08040408',s:'4854545424',t:'043F4420',u:'3C4040207C',v:'1C2040201C',w:'3C4030403C',x:'4428102844',y:'1CA0A0A07C',z:'4464544C44',
0:'3E5149453E',1:'427F40',2:'4261514946',3:'2141454B31',4:'1814127F10',5:'2745454539',6:'3C4A494930',7:'0171090503',8:'3649494936',9:'064949291E',
'!':'5F','.':'60',',':'8060','?':'0201510906',':':'36','-':'080808',"'":'03','"':'030003','(':'1C2241',')':'41221C','…':'600060006000','/':'6010080403','+':'08083E0808','♥':'0E1F3E1F0E','%':'6313086463'};
const SEM={'í':'407C40','ì':'407C40'},MARCA={'\u0301':[[2,-1],[3,-2]],'\u0300':[[2,-1],[1,-2]],'\u0302':[[1,-1],[2,-2],[3,-1]],'\u0303':[[0,-1],[1,-2],[2,-2],[3,-1],[4,-2]],'\u0308':[[1,-2],[3,-2]]};
const cache=new Map();
function letra(c){
  if(cache.has(c))return cache.get(c);
  const [b,...m]=c.normalize('NFD'),h=(m.length&&SEM[c])||F[b],pts=[];let w=3;
  if(h){w=h.length/2;for(let i=0;i<w;i++){const v=parseInt(h.substr(i*2,2),16);for(let j=0;j<8;j++)if(v>>j&1)pts.push([i,j])}
    const up=b!==b.toLowerCase()?-1:1; // minúsculas começam duas linhas abaixo
    for(const k of m){if(k==='\u0327'){pts.push([2,7],[1,8],[2,8]);continue}for(const [x,y] of MARCA[k]||[])pts.push([x+(w<4?-1:0),y+up])}}
  const o={w,pts};cache.set(c,o);return o;
}
const chars=t=>[...String(t).normalize('NFC')];
const largura=(t,s=1)=>chars(t).reduce((a,c)=>a+letra(c).w+1,-1)*s;
function escreve(r,t,x,y,cor,s=1){for(const c of chars(t)){const l=letra(c);for(const [a,b] of l.pts)r(x+a*s,y+b*s,s,s,cor);x+=(l.w+1)*s}return x}
function linhas(t,max,s=1,s2){const out=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(l&&largura(n,s)>max){out.push(l);l=p}else l=n}if(l)out.push(l);if(out.length===2&&!s2)for(let m=max-8;m>max/2;m-=6){const b=linhas(t,m,s,1);if(b.length>2)break;out.splice(0,2,...b)}return out}
const centro=(r,t,cx,y,cor,s=1,sombra)=>{const x=Math.round(cx-largura(t,s)/2);if(sombra)escreve(r,t,x+s,y+s,sombra,s);escreve(r,t,x,y,cor,s)};

// na parede da esquerda (ax X) a arte corre ao contrário: isto desenha uma placa em [x, x + w) para ser lida da sala
const placa=(r,x,w)=>(a,b,c,d,k)=>r(2*x+w-a-c,b,c,d,k);

/* ---------- itens que se mexem ---------- */
// fp = [x, y, z, largura, fundo, altura] em ladrilhos e pixels. O tamanho da tela do sprite sai de item.caixa(p), que
// cobre tudo o que pintar() pode usar; o motor guarda esse canvas e aqui só trocamos o que está nele.
function vivo(I,P,id,x,y,w,d,fp,caixa,pintar,o={}){const it=I(id,x,y,w,d,()=>[P(fp,caixa)],o);it.pintar=pintar;return it}
function pintar(itens,t){
  for(const it of itens){
    if(!it.pintar)continue;const s=Casa.itemSprites(it,false,0)[0],g=s.img.getContext('2d');
    if(it.passo){const k=Math.floor(t/it.passo);if(k===it.ultimo)continue;it.ultimo=k}
    g.clearRect(0,0,s.img.width,s.img.height);it.pintar(new Casa.Pen(s.img,-s.dx,-s.dy),g,t);
  }
}

// peças escritas em coordenadas da ilha, levadas para o lugar delas na grade comum
const ilha=(n,l)=>{const D=n*Casa.UP,m=([x,...r])=>[x+D,...r];return l.map(i=>Object.assign(i,{x:i.x+D},i.seats&&{seats:i.seats.map(s=>({...s,x:s.x+D}))},i.use&&{use:i.use.map(m)}))};
const cercas=(n,l)=>{const D=n*Casa.UP;return l.map(w=>w.ax==='Y'?{...w,a:w.a+D,b:w.b+D,doors:w.doors?.map(t=>t+D)}:{...w,c:w.c+D})};

/* ---------- pessoas e botões ---------- */
// quem está parado canta (pose 'canta') ou dança (nome de Avatar.DANCES) no tempo da música. ritmo() = {bpm, t0}
const boneco=ritmo=>(g,p,como,J)=>{
  if(p.pose==='canta'){Avatar.draw(g,p.look,{...como,gesture:'canta'});return true}
  if(!Avatar.DANCES.includes(p.pose)||p.seat&&p.pose!=='palmas')return false;
  const {bpm,t0}=ritmo(),d=Avatar.dance(p.pose,Math.max(0,Date.now()-t0),J.calmo?bpm/4:bpm);
  Avatar.draw(g,p.look,p.seat?{...como,gesture:d.gesture}:{x:0,y:0,...d});return true;
};
// fila de botões do lugar, acima do chat, para quem joga por toque ou mouse. botoes: [[nome, função(botão), ligado?]]
let fila=null;
function barra(botoes,rotulo='Ações do lugar'){
  if(!botoes?.length){fila?.remove();fila=null;return}
  if(!document.getElementById('aovivo-css')){const c=document.createElement('style');c.id='aovivo-css';c.textContent='#aovivo-barra{position:fixed;left:50%;bottom:calc(72px + env(safe-area-inset-bottom));transform:translateX(-50%);display:flex;gap:6px;max-width:min(720px,calc(100% - 180px));overflow-x:auto;scrollbar-width:none;z-index:1}#aovivo-barra button{flex:none;min-height:44px;padding:0 12px}#aovivo-barra [aria-pressed=true]{background:var(--ink);color:var(--stone)}@media(max-width:620px){#aovivo-barra{left:10px;transform:none;max-width:calc(100% - 116px)}}@media(max-height:520px) and (min-width:621px){#aovivo-barra{left:auto;right:76px;transform:none;bottom:16px;max-width:calc(50% - 130px)}}body.capa #aovivo-barra{visibility:hidden}';document.head.append(c)}
  if(!fila){fila=document.createElement('div');fila.id='aovivo-barra';fila.setAttribute('role','group');document.body.append(fila)}
  fila.setAttribute('aria-label',rotulo);
  const foco=[...fila.children].indexOf(document.activeElement);
  fila.replaceChildren(...botoes.map(([n,f,v])=>{const b=document.createElement('button');b.type='button';b.textContent=n;if(v!==undefined)b.setAttribute('aria-pressed',!!v);b.onclick=()=>{f(b);document.getElementById('palco')?.focus({preventScroll:true})};return b}));
  if(foco>=0)fila.children[foco]?.focus();
}
// a mesma tela do lugar, reta e grande, com a conversa ainda à mão. Devolve {pinta()} para repetir o desenho
let grande=null;
function perto(J,titulo,tela){
  const c=document.createElement('canvas');c.width=tela.width;c.height=tela.height;
  Object.assign(c.style,{width:`min(100%,calc((100dvh - 250px)*${tela.width/tela.height}))`,imageRendering:'pixelated',display:'block',margin:'0 auto'});
  c.setAttribute('role','img');c.setAttribute('aria-label',titulo);J.quadro(titulo,c,{aoFechar:()=>{if(grande?.c===c)grande=null}});grande={c,tela};repete();
}
const repete=()=>grande?.c.getContext('2d').drawImage(grande.tela,0,0);
// a câmera sobe para (x, y, z) sem perder a pessoa de vista; quanto = 0 a 1
const olha=(J,x,y,z,quanto)=>{const [a,b]=J.tela(x,y,z),[c,d]=J.tela(J.x+.5,J.y+.5,20),v=J.vista,m=(q,l)=>Math.max(-l,Math.min(l,q*quanto));return[m(a-c,v.w*.36),m(b-d,v.h*.36)]};

/* ---------- música presa ao relógio ---------- */
function tempo(m){return m.forma.split(' ').reduce((a,f)=>a+m.partes[f[0]].acordes.split(' ').length,0)*m.passos*15/m.bpm}
// o volume da trilha vale também aqui: 50% é o normal, 0 é mudo
const nivel=()=>Math.min(1.5,((Trilha.atual?.volume??.5)/.5)**1.6);
function tocador(som){
  let fonte=null,ganho=null,anal=null,chave='',vez=0;const prontas=new Map(),dados=new Uint8Array(64);
  const parar=()=>{if(!fonte)return;const f=fonte,g=ganho,c=som();fonte=ganho=null;g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(0,c.currentTime,.07);f.stop(c.currentTime+.4);f.onended=()=>g.disconnect()};
  async function comecar(f,n){
    const c=som();
    if(!prontas.has(f.id))prontas.set(f.id,Trilha.sintetizar(f.partitura).then(d=>{const b=c.createBuffer(1,d.length,Trilha.TAXA);b.copyToChannel(d,0);return b}));
    let b;try{b=await prontas.get(f.id)}catch(e){prontas.delete(f.id);console.error('Música:',e);return}
    if(n!==vez)return;
    const s=(Date.now()-f.t0)/1000;if(!f.laco&&s>=b.duration)return;
    if(!anal){anal=c.createAnalyser();anal.fftSize=128}
    fonte=c.createBufferSource();ganho=c.createGain();fonte.buffer=b;fonte.loop=!!f.laco;ganho.gain.value=0;fonte.connect(ganho);ganho.connect(c.destination);ganho.connect(anal);
    s<0?fonte.start(c.currentTime-s,0):fonte.start(0,s%b.duration);
  }
  return{
    // a cada quadro. faixa: null ou {id, partitura, t0: Date.now() do começo, laco, volume}
    passo(faixa){
      const c=som();if(!c||c.state!=='running')return;
      const k=faixa?faixa.id+'@'+faixa.t0:'';
      if(k!==chave){parar();chave=k;vez++;if(faixa)comecar(faixa,vez)}
      if(ganho&&faixa)ganho.gain.setTargetAtTime(document.hidden?0:(faixa.volume??1)*nivel(),c.currentTime,.1);
    },
    parar(){parar();chave='';vez++},
    get tocando(){return!!fonte},
    batida(){if(!anal||!fonte)return 0;anal.getByteFrequencyData(dados);return(dados[0]+dados[1])/510}
  };
}
return{placa,ilha,cercas,boneco,barra,perto,repete,olha,escreve,largura,linhas,centro,vivo,pintar,tocador,tempo};
})();
if(typeof window!=='undefined')window.AoVivo=AoVivo;
