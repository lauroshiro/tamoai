/* Karaokê do tamoAI (ilha 25): três músicas originais, com a letra marcada sílaba por sílaba na tela do palco.
   A vez de cantar é um estado que todos veem: {m: música, p: quem canta, t0: começo, v: versos cantados no fim}.
   Quem canta ouve a música na hora; os outros ouvem meio segundo depois, que é o atraso da voz, e assim os dois combinam.
   Usa aovivo.js e trilha.js. */

/* ---------- músicas. Na letra: "-" separa sílabas, "_" junta duas palavras em uma nota, "=" aparece como hífen ---------- */
const musicasDoKaraoke=E=>{
const rep=(s,n)=>Array(n).fill(s).join(' ');
const MUSICAS=[
 {id:'tamo',nome:'Tamo Aí',jeito:'animada',cor:['#4a1f52','#2a1240','#ffd166'],
  letra:{V:'Quem tá a-í a-tra-ves-san-do_a ru-a / Traz ca-fé que_a noi-te_é to-da tu-a / Dei-xa_a Lu-a_em ci-ma do te-lha-do / Que_ho-je_o bair-ro vai dan-çar do la-do',
   R:'Ta-mo_a-í, ta-mo_a-í! / Quem che-gar é de ca-sa, po-de vir! / Ta-mo_a-í, ta-mo_a-í! / E nin-guém tem ho-ra pra dor-mir',
   W:'Tem pi-po-ca, tem dan-ça_e tem a-bra-ço / Lar-ga_o sa-pa-to_e per-de_o com-pas-so / Vem de ô-ni-bus, de car-ro_ou a pé / Que_a por-ta_a-ber-ta diz quem a gen-te_é'},
  p:{bpm:108,onda:.25,eco:.22,soloVol:.2,baixo:'0.2 0.2 7.2 0.2 12.2 0.2 7.2 5.2',arp:'0.2 2.2 1.2 2.2 3.2 2.2 1.2 2.2',arpVol:.09,ritmo:'-.4 x.2 -.2 -.4 x.2 x.2',ritmoVol:.05,batVol:.7,
   bateria:['k.....k.k.......','....s.......s...','h.h.h.h.h.h.h.o.'],
   I:['C G','-.16 -.16'],
   V:['C Am F G C Am F G','e4.2 g4.2 g4.2 c5.4 g4.2 a4.2 g4.2 c4.4 d4.2 e4.4 c4.2 -.4 a4.4 a4.2 c5.4 a4.2 a4.4 g4.4 b4.2 g4.2 d5.4 b4.4 g4.4 g4.2 c5.4 g4.2 e4.4 e4.2 e4.2 a4.4 c5.4 a4.4 a4.2 a4.2 c5.4 a4.2 a4.2 a4.4 b4.4 b4.2 d5.4 b4.4 -.2'],
   R:['F G Em Am F G C C','c5.4 c5.4 f5.8 b4.4 b4.4 d5.8 b4.2 b4.2 e5.4 b4.2 g4.2 b4.4 a4.4 c5.2 b4.2 a4.8 c5.4 c5.4 f5.8 b4.4 b4.4 d5.8 c5.2 c5.2 e5.4 d5.2 e5.4 d5.2 c5.4 d5.4 c5.8']}},
 {id:'wifi',nome:'Saudade do Wi-Fi',jeito:'romântica',cor:['#1f3a63','#141d3d','#ff9ec4'],
  letra:{V:'Vo-cê foi em-bo-ra nu-ma ter-ça=-fei-ra / Le-vou o si-nal e_a ca-fe-tei-ra / Eu su-bi no mu-ro, fui a-té_a pra-ci-nha / Mas só_a-chei a re-de da vi-zi-nha',
   R:'Ai, que sau-da-de do wi=-fi! / U-ma bar-ri-nha só e ca-í / Vol-ta, meu bem, com_a se-nha no-va / Que_o co-ra-ção não sai do lu-gar',
   W:'O ví-de-o pa-rou na me-lhor das ce-nas / E_eu fi-quei gi-ran-do nos pro-ble-mas / Des-li-guei da to-ma-da, con-tei a-té dez / Li-guei, e_o a-mor ca-iu ou-tra vez'},
  p:{bpm:84,onda:'tri',eco:.3,soloVol:.36,baixo:'0.6 0.2 7.4 0.4',arp:'0.2 1.2 2.2 3.2 4.2 3.2 2.2 1.2',arpVol:.1,batVol:.55,
   bateria:['k.......k.k.....','....s.......s...','h.h.h.h.h.h.h.h.'],
   I:['G D','-.16 -.16'],
   V:['G Em C D G Em C D','d4.2 d4.2 g4.4 g4.2 b4.4 a4.2 g4.2 g4.2 e4.4 g4.2 b4.4 a4.2 g4.2 c5.4 g4.2 g4.2 e5.4 d5.2 a4.2 a4.2 d5.4 a4.4 -.4 d4.2 d4.2 g4.4 g4.2 b4.4 a4.2 g4.2 g4.2 e4.4 g4.2 b4.4 a4.2 g4.2 c5.4 g4.2 g4.2 e5.4 d5.2 a4.2 a4.2 d5.4 a4.4 -.4'],
   R:['C D G Em C D G G','e5.8 d5.2 c5.2 e5.4 d5.4 a4.2 d5.4 f#5.4 -.2 b4.2 b4.2 d5.4 d5.2 b4.2 g4.4 g4.4 b4.4 e5.8 e5.4 c5.2 d5.2 e5.8 d5.2 f#5.4 d5.2 a4.4 d5.4 b4.2 b4.2 d5.4 g5.8 f#5.2 e5.4 d5.2 b4.4 g4.4']}},
 {id:'lani',nome:'Vem, Lani!',jeito:'para pular',cor:['#1f5a4a','#123329','#ffe27a'],
  letra:{V:'Lá vem e-la cor-ren-do pe-lo quin-tal / Com_a bo-li-nha na bo-ca, que_a-ni-mal! / O-re-lha_ao ven-to, ra-bo fei-to_hé-li-ce / Quem vê de lon-ge já fi-ca fe-liz',
   R:'Vem, La-ni! Vem, La-ni! / Traz a bo-la pra mim! / Vem, La-ni! Vem, La-ni! / Que_a brin-ca-dei-ra não tem fim',
   W:'Ca-va_um bu-ra-co no mei-o do jar-dim / Guar-da_um te-sou-ro, um os-so pra mim / Quan-do_a noi-te vem, dor-me no ta-pe-te / So-nhan-do com pão e com sor-ve-te'},
  p:{bpm:126,onda:.5,eco:.18,soloVol:.17,baixo:'0.4 7.4 0.4 7.4',arp:'-.2 1.2 -.2 2.2 -.2 1.2 -.2 2.2',arpVol:.12,batVol:.7,
   bateria:['k...k...k...k...','....s.......s...','..h...h...h...h.'],
   I:['F C','-.16 -.16'],
   V:['F C Dm A# F C Dm A#',rep('f4.2 a4.2 c5.4 a4.2 a4.2 c5.4 c5.2 g4.2 g4.2 c5.2 e5.4 -.4 d5.2 f5.2 f5.4 d5.2 d5.2 f5.4 d5.2 a#4.2 d5.4 f5.4 -.4',2)],
   R:['A# C F Dm A# C F F','d5.6 f5.6 d5.4 e5.6 g5.6 e5.4 f5.4 e5.2 f5.4 c5.2 a4.4 d5.12 -.4 d5.6 f5.6 d5.4 e5.6 g5.6 e5.4 a4.2 c5.2 c5.2 f5.4 e5.2 d5.4 c5.4 f5.8 -.4']}}
];
// partitura completa e, para cada verso, as sílabas com o segundo em que cada uma começa e termina
for(const m of MUSICAS){
  const {I,V,R,...p}=m.p,parte=([acordes,solo])=>({acordes,solo});
  m.partitura={nome:m.nome,passos:16,...p,partes:{I:{...parte(I)},V:parte(V),R:parte(R),W:parte(V)},forma:'I V R W R'};
  m.dur=E.tempo(m.partitura);m.versos=[];const seg=15/p.bpm;let em=0;
  for(const f of m.partitura.forma.split(' ')){
    const pt=m.partitura.partes[f],notas=[];let q=em;for(const n of pt.solo.split(' ')){const [t,d]=n.split('.');if(t!=='-')notas.push([q*seg,(q+ +d)*seg]);q+=+d}
    if(m.letra[f]){let k=0;for(const l of m.letra[f].split(' / ')){const s=l.split(' ').flatMap(w=>w.split('-').map((x,i,a)=>({x:x.replaceAll('_',' ').replaceAll('=','-'),fim:i===a.length-1})));
      s.forEach(o=>{const n=notas[k++];o.a=n?.[0];o.b=n?.[1]});m.versos.push({s,a:s[0].a,b:s.at(-1).b})}
      m.erro=(m.erro||'')+(k===notas.length?'':` ${f}: ${k} sílabas para ${notas.length} notas.`)}
    em=q;
  }
}
return MUSICAS;
};

