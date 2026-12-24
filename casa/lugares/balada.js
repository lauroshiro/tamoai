/* Balada anos 80 do tamoAI (ilha 26): pista que acende na batida, globo, DJ, quatro músicas originais e o passinho da vez.
   A música sai do relógio, igual para todos; quem pede uma ao DJ recomeça para a sala inteira. O passinho da vez também
   sai do relógio: quem dança o mesmo durante a rodada ganha uma moeda. Usa aovivo.js e trilha.js. */
const musicasDaBalada=E=>{
const p=(acordes,solo)=>({acordes,solo});
const M=[
 {id:'neon',nome:'Neon na Avenida',jeito:'synth para dançar',cores:['#ff4fa0','#2fc9d9','#8a5cf0','#ffb13c'],
  partitura:{nome:'Neon na Avenida',bpm:118,passos:16,onda:.25,eco:.3,soloVol:.2,baixo:'0.2 12.2 0.2 12.2 0.2 12.2 7.2 12.2',arp:'0.1 1.1 2.1 3.1 2.1 1.1 2.1 1.1',arpVol:.08,ritmo:'-.2 x.2 -.4 -.2 x.2 -.2 x.2',ritmoVol:.05,batVol:.85,
   bateria:['k...k...k...k...','....s.......s...','..o...o...o...o.'],
   partes:{A:p('Am F C G Am F C G','e5.6 d5.2 c5.4 a4.4 a4.4 c5.4 f5.8 e5.6 d5.2 c5.4 g4.4 b4.4 d5.4 d5.8 e5.6 d5.2 c5.4 e5.4 f5.4 e5.4 c5.8 g5.6 e5.2 c5.4 e5.4 d5.12 -.4'),
    B:p('F G Am C F G C C','a5.4 a5.2 g5.2 f5.4 c5.4 b5.4 b5.2 a5.2 g5.4 d5.4 c6.6 b5.2 a5.4 e5.4 g5.12 -.4 a5.4 a5.2 g5.2 f5.4 a5.4 g5.4 b5.4 d6.4 b5.4 c6.8 g5.4 e5.4 c5.12 -.4')},forma:'A A B A B B'}},
 {id:'patins',nome:'Patins no Asfalto',jeito:'rápida, para suar',cores:['#ffb13c','#ff4fa0','#5fd07a','#2fc9d9'],
  partitura:{nome:'Patins no Asfalto',bpm:126,passos:16,onda:.5,eco:.2,soloVol:.18,baixo:'0.2 0.2 12.2 0.2 7.2 0.2 12.2 7.2',arp:'-.2 2.2 -.2 1.2 -.2 3.2 -.2 1.2',arpVol:.11,batVol:.85,
   bateria:['k...k...k...k...','....s.......s..s','h.o.h.o.h.o.h.o.'],
   partes:{A:p('Em C G D Em C G D','e5.2 e5.2 g5.4 e5.2 b4.2 e5.4 c5.2 c5.2 e5.4 c5.2 g4.2 c5.4 b4.2 d5.2 g5.4 d5.2 b4.2 d5.4 a4.4 d5.4 f#5.4 a5.4 e5.2 e5.2 g5.4 b5.4 g5.4 g5.4 e5.2 c5.2 e5.8 d5.2 b4.2 d5.4 g5.4 b5.4 a5.8 f#5.4 d5.4'),
    B:p('C D Em Em C D G G','e5.4 g5.4 c6.6 b5.2 a5.4 f#5.4 d5.8 g5.4 b5.4 e6.6 d6.2 b5.8 g5.4 e5.4 e5.4 g5.4 c6.4 e6.4 d6.4 a5.4 f#5.4 a5.4 b5.12 g5.4 g5.12 -.4')},forma:'A A B A B B'}},
 {id:'fita',nome:'Fita Cassete',jeito:'gingado',cores:['#8a5cf0','#ffb13c','#e2453a','#5fd07a'],
  partitura:{nome:'Fita Cassete',bpm:112,passos:16,onda:.25,swing:.14,eco:.22,soloVol:.2,baixo:'0.3 0.1 -.2 12.2 0.2 -.2 7.2 10.2',ritmo:'-.2 x.1 -.3 x.2 -.2 x.1 -.3 x.2',ritmoVol:.07,batVol:.9,
   bateria:['k..k..k.k.......','....s.......s...','h.hhh.hhh.hhh.o.'],
   partes:{A:p('Dm7 G7 Cmaj7 Am7 Dm7 G7 Cmaj7 Am7','-.4 d5.2 f5.2 a5.4 f5.2 d5.2 f5.4 d5.2 b4.2 g4.4 -.4 -.4 e5.2 g5.2 b5.4 g5.2 e5.2 c5.4 e5.2 c5.2 a4.4 -.4 a5.2 a5.2 f5.2 d5.2 -.4 c5.2 d5.2 f5.2 f5.2 d5.2 b4.2 -.4 g4.2 b4.2 c5.4 e5.4 g5.4 b5.4 a5.8 -.8'),
    B:p('Fmaj7 Em7 Dm7 G7 Fmaj7 Em7 Dm7 G7','a5.6 g5.2 f5.4 e5.4 g5.6 e5.2 d5.4 b4.4 f5.6 e5.2 d5.4 a4.4 b4.4 d5.4 f5.4 -.4 a5.4 c6.4 a5.4 e5.4 g5.4 b5.4 g5.4 d5.4 f5.4 a5.4 d5.4 f5.4 g5.12 -.4')},forma:'A A B A B A'}},
 {id:'rosto',nome:'Rosto Colado',jeito:'a lenta',cores:['#ff7fae','#8a5cf0','#5f7fe0','#ff4fa0'],lenta:true,
  partitura:{nome:'Rosto Colado',bpm:72,passos:16,onda:'tri',eco:.34,soloVol:.38,baixo:'0.8 7.4 0.4',arp:'0.2 1.2 2.2 3.2 4.2 3.2 2.2 1.2',arpVol:.11,batVol:.5,
   bateria:['k.........k.....','........s.......','h.h.h.h.h.h.h.h.'],
   partes:{A:p('C Am F G C Am F G','e5.8 d5.4 c5.4 a4.4 c5.4 e5.8 f5.8 e5.4 c5.4 d5.12 -.4 g5.8 e5.4 c5.4 e5.4 c5.4 a4.8 a4.4 c5.4 f5.4 a5.4 g5.12 -.4'),
    B:p('F G C Am F G C C','a5.8 f5.4 c5.4 b5.8 g5.4 d5.4 g5.6 e5.2 c5.8 e5.12 -.4 f5.4 a5.4 c6.8 b5.4 g5.4 d5.8 e5.4 d5.4 c5.8 c5.12 -.4')},forma:'A B'}}
];
for(const m of M)m.dur=E.tempo(m.partitura);
return M;
};

