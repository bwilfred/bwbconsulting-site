/* ---------- La matière du site : des milliers de feuilles en 3D, de la tempête à l'ordre ---------- */
window.__papier=function(cv){
'use strict';
var gl=cv.getContext('webgl2',{antialias:false,depth:false,alpha:false,powerPreference:'high-performance'});if(!gl)return null;
var D=2.75,TAU=Math.PI*2,mob=innerWidth<=900,NMAX=mob?1900:5400,N=NMAX,OMB=mob?1024:2048,perdu=false,MARGE=70,image=0;

/* ---------- 1. Programmes ---------- */
var COMMUN=`#version 300 es
precision highp float;
uniform float uNuit;uniform vec2 uTaille;
vec3 fond(vec2 f){
 vec2 u=(f/uTaille-.5)*vec2(uTaille.x/uTaille.y,1.);float d=length(u*vec2(.8,1.));
 vec3 j=mix(vec3(.972,.968,.952),vec3(.898,.892,.872),smoothstep(.18,1.05,d));
 vec3 n=mix(vec3(.115,.21,.93),vec3(.022,.045,.40),smoothstep(.0,.95,d));
 return mix(j,n,uNuit);
}`;
var VS=COMMUN+`
layout(location=0) in vec4 aH;
uniform float uT,uN,uP,uAv,uNe,uEc,uAs;uniform int uA,uB;
uniform vec2 uEl,uAn,uSo,uOeilT;uniform float uVent,uAspect,uDens,uNa,uOuv,uMb;uniform vec4 uMp,uMq;uniform vec3 uOn;
uniform vec4 uPa,uPi,uPj;uniform vec3 uPo;uniform float uPv,uMa,uMn,uDef;
out vec4 oA,oB,oC;out vec2 oD;
const float D=2.75,TAU=6.2831853,PI=3.14159265;const vec3 X=vec3(1,0,0),Y=vec3(0,1,0),Z=vec3(0,0,1);
const vec3 ACC=vec3(.122,.231,1.),NUI=vec3(.039,.086,.565),CLA=vec3(.62,.68,1.),INK=vec3(.055,.06,.09);
struct F{vec3 p;vec4 q;float s;float b;vec4 t;};
vec4 qa(vec3 a,float t){return vec4(a*sin(t*.5),cos(t*.5));}
vec4 qm(vec4 a,vec4 b){return vec4(a.w*b.xyz+b.w*a.xyz+cross(a.xyz,b.xyz),a.w*b.w-dot(a.xyz,b.xyz));}
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec4 ql(vec4 a,vec4 b,float t){if(dot(a,b)<0.)b=-b;return normalize(mix(a,b,t));}
float hs(float n){return fract(sin(n*127.1)*43758.5453);}
void tourne(inout F f,vec3 c,vec4 q){f.p=c+qr(q,f.p-c);f.q=qm(q,f.q);}
vec4 couleur(vec4 h){return h.y<.04?vec4(ACC,1.):h.y<.06?vec4(CLA,1.):h.y<.07?vec4(NUI,1.):vec4(1.,1.,1.,0.);}

/* 0. la tempête : un tunnel de feuilles, le titre dans son œil */
F tempete(float i,vec4 h){
 F f;float z=mix(-12.,3.,fract(h.x+uAv)),r=mix(1.05,3.3,h.z*(.45+.55*h.z)),a=h.y*37.*TAU+uT*(.15-.05*h.z)+z*.17;
 f.p=vec3(cos(a)*r*uEl.x,sin(a)*r*uEl.y,z);
 f.p.xy+=vec2(sin(uT*.5+h.w*40.),cos(uT*.43+h.y*31.))*.07;
 {float k=D/max(.4,D-z);vec2 e=f.p.xy*k/uOeilT;float m=length(e)+.001;f.p.xy*=1.+.95*exp(-m*m*1.15)/m*smoothstep(-10.,-3.,z);}
 float ne=clamp(uNe*1.5-.5*h.w,0.,1.);ne=1.-pow(1.-ne,3.);f.p=mix(vec3(f.p.xy*.05,-11.),f.p,ne);
 f.q=qa(normalize(h.yzw*2.-1.+.013),h.w*TAU*3.+uT*(.22+.5*h.z));
 f.q=ql(f.q,qm(qa(Z,(h.w-.5)*.5),qa(Y,-f.p.x*.22)),uEc*.94);
 f.s=.2*mix(.75,1.3,h.w)*step(hs(i),uDens);f.b=sin(uT*1.3+h.x*20.)*.55*(1.-uEc*.7);f.t=couleur(h);return f;
}
/* 1. l'anneau : la tempête arrive du fond, il la retient ; il s'ouvre quand la note est passée */
F anneau(float i,vec4 h){
 F f;float nb=min(uN,uNa),ou=uOuv*uOuv;
 if(i>=nb){
  float u=fract(h.x+uAv*2.2),e=u*u*(3.-2.*u),a=h.y*37.*TAU+uT*.10+u*1.5,r=mix(mix(1.7,3.4,h.z),1.+(h.w-.5)*.42,e);
  f.p=vec3(vec2(cos(a),sin(a))*r*mix(vec2(1.),uAn,e),mix(-11.,-.1,u));
  {float k=D/(D-f.p.z);vec2 q=f.p.xy*k/(uOeilT*vec2(1.,.8));float m=length(q)+.001;f.p.xy*=1.+.8*exp(-m*m*1.15)/m;}
  f.q=qa(normalize(h.yzw*2.-1.+.013),h.w*TAU*3.+uT*(.3+.5*h.z));f.s=.2*mix(.7,1.15,h.w)*step(hs(i),uDens*.62)*smoothstep(0.,.12,u)*smoothstep(1.,.90,u)*(1.-uOuv);f.b=sin(uT*1.3+h.x*20.)*.5;f.t=couleur(h);return f;
 }
 float g=mod(i,3.),d=g==1.?-1.:1.,a=TAU*i/nb+d*uT*.06,o=sin(a*5.-uT*.8+g*1.7);
 f.p=vec3(vec2(cos(a),sin(a))*uAn*(1.+(g-1.)*.215)*(1.+1.5*ou),(g-1.)*-.16+.05*o+1.35*ou);
 f.q=qm(qa(Z,a-PI*.5),qa(Y,PI*.5-(.28+.95*smoothstep(-.7,1.,o))*d));f.s=.215;f.b=.45*o;
 float l=pow(.5+.5*sin(a-uT*.55*d+g*2.),7.);f.t=vec4(mix(CLA,ACC,.35),l*.95);
 tourne(f,vec3(0.),qm(qa(X,-.2+.05*sin(uT*.3)),qa(Y,.16*sin(uT*.23))));return f;
}
/* dans les marges, quelques feuilles passent encore, loin du texte */
F marge(float i,vec4 h){
 F f;float z=mix(-1.5,.4,h.z),k=(D-z)/D,g=mod(i,2.)*2.-1.,s=min(.2,uMa*.5);
 f.p=vec3(g*(uAspect-uMa*mix(-.12,.42,h.w))*k,(fract(h.x+uT*.006*(.6+h.y)+uDef*mix(.05,.13,h.z))*2.-1.)*1.5*k,z);
 f.q=qa(normalize(h.yzw*2.-1.+.013),h.x*TAU*2.+uT*(.12+.22*h.y)+uDef*.5);f.s=uMa<.1?0.:s*mix(.75,1.,h.y);f.b=.5*sin(uT*.9+h.x*20.);f.t=h.y<.16?vec4(ACC,1.):h.y<.24?vec4(CLA,1.):vec4(1.,1.,1.,0.);return f;
}
F rien(vec4 h){F f;f.p=vec3(0.,0.,-3.);f.q=vec4(0,0,0,1);f.s=0.;f.b=0.;f.t=vec4(1.,1.,1.,0.);return f;}
/* 2. au repos : seulement les marges */
F repos(float i,vec4 h){if(i<=uMn)return marge(i,h);return rien(h);}
/* 3. les accords : une rangée de feuilles qui se relève, étape après étape */
F rangee(float i,vec4 h){
 if(i<=uMn)return marge(i,h);
 F f=rien(h);float j=i-uMn-1.,n=uAspect<1.?150.:168.;if(j>=n)return f;
 float u=j/(n-1.),k=uAspect<1.?1.:1.30,r=smoothstep(0.,1.,clamp((uPv*1.45-u*k)*9.+.35*(h.x-.5),0.,1.)),et=abs(fract(u*k*3.+.5)-.5)/3.;bool pas=et<.0042&&u*k<1.01;
 vec2 c=mix(uPa.xy,uPa.zw,u*k);float S=uAspect<1.?.082:.135,g=pas?1.28:1.;
 if(uAspect<1.){f.q=qm(qa(Y,.42*(1.-r)),qa(X,-1.12+.12*sin(uT*.8+u*16.)));f.p=vec3(c,0.);f.s=S*g*mix(.8,1.,r);}
 else{float d=-(1.-r)*1.22+.05*sin(uT*.9-u*14.)*r;vec4 z=qa(Z,d);float hh=S*.707;f.p=vec3(c.x,c.y-hh*.9,0.)+qr(z,vec3(0.,hh*g,0.));f.q=qm(z,qa(Y,1.02+.16*sin(uT*.55+u*9.)));f.s=S*g;}
 f.t=pas?vec4(NUI,1.):vec4(mix(CLA,ACC,r),r);f.b=.12;return f;
}
/* 4. le temps passé : une feuille par heure, des piles de cent */
F pile(float i,vec4 h){
 if(i<=uMn)return marge(i,h);
 F f=rien(h);float j=i-uMn-1.;if(j>=700.)return f;
 float on=clamp(uPi.w-j,0.,1.),c=floor(j/100.),k=mod(j,100.),s=uPi.z;if(on<=0.)return f;
 f.p=vec3(uPi.x+c*uPj.x+(h.y-.5)*.05*s,uPi.y+k*uPj.y+(1.-on)*(1.-on)*.35,(h.z-.5)*.05*s);
 f.q=qm(qa(Y,(h.x-.5)*.16+step(.94,h.w)*(h.y-.5)*.7+(1.-on)*1.2),qa(X,-PI*.5));f.s=s*smoothstep(0.,.35,on);f.b=0.;
 f.t=h.w<.10?vec4(ACC,1.):h.w<.16?vec4(CLA,1.):vec4(1.,1.,1.,0.);
 tourne(f,vec3(uPi.xy,0.),qa(X,uPj.z));return f;
}
/* 5. le rendez-vous : tout tourne rond autour d'une personne */
F ronde(float i,vec4 h){
 if(i<=uMn)return marge(i,h);
 F f=rien(h);float j=i-uMn-1.,n=uAspect<1.?330.:540.;if(j>=n)return f;
 float g=mod(j,3.),d=g==1.?-1.:1.,a=TAU*j/n+d*uT*.10,o=sin(a*4.-uT*.8+g*1.7),R=uPo.z;
 f.p=vec3(cos(a),sin(a),0.)*R*(.70+g*.145);f.p.z=R*(.05*o-.05*g);f.q=qm(qa(Z,a-PI*.5),qa(Y,PI*.5-(.28+.95*smoothstep(-.7,1.,o))*d));f.s=R*.125;f.b=.4*o;
 float l=pow(.5+.5*sin(a-uT*.55*d+g*2.),4.);f.t=vec4(mix(ACC,CLA,g*.35),l*.98);
 tourne(f,vec3(0.),qm(qa(X,-.12+.05*sin(uT*.3)),qa(Y,.12*sin(uT*.23))));f.p.xy+=uPo.xy;return f;
}
F forme(int n,float i,vec4 h){
 if(n==0)return tempete(i,h);if(n==1)return anneau(i,h);if(n==2)return repos(i,h);if(n==3)return rangee(i,h);if(n==4)return pile(i,h);return ronde(i,h);
}
void main(){
 float i=float(gl_VertexID);vec4 h=aH;F f=forme(uA,i,h);
 bool flotte=uA>=2&&i<=uMn;
 if(uP>0.&&uA!=uB&&!flotte&&uA>=1){
  float u=clamp(uP*1.65-.65*h.w,0.,1.);if(u>=.5)f=forme(uB,i,h);f.s*=smoothstep(0.,1.,abs(1.-2.*u));
 }else if(uP>0.&&uA!=uB&&!flotte){
  float u=clamp(uP*1.65-.65*h.w,0.,1.);u=u*u*(3.-2.*u);
  if(u>0.){F g=forme(uB,i,h);float m=sin(PI*u);vec3 v=g.p-f.p;
   f.p=mix(f.p,g.p,u)+m*(cross(v,normalize(h.xyz-.5))*vec3(.22)+vec3(0.,.12,.25)*(h.y+.2));
   f.q=qm(qa(normalize(h.zxy-.5),m*2.6*(h.x-.3)),ql(f.q,g.q,u));f.s=mix(f.s,g.s,u);f.b=mix(f.b,g.b,u)+m*.5*(h.z-.5);f.t=vec4(mix(f.t.rgb,g.t.rgb,smoothstep(.3,.7,u)),mix(f.t.a,g.t.a,u));
   {float q=D/max(.4,D-f.p.z);vec2 e=f.p.xy*q/(uOeilT*vec2(1.,.62));float l=length(e)+.001;f.p.xy+=normalize(e+vec2(.001))*uOeilT*vec2(1.,.62)/q*max(0.,1.12-l)*smoothstep(0.,.35,m);}
  }
 }
 /* onde bleue à chaque lettre, vent du curseur */
 float k=D/max(.05,D-f.p.z);vec2 e=f.p.xy*k;float d=length(e/vec2(max(1.,uAspect*.8),1.));vec3 w=exp(-pow((d-uOn*2.4)*4.5,vec3(2.)))*smoothstep(1.,.0,uOn)*step(0.,uOn);
 float on=clamp(w.x+w.y+w.z,0.,1.);f.t=vec4(mix(f.t.rgb,ACC,on),max(f.t.a,on*.92));f.p.z+=on*.12;
 vec2 g=e-uSo;float ve=exp(-dot(g,g)*6.)*uVent;f.p.xy+=g/(length(g)+.05)*ve*.2/k;f.q=qm(qa(normalize(vec3(-g.y,g.x,.2)),ve*.9),f.q);
 /* l'IA aspire la tempête */
 if(uAs>0.){float a=clamp(uAs*1.5-.5*h.x,0.,1.);a*=a;float r=a*(2.4+1.6*h.y),c=cos(r),s=sin(r);f.p.xy=mat2(c,s,-s,c)*f.p.xy*(1.-a);f.p.z=mix(f.p.z,-2.4,a);f.s*=1.-a*.85;f.t=vec4(mix(f.t.rgb,ACC,a),max(f.t.a,a));}
 float cell=1.+mod(floor(h.w*700.),7.);
 if(gl_VertexID==0){f.p=uMp.xyz;f.q=uMq;f.s=uMp.w;f.b=uMb;f.t=vec4(1.,1.,1.,0.);cell=0.;}
 else f.s*=smoothstep(D-.35,D-1.1,f.p.z);
 oA=vec4(f.p,f.s);oB=f.q;oC=f.t;oD=vec2(f.b,cell);gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;
}`;
var VD=COMMUN+`
layout(location=0) in vec2 aXY;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=3) in vec4 iC;layout(location=4) in vec2 iD;
uniform mat4 uVP,uLum;
out vec2 vUv;out vec3 vN;out vec4 vT;out vec3 vL;flat out float vCell;out float vZ;
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
 if(iA.w<=.0005){gl_Position=vec4(2.,2.,2.,1.);return;}
 float b=iD.x,w=aXY.x*aXY.x+.35*aXY.x*aXY.y;
 vec3 P=iA.xyz+qr(iB,vec3(aXY.x,aXY.y*1.414,b*w)*iA.w);
 vN=qr(iB,normalize(vec3(-b*(2.*aXY.x+.35*aXY.y),-b*.2475*aXY.x,1.)));
 vT=iC;vUv=aXY+.5;vCell=iD.y;vZ=2.75-P.z;vL=(uLum*vec4(P+vN*.004,1.)).xyz*.5+.5;gl_Position=uVP*vec4(P,1.);
}`,
VO=`#version 300 es
precision highp float;
layout(location=0) in vec2 aXY;layout(location=1) in vec4 iA;layout(location=2) in vec4 iB;layout(location=4) in vec2 iD;uniform mat4 uVP;
void main(){if(iA.w<=.0005){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 v=vec3(aXY.x,aXY.y*1.414,iD.x*(aXY.x*aXY.x+.35*aXY.x*aXY.y))*iA.w;gl_Position=uVP*vec4(iA.xyz+v+2.*cross(iB.xyz,cross(iB.xyz,v)+iB.w*v),1.);}`;
var FS=COMMUN+`
in vec2 vUv;in vec3 vN;in vec4 vT;in vec3 vL;flat in float vCell;in float vZ;
uniform sampler2D uTex,uMot;uniform highp sampler2DShadow uOmb;uniform float uScan;uniform float uPx;uniform vec2 uBrume;uniform float uHaut,uBrumeV;
out vec4 o;
void main(){
 vec2 u=vec2(vUv.x,1.-vUv.y);bool face=gl_FrontFacing;if(!face)u.x=1.-u.x;
 float e;vec3 pap=vec3(1.,.997,.985);
 if(vCell<.5)e=1.-texture(uMot,u).r;
 else{float c=vCell;vec2 v=(vec2(mod(c,4.),floor(c/4.))+clamp(u,.004,.996))/vec2(4.,2.);e=1.-texture(uTex,v,clamp((vZ-4.)*.25,0.,1.)).r;}
 if(!face)e*=.1;
 vec3 b=mix(mix(pap,vec3(.07,.075,.11),e*.92),mix(vT.rgb,vec3(1.),e*.75),vT.a);
 if(vCell<.5&&uScan>0.){float y=u.y-uScan*1.15;b=mix(b,b*vec3(.80,.85,1.),step(y,0.)*(1.-e));b=mix(b,vec3(.122,.231,1.),exp(-y*y*9000.)+.28*exp(-max(-y,0.)*16.)*step(y,0.));}
 vec3 n=normalize(vN);if(!face)n=-n;
 vec3 L=normalize(vec3(-.40,.62,.80));float d=dot(n,L),om=1.;
 vec3 s=vL;
 if(s.x>.0&&s.x<1.&&s.y>.0&&s.y<1.&&s.z<1.){float z=s.z-.0016-.003*(1.-abs(d)),q=uPx;float a=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283;vec2 c=vec2(cos(a),sin(a))*q*1.7,r=vec2(-c.y,c.x);
  om=.25*(texture(uOmb,vec3(s.xy+c,z))+texture(uOmb,vec3(s.xy-c,z))+texture(uOmb,vec3(s.xy+r*.55,z))+texture(uOmb,vec3(s.xy-r*.55,z)));}
 if(vCell<.5)om=1.;
 vec3 am=mix(vec3(.785,.793,.82),vec3(.34,.41,.86),uNuit),lu=mix(vec3(.30,.29,.265),vec3(.82,.82,.82),uNuit);
 vec3 c=b*(am+.07*n.y+lu*clamp(d*.85+.15,0.,1.)*om+vec3(.10,.09,.07)*clamp(-d,0.,1.)*om);
 float br=smoothstep(uBrume.x,uBrume.y,vZ);br=max(br,uHaut*smoothstep(.0,1.,(gl_FragCoord.y/uTaille.y-.86)/.075));if(vCell<.5)br=uBrumeV;c=mix(c,fond(gl_FragCoord.xy),br);
 o=vec4(c,1.);
}`;
var FV=COMMUN+`
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,.99999,1.);}`,
FF=COMMUN+`
out vec4 o;void main(){float g=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(fond(gl_FragCoord.xy)+(g-.5)/170.,1.);}`,
OF=`#version 300 es
precision mediump float;void main(){}`;
var PAR=gl.getExtension('KHR_parallel_shader_compile'),TOUS=[],pretes=false;
function prog(v,f,sorties){
 var p=gl.createProgram();[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]].forEach(function(x){var s=gl.createShader(x[0]);gl.shaderSource(s,x[1]);gl.compileShader(s);gl.attachShader(p,s)});
 if(sorties)gl.transformFeedbackVaryings(p,sorties,gl.INTERLEAVED_ATTRIBS);gl.linkProgram(p);TOUS.push(p);
 var u={};return{p:p,u:function(n){return n in u?u[n]:(u[n]=gl.getUniformLocation(p,n))}};
}
/* vrai quand tout est prêt ; la page reste libre pendant la préparation */
function pret(){
 if(perdu)return false;if(pretes)return true;
 if(PAR&&!TOUS.every(function(p){return gl.getProgramParameter(p,PAR.COMPLETION_STATUS_KHR)}))return false;
 for(var i=0;i<TOUS.length;i++)if(!gl.getProgramParameter(TOUS[i],gl.LINK_STATUS)){console.warn('papier : '+(gl.getProgramInfoLog(TOUS[i])||'')+gl.getAttachedShaders(TOUS[i]).map(function(s){return gl.getShaderInfoLog(s)||''}).join(' '));perdu=true;return false}
 return pretes=true;
}
/* lissage des bords, appliqué une fois sur l'image finie */
var LI=`#version 300 es
precision highp float;uniform sampler2D uImg;uniform vec2 uTaille;out vec4 o;
float lu(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){
 vec2 p=1./uTaille,u=gl_FragCoord.xy*p;vec3 m=texture(uImg,u).rgb;
 float a=lu(texture(uImg,u+vec2(-.5,.5)*p).rgb),b=lu(texture(uImg,u+vec2(.5,.5)*p).rgb),c=lu(texture(uImg,u+vec2(-.5,-.5)*p).rgb),d=lu(texture(uImg,u+vec2(.5,-.5)*p).rgb),l=lu(m);
 float bas=min(l,min(min(a,b),min(c,d))),haut=max(l,max(max(a,b),max(c,d)));
 if(haut-bas<max(.035,haut*.07)){o=vec4(m,1.);return;}
 vec2 g=vec2((c+d)-(a+b),(a+c)-(b+d));g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.008)),-8.,8.)*p;
 vec3 x=.5*(texture(uImg,u-g*.1667).rgb+texture(uImg,u+g*.1667).rgb),y=.5*x+.25*(texture(uImg,u-g*.5).rgb+texture(uImg,u+g*.5).rgb);float k=lu(y);
 o=vec4(k<bas||k>haut?x:y,1.);
}`;
var P0=prog(VS,OF,['oA','oB','oC','oD']),P1=prog(VD,FS),P2=prog(VO,OF),P3=prog(FV,FF),P4=prog(FV,LI);

