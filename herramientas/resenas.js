/* Kairea · mensajes y tarjetas para pedir reseñas. El enlace y el QR los lleva qr.js. */
(function(){
'use strict';
const {$,el}=K; if(!$('#mensaje')) return;
const M=[['Pedirla · Por WhatsApp, el mismo día','Hola, {nombre}. Gracias por venir hoy a {negocio}. Si tienes un minuto, ¿nos cuentas en Google qué te ha parecido? {enlace}'],['Pedirla · Por correo','Hola, {nombre}:\n\nGracias por confiar en {negocio}. Mucha gente nos encuentra leyendo las reseñas de Google, así que la tuya ayuda de verdad. Es solo un minuto:\n\n{enlace}\n\nSi algo no fue bien, contéstanos a este correo y lo vemos.'],['Pedirla · En persona','Si te ha gustado, nos ayuda mucho una reseña en Google. El código está aquí, en el mostrador.']];
let L=M; const v=q=>$(q).value.trim();
function lista(){ L=K.pro?M.concat(K.datos.mensajes):M; const s=$('#cual'), a=s.value||'0'; s.replaceChildren(...L.map((m,i)=>{ const o=el('option','',m[0]); o.value=i; return o; }),...(K.pro?[]:[Object.assign(el('option','','Ocho más y respuestas (completa)'),{value:'x'})])); s.value=a==='x'?'0':a; pinta(); }
function pinta(){ const m=L[+$('#cual').value][1]; $('#mensaje').value=m.replace(/{nombre}/g,v('#cliente')||'[nombre]').replace(/{negocio}/g,v('#negocio')||'[tu negocio]').replace(/{enlace}/g,K.qr.dato()||'[tu enlace]'); }
let an='0'; $('#cual').addEventListener('change',e=>{ if(e.target.value==='x'){ e.target.value=an; K.pide('Gratis tienes tres mensajes para pedir reseñas. En la versión completa hay cinco más y seis respuestas, también para las malas.'); return; } an=e.target.value; pinta(); });
['#cliente','#negocio','#url'].forEach(q=>$(q).addEventListener('input',pinta)); $('#copiaM').addEventListener('click',e=>K.copia($('#mensaje').value,e.currentTarget));
$('#hoja').addEventListener('click',async()=>{ if(!K.qr.dato()){ K.dice('Pega antes tu enlace.'); return; } await Promise.all([document.fonts.load('500 90px Fraunces'),document.fonts.load('500 40px Inter')]);
  const W=2480,H=3508,cv=el('canvas'),c=cv.getContext('2d'),w=1004,h=650,x0=(W-2*w)/2,y0=(H-5*h)/2,Q=K.qr.dibuja(430); cv.width=W; cv.height=H; c.fillStyle='#fff'; c.fillRect(0,0,W,H); c.imageSmoothingEnabled=false;
  for(let i=0;i<10;i++){ const x=x0+i%2*w, y=y0+(i/2|0)*h; c.strokeStyle='#c9bfb2'; c.lineWidth=2; c.strokeRect(x,y,w,h); c.fillStyle='#1C1512'; let ty=y+170; c.font='500 66px Fraunces'; K.lineas(c,v('#titulo')||'¿Qué tal ha ido?',440).slice(0,3).forEach(l=>{ c.fillText(l,x+60,ty); ty+=74; }); c.font='500 34px Inter'; ty+=10; K.lineas(c,v('#pieC')||'Cuéntalo en Google. Apunta con la cámara.',430).slice(0,4).forEach(l=>{ c.fillText(l,x+60,ty); ty+=48; }); if(v('#negocio')){ c.font='600 34px Inter'; c.fillText(v('#negocio').slice(0,24),x+60,y+h-56); } c.drawImage(Q,x+w-Q.width-30,y+(h-Q.height)/2); }
  K.baja(await K.blob(cv,'image/png'),'tarjetas-resenas-A4.png'); K.dice('Diez tarjetas de 85 × 55 mm en un A4. Imprímelas al 100 %.'); });
document.addEventListener('kpro',lista); K.listo.then(lista);
})();
