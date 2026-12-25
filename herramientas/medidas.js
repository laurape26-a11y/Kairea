/* Kairea · medidas de imágenes para redes.
   Los formatos se leen de las tablas de la página: para cambiar una medida, basta con tocar su fila. */
(function(){
'use strict';
const $=(s,c)=>(c||document).querySelector(s), $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const mesa=$('#mesa'); if(!mesa) return;
const redes=$$('[data-red]').map(s=>({id:s.dataset.red,nombre:s.dataset.nombre,formatos:$$('tr[data-id]',s).map(tr=>({
  id:s.dataset.red+'-'+tr.dataset.id, red:s.dataset.red, nombre:$('th',tr).textContent.trim(), corto:tr.dataset.corto||$('th',tr).textContent.trim(),
  w:+tr.dataset.w, h:+tr.dataset.h, vista:tr.dataset.vista, zona:tr.dataset.zona?tr.dataset.zona.split(' ').map(Number):null,
  rejilla:'rejilla' in tr.dataset, cuadrado:'cuadrado' in tr.dataset, sinAvatar:'sinavatar' in tr.dataset, nota:$('.nota-t',tr).textContent.trim(), ajuste:{z:1,x:.5,y:.5,modo:'llenar'}}))}));
const todos=redes.flatMap(r=>r.formatos);
let red=redes[0], f=red.formatos[0], img=null, ejemplo=true, nombre='', vista='app', fondo='borroso', color='#F5EFE6', mini=null;

/* ---------- pintar la imagen en un formato ---------- */
function caja(f,w,h){
  const a=f.ajuste, iw=img.naturalWidth, ih=img.naturalHeight;
  const s=(a.modo==='llenar'?Math.max(w/iw,h/ih):Math.min(w/iw,h/ih))*a.z, dw=iw*s, dh=ih*s;
  const eje=(d,t,c)=>d<=t?(t-d)/2:Math.min(0,Math.max(t-d,t/2-c*d));
  return {s,dw,dh,x:eje(dw,w,a.x),y:eje(dh,h,a.y)};
}
function pinta(cv,f,w,h){
  cv.width=Math.max(1,Math.round(w)); cv.height=Math.max(1,Math.round(h));
  const c=cv.getContext('2d'); if(!img) return cv;
  w=cv.width; h=cv.height; c.imageSmoothingEnabled=true; c.imageSmoothingQuality='high';
  const b=caja(f,w,h);
  if(f.ajuste.modo==='entera'||tipo()==='jpeg'){ c.fillStyle=f.ajuste.modo==='entera'&&fondo==='color'?color:'#ffffff'; c.fillRect(0,0,w,h); }
  if(f.ajuste.modo==='entera'&&fondo==='borroso'){
    const k=Math.max(w/mini.width,h/mini.height); c.drawImage(mini,(w-mini.width*k)/2,(h-mini.height*k)/2,mini.width*k,mini.height*k);
  }
  c.drawImage(img,b.x,b.y,b.dw,b.dh); return cv;
}
const tipo=()=>$('input[name=tipo]:checked',mesa).value;

/* ---------- maquetas ---------- */
const el=(t,c,h)=>{ const e=document.createElement(t); if(c) e.className=c; if(h!==undefined) e.innerHTML=h; return e; };
const cab='<div class="t-cab"><span class="av">t</span>tunegocio</div>', pie='<div class="t-pie"><div class="t-acc"><i></i><i></i><i></i></div><span class="ray m"></span><span class="ray c"></span></div>';
function cabe(maxW,maxH,w,h){ const k=Math.min(maxW/w,maxH/h); return [Math.round(w*k),Math.round(h*k)]; }
function lienzo(w,h,mueve){
  const d=el('div','lienzo-c'+(mueve?' movible':'')); d.style.width=w+'px'; d.style.height=h+'px';
  const dpr=Math.min(2,devicePixelRatio||1), cv=pinta(document.createElement('canvas'),f,w*dpr,h*dpr); d.append(cv);
  if(mueve){ d.tabIndex=0; d.setAttribute('role','img'); d.setAttribute('aria-label','Vista previa de '+f.nombre+' en '+red.nombre+'. Mueve la imagen con las flechas y acércala con más y menos.'); d.dataset.w=w; d.dataset.h=h; }
  return d;
}
function encima(k){
  const e=el('div','enc');
  if(k==='historia') e.innerHTML='<div class="e-barras"><i></i><i></i><i></i></div><div class="e-quien"><span class="av">t</span>tunegocio</div><div class="e-resp">Enviar mensaje</div>';
  if(k==='video') e.innerHTML='<div class="e-sombra"></div><div class="e-lado"><i></i><i></i><i></i><i></i></div><div class="e-txt"><span>tunegocio</span><span class="ray"></span><span class="ray c"></span></div>';
  if(k==='miniatura') e.innerHTML='<span class="e-dur">4:32</span>';
  return e;
}
function zonas(w){
  const k=w/f.w, [t,r,b,l]=f.zona.map(v=>v*k), H=f.h*k, e=el('div','enc');
  const pon=(c,s)=>{ const x=el('div',c); Object.keys(s).forEach(p=>x.style[p]=s[p]+'px'); e.append(x); return x; };
  if(t) pon('fuera',{left:0,right:0,top:0,height:t}); if(b) pon('fuera',{left:0,right:0,bottom:0,height:b});
  if(l) pon('fuera',{left:0,top:t,width:l,height:H-t-b}); if(r) pon('fuera',{right:0,top:t,width:r,height:H-t-b});
  const d=pon('dentro',{left:l,right:r,top:t,bottom:b}); if(H-t-b>60&&w-l-r>130) d.append(el('span','','Aquí, lo importante')); return e;
}
function monta(){
  const h=$('#hueco'), W=Math.max(220,h.clientWidth-(innerWidth<640?20:36)), H=innerWidth<1000?Math.min(520,innerHeight*.62):560; h.replaceChildren();
  if(!img) return;
  let v=vista; if(v==='zona'&&!f.zona||v==='perfil'&&!f.rejilla) v='app';
  $$('#vistas button').forEach(b=>{ b.hidden=b.dataset.v==='zona'&&!f.zona||b.dataset.v==='perfil'&&!f.rejilla; b.setAttribute('aria-pressed',b.dataset.v===v); });
  $('#vistas').hidden=!f.zona&&!f.rejilla;
  $('#pistaM').textContent=v==='perfil'?'Así se ve en la cuadrícula. Para encuadrarla, vuelve a «En la aplicación».':'Arrastra la imagen para encuadrarla.';
  const k=f.vista; let t,c,w,a;
  if(v==='zona'){ [w,a]=cabe(W,H,f.w,f.h); c=lienzo(w,a,true); c.append(zonas(w)); c.style.borderRadius='10px'; h.append(c); return; }
  if(v==='perfil'){
    w=Math.min(W,Math.round(H*.62),380); t=el('div','tarj','<div class="t-cab"><span class="av">t</span>tunegocio</div>'); t.style.width=w+'px'; const g=el('div','rej');
    for(let i=0;i<9;i++){ const s=el('span'); if(i===1) s.append(rejilla(Math.round(w/3*2))); g.append(s); } t.append(g); h.append(t); return;
  }
  if(k==='historia'||k==='video'){ [w,a]=cabe(W,H,f.w,f.h); c=lienzo(w,a,true); c.append(encima(k)); c.style.borderRadius='18px'; h.append(c); return; }
  if(k==='avatar'){
    t=el('div','avatares'); const g=Math.min(260,W*.62);
    [[g,'Tu perfil'],[64,'Publicación'],[34,'Comentario']].forEach(([n,txt],i)=>{ const q=el('figure'), z=lienzo(n,n,!i); z.style.borderRadius=f.cuadrado?'6%':'50%'; q.append(z,el('figcaption','',txt)); t.append(q); }); h.append(t); return;
  }
  if(k==='portada'){
    [w,a]=cabe(Math.min(W,700),H-130,f.w,f.h); t=el('div','tarj perfil-c'); t.style.width=w+'px'; c=lienzo(w,a,true); t.append(c);
    const n=Math.round(Math.max(54,w*(f.red==='linkedin'?.17:.2))), p=el('span','av','t'); p.style.cssText='width:'+n+'px;height:'+n+'px;left:'+Math.round(w*.035)+'px;top:'+Math.round(a-n*(f.red==='facebook'?.25:.6))+'px;font-size:'+Math.round(n*.5)+'px;border-radius:'+(f.cuadrado?'4px':'50%');
    const q=el('div','t-pie','<span class="ray c"></span><span class="ray m"></span>'); q.style.paddingTop=Math.round(n*(f.red==='facebook'?.85:.5)+14)+'px'; t.append(p,q);
    if(f.sinAvatar) p.remove(); h.append(t); return;
  }
  const extra=k==='feed'||k==='producto'?135:80; [w,a]=cabe(Math.min(W,k==='feed'?430:560),H-extra,f.w,f.h);
  t=el('div','tarj',k==='feed'?cab:''); t.style.width=w+'px'; c=lienzo(w,a,true); if(k==='miniatura') c.append(encima(k)); t.append(c);
  t.append(k==='feed'?el('div','',pie).firstChild:el('div','t-pie',k==='enlace'?'<small>tunegocio.com</small><span class="ray m"></span>':'<span class="ray m"></span><span class="ray c"></span>')); h.append(t);
}
function rejilla(w){ /* recorte 3:4 centrado, el del perfil de Instagram */
  const e=pinta(document.createElement('canvas'),f,f.w/2,f.h/2), o=document.createElement('canvas'); o.width=w; o.height=Math.round(w*4/3);
  const s=Math.max(o.width/e.width,o.height/e.height), c=o.getContext('2d'); c.imageSmoothingQuality='high'; c.drawImage(e,(o.width-e.width*s)/2,(o.height-e.height*s)/2,e.width*s,e.height*s); return o;
}

/* ---------- panel, redes y tiras ---------- */
function tiras(){
  const t=$('#tiras'); t.replaceChildren(...red.formatos.map(x=>{ const b=el('button','tira2'+(x.vista==='avatar'&&!x.cuadrado?' redonda':'')); b.type='button'; b.dataset.id=x.id;
    b.append(document.createElement('canvas'),el('span','','<b>'+x.corto+'</b><small>'+x.w+' × '+x.h+'</small>')); return b; })); minis(); marca();
}
function minis(solo){ $$('#tiras .tira2').forEach(b=>{ const x=todos.find(o=>o.id===b.dataset.id); if(solo&&x!==solo) return;
  const [w,h]=cabe(120,84,x.w,x.h), c=$('canvas',b), d=Math.min(2,devicePixelRatio||1); pinta(c,x,w*d,h*d); c.style.width=w+'px'; c.style.height=h+'px'; }); }
function marca(){ $$('#redes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.red===red.id)); $$('#tiras .tira2').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===f.id)); }
function panel(){
  $('#fNombre').textContent=red.nombre+': '+f.nombre.toLowerCase(); $('#fMedida').textContent=f.w+' × '+f.h; $('#fNota').textContent=f.nota;
  $('#zoom').value=f.ajuste.z; $('#zoomN').textContent=Math.round(f.ajuste.z*100)+' %';
  $$('input[name=modo]',mesa).forEach(i=>i.checked=i.value===f.ajuste.modo); $('#fondoZ').hidden=f.ajuste.modo!=='entera'; $('#color').hidden=fondo!=='color';
  $('#zipB').textContent='Descargar los '+red.formatos.length+' de '+red.nombre+' (ZIP)'; aviso();
}
function aviso(){ const a=$('#aviso'); let s=0; if(img&&!ejemplo) s=caja(f,f.w,f.h).s; a.hidden=s<=1.15;
  if(s>1.15) a.textContent='Tu imagen se queda pequeña para este formato: habría que ampliarla '+s.toFixed(1).replace('.',',')+' veces y puede verse borrosa. Si tienes una más grande, usa esa.'; }
function todo(){ panel(); minis(f); monta(); }
function ala(){ const b=$('#tiras [aria-pressed=true]'), t=$('#tiras'), n=$('#redes [aria-pressed=true]'), r=$('#redes');
  if(b) t.scrollLeft=b.offsetLeft-t.offsetLeft-18; if(n) r.scrollLeft=n.offsetLeft-r.offsetLeft-30; return b; }
function elige(id,mueveFoco){ const x=todos.find(o=>o.id===id); if(!x) return; const otra=x.red!==red.id; red=redes.find(r=>r.id===x.red); f=x; if(otra) tiras(); else marca(); panel(); monta();
  const b=ala(); if(mueveFoco){ mesa.scrollIntoView({block:'start'}); if(b) b.focus({preventScroll:true}); } try{ history.replaceState(null,'','#'+id); }catch(e){} }
$('#redes').append(...redes.map(r=>{ const b=el('button','',r.nombre); b.type='button'; b.dataset.red=r.id; return b; }));
$('#redes').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) elige(redes.find(r=>r.id===b.dataset.red).formatos[0].id); });
$('#tiras').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) elige(b.dataset.id); });
$('#vistas').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b){ vista=b.dataset.v; monta(); } });
$$('tr[data-id] button[data-ver]').forEach(b=>{ b.hidden=false; b.addEventListener('click',()=>elige(b.closest('[data-red]').dataset.red+'-'+b.closest('tr').dataset.id,true)); });

