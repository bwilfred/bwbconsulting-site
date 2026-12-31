/* ---------- Commun à toutes les pages : copier un texte, envoyer son problème depuis un article ---------- */
(function(){
'use strict';
window.__copie=async function(b,t,ok){
  try{await navigator.clipboard.writeText(t);b.textContent=ok;return}catch(e){/* presse-papiers refusé : on passe par une sélection */}
  var x=document.createElement('textarea');x.value=t;x.readOnly=true;x.style.cssText='position:fixed;left:0;top:0;opacity:0;pointer-events:none';
  document.body.append(x);x.select();x.setSelectionRange(0,t.length);
  try{b.textContent=document.execCommand('copy')?ok:'Copie impossible ici'}catch(e){b.textContent='Copie impossible ici'}finally{x.remove();b.focus({preventScroll:true})}
};
document.querySelectorAll('.copie-m').forEach(function(b){b.onclick=function(){window.__copie(b,b.closest('.modele').querySelector('pre').textContent,'Copié')}});
document.querySelectorAll('.fin-b form').forEach(function(f){
  var t=f.querySelector('textarea');
  f.addEventListener('submit',function(e){e.preventDefault();var v=t.value.trim();if(!v){t.focus();return}try{sessionStorage.setItem('bwb-tache',v)}catch(x){/* mémoire refusée : la page d'accueil s'ouvre avec son champ vide */}location.href=f.getAttribute('action')});
  t.addEventListener('keydown',function(e){if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();f.requestSubmit()}});
});
document.documentElement.classList.add('interactif');
})();