/* ---------- 2. La feuille et ses milliers d'exemplaires ---------- */
var nx=mob?3:5,ny=mob?4:6,som=[],ind=[],x,y,g;
for(y=0;y<=ny;y++)for(x=0;x<=nx;x++)som.push(x/nx-.5,y/ny-.5);
for(y=0;y<ny;y++)for(x=0;x<nx;x++){g=y*(nx+1)+x;ind.push(g,g+1,g+nx+1,g+1,g+nx+2,g+nx+1)}
var h=new Float32Array(NMAX*4),gr=7;function al(){gr=(gr*16807)%2147483647;return gr/2147483647}for(g=0;g<h.length;g++)h[g]=al();
function tampon(cible,d,mode){var t=gl.createBuffer();gl.bindBuffer(cible,t);gl.bufferData(cible,d,mode||gl.STATIC_DRAW);return t}
var bXY=tampon(gl.ARRAY_BUFFER,new Float32Array(som)),bI=null,PAS=56,vc=gl.createVertexArray(),tour=0,sorties=[];
gl.bindVertexArray(vc);tampon(gl.ARRAY_BUFFER,h);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
for(g=0;g<2;g++){ /* deux jeux en alternance : la carte graphique n'attend jamais */
 var b=tampon(gl.ARRAY_BUFFER,NMAX*PAS,gl.DYNAMIC_COPY),v=gl.createVertexArray(),tf=gl.createTransformFeedback();
 gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,bXY);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);
 [[1,4,0],[2,4,16],[3,4,32],[4,2,48]].forEach(function(a){gl.enableVertexAttribArray(a[0]);gl.vertexAttribPointer(a[0],a[1],gl.FLOAT,false,PAS,a[2]);gl.vertexAttribDivisor(a[0],1)});
 if(bI)gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,bI);else bI=tampon(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ind));gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,null);
 gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,tf);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,b);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);sorties.push({v:v,tf:tf});
}
var vide=gl.createVertexArray();

