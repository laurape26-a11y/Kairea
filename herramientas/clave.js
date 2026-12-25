/* Kairea · activar la clave. También llega sola en el enlace: #clave=KAIREA-… */
(function(){
'use strict';
const {$}=K, ve=()=>{ $('#ya').hidden=!K.pro; $('#fclave').hidden=K.pro; };
const pon=async c=>{ K.dice('Comprobando…'); const f=await K.activa(c); K.dice(f); ve(); if(!f) $('#activar').scrollIntoView({block:'center'}); };
$('#fclave').addEventListener('submit',e=>{ e.preventDefault(); pon($('#k2').value); }); $('#quita').addEventListener('click',K.cierra);
K.listo.then(()=>{ ve(); const m=location.hash.match(/^#clave=(.+)/); if(m){ history.replaceState(null,'',location.pathname); if(!K.pro) pon(decodeURIComponent(m[1])); } });
})();