function salaDaBalada(E){
const M=musicasDaBalada(E),{I,P,seat,mix,C,INK}=Casa.kit,N=26,H=110,FOLGA=2,[X0,Y0,X1,Y1]=[8,6,18,15];
const NOMES={passinho:'Passinho',disco:'Disco',pulo:'Pulo',giro:'Giro',robo:'Robô',palmas:'Palmas',onda:'Onda'},DANCAS=Object.keys(NOMES).filter(d=>Avatar.DANCES.includes(d));
const CICLO=M.reduce((s,m)=>s+m.dur+FOLGA,0);

/* ---------- o que toca agora, só pelo relógio e pelo último pedido ---------- */
function tocando(J){
  const v=J.estado('baVez'),t=Date.now();
  if(v&&typeof v==='object'&&t<v.t0+(M[v.m].dur+FOLGA)*1000)return{i:v.m,m:M[v.m],t0:v.t0,t:(t-v.t0)/1000};
  let s=(t/1000)%CICLO,i=0;while(s>=M[i].dur+FOLGA)s-=M[i++].dur+FOLGA;return{i,m:M[i],t0:Math.round(t-s*1000),t:s};
}
// a rodada do passinho: 32 batidas (16 na lenta)
function rodada(q){const b=q.t*q.m.partitura.bpm/60,L=q.m.lenta?16:32,k=Math.max(0,Math.floor(b/L)),l=q.m.lenta?['onda','passinho']:DANCAS;return{k:q.t0+':'+k,danca:l[(q.i*3+k*5+(k>>2))%l.length],resta:1-(b/L-k),b:Math.max(0,Math.floor(b))}}

/* ---------- pista ---------- */
const escuro=(c,a)=>mix(c,'#1a1030',a);
function cor(x,y,n,q){ // desenhos de luz que trocam a cada 8 batidas; nenhum pisca a pista inteira de uma vez
  const cs=q.m.cores,W=X1-X0,A=Y1-Y0,f=Math.floor(n/8)%5,cx=Math.abs(x-(W-1)/2),cy=Math.abs(y-(A-1)/2);let k,forte;
  if(f===0){k=(x+y+n)%4;forte=(x+y+n)%2===0}
  else if(f===1){const d=Math.floor(Math.max(cx,cy));k=(d+4*n-n)%4;forte=(d+n)%2===0}
  else if(f===2){k=(x+n)%4;forte=(x+n)%3!==0}
  else if(f===3){k=(Math.floor(x/2)+Math.floor(y/2)*3+n)%4;forte=(Math.floor(x/2)+Math.floor(y/2)+n)%2===0}
  else{const d=Math.floor(cx+cy);k=(d+99-n%99)%4;forte=(d+99-n%99)%3!==0}
  return escuro(cs[k],forte?.08:.58);
}
const pista=E.vivo(I,P,'baPista',X0,Y0,X1-X0,Y1-Y0,[0,0,0,X1-X0,Y1-Y0,0],p=>p.flat(-.1,-.1,X1-X0+.2,Y1-Y0+.2,0,'#0c0818'),(p,g,o)=>{
  p.flat(-.1,-.1,X1-X0+.2,Y1-Y0+.2,0,'#0c0818');for(let x=0;x<X1-X0;x++)for(let y=0;y<Y1-Y0;y++){const c=cor(x,y,o.n,o.q);p.flat(x+.05,y+.05,.9,.9,0,c);p.flat(x+.16,y+.16,.68,.68,0,mix(c,'#ffffff',.2));p.flat(x+.16,y+.16,.26,.1,0,mix(c,'#ffffff',.55))}
},{noSolid:true,noShadow:true});

/* ---------- painel do passinho ---------- */
const LT=128,AT=44,tela=Casa.cv(LT,AT),tg=tela.getContext('2d'),r=(x,y,w,h,c)=>{tg.fillStyle=c;tg.fillRect(Math.round(x),Math.round(y),w,h)};
function painel(q,o,minha){const [a,b]=q.m.cores;r(0,0,LT,AT,'#150c28');for(let x=0;x<LT;x+=4){r(x,0,2,1,a);r(x,AT-1,2,1,b)}
  if(q.t<0||q.t>q.m.dur){E.centro(r,'A seguir',LT/2,8,'#fff6e0');E.centro(r,q.m.nome,LT/2,22,a);return}
  E.centro(r,'Passinho da vez',LT/2,5,'#d9c9f7');E.centro(r,NOMES[o.danca],LT/2,16,minha?'#ffe27a':a,2,'#00000088');r(8,37,LT-16,3,'#33225a');r(8,37,Math.round((LT-16)*o.resta),3,minha?'#ffe27a':b)}
const oPainel=E.vivo(I,P,'baPainel',9,2,8,1,[0,.01,56,8,.05,48],p=>p.quad([[0,.06,56],[8,.06,56],[8,.06,104],[0,.06,104]],INK),p=>p.quad([[0,.06,56],[8,.06,56],[8,.06,104],[0,.06,104]],INK)||p.decal([0,.06,102],'y',tela),
  {label:'Passinho da vez',verb:'Como funciona',semAndar:true,acoes:J=>[['Como funciona',()=>J.diz('Dance na pista o passinho que aparece aqui. Quem acompanha a rodada ganha 1 moeda.',7000)]],noSolid:true,noShadow:true,use:[[8,3,'ny']]});

/* ---------- cabine, com as luzes subindo no som ---------- */
let forca=0;
const cabine=E.vivo(I,P,'baCabine',11,4,4,1,[.05,.05,0,3.9,.9,34],p=>{p.box(.05,.05,0,3.9,.9,24,INK);p.box(.3,.2,24,3.4,.5,11,INK)},(p,g,o)=>{
  const [a,b]=o.q.m.cores;p.box(.05,.05,0,3.9,.9,18,'#241640','#3b2a63');p.box(0,0,18,4,1,2,'#d9c9f7','#fffaf0');
  for(let i=0;i<15;i++){const h=Math.max(1,Math.min(6,Math.round(1+(forca*7)*(.45+.55*Math.abs(Math.sin(i*1.7+o.n*1.3))))));for(let j=0;j<6;j++)p.quad([[.25+i*.235,.96,2+j*2.4],[.42+i*.235,.96,2+j*2.4],[.42+i*.235,.96,3.7+j*2.4],[.25+i*.235,.96,3.7+j*2.4]],j<h?mix(a,b,j/5):'#1a1030')}
  [.75,3.25].forEach(x=>{p.cyl(x,.5,20,9,1,'#0f0d18','#23202e');const [X,Y]=p.pt(x,.5,21);p.px(X-2,Y-1,4,2,a);p.px(X+(o.n%2?4:-6),Y,2,1,'#fffaf0')});p.box(1.6,.25,20,.8,.5,3,'#3a4058','#5b6280');const [X,Y]=p.pt(2,.5,23);for(let i=0;i<4;i++)p.px(X-6+i*4,Y-2+((o.n+i)%3),2,2,[a,b,'#ffe27a','#5fd07a'][i])
},{label:'Cabine do DJ',verb:'Pedir música',acoes:J=>M.map((m,i)=>[`${m.nome} (${m.jeito})`,()=>pede(J,i)]),use:[[11,5,'ny'],[12,5,'ny'],[13,5,'ny'],[14,5,'ny']]});

/* ---------- resto da sala ---------- */
const fundo=(q,w,h)=>{const c=['#2a1250','#3b1a63','#5a2272','#8a2f7a','#c44a78','#f0806a'];c.forEach((k,i)=>q(0,i*13,w,14,k));for(let i=0;i<50;i++)q((i*67)%w,(i*29)%40,1,1,'#ffe9f6');
  // sol listrado e palmeiras, dos dois lados do painel
  [[56,34],[300,34]].forEach(([x,R])=>{for(let y=-R;y<14;y++){if(y>-8&&(y+8)%6<2)continue;const l=Math.round(Math.sqrt(R*R-y*y));q(x-l,64+y,l*2,1,mix('#ffe27a','#ff4fa0',(y+R)/(R+14)))}});
  q(0,78,w,h-78,'#1a0f33');for(let i=0;i<5;i++)q(0,78+Math.round(i*i*1.6),w,1,'#d9478a');for(let x=-w;x<w*2;x+=18)for(let y=0;y<h-78;y++)q(Math.round(w/2+(x-w/2)*(1+y*.03)),78+y,1,1,'#8a3fa8');
  [22,94,262,336].forEach((x,i)=>{for(let y=0;y<44;y++)q(x+Math.round(Math.sin(y/22)*3),40+y,3,1,'#140a26');for(const [a,b] of [[-1,.2],[1,.2],[-1,.7],[1,.7],[-.7,-.4],[.7,-.4]])for(let t=0;t<16;t++)q(x+1+Math.round(a*t),39+Math.round(b*t-t*.5+t*t*.035),3,2,'#140a26')});
  q(0,0,w,3,'#8d6bd0');q(0,h-4,w,4,'#0c0818')};
const lado=(q,w,h)=>{q(0,0,w,h,'#24123f');for(let x=0;x<w;x+=16)q(x,0,1,h,'#2f1a50');q(0,0,w,3,'#a182e0');q(0,h-16,w,16,'#150c28');q(0,h-17,w,1,'#2fc9d9');
  const cores=['#ff4fa0','#ffb13c','#2fc9d9'];for(let k=0;k<3;k++){q(16,30+k*5,60+k*14,2,cores[k]);q(190,30+k*5,70-k*8,2,cores[k])}
  q(92,20,88,34,'#0c0818');const l=E.placa(q,92,88);E.centro(l,'BALADA',136,23,'#ff4fa0',2);E.centro(l,'ANOS 80',136,42,'#2fc9d9');
  [[24,60,'#ffb13c'],[228,56,'#ff4fa0']].forEach(([x,y,c])=>{q(x,y,34,22,c);q(x+2,y+2,30,18,'#23202e');q(x+4,y+4,26,6,'#fffaf0');q(x+8,y+12,5,5,'#fffaf0');q(x+21,y+12,5,5,'#fffaf0')})};
const som4=(id,x)=>I(id,x,3,1,1,()=>[P([.04,.06,0,.92,.88,70],p=>{p.box(.04,.06,0,.92,.88,34,'#1d1a2b','#3a4058');p.box(.04,.06,35,.92,.88,33,'#1d1a2b','#3a4058');[[10,6],[25,4],[45,6],[60,4]].forEach(([z,k])=>{for(let a=-k;a<=k;a++){const l=Math.round(Math.sqrt(k*k-a*a)),[X,Y]=p.pt(.5+a/16,.95,z);p.px(X,Y-l,1,l*2,Math.abs(a)<2?'#ff4fa0':'#0b0a12')}})})],{label:'Caixa de som'});
const bar=I('baBar',4,10,1,5,()=>[P([.05,.05,0,.9,4.9,34],p=>{p.box(.05,.05,0,.9,4.9,17,'#2b1a4d');for(let i=0;i<9;i++)p.quad([[.96,.2+i*.52,4],[.96,.52+i*.52,4],[.96,.52+i*.52,14],[.96,.2+i*.52,14]],['#ff4fa0','#2fc9d9','#ffb13c'][i%3]);p.box(0,0,17,1,5,2,'#d9c9f7','#fffaf0');
  [['#ff7fae',.5],['#5fd07a',1],['#ffb13c',1.5],['#2fc9d9',2]].forEach(([k,y])=>{p.box(.35,y,19,.24,.24,9,k);const [X,Y]=p.pt(.47,y+.12,28);p.px(X+1,Y-6,1,6,'#fffaf0')});p.box(.25,3,19,.5,.9,7,'#8d6bd0','#fffaf0')})],
  {label:'Bar',verb:'Pedir',loja:[{nome:'Refrigerante',preco:3,tipo:'refri',frase:'Geladíssimo!'},{nome:'Milkshake',preco:7,tipo:'milkshake',frase:'Com cereja e tudo.'},{nome:'Água de coco',preco:4,tipo:'coco',frase:'Para voltar à pista.'},{nome:'Pipoca',preco:4,tipo:'pipoca',frase:'Dança com uma mão só.'}],use:[10,11,12,13,14].map(y=>[5,y,'nx'])});
const sofa=(id,y,c)=>I(id,21,y,1,4,()=>[P([.1,0,0,.62,4,10],p=>{p.box(.1,0,0,.62,4,4,'#150c28');for(let i=0;i<4;i++)p.box(.1,i+.03,4,.62,.94,5,c)}),P([.74,0,0,.22,4,25],p=>{for(let i=0;i<4;i++)p.box(.74,i+.03,2,.22,.94,22,c,mix(c,'#ffffff',.3))})],{label:'Sofá',verb:'Sentar',seats:[0,1,2,3].map(i=>seat(21,y+i,'nw',10,.42,.5))});
const itens=E.ilha(N,[pista,oPainel,cabine,som4('baSom1',9),som4('baSom2',16),bar,sofa('baSofa1',6,'#d9478a'),sofa('baSofa2',11,'#2f9c95'),
  I('saidaBalada',12,18,2,1,()=>[P([.1,.15,0,1.8,.7,1],p=>{p.flat(.1,.15,1.8,.75,1,'#0c0818');p.flat(.2,.24,1.6,.57,1,'#2fc9d9')})],{label:'Saída para a rua',saida:true,use:[[12,18,'py'],[13,18,'py']]})]);
const chao=(x,y)=>{const f=(v,m=1)=>((v%m)+m)%m,d=Math.max(X0-x,x-X1,Y0-y,y-Y1);if(d>0&&d<.3)return d<.12?'#ff4fa0':'#0c0818';
  if(f(x)<.04||f(y)<.04)return'#1c1036';const k=f(Math.floor(x)*7+Math.floor(y)*13,9);if(k===0&&Math.abs(f(x)-f(y))<.09&&f(x)>.2&&f(x)<.8)return'#ff4fa0';if(k===3&&Math.hypot(f(x)-.5,f(y)-.5)<.16)return'#2fc9d9';if(k===6&&f(y)>.42&&f(y)<.54&&f(x)>.2&&f(x)<.8)return'#ffb13c';return(Math.floor(x)+Math.floor(y))%2?'#2c1b4a':'#322054'};

/* ---------- dança ---------- */
let som=null,ultima='',folha=null,conta={k:'',sim:0,tudo:0},pulso={bpm:118,t0:0},mostrados=null,agora=null;
const pede=(J,i)=>{J.muda('baVez',{m:i,t0:Date.now()+1500});J.anuncia('Pedi ao DJ: '+M[i].nome+'!')};
const naPista=(x,y)=>x>X0-.6&&x<X1-.4&&y>Y0-.6&&y<Y1-.4;
const danca=(J,d)=>{if(J.eu.seat)J.levanta();J.pose(J.eu.pose===d?'':d);botoes(J)};
function botoes(J){const k=J.eu.pose||'',v=agora?.o.danca||'',c=k+'|'+v;if(c===mostrados)return;mostrados=c;E.barra([...(v?[['★ '+NOMES[v],()=>danca(J,v),k===v]]:[]),...DANCAS.map(d=>[NOMES[d],()=>danca(J,d),k===d])],'Passinhos. O da vez vem primeiro')}
const dancarino=E.boneco(()=>pulso);
Casa.juntar({n:N,nome:'Balada anos 80',rect:[2,2,23,19],entrada:[12,17,'ne'],floor:chao,slab:['#0c0818','#46306a'],zones:{balada:['Balada anos 80','',[N*Casa.UP+12,16]]},zone:()=>'balada',
  luz:{nome:'Balada',fundo:'#0a0714',luz:'#8478bc',aneis:[['#a596d6',1],['#c9b8ec',.84],['#ece0fa',.7],['#ffffff',.58]]},
  lamps:[[10,8,150],[13,8,150],[15,8,150],[10,12,150],[13,12,150],[15,12,150],[12.5,10,190],[9,0,110],[15,0,110],[4,12,100]],
  walls:E.cercas(N,[{id:'baFundo',ax:'Y',c:2,a:2,b:23,h:H,tall:()=>true,face:fundo},{id:'baLado',ax:'X',c:2,a:2,b:19,h:H,tall:()=>true,face:lado},{id:'baRua',ax:'Y',c:19,a:2,b:23,doors:[12,13],tall:()=>false},{id:'baDir',ax:'X',c:23,a:2,b:19,tall:()=>false}]),
  items:itens,
  gente:[
   {id:'djfita',nome:'DJ Fita',rota:[[12,3,99999,'sw']],look:{age:'adulto',skin:'#87502f',hair:'franja',hairColor:'#2fc9d9',head:'fones',headColor:'#ff4fa0',top:'jaqueta',topColor:'#8a5cf0',bottomColor:'#23262e'},falas:{oi:['Fala, pista!','Chegou quem faltava!'],papo:['Peça sua música na cabine. Aqui não tem fila, tem coragem.','A lenta é para rosto colado. Ou para tomar água.','Cada rodada tem um passinho. Olha o painel!'],sozinho:['Mãos para cima!','Essa eu gravei em fita!','Troca o passinho!']}},
   {id:'soninha',nome:'Soninha',rota:[[10,8,99999,'s']],look:{age:'adulto',skin:'#dc9c6c',hair:'cachos',hairColor:'#c4492e',top:'regata',topColor:'#ff4fa0',bottomColor:'#2fc9d9',shoe:'corrida',shoes:'#fffaf0'},falas:{oi:['Vem, que é fácil!'],papo:['Olha meus pés e repete.','Eu sei todos os passinhos. Todos.','Errou? Faz cara de quem quis assim.'],sozinho:['Um, dois, virou!','Agora todo mundo!']}},
   {id:'marcao',nome:'Marcão',rota:[[16,12,99999,'s']],look:{age:'velho',weight:'L',skin:'#f3bd94',hair:'raspado',hairColor:'#b9bcc9',beard:'bigode',top:'estampada',topColor:'#ffb13c',bottomColor:'#fbfcff'},falas:{oi:['Opa! Cuidado com meu quadril.'],papo:['Em 1984 eu ganhei um concurso com esse passinho.','O joelho reclama, mas a alma agradece.','Rosto Colado me lembra minha esposa. Ela está ali no bar.'],sozinho:['Ainda dou caldo!','Essa é das boas!']}}],
  partilha:{baVez:v=>!!v&&typeof v==='object'&&Number.isInteger(v.m)&&!!M[v.m]&&Number.isFinite(v.t0)&&v.t0>0&&v.t0<Date.now()+60000},
  boneco(g,p,como,J){
    if(!p.npc)return dancarino(g,p,como,J);if(!agora||p.seat)return false;
    const d=p.id==='m-djfita'?(agora.t<0?'':'disco'):p.id==='m-marcao'&&!agora.m.lenta&&agora.o.b%32<4?'':agora.o.danca; // o Marcão sempre entra atrasado
    if(!d)return false;const q=Avatar.dance(d,Math.max(0,Date.now()-pulso.t0),J.calmo?pulso.bpm/4:pulso.bpm);if(p.id==='m-djfita')Avatar.draw(g,p.look,{...como,gesture:q.gesture});else Avatar.draw(g,p.look,{x:0,y:0,...q});return true},
  olha:J=>E.olha(J,13,8,30,J.y>13?.45:.25),
  chegou(J){J.diz('Escolha um passinho nos botões. O da vez tem a estrela!',5000)},
  saiu(J){som?.parar();J.calaTrilha(false);E.barra(null);agora=null;mostrados=null},
  passo(J,dt){
    J.calaTrilha(true);som??=E.tocador(()=>J.som);const q=tocando(J),o=rodada(q);agora={...q,o};pulso={bpm:q.m.partitura.bpm,t0:q.t0};som.passo({id:q.m.id,partitura:q.m.partitura,t0:q.t0,volume:.62});
    if(q.t>=0&&q.t<q.m.dur){
      if(conta.k!==o.k){if(conta.tudo>6&&conta.sim/conta.tudo>.6)J.ganha(3,'Acompanhou o passinho: 3 moedas!');conta={k:o.k,sim:0,tudo:0}}
      conta.tudo+=dt;if(J.eu.pose===o.danca&&naPista(J.x,J.y)&&!J.eu.route.length)conta.sim+=dt;
    }
    botoes(J);forca+=((som.tocando?som.batida():.25)-forca)*.3;
    const n=J.calmo?Math.floor(o.b/8)*8:o.b,minha=J.eu.pose===o.danca&&naPista(J.x,J.y),f=Casa.itemSprites(pista,false,0)[0].img,k=[n,q.i,q.t<0||q.t>q.m.dur,minha,Math.floor(o.resta*56)].join();
    if(k!==ultima||folha!==f){const batida=!ultima||folha!==f||ultima.split(',')[0]!==String(n)||ultima.split(',')[1]!==String(q.i);ultima=k;folha=f;painel(q,o,minha);E.pintar(batida?[pista,cabine,oPainel]:[oPainel],{q,o,n})}
  },
  // globo, pontos de luz que giram e fachos coloridos
  sobre(g,J){
    if(!agora)return;const cs=agora.m.cores,t=J.calmo?0:Date.now()/1000,[a,b]=J.tela(13,10.5,128);
    g.globalCompositeOperation='lighter';
    for(let i=0;i<26;i++){const w=i*2.4+t*.35,R=2.2+(i%5)*1.7,[x,y]=J.tela(13+Math.cos(w)*R,10.5+Math.sin(w)*R*.85,0);g.globalAlpha=.3;g.fillStyle=i%3?'#fff6e0':cs[i%4];g.fillRect(Math.round(x)-3,Math.round(y)-1,6,2);g.fillRect(Math.round(x)-2,Math.round(y)-2,4,4)}
    [[9,0],[17,1.6],[13,3.1]].forEach(([x,f],i)=>{const s=Math.sin(t*.7+f)*2.6,[c,d]=J.tela(x,2.4,118),[e,h]=J.tela(x+s,10.5,0),n=Math.max(1,h-d);g.fillStyle=cs[(i+Math.floor(agora.o.b/8))%4];g.globalAlpha=.08;for(let y=0;y<n;y+=2){const k=y/n,w=Math.round(2+k*24);g.fillRect(Math.round(c+(e-c)*k-w/2),Math.round(d+y),w,2)}});
    g.globalCompositeOperation='source-over';g.globalAlpha=1;const x=Math.round(a),y=Math.round(b);g.fillStyle=INK;g.fillRect(x-1,y-90,2,78);
    for(let j=-12;j<=12;j++){const l=Math.round(Math.sqrt(150-j*j));g.fillStyle=INK;g.fillRect(x-l-1,y+j,l*2+2,1)}
    for(let j=-11;j<=11;j++){const l=Math.round(Math.sqrt(126-j*j));for(let i=-l;i<l;i+=3){const fx=Math.floor((i+t*7)/3),fy=Math.floor(j/3),q=Math.abs(Math.sin(fx*12.9+fy*78.2));g.fillStyle=q>.93?'#ffffff':q>.7?cs[Math.abs(fx+fy)%4]:mix('#6a6f8c','#dfe4f2',Math.max(0,Math.min(1,.55-(i+j)/26)));g.fillRect(x+i,y+j,Math.min(3,l-i),1)}if(j%3===0){g.fillStyle='rgba(29,33,48,.35)';g.fillRect(x-l,y+j,l*2,1)}}
  }
});
}
if(typeof Lugares!=='undefined')Casa.PLACES[26]={n:26,rect:[0,0,0,0],precisa:Lugares.junto('aovivo').then(ok=>{if(ok)salaDaBalada(AoVivo);else delete Casa.PLACES[26]})};