/* ---------- mover y acercar ---------- */
function mueve(dx,dy,w,h){ const b=caja(f,w,h), a=f.ajuste; /* se parte de lo que se ve, no del punto guardado */
  if(b.dw>w) a.x=(w/2-Math.min(0,Math.max(w-b.dw,b.x+dx)))/b.dw; if(b.dh>h) a.y=(h/2-Math.min(0,Math.max(h-b.dh,b.y+dy)))/b.dh; }
function repinta(){ const l=$('#hueco .movible'); if(!l) return; const c=$('canvas',l); pinta(c,f,c.width,c.height); $$('#hueco .lienzo-c:not(.movible) canvas').forEach(x=>pinta(x,f,x.width,x.height)); minis(f); aviso(); }
let ar=null; const hueco=$('#hueco');
hueco.addEventListener('pointerdown',e=>{ const l=e.target.closest('.movible'); if(!l||!img||e.button) return; ar={x:e.clientX,y:e.clientY,w:+l.dataset.w,h:+l.dataset.h,id:e.pointerId,l}; l.setPointerCapture(e.pointerId); });
hueco.addEventListener('pointermove',e=>{ if(!ar||ar.id!==e.pointerId) return; mueve(e.clientX-ar.x,e.clientY-ar.y,ar.w,ar.h); ar.x=e.clientX; ar.y=e.clientY; repinta(); });
['pointerup','pointercancel'].forEach(n=>hueco.addEventListener(n,()=>{ ar=null; }));
hueco.addEventListener('keydown',e=>{ const l=e.target.closest('.movible'); if(!l) return; const p={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];
  if(p){ e.preventDefault(); mueve(p[0],p[1],+l.dataset.w,+l.dataset.h); repinta(); } else if(e.key==='+'||e.key==='-'){ e.preventDefault(); acerca(f.ajuste.z+(e.key==='+'?.1:-.1)); } });
