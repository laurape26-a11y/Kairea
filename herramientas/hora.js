/* Kairea · calculadora del precio por hora. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
const v=q=>{ let s=String($(q).value).trim().replace(/\s|€|%/g,''); if(/,/.test(s)) s=s.replace(/\./g,'').replace(',','.'); else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,''); return Math.max(0,parseFloat(s)||0); }, eu=(n,d)=>K.num(n,d===undefined?(n<100?2:0):d)+' €';
let r=null;
function calc(){ const neto=v('#neto'), gas=v('#gastos')+v('#cuota'), irpf=v('#irpf'), sem=52-v('#libres'), hs=v('#horas'), fac=v('#factura'), a=[];
  let mal=!neto?'Pon cuánto quieres que te quede al mes.':irpf>=60?'Revisa el porcentaje de IRPF.':!(sem>0&&hs>0&&hs<=100&&fac>0&&fac<=100)?'Revisa las semanas, las horas y el porcentaje que facturas.':''; r=null;
  if(!mal){ const ben=neto*12/(1-irpf/100), total=ben+gas*12, H=sem*hs*fac/100; r={neto,ben,gastos:gas*12,irpf:ben-neto*12,total,H,hora:total/H}; if(fac>80) a.push('¿Seguro que facturas más del 80 % de tu tiempo? Cuenta los presupuestos, los correos y los desplazamientos.'); if(!v('#cuota')) a.push('No has puesto cuota de autónomos.'); if(v('#libres')<4) a.push('Has contado menos de cuatro semanas libres al año. Suma también festivos y días de enfermedad.'); }
  $('#hora').textContent=r?eu(r.hora):'–'; $('#detalle').textContent=mal||'Sin IVA. Sale de facturar '+eu(r.total,0)+' al año en '+K.num(r.H)+' horas que cobras.';
  $('#desglose').replaceChildren(...(r?[['Para ti, al año',eu(r.neto*12,0)],['IRPF que apartas',eu(r.irpf,0)],['Gastos y cuota',eu(r.gastos,0)],['Media jornada (4 h)',eu(r.hora*4)],['Un día (8 h)',eu(r.hora*8)],['Facturar al mes',eu(r.total/12,0)]]:[]).flatMap(([x,y])=>[el('dt','',x),el('dd','',y)]));
  const x=$('#aviso'); x.hidden=!a.length; x.textContent=a.join(' '); proy(); }
let P=null;
function proy(){ if(!r||!K.pro) return; const f=$$('.tarea').map(t=>[$('.tn',t).value.trim()||'Tarea',v('#'+$('.th',t).id)]).filter(x=>x[1]), h=f.reduce((s,x)=>s+x[1],0), base=h*r.hora, imp=base*v('#imprev')/100, ex=v('#extra'), dto=(base+imp)*v('#dto')/100, t=base+imp+ex-dto, iva=t*v('#iva')/100;
  P={f,h,base,imp,ex,dto,t,iva}; $('#total').textContent=h?eu(t):'–'; $('#totalD').textContent=h?K.num(h,h%1?1:0)+' horas. Con IVA: '+eu(t+iva)+'.'+(v('#dto')?' Con el descuento cobras la hora a '+eu((base+imp-dto)/h)+'.':''):'Apunta las tareas y sus horas.'; }
let n=0; function tarea(x,h){ const d=el('div','tarea'), a=el('input','tn'), b=el('input','th'); n++; a.value=x||''; a.placeholder='Tarea'; a.setAttribute('aria-label','Tarea '+n); b.id='th'+n; b.value=h||''; b.placeholder='Horas'; b.inputMode='decimal'; b.setAttribute('aria-label','Horas de la tarea '+n); d.append(a,b); $('#tareas').append(d); }
tarea('Reunión y propuesta'); tarea('Trabajo'); tarea('Cambios'); $('#otra').addEventListener('click',()=>{ if($$('.tarea').length<20) tarea(); });
$('#excel').addEventListener('click',()=>{ proy(); if(!P||!P.h){ K.dice('Apunta antes las horas de alguna tarea.'); return; } const d=x=>x.toFixed(2).replace('.',','); K.baja(K.csv([['Concepto','Horas','Importe'],...P.f.map(([a,h])=>[a,d(h),d(h*r.hora)]),['Imprevistos','',d(P.imp)],['Gastos del proyecto','',d(P.ex)],['Descuento','',P.dto?'−'+d(P.dto):d(0)],['Total sin IVA',d(P.h),d(P.t)],['IVA','',d(P.iva)],['Total','',d(P.t+P.iva)]]),'presupuesto.csv'); });
$('#copiar').addEventListener('click',e=>r&&K.copia('Mi hora: '+eu(r.hora)+' sin IVA. Media jornada: '+eu(r.hora*4)+'. Día: '+eu(r.hora*8)+'.',e.currentTarget));
mesa.addEventListener('input',calc); document.addEventListener('kpro',calc); K.listo.then(calc); mesa.hidden=false; calc();
})();
