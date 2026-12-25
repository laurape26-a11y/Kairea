/* Kairea · lo que comparten las herramientas: descargas, ZIP y versión completa. */
(function(){
'use strict';
const aqui=document.currentScript.src, base=aqui.replace(/[^/]*$/,'');
const $=(s,c)=>(c||document).querySelector(s), $$=(s,c)=>Array.from((c||document).querySelectorAll(s));
const el=(t,c,x)=>{ const e=document.createElement(t); if(c) e.className=c; if(x!==undefined) e.textContent=x; return e; };
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const K=window.K={$,$$,el,esc,pro:false,datos:null};
K.dice=t=>{ const e=$('#estado'); if(e) e.textContent=t; };
K.num=(n,d)=>Number(n).toLocaleString('es-ES',{minimumFractionDigits:d||0,maximumFractionDigits:d||0,useGrouping:'always'});
K.slug=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
K.baja=(b,n)=>{ const a=el('a'), u=URL.createObjectURL(b instanceof Blob?b:new Blob([b],{type:'text/plain;charset=utf-8'})); a.href=u; a.download=n; document.body.append(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); };
K.copia=async(t,b)=>{ let ok=true; try{ await navigator.clipboard.writeText(t); }catch(e){ const x=el('textarea','sr'); x.value=t; document.body.append(x); x.select(); ok=document.execCommand('copy'); x.remove(); }
  if(b){ const a=b.dataset.t||(b.dataset.t=b.textContent); b.textContent=ok?'Copiado':'No se ha podido copiar'; clearTimeout(b._t); b._t=setTimeout(()=>{ b.textContent=a; },1600); } return ok; };
K.csv=f=>new Blob(['\ufeff'+f.map(r=>r.map(c=>{ c=String(c); if(/^[=+@\t]|^-\D/.test(c)) c="'"+c; return '"'+c.replace(/"/g,'""')+'"'; }).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});
K.imagen=a=>new Promise((ok,no)=>{ const u=URL.createObjectURL(a), i=new Image(); i.onload=()=>ok(i); i.onerror=()=>{ URL.revokeObjectURL(u); no(new Error('imagen')); }; i.src=u; i._u=u; });
/* toBlob espera a que el navegador esté libre y a veces tarda un segundo por imagen: las normales se crean al momento */
K.blob=async(c,t,q)=>{ if(c.width*c.height<5e6){ const u=c.toDataURL(t,q), i=u.indexOf(','); if(i>0&&u.length>i+1) return new Blob([Uint8Array.from(atob(u.slice(i+1)),x=>x.charCodeAt(0))],{type:u.slice(5,u.indexOf(';'))}); }
  return new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(new Error('vacío')),t,q)); };
const T=new Uint32Array(256).map((_,n)=>{ for(let k=0;k<8;k++) n=n&1?0xEDB88320^(n>>>1):n>>>1; return n>>>0; });
K.zip=async fs=>{ /* sin comprimir: las imágenes ya lo están */
  const te=new TextEncoder(), p=[], dir=[], d=new Date(), hora=d.getHours()<<11|d.getMinutes()<<5|d.getSeconds()>>1, dia=(d.getFullYear()-1980)<<9|(d.getMonth()+1)<<5|d.getDate(); let pos=0;
  for(const [n,bl] of fs){ const b=new Uint8Array(await bl.arrayBuffer()), nm=te.encode(n), h=new DataView(new ArrayBuffer(30)), x=new DataView(new ArrayBuffer(46)); let c=0xFFFFFFFF; for(let i=0;i<b.length;i++) c=T[(c^b[i])&255]^(c>>>8); c=(c^0xFFFFFFFF)>>>0;
    h.setUint32(0,0x04034b50,true); x.setUint32(0,0x02014b50,true); x.setUint16(4,20,true);
    [[h,4],[x,6]].forEach(([v,o])=>{ v.setUint16(o,20,true); v.setUint16(o+2,0x800,true); v.setUint16(o+6,hora,true); v.setUint16(o+8,dia,true); v.setUint32(o+10,c,true); v.setUint32(o+14,b.length,true); v.setUint32(o+18,b.length,true); v.setUint16(o+22,nm.length,true); });
    x.setUint32(42,pos,true); p.push(h.buffer,nm,b); dir.push(x.buffer,nm); pos+=30+nm.length+b.length; }
  const tam=dir.reduce((s,q)=>s+q.byteLength,0), f=new DataView(new ArrayBuffer(22)); f.setUint32(0,0x06054b50,true); f.setUint16(8,fs.length,true); f.setUint16(10,fs.length,true); f.setUint32(12,tam,true); f.setUint32(16,pos,true);
  return new Blob([...p,...dir,f.buffer],{type:'application/zip'}); };
/* soltar, pegar o elegir imágenes */
K.entrada=(mesa,zona,fn)=>{ let d=0; const ok=l=>Array.from(l||[]).filter(f=>/^image\//.test(f.type)), i=$('#archivo'), va=l=>{ const f=ok(l); if(f.length) fn(f); else if(l&&l.length) K.dice('Ese archivo no es una imagen. Prueba con un JPG, un PNG o un WebP.'); };
  i.addEventListener('change',()=>{ va(i.files); i.value=''; });
  mesa.addEventListener('dragenter',e=>{ e.preventDefault(); d++; zona.classList.add('soltar'); }); mesa.addEventListener('dragover',e=>e.preventDefault());
  mesa.addEventListener('dragleave',()=>{ if(--d<=0){ d=0; zona.classList.remove('soltar'); } }); mesa.addEventListener('drop',e=>{ e.preventDefault(); d=0; zona.classList.remove('soltar'); va(e.dataTransfer.files); });
  addEventListener('paste',e=>{ const f=ok(e.clipboardData&&e.clipboardData.files); if(f.length) fn(f); }); };

/* ---------- versión completa ---------- */
const lee=()=>{ try{ return localStorage.getItem('kairea-clave')||''; }catch(e){ return ''; } }, guarda=v=>{ try{ v?localStorage.setItem('kairea-clave',v):localStorage.removeItem('kairea-clave'); }catch(e){} };
const by=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const limpia=s=>{ const x=s.toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/^KAIREA/,''); return x.length===16?x:''; };
let caja=null;
async function abre(clave){
  const c=limpia(clave); if(!c) return 'mal'; let j;
  try{ caja=caja||await (await fetch(base+'completa.json')).json(); j=caja; }catch(e){ return 'red'; }
  const m=await crypto.subtle.importKey('raw',new TextEncoder().encode(c),'PBKDF2',false,['deriveKey']);
  for(const l of j.llaves){ try{
    const k=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:by(l.s),iterations:j.n},m,{name:'AES-GCM',length:256},false,['decrypt']);
    const w=await crypto.subtle.importKey('raw',await crypto.subtle.decrypt({name:'AES-GCM',iv:by(l.i)},k,by(l.c)),'AES-GCM',false,['decrypt']);
    K.datos=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:by(j.i)},w,by(j.c)))); K.pro=true; guarda(c); marca(); return 'ok';
  }catch(e){} }
  return 'mal';
}
const FALLO={mal:'Esa clave no es correcta. Son 16 letras y números, además de KAIREA.',red:'No se ha podido comprobar la clave. Revisa la conexión y vuelve a probar.'};
K.activa=async c=>{ const r=await abre(c); if(r==='ok') document.dispatchEvent(new Event('kpro')); return FALLO[r]||''; };
K.cierra=()=>{ guarda(''); location.reload(); };
function marca(){ document.documentElement.classList.toggle('kpro',K.pro); $$('[data-pro]').forEach(b=>{ if(K.pro) b.classList.remove('candado'); else b.classList.add('candado'); }); }
K.marca=marca;
K.pide=t=>{ let d=$('#kpide');
  if(!d){ d=el('dialog','kpide'); d.id='kpide'; d.setAttribute('aria-labelledby','kpideT');
    d.innerHTML='<button type="button" class="kx" aria-label="Cerrar">×</button><h2 id="kpideT">Esto va en la versión completa</h2><p id="kpideP"></p><a class="btn" href="'+base+'version-completa/">Ver qué incluye</a><form><label for="kclave">¿Ya tienes tu clave?</label><div><input id="kclave" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KAIREA-XXXX-XXXX-XXXX-XXXX"><button>Activar</button></div><p id="kpideE" role="status"></p></form>';
    document.body.append(d); $('.kx',d).addEventListener('click',()=>d.close()); d.addEventListener('click',e=>{ if(e.target===d) d.close(); });
    $('form',d).addEventListener('submit',async e=>{ e.preventDefault(); $('#kpideE').textContent='Comprobando…'; const f=await K.activa($('#kclave').value); $('#kpideE').textContent=f; if(!f){ d.close(); K.dice('Versión completa activada en este navegador.'); } }); }
  $('#kpideP').textContent=t; $('#kpideE').textContent=''; d.showModal(); };
/* lo que lleva data-pro se abre solo con clave */
addEventListener('click',e=>{ const b=e.target.closest&&e.target.closest('[data-pro]'); if(b&&!K.pro){ e.preventDefault(); e.stopImmediatePropagation(); K.pide(b.dataset.pro); } },true);
const g=lee(); K.listo=(g?abre(g):Promise.resolve()).catch(()=>{});
if(document.readyState==='loading') addEventListener('DOMContentLoaded',marca); else marca();
})();