/* ---------- 3. Les documents imprimés ---------- */
var FW=mob?256:512,FH=mob?362:724,PO='"Mona Sans",-apple-system,sans-serif';
function feuille(c,k){
 c.fillStyle='#fff';c.fillRect(0,0,512,724);c.fillStyle='#000';c.textBaseline='alphabetic';
 function t(s,x,y,z,g){c.font=(g||400)+' '+z+'px '+PO;c.fillText(s,x,y)} function l(y,w){c.fillRect(48,y,w||416,2)} function gris(x,y,w,e){c.globalAlpha=.42;c.fillRect(x,y,w,e||7);c.globalAlpha=1}
 function lignes(y,n,pas){for(var i=0;i<n;i++)gris(48,y+i*pas,[410,372,398,240,404,350,300][(i+k)%7])}
 function table(y,L,cx){L.forEach(function(r,i){r.forEach(function(v,j){t(v,cx[j],y+i*44,21,i?400:600)});l(y+12+i*44)})}
 if(k===1){t('Facture',48,96,50,600);t('32 jours de retard',48,132,22,600);gris(330,70,134);gris(330,90,96);table(230,[['Désignation','Qté','Total'],['Prestation du lundi','2','340 €'],['Fournitures','14','126 €'],['Déplacement','1','45 €'],['Main-d’œuvre','6','390 €']],[48,300,390]);t('901 €',368,500,34,600);lignes(580,4,24)}
 if(k===2){t('Commande',48,96,50,600);t('À livrer mardi',48,132,22);table(210,[['Article','Reste','Prévu'],['Tomates','4 kg','12 kg'],['Farine','1 sac','3 sacs'],['Beurre','2','8'],['Citrons','9','30'],['Crème','3 L','10 L'],['Thym','1','4']],[48,250,370]);lignes(560,5,24)}
 if(k===3){t('E-mail reçu',48,74,20);t('Toujours rien reçu',48,122,40,600);t('Reçu à 21 h 12',48,156,20);l(180);t('Bonjour,',48,232,24);lignes(262,5,28);lignes(424,4,28);t('Merci de votre retour rapide.',48,580,24);gris(48,610,150)}
 if(k===4){t('Planning',48,96,50,600);t('1 absent ce soir',48,132,22,600);for(var i=0;i<6;i++)for(var j=0;j<7;j++){c.lineWidth=2;c.strokeRect(48+i*70,180+j*66,70,66);if((i*5+j*3)%4===0){c.globalAlpha=.75;c.fillRect(56+i*70,190+j*66,54,46);c.globalAlpha=1}else if((i+j)%3===0)gris(58+i*70,208+j*66,42)}}
 if(k===5){t('Bon de livraison',48,92,42,600);t('Quai 2 · 14 palettes',48,130,22);lignes(170,3,26);table(290,[['Réf.','Prévu','Reçu'],['A-204','40','40'],['A-311','25','22'],['B-018','12','12'],['C-770','60','58']],[48,240,370]);t('Signature',48,560,22,600);c.lineWidth=4;c.beginPath();c.moveTo(60,630);c.bezierCurveTo(120,560,150,690,210,610);c.bezierCurveTo(240,570,260,660,330,620);c.stroke()}
 if(k===6){t('Tableau de suivi',48,92,42,600);for(i=0;i<13;i++){l(130+i*42);gris(48,146+i*42,150+(i*53)%60);gris(240,146+i*42,60+(i*31)%50);t(['à faire','fait','relancé'][i%3],368,158+i*42,20,i%3===1?600:400)}}
 if(k===7){t('Fiche client',48,92,42,600);c.lineWidth=3;c.beginPath();c.arc(420,84,38,0,TAU);c.stroke();[['Contact','par e-mail'],['Dernier échange','mardi'],['Pièce manquante','1'],['Prochaine étape','relancer']].forEach(function(r,i){t(r[0],48,190+i*62,20);t(r[1],250,190+i*62,24,600);l(206+i*62)});lignes(470,8,26)}
}
function texture(u,c){var t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 var a=gl.getExtension('EXT_texture_filter_anisotropic');if(a)gl.texParameterf(gl.TEXTURE_2D,a.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
var at=document.createElement('canvas');at.width=FW*4;at.height=FH*2;var ca=at.getContext('2d');
for(g=0;g<8;g++){ca.save();ca.setTransform(FW/512,0,0,FH/724,(g%4)*FW,(g>>2)*FH);ca.beginPath();ca.rect(0,0,512,724);ca.clip();feuille(ca,g);ca.restore()}
texture(0,at);
/* la feuille du visiteur : sa phrase, imprimée en direct */
var mo=document.createElement('canvas');mo.width=512;mo.height=724;var cm=mo.getContext('2d'),tm=null,phrase='',imprime=null;
function imprimer(){
 if(imprime===phrase)return;imprime=phrase;cm.fillStyle='#fff';cm.fillRect(0,0,512,724);cm.fillStyle='#000';cm.font='600 23px '+PO;cm.fillText('Vos mots',44,66);cm.fillRect(44,86,424,2);
 var z=phrase.length>210?25:phrase.length>130?30:36,li=[],l='';cm.font='400 '+z+'px '+PO;phrase.split(/\s+/).forEach(function(m){var e=l?l+' '+m:m;if(cm.measureText(e).width>424&&l){li.push(l);l=m}else l=e});li.push(l);
 li.slice(0,Math.floor(560/(z*1.36))).forEach(function(s,i){cm.fillText(s,44,136+i*z*1.36)});
 if(!tm)tm=texture(1,mo);else{gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tm);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,mo);gl.generateMipmap(gl.TEXTURE_2D)}
}
imprimer();
var no=null,tn=null;
function note(L,w){ /* L : mots placés dans la page, w : largeur de la feuille dans la page */
 var k=(mob?768:1024)/w;if(!no){no=document.createElement('canvas');no.width=mob?768:1024;no.height=Math.round(no.width*1.414)}
 var c=no.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,no.width,no.height);c.textBaseline='alphabetic';
 L.forEach(function(m){c.fillStyle=m.c||'#000';if(m.r){c.fillRect(m.x*k,m.y*k,m.r*k,Math.max(1,k));return}c.font=m.g+' '+(m.z*k).toFixed(2)+'px '+PO;if('letterSpacing' in c)c.letterSpacing=m.s?(m.s*k).toFixed(2)+'px':'0px';c.fillText(m.t,m.x*k,m.y*k);if(m.b){c.strokeStyle=c.fillStyle;c.lineWidth=.45*k;c.strokeText(m.t,m.x*k,m.y*k)}});
 if(tn)gl.deleteTexture(tn);tn=texture(1,no);
}

