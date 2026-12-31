(function(){
'use strict';
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calme=matchMedia('(prefers-reduced-motion: reduce)').matches,fin=matchMedia('(pointer: fine)').matches,racine=document.documentElement;
gsap.registerPlugin(ScrollTrigger,SplitText);
if(!calme)racine.classList.add('anim');

/* ---------- 2. Défilement amorti ---------- */
var lenis=null;
if(!calme){
  lenis=new Lenis({lerp:.1});lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
  $$('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var c=$(a.getAttribute('href'));if(!c)return;e.preventDefault();lenis.scrollTo(c,{offset:-72,duration:1.5});});});
}

/* ---------- 3. Le fil rouge : quatre outils et quarante-huit tâches ---------- */
var N=48,TAU=Math.PI*2,Q=Math.PI/2,
 COL=[[31,59,255],[10,22,144],[157,172,255],[11,11,11]],MIL=[[128,146,255],[116,130,220],[205,212,255],[132,132,142]],PAP=[245,244,240],
 INC=[1.25,-1.08,1.18,-1.36,.72,-.62],AZ=[-.32,.42,1.08,-.87,1.57,.17];
var fond=$('#fil'),dev=$('#devant'),c=fond.getContext('2d'),d=dev.getContext('2d'),W=0,H=0,mob=false,M=null,TR=[],lignes=[];
function mix(a,b,t){return a+(b-a)*t}
function cl(x){return x<0?0:x>1?1:x}
function doux(x){x=cl(x);return x*x*(3-2*x)}
function hasard(i,g){var x=Math.sin(i*127.1+g*311.7)*43758.5453;return x-Math.floor(x)}
function teinte(a,b,t){return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)]}
function rgb(a){return'rgb('+(a[0]|0)+','+(a[1]|0)+','+(a[2]|0)+')'}
function base(o,x){for(var k in x)o[k]=x[k];return o}
var PAL=COL.map(function(x,k){var o=[];for(var i=0;i<64;i++){var u=i/63;o.push(rgb(u<.5?teinte(x,MIL[k],u*2):teinte(MIL[k],PAP,u*2-1)))}return o});

function taille(){
  W=racine.clientWidth;H=innerHeight;mob=W<=900;if(PA){PA.taille(W,H);ryPair=1;return}var k=Math.min(devicePixelRatio||1,W*H>2.6e6?1.5:2);
  [[fond,c],[dev,d]].forEach(function(a){a[0].width=Math.round(W*k);a[0].height=Math.round(H*k);a[1].setTransform(k,0,0,k,0,0)});
}
function boite(s){var r=(typeof s==='string'?$(s):s).getBoundingClientRect();return{x:r.left,y:r.top+scrollY,w:r.width,h:r.height}}
/* position de chaque repère de la page, puis des passages d'une scène à l'autre */
function mesure(){
  var P=boite('#passage'),D=boite('.doc'),co=boite('.col-doc'),cl0=boite('.colle'),p=boite('.pile'),q=boite('.portrait'),fe=boite('#feuille').y,
   pas=$$('.etapes .pt').map(function(e){var b=boite(e);return{x:b.x+b.w/2,y:b.y+b.h/2}}),h=H,max=racine.scrollHeight-h-4;
  /* L : défilement pendant lequel le passage reste à l'écran ; D : place exacte de la feuille dans la démonstration */
  M={P:P.y,L:Math.max(1,P.h-h),pc:P.y+P.h/2,D:{x:D.x,y:co.y+D.y-cl0.y,w:D.w,h:D.h},pi:p,pas:pas,q:{x:q.x+q.w/2,y:q.y+q.h/2,r:q.w/2},mg:boite('#accords h2').x};
  M.d0=M.P+.90*M.L;M.d1=Math.max(M.d0+.3*h,M.D.y-(mob?h*.24:Math.max(104,h*.13)));
  var L=[[P.y-.8*h,P.y-.02*h],[P.y+(calme?.5*h:M.L-.1*h),P.y+(calme?.9*h:M.L+.35*h)],[pas[0].y-.95*h,pas[0].y-.5*h],[fe-.5*h,fe-.1*h],[M.q.y-1.2*h,M.q.y-1.05*h],[M.q.y-.98*h,M.q.y-.55*h]];
  TR=suite(L,max);
  /* le papier en 3D : tempête, anneau, repos, accords, temps passé, rendez-vous */
  PT=suite([[P.y-.74*h,P.y+.02*h],[P.y+.92*M.L,P.y+M.L+.12*h],[pas[0].y-.98*h,pas[0].y-.62*h],[p.y-1.1*h,p.y-.8*h],[M.q.y-1.05*h,M.q.y-.62*h]],max);
  NU=[P.y-.46*h,P.y-.12*h,P.y+.62*M.L,P.y+.96*M.L];
}
function suite(L,max){L.forEach(function(r,i){if(i)r[0]=Math.max(r[0],L[i-1][1]);r[1]=Math.max(r[0]+1,Math.min(r[1],Math.max(max,r[0]+1)))});return L}

/* caméra : un point 3D devient un point à l'écran */
var o3=[0,0,0,0];
function cam(x,y,r,rx,ry){return{x:x,y:y,R:r,a:Math.sin(rx),b:Math.cos(rx),e:Math.sin(ry),f:Math.cos(ry)}}
function proj(k,x,y,z){
  var x1=x*k.f+z*k.e,z1=z*k.f-x*k.e,y1=y*k.b-z1*k.a,z2=y*k.a+z1*k.b,p=3.4/(3.4-z2);
  o3[0]=k.x+x1*k.R*p;o3[1]=k.y+y1*k.R*p;o3[2]=p;o3[3]=z2;return o3;
}
function rail(k,t,fan){
  var x=Math.cos(t),y=Math.sin(t),i=INC[k]*fan,a=AZ[k]*fan,y1=y*Math.cos(i),z=y*Math.sin(i);
  return proj(K,x*Math.cos(a)-y1*Math.sin(a),x*Math.sin(a)+y1*Math.cos(a),z);
}

var th=0,tps=0,flot=0,sx=0,sy=0,bx=0,by=0,px=-999,py=-999,I={rail:0,vit:16,ca:0},K,C,A,B,pA=0,yy=0,PC=[],FA=[],FB=[],TE=[],flotV=0,devSale=false;

/* réglages communs, puis variantes par scène */
function ann(x){return base({x:W/2,y:H/2+36,R:mob?Math.min(W*.44,H*.36):Math.min(Math.max(H*.42,300),W*.3),rx:0,ry:0,fan:0,rail:0,tr:.1,tete:12,orb:1,ca:1,lien:0,la:0},x)}
function port(x){return base({x:M.q.x,y:M.q.y-yy,R:M.q.r*.92,rx:.1,ry:-.15,fan:.92,rail:1,tr:.75,tete:mob?8:11,orb:1,ca:1,lien:0,la:0},x)}
function lienP(k,s){var r=proj(K,Math.cos(th+(k+s)*Q),Math.sin(th+(k+s)*Q),0);return[r[0],r[1],r[2],r[3]]}
function poussiere(i,o){var r=rail(i%6,th*.55*(i%2?1:-1)+i*2.4,C.fan);o.x=r[0];o.y=r[1];o.r=1.7*r[2];o.a=.5*C.rail;o.c=[96,100,130]}
function circuit(i,o){var u=((i/N+flot)%1+1)%1*4,p=lienP(u|0,u%1);o.x=p[0];o.y=p[1];o.r=2.7*p[2];o.a=.95;o.c=COL[0]}
/* Accords : chaque outil devient une étape */
function pasP(u){var a=M.pas[0],b=M.pas[3];return[mix(a.x,b.x,u),mix(a.y,b.y,u)-yy]}
function avancePas(){return cl((yy-(M.pas[0].y-.8*H))/(.42*H+(M.pas[3].y-M.pas[0].y)))}
function file(i,o){var u=(i/N+tps*.03)%1,p=pasP(u);o.x=p[0];o.y=p[1];o.r=2;o.a=u<avancePas()?.75:0;o.c=COL[0]}
function chemin(a){
  var p=pasP(0);c.lineWidth=1;c.strokeStyle='rgba(11,11,11,'+.16*a+')';c.beginPath();c.moveTo(p[0],p[1]);p=pasP(1);c.lineTo(p[0],p[1]);c.stroke();
  c.strokeStyle='rgba(31,59,255,'+.8*a+')';p=pasP(0);c.beginPath();c.moveTo(p[0],p[1]);p=pasP(avancePas());c.lineTo(p[0],p[1]);c.stroke();
}
function rien(f){return function(i,o){f(i,o);o.a=0}}

var SC=[
 {n:'hero',g:function(){return ann({R:mob?W*.74:Math.min(W*.37,H*.68),rx:.12,ry:-.18,fan:1,rail:1,tr:1.2,tete:mob?15:23})},nd:poussiere},
 {n:'anneau',g:function(){return ann({lien:1,la:1,tr:.42,tete:mob?10:14,y:calme?M.pc-yy:H/2+36-Math.max(0,yy-M.P-M.L)})},nd:circuit},
 {n:'repos',g:function(){return ann({ca:0,tete:mob?10:14,y:calme?M.pc-yy:H/2+36-Math.max(0,yy-M.P-M.L)})},nd:rien(circuit)},
 {n:'accords',g:function(){return ann({orb:0,tete:9})},com:function(k){var p=M.pas[k];return[p.x,p.y-yy,1]},nd:file,tr:chemin,nait:rien(file)},
 {n:'feuille',g:function(){return ann({orb:0,ca:0,tete:9})},com:function(k){var p=M.pas[k];return[p.x,p.y-yy,1]},nd:rien(file)},
 {n:'avant',g:function(){return port({ca:0,rail:0})},nd:rien(poussiere)},
 {n:'rendez-vous',g:function(){return port({})},nd:function(i,o){poussiere(i,o);o.a*=.8}}];

/* place d'un outil : sur son orbite, à sa place libre, ou entre les deux */
function comPos(k,t){
  var p=C.saut?(pA<.5?0:1):doux(pA*1.35-.35*k/3),w=mix(A.g0.orb,B.g0.orb,p),f=null,x=0,y=0,s=1,z=0,r;
  if(A.com&&B.com){f=FA[k];var g=FB[k];x=mix(f[0],g[0],p);y=mix(f[1],g[1],p);s=mix(f[2],g[2],p)}
  else if(A.com||B.com){f=A.com?FA[k]:FB[k];x=f[0];y=f[1];s=f[2]}
  if(w>0||!f){r=rail(k,t+k*Q,C.fan);z=r[3];if(f){x=mix(x,r[0],w);y=mix(y,r[1],w);s=mix(s,r[2],w)}else{x=r[0];y=r[1];s=r[2]}}
  return[x,y,s,z];
}
function comete(k,arriere,avant){
  var r0=C.tete*C.ca*I.ca*(k===2?1.12:1);if(r0<.3)return;
  var L=C.tr*(1+flotV),n=L<.12?0:Math.max(1,Math.min(150,Math.ceil(L*C.R/(r0*.28)))),pts=[];
  for(var j=n;j>=0;j--){
    var u=n?j/n:0,p=comPos(k,th-u*L),r=r0*p[2]*(1-.7*u),ix=Math.min(63,(u*63+Math.max(0,-p[3])*9)|0),q=avant&&p[3]>=0?avant:arriere;
    q.fillStyle=PAL[k][ix];q.beginPath();q.arc(p[0],p[1],r,0,TAU);q.fill();
    if(u<.42)pts.push([p[0],p[1],r,ix]);
  }
  TE[k]=pts;
}
/* le titre passe en blanc là où une comète foncée le traverse */
function inverse(){
  lignes.forEach(function(l){var g=document.createRange();g.selectNodeContents(l.el);l.r=g.getBoundingClientRect();var m=l.el.parentNode;l.c=m.className&&String(m.className).indexOf('lg-mask')>=0?m.getBoundingClientRect():l.r;l.o=+getComputedStyle(l.o9).opacity*+getComputedStyle(l.o8).opacity});
  [1,3,0].forEach(function(k){
    var p=TE[k];if(!p||!p.length)return;var x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
    p.forEach(function(q){x0=Math.min(x0,q[0]-q[2]);x1=Math.max(x1,q[0]+q[2]);y0=Math.min(y0,q[1]-q[2]);y1=Math.max(y1,q[1]+q[2])});
    lignes.forEach(function(l){
      var r=l.r;if(r.right<x0||r.left>x1||r.bottom<y0||r.top>y1||l.o<.05)return;
      devSale=true;d.save();d.globalAlpha=l.o;d.beginPath();d.rect(r.left-2,Math.max(r.top,l.c.top),r.width+4,Math.max(0,Math.min(r.bottom,l.c.bottom)-Math.max(r.top,l.c.top)));d.clip();d.beginPath();
      p.forEach(function(q){if(q[3]<24){d.moveTo(q[0]+q[2],q[1]);d.arc(q[0],q[1],q[2],0,TAU)}});d.clip();
      p.forEach(function(q){d.fillStyle=PAL[k][q[3]];d.beginPath();d.arc(q[0],q[1],q[2],0,TAU);d.fill()});
      d.font=l.f;d.letterSpacing=l.s;d.textBaseline='alphabetic';if(l.m===undefined)l.m=d.measureText('x').fontBoundingBoxAscent;
      d.fillStyle='#fff';d.fillText(l.t,r.left,r.top+l.m);d.restore();
    });
  });
}

/* ---------- la matière en 3D : ce que la page lui demande à chaque image ---------- */
var PA=null,prise=false,PT=[],NU=[0,1,2,3],cvp=$('#papier'),X3={ne:0,as:0,ma:0,po:0,at:0,sc:0},cible3=null,V={n:0},pos3=null,DT=[],ondes=[-1,-1,-1],io=0,ec=0,ecB=0,avance=0,vent=0,nuit=0;
var BR=[[2.9,10],[3.1,9.5],[3.2,6],[3.2,6],[3.2,6],[3.2,6]];
function qx(a,t){var s=Math.sin(t/2);return[a[0]*s,a[1]*s,a[2]*s,Math.cos(t/2)]}
function qf(a,b){return[a[3]*b[0]+b[3]*a[0]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]+b[3]*a[1]+a[2]*b[0]-a[0]*b[2],a[3]*b[2]+b[3]*a[2]+a[0]*b[1]-a[1]*b[0],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]]}
/* la feuille de l'accueil : à droite du champ, au centre quand l'IA la lit, puis à la place exacte du document qu'elle rédige */
function vedetteAccueil(a,u,v){
  var libre=a-(Math.min(720,W-40)/2+18)/u,ts=mob||libre<.3?0:Math.min(.47,libre*.70/1.13),na=doux((X3.ne-.55)/.45),k=X3.ma,z1=.9,kz=(PA.D-z1)/PA.D,s1=Math.min(1.5/1.414,2*a*.82)*kz,w=1-k,po=X3.po;
  if(ts||k)PA.imprime();
  var x=mix(a-libre*.5+v*.35,0,k)*(k<.001?(PA.D-.3)/PA.D:1),y=mix(-.10+Math.sin(tps*.6)*.025+v*1.7,-.02,k),z=mix(.3+v*.5,z1,k),s=mix(ts*na*(v<.82?1:0),s1,k),vol=Math.sin(Math.PI*po);
  if(po&&cible3){var q=cible3.getBoundingClientRect();x=mix(x,(q.left+q.width/2-W/2)/u*kz,po);y=mix(y,-(q.top+q.width*.707-H/2)/u*kz,po)+.05*vol;s=mix(s,q.width/u*kz,po)*(1-.012*po)}
  if(X3.at)s=0;
  return{note:false,mb:.10*Math.sin(tps*.8)*(k<.5?1:0)+.16*vol,bv:0,mp:[x,y,z,s],
   mq:qf(qf(qx([0,1,0],(-.34+.07*Math.sin(tps*.45)+sx*.12)*w-.30*vol),qx([1,0,0],(.06+.05*Math.sin(tps*.5)+sy*.1)*w+.12*vol)),qx([0,0,1],(-.055+.02*Math.sin(tps*.37))*w+.06*vol))};
}
/* la note : elle sort seule de l'anneau, se laisse lire, puis se pose à sa place dans la démonstration */
function vedetteNote(a,u,T,d){
  var e1=doux((T+.14)/.42),e2=doux((T-.44)/.34),e3=doux(d/.8),ex=doux(d/.4),wa=mob?.34:.41,wb=Math.min(.80*2/1.414,1.66*a),z=mix(mix(-10,.2,e1),.9,e2),
   s=mix(wa*(PA.D-.2)/(PA.D-z),wb,e2),x=0,y=mix(mix(.02,mob?.36:.38,e1),-.045,e2),v=1-e2,vol=Math.sin(Math.PI*e3);
  s=mix(s,M.D.w/u,e3);x=mix(x,(M.D.x+M.D.w/2-W/2)/u,ex);y=mix(y,-(M.D.y-yy+M.D.w*.707-H/2)/u,e3);
  var k=(PA.D-z)/PA.D;
  return{note:true,bv:1-doux(e1*1.5),mb:(.13+.05*Math.sin(tps*.8))*v+.12*vol,mp:[x*k,y*k,z,d>=1?0:s*k],
   mq:qf(qf(qx([0,1,0],((1-e1)*3.4-.20+.07*Math.sin(tps*.45)+sx*.12)*v-.16*vol),qx([1,0,0],(.06+.05*Math.sin(tps*.5)+sy*.1)*v+.10*vol)),qx([0,0,1],((1-e1)*.7-.05)*v+.05*vol))};
}
var docO=-1,posee=false,posees=[];
function placeDoc(o){if(o===docO)return;docO=o;var e=$('.doc');e.style.opacity=o>=1?'':o;e.style.pointerEvents=o>.5?'':'none'}
function pose3(){if(posee)return;posee=true;posees.forEach(function(f){f()})}
/* la note est imprimée avec les mots de la page, à leur place exacte */
var aNoter=true;
function imprimeNote(){
  aNoter=false;var doc=$('.doc'),r=doc.getBoundingClientRect(),L=[],g=document.createRange(),b=document.createElement('canvas').getContext('2d');if(!r.width)return;
  $$('.nature b,.nature small,.calque',doc).forEach(function(e){
    var st=getComputedStyle(e),pol=st.fontWeight+' '+st.fontSize+' "Mona Sans",sans-serif',w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT),n,m,re=/[^\s-]*-|[^\s-]+/g,cou=st.color;
    b.font=pol;var mo=b.measureText('x'),as=mo.fontBoundingBoxAscent,de=mo.fontBoundingBoxDescent;
    while((n=w.nextNode())){var qui=n.parentElement.closest('.qui'),cn=qui?getComputedStyle(qui).color:cou;while((m=re.exec(n.data))){g.setStart(n,m.index);g.setEnd(n,m.index+m[0].length);var q=g.getBoundingClientRect();if(q.width)L.push({t:m[0],x:q.left-r.left,y:q.top-r.top+(q.height-as-de)/2+as,z:parseFloat(st.fontSize),g:st.fontWeight,s:parseFloat(st.letterSpacing)||0,c:cn,b:!!qui})}}
  });
  var na=$('.texte',doc),bo=parseFloat(getComputedStyle(na).borderTopWidth);if(bo){var qn=na.getBoundingClientRect();L.push({r:qn.width,x:qn.left-r.left,y:qn.top-r.top,c:getComputedStyle(na).borderTopColor})}
  PA.note(L,r.width);
}
function matiere(dt){
  var a=W/H,u=H/2,n=0,i,p,v=yy/H;
  while(n<PT.length-1&&yy>=PT[n][1])n++;p=cl((yy-PT[n][0])/(PT[n][1]-PT[n][0]));
  /* le papier suit le défilement avec un peu d'inertie, jamais par à-coups */
  var vise=n+p;if(pos3===null||Math.abs(vise-pos3)>1.7)pos3=vise;else{var pm=dt*1.6;pos3+=Math.max(-pm,Math.min(pm,(vise-pos3)*(1-Math.exp(-dt*9))));if(Math.abs(vise-pos3)<.0008)pos3=vise}
  n=Math.min(PT.length-1,Math.floor(pos3));p=cl(pos3-n);
  avance+=dt*(.0065+flotV*.03+X3.as*.05);ec+=(ecB-ec)*(1-Math.exp(-dt*3));vent+=((fin&&px>0?1:0)-vent)*(1-Math.exp(-dt*3));
  for(i=0;i<3;i++)if(ondes[i]>=0){ondes[i]+=dt*.85;if(ondes[i]>1)ondes[i]=-1}
  nuit=doux((yy-NU[0])/(NU[1]-NU[0]))*(1-doux((yy-NU[2])/(NU[3]-NU[2])));racine.classList.toggle('nuit',nuit>.5);racine.classList.toggle('nu',yy<M.P+M.L+.45*H);
  var T=(yy-M.P)/M.L,d=cl((yy-M.d0)/(M.d1-M.d0)),r=v<.82||X3.ma&&!X3.at?vedetteAccueil(a,u,v):vedetteNote(a,u,T,d),pl=doux((T-.3)/.3)*(1-doux((yy-M.d1)/(.5*H)));
  if(aNoter&&(v>.3||tps>4)&&document.fonts.status==='loaded')imprimeNote();
  placeDoc(cl((d-.8)/.15));if(d>=.95)pose3();
  var at=doux(X3.at)*(1-cl(v*1.5));var EX=function(x){return(x-W/2)/u},EY=function(y){return-(y-yy-H/2)/u},p0=M.pas[0],p3=M.pas[3],co=Math.min(M.pi.w/7,mob?52:84);
  var s={nuit:nuit,t:tps,a:n,b:n+1,p:p,av:avance+Math.max(0,v)*.075,ne:X3.ne,ec:ec*(1-cl(v*2)),as:X3.as,ouv:doux((T-.42)/.5),el:mob?[.62,1.12]:[Math.max(.8,Math.min(1.32,a*.80)),1.02],an:mob?[Math.max(.92,a*1.9),.90]:[Math.min(1.17,a*.72),1.12],
   so:[px>0?(px-W/2)/u:9,px>0?-(py-H/2)/u:9],vent:vent*(n===0?1:.55),mp:r.mp,mq:r.mq,mb:r.mb,bv:r.bv,note:r.note,on:ondes,ry:-sx*.085*(1-pl)*(1-X3.po*(1-X3.at)),rx:-sy*.055*(1-pl)*(1-X3.po*(1-X3.at)),scan:X3.sc,haut:1,dens:(mob?.72:.62)*(1-.35*at),oeil:mob?[a*mix(1.02,1.5,at),mix(.80,1.3,at)]:[mix(Math.min(1.02,a*.66),a*.96,at),mix(.82,1.08,at)],brume:[mix(mix(BR[n][0],BR[n+1][0],p),2.2,at),mix(mix(BR[n][1],BR[n+1][1],p),5.2,at)],
   pa:[EX(p0.x),EY(p0.y),EX(p3.x),EY(p3.y)],pv:avancePas(),po:[EX(M.q.x),EY(M.q.y),M.q.r/u],ma:mob?0:M.mg/u,def:v,
   pi:[EX(M.pi.x+co*.72),EY(M.pi.y+M.pi.h-(mob?26:46)),co*.8/u,V.n*doux((yy-(M.pi.y-1.02*H))/(.5*H))],pj:[co/u,(M.pi.h-70)/100/u,.42,0]};
  if(!PA.dessine(s))return finPapier();
  if(X3.ouvre&&PA.pret()){var ou=X3.ouvre;X3.ouvre=null;requestAnimationFrame(function(){requestAnimationFrame(ou)})}
  if(X3.go&&PA.pret()){X3.go=0;gsap.to(X3,{ne:1,duration:2.6,ease:'power2.out'})}
}
/* appareil qui peine : 60 images régulières plutôt que 120 irrégulières, puis moins de finesse */
var CAD=1,ryPair=0,ryReste=0,ryBase=1,ryMauvais=0,ryPasse=.7,ryDuree=0,ryBons=0,ryMontees=0,ryFige=false;
function cadence(d){
  /* onglet caché, saisie en cours ou longue absence : on repart de zéro */
  if(document.hidden||!PA.pret()||X3.as||X3.po&&!X3.at||d>.6){DT=[];ryDuree=0;ryPasse=.3;return}
  if(ryPasse>0){ryPasse-=d;return}
  /* fenêtre d'une demi-seconde environ, même quand les images sont rares */
  DT.push(d);ryDuree+=d;if(DT.length<30&&(ryDuree<.6||DT.length<8))return;
  /* un arrêt isolé (capture, autre logiciel) ne compte pas : on écarte la pire image, une seule */
  var s=DT.sort(function(a,b){return a-b});DT=[];ryDuree=0;s.pop();
  var n=s.length,m=s[n>>1],moy=s.reduce(function(a,b){return a+b},0)/n;ryBase=Math.min(ryBase,s[Math.floor(n/3)]);
  var seuil=Math.max(.0185,ryBase*1.6),tard=s.filter(function(x){return x>seuil}).length/n;
  if(m>.0205||tard>.2||moy>.030){ryBons=0;
    if(++ryMauvais>1||moy>.030){if(CAD===1&&ryBase<.0125)CAD=2;else{PA.allege(moy>.045?2:1);if(ryMontees>0)ryFige=true}ryPair=1;ryMauvais=0;ryPasse=.35}}
  else{ryMauvais=0;
    /* ralentissement passager : on remonte en finesse, une seule fois par niveau */
    if(tard<.06&&++ryBons>7&&!ryFige){ryBons=0;if(PA.remonte()){ryMontees++;ryPair=1;ryPasse=.35}}}
}
function finPapier(){PA=null;racine.classList.remove('papier','nuit','nu');placeDoc(1);pose3();taille();ScrollTrigger.refresh();}

