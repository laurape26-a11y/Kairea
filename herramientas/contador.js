/* Kairea · contador de caracteres.
   Los límites se leen de las tablas de la página: para cambiar uno, basta con tocar su fila. */
(function(){
'use strict';
const $=(s,c)=>(c||document).querySelector(s), $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const mesa=$('#mesa'), t=$('#texto'); if(!mesa) return;
const redes=$$('[data-red]').map(s=>({id:s.dataset.red,nombre:s.dataset.nombre,campos:$$('tr[data-id]',s).map(tr=>({
  id:s.dataset.red+'-'+tr.dataset.id, red:s.dataset.red, nombre:$('th',tr).textContent.trim(), corto:tr.dataset.corto, max:+tr.dataset.max, corte:+tr.dataset.corte||0,
  modo:tr.dataset.modo||'', vista:tr.dataset.vista, hash:+tr.dataset.hash||0, nota:$('.nota-t',tr).textContent.trim()}))}));
const todos=redes.flatMap(r=>r.campos);
let red=redes[0], f=red.campos[0], entero=false;
const n=x=>String(x).replace(/\B(?=(\d{3})+$)/g,x>9999?'.':'');
const el=(e,c,x)=>{ const d=document.createElement(e); if(c) d.className=c; if(x!==undefined) d.textContent=x; return d; };

/* ---------- contar ---------- */
const seg=window.Intl&&Intl.Segmenter?new Intl.Segmenter('es',{granularity:'grapheme'}):null;
const letras=s=>seg?Array.from(seg.segment(s),x=>x.segment):Array.from(s);
const EMO=/\p{Extended_Pictographic}|\p{Regional_Indicator}|\u20e3/u;
const URLS=/(?:https?:\/\/|www\.)[^\s]+|\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|es|net|org|info|io|co|mx|ar|cl|pe|eu|cat|shop|app)\b(?:\/[^\s]*)?/gi;
const lapiz=document.createElement('canvas').getContext('2d');
function pesoX(s){ let k=0; s=s.normalize('NFC').replace(URLS,()=>{ k+=23; return ''; });
  letras(s).forEach(g=>{ if(EMO.test(g)){ k+=2; return; } for(const c of g){ const p=c.codePointAt(0); k+=p<=4351||p>=8192&&p<=8205||p>=8208&&p<=8223||p>=8242&&p<=8247?1:2; } }); return k; }
function mide(s,c){
  if(c.modo==='x') return pesoX(s);
  if(c.modo){ lapiz.font=c.modo+'px Arial, Helvetica, sans-serif'; return Math.round(lapiz.measureText(s.replace(/\s+/g,' ')).width); }
  return s.length;
}
/* el trozo más largo que cabe, sin partir palabras */
function corta(s,c,max){
  if(mide(s,c)<=max) return s;
  const g=letras(s); let a=0, b=g.length;
  while(a<b){ const m=a+b+1>>1; if(mide(g.slice(0,m).join(''),c)<=max) a=m; else b=m-1; }
  const r=g.slice(0,a).join(''), sig=g[a]||'', p=r.search(/\s\S*$/);
  return (/\s/.test(sig)||p<r.length*.5?r:r.slice(0,p)).trimEnd();
}
const uni=c=>c.modo&&c.modo!=='x'?' px':'';
const hashes=s=>s.match(/#[\p{L}\p{N}_]+/gu)||[];

/* ---------- pintar ---------- */
function rico(d,s,c){ /* el texto, con enlaces y hashtags en color y lo que sobra tachado */
  const ok=corta(s,c,c.max), pon=(x,o)=>x.split(/(#[\p{L}\p{N}_]+|@[\w.]+)/u).forEach((y,i)=>{ if(y) o.append(i%2&&c.vista==='publicacion'?el('em','',y):y); });
  pon(ok,d); if(ok.length<s.length){ const x=el('s'); pon(s.slice(ok.length),x); d.append(x); }
}
function vista(){
  const v=$('#vista'), s=t.value.trim(), c=f; v.replaceChildren(); v.className='vista-t v-'+c.vista;
  const pasa=mide(s,c)>c.max, parte=c.corte&&!entero&&s?corta(s,c,c.corte):s, cortado=parte.length<s.length, p=el('p','v-txt');
  if(!s){ p.append(el('span','ray m'),el('span','ray'),el('span','ray c')); }
  else if(cortado){ rico(p,parte,c); p.append('… '); if(c.vista!=='video'){ const b=el('button','','más'); b.type='button'; b.addEventListener('click',()=>{ entero=true; vista(); }); p.append(b); } }
  else if(c.modo&&c.modo!=='x') p.textContent=pasa?corta(s,c,c.max-14)+' …':s;
  else rico(p,s,c);
  const quien=()=>{ const q=el('div','v-quien'); q.append(el('span','av','t'),el('b','',c.red==='google'?'Tu negocio':'tunegocio')); return q; };
  if(c.vista==='google'){
    const h=el('p','v-tit'), d=el('p','v-des'), esT=c.id.endsWith('titulo'); v.append(quien(),h,d);
    (esT?h:d).replaceWith(p); p.classList.add(esT?'v-tit':'v-des'); (esT?d:h).textContent=esT?'Aquí va la descripción de la página, en letra más pequeña.':'El título de tu página';
  } else if(c.vista==='video'){ const q=el('div','v-caja'); q.append(el('i')); v.append(q,p); }
  else v.append(quien(),p);
  $('#pie').textContent=!s?'Escribe algo y verás aquí cómo queda.':cortado&&c.vista==='video'?'Es lo que se suele ver en las listas, aunque el título entero quepa.':cortado?'Esto es lo que se lee sin pulsar «más». El corte es aproximado: cambia con el móvil y con el tamaño de letra.':pasa&&!uni(c)?'Lo tachado no cabe.':c.corte&&entero?'Así se ve al desplegarlo.':pasa?'Google lo cortaría más o menos por ahí.':'Se ve entero.';
}
function pinta(){
  const s=t.value, u=mide(s,f), g=letras(s), emo=g.filter(x=>EMO.test(x)).length, pal=(s.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)||[]).length, hs=hashes(s).length;
  $('#nC').textContent=n(g.length); $('#nS').textContent=n(g.filter(x=>!/^\s+$/.test(x)).length); $('#nP').textContent=n(pal); $('#nL').textContent=n(s?s.split(/\n/).filter(x=>x.trim()).length:0); $('#nH').textContent=hs; $('#nE').textContent=emo;
  $('#fNombre').textContent=red.nombre+': '+f.nombre.toLowerCase(); $('#fMedida').textContent=n(u)+' / '+n(f.max)+uni(f); $('#fNota').textContent=f.nota;
  const q=f.max-u, r=$('#resta'); r.className=q<0?'pasa':''; r.textContent=q<0?'Te pasas por '+n(-q)+(uni(f)||(q===-1?' carácter':' caracteres'))+'.':'Te '+(q===1?'queda 1':'quedan '+n(q))+(uni(f)||(q===1?' carácter':' caracteres'))+'.';
  $('#recorta').hidden=q>=0; const a=$('#aviso'), av=[];
  if(f.hash&&hs>f.hash) av.push('Llevas '+hs+' hashtags e '+red.nombre+' solo admite '+f.hash+'.');
  if(emo&&!f.modo&&u!==g.length) av.push('Los emojis ocupan más de lo que parece: por dentro son 2 caracteres o más, y así los contamos.');
  if(f.modo==='x'&&s&&(u!==g.length)) av.push('X cuenta cada enlace como 23 caracteres y cada emoji como 2.');
  a.hidden=!av.length; a.textContent=av.join(' ');
  $$('#tiras .tira2').forEach(b=>{ const c=todos.find(o=>o.id===b.dataset.id), m=mide(s,c), k=m/c.max; b.setAttribute('aria-pressed',c===f); $('small',b).textContent=n(m)+' / '+n(c.max)+uni(c); const i=$('i',b); i.style.width=Math.min(100,k*100)+'%'; b.classList.toggle('pasa',k>1); });
  $$('#redes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.red===red.id));
  $$('#cabe button').forEach(b=>{ const c=todos.find(o=>o.id===b.dataset.id), no=mide(s,c)>c.max; b.classList.toggle('pasa',no); $('span',b).textContent=no?', no cabe':', cabe'; });
  vista();
}
function tiras(){ $('#tiras').replaceChildren(...red.campos.map(c=>{ const b=el('button','tira2 campo'), z=el('span','barra'); b.type='button'; b.dataset.id=c.id; z.append(el('i')); b.append(el('b','',c.corto),el('small'),z); return b; })); }
function elige(id,foco){ const c=todos.find(o=>o.id===id); if(!c) return; const otra=c.red!==red.id; red=redes.find(r=>r.id===c.red); f=c; entero=false; if(otra) tiras(); pinta();
  [['#tiras',18],['#redes',30]].forEach(([q,m])=>{ const z=$(q), b=$('[aria-pressed=true]',z); if(b) z.scrollLeft=b.offsetLeft-z.offsetLeft-m; });
  if(foco){ mesa.scrollIntoView({block:'start'}); t.focus({preventScroll:true}); } try{ history.replaceState(null,'','#'+id); }catch(e){} }

$('#redes').append(...redes.map(r=>{ const b=el('button','',r.nombre); b.type='button'; b.dataset.red=r.id; return b; }));
$('#redes').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) elige(redes.find(r=>r.id===b.dataset.red).campos[0].id); });
$('#tiras').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) elige(b.dataset.id); });
$('#cabe').append(...todos.filter(c=>c.vista==='publicacion').map(c=>{ const b=el('button','',redes.find(r=>r.id===c.red).nombre); b.type='button'; b.dataset.id=c.id; b.append(el('span','sr')); return b; }));
$('#cabe').addEventListener('click',e=>{ const b=e.target.closest('button'); if(b) elige(b.dataset.id); });
$$('tr[data-id] button[data-ver]').forEach(b=>{ b.hidden=false; b.addEventListener('click',()=>elige(b.closest('[data-red]').dataset.red+'-'+b.closest('tr').dataset.id,true)); });
t.addEventListener('input',()=>{ entero=false; pinta(); });
const dice=x=>{ $('#estado').textContent=x; };
/* se cambia como si se escribiera, para que «deshacer» funcione */
function cambia(x){ t.focus(); t.select(); let ok=false; try{ ok=document.execCommand(x?'insertText':'delete',false,x); }catch(e){} if(!ok||t.value!==x) t.value=x; entero=false; pinta(); }
$('#recorta').addEventListener('click',()=>{ cambia(corta(t.value,f,f.max)); dice('Recortado por la última palabra entera. Repasa cómo termina.'); });
$('#borra').addEventListener('click',()=>{ if(t.value) cambia(''); dice('Texto borrado.'); });
$('#prueba').addEventListener('click',()=>{ cambia($('#muestra').textContent.trim()); t.setSelectionRange(0,0); t.scrollTop=0; dice('Este es un ejemplo. Bórralo o escribe encima.'); });
$('#copiar').addEventListener('click',async()=>{ if(!t.value) return dice('Todavía no hay texto que copiar.'); try{ await navigator.clipboard.writeText(t.value); }catch(e){ t.select(); document.execCommand('copy'); } dice('Copiado.'); });

const pide=todos.find(c=>'#'+c.id===location.hash); if(pide){ f=pide; red=redes.find(r=>r.id===f.red); }
addEventListener('hashchange',()=>elige(location.hash.slice(1)));
mesa.hidden=false; tiras(); pinta();
})();