/* ---------- 4. Ombres ---------- */
var to=gl.createTexture(),fo=gl.createFramebuffer();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,to);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,OMB,OMB);
[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,a[0],a[1])});
gl.bindFramebuffer(gl.FRAMEBUFFER,fo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,to,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);

var fi=null,ti=null,ri=null;
function surface(){ /* image de travail, refaite seulement quand la taille change */
 if(fi){gl.deleteFramebuffer(fi);gl.deleteTexture(ti);gl.deleteRenderbuffer(ri)}
 ti=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,ti);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,cv.width,cv.height);
 [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(a){gl.texParameteri(gl.TEXTURE_2D,a[0],a[1])});
 ri=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,ri);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,cv.width,cv.height);
 fi=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fi);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,ti,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,ri);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
}

/* ---------- 5. Caméra et lumière ---------- */
function mul(a,b){var o=new Float32Array(16),i,j;for(i=0;i<4;i++)for(j=0;j<4;j++)o[i*4+j]=a[j]*b[i*4]+a[4+j]*b[i*4+1]+a[8+j]*b[i*4+2]+a[12+j]*b[i*4+3];return o}
function norme(v){var l=Math.hypot(v[0],v[1],v[2]);return[v[0]/l,v[1]/l,v[2]/l]}
function croix(a,b){return[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}
var LUM=(function(){var z=norme([-.40,.62,.80]),x=norme(croix([0,1,0],z)),y=croix(z,x),r=2.6,p=9;return mul(new Float32Array([1/r,0,0,0,0,1/r,0,0,0,0,-1/p,0,0,0,0,1]),new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,0,0,0,1]))})();
var W=1,H=1,dpr=1,NIV=[[2,mob?1.9e6:3.6e6,1,1],[1.6,mob?1.4e6:2.7e6,1,2],[1.4,mob?1.05e6:2e6,.85,2],[1.1,mob?.75e6:1.4e6,.6,3]],niv=0;
function camera(ry,rx){var n=.06,f=26,a=W/H,pr=new Float32Array([D/a,0,0,0,0,D,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]),c=Math.cos(ry),s=Math.sin(ry),k=Math.cos(rx),l=Math.sin(rx);
 return mul(pr,new Float32Array([c,s*l,-s*k,0,0,k,l,0,s,-c*l,c*k,0,0,0,-D,1]))}