var POUS=[];for(var ip=0;ip<64;ip++)POUS.push([hasard(ip,21),hasard(ip,22),mix(.12,.9,hasard(ip,23))]);
var ETAPE=null,oa={},ob={},cout=0,nb=0,pire=0;
function vide(o){o.x=o.y=o.r=o.a=0;o.pa=0;o.an=0;o.c=PAP}
function fini(t0){var x=performance.now()-t0;cout+=x;nb++;if(x>pire)pire=x}
function dessineSiCalme(){if(calme&&M)dessine(0,16)}
function dessine(t,dt){
  if(!M)return;var t0=performance.now(),i,k,p,z,m,vrai=(dt||16)/1000;dt=Math.min(.05,vrai);yy=scrollY;
  var v=lenis?Math.abs(lenis.velocity||0):0;flotV+=(Math.min(v*.012,.7)-flotV)*(1-Math.exp(-dt*6));
  if(!calme){tps+=dt;th+=dt*(.34*I.vit+flotV*1.6);flot+=dt*(.02+flotV*.05);var q=1-Math.exp(-dt*2.4);sx+=(bx-sx)*q;sy+=(by-sy)*q}
  var n=0;while(n<TR.length-1&&yy>=TR[n][1])n++;
  pA=cl((yy-TR[n][0])/(TR[n][1]-TR[n][0]));if(calme)pA=pA<.5?0:1;
  A=SC[n];B=SC[n+1];A.g0=A.g();B.g0=B.g();
  if(ETAPE)ETAPE(yy<M.P-(PA?.07:.3)*H?-1:yy<M.P+(PA?.40:.92)*M.L?0:1);
  if(PA){cadence(vrai);ryReste+=dt;if(CAD>1&&(ryPair^=1)){fini(t0);return}matiere(ryReste);ryReste=0;if(PA){fini(t0);return}}
  var saut=n>=2&&n<=4,voile=saut?Math.abs(1-2*pA):1,e=saut?(pA<.5?0:1):doux(pA);C={};for(k in A.g0)C[k]=mix(A.g0[k],B.g0[k],e);
  C.rail*=I.rail;C.ca*=voile;C.la*=voile;C.saut=saut;K=cam(C.x,C.y,C.R,C.rx+sy*.16,C.ry+sx*.24);
  c.clearRect(0,0,W,H);if(devSale){d.clearRect(0,0,W,H);devSale=false}
  /* poussière en profondeur : la parallaxe continue de toute la page */
  c.fillStyle='rgba(11,11,11,.13)';
  for(i=0;i<(mob?30:64);i++){p=POUS[i];var Y=((p[1]*H*1.3-yy*p[2]*.42)%(H*1.3)+H*1.3)%(H*1.3)-H*.15;c.beginPath();c.arc(p[0]*W-sx*26*p[2],Y-sy*16*p[2],.7+p[2]*1.3,0,TAU);c.fill()}
  var pres=n>=5;if(n===0)C.la*=cl((pA-.7)/.3);
  /* orbites */
  if(C.rail>.004)for(k=0;k<6;k++){
    var tour=TAU*cl(I.rail*1.25-k*.05),der=null;
    for(i=0;i<=96;i++){p=rail(k,th*.08+k+i/96*tour,C.fan);
      if(der){var g=pres&&p[3]>0?d:c;if(g===d)devSale=true;g.strokeStyle='rgba(11,11,11,'+(C.rail*mix(.07,.22,cl(p[3]*.5+.5))).toFixed(3)+')';g.lineWidth=1;g.beginPath();g.moveTo(der[0],der[1]);g.lineTo(p[0],p[1]);g.stroke()}
      der=[p[0],p[1]]}
  }
  for(k=0;k<4;k++){FA[k]=A.com?A.com(k).slice(0,3):null;FB[k]=B.com?B.com(k).slice(0,3):null}
  for(k=0;k<4;k++)PC[k]=comPos(k,th);
  /* liaisons */
  if(C.la>.01){c.lineWidth=1.2;c.strokeStyle='rgba(11,11,11,'+.42*C.la+')';for(k=0;k<4;k++){c.beginPath();for(i=0;i<=44;i++){p=lienP(k,i/44);if(i)c.lineTo(p[0],p[1]);else c.moveTo(p[0],p[1])}c.stroke()}}
  if(A.tr&&pA<.6)A.tr(1-doux(pA/.6));
  if(B.tr&&pA>.35)B.tr(doux((pA-.35)/.65));
  /* tâches */
  for(i=0;i<N;i++){
    vide(oa);if(B.nait&&pA>0)B.nait(i,oa);else A.nd(i,oa);var h=hasard(i,7),pi=doux(pA*1.6-.6*h);if(pi>0){vide(ob);B.nd(i,ob)}else base(ob,oa);
    var x=mix(oa.x,ob.x,pi),y=mix(oa.y,ob.y,pi),al=mix(oa.a,ob.a,pi),rr=mix(oa.r,ob.r,pi),pa=mix(oa.pa,ob.pa,pi),co=pi<=0?oa.c:pi>=1?ob.c:teinte(oa.c,ob.c,pi);
    if(pi>0&&pi<1){var dx=ob.x-oa.x,dy=ob.y-oa.y,ar=Math.sin(Math.PI*pi)*.2*(h>.5?1:-1);x-=dy*ar;y+=dx*ar}
    if(al<.01||x<-30||x>W+30||y<-30||y>H+30)continue;
    if(fin&&n>0){var ex=x-px,ey=y-py,ed=Math.hypot(ex,ey);if(ed<120&&ed>.1){var f=(1-ed/120)*(1-ed/120)*34;x+=ex/ed*f;y+=ey/ed*f}}
    c.globalAlpha=al;
    if(pa>.05){
      var w=rr*mix(1,1.8,pa),hh=rr*mix(1,2.4,pa);c.save();c.translate(x,y);c.rotate(mix(oa.an,ob.an,pi)*pa);
      c.fillStyle='#fff';c.strokeStyle='rgba(11,11,11,.55)';c.lineWidth=1;c.beginPath();c.rect(-w/2,-hh/2,w,hh);c.fill();c.stroke();
      if(pa>.6&&rr>6){c.beginPath();c.moveTo(-w*.28,-hh*.2);c.lineTo(w*.28,-hh*.2);c.moveTo(-w*.28,hh*.05);c.lineTo(w*.14,hh*.05);c.stroke()}
      c.restore();
    }else{c.fillStyle=rgb(co);c.beginPath();c.arc(x,y,rr,0,TAU);c.fill()}
  }
  c.globalAlpha=1;
  /* outils, du plus loin au plus proche */
  TE=[];if(pres)devSale=true;
  [0,1,2,3].sort(function(a,b){return PC[a][3]-PC[b][3]}).forEach(function(k){comete(k,c,pres?d:null)});
  if(n===0&&yy<H&&!PA&&'letterSpacing' in d&&lignes.length)inverse();
  fini(t0);
}
/* l'IA prend la phrase du visiteur : la feuille vient au centre, avale la tempête, est lue, puis devient le document à l'écran */
function prend(t,doc,montre){
  if(!PA||calme||X3.at||X3.ne<.9||scrollY>H*1.1){montre();if(PA){PA.ecrit(t);X3.at=1;X3.ma=1}return Promise.resolve()}
  PA.ecrit(t);prise=true;ecB=0;cible3=doc;
  return new Promise(function(r){
    gsap.set(doc,{opacity:0});
    gsap.timeline({onComplete:r}).to('.repos',{opacity:0,duration:.35,ease:'power2.out'},0).to(X3,{ma:1,duration:.85,ease:'power3.inOut'},0).to(X3,{as:1,duration:1.45,ease:'power1.in'},.15)
      .fromTo(X3,{sc:.001},{sc:1,duration:.95,ease:'sine.inOut'},.7).call(montre,null,1.6).to(X3,{po:1,duration:.85,ease:'power3.inOut'},1.68)
      .to(doc,{opacity:1,duration:.16,ease:'none',clearProps:'opacity'},2.40).call(function(){X3.at=1;X3.as=0;X3.sc=0;X3.ne=0;gsap.to(X3,{ne:1,duration:2.4,ease:'power2.out'})},null,2.58);
  });
}
function rend(){gsap.killTweensOf(X3);prise=false;X3.ma=X3.po=X3.at=X3.sc=X3.as=0;gsap.set('.repos',{clearProps:'opacity'});if(calme){X3.ne=1;dessineSiCalme();return}X3.ne=0;gsap.to(X3,{ne:1,duration:2,ease:'power2.out'})}
window.__bwb={prend:prend,rend:rend,phrase:function(t){if(PA&&!prise)PA.ecrit(t)},onde:function(){if(PA){ondes[io]=0;io=(io+1)%3}},ecoute:function(v){ecB=v?1:0},matiere:function(){return PA?Object.assign(PA.etat(),{cadence:CAD}):null},pile:function(n){if(calme)V.n=n;else gsap.to(V,{n:n,duration:.9,ease:'power2.out',overwrite:true})},va:function(s){if(lenis){lenis.animatedScroll=lenis.targetScroll=scrollY;lenis.scrollTo(s==='#haut'?0:$(s),{offset:s==='#haut'?0:-72,duration:1.5,force:true})}else $(s).scrollIntoView()},cout:function(){var r=[cout/Math.max(1,nb),pire,nb];cout=nb=pire=0;return r},scene:function(){return A.n+'>'+B.n+' '+pA.toFixed(2)}};

