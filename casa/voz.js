/* Voz por proximidade em artefato do Claude, sem WebRTC (bloqueado em artefatos).
   Os pacotes vão pela capacidade "room". Limites da plataforma: 4 KiB por mensagem, ~40 por segundo.
   Cada pessoa falando usa 6,25 mensagens por segundo, de ~1,7 KiB.

   Declaração do artefato: {room:{topics:{voz:"interact"}}, microphone:{}}

   const voz = Voz.criar({
     ouvintes: () => n,                 // quantas pessoas me ouvem agora; 0 = não envia nada
     fonte: peer => ({ganho, lado}),    // ganho 0..1 (use Voz.volume(distancia)), lado -1..1; null = ignora
     aviso: codigo => {},               // 'sem-acesso' | 'canal' | 'desligou'
     falando: peer => {}                // peer null = eu
   });
   reserva: () => bool, lote: pacotes => {}   para quem não tem sala: ~1 s de fala por vez, por outro caminho
   voz.receber(peer, pacotes)                 toca o que veio por esse caminho
   voz.acordar()            no primeiro clique da página (o navegador exige)
   voz.sala(room, nome)     ao entrar em um cômodo; nome em minúsculas, sem acento
   voz.ligar()/desligar()   microfone; ligar() só a partir de um clique, e pode rejeitar
   voz.atualizar()          a cada quadro, para acompanhar a distância
   voz.saiu(peer)           quando a pessoa sai */
const Voz=(()=>{
const TAXA=16000,QUADRO=2560,ALCANCE=7;
const PASSOS=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
const AJ=[-1,-1,-1,-1,2,4,6,8];
const dentro=(v,a,b)=>v<a?a:v>b?b:v;
const avanca=(e,n)=>{const p=PASSOS[e.i];let d=p>>3;if(n&4)d+=p;if(n&2)d+=p>>1;if(n&1)d+=p>>2;e.v=dentro(e.v+(n&8?-d:d),-32768,32767);e.i=dentro(e.i+AJ[n&7],0,88);return e.v};
function codificar(f,ind){ // cada pacote leva o próprio estado: perder um não estraga o próximo
  const e={v:Math.round(dentro(f[0],-1,1)*32767),i:ind},o=new Uint8Array(3+f.length/2);o[0]=e.v&255;o[1]=(e.v>>8)&255;o[2]=e.i;
  for(let k=0;k<f.length;k++){let d=Math.round(dentro(f[k],-1,1)*32767)-e.v,n=0,p=PASSOS[e.i];if(d<0){n=8;d=-d}if(d>=p){n|=4;d-=p}if(d>=p>>1){n|=2;d-=p>>1}if(d>=p>>2)n|=1;avanca(e,n);o[3+(k>>1)]|=k&1?n<<4:n}
  return{o,i:e.i};
}
function decodificar(o){
  const e={v:(o[0]|o[1]<<8)<<16>>16,i:dentro(o[2],0,88)},f=new Float32Array((o.length-3)*2);
  for(let k=0;k<f.length;k++)f[k]=avanca(e,k&1?o[3+(k>>1)]>>4:o[3+(k>>1)]&15)/32768;return f;
}
const b64=o=>btoa(String.fromCharCode(...o)),deB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));