function acerca(z){ f.ajuste.z=Math.min(4,Math.max(1,z)); $('#zoom').value=f.ajuste.z; $('#zoomN').textContent=Math.round(f.ajuste.z*100)+' %'; repinta(); }
$('#zoom').addEventListener('input',e=>acerca(+e.target.value));
$$('input[name=modo]',mesa).forEach(i=>i.addEventListener('change',()=>{ f.ajuste.modo=i.value; f.ajuste.z=1; todo(); }));
$('#fondo').addEventListener('change',e=>{ fondo=e.target.value; $('#color').hidden=fondo!=='color'; minis(); repinta(); });
$('#color').addEventListener('input',e=>{ color=e.target.value; minis(); repinta(); });
$('#centrar').addEventListener('click',()=>{ Object.assign(f.ajuste,{z:1,x:.5,y:.5}); todo(); });

/* ---------- cargar la imagen (no sale del navegador) ---------- */
const dice=t=>{ $('#estado').textContent=t; };
let turno=0;
function carga(src,fin,falla){ const n=++turno, i=new Image(); i.onload=()=>{ if(n!==turno) return; img=i; mini=document.createElement('canvas'); const k=18/Math.max(i.naturalWidth,i.naturalHeight); mini.width=Math.max(2,Math.round(i.naturalWidth*k)); mini.height=Math.max(2,Math.round(i.naturalHeight*k)); const c=mini.getContext('2d'); c.imageSmoothingQuality='high'; c.drawImage(i,0,0,mini.width,mini.height); if(fin) fin(); }; i.onerror=()=>falla&&falla(); i.src=src; }
let url=null;
function archivo(a){
  if(!a) return; if(!/^image\//.test(a.type)){ dice('Ese archivo no es una imagen. Prueba con un JPG, un PNG o un WebP.'); return; }
  const u=URL.createObjectURL(a);
  carga(u,()=>{ if(url) URL.revokeObjectURL(url); url=u; ejemplo=false; nombre=a.name.replace(/\.[^.]+$/,''); todos.forEach(x=>Object.assign(x.ajuste,{z:1,x:.5,y:.5})); minis(); panel(); monta();
    dice('Tu imagen mide '+img.naturalWidth+' × '+img.naturalHeight+' px. No se sube a ningún sitio.'); $('#subirT').textContent='Cambiar imagen'; },
    ()=>{ URL.revokeObjectURL(u); dice('Tu navegador no puede abrir esa imagen. Si es una foto HEIC del iPhone, guárdala como JPG y vuelve a probar.'); });
}
$('#archivo').addEventListener('change',e=>{ archivo(e.target.files[0]); e.target.value=''; });
const zona=$('#escenario'); let dentro=0;
mesa.addEventListener('dragenter',e=>{ e.preventDefault(); dentro++; zona.classList.add('soltar'); });
mesa.addEventListener('dragover',e=>e.preventDefault());
mesa.addEventListener('dragleave',()=>{ if(--dentro<=0){ dentro=0; zona.classList.remove('soltar'); } });
mesa.addEventListener('drop',e=>{ e.preventDefault(); dentro=0; zona.classList.remove('soltar'); archivo(e.dataTransfer.files[0]); });
addEventListener('paste',e=>{ const a=Array.from(e.clipboardData&&e.clipboardData.files||[]).find(x=>/^image\//.test(x.type)); if(a) archivo(a); });

/* ---------- copiar y descargar ---------- */
$('#copiar').addEventListener('click',async e=>{ const b=e.currentTarget, t=f.w+' x '+f.h; try{ await navigator.clipboard.writeText(t); b.textContent='Copiado'; }catch(x){ b.textContent=t; } setTimeout(()=>b.textContent='Copiar',1600); });
const ext=()=>tipo()==='png'?'png':'jpg';
const blob=x=>new Promise((ok,no)=>pinta(document.createElement('canvas'),x,x.w,x.h).toBlob(b=>b?ok(b):no(new Error('vacío')),'image/'+tipo(),.92));
const fich=x=>(nombre?nombre.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)+'-':'')+x.id+'-'+x.w+'x'+x.h+'.'+ext();
function baja(b,n){ const a=document.createElement('a'), u=URL.createObjectURL(b); a.href=u; a.download=n; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }
$('#bajar').addEventListener('click',async()=>{ if(!img) return; try{ baja(await blob(f),fich(f)); dice('Descargada: '+f.nombre+', '+f.w+' × '+f.h+' px.'); }catch(e){ dice('No se ha podido crear la imagen. Prueba con una más pequeña.'); } });
const T=(()=>{ const t=new Uint32Array(256); for(let n=0;n<256;n++){ let c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[n]=c>>>0; } return t; })();
const crc=d=>{ let c=0xFFFFFFFF; for(let i=0;i<d.length;i++) c=T[(c^d[i])&255]^(c>>>8); return (c^0xFFFFFFFF)>>>0; };
function zip(fs){ /* sin comprimir: las imágenes ya lo están */
  const te=new TextEncoder(), partes=[], dir=[]; let pos=0; const d=new Date(), hora=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1, dia=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate();
  fs.forEach(([n,b])=>{ const nm=te.encode(n), c=crc(b), h=new DataView(new ArrayBuffer(30)), x=new DataView(new ArrayBuffer(46));
    h.setUint32(0,0x04034b50,true); x.setUint32(0,0x02014b50,true); x.setUint16(4,20,true);
    [[h,4],[x,6]].forEach(([v,o])=>{ v.setUint16(o,20,true); v.setUint16(o+6,hora,true); v.setUint16(o+8,dia,true); v.setUint32(o+10,c,true); v.setUint32(o+14,b.length,true); v.setUint32(o+18,b.length,true); v.setUint16(o+22,nm.length,true); });
    x.setUint32(42,pos,true); partes.push(h.buffer,nm,b); dir.push(x.buffer,nm); pos+=30+nm.length+b.length; });
  const tam=dir.reduce((s,p)=>s+p.byteLength,0), fin=new DataView(new ArrayBuffer(22)); fin.setUint32(0,0x06054b50,true); fin.setUint16(8,fs.length,true); fin.setUint16(10,fs.length,true); fin.setUint32(12,tam,true); fin.setUint32(16,pos,true);
  return new Blob([...partes,...dir,fin.buffer],{type:'application/zip'}); }
$('#zipB').addEventListener('click',async e=>{ if(!img) return; const b=e.currentTarget, r=red; b.disabled=true; b.textContent='Preparando…';
  try{ const fs=[]; for(const x of r.formatos) fs.push([fich(x),new Uint8Array(await (await blob(x)).arrayBuffer())]); baja(zip(fs),'medidas-'+r.id+'-2027.zip'); dice('Descargados los '+fs.length+' formatos de '+r.nombre+'.'); }
  catch(x){ dice('No se ha podido crear el ZIP. Descárgalas de una en una.'); } b.disabled=false; panel(); });
$$('input[name=tipo]',mesa).forEach(i=>i.addEventListener('change',repinta));

/* ---------- arranque ---------- */
let an=0; addEventListener('resize',()=>{ if(innerWidth!==an){ an=innerWidth; monta(); } }); an=innerWidth;
const pide=todos.find(x=>'#'+x.id===location.hash); if(pide){ f=pide; red=redes.find(r=>r.id===f.red); }
addEventListener('hashchange',()=>elige(location.hash.slice(1)));
tiras(); panel(); mesa.hidden=false; ala();
carga(mesa.dataset.ejemplo,()=>{ if(ejemplo){ minis(); monta(); } });
})();
