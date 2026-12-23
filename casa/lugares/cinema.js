/* Cinema do tamoAI (ilha 12): três filmes curtos originais, iguais para a sala inteira.
   O filme e o ponto em que ele está saem do relógio. Sem escolha de ninguém, a programação roda sozinha; quando
   alguém escolhe um cartaz, a sessão recomeça para todos. Usa aovivo.js, trilha.js, lani.js e casa.js. */
const filmesDoCinema=E=>{
const N=12,LARG=240,ALT=100,CENA=78; // tela em pixels; as 22 linhas de baixo são a legenda

/* ---------- desenho dos filmes: q = {r, o, t: segundos na cena, k: 0 a 1 na cena} ---------- */
const sorte=i=>{const s=Math.sin(i*127.1+3.7)*43758.5;return s-Math.floor(s)};
const faixas=(q,cs,h=CENA)=>cs.forEach((c,i)=>q.r(0,Math.floor(i*h/cs.length),LARG,Math.ceil(h/cs.length)+1,c));
const estrelas=(q,n,v=0)=>{for(let i=0;i<n;i++){const x=(sorte(i)*LARG-q.t*v*(1+i%3)+9999)%LARG;q.r(x,sorte(i+70)*CENA,i%7?1:2,i%7?1:2,(i+Math.floor(q.t*4))%9?'#fdf3d0':'#8f9ad6')}};
const suave=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
function capivara(q,x,y,o={}){ // de perfil, para a direita; (x, y) = chão embaixo da barriga
  const c='#a8703f',e='#7d4e2b',l='#c58f59',p=o.anda?Math.round(Math.sin(q.t*9)*2):0;
  if(!o.agua){q.r(x-14+p,y-7,4,7,e);q.r(x-6-p,y-7,4,7,c);q.r(x+5+p,y-7,4,7,e);q.r(x+11-p,y-7,4,7,c)}
  q.o(x,y-14,18,9,c);q.o(x-3,y-18,12,4,l);q.r(x-15,y-9,29,3,e);
  const a=x+16,b=y-24;q.r(a-6,b,13,14,c);q.r(a+3,b+4,10,10,l);q.r(a+3,b+4,9,2,'#d9a67a');q.o(a-1,b+6,4,5,c);q.r(a+11,b+6,2,3,'#4d2f1c');q.r(a+5,b+11,8,1,e);
  q.r(a-6,b-3,4,4,e);q.r(a-5,b-2,2,2,'#d9a67a');(q.t*1.1%3<.14||o.dorme)?q.r(a+1,b+5,3,1,'#1d2130'):q.r(a+1,b+4,2,3,'#1d2130');
  if(o.laranja){q.o(a,b-5,4,4,'#f08a2c');q.r(a-2,b-8,2,2,'#ffc27a');q.r(a,b-10,1,2,'#4f8446')}
  if(o.capacete){for(let i=0;i<64;i++){const w=i/64*6.283;q.r(a+3+Math.cos(w)*15,b+4+Math.sin(w)*14,2,2,'#dfe9f2')}q.r(a-5,b-5,3,6,'#ffffff')}
}
function foguete(q,x,y,fogo){ // (x, y) = base
  if(fogo)for(let i=0;i<9;i++){const h=8+sorte(i+Math.floor(q.t*14))*16*fogo;q.r(x-9+i*2,y,2,h,i%3?'#f2a03c':'#ffe27a')}
  q.r(x-10,y-34,20,34,'#dfe4ea');q.r(x-10,y-34,5,34,'#ffffff');q.r(x+6,y-34,4,34,'#a9b2c2');for(let i=0;i<10;i++)q.r(x-10+i,y-35-i,20-i*2,1,'#cf4632');
  q.o(x,y-24,6,6,'#2f3448');q.o(x,y-24,5,5,'#8fd3e6');q.r(x-10,y-12,20,3,'#cf4632');[-1,1].forEach(s=>{for(let i=0;i<8;i++)q.r(x+s*(10+i)-(s<0?1:0),y-12+i,1,14-i,'#cf4632')});
}
function lua(q,x,y,R){q.o(x,y,R,R,'#f3ecd2');[[-.4,-.3,.2],[.3,.1,.26],[-.1,.45,.16],[.35,-.5,.12]].forEach(([a,b,s])=>q.o(x+a*R,y+b*R,Math.max(1,Math.round(R*s)),Math.max(1,Math.round(R*s)),'#d9cfae'))}
function pao(q,x,y,R){q.o(x,y,R,Math.round(R*.8),'#d9a14a');q.o(x-R*.15,y-R*.18,Math.round(R*.8),Math.round(R*.56),'#f2c669');q.o(x-R*.3,y-R*.35,Math.round(R*.4),Math.round(R*.24),'#fbe3a0');[[.3,.1],[-.2,.25],[.05,-.1]].forEach(([a,b])=>q.r(x+a*R,y+b*R,2,1,'#b97c30'))}
function pistoleiro(q,x,y,s,o){ // s = 1 olha para a direita, -1 para a esquerda
  const X=(a,w)=>s>0?x+a:x-a-w,R=(a,b,w,h,c)=>q.r(X(a,w),y+b,w,h,c);
  R(-5,-12,4,12,'#3a2b33');R(2,-12,4,12,'#3a2b33');R(-6,-2,6,2,'#1d1518');R(2,-2,6,2,'#1d1518');R(-7,-28,14,17,o.roupa);R(-7,-28,3,17,o.escuro);R(-7,-14,14,2,'#d6ab5c');
  R(-5,-39,11,11,o.pele);R(3,-35,2,2,'#1d2130');if(o.bigode)R(1,-32,7,2,'#4d2f1c');if(o.cabelo)R(-8,-38,4,14,o.cabelo);R(-10,-42,22,3,o.chapeu);R(-5,-48,12,7,o.chapeu);R(-5,-43,12,1,'#f2cf56');
  const b=o.braco||0;R(6,-26+Math.round(b*2),4+Math.round(b*14),4,o.escuro);R(9+Math.round(b*14),-26+Math.round(b*2),4,4,o.pele);
}
const BRASA={roupa:'#c4562f',escuro:'#8f3820',pele:'#b87346',chapeu:'#5a2f22',cabelo:'#2b2230'},TIAO={roupa:'#3f6f78',escuro:'#2b4f58',pele:'#f3bd94',chapeu:'#e5cdae',bigode:1};
const deserto=q=>{faixas(q,['#f7b267','#f9c27f','#fbd59b','#fde6bb'],56);q.o(196,18,9,9,'#fff6d8');q.r(0,54,LARG,24,'#d9914f');q.r(0,54,LARG,2,'#eaa963');for(let i=0;i<26;i++)q.r(sorte(i)*LARG,58+sorte(i+9)*19,4,1,'#c27d3f')};
const casaVelha=(q,x,w,h,c,placa)=>{q.r(x,56-h,w,h,c);q.r(x-2,54-h,w+4,3,'#6b3f2a');for(let i=6;i<w;i+=7)q.r(x+i,57-h,1,h-1,'#00000022');q.r(x+w/2-5,40,10,16,'#4a2b20');q.r(x+w/2-5,46,4,10,'#8a5236');q.r(x+w/2+1,46,4,10,'#8a5236');if(placa){const l=E.largura(placa)+6;q.r(x+w/2-l/2,58-h,l,11,'#fbe3a0');E.escreve(q.r,placa,Math.round(x+w/2-l/2+3),60-h,'#4a2b20')}};
const jardim=q=>{faixas(q,['#8fd0ea','#a9dcee','#c6e8f0'],46);for(let i=0;i<3;i++){const x=(i*90+q.t*3)%280-30;q.o(x,10+i*6,14,4,'#ffffff');q.o(x+8,7+i*6,9,4,'#ffffff')}q.r(0,44,LARG,34,'#7bb066');q.r(0,44,LARG,2,'#a2d083');for(let i=0;i<50;i++)q.r(sorte(i)*LARG,48+sorte(i+30)*29,1,3,i%4?'#5f9a4f':'#ffe9a8')};
const lani=(q,x,y,dir,pose,wag)=>{Lani.draw(q.g,{x:Math.round(x),y:Math.round(y),dir,pose,wag:wag??Math.floor(q.t*6)%2});};
const osso=(q,x,y,c='#fff6e0')=>{q.r(x-6,y-1,13,3,c);[[-8,-3],[-8,1],[5,-3],[5,1]].forEach(([a,b])=>q.r(x+a,y+b,4,4,c))};
const titulo=(cor,fundo,l1,l2,extra)=>q=>{q.r(0,0,LARG,ALT,fundo);extra?.(q);E.centro(q.r,l1,120,l2?22:34,cor,2,'#00000066');if(l2)E.centro(q.r,l2,120,42,cor,2,'#00000066');E.centro(q.r,'uma produção Cine tamoAI',120,84,'#ffffff')};
const fim=(fundo,extra)=>q=>{q.r(0,0,LARG,ALT,fundo);extra?.(q);E.centro(q.r,'Fim',120,22,'#fff1c4',4,'#00000066')};

/* ---------- filmes. Cada cena: [compassos, legenda, desenho] ---------- */
const FILMES=[
{id:'capivara',nome:'Capivara no Espaço',cartaz:['#1f2a5c','#f08a2c'],
 cenas:[
 [2,'',titulo('#ffcf6b','#17204a','Capivara','no Espaço',q=>{estrelas(q,40,6);lua(q,206,24,13)})],
 [4,'Toda noite, a capivara Olívia olhava para a lua.',q=>{faixas(q,['#17204a','#1f2a5c','#2b3a76','#3a4d8f']);estrelas(q,34);lua(q,184,20,12);q.r(0,56,LARG,22,'#2f6b5d');q.o(150,70,70,12,'#3f6fa8');for(let i=0;i<7;i++)q.r(130+sorte(i)*70+Math.sin(q.t+i)*3,64+i*2,10,1,'#8fb4dd');q.o(184,68,11,2,'#f3ecd2');for(let i=0;i<12;i++){const x=i*21+4;q.r(x,48+i%3*2,1,12,'#1f4f44');q.r(x-1,45+i%3*2,3,5,'#7a4c33')}capivara(q,66,74,{laranja:1})}],
 [4,'Com latas, fita e muita calma, ela fez um foguete.',q=>{faixas(q,['#f6bb9c','#f9ccab','#fce0c0'],52);q.r(0,52,LARG,26,'#7bb066');q.r(0,52,LARG,2,'#a2d083');const n=Math.floor(q.k*5);[['#cf4632',0],['#8d97a5',1],['#e6a13c',2]].forEach(([c,i])=>{q.r(30+i*13,68,10,9,c);q.o(35+i*13,68,5,2,'#ffffff')});
   if(n>=4)foguete(q,170,74);else{q.r(160,74-n*9,20,n*9,'#dfe4ea');q.r(160,74-n*9,5,n*9,'#ffffff');for(let i=0;i<=n;i++)q.r(148,72-i*9,44,2,'#8a5a3a');q.r(150,34,2,40,'#8a5a3a');q.r(188,34,2,40,'#8a5a3a')}capivara(q,96+suave(q.t/3)*22,77,{anda:q.t<3,laranja:1});if(q.t*3%1<.4&&n<4&&q.t>3){[[0,-3],[3,0],[0,3],[-3,0]].forEach(([a,b])=>q.r(150+a,48+b,2,2,'#fff1a8'))}}],
 [2,'Três… dois… um…',q=>{faixas(q,['#1f2a5c','#3a4d8f','#7a6aa8','#c98a9c']);q.r(0,64,LARG,14,'#4a6a54');const s=Math.sin(q.t*50)*q.k*1.6;foguete(q,120+s,66,q.k*.6);for(let i=0;i<10;i++)q.o(120+(i-4.5)*9*q.k*1.6,68,Math.round(3+q.k*7),Math.round(2+q.k*4),'#e9e4ee');E.centro(q.r,String(3-Math.min(2,Math.floor(q.k*3))),40,22,'#fff1c4',4,'#1f2a5c')}],
 [2,'Fuuuuuuu!',q=>{const h=q.k*q.k;faixas(q,['#1f2a5c','#3a4d8f','#7a6aa8','#c98a9c']);estrelas(q,20);q.r(0,64+h*30,LARG,14,'#4a6a54');for(let i=0;i<22;i++){const e=(q.t*1.7+i/22)%1;q.o(120+(sorte(i)-.5)*(14+e*70),70+e*14-h*14,Math.round(3+e*8),Math.round(2+e*6),i%2?'#e9e4ee':'#d3cbe0')}foguete(q,120+Math.sin(q.t*40),66-h*84,1)}],
 [5,'No caminho, choveu laranja. Que azar… ou que sorte!',q=>{q.r(0,0,LARG,CENA,'#141a3d');estrelas(q,60,14);q.o(20,12,20,20,'#8c79b8');q.o(14,8,12,8,'#a896cf');for(let i=0;i<9;i++){const x=(sorte(i)*300-q.t*(26+i*4)+3000)%300-20,y=8+sorte(i+20)*60,R=3+i%3*2;q.o(x,y,R,R,'#f08a2c');q.r(x-R/2,y-R/2,2,2,'#ffc27a')}
   const y=44+Math.sin(q.t*2)*7,x=98;for(let i=0;i<8;i++)q.r(x-48-sorte(i+Math.floor(q.t*14))*18,y-8+i*2,14,2,i%3?'#f2a03c':'#ffe27a');q.r(x-36,y-11,52,22,'#dfe4ea');q.r(x-36,y-11,52,5,'#ffffff');q.r(x-36,y+7,52,4,'#a9b2c2');for(let i=0;i<14;i++)q.r(x+16+i,y-11+i*.75,1,22-i*1.5,'#cf4632');q.r(x-40,y-17,8,34,'#cf4632');q.o(x-4,y,10,10,'#2f3448');q.o(x-4,y,8,8,'#8fd3e6');q.r(x-9,y-3,8,9,'#a8703f');q.r(x-3,y,6,6,'#a8703f');q.r(x-4,y-1,2,2,'#1d2130');q.r(x-9,y-5,3,3,'#7d4e2b')}],
 [4,'A lua era tranquila. Só faltava uma coisa.',q=>{q.r(0,0,LARG,CENA,'#141a3d');estrelas(q,50);q.o(196,20,14,14,'#3f7fc0');q.o(191,16,7,5,'#6da159');q.o(201,25,5,4,'#6da159');q.r(0,56,LARG,22,'#e4dcc0');q.o(60,57,70,4,'#e4dcc0');[[30,66,12],[150,70,18],[214,62,9]].forEach(([x,y,R])=>{q.o(x,y,R,3,'#c4ba98');q.o(x,y+1,R-2,2,'#d3c9a8')});foguete(q,38,64);const s=suave(q.t/5);capivara(q,90+s*50,66-Math.abs(Math.sin(q.t*2.4))*6*(s<1?1:0),{capacete:1});if(q.t>6){q.o(178,34,16,9,'#ffffff');E.escreve(q.r,'hmm…',166,31,'#1d2130')}}],
 [3,'Uma banheira quente. Agora sim.',q=>{q.r(0,0,LARG,CENA,'#141a3d');estrelas(q,50);q.o(120,16,13,13,'#3f7fc0');q.o(116,12,6,4,'#6da159');q.r(0,60,LARG,18,'#e4dcc0');[[84,1],[150,0]].forEach(([x,l])=>capivara(q,x,62,{agua:1,laranja:l,dorme:1}));q.o(120,56,66,8,'#74bccf');q.r(54,56,132,14,'#a8673f');q.o(120,70,66,5,'#a8673f');for(let i=0;i<13;i++)q.r(56+i*10,57,1,14,'#7d4a2c');for(let i=0;i<9;i++)q.o(72+i*12,55+Math.sin(q.t*2+i)*1,3,2,i%2?'#ffffff':'#f08a2c');for(let i=0;i<7;i++){const e=(q.t*.4+i/7)%1;q.r(74+i*15+Math.sin(e*6+i)*3,44-e*26,2,4,'#ffffff55')}}],
 [2,'',fim('#17204a',q=>{estrelas(q,40);capivara(q,120,88,{laranja:1,dorme:1})})]],
 partitura:{nome:'Capivara',bpm:100,passos:16,onda:'tri',eco:.3,soloVol:.36,baixo:'0.8 7.8',arp:'0.2 1.2 2.2 3.2 4.2 3.2 2.2 1.2',arpVol:.1,batVol:.5,bateria:['................','....h.......h...'],
  partes:{A:{acordes:'C Am F G C Am F G C G',solo:'-.8 g4.4 c5.4  e5.6 d5.2 c5.8  a4.6 c5.2 f5.8  d5.12 -.4  e5.6 g5.2 e5.4 c5.4  a4.4 c5.4 e5.8  f5.4 e5.4 c5.4 a4.4  g4.6 a4.2 b4.4 d5.4  c5.6 d5.2 e5.8  d5.4 b4.4 g4.8'},
   B:{acordes:'Am G F E',bateria:['k...k...k...k...','ssssssssssssssss'],solo:'a4.4 a4.4 b4.4 b4.4  c5.4 c5.4 d5.4 d5.4  e5.2 e5.2 f5.2 f5.2 g5.2 g5.2 a5.2 a5.2  b5.8 e5.8'},
   C:{acordes:'F C G Am F',bateria:['k.......k.k.....','....s.......s...','h.h.h.h.h.h.h.h.'],solo:'a5.4 f5.2 c5.2 a5.4 g5.4  e5.4 c5.2 g4.2 e5.8  d5.4 b4.2 d5.2 g5.4 f5.4  e5.4 c5.4 a4.8  c5.4 f5.4 a5.8'},
   D:{acordes:'C F C G F C F G C',solo:'g4.8 c5.8  a4.8 -.8  e5.6 d5.2 c5.8  b4.12 -.4  a4.4 c5.4 f5.8  e5.6 g5.2 e5.8  a5.4 g5.4 f5.4 e5.4  d5.6 b4.2 d5.8  c5.16'}},forma:'A B C D'}},

{id:'pao',nome:'O Último Pão de Queijo',cartaz:['#c4562f','#f2c669'],
 cenas:[
 [2,'',titulo('#fbe3a0','#8f3820','O Último','Pão de Queijo',q=>{pao(q,30,64,13);pao(q,210,64,13)})],
 [4,'Vila do Café Frio. Meio-dia em ponto.',q=>{deserto(q);casaVelha(q,22,52,34,'#b9744a');casaVelha(q,88,66,42,'#a5603c','PADARIA');casaVelha(q,170,48,30,'#c08455');const x=250-(q.t*30)%290,y=70-Math.abs(Math.sin(q.t*4))*6;q.o(x,y,6,6,'#8a5a30');q.o(x,y,4,4,'#b98a4a');for(let i=0;i<4;i++)q.r(x-4+sorte(i+Math.floor(q.t*8))*8,y-4+i*2,3,1,'#6b4322')}],
 [3,'Na padaria, sobrou só um.',q=>{q.r(0,0,LARG,CENA,'#6b3f2a');for(let i=0;i<LARG;i+=16)q.r(i,0,1,58,'#5a3422');q.r(20,14,200,3,'#8a5a3a');for(let i=0;i<6;i++){q.r(32+i*32,4,14,10,i%2?'#e5cdae':'#3f6f78');q.r(32+i*32,4,14,2,'#fbe3a0')}q.r(0,58,LARG,20,'#a8673f');q.r(0,58,LARG,2,'#d08a56');for(let i=0;i<10;i++){const w=i/10*6.283+q.t*.4;for(let j=22;j<40;j+=3)q.r(120+Math.cos(w)*j*1.5,44+Math.sin(w)*j*.7,3,2,'#ffe27a')}q.o(120,60,34,6,'#dfe4ea');q.o(120,58,30,4,'#ffffff');pao(q,120,46,15)}],
 [4,'Dona Brasa e Tião Fubá queriam o mesmo pão.',q=>{deserto(q);casaVelha(q,88,64,42,'#a5603c','PADARIA');const s=suave(q.t/3);pistoleiro(q,-14+s*58,76,1,BRASA);pistoleiro(q,254-s*58,76,-1,TIAO)}],
 [3,'Ninguém piscava.',q=>{[[0,'#b87346','#c4562f',44],[40,'#f3bd94','#3f6f78',44]].forEach(([y,p,c],i)=>{q.r(0,y,LARG,38,p);q.r(0,y,LARG,7,i?'#e5cdae':'#5a2f22');q.r(0,y+34,LARG,4,c);const d=Math.sin(q.t*1.3+i*2)*4;[70,150].forEach(x=>{q.r(x-2,y+15,30,11,'#ffffff');q.r(x+8+d,y+15,10,11,'#4d2f1c');q.r(x+11+d,y+18,4,5,'#1d2130');q.r(x-4,y+11,34,4,i?'#8a5a3a':'#2b2230');q.r(x-2,y+15,30,2,'#00000044')});if(q.t>4){const e=(q.t*.8+i*.4)%1;q.o(206,y+12+e*20,2,3,'#a9dfe9')}});q.r(0,38,LARG,2,'#1d1518')}],
 [2,'…',q=>{q.r(0,0,LARG,CENA,'#f9c27f');q.r(0,50,LARG,28,'#a8673f');q.r(0,50,LARG,2,'#d08a56');q.o(120,58,26,5,'#ffffff');pao(q,120,47,12);const a=Math.sin(q.t*22)*1.5;[[0,'#8f3820','#b87346'],[1,'#2b4f58','#f3bd94']].forEach(([i,c,p])=>{const m=(x,w)=>i?LARG-x-w:x;q.r(m(0,44),36+a*(i?1:-1),44,14,c);q.r(m(44,14),37+a*(i?1:-1),14,12,p);for(let d=0;d<4;d++)q.r(m(56,8),37+d*3+a*(d%2?1:-1),8,2,p)})}],
 [2,'JÁ!',q=>{q.r(0,0,LARG,CENA,q.t*8%2<1?'#fff1c4':'#f2a03c');for(let i=0;i<24;i++){const w=i/24*6.283;for(let j=26;j<150;j+=4)q.r(120+Math.cos(w)*j,40+Math.sin(w)*j*.6,4,3,i%2?'#cf4632':'#ffffff')}const s=1+Math.sin(q.t*30)*.06;q.o(120,40,Math.round(40*s),Math.round(24*s),'#ffffff');E.centro(q.r,'NHAC!',120,30,'#8f3820',3)}],
 [4,'O pão partiu bem no meio. Um pedaço para cada um.',q=>{deserto(q);casaVelha(q,88,64,42,'#a5603c','PADARIA');const s=suave(q.t/2);pistoleiro(q,92-s*4,76,1,{...BRASA,braco:.4});pistoleiro(q,148+s*4,76,-1,{...TIAO,braco:.4});[[108,1],[132,-1]].forEach(([x,d])=>{pao(q,x,48,7);q.r(d>0?x+3:x-7,42,5,12,'#fff6d8')});for(let i=0;i<5;i++){const e=(q.t*.5+i/5)%1;E.escreve(q.r,'♥',104+i*7,34-e*24,i%2?'#cf4632':'#f08bb4')}}],
 [2,'',fim('#8f3820',q=>{E.centro(q.r,'e ainda sobrou café',120,70,'#fbe3a0')})]],
 partitura:{nome:'Pão',bpm:96,passos:16,onda:.25,eco:.25,soloVol:.26,baixo:'0.4 -.4 7.4 -.4',ritmo:'-.4 x.2 -.2 -.4 x.2 x.2',ritmoVol:.07,batVol:.7,bateria:['k.......k.......','......h.......h.'],
  partes:{A:{acordes:'Am Am G Am F E',solo:'e5.12 d5.4  c5.6 b4.2 a4.8  b4.6 c5.2 d5.8  e5.12 -.4  a5.6 g5.2 f5.8  e5.4 f5.2 e5.2 d#5.4 e5.4'},
   B:{acordes:'Am G F E Am G F E Am E',solo:'a4.4 e5.4 -.4 e5.4  d5.4 b4.4 g4.8  a4.4 c5.4 f5.4 e5.4  e5.8 g#4.8  c5.4 e5.4 a5.8  g5.6 f5.2 d5.8  f5.4 e5.4 c5.4 a4.4  b4.8 g#4.8  a4.16  e4.8 g#4.8'},
   C:{acordes:'Am Am E E',bateria:['k.k.k.k.k.k.k.k.','....h.......h...'],solo:'a4.2 -.6 a4.2 -.6  a4.2 -.2 a4.2 -.2 a4.2 -.2 a4.2 -.2  e5.2 e5.2 e5.2 e5.2 g#5.4 b5.4  e5.4 b5.4 e5.8'},
   D:{acordes:'C G F C G C',ritmo:1,solo:'g4.4 c5.4 e5.6 d5.2  d5.6 b4.2 g4.8  a4.4 c5.4 f5.4 a5.4  g5.6 e5.2 c5.8  d5.4 g5.4 f5.4 d5.4  c5.16'}},forma:'A B C D'}},

{id:'osso',nome:'Lani e o Osso Perdido',cartaz:['#5f9a4f','#fff6e0'],
 cenas:[
 [3,'',titulo('#fff6e0','#3f7a4f','Lani e o','Osso Perdido',q=>{osso(q,210,74);lani(q,34,78,'se','sit')})],
 [6,'Lani acordou e… cadê o osso?',q=>{jardim(q);q.r(150,18,64,34,'#efe6d6');for(let i=0;i<20;i++)q.r(146+i*1.9,18-i*.8,72-i*3.8,1,'#a8462f');q.r(172,30,20,22,'#1d2130');q.r(175,28,14,3,'#1d2130');const x=182-suave(q.t/4)*92;lani(q,x,70,'sw',q.t<4?Lani.walkPose(q.t*24):'stand');if(q.t>5){q.o(60,24,24,13,'#ffffff');q.r(74,34,4,4,'#ffffff');osso(q,60,24,'#d8c9a8');E.escreve(q.r,'?',73,20,'#cf4632')}}],
 [5,'Snif, snif… uma pista!',q=>{jardim(q);for(let i=0;i<8;i++){const x=30+i*26;q.r(x,64+i%2*5,3,2,'#4f8446');q.r(x+3,62+i%2*5,2,2,'#4f8446');q.r(x-1,61+i%2*5,2,2,'#4f8446')}const x=20+q.k*180;lani(q,x,70,'se',Lani.walkPose(q.t*22));if(q.t*2%1<.6)E.escreve(q.r,'snif',x+14,40-q.t*2%1*6,'#3f6f78')}],
 [6,'O gato da praça não viu nada. Suspeito…',q=>{faixas(q,['#a9dcee','#c6e8f0'],46);q.r(0,46,LARG,32,'#d9ccb2');for(let i=0;i<12;i++)q.r(i*22+(i%2)*6,50+i%4*7,16,1,'#b7a88f');q.r(150,46,56,8,'#a89b87');q.o(178,46,28,5,'#e4dac6');q.o(178,46,24,3,'#5fa8bf');q.r(175,26,6,20,'#cfc3ac');for(let i=0;i<8;i++){const e=(q.t*1.2+i/8)%1;q.r(178+(i-3.5)*2.6*(1+e),26-Math.sin(e*3.14)*9+e*16,1,3,'#8fd3e6')}
   const g='#6b6f7d',x=164,y=44;q.o(x,y-6,8,6,g);q.r(x-12,y-18,12,11,g);q.r(x-12,y-21,3,3,g);q.r(x-3,y-21,3,3,g);const b=q.t%2.4<.2;q.r(x-10,y-14,2,b?1:3,'#f2cf56');q.r(x-5,y-14,2,b?1:3,'#f2cf56');q.r(x-8,y-10,2,1,'#f08bb4');q.r(x+7,y-14+Math.sin(q.t*3)*2,2,12,g);lani(q,30+suave(q.t/3)*70,72,'ne',q.t<3?Lani.walkPose(q.t*24):'sit');if(q.t>6){q.o(128,14,20,8,'#ffffff');E.escreve(q.r,'miau.',116,11,'#1d2130')}}],
 [5,'Cava, cava, cava!',q=>{jardim(q);const h=Math.min(12,q.t*2);q.o(130,68,22,6,'#6b4a32');q.o(130,69,18,4,'#4a3222');q.o(172,70,Math.round(8+h),Math.round(3+h*.6),'#8a5f40');for(let i=0;i<14;i++){const e=(q.t*2.2+i/14)%1;q.r(128+e*(24+sorte(i)*30),62-Math.sin(e*3.14)*(16+sorte(i+5)*22),3,2,i%2?'#8a5f40':'#6b4a32')}lani(q,112,68+Math.round(Math.sin(q.t*24)),'se',Lani.walkPose(q.t*60))}],
 [5,'Um tesouro de ossos! Estava tudo ali.',q=>{q.r(0,0,LARG,CENA,'#4a3222');for(let i=0;i<30;i++)q.r(sorte(i)*LARG,sorte(i+8)*CENA,4,2,'#5d4030');for(let i=0;i<14;i++){const w=-i/13*3.14;for(let j=20;j<120;j+=4)q.r(130+Math.cos(w+Math.sin(q.t)*.05)*j,50+Math.sin(w)*j*.6,4,3,i%2?'#f2c669':'#8a6034')}[[108,44],[124,40],[140,38],[154,43],[116,50],[132,48],[148,50]].forEach(([x,y])=>osso(q,x,y));q.r(94,50,72,22,'#8a4a2e');q.r(94,50,72,3,'#d6ab5c');q.r(94,50,3,22,'#d6ab5c');q.r(163,50,3,22,'#d6ab5c');q.r(126,54,8,9,'#d6ab5c');q.r(129,57,2,4,'#1d2130');lani(q,60,74,'se','happy')}],
 [4,'Ela dividiu com a praça inteira.',q=>{jardim(q);lani(q,120,72,'se','happy');[[40,'#c08a5a'],[70,'#efe6d6'],[172,'#3a3340'],[204,'#a8673f']].forEach(([x,c],i)=>{const y=70-Math.abs(Math.sin(q.t*5+i))*4;q.r(x-7,y-10,14,8,c);q.r(x-7,y-3,3,4,c);q.r(x+4,y-3,3,4,c);const s=x<120?1:-1;q.r(x+s*5-4,y-18,9,10,c);q.r(x+s*5-5,y-18,3,6,'#00000044');q.r(x+s*6,y-15,2,2,'#1d2130');osso(q,x,y+5)});for(let i=0;i<6;i++){const e=(q.t*.5+i/6)%1;E.escreve(q.r,'♥',30+i*34,40-e*30,'#cf4632')}}],
 [2,'',fim('#3f7a4f',q=>{osso(q,120,78);lani(q,170,84,'sw','sit')})]],
 partitura:{nome:'Osso',bpm:132,passos:16,onda:.5,eco:.2,soloVol:.22,baixo:'0.4 7.4 12.4 7.4',arp:'-.2 1.2 -.2 2.2 -.2 1.2 -.2 2.2',arpVol:.12,batVol:.6,bateria:['k.......k.......','....s.......s...','h.h.h.h.h.h.h.h.'],
  partes:{A:{acordes:'C F G C Am F G C G',solo:'c5.2 e5.2 g5.4 e5.4 c5.4  a5.4 f5.4 c5.8  b4.2 d5.2 g5.4 f5.4 d5.4  e5.12 -.4  a4.4 c5.4 e5.4 c5.4  f5.4 a5.4 g5.4 f5.4  d5.4 g5.4 b4.4 d5.4  c5.8 g4.8  b4.4 d5.4 g5.8'},
   B:{acordes:'Am Dm Am E Am F C G Dm E Am',solo:'a4.2 -.2 a4.2 -.2 c5.4 -.4  d5.2 -.2 d5.2 -.2 f5.4 -.4  e5.2 -.2 c5.2 -.2 a4.8  g#4.4 b4.4 e5.8  a4.4 c5.4 e5.4 a5.4  f5.8 c5.8  e5.4 g5.4 c5.8  b4.4 d5.4 g5.8  f5.4 d5.4 a4.8  g#4.4 b4.4 d5.4 e5.4  a4.12 -.4'},
   C:{acordes:'F G F G G',bateria:['k.k.k.k.k.k.k.k.','....s.......s...','hhhhhhhhhhhhhhhh'],solo:'f4.2 a4.2 c5.2 a4.2 f4.2 a4.2 c5.4  g4.2 b4.2 d5.2 b4.2 g4.2 b4.2 d5.4  a4.2 c5.2 f5.2 c5.2 a4.2 c5.2 f5.4  b4.2 d5.2 g5.2 d5.2 b4.2 d5.2 g5.4  g5.4 a5.4 b5.8'},
   D:{acordes:'C G Am F C F C G F G C',solo:'c6.6 b5.2 g5.8  d5.4 g5.4 b5.8  c6.4 a5.4 e5.8  a5.6 g5.2 f5.8  e5.4 g5.4 c6.8  a5.4 f5.4 c5.8  e5.6 d5.2 c5.8  d5.4 e5.4 g5.8  a5.4 c6.4 a5.4 f5.4  g5.4 f5.4 e5.4 d5.4  c5.16'}},forma:'A B C D'}}];

const compasso=f=>f.partitura.passos*15/f.partitura.bpm;
for(const f of FILMES){f.dur=E.tempo(f.partitura);let t=0;f.marcas=f.cenas.map(c=>{const a=t;t+=c[0]*compasso(f);return a});if(Math.abs(t-f.dur)>.01)throw new Error(f.id+': cenas '+t+' e música '+f.dur)}
const PAUSA=9,CICLO=FILMES.reduce((a,f)=>a+f.dur+PAUSA,0);

/* ---------- sessão: escolha = {f: índice, t0: ms} ou null ---------- */
function sessao(agora,escolha){
  if(escolha&&agora>=escolha.t0-5000&&agora<escolha.t0+FILMES[escolha.f].dur*1000)return{f:escolha.f,t0:escolha.t0,s:Math.max(0,(agora-escolha.t0)/1000)};
  const n=Math.floor(agora/1000/CICLO);let t=n*CICLO;
  for(let i=0;i<FILMES.length;i++){const d=FILMES[i].dur,s=agora/1000-t;if(s<d)return{f:i,t0:t*1000,s};if(s<d+PAUSA)return{f:(i+1)%FILMES.length,t0:(t+d+PAUSA)*1000,s:s-d-PAUSA};t+=d+PAUSA}
  return{f:0,t0:(n+1)*CICLO*1000,s:-1};
}
const filme=document.createElement('canvas');filme.width=LARG;filme.height=ALT;const fg=filme.getContext('2d');
let quadro='';
function projetar(se){ // s negativo = intervalo, com contagem
  const k=se.f+':'+Math.floor(se.s*12);if(k===quadro)return false;quadro=k;
  const r=(x,y,w,h,c)=>{fg.fillStyle=c;fg.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},p=new Casa.Pen(filme,0,0),f=FILMES[se.f];
  const o=(x,y,a,b,c)=>p.oval(Math.round(x),Math.round(y),Math.max(1,Math.round(a)),Math.max(1,Math.round(b)),c);
  fg.imageSmoothingEnabled=false;r(0,0,LARG,ALT,'#0f0d18');
  if(se.s<0){r(0,0,LARG,ALT,'#2a1830');for(let i=0;i<LARG;i+=20)r(i,0,10,6,'#c4362f');E.centro(r,'A seguir',120,20,'#e2b8c8');E.linhas(f.nome,224,2).forEach((l,i)=>E.centro(r,l,120,34+i*18,'#fff1c4',2,'#00000066'));E.centro(r,'em '+Math.ceil(-se.s)+' s, pegue sua pipoca',120,82,'#ffffff');return true}
  let i=f.marcas.length-1;while(f.marcas[i]>se.s)i--;const d=f.cenas[i][0]*compasso(f),t=se.s-f.marcas[i],q={r,o,g:fg,t,k:Math.min(1,t/d)};
  fg.save();fg.beginPath();fg.rect(0,0,LARG,f.cenas[i][1]?CENA:ALT);fg.clip();f.cenas[i][2](q);fg.restore();
  if(f.cenas[i][1]){const l=E.linhas(f.cenas[i][1],228);l.forEach((x,j)=>E.centro(r,x,120,(l.length>1?80:85)+j*10,'#fff6dc'))}
  const a=Math.min(1,t*4,(d-t)*4);if(a<1){fg.globalAlpha=1-Math.max(0,a);r(0,0,LARG,f.cenas[i][1]?CENA:ALT,'#0f0d18');fg.globalAlpha=1}
  return true;
}
return{N,LARG,ALT,FILMES,sessao,projetar,tela:filme,PAUSA,CICLO,sorte};
};