function taille(w,hh){W=w;H=hh;dpr=Math.min(devicePixelRatio||1,NIV[niv][0],Math.sqrt(NIV[niv][1]/(w*hh)));var a=Math.round(w*dpr),b=Math.round(hh*dpr);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;surface()}}
cv.addEventListener('webglcontextlost',function(e){e.preventDefault();perdu=true});

/* ---------- 6. Une image ---------- */
function decor(p,s){gl.uniform1f(p.u('uNuit'),s.nuit);gl.uniform2f(p.u('uTaille'),cv.width,cv.height)}
function calcule(s,o){ /* place, orientation et couleur de chaque feuille : une seule fois par image */
 var u=P0.u;gl.useProgram(P0.p);
 gl.uniform1f(u('uT'),s.t);gl.uniform1f(u('uN'),N);gl.uniform1i(u('uA'),s.a);gl.uniform1i(u('uB'),s.b);gl.uniform1f(u('uP'),s.p);
 gl.uniform1f(u('uAv'),s.av);gl.uniform1f(u('uNe'),s.ne);gl.uniform1f(u('uEc'),s.ec);gl.uniform1f(u('uAs'),s.as);gl.uniform1f(u('uAspect'),W/H);gl.uniform1f(u('uDens'),s.dens);gl.uniform2fv(u('uOeilT'),s.oeil);gl.uniform1f(u('uNa'),mob?900:1500);gl.uniform1f(u('uOuv'),s.ouv);
 gl.uniform2fv(u('uEl'),s.el);gl.uniform2fv(u('uAn'),s.an);gl.uniform2fv(u('uSo'),s.so);gl.uniform1f(u('uVent'),s.vent);gl.uniform4fv(u('uMp'),s.mp);gl.uniform4fv(u('uMq'),s.mq);gl.uniform1f(u('uMb'),s.mb);gl.uniform3fv(u('uOn'),s.on);
 gl.uniform4fv(u('uPa'),s.pa);gl.uniform1f(u('uPv'),s.pv);gl.uniform4fv(u('uPi'),s.pi);gl.uniform4fv(u('uPj'),s.pj);gl.uniform3fv(u('uPo'),s.po);gl.uniform1f(u('uMa'),s.ma);gl.uniform1f(u('uMn'),MARGE);gl.uniform1f(u('uDef'),s.def);
 gl.bindVertexArray(vc);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,o.tf);gl.enable(gl.RASTERIZER_DISCARD);gl.beginTransformFeedback(gl.POINTS);gl.drawArrays(gl.POINTS,0,N);gl.endTransformFeedback();gl.disable(gl.RASTERIZER_DISCARD);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
}
function dessine(s){
 if(!pret())return!perdu;
 var o=sorties[tour^=1],nb=s.a>=2?Math.min(N,800):N;calcule(s,o);
 gl.bindVertexArray(o.v);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
 /* ombres : moins souvent quand l'appareil peine, l'œil ne le voit pas */
 if(image++%NIV[niv][3]===0){gl.bindFramebuffer(gl.FRAMEBUFFER,fo);gl.viewport(0,0,OMB,OMB);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P2.p);gl.uniformMatrix4fv(P2.u('uVP'),false,LUM);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);gl.drawElementsInstanced(gl.TRIANGLES,ind.length,gl.UNSIGNED_SHORT,0,nb);gl.disable(gl.POLYGON_OFFSET_FILL);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,fi);gl.viewport(0,0,cv.width,cv.height);gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
 gl.useProgram(P1.p);decor(P1,s);gl.uniformMatrix4fv(P1.u('uLum'),false,LUM);gl.uniformMatrix4fv(P1.u('uVP'),false,camera(s.ry,s.rx));gl.uniform1i(P1.u('uTex'),0);gl.uniform1i(P1.u('uMot'),1);gl.uniform1i(P1.u('uOmb'),2);gl.uniform1f(P1.u('uScan'),s.scan);gl.uniform1f(P1.u('uPx'),1/OMB);gl.uniform2fv(P1.u('uBrume'),s.brume);gl.uniform1f(P1.u('uHaut'),s.haut);gl.uniform1f(P1.u('uBrumeV'),s.bv);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,s.note&&tn?tn:tm);
 gl.drawElementsInstanced(gl.TRIANGLES,ind.length,gl.UNSIGNED_SHORT,0,nb);
 gl.bindVertexArray(vide);gl.useProgram(P3.p);decor(P3,s);gl.depthFunc(gl.LEQUAL);gl.drawArrays(gl.TRIANGLES,0,3);gl.depthFunc(gl.LESS);
 gl.invalidateFramebuffer(gl.FRAMEBUFFER,[gl.DEPTH_ATTACHMENT]);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(P4.p);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,ti);gl.uniform1i(P4.u('uImg'),3);gl.uniform2f(P4.u('uTaille'),cv.width,cv.height);gl.drawArrays(gl.TRIANGLES,0,3)
 gl.bindVertexArray(null);
 return true;
}
function regleSur(k){k=Math.min(3,k);if(k===niv)return;niv=k;N=Math.round(NMAX*NIV[k][2]);taille(W,H)}
function allege(k){if(niv>2)return false;regleSur(niv+(k||1));return true}
function remonte(){if(niv<1)return false;regleSur(niv-1);return true}
return{D:D,taille:taille,dessine:dessine,allege:allege,remonte:remonte,pret:pret,ecrit:function(t){phrase=t},imprime:imprimer,note:note,vivant:function(){return!perdu},etat:function(){return{feuilles:N,dpr:+dpr.toFixed(2),niveau:niv}}};
};
