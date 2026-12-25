/* Kairea · marca de agua en fotos. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
let L=[], logo=null, n=0, act=null; const val=q=>$(q).value;
function pon(i,max){ const k=Math.min(1,(max||1e9)/Math.max(i.naturalWidth,i.naturalHeight)), W=Math.round(i.naturalWidth*k), H=Math.round(i.naturalHeight*k), cv=el('canvas'), c=cv.getContext('2d'); cv.width=W; cv.height=H; c.imageSmoothingQuality='high'; c.drawImage(i,0,0,W,H);
  const t=+val('#tam')/100, m=Math.min(W,H), col=$('[name=color]:checked').value, txt=val('#texto').trim()||'© Tu negocio', p=val('#sitio'); let w,h,dib; c.globalAlpha=+val('#opac')/100;
  if(logo){ w=W*t; h=w*logo.naturalHeight/logo.naturalWidth; if(h>H*.6){ w*=H*.6/h; h=H*.6; } dib=(x,y)=>c.drawImage(logo,x,y,w,h); }
  else { const f='600 100px Inter, Arial, sans-serif'; c.font=f; const s=Math.max(8,W*t/c.measureText(txt).width*100); c.font=f.replace('100px',Math.min(s,H*.5)+'px'); w=c.measureText(txt).width; h=Math.min(s,H*.5); c.textBaseline='middle'; c.fillStyle=col==='blanco'?'#fff':'#1C1512'; c.shadowColor=col==='blanco'?'rgba(0,0,0,.45)':'rgba(255,255,255,.45)'; c.shadowBlur=h*.12; dib=(x,y)=>c.fillText(txt,x,y+h/2); }
  if(p==='mosaico'){ c.translate(W/2,H/2); c.rotate(-Math.PI/7); const D=Math.hypot(W,H)/2, dx=w*1.5, dy=Math.max(h*(logo?1.7:3.2),m*.14); let f=0; for(let y=-D;y<D;y+=dy,f++) for(let x=-D-(f%2?dx/2:0);x<D;x+=dx) dib(x,y); }
  else { const g=m*.04, [a,b]=[+p[0],+p[1]]; dib(g+(W-w-2*g)*b/2,g+(H-h-2*g)*a/2); } return cv; }
function vista(){ const x=act||L[0]; $('#vacio').hidden=!!x; $('#vista').hidden=!x; if(x){ const v=pon(x.i,900), d=$('#vista'); d.width=v.width; d.height=v.height; d.getContext('2d').drawImage(v,0,0); } $('#todas').disabled=!L.length; $('#una').disabled=!x; }
const nom=x=>(K.slug(x.f.name.replace(/\.[^.]+$/,''))||'foto')+'-marca.'+(x.f.type==='image/png'?'png':'jpg'), saca=x=>K.blob(pon(x.i),x.f.type==='image/png'?'image/png':'image/jpeg',.92);
function minis(){ $('#minis').replaceChildren(...L.map(x=>{ const b=el('button'), m=el('img'); b.type='button'; m.src=x.i.src; m.alt=''; b.append(m); b.setAttribute('aria-label','Ver '+x.f.name); b.setAttribute('aria-pressed',x===(act||L[0])); b.addEventListener('click',()=>{ act=x; minis(); vista(); }); return b; })); $('#minis').hidden=L.length<2; }
async function anade(fs){ const M=K.pro?40:3, h=Math.max(0,M-L.length); let mal=0; K.dice(''); for(const f of fs.slice(0,h)){ try{ L.push({f,i:await K.imagen(f),k:n++}); }catch(e){ mal++; } } act=L[L.length-1]||null; minis(); vista(); if(mal) K.dice('Alguna imagen no se ha podido abrir. Si son HEIC del iPhone, guárdalas como JPG.'); if(fs.length>h){ if(K.pro) K.dice('Caben 40 fotos a la vez.'); else K.pide('Gratis marcas tres fotos a la vez. Con la versión completa, cuarenta, con tu logotipo y en un ZIP.'); } }
K.entrada(mesa,$('#zona'),anade); $('#borra').addEventListener('click',()=>{ L.forEach(x=>URL.revokeObjectURL(x.i._u)); L=[]; act=null; minis(); vista(); });
$('#logo').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return; try{ logo=await K.imagen(f); $('#quita').hidden=false; vista(); }catch(x){ K.dice('No se puede abrir esa imagen.'); } }); $('#quita').addEventListener('click',()=>{ logo=null; $('#quita').hidden=true; vista(); });
$('#una').addEventListener('click',async()=>{ const x=act||L[0]; if(x){ K.baja(await saca(x),nom(x)); K.dice('Descargada a su tamaño original.'); } });
$('#todas').addEventListener('click',async()=>{ K.dice('Preparando el ZIP…'); const f=new Map(); for(const x of L){ let m=nom(x), k=2; while(f.has(m)) m=nom(x).replace(/(\.\w+)$/,'-'+k+++'$1'); f.set(m,await saca(x)); await new Promise(o=>setTimeout(o)); } K.baja(await K.zip([...f]),'fotos-con-marca.zip'); K.dice('ZIP descargado con '+f.size+' fotos.'); });
let es; const luego=()=>{ clearTimeout(es); es=setTimeout(vista,60); }; mesa.addEventListener('input',e=>{ if(e.target.type!=='file') luego(); }); mesa.addEventListener('change',e=>{ if(e.target.type!=='file') luego(); }); mesa.hidden=false; document.fonts.load('600 20px Inter').then(vista,vista); vista();
})();
