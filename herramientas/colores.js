/* Kairea · conversor de colores. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
let c=[193,80,46], pal=[];
const lim=(n,a,b)=>Math.min(b,Math.max(a,n)), hex=a=>'#'+a.map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();
const aHsl=([r,g,b])=>{ r/=255; g/=255; b/=255; const M=Math.max(r,g,b), m=Math.min(r,g,b), l=(M+m)/2, d=M-m; let h=0,s=0; if(d){ s=d/(1-Math.abs(2*l-1)); h=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4; } return [Math.round(h*60)%360,Math.round(s*100),Math.round(l*100)]; };
const deHsl=(h,s,l)=>{ s/=100; l/=100; const a=s*Math.min(l,1-l), f=n=>{ const k=(n+h/30)%12; return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))); }; return [f(0),f(8),f(4)]; };
const aCmyk=a=>{ const k=1-Math.max(...a)/255; return k===1?[0,0,0,100]:[...a.map(x=>Math.round((1-x/255-k)/(1-k)*100)),Math.round(k*100)]; }, deCmyk=(a,k)=>a.map(x=>Math.round(255*(1-x/100)*(1-k/100)));
function lee(t){ t=t.trim().toLowerCase(); let m=t.match(/^#?([0-9a-f]{3}|[0-9a-f]{6})$/); if(m){ const h=m[1].length===3?m[1].replace(/./g,'$&$&'):m[1]; return [0,2,4].map(i=>parseInt(h.substr(i,2),16)); }
  const n=(t.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number); if(/^cmyk/.test(t)||n.length===4&&!/^rgb|^hsl/.test(t)){ if(n.length<4||n.some(x=>x<0||x>100)) return null; return deCmyk(n.slice(0,3),n[3]); }
  if(/^hsl/.test(t)) return n.length>=3&&n[1]>=0&&n[1]<=100&&n[2]>=0&&n[2]<=100?deHsl((n[0]%360+360)%360,n[1],n[2]):null; if(n.length===3||/^rgb/.test(t)&&n.length>3){ const q=n.slice(0,3); return q.every(x=>x>=0&&x<=255)?q.map(Math.round):null; } return null; }
const lum=a=>{ const [r,g,b]=a.map(x=>{ x/=255; return x<=.04045?x/12.92:((x+.055)/1.055)**2.4; }); return .2126*r+.7152*g+.0722*b; }, con=(a,b)=>{ const x=lum(a), y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05); };
const F={hex:()=>hex(c),rgb:()=>'rgb('+c.join(', ')+')',hsl:()=>{ const [h,s,l]=aHsl(c); return 'hsl('+h+', '+s+'%, '+l+'%)'; },cmyk:()=>{ const [a,b,d,k]=aCmyk(c); return 'C'+a+' M'+b+' Y'+d+' K'+k; }};
function pinta(no){ const H=hex(c), k=aCmyk(c); $('#muestra').style.background=H; $('#picker').value=H.toLowerCase(); if(no!=='txt') $('#txt').value=H; Object.keys(F).forEach(x=>$('#o-'+x).textContent=F[x]());
  if(no!=='cmyk') ['c','m','y','k'].forEach((x,i)=>$('#'+x).value=k[i]);
  [['#cB',[255,255,255],'blanco'],['#cN',[28,21,18],'casi negro']].forEach(([q,o,n])=>{ const e=$(q), r=con(c,o); e.style.background=H; e.style.color=hex(o); $('b',e).textContent=K.num(Math.floor(r*10)/10,1)+' : 1'; $('small',e).textContent='Texto '+n+': '+(r>=4.5?'se lee bien':r>=3?'solo en letra grande':'no se lee bien'); });
  const [h,s]=aHsl(c); $('#tonos').replaceChildren(...[95,88,78,66,54,43,33,23,14].map(l=>{ const x=deHsl(h,s,l), b=el('button'); b.type='button'; b.style.background=hex(x); b.title=hex(x); b.setAttribute('aria-label','Usar el tono '+hex(x)); b.addEventListener('click',()=>{ c=x; pinta(); }); return b; })); }
function paleta(){ $('#pal').replaceChildren(...pal.map((x,i)=>{ const d=el('div','col'), b=el('button','',''), q=el('button','qx','×'); b.type=q.type='button'; b.style.background=x; b.setAttribute('aria-label','Volver a '+x); q.setAttribute('aria-label','Quitar '+x); b.addEventListener('click',()=>{ c=lee(x); pinta(); }); q.addEventListener('click',()=>{ pal.splice(i,1); paleta(); }); d.append(b,el('span','',x),q); return d; })); $('#palV').hidden=!!pal.length; }
$('#txt').addEventListener('input',e=>{ const x=lee(e.target.value); e.target.setAttribute('aria-invalid',!x&&!!e.target.value.trim()); K.dice(x||!e.target.value.trim()?'':'No reconozco ese color. Prueba con #C1502E, 193 80 46 o cmyk 0 59 76 24.'); if(x){ c=x; pinta('txt'); } });
$('#picker').addEventListener('input',e=>{ c=lee(e.target.value); K.dice(''); pinta(); });
$$('.cmyk input').forEach(i=>i.addEventListener('input',()=>{ const n=['c','m','y','k'].map(x=>lim(+$('#'+x).value||0,0,100)); c=deCmyk(n.slice(0,3),n[3]); pinta('cmyk'); $('#o-cmyk').textContent='C'+n[0]+' M'+n[1]+' Y'+n[2]+' K'+n[3]; }));
$$('[data-copia]').forEach(b=>b.addEventListener('click',()=>K.copia($('#o-'+b.dataset.copia).textContent,b)));
$('#suma').addEventListener('click',()=>{ const h=hex(c); if(pal.includes(h)){ K.dice('Ese color ya está en la paleta.'); return; } if(pal.length>=4&&!K.pro){ K.pide('Gratis guardas cuatro colores. Con la versión completa caben doce y te llevas la paleta en imagen, CSS y Excel.'); return; } if(pal.length>=12){ K.dice('Doce colores son el máximo. Una marca pequeña se arregla con cinco.'); return; } pal.push(h); paleta(); K.dice(h+' añadido a la paleta.'); });
const hay=()=>{ if(!pal.length) K.dice('Añade antes algún color a la paleta.'); return pal.length; };
$('#lamina').addEventListener('click',async()=>{ if(!hay()) return; const a=c, W=1600, col=Math.min(4,pal.length), fi=Math.ceil(pal.length/col), w=W/col, h=420, v=el('canvas'); v.width=W; v.height=fi*h; const x=v.getContext('2d'); x.fillStyle='#fff'; x.fillRect(0,0,W,v.height);
  await document.fonts.load('600 30px Inter'); pal.forEach((p,i)=>{ c=lee(p); const X=i%col*w, Y=(i/col|0)*h; x.fillStyle=p; x.fillRect(X,Y,w,h-150); x.fillStyle='#1C1512'; x.font='600 30px Inter,Arial'; x.fillText(p,X+24,Y+h-105); x.font='400 21px Inter,Arial'; x.fillText('RGB '+c.join(' '),X+24,Y+h-68); x.fillText(F.cmyk(),X+24,Y+h-36); }); c=a; K.baja(await K.blob(v,'image/png'),'paleta-de-marca.png'); K.dice('Lámina descargada.'); });
$('#css').addEventListener('click',()=>{ if(hay()) K.baja(':root{\n'+pal.map((p,i)=>'  --color-'+(i+1)+': '+p+';').join('\n')+'\n}\n','paleta.css'); });
$('#excel').addEventListener('click',()=>{ if(!hay()) return; const a=c, f=pal.map(p=>{ c=lee(p); return [p,c.join(' '),F.hsl(),F.cmyk()]; }); c=a; K.baja(K.csv([['HEX','RGB','HSL','CMYK orientativo'],...f]),'paleta.csv'); });
mesa.hidden=false; pinta(); paleta();
})();
