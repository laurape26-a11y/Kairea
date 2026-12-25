/* Kairea · cortador de carruseles y cuadrículas. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
let img=null, ej=true, nom='', x=.5, y=.5;
const modo=()=>$('[name=modo]:checked').value, R={'4:5':[1080,1350],'3:4':[1080,1440],'1:1':[1080,1080]};
const cor=()=>{ const g=modo()==='cuadricula', [w,h]=g?[1080,1440]:R[$('#prop').value]; return {g,w,h,c:g?3:+$('#num').value,f:g?+$('#filas').value:1}; };
function caja(o){ const W=o.w*o.c, H=o.h*o.f, s=Math.max(W/img.naturalWidth,H/img.naturalHeight)*+$('#zoom').value, w=img.naturalWidth*s, h=img.naturalHeight*s; return {W,H,s,w,h,x:(W-w)*x,y:(H-h)*y}; }
function trozo(o,i,cv,e){ const b=caja(o), c=cv.getContext('2d'), X=i%o.c*o.w, Y=(i/o.c|0)*o.h; cv.width=Math.round(o.w*e); cv.height=Math.round(o.h*e); c.imageSmoothingQuality='high'; c.fillStyle='#fff'; c.fillRect(0,0,cv.width,cv.height); c.drawImage(img,(b.x-X)*e,(b.y-Y)*e,b.w*e,b.h*e); return cv; }
const orden=(o,i)=>o.g?o.c*o.f-i:i+1;
function pinta(){ const o=cor(), n=o.c*o.f, z=$('#trozos'); $$('[data-si]').forEach(e=>e.hidden=e.dataset.si!==modo()); if(!img) return; z.style.gridTemplateColumns='repeat('+o.c+',minmax(0,1fr))'; z.className='trozos'+(o.g?' g':''); z.style.minWidth=!o.g&&o.c>4?o.c*92+'px':'';
  z.replaceChildren(...Array.from({length:n},(_,i)=>{ const f=el('figure'), c=trozo(o,i,el('canvas'),.35), b=el('button','',''); b.type='button'; b.append(c,el('span','',String(orden(o,i)))); b.setAttribute('aria-label','Descargar la imagen '+orden(o,i)); b.addEventListener('click',()=>baja(o,i)); f.append(b); return f; }));
  $('#cuenta').textContent=n+' imágenes de '+o.w+' × '+o.h; $('#orden').textContent=o.g?'Súbelas en el orden de los números: la 1 es la de abajo a la derecha. Así quedan colocadas en tu perfil.':'Súbelas en ese orden en una sola publicación.';
  const s=ej?0:caja(o).s, a=$('#aviso'); a.hidden=s<=1.25; if(s>1.25) a.textContent='Tu imagen se queda pequeña: habría que ampliarla '+K.num(s,1)+' veces y puede verse borrosa. Lo ideal son '+K.num(o.w*o.c)+' × '+K.num(o.h*o.f)+' px.'; }
const fich=(o,i)=>(nom?nom+'-':'')+(o.g?'cuadricula-':'carrusel-')+String(orden(o,i)).padStart(2,'0')+'.jpg', saca=(o,i)=>K.blob(trozo(o,i,el('canvas'),1),'image/jpeg',.93);
async function baja(o,i){ try{ K.baja(await saca(o,i),fich(o,i)); K.dice('Descargada la imagen '+orden(o,i)+'.'); }catch(e){ K.dice('No se ha podido crear. Prueba con una imagen más pequeña.'); } }
$('#bajar').addEventListener('click',async()=>{ if(!img) return; const o=cor(), n=o.c*o.f; for(let k=1;k<=n;k++){ const i=o.g?n-k:k-1; await baja(o,i); await new Promise(r=>setTimeout(r,350)); } K.dice(n+' imágenes descargadas. Si solo aparece una, permite las descargas múltiples o pulsa cada trozo.'); });
$('#zipB').addEventListener('click',async()=>{ if(!img) return; const o=cor(), v=[]; K.dice('Preparando…'); try{ for(let i=0;i<o.c*o.f;i++) v.push([fich(o,i),await saca(o,i)]); K.baja(await K.zip(v),(nom||'instagram')+'.zip'); K.dice('ZIP descargado con '+v.length+' imágenes.'); }catch(e){ K.dice('No se ha podido crear el ZIP. Prueba con menos trozos.'); } });
let an={num:'3',filas:'1'}; ['num','filas'].forEach(q=>$('#'+q).addEventListener('change',e=>{ const l=q==='num'?3:1; if(+e.target.value>l&&!K.pro){ e.target.value=an[q]; K.pide(q==='num'?'Gratis cortas carruseles de hasta tres imágenes. Con la versión completa, de hasta veinte, y te los llevas en un ZIP.':'Gratis cortas una fila de tres. Con la versión completa, hasta cinco filas.'); return; } an[q]=e.target.value; pinta(); }));
$$('[name=modo]').forEach(i=>i.addEventListener('change',pinta)); $('#prop').addEventListener('change',pinta); $('#zoom').addEventListener('input',pinta); $('#hor').addEventListener('input',e=>{ x=+e.target.value; pinta(); }); $('#ver').addEventListener('input',e=>{ y=+e.target.value; pinta(); });
K.entrada(mesa,$('#zona'),async f=>{ try{ const i=await K.imagen(f[0]); if(img&&img._u) URL.revokeObjectURL(img._u); img=i; ej=false; nom=K.slug(f[0].name.replace(/\.[^.]+$/,'')).slice(0,30); pinta(); $('#subirT').textContent='Cambiar imagen'; K.dice('Tu imagen mide '+i.naturalWidth+' × '+i.naturalHeight+' px. No se sube a ningún sitio.'); }catch(e){ K.dice('No se puede abrir esa imagen. Si es una HEIC del iPhone, guárdala como JPG.'); } });
mesa.hidden=false; const e=new Image(); e.onload=()=>{ if(!img){ img=e; pinta(); } }; e.src=mesa.dataset.ejemplo; pinta();
})();