/* ---------- 4. Textes et blocs ---------- */
function suis(els,o8){els.forEach(function(e){var s=getComputedStyle(e);lignes.push({el:e,o9:o8,o8:o8.closest('[data-v]')||o8,t:e.textContent.trim(),f:s.fontWeight+' '+s.fontSize+' "Mona Sans",sans-serif',s:s.letterSpacing==='normal'?'0px':s.letterSpacing})})}
function titre(bouge){
  SplitText.create('.hero h1',{type:'lines',mask:'lines',linesClass:'lg',autoSplit:true,onSplit:function(s){
    lignes=[];suis(s.lines,$('.hero h1'));
    ['.repere','.sous'].forEach(function(q){var e=$('.hero '+q);if(e._s)e._s.split();else e._s=SplitText.create(e,{type:'lines'});suis(e._s.lines,e)});
    if(bouge)return gsap.from(s.lines,{yPercent:118,duration:1.25,stagger:.11,ease:'expo.out',delay:.1})}});
}
/* ouverture */
var ouvert=false;
function ouvre(){
  if(ouvert)return;ouvert=true;if(PA)X3.go=1;
  gsap.timeline().to(I,{rail:1,duration:2.6,ease:'power2.inOut'},0).to(I,{ca:1,duration:1.2,ease:'expo.out'},.2).to(I,{vit:1,duration:3,ease:'power3.out'},0);
  titre(true);
  gsap.from('.repos .repere,.repos .sous,.repos .entree',{opacity:0,y:20,duration:.95,stagger:.08,delay:.4,ease:'power3.out'});
  racine.classList.remove('attend');
}
function anime(){
  if(PA){X3.ouvre=ouvre;setTimeout(ouvre,1000)}else ouvre();
  /* sortie du haut de page : chaque ligne part à sa vitesse */
  $$('.hero [data-v]').forEach(function(e){gsap.to(e,{y:function(){return -innerHeight*e.dataset.v},opacity:0,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'75% top',scrub:true,invalidateOnRefresh:true}})});
  /* le passage : un titre, une phrase, puis la feuille prend toute la place */
  var mg,mp='.mot .petit',ici=-1,gr=$('.mot .grand');
  function coupe(){gr._sp=SplitText.create(gr,{type:'lines',mask:'lines',linesClass:'lg'});mg=gr._sp.lines;gsap.set(mg,{yPercent:ici?(ici>0?-118:118):0})}
  gr._re=coupe;coupe();gsap.set(mp,{opacity:0,y:26});
  ETAPE=function(k){
    if(k===ici)return;var av=k>ici;ici=k;
    if(k){gsap.to(mg,{yPercent:k<0?118:-118,duration:.42,stagger:.03,ease:'power2.in',overwrite:true});gsap.to(mp,{opacity:0,y:k<0?26:-20,duration:.3,ease:'power2.in',overwrite:true})}
    else{gsap.fromTo(mg,{yPercent:av?118:-118},{yPercent:0,duration:1.05,stagger:.08,ease:'expo.out',overwrite:true});gsap.fromTo(mp,{opacity:0,y:av?26:-26},{opacity:1,y:0,duration:.8,delay:.16,ease:'power3.out',overwrite:true})}};
  /* titres : les lignes montent derrière un cache */
  $$('main h2').forEach(function(e){if(e.closest('.passage,.atelier'))return;
    var seuil=PA&&!mob&&e.closest('.tete')?84:88;
    function leve(){e._sp=SplitText.create(e,{type:'lines',mask:'lines',linesClass:'lg',autoSplit:true,onSplit:function(x){return e._tw=gsap.from(x.lines,{yPercent:118,duration:1.1,stagger:.1,ease:'expo.out',scrollTrigger:{trigger:e,start:'top '+seuil+'%',once:true}})}})}
    e._re=function(){if(e.getBoundingClientRect().top>innerHeight*seuil/100)leve()};leve()});
  /* listes et paragraphes */
  var mo=$$('.tete p,.ligne-a,.recents>.lien,.etapes h3,.etapes p,.etapes dl,.reponses article,.calc label,.feuille-p,.rdv h3,.rdv p,.rdv .btn');
  gsap.set(mo,{opacity:0,y:26});
  ScrollTrigger.batch(mo,{start:'top 92%',once:true,onEnter:function(b){
    var vus=b.filter(function(e){return e.getBoundingClientRect().bottom>0}),passes=b.filter(function(e){return vus.indexOf(e)<0});
    if(passes.length)gsap.set(passes,{opacity:1,y:0,clearProps:'transform'});
    if(vus.length)gsap.to(vus,{opacity:1,y:0,duration:.8,stagger:Math.min(.07,.4/vus.length),ease:'power3.out',clearProps:'transform'})}});
  $$('.bloc').forEach(function(e,i){if(i)gsap.fromTo(e,{'--tr':0},{'--tr':1,duration:1.4,ease:'expo.out',scrollTrigger:{trigger:e,start:'top 92%',once:true}})});
  /* portrait */
  gsap.fromTo('.portrait img',{scale:.8},{scale:1,ease:'none',scrollTrigger:{trigger:'.portrait',start:'top 100%',end:'center 60%',scrub:true}});
  /* pied de page : il était déjà là, dessous */
  gsap.fromTo('.pied',{yPercent:-46},{yPercent:0,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:true}});
  gsap.fromTo('footer svg',{rotation:-70,scale:.8,transformOrigin:'50% 50%'},{rotation:20,scale:1,ease:'none',scrollTrigger:{trigger:'footer',start:'top bottom',end:'bottom bottom',scrub:.8}});
}
function depart(){
  if(!calme&&!/sans3d/.test(location.hash)){PA=window.__papier(cvp);if(PA)racine.classList.add('papier')}
  if(!PA&&!calme)ScrollTrigger.create({trigger:'.recents',start:'top 70%',once:true,onEnter:pose3});if(calme)pose3();
  taille();
  if(calme){I={rail:1,vit:0,ca:1};titre(false);racine.classList.remove('attend')}else anime();
  ScrollTrigger.addEventListener('refreshInit',function(){taille();aNoter=true});
  ScrollTrigger.addEventListener('refresh',function(){mesure();dessineSiCalme()});
  ScrollTrigger.refresh();mesure();
  if(calme){addEventListener('scroll',dessineSiCalme,{passive:true});dessineSiCalme()}else gsap.ticker.add(dessine);
  if(fin)addEventListener('pointermove',function(e){bx=e.clientX/W*2-1;by=e.clientY/H*2-1;px=e.clientX;py=e.clientY},{passive:true});
  var rf=gsap.delayedCall(.25,function(){ScrollTrigger.refresh()}).pause(),ht=racine.scrollHeight;
  new ResizeObserver(function(){if(Math.abs(racine.scrollHeight-ht)>2){ht=racine.scrollHeight;rf.restart(true)}}).observe(document.body);
}
document.fonts.ready.then(depart);
})();