const volume=(d,alcance=ALCANCE)=>dentro(1-(d-1.5)/(alcance-1.5),0,1)**1.5;
function criar({ouvintes,fonte,aviso=()=>{},falando=()=>{},reserva=()=>false,lote=()=>{}}){
  let som=null,canal=null,pedido=0,micro=null;const vozes=new Map();
  function acordar(){try{som=som||new (window.AudioContext||window.webkitAudioContext)();if(som.state!=='running')som.resume().catch(()=>{})}catch{}return som}
  function ouvir(id,bytes,folga=.1,teto=.6){
    if(!som||som.state!=='running')return;
    let v=vozes.get(id);
    if(!v){v={ganho:som.createGain(),lado:som.createStereoPanner(),prox:0};v.ganho.gain.value=0;v.ganho.connect(v.lado).connect(som.destination);vozes.set(id,v)}
    const f=decodificar(bytes),b=som.createBuffer(1,f.length,TAXA),q=som.createBufferSource();b.copyToChannel(f,0);q.buffer=b;q.connect(v.ganho);
    const agora=som.currentTime;if(v.prox>agora+teto)return; // atrasou demais: descarta para não acumular
    if(v.prox<agora)v.prox=agora+folga;
    q.start(v.prox);v.prox+=b.duration;
  }
  function atualizar(){
    if(!som)return;
    for(const [id,v] of vozes){const p=fonte(id);v.alvo=p?p.ganho:0;v.ganho.gain.setTargetAtTime(v.alvo,som.currentTime,.06);if(p)v.lado.pan.setTargetAtTime(dentro(p.lado||0,-.7,.7),som.currentTime,.06)}
  }
  function chegou(m){
    if(m.sameTab||typeof m.data?.a!=='string'||m.data.a.length>4000||!fonte(m.peer))return;
    let o;try{o=deB64(m.data.a)}catch{return}if(o.length<8)return;falando(m.peer);ouvir(m.peer,o);
  }
  function receber(id,l){ // a second of speech at once: a little slack hides the uneven arrival
    if(!Array.isArray(l)||l.length>12||!fonte(id)||!som||som.state!=='running')return;
    const espera=Math.max(0,(vozes.get(id)?.prox||0)-som.currentTime)||.35;
    l.forEach((a,k)=>{if(typeof a!=='string'||a.length>4000)return;let o;try{o=deB64(a)}catch{return}if(o.length<8)return;ouvir(id,o,.35,4);setTimeout(()=>falando(id),(espera+k*QUADRO/TAXA)*1000)});
  }
  async function sala(room,nome){ // um canal por espaço: quem está em outro nem recebe os pacotes
    const n=++pedido;canal?.leave().catch(()=>{});canal=null;if(!room)return;
    try{const c=await room.join('voz-'+nome);if(n!==pedido){c.leave().catch(()=>{});return}canal=c;c.on('voz',chegou,()=>{if(canal===c)canal=null})}
    catch{if(n===pedido)aviso('canal')}
  }
  function desligar(){if(!micro)return;micro.fluxo.getTracks().forEach(t=>t.stop());micro.no.disconnect();micro.fonte.disconnect();micro=null;aviso('desligou')}
  async function ligar(){
    if(micro)return;acordar();
    const fluxo=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    const fonteMic=som.createMediaStreamSource(fluxo),no=som.createScriptProcessor(2048,1,1),acum=new Float32Array(QUADRO),razao=som.sampleRate/TAXA;
    let n=0,soma=0,qt=0,fase=0,ind=0,calado=9,monte=[];const solta=()=>{if(monte.length)lote(monte);monte=[]};
    const envia=()=>{
      let r=0;for(const a of acum)r+=a*a;calado=Math.sqrt(r/QUADRO)>.008?0:calado+1;
      if(calado>3)return solta();falando(null); // silêncio não ocupa a rede
      const rapido=canal&&ouvintes(),lento=reserva();if(!rapido&&!lento)return;
      const c=codificar(acum,ind);ind=c.i;const a=b64(c.o);if(lento){monte.push(a);if(monte.length>=7)solta()}
      if(rapido)canal.emit('voz',{a}).catch(e=>{if(e?.code==='not_permitted'){desligar();aviso('sem-acesso')}});
    };
    no.onaudioprocess=e=>{const x=e.inputBuffer.getChannelData(0);
      for(let k=0;k<x.length;k++){soma+=x[k];qt++;if(++fase>=razao){fase-=razao;acum[n++]=soma/qt;soma=qt=0;if(n===QUADRO){n=0;envia()}}}};
    fonteMic.connect(no);no.connect(som.destination);micro={fluxo,fonte:fonteMic,no};fluxo.getTracks()[0].onended=desligar;
  }
  return{acordar,ouvir,receber,atualizar,sala,ligar,desligar,vozes,get ligado(){return!!micro},get som(){return som},saiu(id){const v=vozes.get(id);if(v){v.lado.disconnect();vozes.delete(id)}}};
}
return{criar,volume,codificar,decodificar,TAXA,QUADRO,ALCANCE};
})();
