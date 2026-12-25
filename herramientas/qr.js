/* Kairea · códigos QR y enlaces de WhatsApp. El código lo crea qrcode.js, de Kazuhiko Arase (licencia MIT). */
(function(){
'use strict';
const {$,$$,el,esc}=K, mesa=$('#mesa'); if(!mesa) return;
const wa=mesa.dataset.tipo==='whatsapp', re=mesa.dataset.tipo==='resenas'; let q=null, dato='', logo=null, tipo=mesa.dataset.tipo||'enlace';
qrcode.stringToBytes=s=>Array.from(new TextEncoder().encode(s));
const v=x=>{ const e=$(x); return e?e.value.trim():''; };
const url=s=>!s?'':/^[a-z][a-z0-9+.-]*:/i.test(s)?s:'https://'+s, we=s=>s.replace(/([\\;,:"])/g,'\\$1'), ve=s=>s.replace(/([\\;,])/g,'\\$1').replace(/\r?\n/g,'\\n');
function contenido(){
  if(tipo==='whatsapp'){ let t=v('#tel').replace(/[^\d+]/g,''); const p=v('#pais'); if(!t) return ''; if(/^(\+|00)/.test(t)) t=t.replace(/^(\+|00)/,''); else t=p+t.replace(/^0+/,''); $('#telE').textContent=t.length<8||t.length>15?'Revisa el número: faltan o sobran cifras.':p==='34'&&/^34/.test(t)&&t.length!==11?'En España son nueve cifras.':''; return $('#telE').textContent?'':'https://wa.me/'+t+(v('#msg')?'?text='+encodeURIComponent(v('#msg')):''); }
  if(tipo==='resenas'){ const s=v('#url'), e=$('#telE'); e.textContent=''; if(!s) return ''; if(/^[A-Za-z0-9_-]{20,}$/.test(s)) return 'https://search.google.com/local/writereview?placeid='+s; if(/^(https?:\/\/)?(g\.page\/r\/|search\.google\.[a-z.]+\/local\/writereview)/i.test(s)) return url(s);
    e.textContent=/google|goo\.gl|g\.page/i.test(s)?'Ese enlace abre tu ficha, pero no la ventana de escribir. Usa el que sale en «Consigue más reseñas».':'No parece un enlace de reseñas de Google. Suele empezar por g.page/r/.'; return ''; }
  if(tipo==='enlace') return url(v('#url')); if(tipo==='texto') return v('#txt');
  if(tipo==='wifi') return v('#ssid')?'WIFI:T:'+$('#seg').value+';S:'+we(v('#ssid'))+';'+($('#seg').value==='nopass'?'':'P:'+we($('#clave').value)+';')+';':'';
  if(tipo==='contacto') return v('#cn')?['BEGIN:VCARD','VERSION:3.0','N:'+ve(v('#ca'))+';'+ve(v('#cn'))+';;;','FN:'+ve((v('#cn')+' '+v('#ca')).trim()),v('#ce')&&'ORG:'+ve(v('#ce')),v('#ct')&&'TEL;TYPE=CELL:'+v('#ct').replace(/[^\d+]/g,''),v('#cm')&&'EMAIL:'+v('#cm'),v('#cw')&&'URL:'+url(v('#cw')),'END:VCARD'].filter(Boolean).join('\n'):'';
  return '';
}
const lum=h=>{ const [r,g,b]=[1,3,5].map(i=>{ const x=parseInt(h.substr(i,2),16)/255; return x<=.04045?x/12.92:((x+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; };
const osc=()=>$('#oscuro')?$('#oscuro').value:'#1C1512', cla=()=>$('#claroC')?$('#claroC').value:'#FFFFFF';
function dibuja(cv,px){ const n=q.getModuleCount(), m=4, k=Math.max(1,Math.floor(px/(n+2*m))), W=k*(n+2*m); cv.width=cv.height=W; const c=cv.getContext('2d'); c.fillStyle=cla(); c.fillRect(0,0,W,W); c.fillStyle=osc(); for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(q.isDark(y,x)) c.fillRect((x+m)*k,(y+m)*k,k,k);
  if(logo){ const s=W*.2, a=(W-s)/2, e=Math.min(s*.84/logo.naturalWidth,s*.84/logo.naturalHeight), w=logo.naturalWidth*e, h=logo.naturalHeight*e; c.fillStyle=cla(); c.beginPath(); c.roundRect(a,a,s,s,s*.14); c.fill(); c.drawImage(logo,(W-w)/2,(W-h)/2,w,h); } return cv; }
function svg(){ const n=q.getModuleCount(), m=4, W=n+2*m; let d=''; for(let y=0;y<n;y++) for(let x=0;x<n;x++) if(q.isDark(y,x)){ let l=1; while(x+l<n&&q.isDark(y,x+l)) l++; d+='M'+(x+m)+' '+(y+m)+'h'+l+'v1h-'+l+'z'; x+=l-1; }
  let g=''; if(logo){ const c=el('canvas'), t=Math.min(1,600/Math.max(logo.naturalWidth,logo.naturalHeight)); c.width=logo.naturalWidth*t; c.height=logo.naturalHeight*t; c.getContext('2d').drawImage(logo,0,0,c.width,c.height); const s=W*.2,a=(W-s)/2; g='<rect x="'+a+'" y="'+a+'" width="'+s+'" height="'+s+'" rx="'+s*.14+'" fill="'+cla()+'"/><image x="'+(a+s*.08)+'" y="'+(a+s*.08)+'" width="'+s*.84+'" height="'+s*.84+'" href="'+c.toDataURL()+'"/>'; }
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+W+'" shape-rendering="crispEdges"><path fill="'+cla()+'" d="M0 0h'+W+'v'+W+'H0z"/><path fill="'+osc()+'" d="'+d+'"/>'+g+'</svg>'; }
function crea(){ dato=contenido(); q=null; const cv=$('#qr'), a=$('#aviso'), av=[]; 
  if(dato){ try{ q=qrcode(0,logo?'H':'M'); q.addData(dato,'Byte'); q.make(); }catch(e){ q=null; av.push('Es demasiado texto para un código QR. Acórtalo.'); } }
  if(q){ dibuja(cv,560); if(q.getModuleCount()>61) av.push('Lleva mucho texto y el código sale muy denso. Imprímelo grande o acorta el contenido.'); const x=lum(cla()), y=lum(osc()); if(x<=y) av.push('El código tiene que ser más oscuro que el fondo. Al revés, muchos móviles no lo leen.'); else if((x+.05)/(y+.05)<4) av.push('Hay poco contraste entre el código y el fondo. Puede costar leerlo.'); }
  else { const c=cv.getContext('2d'); cv.width=cv.height=560; c.fillStyle='#fff'; c.fillRect(0,0,560,560); c.fillStyle='#e4dbce'; for(const [x,y] of [[60,60],[380,60],[60,380]]){ c.fillRect(x,y,120,120); c.clearRect(x+20,y+20,80,80); c.fillStyle='#fff'; c.fillRect(x+20,y+20,80,80); c.fillStyle='#e4dbce'; c.fillRect(x+36,y+36,48,48); } }
  cv.setAttribute('aria-label',q?'Código QR listo':'Código QR vacío'); a.hidden=!av.length; a.textContent=av.join(' '); if($('#salida')) $('#salida').textContent=dato||(re?'Pega tu enlace y aquí saldrá listo para compartir.':'Escribe tu número y aquí saldrá el enlace.'); if($('#abre')){ $('#abre').href=dato||'#herramienta'; }
}
K.qr={dato:()=>dato,dibuja:px=>dibuja(el('canvas'),px)};
const falta=()=>{ if(!q) K.dice(wa?'Escribe antes tu número.':re?'Pega antes tu enlace.':'Rellena antes los datos.'); return !q; }, nom=wa?'qr-whatsapp':re?'qr-resenas':'codigo-qr';
$('#png').addEventListener('click',async()=>{ if(falta()) return; K.baja(await K.blob(dibuja(el('canvas'),1200),'image/png'),nom+'.png'); K.dice('Descargado. Pruébalo con tu móvil antes de imprimirlo.'); });
$('#svg').addEventListener('click',()=>{ if(falta()) return; K.baja(new Blob([svg()],{type:'image/svg+xml'}),nom+'.svg'); K.dice('Descargado en vectorial.'); });
$('#cartel').addEventListener('click',async()=>{ if(falta()) return; const W=1748,H=2480,cv=el('canvas'), c=cv.getContext('2d'); cv.width=W; cv.height=H; await Promise.all([document.fonts.load('500 100px Fraunces'),document.fonts.load('500 50px Inter')]); c.fillStyle=cla(); c.fillRect(0,0,W,H); c.fillStyle=osc(); c.textAlign='center';
  const parte=(t,f,max)=>{ c.font=f; const o=[]; let l=''; t.split(/\s+/).forEach(p=>{ if(l&&c.measureText(l+' '+p).width>max){ o.push(l); l=p; } else l=l?l+' '+p:p; }); if(l) o.push(l); return o; };
  let tm=170, L; do{ L=parte(v('#titulo')||(wa?'Escríbenos por WhatsApp':re?'¿Qué tal ha ido?':'Escanéame'),'500 '+tm+'px Fraunces',W-280); tm-=10; }while((L.length>3||L.some(l=>c.measureText(l).width>W-240))&&tm>60); tm+=10; let y=330; L.forEach(l=>{ c.fillText(l,W/2,y); y+=tm*1.08; });
  const Q=dibuja(el('canvas'),1240), s=1240; c.imageSmoothingEnabled=false; c.drawImage(Q,(W-s)/2,y-20,s,s); y+=s+90; parte(v('#pieC')||'Apunta con la cámara del móvil','500 62px Inter',W-300).slice(0,3).forEach(l=>{ c.fillText(l,W/2,y); y+=84; }); K.baja(await K.blob(cv,'image/png'),'cartel-'+nom+'-A5.png'); K.dice('Cartel descargado, en A5 y a 300 ppp.'); });
if($('#copiar')) $('#copiar').addEventListener('click',e=>{ if(!falta()) K.copia(dato,e.currentTarget); });
if($('#abre')) $('#abre').addEventListener('click',e=>{ if(falta()) e.preventDefault(); });
if($('#boton')) $('#boton').addEventListener('click',e=>{ if(!falta()) K.copia('<a href="'+esc(dato)+'" target="_blank" rel="noopener">Escríbenos por WhatsApp</a>',e.currentTarget); });
$$('#tipos button').forEach(b=>b.addEventListener('click',()=>{ tipo=b.dataset.t2; $$('#tipos button').forEach(x=>x.setAttribute('aria-pressed',x===b)); $$('[data-de]').forEach(x=>x.hidden=x.dataset.de!==tipo); crea(); }));
if($('#logo')) $('#logo').addEventListener('change',async e=>{ const f=e.target.files[0]; if(!f) return; try{ logo=await K.imagen(f); $('#quita').hidden=false; crea(); K.dice('Logotipo puesto. Prueba a leer el código con el móvil.'); }catch(x){ K.dice('No se puede abrir esa imagen.'); } e.target.value=''; });
if($('#quita')) $('#quita').addEventListener('click',()=>{ logo=null; $('#quita').hidden=true; crea(); });
mesa.addEventListener('input',crea); mesa.addEventListener('change',crea); mesa.hidden=false; crea();
})();
