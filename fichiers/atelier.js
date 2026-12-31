window.__donnees={"valeurs": {"resto": [2, 90, 30], "commerce": [2, 240, 30], "logistique": [2, 180, 35], "cabinet": [4, 240, 45], "assurance": [3, 240, 40], "autre": [1, 120, 50]}, "rdv": "https://calendly.com/b-wilfred/30-min-pour-trouver-votre-premier-gain-avec-l-ia", "phrases": ["Les devis, je les fais le soir.", "On rate des appels toute la journée.", "Tout passe par moi, même en vacances.", "Je relance les mêmes clients tous les mois.", "Je passe mes dimanches sur les plannings.", "On recopie les commandes d’un logiciel à l’autre."]};
/* ---------- L'IA du site : elle écoute, questionne, puis redit le problème. Le visiteur confirme ou corrige. ---------- */
(function(){
'use strict';
var D=window.__donnees,bwb=window.__bwb,RACINE=document.documentElement,MAX=7;
var $=function(s,r){return (r||document).querySelector(s)},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s))};
var calme=matchMedia('(prefers-reduced-motion: reduce)').matches,souris=matchMedia('(pointer: fine)').matches;
function el(t,k,x){var e=document.createElement(t);if(k)e.className=k;if(x!==undefined)e.textContent=x;return e}
function bouton(k,x,f){var b=el('button',k,x);b.type='button';b.onclick=f;return b}
function attends(ms){return new Promise(function(r){setTimeout(r,calme?0:ms)})}
function entre(e,d){if(!calme)gsap.from(e,{opacity:0,y:12,duration:.5,delay:d||0,ease:'power3.out',clearProps:'transform,opacity'})}

