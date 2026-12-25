/* Kairea · vista previa en Google. Mide el ancho del texto igual que lo pinta el buscador. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
const c=el('canvas').getContext('2d'), mide=(t,px)=>{ c.font=px+'px Arial, Helvetica, sans-serif'; return Math.round(c.measureText(t).width); }, v=q=>$(q).value.trim();
const TOPE={ordenador:[600,920],movil:[600,680]}, modo=()=>$('[name=donde]:checked').value;
function corta(t,px,max){ if(mide(t,px)<=max) return t; const p=t.split(' '); while(p.length>1&&mide(p.join(' ')+' ...',px)>max) p.pop(); let r=p.join(' '); while(mide(r+' ...',px)>max) r=r.slice(0,-1); return r.replace(/[\s,.;:|–-]+$/,'')+' ...'; }
const raiz=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function negrita(e,t,k){ const w=raiz(k).split(/\s+/).filter(x=>x.length>2); e.replaceChildren(...t.split(/(\s+)/).map(p=>{ const r=raiz(p).replace(/[^a-z0-9]/g,''); return r&&w.some(x=>r===x||r===x+'s'||r+'s'===x)?el('b','',p):document.createTextNode(p); })); }
function ruta(s){ try{ const u=new URL(/^https?:/i.test(s)?s:'https://'+(s||'tunegocio.com')); return [u.hostname.replace(/^www\./,''),['https://'+u.hostname,...decodeURI(u.pathname).split('/').filter(Boolean)].join(' › ')]; }catch(e){ return ['tunegocio.com','https://tunegocio.com']; } }
function juzga(t,d,k){ const a=[], T=mide(t,20), D=mide(d,14), [mt,md]=TOPE[modo()]; if(!t) a.push('Falta el título.'); else { if(T>mt) a.push('El título se corta: sobran unos '+(T-mt)+' px.'); if(T<200) a.push('El título es muy corto: te queda sitio para decir qué haces o dónde.'); }
  if(!d) a.push('Sin descripción, Google elegirá un trozo de la página.'); else if(D>md) a.push('La descripción se corta: sobran unos '+(D-md)+' px.'); if(k&&t&&!raiz(k).split(/\s+/).every(x=>raiz(t).includes(x))) a.push('Lo que busca la gente no aparece entero en el título.'); return {T,D,a}; }
function pinta(){ const t=v('#titulo'), d=v('#desc'), k=v('#clave'), [mt,md]=TOPE[modo()], j=juzga(t,d,k), [h,r]=ruta(v('#url')); $('#g').className='g '+modo(); $('#gS').textContent=v('#marca')||h; $('#gU').textContent=r; $('#gT').textContent=corta(t||'El título de tu página',20,mt); negrita($('#gD'),corta(d||'La descripción que resume qué va a encontrar quien entre en esta página.',14,md),k);
  [['#mT',j.T,mt],['#mD',j.D,md]].forEach(([q,n,m])=>{ const e=$(q); e.textContent=n+' de '+m+' px'; e.classList.toggle('mal',n>m); }); const a=$('#aviso'); a.textContent=j.a.join(' ')||'Cabe todo. Ahora léelo como si no supieras quién eres.'; }
$('#copiar').addEventListener('click',e=>K.copia('<title>'+K.esc(v('#titulo'))+'</title>\n<meta name="description" content="'+K.esc(v('#desc'))+'">',e.currentTarget));
$('#prueba').addEventListener('click',()=>{ $('#url').value='tunegocio.com/tartas/por-encargo'; $('#marca').value='Obrador Miga'; $('#titulo').value='Tartas por encargo en Getafe | Obrador Miga'; $('#desc').value='Tartas para cumpleaños y bodas hechas en nuestro obrador de Getafe. Elige sabor y tamaño, encárgala con tres días y recógela o te la llevamos.'; $('#clave').value='tartas por encargo Getafe'; pinta(); });
/* varias páginas a la vez */
let R=[]; $('#varias').addEventListener('click',()=>{ $('#lote').hidden=!$('#lote').hidden; });
$('#revisa').addEventListener('click',()=>{ const f=$('#pegado').value.split(/\r?\n/).filter(x=>x.trim()).map(l=>l.split('\t')).slice(0,200); if(!f.length||f[0].length<3){ K.dice('Pega tres columnas desde Excel: dirección, título y descripción.'); return; } const rep={}; f.forEach(x=>{ const t=(x[1]||'').trim().toLowerCase(); if(t) rep[t]=(rep[t]||0)+1; });
  R=f.map(([u,t,d])=>{ t=(t||'').trim(); d=(d||'').trim(); const j=juzga(t,d,''); if(rep[t.toLowerCase()]>1) j.a.push('Título repetido en otra página.'); return [u.trim(),t,j.T,d,j.D,j.a.join(' ')||'Bien']; });
  $('#tablaR tbody').replaceChildren(...R.map(r=>{ const tr=el('tr'), th=el('th','',r[0]); th.scope='row'; tr.append(th,el('td','',r[2]+' px'),el('td','',r[4]+' px'),el('td','',r[5])); return tr; })); $('#tablaR').hidden=false; $('#excel').hidden=false; K.dice(R.filter(r=>r[5]!=='Bien').length+' de '+R.length+' páginas tienen algo que revisar.'); });
$('#excel').addEventListener('click',()=>K.baja(K.csv([['Página','Título','Ancho del título (px)','Descripción','Ancho de la descripción (px)','Qué revisar'],...R]),'revision-titulos.csv'));
mesa.addEventListener('input',e=>{ if(e.target.id!=='pegado') pinta(); }); mesa.addEventListener('change',e=>{ if(e.target.name==='donde') pinta(); }); mesa.hidden=false; pinta();
})();
