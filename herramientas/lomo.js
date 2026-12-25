/* Kairea · calculadora de lomo y cubierta de libro. */
(function(){
'use strict';
const {$,$$}=K, mesa=$('#mesa'); if(!mesa) return;
const v=q=>parseFloat(String($(q).value).replace(',','.'))||0, mm=(n,d)=>K.num(n,d===undefined?1:d)+' mm'; let r=null;
function calc(){
  const kdp=$('[name=modo]:checked').value==='kdp', w=v('#ancho'), h=v('#alto'), pag=Math.round(v('#pag')); $$('[data-si]').forEach(e=>e.hidden=e.dataset.si!==(kdp?'kdp':'imprenta'));
  let lomo, sang, sol=0;
  if(kdp){ lomo=pag*v('#tinta'); sang=3.175; } else { lomo=pag/2*v('#gram')*v('#mano')/1000+2*v('#cub'); sang=v('#sangre'); sol=v('#solapa'); }
  const mal=!(w>=50&&w<=600&&h>=50&&h<=600)?'Revisa el ancho y el alto: tienen que estar entre 50 y 600 mm.':pag<4?'Pon el número de páginas.':pag>2000?'Son demasiadas páginas para un solo tomo.':!(lomo>0)?'Revisa los datos del papel.':'';
  $('#lomo').textContent=mal?'–':mm(lomo); $('#total').textContent=mal?'–':K.num(2*w+lomo+2*sol+2*sang,1)+' × '+K.num(h+2*sang,1)+' mm'; $('#px').textContent=mal?'–':K.num(Math.round((2*w+lomo+2*sol+2*sang)/25.4*300))+' × '+K.num(Math.round((h+2*sang)/25.4*300))+' px';
  const a=[]; if(mal) a.push(mal); else { if(pag%2) a.push('Una hoja tiene dos páginas: el total tiene que ser par.'); else if(!kdp&&pag%4) a.push('Muchas imprentas piden múltiplos de 4, 8 o 16. Pregunta antes de cerrar el libro.');
    if(kdp&&pag<=79) a.push('Amazon solo admite texto en el lomo con más de 79 páginas.'); else if(!kdp&&lomo<5) a.push('Con menos de 5 mm, el texto del lomo se tuerce con facilidad. Mejor déjalo sin texto.'); if(kdp&&pag<24) a.push('El mínimo en Amazon son 24 páginas.'); }
  const x=$('#aviso'); x.hidden=!a.length; x.textContent=a.join(' '); r=mal?null:{w,h,lomo,sang,sol,pag,kdp}; $('#pdf').disabled=$('#svg').disabled=!r; $('#dibujo').innerHTML=r?svg(r,false):'';
}
function lineas(o){ const X=[o.sang], T=[2*o.w+o.lomo+2*o.sol+2*o.sang,o.h+2*o.sang]; [o.sol,o.w,o.lomo,o.w,o.sol].forEach(n=>{ if(n) X.push(X[X.length-1]+n); }); return {X,T,nom:[...(o.sol?['Solapa']:[]),'Contraportada','Lomo','Portada',...(o.sol?['Solapa']:[])]}; }
function svg(o,doc){ const {X,T,nom}=lineas(o), g=[], s=o.sang, k=T[0]/100;
  g.push('<rect width="'+T[0]+'" height="'+T[1]+'" fill="'+(doc?'none':'#f3c9b8')+'"/>','<rect x="'+s+'" y="'+s+'" width="'+(T[0]-2*s)+'" height="'+o.h+'" fill="'+(doc?'none':'#FFFBF5')+'" stroke="#C1502E" stroke-width="'+k*.25+'"/>');
  const il=X.length/2-1|0; if(!doc) g.push('<rect x="'+X[il]+'" y="'+s+'" width="'+o.lomo+'" height="'+o.h+'" fill="#E8A94C"/>');
  X.slice(1,-1).forEach(x=>g.push('<path d="M'+x+' 0V'+T[1]+'" stroke="#1C1512" stroke-width="'+k*.2+'" stroke-dasharray="'+k+' '+k*.7+'"/>'));
  nom.forEach((n,i)=>{ const c=(X[i]+X[i+1])/2, an=X[i+1]-X[i], y=T[1]/2, ve=an<k*22, t=n==='Lomo'?'Lomo '+K.num(o.lomo,1)+' mm':n+' '+K.num(an,1)+' mm'; if(!doc||an>3) g.push('<text x="'+c+'" y="'+y+'" font-family="Arial,sans-serif" font-size="'+(n==='Lomo'?Math.min(k*2.6,Math.max(an*.6,k*1.5)):k*2.4)+'" fill="#1C1512" text-anchor="middle" dominant-baseline="central"'+(ve?' transform="rotate(90 '+c+' '+y+')"':'')+'>'+t+'</text>'); });
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+T.join(' ')+'"'+(doc?' width="'+T[0]+'mm" height="'+T[1]+'mm"':' role="img" aria-label="Cubierta abierta con el lomo en el centro"')+'>'+g.join('')+'</svg>'; }
/* PDF a tamaño real, con cajas de corte y de sangrado */
function pdf(o){ const {X,T,nom}=lineas(o), p=n=>(n*72/25.4).toFixed(3), c=[], s=o.sang, L=(x1,y1,x2,y2)=>c.push(p(x1)+' '+p(y1)+' m '+p(x2)+' '+p(y2)+' l S');
  c.push('0.4 w 0.76 0.31 0.18 RG',p(s)+' '+p(s)+' '+p(T[0]-2*s)+' '+p(o.h)+' re S','0.11 0.08 0.07 RG [4 3] 0 d'); X.slice(1,-1).forEach(x=>L(x,0,x,T[1])); c.push('[1 3] 0 d 0.4 0.4 0.4 RG');
  X.slice(0,-1).forEach((x,i)=>{ const an=X[i+1]-x, m=nom[i]==='Lomo'?1.6:5; if(an>2*m+1) c.push(p(x+m)+' '+p(s+5)+' '+p(an-2*m)+' '+p(o.h-10)+' re S'); });
  c.push('0.11 0.08 0.07 rg'); nom.forEach((n,i)=>{ const an=X[i+1]-X[i]; if(n==='Lomo'&&an<4) return; const t=(n+' '+an.toFixed(1).replace('.',',')+' x '+String(o.h).replace('.',',')+' mm'); if(n==='Lomo') c.push('BT /F 7 Tf 0 -1 1 0 '+p(X[i]+an/2-.9)+' '+p(T[1]/2+20)+' Tm ('+t+') Tj ET'); else c.push('BT /F 9 Tf '+p(X[i]+8)+' '+p(T[1]-s-14)+' Td ('+t+') Tj ET'); });
  const b=c.join('\n'), caja=(a,x,y,z,w)=>'/'+a+' ['+[x,y,z,w].map(p).join(' ')+']', ob=['<</Type/Catalog/Pages 2 0 R>>','<</Type/Pages/Kids[3 0 R]/Count 1>>','<</Type/Page/Parent 2 0 R'+caja('MediaBox',0,0,T[0],T[1])+caja('BleedBox',0,0,T[0],T[1])+caja('TrimBox',s,s,T[0]-s,T[1]-s)+'/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>','<</Length '+b.length+'>>\nstream\n'+b+'\nendstream','<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  let d='%PDF-1.4\n'; const of=ob.map((x,i)=>{ const n=d.length; d+=(i+1)+' 0 obj\n'+x+'\nendobj\n'; return n; }), x=d.length; d+='xref\n0 6\n0000000000 65535 f \n'+of.map(n=>String(n).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<</Size 6/Root 1 0 R>>\nstartxref\n'+x+'\n%%EOF'; return new Blob([d],{type:'application/pdf'}); }
const nom=e=>'plantilla-cubierta-'+r.pag+'-paginas-lomo-'+r.lomo.toFixed(1).replace('.','-')+'mm.'+e;
$('#pdf').addEventListener('click',()=>{ if(r){ K.baja(pdf(r),nom('pdf')); K.dice('Plantilla descargada a tamaño real.'); } }); $('#svg').addEventListener('click',()=>{ if(r){ K.baja(new Blob([svg(r,true)],{type:'image/svg+xml'}),nom('svg')); K.dice('Plantilla descargada.'); } });
$('#copiar').addEventListener('click',e=>r&&K.copia('Lomo: '+mm(r.lomo)+'. Cubierta abierta con sangrado: '+$('#total').textContent+' ('+$('#px').textContent+' a 300 ppp).',e.currentTarget));
$('#formato').addEventListener('change',e=>{ const [a,b]=e.target.value.split('x'); if(b){ $('#ancho').value=a.replace('.',','); $('#alto').value=b.replace('.',','); } calc(); });
$('#papel').addEventListener('change',e=>{ const [g,m]=e.target.value.split('|'); if(m){ $('#gram').value=g; $('#mano').value=m.replace('.',','); } calc(); });
['#ancho','#alto'].forEach(q=>$(q).addEventListener('input',()=>{ $('#formato').value=''; })); ['#gram','#mano'].forEach(q=>$(q).addEventListener('input',()=>{ $('#papel').value=''; }));
mesa.addEventListener('input',calc); mesa.addEventListener('change',calc); mesa.hidden=false; calc();
})();