/* ---------- 1. Lecture des réponses : une information par ligne ---------- */
var CLE=/^\s*(NOTE|SOULIGNE|R[EÉ]PONSE|QUESTION|CHOIX|PROBL[EÈ]ME|M[EÉ]TIER|TITRE|[EÉ]TAPE|TEMPS|ATTENTION|AIDE)\s*:\s?(.*)$/,PRIX=/\d[\d\s.,\u00a0\u202f]*(€|euros?\b|k€)/i,ecrits='';
function propre(v){return v.replace(/\*\*|`/g,'').replace(/'/g,'’').replace(/ ([?!;»])/g,'\u202f$1').replace(/« /g,'«\u202f').replace(/ :/g,'\u00a0:').trim()}
function point(v){return v.replace(/([^.?!…])$/,'$1.')}
/* aucun montant ne s'affiche s'il ne vient pas du visiteur */
function sansPrix(v){return v.split(/(?<=[.;?])\s+/).filter(function(p){var m=PRIX.exec(p);return!m||ecrits.indexOf(m[0].replace(/[^\d]/g,''))>=0}).join(' ')}
function lis(t){
  var p={etapes:[],choix:[],souligne:[]};
  t.split('\n').forEach(function(l){
    var m=CLE.exec(l);if(!m)return;var k=m[1].replace(/É/g,'E').replace(/È/g,'E');
    if(k==='SOULIGNE'){p.souligne=m[2].split('|').map(function(x){return x.replace(/'/g,'’').replace(/^[\s«"“]+|[\s»"”.,]+$/g,'')}).filter(Boolean).slice(0,2);return}
    var v=sansPrix(propre(m[2]));if(!v)return;var b=v.split('|').map(propre);
    if(k==='ETAPE'){if(b.length>1&&b[1])p.etapes.push({ia:/^ia/i.test(b[0]),t:point(b.slice(1).join(' '))})}
    else if(k==='CHOIX')p.choix=b.filter(Boolean).slice(0,3);
    else if(k==='TEMPS'){var a=parseFloat(b[0].replace(',','.')),c=parseFloat((b[1]||'').replace(',','.'));if(a>0&&a<=500&&c>0&&c<=600&&b[2])p.temps={pers:a,min:c}}
    else p[k.toLowerCase()]=v;
  });
  return p;
}

/* ---------- 2. La scène : la voix de l'IA d'un côté, les mots du visiteur sur la feuille ---------- */
var repos=$('.repos'),scene=$('.atelier'),feuille=$('.feuille-t'),nat=$('.nat'),scelle=$('.scelle'),liste=$('.mots'),tour=$('.tour'),avis=$('.avis'),voix=$('.voix'),soulage=$('.soulage'),delicat=$('.delicat'),
    actes=$('.actes'),f1=$('.saisie'),q1=$('#q1'),q0=$('#q0'),mention=$('.cote .mention'),MENTION=mention.textContent,statut=$('[role=status]',scene);
var H=[],notes=[],reste=MAX,posees=0,cours=null,P=null,dernier='',script=-1,etat='';
function montre(){repos.hidden=true;scene.hidden=false;RACINE.classList.add('au-travail');scene.focus({preventScroll:true});if(!calme&&RACINE.classList.contains('papier'))gsap.from('.cote',{opacity:0,duration:.5,delay:.6,ease:'none',clearProps:'opacity'})}
function pose(t,rubrique,a){
  var li=el('li'),r=el('small','',rubrique||'\u00a0'),p=el('p','',t);li.append(r,p);liste.append(li);notes.push({t:t,r:r,p:p});ecrits+=' '+t.replace(/[^\d]/g,'');
  if(!a||calme)return;
  /* la réponse quitte le champ et vient se poser sur la feuille */
  var b=li.getBoundingClientRect();li.classList.add('vole');gsap.from(li,{x:a.left-b.left,y:a.top-b.top,duration:.85,ease:'power3.inOut',clearProps:'transform',onComplete:function(){li.classList.remove('vole');bwb.onde()}});
}
/* l'IA souligne ce qu'elle retient, dans les mots exacts du visiteur : un extrait qu'il n'a pas écrit est ignoré */
function trace(n,p){
  if(p.note)n.r.textContent=p.note;
  var bas=n.t.replace(/'/g,'’').toLowerCase(),z=[],i=0;
  p.souligne.forEach(function(f){var d=bas.indexOf(f.toLowerCase());if(d>=0&&!z.some(function(o){return d<o[1]&&d+f.length>o[0]}))z.push([d,d+f.length])});
  if(!z.length)return false;
  n.p.textContent='';z.sort(function(a,b){return a[0]-b[0]}).forEach(function(o,k){n.p.append(n.t.slice(i,o[0]));var m=el('mark','',n.t.slice(o[0],o[1]));m.style.animationDelay=k*.35+'s';n.p.append(m);i=o[1]});
  n.p.append(n.t.slice(i));return true;
}
function vide(){avis.hidden=soulage.hidden=delicat.hidden=f1.hidden=true;actes.replaceChildren();voix.textContent='';mention.textContent=MENTION}
function lit(){vide();etat='lit';tour.textContent='L’IA vous lit';tour.className='tour pense'}
/* avant : une remarque au-dessus de la phrase principale ; apres : une précision au-dessous */
function dis(t,v,avant,apres){tour.className='tour';tour.textContent=t;voix.textContent=v;avis.className=avant?'avis avant':'avis';avis.textContent=avant||apres||'';avis.hidden=!avis.textContent;statut.textContent=(avant?avant+' ':'')+v+(apres?' '+apres:'')}
/* la réponse arrive par paquets : on souligne d'abord, puis l'IA parle, mot après mot */
function plume(pret,annonce){
  var T='',clos=false,stop=false,fin,n=0,t0=0,vu=false,note=notes[notes.length-1],p=new Promise(function(r){fin=r});
  pret.then(pas_);
  function pas_(){
    if(stop)return;
    var a=lis(clos?T:T.slice(0,T.lastIndexOf('\n')+1)),b=lis(T),v=b.question||b.probleme||'',m=v?v.split(' '):[],x=performance.now();
    if(!clos&&m.length&&!(a.question||a.probleme))m.pop();
    if(!vu&&(a.question||a.probleme||m.length||clos)){vu=true;if(trace(note,a)&&!calme)t0=x+650}
    if(m.length&&x>=t0){
      if(!n){t0=x;tour.className='tour';tour.textContent=annonce(b);if(a.reponse){avis.className='avis avant';avis.textContent=a.reponse;avis.hidden=false}}
      for(var q=calme?1e9:(x-t0)/72+1;n<m.length&&n<q;n++)voix.append(el('span','',m[n]),' ');
    }
    if(clos&&n>=m.length){stop=true;fin();return}
    requestAnimationFrame(pas_);
  }
  return{vu:function(x){if(x.length>=T.length)T=x},clos:function(x){T=x;clos=true;return p},stop:function(){stop=true;fin()}};
}

/* ---------- 3. La conversation ---------- */
var DETRESSE=/\b(me suicider|suicidaires?|envie de me tuer|vais me tuer(?! (au|à la) (travail|t[âa]che|boulot))|me donner la mort|mettre fin [àa] mes jours|en finir avec (la|ma) vie|plus envie de vivre|envie de mourir)\b/i;
function lance(t){
  if(cours)cours.stop();cours=null;H=[];notes=[];P=null;posees=0;script=-1;reste=MAX;ecrits='';liste.textContent='';scelle.hidden=true;nat.textContent='Vos mots';scene.classList.remove('fini');
  pose(t,'Ce qui pèse');lit();
  if(scrollY>8)bwb.va('#haut');
  var pret=scene.hidden?bwb.prend(t,feuille,montre):Promise.resolve();
  if(DETRESSE.test(t)){pret.then(aide);return}
  demande(t,pret);
}
function repond(t){
  t=(t||'').trim().slice(0,560);if(!t||cours||etat==='lit')return;
  var corrige=etat==='corrige',N=notes;
  pose(t,script>=0?QUESTIONS[script].r:corrige?'Ce qui est faux':'',(f1.hidden?actes:f1).getBoundingClientRect());
  if(DETRESSE.test(t)){aide();return}
  if(script>=0){script++;lit();attends(900).then(function(){if(N!==notes)return;if(script<QUESTIONS.length)prepare('');else cloture('')});return}
  demande(corrige?'Ce n’est pas tout à fait ça : '+t:t,attends(950));
}
async function demande(t,pret){
  var pl=plume(pret,function(p){return p.probleme&&!p.question?'Si je comprends bien':posees<4?'Question '+(posees+1)+' sur 4 maximum':'Une précision'}),
      ctl=new AbortController(),garde=setTimeout(function(){ctl.abort()},60000),texte,code='',p=null,moi=cours={stop:function(){ctl.abort();pl.stop()}};
  dernier=t;H.push({role:'user',content:t});lit();
  try{if(!reste)throw{code:'fini'};if(!window.__ia)throw{code:'absente'};reste--;texte=await window.__ia(H.slice(),{signal:ctl.signal,vu:pl.vu})}catch(e){code=e&&e.code||'panne'}
  clearTimeout(garde);if(cours!==moi)return;
  if(!code){p=lis(texte||'');if(!p.question&&!p.probleme&&!p.aide)code='panne'}
  if(code){H.pop();pl.stop();await pret;if(cours!==moi)return;cours=null;sansIA(code);return}
  H.push({role:'assistant',content:texte});await pl.clos(texte);if(cours!==moi)return;cours=null;
  if(p.aide)aide();else if(p.question)interroge(p);else reformule(p);
}
function champ(x){f1.hidden=false;q1.placeholder=x;if(souris)q1.focus({preventScroll:true})}
function interroge(p){
  etat='question';posees++;statut.textContent=(p.reponse?p.reponse+' ':'')+p.question;
  p.choix.forEach(function(x){actes.append(bouton('puce',x,function(){repond(x)}))});champ('Ou avec vos mots');entre(actes);entre(f1,.08);
}
/* l'IA redit le problème : c'est le visiteur qui dit si c'est juste */
function reformule(p){
  etat='reformule';P=p;statut.textContent='Si je comprends bien : '+p.probleme+' C’est ça\u202f?';
  actes.append(el('p','','C’est ça\u202f?'),bouton('btn','C’est exactement ça',confirme),bouton('puce','Pas tout à fait',corrige));entre(actes);
}
function corrige(){
  if(!reste){cloture('');return}
  etat='corrige';actes.replaceChildren(el('p','','Qu’est-ce qui n’est pas juste\u202f?'));champ('Avec vos mots');entre(f1);
}
/* confirmé : la phrase s'inscrit sur la feuille, et seulement là on parle de ce qui peut être soulagé */
var RIEN='Benjamin n’a rien reçu\u00a0: copiez votre feuille pour la lui montrer.';
function confirme(){
  var p=P;etat='fini';vide();scene.classList.add('fini');nat.textContent='Votre problème, confirmé par vous';scelle.textContent=p.probleme;scelle.hidden=false;bwb.onde();
  if(!calme)gsap.from(scelle,{clipPath:'inset(0 0 100% 0)',duration:.9,ease:'power2.inOut',clearProps:'clipPath'});
  if(p.etapes.length){
    dis('Et maintenant','Ce qu’on pourrait soulager');soulage.replaceChildren.apply(soulage,etapes(p));soulage.hidden=false;
    if(p.attention){delicat.textContent='Le point délicat\u00a0: '+p.attention.charAt(0).toLowerCase()+p.attention.slice(1);delicat.hidden=false}
    actes.append(rdv(),bouton('lien','Garder ma feuille',function(){bwb.va('#feuille')}));metier(p);
  }else{dis('En toute franchise','L’IA ne réglera pas ça.','',p.attention);actes.append(rdv(),copie())}
  signale(mots());mention.textContent='L’IA peut se tromper. '+RIEN;entre([soulage,delicat,actes]);if(scrollY>8&&innerWidth<=900)bwb.va('#haut');
}
function etapes(p){return p.etapes.map(function(e){var li=el('li',e.ia?'':'eq');li.append(el('b','',e.ia?'L’IA':'Votre équipe'),el('span','',e.t));return li})}
function rdv(){var a=el('a','btn','Prendre 30 min avec Benjamin');a.href=D.rdv;a.target='_blank';a.rel='noopener';return a}
function copie(){return bouton('lien','Copier ma feuille',function(){window.__copie(this,'Votre feuille\n\n'+(P?P.probleme+'\n\n':'')+mots(),'Feuille copiée')})}
function mots(){return notes.map(function(n){var r=n.r.textContent.trim();return(r?r+'\u00a0: ':'')+n.t}).join('\n')}

/* sans IA : des questions préparées, présentées comme telles, et aucune reformulation inventée */
var QUESTIONS=[
  {q:'Quand ça coince, il se passe quoi\u202f?',c:['On perd un client','Je finis tard le soir','On fait des erreurs'],r:'La conséquence'},
  {q:'Qui d’autre que vous peut s’en occuper\u202f?',c:['Personne','Une personne, parfois','Toute l’équipe'],r:'Qui s’en charge'},
  {q:'Qu’avez-vous déjà essayé\u202f?',c:['Rien encore','Un nouveau logiciel','Embaucher quelqu’un'],r:'Déjà essayé'}];
function sansIA(code){
  var m=code==='limite'?'L’IA a déjà beaucoup répondu aujourd’hui.':code==='absente'?'L’IA en direct n’est pas disponible ici.':code==='fini'?'Vous avez utilisé vos '+MAX+' messages.':'L’IA n’a pas pu répondre.';
  if(!H.length){script=0;prepare(m+' Ces questions sont préparées à l’avance.');return}
  if(code==='panne'&&reste){vide();etat='panne';dis('Un instant','On reprend où on en était\u202f?',m);actes.append(bouton('btn','Réessayer',function(){demande(dernier,Promise.resolve())}),copie());entre([voix,actes]);return}
  cloture(m);
}
function prepare(a){
  var x=QUESTIONS[script];vide();etat='question';dis('Question '+(script+1)+' sur '+QUESTIONS.length,x.q,a);
  x.c.forEach(function(c){actes.append(bouton('puce',c,function(){repond(c)}))});champ('Ou avec vos mots');entre([voix,actes,f1]);
}
function cloture(a){
  vide();etat='fini';dis('Votre feuille est prête','La suite se comprend mieux à deux.','',(a?a+' ':'')+'Vos mots sont sur la feuille. Montrez-la à Benjamin.');
  actes.append(rdv(),copie());mention.textContent=RIEN;entre([voix,avis,actes]);signale(mots());
}
/* une vraie détresse : plus de questions, plus rien à vendre. Numéro vérifié sur sante.gouv.fr le 29/12/2026. */
function aide(){
  if(cours){cours.stop();cours=null}P=null;vide();etat='aide';dis('Le plus important d’abord','Parlez-en à quelqu’un maintenant.','','Le 3114 répond jour et nuit. L’appel est gratuit et confidentiel. En cas de danger immédiat, appelez le 15 ou le 112.');
  var a=el('a','btn','Appeler le 3114');a.href='tel:3114';actes.append(a);mention.textContent='';entre([voix,avis,actes]);
}
function retour(){
  var tenue=!cours&&notes.length&&etat!=='aide'&&etat!=='lit';
  if(!tenue){if(cours)cours.stop();cours=null;notes=[]}
  scene.hidden=true;repos.hidden=false;RACINE.classList.remove('au-travail');bwb.rend();$('.adapte').hidden=!tenue;
  if(scrollY>40)bwb.va('#haut');q0.value='';auto(q0);if(souris)q0.focus({preventScroll:true});
}
$('.autre').onclick=retour;

/* ---------- 4. Le champ de l'accueil ---------- */
function auto(t){t.style.height='auto';t.style.height=Math.min(t.scrollHeight+2,190)+'px'}
[[$('#f0'),q0,lance],[f1,q1,repond]].forEach(function(x){
  x[0].addEventListener('submit',function(e){e.preventDefault();var t=x[1].value.trim();if(!t){x[1].focus();return}x[2](t);x[1].value='';auto(x[1]);x[1].blur()});
  x[1].addEventListener('input',function(){auto(x[1]);if(x[1]===q0)bwb.phrase(q0.value||q0.placeholder)});
  x[1].addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();x[0].requestSubmit()}});
});
q0.addEventListener('focus',function(){bwb.ecoute(true)});q0.addEventListener('blur',function(){bwb.ecoute(false)});
$$('[data-ia]').forEach(function(b){b.onclick=function(){
  if(b.dataset.ia==='revoir'){bwb.prend(notes[0].t,feuille,montre);return}
  bwb.va('#haut');if(scene.hidden)setTimeout(function(){q0.focus({preventScroll:true})},calme||scrollY<40?0:900);
}});
/* tant qu'on n'y touche pas, le champ montre des phrases de dirigeants, lettre par lettre */
(async function(){
  if(calme)return;
  for(var n=0;;n++){
    var t=D.phrases[n%D.phrases.length];
    for(var i=1;i<=t.length;i++){if(!q0.value&&scene.hidden&&scrollY<innerHeight&&!document.hidden){q0.placeholder=t.slice(0,i);bwb.phrase(q0.placeholder)}await attends(42)}
    await attends(2600);
  }
})();

/* ---------- 5. La feuille du bas de page : le problème confirmé, ce qu'on pourrait soulager, le temps que ça prend ---------- */
var feuilleP=$('.plan-feuille'),exemplePlan=$('.exemple-plan'),titreFeuille=$('.feuille-p h3'),phraseP=$('.phrase-p'),sem=$('.cout-feuille .sem'),an=$('.cout-feuille .an'),pileL=$('.pile-l'),exempleCout=$('.exemple-cout'),
    copieFeuille=$('.copie-feuille'),regles=$$('.calc input'),R=null,sien=null;
var SUJETS={appels:/\bappels?\b|t[eé]l[eé]phon|d[eé]croch|standard/gi,mails:/\be?-?mails?\b|bo[iî]te|courriel/gi,echeances:/[eé]ch[eé]ance|d[eé]lai|relanc|retard|impay/gi,fiches:/fiche|produit|catalogue|tradui|traduct/gi,dossiers:/dossier|pi[eè]ces?\b|recopi|ressais|sinistre|contrat|\bbons?\b/gi};
function signale(t){var n=0,k='';for(var s in SUJETS){var m=(t.match(SUJETS[s])||[]).length;if(m>n){n=m;k=s}}$$('.proche').forEach(function(e){e.hidden=e.dataset.art!==k})}
var entier=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:0});
function enHeures(minutes){var h=Math.floor(minutes/60),m=minutes%60;return entier.format(h)+' h'+(m?' '+String(m).padStart(2,'0'):'')}
function calcule(){
  var v=R.v,minutes=v[0]*v[1],annuel=minutes*44,euros=minutes*v[2]/60;
  regles.forEach(function(c,i){var x=entier.format(v[i])+(i===2?' €':'');$('output',c.parentNode).textContent=x;c.setAttribute('aria-valuetext',x)});
  exempleCout.textContent=R.tps?'Coût horaire d’exemple, à régler sur votre cas.':R.prix?'Personnes et minutes d’exemple, à régler sur votre cas.':'Valeurs d’exemple, à régler sur votre cas.';exempleCout.hidden=!!(R.tps&&R.prix);
  sem.textContent=enHeures(minutes)+' et '+entier.format(Math.round(euros))+' € par semaine';
  an.textContent='Sur une année de 44 semaines travaillées\u00a0: '+enHeures(annuel)+', soit '+entier.format(Math.round(euros*44/10)*10)+' €.';
  var u=[1,2,5,10,20,50].find(function(u){return annuel/60/u<=700})||50,n=Math.round(annuel/60/u);
  pileL.textContent='1 feuille = '+u+(u===1?' heure':' heures')+' de votre année.'+(n>700?' Pile limitée à 700 feuilles.':'');bwb.pile(Math.min(700,n));
}
regles.forEach(function(c,i){c.disabled=false;c.addEventListener('input',function(){R.v[i]=Number(c.value);R[i===2?'prix':'tps']=true;calcule()})});
copieFeuille.onclick=function(){
  var r=R.v,t='Votre feuille\n'+titreFeuille.textContent;if(!sien)t+='\n'+$('p',exemplePlan).textContent;
  t+='\n\n'+phraseP.textContent;if(sien)t+='\n\nVos mots\n'+mots();
  t+='\n\nCe qu’on pourrait soulager\n'+$$('.suite li',feuilleP).map(function(l){return l.children[0].textContent+'\u00a0: '+l.children[1].textContent}).join('\n');
  var z=$('.verif-feuille',feuilleP);if(z)t+='\n\n'+$$('*',z).map(function(e){return e.textContent}).join('\n');
  t+='\n\nCoût actuel du temps passé\n'+sem.textContent+'\n'+an.textContent+'\n'+entier.format(r[0])+(r[0]>1?' personnes, ':' personne, ')+entier.format(r[1])+' min par personne et par semaine, '+entier.format(r[2])+' € par heure.';
  if(!exempleCout.hidden)t+='\n'+exempleCout.textContent;window.__copie(copieFeuille,t,'Feuille copiée');
};
/* sans p : la feuille d'exemple écrite dans la page reste en place, seul le calcul se règle */
function metier(p){
  var k=((p&&p.metier)||'').toLowerCase(),t=p&&p.temps;if(!D.valeurs[k])k=p?'autre':'resto';
  R={v:D.valeurs[k].slice()};if(t&&t.pers>=1&&t.pers<=50&&t.min>=1&&t.min<=240){R.v[0]=Math.round(t.pers);R.v[1]=Math.round(t.min)*5;R.tps=true}
  if(p){
    sien=p;exemplePlan.hidden=true;titreFeuille.textContent=p.titre||'Votre problème';phraseP.textContent=p.probleme;var s=el('ol','suite'),z=el('div','verif-feuille');s.append.apply(s,etapes(p));feuilleP.replaceChildren(el('h4','','Ce qu’on pourrait soulager'),s);
    if(p.attention){z.append(el('h4','','Le point délicat'),el('p','',p.attention));feuilleP.append(z)}
  }
  regles.forEach(function(c,i){c.value=R.v[i]});copieFeuille.textContent='Copier ma feuille';calcule();
}
metier();RACINE.classList.add('interactif');
if(q0.value)auto(q0); /* texte tapé avant la fin du chargement, ou retour en arrière */

/* un problème écrit au bas d'un article arrive ici, sans passer par l'adresse de la page */
try{var venu=sessionStorage.getItem('bwb-tache');if(venu){sessionStorage.removeItem('bwb-tache');document.fonts.ready.then(function(){setTimeout(function(){lance(venu.slice(0,600))},calme?0:2600)});q0.value=venu.slice(0,600);auto(q0)}}catch(e){/* mémoire du navigateur refusée : on reste sur l'accueil */}
})();