/* ---------- a sala. Coordenadas da ilha; a tela fica na parede do fundo, à direita na imagem ---------- */
function salaDeCinema(E){
const Cinema=filmesDoCinema(E),{I,P,seat,art,seeded,C}=Casa.kit,N=Cinema.N,H=124,V='#7a1f35',V2='#5c1628',V3='#9c2f47';
const TELA=[6.5,16,15]; // onde a tela começa em x, altura de baixo e largura em ladrilhos
const cortina=(r,x,w,y,h)=>{for(let i=0;i<w;i++)r(x+i,y,1,h,[V2,V,V,V3,V,V2][i%6])};
const fundo=(r,w,h)=>{r(0,0,w,h,'#2a1830');for(let x=6;x<w;x+=12)for(let y=12+(x%24?6:0);y<h-14;y+=12)r(x,y,2,2,'#3a2342');
  cortina(r,30,40,8,h-22);cortina(r,314,40,8,h-22);cortina(r,30,324,2,14);for(let x=30;x<354;x+=18){r(x,16,18,2,C.gold);r(x+7,18,4,3,C.gold)}
  r(0,0,w,2,'#d6ab5c');r(0,h-14,w,14,'#1c1024');r(0,h-15,w,1,C.gold);r(62,h-14,260,3,'#4a2f55');[12,364].forEach(x=>{r(x,40,8,14,C.gold);r(x+1,34,6,8,'#ffe9b0');r(x-2,30,10,3,'#fff6dc')})};
const lado=(r,w,h)=>{r(0,0,w,h,'#2a1830');for(let x=6;x<w;x+=12)for(let y=12+(x%24?6:0);y<h-30;y+=12)r(x,y,2,2,'#3a2342');r(0,0,w,2,C.gold);r(0,h-28,w,28,V2);r(0,h-29,w,2,C.gold);for(let x=0;x<w;x+=16)r(x,h-26,1,24,V);r(0,h-3,w,3,'#1c1024');
  // letreiro da pipoca, acima do balcão
  r(196,26,62,24,'#1c1024');r(198,28,58,20,'#c4362f');for(let x=198;x<256;x+=6){r(x,26,2,2,'#ffe27a');r(x+3,48,2,2,'#ffe27a')}E.centro(E.placa(r,196,62),'PIPOCA',227,34,'#fff1c4')};
// poltronas em fila de seis: a frente e o encosto são partes separadas, para quem senta ficar entre as duas
const fila=(id,x,y)=>I(id,x,y,6,1,()=>[P([0,.1,0,6,.62,16],p=>{for(let i=0;i<6;i++){p.box(i+.04,.12,0,.92,.6,4,'#1c1024');p.box(i+.12,.12,4,.76,.6,5,V,V3);p.box(i-.02,.12,4,.12,.6,10,'#3a2342','#5a3a66')}p.box(5.9,.12,4,.12,.6,10,'#3a2342','#5a3a66')}),
  P([0,.74,0,6,.22,28],p=>{for(let i=0;i<6;i++){p.box(i+.08,.74,3,.84,.2,23,V,V3);p.quad([[i+.2,.95,7],[i+.8,.95,7],[i+.8,.95,22],[i+.2,.95,22]],V2);p.quad([[i+.4,.96,10],[i+.6,.96,10],[i+.6,.96,13],[i+.4,.96,13]],C.gold)}})],
  {label:'Poltrona',verb:'Sentar',seats:Array.from({length:6},(_,i)=>seat(x+i,y,'ny',10,.5,.42))});
const cartaz=(i,y)=>{const f=Cinema.FILMES[i],[a,b]=f.cartaz;return I('cartaz'+f.id,2,y,1,2,()=>[P([.01,.1,34,.05,1.8,62],p=>p.decal([.06,.1,96],'x',art(30,60,r=>{
    r(0,0,30,60,C.gold);r(2,2,26,56,a);r(2,40,26,18,'#1c1024');
    if(i===0){r(4,6,1,1,'#fff');r(22,9,2,2,'#fff');r(12,8,8,20,'#dfe4ea');r(13,5,6,3,'#cf4632');r(14,13,4,4,'#8fd3e6');r(9,22,3,8,'#cf4632');r(20,22,3,8,'#cf4632');r(13,28,6,6,'#f2a03c');r(14,33,4,4,'#ffe27a')}
    if(i===1){r(6,14,18,14,'#d9a14a');r(8,11,14,18,'#d9a14a');r(9,13,9,7,'#f2c669');r(4,31,22,3,'#fff')}
    if(i===2){r(8,18,14,4,'#fff6e0');[[5,15],[5,21],[20,15],[20,21]].forEach(([x,y])=>r(x,y,5,5,'#fff6e0'))}
    [44,49,54].forEach((y,j)=>r(6+j*2,y,18-j*4,2,b));})))],{label:'Cartaz: '+f.nome,verb:'Escolher a sessão',acoes:J=>[['Passar este filme para a sala',()=>escolher(J,i)]],noSolid:true,noShadow:true,use:[[2,y,'nx'],[2,y+1,'nx']]})};
const balcao=I('pipocaCine',4,14,1,4,()=>[P([.05,.05,0,.9,3.9,40],p=>{
  p.box(.05,.05,0,.9,3.9,16,'#c4362f');for(let i=0;i<8;i+=2)p.quad([[.96,.1+i*.48,1],[.96,.58+i*.48,1],[.96,.58+i*.48,14],[.96,.1+i*.48,14]],'#f7ecd0');p.box(0,0,16,1,4,2,C.gold,'#fff1c4');
  p.box(.15,.3,18,.7,1.2,18,'#d8ecec');p.quad([[.86,.35,19],[.86,1.45,19],[.86,1.45,28],[.86,.35,28]],'#f6d98a');const n=seeded(11);for(let i=0;i<26;i++){const [a,b]=p.pt(.86,.38+n()*1.02,19+n()*10);p.px(a,b,2,2,n()<.6?'#fff6dc':'#e8b53a')}p.box(.1,.25,36,.8,1.3,3,'#c4362f');
  [[2.1,'#f2a03c'],[2.6,'#a8562c'],[3.1,'#cfe08a']].forEach(([y,k])=>{p.box(.4,y,18,.25,.25,9,k);p.box(.38,y-.02,27,.29,.29,1,'#fffaf0')});})],{label:'Balcão da pipoca',verb:'Pedir',loja:[{nome:'Pipoca com manteiga',preco:4,tipo:'pipoca',frase:'Estalando ainda!'},{nome:'Refrigerante',preco:3,tipo:'refri',frase:'Bem gelado.'},{nome:'Chocolate quente',preco:4,tipo:'chocolate',frase:'Cuidado que está quente.'},{nome:'Pão de queijo',preco:3,tipo:'paodequeijo',frase:'Igual ao do filme!'}],use:[14,15,16,17].map(y=>[5,y,'nx'])});
const tela=E.vivo(I,P,'telaCine',6,2,16,1,[.5,.01,16,15,.05,100],p=>p.quad([[.5,.06,16],[15.5,.06,16],[15.5,.06,116],[.5,.06,116]],'#0f0d18'),p=>p.decal([.5,.06,116],'y',Cinema.tela),{label:'Tela',verb:'Ver de perto',semAndar:true,acoes:J=>[['Ver de perto',()=>verDePerto(J)]],noSolid:true,noShadow:true,use:[[13,4,'ny'],[14,4,'ny'],[12,4,'ny'],[15,4,'ny']]});
const saida=I('saidaCinema',13,18,2,1,()=>[P([.1,.15,0,1.8,.7,1],p=>{p.flat(.1,.15,1.8,.75,1,'#1c1024');p.flat(.2,.24,1.6,.57,1,C.gold)})],{label:'Saída para a rua',saida:true,use:[[13,18,'py'],[14,18,'py']]});
const NINA={age:'adulto',skin:'#87502f',hair:'cachos',hairColor:'#2b2230',top:'listrada',topColor:'#cf4632',bottomColor:'#23262e',head:'bone',headColor:'#cf4632',eyeColor:'#6e4128'};
const itens=E.ilha(N,[tela,...[0,1,2].map(i=>cartaz(i,4+i*3)),...[8,11,14].flatMap((y,j)=>[fila('filaA'+j,7,y),fila('filaB'+j,15,y)]),balcao,saida]);
const chao=(x,y)=>{const f=(v,m=1)=>((v%m)+m)%m,k=Cinema.sorte(Math.floor(x*7)+Math.floor(y*7)*31);
  if(x>13&&x<15&&y>6.6){const e=Math.min(x-13,15-x);return e<.08&&f(y,.8)<.3?'#ffe27a':e<.14?C.gold:k<.5?V:'#73203a'}
  if(y<4.4&&x>5&&x<23)return y>4.3?C.gold:f(y*2)<.08?'#3a2033':f(x*1.2+Math.floor(y*2)*.4,2)<.05?'#3a2033':'#6b3f3a';
  const a=f(x+y,2),b=f(x-y,2);return a<.1||b<.1?'#4a2f55':Math.hypot(a-1.05,b-1.05)<.2?'#8a6a3c':k<.5?'#33203c':'#301d39'};
Casa.juntar({n:N,nome:'Cinema',rect:[2,2,26,19],entrada:[13,17,'ne'],
  gente:[{id:'nina',nome:'Nina',rota:[[3,16,16,'se'],[3,14,9,'se']],look:NINA,falas:{oi:['Oi! Doce, salgada ou metade de cada?','Bem-vindo! A sessão não para nunca.'],papo:['O segredo é balançar o saquinho antes.','Já vi o do pão de queijo vinte vezes. Choro em todas.','Quem escolhe o filme é quem clica no cartaz.','Pode conversar baixinho. Eu finjo que não ouvi.'],sozinho:['Olha a pipoca!','Essa cena é a melhor.','Pipoca doce saindo!']}}],
  partilha:{cnFilme:v=>!!v&&typeof v==='object'&&Number.isInteger(v.f)&&!!Cinema.FILMES[v.f]&&Number.isFinite(v.t0)&&v.t0>0&&v.t0<Date.now()+60000},floor:chao,slab:['#1c1024','#3a2342'],zones:{cinema:['Cinema','',[N*Casa.UP+14,17]]},zone:()=>'cinema',
  // sala escura: a tela e o balcão clareiam em volta. Cada lâmpada: [x, y, raio]
  luz:{nome:'Cinema',fundo:'#120c1c',luz:'#8a80b4',aneis:[['#a79dca',1],['#c6bedd',.82],['#e6e0ee',.66],['#ffffff',.54]]},
  lamps:[[7,3],[10,3],[13,3],[16,3],[19,3],[21,3]].map(([x,y])=>[x-4,y-4,104]).concat([[4,15.5,120],[2,5,60],[2,8,60],[2,11,60]]),
  walls:E.cercas(N,[{id:'cineFundo',ax:'Y',c:2,a:2,b:26,h:H,tall:()=>true,face:fundo},{id:'cineLado',ax:'X',c:2,a:2,b:19,h:H,tall:()=>true,face:lado},{id:'cineRua',ax:'Y',c:19,a:2,b:26,doors:[13,14],tall:()=>false},{id:'cineDir',ax:'X',c:26,a:2,b:19,tall:()=>false}]),items:itens,
  chegou(J){const s=agora(J);J.diz(s.s<0?'A próxima sessão já vai começar.':'Passando agora: '+Cinema.FILMES[s.f].nome+'.'+(J.toque?' Toque na tela para ver de perto.':''))},
  saiu(J){som?.parar();J.calaTrilha(false)},
  // a câmera sobe para a tela, sem perder a pessoa de vista; sentado, sobe mais
  olha:J=>E.olha(J,14,2,66,J.eu.seat?.62:.42),
  passo(J){J.calaTrilha(true);som??=E.tocador(()=>J.som);const s=agora(J),f=Cinema.FILMES[s.f],q=Casa.itemSprites(tela,false,0)[0].img;
    if(Cinema.projetar(s)||folha!==q){folha=q;E.pintar([tela],0);E.repete()}
    som.passo({id:f.id,partitura:f.partitura,t0:s.t0,volume:.8})}
});
let som=null,folha=null;
const agora=J=>Cinema.sessao(Date.now(),J.estado('cnFilme')||null);
const escolher=(J,f)=>{J.muda('cnFilme',{f,t0:Date.now()+6000});J.anuncia('Vai começar: '+Cinema.FILMES[f].nome+'!')};
const verDePerto=J=>E.perto(J,'Cinema',Cinema.tela);
}
Casa.PLACES[12]={n:12,rect:[0,0,0,0],precisa:Lugares.junto('aovivo').then(ok=>{if(ok)salaDeCinema(AoVivo);else delete Casa.PLACES[12]})};
