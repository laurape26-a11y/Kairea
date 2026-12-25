/* Kairea · activar una clave. También llega sola en el enlace: #clave=KAIREA-… */
(function(){
'use strict';
const {$,el}=K, tr=h=>$('tr[data-h="'+h+'"]'), nom=h=>h==='ESTUDIO'?'Todas las herramientas':tr(h)?$('th',tr(h)).textContent:h;
function lista(){ const l=K.claves(); $('#mias').hidden=!l.length; $('#mias ul').replaceChildren(...l.map(k=>{ const i=el('li'), a=el('a','',nom(k.h)), b=el('button','enlace','Quitar'); a.href=tr(k.h)?$('a',tr(k.h)).href:'../'; b.type='button'; b.setAttribute('aria-label','Quitar la clave de '+nom(k.h)); b.addEventListener('click',()=>{ K.quita(k.h); lista(); }); i.append(a,k.hasta?(k.vale?', hasta el ':', terminó el ')+k.hasta+'. ':'. ',b); return i; })); }
const pon=async c=>{ K.dice('Comprobando…'); const r=await K.activa(c); K.dice(r.fallo||'Activada: '+nom(r.h)+(r.hasta?', hasta el '+r.hasta:'')+'.'); lista(); $('#activar').scrollIntoView({block:'center'}); };
$('#fclave').addEventListener('submit',e=>{ e.preventDefault(); pon($('#k2').value); });
const m=location.hash.match(/^#clave=(.+)/); lista(); if(m){ history.replaceState(null,'',location.pathname); pon(decodeURIComponent(m[1])); }
})();