function salaDeKaraoke(E){
const M=musicasDoKaraoke(E),{I,P,CHAIR,plant,C,INK}=Casa.kit,N=25,H=110,ATRASO=450,PLACA=9000;
const PALCO=[5,2,19,7],noPalco=(x,y)=>x>PALCO[0]-.6&&x<PALCO[2]-.4&&y>PALCO[1]-.6&&y<PALCO[3]-.4;

/* ---------- a tela da letra ---------- */
const LT=224,AT=78,tela=Casa.cv(LT,AT),tg=tela.getContext('2d'),r=(x,y,w,h,c)=>{tg.fillStyle=c;tg.fillRect(Math.round(x),Math.round(y),w,h)};
// quebra o verso em linhas sem partir palavra e devolve o lugar de cada sílaba
function arruma(v,esc){
  if(v.arr)return v.arr;const pal=[];let w=[];for(const s of v.s){w.push(s);if(s.fim){pal.push(w);w=[]}}
  const larg=l=>E.largura(l.map(p=>p.map(s=>s.x).join('')).join(' '),esc),max=LT-16;let ls=[[]];
  for(const p of pal){if(larg([...ls.at(-1),p])>max)ls.push([]);ls.at(-1).push(p)}
  if(ls.length===2){let melhor=null;for(let i=1;i<pal.length;i++){const a=larg(pal.slice(0,i)),b=larg(pal.slice(i)),k=Math.max(a,b);if(k<=max&&(!melhor||k<melhor[0]))melhor=[k,i]}if(melhor)ls=[pal.slice(0,melhor[1]),pal.slice(melhor[1])]}
  return v.arr=ls.map(l=>({l,x:Math.round((LT-larg(l))/2)}));
}
function fundo(m,t){const [a,b,c]=m.cor;r(0,0,LT,AT,b);for(let i=0;i<7;i++)r(0,AT-8-i*8,LT,8-i,i%2?a:b);
  const n=Math.floor(t*m.partitura.bpm/60);for(let i=0;i<14;i++){const h=2+((n*7+i*5)%6);r(8+i*15,AT-2-h,11,h,i%2?a:c+'66')}}
function letra(m,t,quem){
  fundo(m,t);const v=m.versos,i=v.findIndex(q=>t<q.b+.25);
  if(i<0){E.centro(r,m.nome,LT/2,30,'#fff6e0',2,'#00000088');return}
  const q=v[i],falta=q.a-t;
  if(t<v[0].a-3.2){E.centro(r,m.nome,LT/2,14,m.cor[2],2,'#00000088');E.centro(r,'com '+quem,LT/2,36,'#fff6e0',1);return pontos(m,falta)}
  const ls=arruma(q,2);let y=ls.length>1?8:18;
  for(const {l,x} of ls){let X=x;for(const p of l){for(const s of p){const on=t>=s.a,agora=on&&t<s.b;E.escreve(r,s.x,X+2,y+2,'#00000088',2);X=E.escreve(r,s.x,X,y-(agora?1:0),on?m.cor[2]:'#fff6e0',2)}X+=(E.largura('a a')-E.largura('aa'))*2}y+=20}
  if(falta>.9)pontos(m,falta);else if(v[i+1])E.centro(r,v[i+1].s.map(s=>s.x+(s.fim?' ':'')).join('').trim(),LT/2,56,'#b9a9d6',1);
}
const pontos=(m,f)=>{for(let k=0;k<3;k++)r(LT/2-19+k*14,56,8,8,f>(3-k)*.8?m.cor[2]:'#00000066')};
function descanso(t){
  r(0,0,LT,AT,'#241338');for(let i=0;i<40;i++)r((i*53)%LT,(i*37)%AT,1,1,(i+Math.floor(t*2))%6?'#5a3a7a':'#ffe27a');
  E.centro(r,'Karaokê',LT/2,8,'#ff9ec4',3,'#5c1f5a');const m=M[Math.floor(t/4)%M.length];
  E.centro(r,'O palco é de quem chegar',LT/2,40,'#fff6e0',1);E.centro(r,m.nome+' ('+m.jeito+')',LT/2,56,'#8fe0d0',1);
}
function placa(m,quem,v,t){fundo(m,t);E.centro(r,'Palmas para',LT/2,10,'#fff6e0',1);E.centro(r,quem,LT/2,24,m.cor[2],2,'#00000088');
  E.centro(r,v<0?'Que presença de palco!':`${v} de ${m.versos.length} versos cantados`,LT/2,50,'#fff6e0',1)}

/* ---------- sala ---------- */
const face=(q,w,h)=>{q(0,0,w,h,'#2c1b45');for(let x=0;x<w;x+=24)for(let y=6;y<h-20;y+=12)q(x+(y%24?12:0),y,2,2,'#3f2a60');
  q(0,h-18,w,18,'#1d1233');q(0,h-19,w,1,'#d9478a');q(0,0,w,3,'#8d6bd0');
  const a=48;q(a-4,8,232,90,'#140c24');q(a-6,6,236,3,'#d9478a');q(a-6,96,236,3,'#2f9c95');q(a-6,6,3,93,'#d9478a');q(a+227,6,3,93,'#2f9c95')};
const lado=(q,w,h)=>{q(0,0,w,h,'#33204e');for(let x=0;x<w;x+=24)for(let y=6;y<h-20;y+=12)q(x+(y%24?12:0),y,2,2,'#46306a');q(0,h-18,w,18,'#1d1233');q(0,h-19,w,1,'#2f9c95');q(0,0,w,3,'#a182e0');
  q(150,24,66,24,'#140c24');q(149,23,68,1,'#ff9ec4');q(149,48,68,1,'#ff9ec4');const L=E.placa(q,150,66);E.centro(L,'TODO MUNDO',183,27,'#ff9ec4');E.centro(L,'CANTA BEM',183,37,'#8fe0d0')
  ;[[40,'#ffd166'],[80,'#8fe0d0']].forEach(([x,c])=>{for(let i=0;i<44;i++){const l=Math.round(Math.sqrt(484-(i-22)**2));q(x+22-l,26+i,l*2,1,i%4===1?'#2b2b38':'#14141c')}q(x+15,41,14,14,c);q(x+21,47,2,2,'#14141c')})};
const oTelao=E.vivo(I,P,'krTela',5,2,15,1,[.2,.01,16,14.4,.05,96],p=>p.quad([[.5,.06,18],[14.5,.06,18],[14.5,.06,96],[.5,.06,96]],'#140c24'),p=>p.decal([.5,.06,96],'y',tela),
  {label:'Telão',verb:'Ver de perto',semAndar:true,acoes:J=>[['Ver de perto',()=>E.perto(J,'Karaokê',tela)]],noSolid:true,noShadow:true,use:[[12,3,'ny']]});
const micro=I('krMic',12,5,1,1,()=>[P([.35,.35,0,.3,.3,36],p=>{p.cyl(.5,.5,0,5,2,'#23262e','#4b5165');p.cyl(.5,.5,2,1,26,'#9aa0b0');const [x,y]=p.pt(.5,.5,30);p.px(x-3,y-7,7,7,INK);p.px(x-2,y-6,5,5,'#c9ccd2');p.px(x-1,y-5,1,1,'#ffffff');p.px(x-2,y-1,5,1,C.gold)})],
  {label:'Microfone',verb:'Cantar',acoes:J=>[['Escolher a música',()=>escolhe(J)]],soft:true,use:[[12,4,'py']]});
const caixa=(id,x,y)=>I(id,x,y,1,1,()=>[P([.08,.1,0,.84,.8,44],p=>{p.box(.08,.1,0,.84,.8,42,'#1d2130','#3a4058');[[12,8],[30,5]].forEach(([z,k])=>{for(let a=-k;a<=k;a++){const l=Math.round(Math.sqrt(k*k-a*a)),[X,Y]=p.pt(.5+a/16*.9,.91,z);p.px(X,Y-l,1,l*2,Math.abs(a)<2?'#6d7488':'#0f1118')}})})],{label:'Caixa de som'});
const mesa=(id,x,y,c)=>I(id,x,y,1,1,()=>[P([.12,.12,0,.76,.76,26],p=>{p.cyl(.5,.5,0,5,2,C.gold);p.cyl(.5,.5,2,1,14,C.gold);p.cyl(.5,.5,16,11,2,c,'#fff1c4');const [a,b]=p.pt(.5,.5,18);p.px(a-3,b-7,3,7,'#d9478a');p.px(a-3,b-8,3,2,'#ffd9e8');p.px(a+2,b-5,3,5,'#8fe0d0')})],{label:'Mesinha'});
const bar=I('krBar',4,10,1,4,()=>[P([.05,.05,0,.9,3.9,32],p=>{p.box(.05,.05,0,.9,3.9,17,'#5b2a72');for(let i=0;i<8;i++)p.quad([[.96,.15+i*.47,3],[.96,.45+i*.47,3],[.96,.45+i*.47,14],[.96,.15+i*.47,14]],i%2?'#d9478a':'#2f9c95');p.box(0,0,17,1,4,2,'#e9d6f7','#fffaf0');
  [['#c4362f',.5],['#8fd3e0',1],['#6b4a32',1.5]].forEach(([k,y])=>{p.box(.35,y,19,.22,.22,9,k);p.box(.33,y-.02,28,.26,.26,1,'#fffaf0')});p.box(.3,2.6,19,.4,.7,3,'#fffaf0');p.box(.34,2.7,22,.3,.5,4,'#f6cf5b')})],
  {label:'Barzinho',verb:'Pedir',loja:[{nome:'Refrigerante',preco:3,tipo:'refri',frase:'Solta a voz!'},{nome:'Água de coco',preco:4,tipo:'coco',frase:'A garganta agradece.'},{nome:'Batata frita',preco:6,tipo:'batata',frase:'Porção para dividir.'},{nome:'Milkshake',preco:7,tipo:'milkshake',frase:'Cremoso.'}],use:[10,11,12,13].map(y=>[5,y,'nx'])});
const cads=[[8,10],[12,10],[16,10],[10,13],[14,13]].flatMap(([x,y],i)=>{const c=['#d9478a','#2f9c95','#8d6bd0','#ffb13c','#d9478a'][i];return[mesa('krMesa'+i,x,y,c),CHAIR('krCa'+i,x-1,y,'px',c),CHAIR('krCb'+i,x+1,y,'nx',c),CHAIR('krCc'+i,x,y+1,'ny',c)]});
const itens=E.ilha(N,[oTelao,micro,caixa('krCx1',5,6),caixa('krCx2',18,6),bar,...cads,I('krVaso',20,2,1,1,()=>plant('#d9478a',true)),
  I('saidaKaraoke',11,16,2,1,()=>[P([.1,.15,0,1.8,.7,1],p=>{p.flat(.1,.15,1.8,.75,1,'#140c24');p.flat(.2,.24,1.6,.57,1,'#d9478a')})],{label:'Saída para a rua',saida:true,use:[[11,16,'py'],[12,16,'py']]})]);
const chao=(x,y)=>{const f=(v,m=1)=>((v%m)+m)%m;
  if(x>=PALCO[0]&&x<PALCO[2]&&y<PALCO[3]){if(y>PALCO[3]-.35)return y>PALCO[3]-.12?'#140c24':f(x,.75)<.3?'#ffe9a8':'#8a5a3a';if(x<PALCO[0]+.12||x>PALCO[2]-.12)return C.gold;return f(x*2)<.07||f(y+Math.floor(x*2)*.37,2.2)<.04?'#7a4a34':Math.floor(x*2)%2?'#a8683f':'#b07246'}
  const u=Math.floor(x*2)+Math.floor(y*2);return x>10.9&&x<13.1&&y>7?(x<11.02||x>12.98?'#d9478a':'#4b2560'):f(x*2)<.05||f(y*2)<.05?'#2a1a42':u%2?'#3a2657':'#412c60'};

/* ---------- a vez de cantar ---------- */
let som=null,parado=null,ultima='',folha=null,marcas=null,liguei=false,palmas=0;
const nomeDe=(J,p)=>p===eu(J)?J.eu.name:J.outros().find(o=>o.id===p)?.nome,eu=J=>J.meuId||'eu';
// devolve a vez que está valendo: quem canta precisa estar aqui
function vez(J){
  const v=J.estado('krVez');if(!v||typeof v!=='object')return null;const quem=nomeDe(J,v.p),m=M[v.m];
  if(quem===undefined)return null;const minha=v.p===eu(J),t=(Date.now()-v.t0-(minha?0:ATRASO))/1000;
  if(v.f)return Date.now()-v.f<PLACA?{...v,m,quem,minha,t,acabou:true}:null;
  return t<m.dur+4?{...v,m,quem,minha,t}:null;
}
function escolhe(J){
  const v=vez(J);if(v&&!v.acabou)return J.diz(v.minha?'Você já está cantando!':v.quem+' está no palco. Bata palmas enquanto espera.');
  const d=document.createElement('div'),p=document.createElement('p'),l=document.createElement('label'),c=document.createElement('input');
  p.textContent='A letra aparece no telão e acende na hora de cantar.';c.type='checkbox';c.checked=true;Object.assign(c.style,{width:'22px',height:'22px',flex:'none'});l.append(c,' Ligar meu microfone: a sala inteira vai ouvir');Object.assign(l.style,{display:'flex',gap:'10px',alignItems:'center',margin:'12px 0',minHeight:'44px'});
  const g=document.createElement('div');Object.assign(g.style,{display:'grid',gap:'8px'});
  M.forEach((m,i)=>{const b=document.createElement('button');b.type='button';b.textContent=`${m.nome} (${m.jeito}, ${Math.floor(m.dur/60)}:${String(Math.round(m.dur%60)).padStart(2,'0')})`;b.style.minHeight='48px';b.onclick=()=>{const mic=c.checked;fecha();J.vai(12,4,()=>canta(J,i,mic))};g.append(b)});
  d.append(p,l,g);const fecha=J.painel('O que vai ser?',d);
}
function canta(J,m,mic){
  const v=vez(J);if(v&&!v.acabou&&!v.minha)return J.diz(v.quem+' chegou primeiro. Você é o próximo!');
  J.dir('sw');J.pose('canta');marcas=M[m].versos.map(()=>[0,0]);liguei=mic&&!J.microfone.ligado;if(liguei)J.microfone.alterna();
  J.muda('krVez',{m,p:eu(J),t0:Date.now()+3000});J.anuncia('Vou cantar: '+M[m].nome+'!');botoes(J);
}
// termina a minha vez. Só conta versos quando o microfone esteve ligado, e só os que tiveram voz
function termina(J,inteira){
  const s=J.estado('krVez');if(!s||s.p!==eu(J)||s.f)return;
  const cantou=marcas?marcas.filter(([a,b])=>b&&a/b>.35).length:0,usou=J.microfone.ligado||cantou>0;
  J.muda('krVez',inteira?{...s,f:Date.now(),v:usou?cantou:-1}:false);J.pose('');if(liguei&&J.microfone.ligado)J.microfone.alterna();liguei=false;
  if(inteira){const n=usou?6+Math.round(24*cantou/M[s.m].versos.length):6;J.ganha(n,usou?`Você cantou ${cantou} de ${M[s.m].versos.length} versos e ganhou ${n} moedas!`:`Bela dublagem! Você ganhou ${n} moedas.`)}
  marcas=null;botoes(J);
}
const danca=(J,n)=>{J.pose(J.eu.pose===n?'':n);botoes(J)};
let mostrados=null;
function botoes(J){
  const v=vez(J),minha=v?.minha&&!v.acabou,p=J.eu.pose,k=[minha,p,!!v].join();if(k===mostrados)return;mostrados=k;
  const ver=['Ver a letra',()=>E.perto(J,'Karaokê',tela)];E.barra(minha?[['Parar de cantar',()=>termina(J,false)],ver]:[['Cantar',()=>J.vai(12,4,()=>escolhe(J))],['Palmas',()=>{palmas=Date.now()+6000;J.pose('palmas');botoes(J)},p==='palmas'],['Balançar',()=>danca(J,'onda'),p==='onda'],['Dançar',()=>danca(J,'passinho'),p==='passinho'],...(v?[ver]:[])],'Karaokê');
}

Casa.juntar({n:N,nome:'Karaokê',rect:[2,2,21,17],entrada:[11,15,'ne'],floor:chao,slab:['#140c24','#46306a'],zones:{karaoke:['Karaokê','',[N*Casa.UP+12,14]]},zone:()=>'karaoke',
  luz:{nome:'Karaokê',fundo:'#0f0a1c',luz:'#8f82c0',aneis:[['#b3a3dc',1],['#d3c4ec',.8],['#f0e4f4',.6],['#ffffff',.45]]},
  lamps:[[6,-1,96],[9,-1,96],[12,-1,96],[15,-1,96],[9,4,90],[12,4,110],[15,4,90],[4,11.5,90],[11,12,70]],
  walls:E.cercas(N,[{id:'krFundo',ax:'Y',c:2,a:2,b:21,h:H,tall:()=>true,face},{id:'krLado',ax:'X',c:2,a:2,b:17,h:H,tall:()=>true,face:lado},{id:'krRua',ax:'Y',c:17,a:2,b:21,doors:[11,12],tall:()=>false},{id:'krDir',ax:'X',c:21,a:2,b:17,tall:()=>false}]),
  items:itens,
  gente:[{id:'tuca',nome:'Tuca',rota:[[3,11,18,'se'],[3,13,9,'se']],look:{age:'adulto',skin:'#c98a5b',hair:'black',hairColor:'#7c58ab',face:'redondos',glassesColor:'#d9478a',top:'estampada',topColor:'#2f9c95',bottomColor:'#23262e'},
    falas:{oi:['Bem-vindo! O palco está quentinho.','Oi! Já sabe o que vai cantar?'],papo:['Aqui ninguém desafina. A gente chama de estilo.','Clique no microfone para escolher a música.','Se der branco, é só apontar para a plateia.','A do Wi-Fi sempre faz alguém chorar.'],sozinho:['Som… um, dois, três!','Quem é o próximo?','Lá lá lá…']}}],
  partilha:{krVez:v=>v===false||!!v&&typeof v==='object'&&Number.isInteger(v.m)&&!!M[v.m]&&typeof v.p==='string'&&v.p.length<80&&Number.isFinite(v.t0)&&v.t0<Date.now()+60000&&(v.f===undefined||Number.isFinite(v.f)&&v.f<Date.now()+60000&&Number.isInteger(v.v)&&v.v>=-1&&v.v<=M[v.m].versos.length)},
  palco:noPalco,
  boneco:E.boneco(()=>parado||{bpm:100,t0:0}),
  olha:J=>{const v=vez(J);return E.olha(J,12,2,58,v?.minha?.75:J.eu.seat?.62:noPalco(J.x,J.y)||v?.5:.35)},
  chegou(J){J.diz('Clique no microfone do palco para escolher uma música.')},
  saiu(J){som?.parar();J.calaTrilha(false);E.barra(null);if(liguei&&J.microfone.ligado)J.microfone.alterna();liguei=false;marcas=null;parado=null;mostrados=null;if(J.estado('krVez')?.p===eu(J))J.muda('krVez',false)},
  passo(J,dt){
    som??=E.tocador(()=>J.som);const v=vez(J),canta=v&&!v.acabou;J.calaTrilha(!!canta);
    if(canta){parado={bpm:v.m.partitura.bpm,t0:v.t0+(v.minha?0:ATRASO)};som.passo({id:v.m.id,partitura:v.m.partitura,t0:parado.t0,volume:.62})}else{parado=null;som.passo(null)}
    if(canta&&v.minha){
      if(!noPalco(J.x,J.y))termina(J,false);
      else{ // o microfone avisa que há voz um pouco depois; por isso a janela de cada verso anda 0,25 s
        const i=v.m.versos.findIndex(q=>v.t-.25>=q.a&&v.t-.25<q.b);if(i>=0&&marcas){marcas[i][1]+=dt;if(J.microfone.ligado&&(J.eu.talkT||0)>performance.now())marcas[i][0]+=dt}
        if(v.t>v.m.dur+.3)termina(J,true)}
    }
    if(J.eu.pose==='palmas'&&Date.now()>palmas)J.pose('');botoes(J);
    const t=Date.now()/1000,q=Casa.itemSprites(oTelao,false,0)[0].img,k=Math.floor(t*(canta?20:4));
    if(k!==ultima||folha!==q){ultima=k;folha=q;if(!v)descanso(t);else if(v.acabou)placa(v.m,v.quem,v.v,t);else letra(v.m,v.t,v.quem);E.pintar([oTelao],0);E.repete()}
  },
  // fachos de luz do teto até o palco, trocando de cor a cada quatro batidas
  sobre(g,J){
    const v=vez(J);if(!v||v.acabou)return;const b=J.calmo?0:Math.floor(v.t*v.m.partitura.bpm/240),cs=['#ff5fa2','#5fd8ff','#ffd166','#a77bff'];g.globalCompositeOperation='lighter';
    [[7,.6],[12,0],[17,-.6]].forEach(([x,d],i)=>{const s=J.calmo?0:Math.sin(Date.now()/1400+i*2)*1.1,[a,c]=J.tela(x,2.5,150),[e,f]=J.tela(12.5+(x-12)*.45+s,5,0),n=Math.max(1,f-c);g.fillStyle=cs[(b+i)%4];g.globalAlpha=.1;
      for(let y=0;y<n;y+=2){const k=y/n,w=Math.round(3+k*26);g.fillRect(Math.round(a+(e-a)*k-w/2),Math.round(c+y),w,2)}g.globalAlpha=.16;for(let y=-7;y<=7;y++){const w=Math.round(Math.sqrt(1-(y/7.5)**2)*17);g.fillRect(Math.round(e-w),Math.round(f+y),w*2,1)}});
  }
});
}
if(typeof Lugares!=='undefined')Casa.PLACES[25]={n:25,rect:[0,0,0,0],precisa:Lugares.junto('aovivo').then(ok=>{if(ok)salaDeKaraoke(AoVivo);else delete Casa.PLACES[25]})};
