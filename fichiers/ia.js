/* ---------- L'IA en direct : le texte arrive par morceaux depuis le serveur de BWB, qui garde les consignes et la clé ---------- */
(function(){
'use strict';
var SERVEUR="https://ia.bwbconsulting.fr/",FIN='\n#FIN';
if(!SERVEUR)return;
window.__ia=async function(messages,o){
  var r;
  try{r=await fetch(SERVEUR,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({messages:messages}),signal:o.signal})}catch(e){throw{code:'panne'}}
  if(r.status===429)throw{code:'limite'};
  if(!r.ok||!r.body)throw{code:'panne'};
  var lu=r.body.getReader(),d=new TextDecoder(),t='';
  try{for(;;){var m=await lu.read();if(m.done)break;t+=d.decode(m.value,{stream:true});var i=t.indexOf('\n#');o.vu(i<0?t:t.slice(0,i))}}catch(e){throw{code:'panne'}}
  /* sans la marque de fin, la réponse a été coupée : on ne la présente pas comme terminée */
  if(t.slice(-FIN.length)!==FIN)throw{code:'panne'};
  return t.slice(0,-FIN.length);
};
})();
