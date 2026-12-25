/* Kairea · generador de enlaces con UTM. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
const CA=[['Instagram, enlace de la biografía','instagram','social','bio'],['Instagram, historia','instagram','social','historia'],['Facebook','facebook','social','publicacion'],['LinkedIn','linkedin','social','publicacion'],['TikTok','tiktok','social','bio'],['WhatsApp','whatsapp','mensajeria','mensaje'],['Correo o newsletter','newsletter','email','boton'],['Ficha de Google','google','organic','ficha'],['Anuncio de Instagram o Facebook','meta','paid_social','anuncio'],['QR impreso','qr','offline','cartel']];
const v=q=>$('#'+q).value.trim(), li=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9_.-]+/g,'-').replace(/^-+|-+$/g,'');
function dir(){ let s=v('url'); if(!s) return null; if(!/^https?:\/\//i.test(s)){ if(/^[a-z][a-z0-9+.-]*:/i.test(s)&&!/^[^/:]+\.[^/:]+:\d/.test(s)) return false; s='https://'+s; } try{ const u=new URL(s); return /\.|^localhost$/.test(u.hostname)?u:false; }catch(e){ return false; } }
function haz(u,p){ const o=new URL(u.href), q=o.search.slice(1).split('&').filter(x=>x&&!/^utm_(source|medium|campaign|content|term)=/i.test(x)); Object.entries(p).forEach(([k,x])=>{ if(x) q.push('utm_'+k+'='+encodeURIComponent(x)); }); o.search=q.length?'?'+q.join('&'):''; return o.href; }
let sal='';
function pinta(){ const u=dir(), p={source:li(v('source')),medium:li(v('medium')),campaign:li(v('campaign')),content:li(v('content')),term:li(v('term'))}, a=[], ok=u&&p.source&&p.medium&&p.campaign; sal=ok?haz(u,p):'';
  $('#salida').textContent=sal||'Rellena la página, la fuente, el medio y la campaña.'; if(u===false) a.push('Esa dirección no parece una página web.'); if(u&&/utm_/i.test(u.search)) a.push('El enlace ya llevaba etiquetas UTM: las cambiamos por estas.');
  if(['source','medium','campaign','content','term'].some(k=>v(k)&&v(k)!==p[k])) a.push('Hemos pasado las etiquetas a minúsculas, sin tildes ni espacios. Para Analytics, «Instagram» e «instagram» son dos sitios distintos.');
  const x=$('#aviso'); x.hidden=!a.length; x.textContent=a.join(' '); $('#desglose').replaceChildren(...[['Fuente',p.source],['Medio',p.medium],['Campaña',p.campaign],['Contenido',p.content],['Término',p.term]].filter(r=>r[1]).flatMap(r=>[el('dt','',r[0]),el('dd','',r[1])])); $('#lista').hidden=true; }
$('#canales').append(...CA.map(([n],i)=>{ const b=el('button','',n); b.type='button'; b.dataset.i=i; return b; }));
$('#canales').addEventListener('click',e=>{ const b=e.target.closest('button'); if(!b) return; const c=CA[b.dataset.i]; ['source','medium','content'].forEach((k,i)=>$('#'+k).value=c[i+1]); $$('#canales button').forEach(x=>x.setAttribute('aria-pressed',x===b)); pinta(); });
$('#copiar').addEventListener('click',e=>sal?K.copia(sal,e.currentTarget):K.dice('Rellena antes los cuatro campos obligatorios.'));
const todos=()=>{ const u=dir(), c=li(v('campaign')); if(!u||!c){ K.dice('Pon antes la página y el nombre de la campaña.'); return null; } return CA.map(([n,s,m,t])=>[n,s,m,c,t,haz(u,{source:s,medium:m,campaign:c,content:t})]); };
$('#todos').addEventListener('click',()=>{ const l=todos(); if(!l) return; $('#lista ul').replaceChildren(...l.map(r=>{ const i=el('li'), b=el('button','mini-b','Copiar'); b.type='button'; b.setAttribute('aria-label','Copiar el enlace de '+r[0]); b.addEventListener('click',()=>K.copia(r[5],b)); i.append(el('b','',r[0]),el('span','',r[5]),b); return i; })); $('#lista').hidden=false; K.dice('Diez enlaces de la misma campaña.'); });
$('#excel').addEventListener('click',()=>{ const l=todos(); if(l) K.baja(K.csv([['Dónde lo pones','Fuente','Medio','Campaña','Contenido','Enlace'],...l]),'enlaces-de-campana.csv'); });
mesa.addEventListener('input',e=>{ if(['source','medium','content'].includes(e.target.id)) $$('#canales button').forEach(x=>x.setAttribute('aria-pressed',false)); pinta(); }); mesa.hidden=false; pinta();
})();
