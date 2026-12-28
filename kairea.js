/* Kairea · guion común de todas las páginas. Cada parte se activa solo si la página la necesita. */
/* Pega aquí opiniones REALES (con permiso) y la sección aparece sola, también en el menú:
   { texto:"Lo que dijo, tal cual.", nombre:"Nombre A.", cargo:"Negocio, ciudad", foto:"" } */
var KAIREA_OPINIONES = [
];

const $ = (s,c)=>(c||document).querySelector(s), $$ = (s,c)=>Array.from((c||document).querySelectorAll(s));
const root = document.documentElement, quieto = root.classList.contains('quieto');
const tope = (v,a,b)=>Math.min(b,Math.max(a,v));
const abrirWA = t => window.open('https://wa.me/34624344097?text=' + encodeURIComponent(t), '_blank', 'noopener');

/* ---------- portada: la hora de verdad y el punto que se traga la pantalla ---------- */
(function(){ if(!$('#portada')) return;
  const portada=$('#portada'), lienzo=$('#lienzo'), punto=$('#punto'), agujas=$('#agujas'), inunda=$('#inunda');
  const letras=$$('#ahora b'), dias=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
  let raton=false, visible=true, tic=0, ultimoMin=-1;

  function frase(d){
    const h=d.getHours(), n=d.getDay(), hm=String(h).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
    const son = (h===1||h===13 ? 'Es la ' : 'Son las ') + hm;
    if(h<7) return son+'. Escríbelo ahora y a dormir: lo leemos en cuanto abramos.';
    if(n===0||n===6) return son+' del '+dias[n]+'. Déjalo escrito y el lunes ya está en marcha.';
    if(n===1) return son+' del lunes. Alguna vez tenía que ser verdad lo de «el lunes empiezo».';
    if(n===5) return son+' del viernes. Aún estás a tiempo de que no sea «la semana que viene».';
    return son+' de un '+dias[n]+' cualquiera. Justo el día que nadie elige para empezar.';
  }
  function reloj(){
    const d=new Date(), s=d.getSeconds(), m=d.getMinutes()+s/60, h=d.getHours()%12+m/60;
    $('#ah').setAttribute('transform','rotate('+h*30+' 50 50)');
    $('#am').setAttribute('transform','rotate('+m*6+' 50 50)');
    $('#as').setAttribute('transform','rotate('+s*6+' 50 50)');
    if(d.getMinutes()!==ultimoMin){ ultimoMin=d.getMinutes(); $('#hora').textContent=frase(d); }
    if(visible && !raton && !quieto){ tic=(tic+1)%letras.length; letras.forEach((l,i)=>l.classList.toggle('gordo',i===tic)); }
  }
  reloj(); setInterval(reloj,1000);

  /* con el ratón, engorda la letra que tocas */
  const ah=$('#ahora');
  ah.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse'||quieto) return; raton=true;
    let mejor=0,dist=1e9; letras.forEach((l,i)=>{const r=l.getBoundingClientRect(),x=Math.abs(e.clientX-(r.left+r.width/2)); if(x<dist){dist=x;mejor=i;}});
    letras.forEach((l,i)=>l.classList.toggle('gordo',i===mejor)); });
  ah.addEventListener('pointerleave',()=>{ raton=false; });

  function pinta(){
    const L=lienzo.getBoundingClientRect(), P=punto.getBoundingClientRect();
    const x=P.left-L.left+P.width/2, y=P.top-L.top+P.height/2;
    [inunda,agujas].forEach(el=>{ if(!el) return; el.style.setProperty('--x',x+'px'); el.style.setProperty('--y',y+'px'); });
    agujas.style.setProperty('--d',P.width+'px');
    if(!inunda){ visible=scrollY<portada.offsetHeight*.7; return; }
    const rec=portada.offsetHeight-lienzo.offsetHeight, p=tope((scrollY-portada.offsetTop)/rec,0,1);
    const q=tope(p/.68,0,1), k=q*q*(3-2*q), R=Math.hypot(Math.max(x,L.width-x),Math.max(y,L.height-y))+4;
    inunda.style.setProperty('--r',(P.width/2+(R-P.width/2)*k*k)+'px');
    agujas.style.opacity=1-tope(p*7,0,1);
    inunda.style.setProperty('--o',tope((p-.1)*5,0,1));
    visible=p<.5;
  }
  if(!quieto){
    let pend=false; const pide=()=>{ if(!pend){pend=true;requestAnimationFrame(()=>{pend=false; if(scrollY<portada.offsetHeight) pinta();});} };
    addEventListener('scroll',pide,{passive:true}); addEventListener('resize',pide);
    /* el punto se mueve cuando las letras cambian de peso */
    let hasta=0; const sigue=()=>{ pide(); if(performance.now()<hasta) requestAnimationFrame(sigue); };
    ah.addEventListener('transitionrun',()=>{ const ya=performance.now()<hasta; hasta=performance.now()+800; if(!ya&&scrollY<innerHeight) sigue(); });
    pinta(); if(document.fonts) document.fonts.ready.then(pinta);
  }
})();

/* ---------- Kairós corre ---------- */
(function(){ if(!$('#pista')) return;
  const pista=$('#pista'), kai=$('#kai'), dicho=$('#dicho'), caza=$('#caza');
  let x=null, t0=0, vivo=false, pillado=false, fugas=0, raf;
  const dice=t=>{ dicho.innerHTML=t; };
  const pon=()=>{ kai.style.transform='translateX('+x+'px)'; };
  function gana(){
    pillado=true; caza.classList.remove('corre'); caza.classList.add('pillado');
    dice('Eso es. Con tu negocio es igual: <a href="https://wa.me/34624344097?text='+encodeURIComponent('Hola, he agarrado a Kairós. Quiero hablar de mi proyecto')+'" target="_blank" rel="noopener">escríbenos ahora</a>, que lo tienes agarrado.');
    if(!quieto) setTimeout(()=>{ caza.classList.remove('pillado'); pillado=false; x=pista.clientWidth+260; if(vivo) caza.classList.add('corre'); },9000);
  }
  if(quieto){ x=pista.clientWidth*.4; pon(); kai.addEventListener('click',gana); return; }
  x=pista.clientWidth+40; pon();
  function paso(t){
    const dt=Math.min(40,t-t0); t0=t;
    if(!pillado){
      x-=dt*Math.max(.2,pista.clientWidth/5600);
      if(x<-190){ fugas++; x=pista.clientWidth+260;
        dice(fugas===1?'Se te ha escapado. A Kairós le da igual; vuelve a pasar.':fugas===2?'Otra vez. Míralo, ni se despeina.':'Van '+fugas+'. A este paso llega antes tu competencia.'); }
      pon();
    }
    if(vivo) raf=requestAnimationFrame(paso);
  }
  new IntersectionObserver(es=>{ const v=es[0].isIntersecting; if(v&&!vivo){ vivo=true; if(!pillado) caza.classList.add('corre'); t0=performance.now(); raf=requestAnimationFrame(paso);} else if(!v){ vivo=false; caza.classList.remove('corre'); cancelAnimationFrame(raf);} },{threshold:.25}).observe(pista);
  kai.addEventListener('pointerdown',e=>{ if(pillado) return; const r=kai.getBoundingClientRect();
    if(e.clientX<r.left+r.width*.62) gana(); else dice('Por detrás no. Está calvo, no hay de dónde agarrar.'); });
  kai.addEventListener('click',e=>{ if(e.detail===0&&!pillado) gana(); });
})();

/* ---------- motor: un solo bucle para todo lo que se mueve ---------- */
const bucle=[]; let velScroll=0;
(function(){ let y0=scrollY,t0=performance.now();
  function f(t){ const dt=Math.min(50,t-t0)||16; t0=t; velScroll+=((scrollY-y0)/dt-velScroll)*.18; y0=scrollY; bucle.forEach(b=>{ if(b.on) b.f(dt,t); }); requestAnimationFrame(f); }
  requestAnimationFrame(f); })();
function mientrasSeVea(el,f){ const b={on:false,f}; bucle.push(b); new IntersectionObserver(es=>{ b.on=es[0].isIntersecting; },{rootMargin:'80px'}).observe(el); return b; }

/* ---------- portada: las piezas flotan y siguen al ratón ---------- */
(function(){ if(quieto||!$('#vuelo')) return; const v=$('#vuelo'), l=$('#lienzo'); let x=0,y=0,tx=0,ty=0;
  l.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; tx=e.clientX/innerWidth-.5; ty=e.clientY/innerHeight-.5; });
  mientrasSeVea(v,(dt,t)=>{ if(scrollY>innerHeight) return; x+=(tx-x)*.07; y+=(ty-y)*.07; v.style.setProperty('--vx',(x*16+Math.sin(t/2600)*2.5).toFixed(2)); v.style.setProperty('--vy',(-y*12+Math.cos(t/3100)*2).toFixed(2)); });
})();

/* ---------- cada sección entra doblada, como una hoja que se abre ---------- */
(function(){ if(quieto) return;
  const S=$$('.dobla'), M=$('main'), tono=s=>{ let p=s.previousElementSibling; while(p&&!p.offsetHeight) p=p.previousElementSibling; return p?getComputedStyle(p).backgroundColor:'#1C1512'; };
  let ult=-1;
  function mide(){ const H=innerHeight; S.forEach((s,i)=>{ if(!s.offsetHeight) return; const top=s.offsetTop-scrollY, t=tope(top/(H*.82),0,1);
      if(top>H*1.05||t===0){ if(s.style.transform){ s.style.transform=''; s.style.borderRadius=''; } return; }
      if(ult!==i){ ult=i; M.style.backgroundColor=tono(s); }
      const k=t*t*(3-2*t); s.style.transform='perspective(1500px) rotateX('+(-k*9).toFixed(2)+'deg) scale('+(1-k*.06).toFixed(4)+')'; s.style.borderRadius=(k*36).toFixed(0)+'px'; }); }
  let y=-1; bucle.push({on:true,f(){ if(scrollY!==y){ y=scrollY; mide(); } }});
})();

/* ---------- titulares que se levantan palabra a palabra ---------- */
(function(){ if(quieto){ return; }
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('ya'); io.unobserve(e.target);} }),{rootMargin:'0px 0px -12% 0px'});
  $$('.cae').forEach(h=>{ const w=h.textContent.trim().split(/\s+/); h.textContent=''; w.forEach((p,i)=>{ const x=document.createElement('span'); x.className='pal'; x.style.setProperty('--i',i); x.textContent=p; h.append(x,' '); }); io.observe(h); });
})();

/* ---------- bandas ---------- */
$$('.cinta').forEach(c=>{ if(quieto) return; const d=c.firstElementChild, n=d.children.length, v=+c.dataset.v; let x=0, paso=0, freno=1, quiere=1;
  const rep=+c.dataset.rep, mide=()=>{ paso=d.children[rep].offsetLeft-d.children[0].offsetLeft; }; mide(); if(document.fonts) document.fonts.ready.then(mide); addEventListener('resize',mide);
  c.addEventListener('pointerenter',()=>quiere=0); c.addEventListener('pointerleave',()=>quiere=1);
  mientrasSeVea(c,dt=>{ freno+=(quiere-freno)*.08; x-=(v+Math.sign(v)*Math.abs(velScroll)*420)*freno*dt/1000; if(paso){ x%=paso; if(x>0) x-=paso; } d.style.transform='translate3d('+x.toFixed(1)+'px,0,0) skewX('+tope(velScroll*-5,-14,14).toFixed(1)+'deg)'; }); });

/* ---------- equipo: foto con relieve y caras que entran rodando ---------- */
(function(){ const f=$('#foto'), g=$('#gente'), z=$('#equipo'); if(!f||!z) return;
  if(g) new IntersectionObserver((es,o)=>{ if(es[0].isIntersecting){ g.classList.add('ya'); o.disconnect(); } },{rootMargin:'0px 0px -12% 0px'}).observe(g);
  if(!quieto) z.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; const r=f.getBoundingClientRect(); f.style.setProperty('--ry',tope((e.clientX-r.left-r.width/2)/r.width*16,-14,14).toFixed(1)); f.style.setProperty('--rx',tope(-(e.clientY-r.top-r.height/2)/r.height*12,-10,10).toFixed(1)); });
})();

/* ---------- el panel que gira ---------- */
(function(){ const L=$$('#giros li'); const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting){ const li=e.target; setTimeout(()=>li.classList.add('ya'),350); io.unobserve(li);} }),{rootMargin:'0px 0px -26% 0px'});
  L.forEach(l=>{ io.observe(l); l.addEventListener('pointerenter',e=>{ if(e.pointerType==='mouse') l.classList.add('atras'); }); l.addEventListener('pointerleave',()=>l.classList.remove('atras')); l.addEventListener('click',()=>{ if(matchMedia('(hover:none)').matches) l.classList.toggle('atras'); }); }); })();

/* ---------- servicios: cajas que se inclinan hacia el ratón ---------- */
(function(){ const cajas=$$('.caja'); if(!cajas.length||quieto) return;
  cajas.forEach(c=>{ c.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; const r=c.getBoundingClientRect(); c.style.setProperty('--ry',(((e.clientX-r.left)/r.width-.5)*14).toFixed(1)); c.style.setProperty('--rx',((-(e.clientY-r.top)/r.height+.5)*12).toFixed(1)); });
    c.addEventListener('pointerleave',()=>{ c.style.setProperty('--ry',0); c.style.setProperty('--rx',0); }); });
  if(matchMedia('(hover:none)').matches) mientrasSeVea($('#cajas'),(dt,t)=>cajas.forEach((c,i)=>{ $('.obj',c).style.setProperty('--ry',(Math.sin(t/1100+i)*6).toFixed(2)); }));
})();

/* ---------- tarifas: año completo o mes a mes ---------- */
$$('.tarifas').forEach(v=>$$('[data-per]',v).forEach(b=>b.addEventListener('click',()=>{ const m=b.dataset.per==='mes'; v.classList.toggle('mes',m); $$('[data-per]',v).forEach(x=>x.setAttribute('aria-pressed',(x.dataset.per==='mes')===m)); })));

/* ---------- la web que se estira ---------- */
if($('#estira')) $('#estira').addEventListener('input',e=>{ $('#marco').style.setProperty('--an',e.target.value+'%'); e.target.style.setProperty('--fill',(e.target.value-34)/66*100+'%'); });

/* ---------- lo que cae al bajar ---------- */
(function(){ const c=$$('.cae3 > *'); if(quieto||!c.length) return; root.classList.add('caen');
  const io=new IntersectionObserver(es=>es.forEach(e=>{ if(!e.isIntersecting) return; const h=[...e.target.children]; h.forEach((x,i)=>{ x.style.animationDelay=(i*90)+'ms'; x.classList.add('cayo'); }); io.unobserve(e.target); }),{rootMargin:'0px 0px -14% 0px'});
  $$('.cae3').forEach(g=>io.observe(g));
})();

/* ---------- vídeos: solo se mueven si se ven ---------- */
(function(){ const V=$$('video[data-solo]'); if(!V.length) return; const io=new IntersectionObserver(es=>es.forEach(e=>{ if(e.isIntersecting&&!quieto) e.target.play().catch(()=>{}); else e.target.pause(); }),{threshold:.35}); V.forEach(v=>{ v.muted=true; io.observe(v); }); })();

/* ---------- Kairós pequeño: te acompaña y marca por dónde vas ---------- */
(function(){ if(quieto) return; const m=$('#mini'), caza=$('#caza')||$('main > :first-child'); if(!m||!caza) return; let y=-1, q=0, dir=-1, sube=70;
  bucle.push({on:true,f(dt){ const pasa=scrollY>caza.offsetTop+caza.offsetHeight-innerHeight*.4; const obj=pasa?0:70; if(scrollY===y&&Math.abs(obj-sube)<.5){ q+=dt; if(q>140) m.classList.remove('anda'); return; }
    if(scrollY!==y){ if(y>=0&&Math.abs(scrollY-y)>.5) dir=scrollY>y?-1:1; y=scrollY; q=0; m.classList.add('anda'); }
    sube+=(obj-sube)*.14; const p=scrollY/(root.scrollHeight-innerHeight); m.style.setProperty('--mx',(p*(innerWidth-56)+5)+'px'); m.style.setProperty('--my',sube+'px'); m.style.setProperty('--dir',dir); }});
})();

/* ---------- al hacer clic saltan las K ---------- */
if(!quieto&&$('#isoSrc')) addEventListener('pointerdown',e=>{ if(e.pointerType!=='mouse') return; for(let i=0;i<7;i++){ const k=new Image(); k.src=$('#isoSrc').src; k.alt=''; k.className='chispa'; document.body.append(k); const a=i/7*6.283+Math.random()*.5, r=50+Math.random()*50;
  k.animate([{transform:'translate('+e.clientX+'px,'+e.clientY+'px) scale(.3)',opacity:1},{transform:'translate('+(e.clientX+Math.cos(a)*r)+'px,'+(e.clientY+Math.sin(a)*r-12)+'px) rotate('+(Math.random()*240-120)+'deg) scale(1)',opacity:1,offset:.6},{transform:'translate('+(e.clientX+Math.cos(a)*r*1.1)+'px,'+(e.clientY+Math.sin(a)*r+60)+'px) rotate('+(Math.random()*360-180)+'deg) scale(.5)',opacity:0}],{duration:720,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>k.remove(); } });

/* ---------- trabajos: dos bandas que pasan solas; se arrastran, se paran y se abren ---------- */
const NOTAS={"Webs": "Landings y webs completas hechas a mano, sin plantilla. Dentro de cada ficha está la web funcionando: se puede bajar y tocar.", "Redes sociales": "El perfil entero de cada marca: la cuadrícula, las publicaciones y las stories, con la misma voz de principio a fin.", "Reels": "Vídeos cortos en vertical, con guion, montaje y subtítulos en pantalla. Van incluidos en los planes de redes o se hacen sueltos.", "SEO": "Estudio de palabras clave, arquitectura de contenidos y artículos de blog pensados para lo que busca tu cliente. En el plan Pro llevamos también el SEO local y la ficha de Google (Google Business Profile): que tu negocio salga en el mapa con el horario, las fotos y los servicios al día."};
(function(){ if(!$('#pasan')) return;
  const zona=$('#pasan'), obras=$$('.obra'), botones=$$('#filtros button'), bParar=$('#parar');
  let lista=obras.slice(), parada=quieto, movido=false;
  const filas=$$('.pasa').map(el=>{ const f={el,d:el.firstElementChild,v:+el.dataset.v,suyas:$$('.obra',el),x:0,paso:0,vel:0,freno:1,encima:false,foco:false,baja:null,meta:null}; return f; });
  const pon=f=>{ if(f.paso){ f.x%=f.paso; if(f.x>0) f.x-=f.paso; } f.d.style.transform='translate3d('+f.x.toFixed(1)+'px,0,0)'; };
  function arma(f,c){ /* repite la tanda hasta que no quede hueco */
    const vivas=f.suyas.filter(o=>c==='all'||o.dataset.cat===c); f.d.replaceChildren(...vivas);
    const ancho=vivas.reduce((s,o)=>s+o.offsetWidth+parseFloat(getComputedStyle(o).marginRight),0); f.paso=ancho; const veces=Math.ceil(innerWidth/ancho)+1;
    for(let i=1;i<veces;i++) vivas.forEach(o=>{ const k=o.cloneNode(true); k.tabIndex=-1; k.setAttribute('aria-hidden','true'); f.d.append(k); });
    f.x=f.v>0?0:-ancho/2; f.vel=0; f.meta=null; pon(f); }
  let cat='all'; const armar=()=>filas.forEach(f=>arma(f,cat)); armar(); if(document.fonts) document.fonts.ready.then(armar);
  let an=innerWidth; addEventListener('resize',()=>{ if(innerWidth!==an){ an=innerWidth; armar(); } });
  mientrasSeVea(zona,dt=>filas.forEach(f=>{
    if(f.baja) return;
    if(f.meta!==null){ const d=f.meta-f.x; const p=d*(1-Math.pow(.88,dt/16)); f.x+=p; f.meta-=0; if(Math.abs(d)<.6) f.meta=null; f.d.style.transform='translate3d('+f.x.toFixed(1)+'px,0,0)'; if(f.meta===null) pon(f); return; }
    const quiere=parada||f.encima||f.foco?0:1; f.freno+=(quiere-f.freno)*.07;
    if(Math.abs(f.vel)>.01){ f.x+=f.vel*dt; f.vel*=Math.pow(.955,dt/16); } else f.vel=0;
    f.x-=(f.v+Math.sign(f.v)*Math.min(500,Math.abs(velScroll)*260))*f.freno*dt/1000; pon(f); }));
  const empuja=s=>filas.forEach(f=>{ if(quieto){ f.x-=s*300; pon(f); } else f.vel=-s*1.5; });
  $('#antes').addEventListener('click',()=>empuja(-1)); $('#despues').addEventListener('click',()=>empuja(1));
  const ponParada=v=>{ parada=v; bParar.textContent=v?'Que siga':'Parar'; bParar.setAttribute('aria-pressed',v); }; ponParada(parada); bParar.hidden=quieto; bParar.addEventListener('click',()=>ponParada(!parada));
  filas.forEach(f=>{ const e=f.el;
    e.addEventListener('pointerenter',ev=>{ if(ev.pointerType==='mouse') f.encima=true; }); e.addEventListener('pointerleave',()=>{ f.encima=false; });
    e.addEventListener('pointerdown',ev=>{ if(ev.button) return; f.meta=null; f.vel=0; f.baja={x:ev.clientX,ini:f.x,ux:ev.clientX,t:performance.now(),id:ev.pointerId}; movido=false; });
    e.addEventListener('wheel',ev=>{ if(Math.abs(ev.deltaX)>Math.abs(ev.deltaY)){ ev.preventDefault(); f.x-=ev.deltaX; pon(f); } },{passive:false});
    e.addEventListener('focusin',ev=>{ const o=ev.target.closest('.obra'); if(!o||!o.matches(':focus-visible')) return; f.foco=true; e.scrollLeft=0; f.vel=0; f.meta=-Math.max(0,o.offsetLeft-innerWidth*.3); if(quieto){ f.x=f.meta; f.meta=null; pon(f); } }); e.addEventListener('focusout',()=>{ f.foco=false; }); });
  addEventListener('pointermove',ev=>filas.forEach(f=>{ const b=f.baja; if(!b||b.id!==ev.pointerId) return; const dx=ev.clientX-b.x; if(!movido&&Math.abs(dx)<7) return; if(!movido){ movido=true; f.el.classList.add('lleva'); }
    const t=performance.now(); f.vel=tope((ev.clientX-b.ux)/Math.max(8,t-b.t),-3.5,3.5); b.ux=ev.clientX; b.t=t; f.x=b.ini+dx; pon(f); }));
  const suelta=()=>filas.forEach(f=>{ if(!f.baja) return; if(performance.now()-f.baja.t>90||quieto) f.vel=0; f.baja=null; f.el.classList.remove('lleva'); });
  addEventListener('pointerup',suelta); addEventListener('pointercancel',suelta);
  zona.addEventListener('click',e=>{ const o=e.target.closest('.obra'); if(!o) return; if(movido){ movido=false; e.preventDefault(); return; } if(o.href) return; abre(o.dataset.id,e); });
  zona.addEventListener('dragstart',e=>e.preventDefault());
  botones.forEach(x=>x.addEventListener('click',()=>{ cat=x.dataset.cat; botones.forEach(y=>{ y.classList.toggle('on',y===x); y.setAttribute('aria-pressed',y===x); }); lista=obras.filter(o=>cat==='all'||o.dataset.cat===cat); armar(); nota(cat); }));
  const nota=c=>{ const n=$('#filtroNota'); if(!n) return; const t=NOTAS[c]; n.hidden=!t; n.textContent=t||''; const h=$('#filtros'); n.style.paddingLeft=h?getComputedStyle(h.closest('.w')).paddingLeft:''; };
  if(!$('#caseModal')) return;

  /* ficha de proyecto */
  const modal=$('#caseModal'), scroller=$('.case-scroll',modal), cuerpo=$('.case-body',modal), tit=$('.case-top-title',modal), prog=$('.case-progress span',modal), lb=$('#lb');
  let actual=null, foco=null;
  const tpl=id=>$('template[data-case="'+id+'"]'), porta=id=>obras.find(o=>o.dataset.id===id);
  function abre(id,ev){
    const t=tpl(id); if(!t) return; actual=id; pon_hash('#'+id);
    cuerpo.replaceChildren(t.content.cloneNode(true));
    $$('img[data-cover]',cuerpo).forEach(i=>{ const o=porta(i.dataset.cover); i.src=o.dataset.portada; i.width=1600; i.height=1000; });
    tit.textContent=t.dataset.name; $$('video',cuerpo).forEach(v=>{ v.muted=true; if(quieto){ v.autoplay=false; v.pause(); } else v.play().catch(()=>{}); });
    const ids=lista.map(o=>o.dataset.id); let i=ids.indexOf(id); if(i<0) i=0;
    const a=ids[(i-1+ids.length)%ids.length], b=ids[(i+1)%ids.length], nav=document.createElement('div'); nav.className='case-next';
    nav.innerHTML='<button type="button" data-go="'+a+'"><small>Anterior</small>'+tpl(a).dataset.name+'</button><button type="button" data-go="'+b+'"><small>Siguiente</small>'+tpl(b).dataset.name+'</button>';
    cuerpo.append(nav); scroller.scrollTop=0; avance();
    if(!modal.classList.contains('open')){ foco=document.activeElement; if(ev&&ev.clientX){ modal.style.setProperty('--cx',ev.clientX+'px'); modal.style.setProperty('--cy',ev.clientY+'px'); } modal.offsetWidth; modal.classList.add('open'); root.style.overflow='hidden'; $('main').inert=true; $('#cab').inert=true; }
    $('.case-close',modal).focus({preventScroll:true});
  }
  function pon_hash(h){ try{ history.replaceState(null,'',h||location.pathname+location.search); }catch(e){} }
  function cierra(){ pon_hash(''); modal.classList.remove('open'); root.style.overflow=''; $('main').inert=false; $('#cab').inert=false; actual=null; if(foco) foco.focus({preventScroll:true}); setTimeout(()=>{ if(!actual) cuerpo.replaceChildren(); },500); }
  function salta(d){ const ids=lista.map(o=>o.dataset.id); abre(ids[(Math.max(0,ids.indexOf(actual))+d+ids.length)%ids.length]); }
  function avance(){ const m=scroller.scrollHeight-scroller.clientHeight; prog.style.transform='scaleX('+(m>0?scroller.scrollTop/m:0)+')'; }
  scroller.addEventListener('scroll',avance,{passive:true});
  modal.addEventListener('click',e=>{
    if(e.target.closest('.case-close')) return cierra();
    const n=e.target.closest('[data-step]'); if(n) return salta(+n.dataset.step);
    const g=e.target.closest('[data-go]'); if(g) return abre(g.dataset.go);
    const im=e.target.closest('.case-cover img,.case-gal img'); if(im){ const L=$('img',lb); L.src=im.currentSrc||im.src; L.alt=im.alt; lb.classList.add('open'); $('button',lb).focus(); }
  });
  lb.addEventListener('click',()=>lb.classList.remove('open'));
  addEventListener('keydown',e=>{
    if(e.key==='Escape'){ if(lb.classList.contains('open')) lb.classList.remove('open'); else if(actual) cierra(); }
    if(actual&&!lb.classList.contains('open')){ if(e.key==='ArrowRight') salta(1); if(e.key==='ArrowLeft') salta(-1); }
  });
  /* trabajos.html#webs elige el filtro; trabajos.html#carmin-web abre esa ficha */
  const CAT={webs:'Webs',feeds:'Redes sociales',reels:'Reels',seo:'SEO'};
  function porHash(){ const h=location.hash.slice(1); if(CAT[h]){ botones.find(b=>b.dataset.cat===CAT[h]).click(); $('#trabajos').scrollIntoView(); } else if(h&&tpl(h)&&h!==actual) abre(h); }
  porHash(); addEventListener('hashchange',porHash);
  $$('[data-abre]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); abre(a.dataset.abre,e); }));
  $$('[data-filtra]').forEach(a=>a.addEventListener('click',e=>{ e.preventDefault(); botones.find(b=>b.dataset.cat===a.dataset.filtra).click(); $('#trabajos').scrollIntoView(); }));
})();

/* ---------- opiniones ---------- */
(function(){
  const d=KAIREA_OPINIONES.filter(o=>o&&o.texto&&o.nombre); if(!d.length||!$('#ops')) return;
  d.forEach(o=>{ const f=document.createElement('figure'), q=document.createElement('blockquote'), c=document.createElement('figcaption'), x=document.createElement('div'), b=document.createElement('b');
    q.textContent=o.texto; b.textContent=o.nombre; x.append(b,o.cargo||''); if(o.foto){ const i=new Image(); i.src=o.foto; i.alt=''; c.append(i);} c.append(x); f.append(q,c); $('#ops').append(f); });
  $('#opiniones').hidden=false;
})();

/* ---------- auditoría ---------- */
(function(){ if(!$('#audi')) return;
  const q=$('#audiQue'), d=$('#audiDato'), P={ig:['@tunegocio','de redes sociales. Mi Instagram es'],web:['tuweb.com','de mi web. Es esta'],seo:['tuweb.com','de SEO. Mi web es']};
  const ph=()=>{ d.placeholder=P[q.value][0]; }; q.addEventListener('change',ph); ph();
  $('#audi').addEventListener('submit',e=>{ e.preventDefault(); const v=d.value.trim(); if(v) abrirWA('Hola, quiero la auditoría gratis '+P[q.value][1]+': '+v); });
})();

/* ---------- ciudades: la misma hora en todas partes, cada una a su manera ---------- */
(function(){ if(!$('#ciudades')) return;
  const C=[['Miami','America/New_York','Haz tu cita','En Miami conviven todos los acentos. Buscamos el español que entiende todo el mundo, con un toque de inglés cuando ayuda.'],
  ['Ciudad de México','America/Mexico_City','Agenda tu cita','En México las citas se agendan y se confirman por el celular. «Pide cita en el móvil» suena a anuncio de otro país.'],
  ['Santo Domingo','America/Santo_Domingo','Haz tu cita','En República Dominicana el autobús es guagua. Esos detalles dicen si un texto es de ahí o viene de fuera.'],
  ['Bogotá','America/Bogota','Separa tu cita','En Colombia las citas también se separan, y el «usted» puede sonar más cercano que el «tú».'],
  ['Lima','America/Lima','Saca tu cita','En Perú la cita se saca y se maneja un carro, no un coche.'],
  ['Santiago','America/Santiago','Agenda tu hora','En Chile no se pide cita: se pide hora. Parece un detalle hasta que tu cliente lo lee.'],
  ['Buenos Aires','America/Argentina/Buenos_Aires','Sacá tu turno','En Argentina se saca turno y se habla de vos. Un «reserva tu cita» suena a traducido.'],
  ['Madrid','Europe/Madrid','Pide tu cita','En España la cita se pide y el celular es un móvil. Mismo idioma, otra forma de vender.']];
  const z=$('#ciudades'), F=$('#dictaF'), N=$('#dictaN'); let act=0, tz=''; try{ tz=Intl.DateTimeFormat().resolvedOptions().timeZone; }catch(e){}
  C.forEach((c,i)=>{ const b=document.createElement('button'); b.type='button'; b.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="50"/><line class="h" x1="50" y1="50" x2="50" y2="28"/><line class="m" x1="50" y1="50" x2="50" y2="16"/></svg><span>'+c[0]+'</span><time></time>'; b.addEventListener('click',()=>pon(i)); z.append(b); if(c[1]===tz&&c[0]!=='Madrid') act=i; });
  const B=$$('button',z);
  function pon(i){ act=i; B.forEach((b,k)=>b.setAttribute('aria-pressed',k===i)); if(F.textContent!==C[i][2]&&!quieto) F.animate([{transform:'perspective(500px) rotateX(-80deg)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'}); F.textContent=C[i][2]; N.textContent=C[i][3]; }
  function horas(){ const d=new Date(); B.forEach((b,i)=>{ const t=new Intl.DateTimeFormat('en-GB',{timeZone:C[i][1],hour:'2-digit',minute:'2-digit',hour12:false}).format(d), h=+t.slice(0,2), m=+t.slice(3); $('time',b).textContent=t; $('.h',b).setAttribute('transform','rotate('+(h%12*30+m/2)+' 50 50)'); $('.m',b).setAttribute('transform','rotate('+m*6+' 50 50)'); b.classList.toggle('noche',h<7||h>=20); }); }
  pon(act); horas(); setInterval(horas,15000);
})();

/* ---------- ¿ahora? ---------- */
(function(){ if(!$('#luego')) return;
  const t=$('#finT'), r=$('#finR'), b=$('#luego'); let n=0;
  const S=[['¿Luego?','«Luego» es cuando se le ocurre a tu competencia.','El lunes'],['¿Lunes?','El lunes tendrás el correo lleno. Lo sabes tú y lo sabe el lunes.','En enero'],['¿Enero?','En enero está el gimnasio. No compitas con el gimnasio.','Está bien, ahora'],['¡Ahora!','Así nos gusta. Un mensaje corto vale: quién eres y qué necesitas.','']];
  b.addEventListener('click',()=>{ const s=S[n++]; t.textContent=s[0]; r.textContent=s[1]; if(s[2]) b.textContent=s[2]; else b.remove(); });
})();

/* ---------- menú ---------- */
(function(){
  const m=$('#menu'), b=$('#burger'), L=$$('a',m);
  const pon=v=>{ m.classList.toggle('abierto',v); b.setAttribute('aria-expanded',v); b.setAttribute('aria-label',v?'Cerrar menú':'Abrir menú'); root.style.overflow=v?'hidden':''; };
  b.addEventListener('click',()=>pon(!m.classList.contains('abierto')));
  L.forEach(a=>a.addEventListener('click',()=>pon(false)));
  addEventListener('keydown',e=>{ if(e.key==='Escape'&&m.classList.contains('abierto')){ pon(false); b.focus(); } });
  matchMedia('(min-width:1061px)').addEventListener('change',()=>pon(false));
  })();

/* ---------- mercado: España en euros, fuera de España en dólares; se recuerda al pasar de página ---------- */
(function(){
  const base=root.dataset.base==='int', dos=root.dataset.tit, T0=document.title, f=$('#flash'); let ft;
  function aplica(){ const it=kIsInt(), suyo=it===base; root.lang=it?'es-419':'es'; if(dos) document.title=suyo?T0:dos;
    try{ sessionStorage.setItem('kMercado',it?'int':'es'); }catch(e){}
    $$('[data-alt]').forEach(e=>{ if(e._b===undefined) e._b=e.innerHTML; e.innerHTML=suyo?e._b:e.dataset.alt; });
    $$('[data-alt-href]').forEach(a=>{ if(!a._b) a._b=a.getAttribute('href'); a.setAttribute('href',suyo?a._b:a.dataset.altHref); });
    dispatchEvent(new Event('resize')); }
  const avisa=()=>{ f.textContent=kIsInt()?'Precios en dólares y factura sin IVA':'Precios en euros, sin IVA'; f.classList.add('show'); clearTimeout(ft); ft=setTimeout(()=>f.classList.remove('show'),2400); };
  $$('.cambia').forEach(b=>b.addEventListener('click',()=>{ const ancla=b.closest('section'), y0=ancla&&ancla.getBoundingClientRect().top, it=root.classList.toggle('int');
    if(dos) try{ if(/^http/.test(location.protocol)) history.replaceState(null,'',it?'fuera-de-espana.html':'./'); }catch(e){}
    aplica(); if(ancla) scrollBy({top:ancla.getBoundingClientRect().top-y0,behavior:'instant'}); avisa(); }));
  if(kIsInt()!==base) aplica(); else { try{ sessionStorage.setItem('kMercado',base?'int':'es'); }catch(e){} }
})();

/* ---------- cookies ---------- */
(function(){
  const K='kaireaCookieConsent', b=$('#cookieBanner'); let ok=false; try{ ok=localStorage.getItem(K)==='accepted'; }catch(e){}
  if(!ok) setTimeout(()=>b.classList.add('show'),1800);
  $('#cookieAcceptBtn').addEventListener('click',()=>{ try{ localStorage.setItem(K,'accepted'); }catch(e){} b.classList.remove('show'); });
})();

/* ---------- webs funcionando dentro de su marco ---------- */
document.addEventListener('click',e=>{ const b=e.target.closest('.vivo-modo button'); if(!b) return; const v=b.closest('.vivo'); v.dataset.modo=b.dataset.modo; $$('.vivo-modo button',v).forEach(x=>x.setAttribute('aria-pressed',x===b)); });
(function(){ const z=$('#escaparate'); if(!z) return; const fr=$('iframe',z), url=$('.vivo-barra span',z), B=$$('[data-web]');
  const pon=b=>{ B.forEach(x=>x.setAttribute('aria-pressed',x===b)); url.textContent=b.dataset.url; fr.title='Web de '+b.textContent+' funcionando'; fr.src='webs/'+b.dataset.web+'/index.html'; };
  B.forEach(b=>b.addEventListener('click',()=>pon(b)));
  const io=new IntersectionObserver(es=>{ if(es[0].isIntersecting){ io.disconnect(); pon(B[0]); } },{rootMargin:'300px'}); io.observe(z);
})();

/* ---------- SEO: cómo te buscaría un cliente ---------- */
(function(){ const f=$('#busca'); if(!f) return; const q=$('#buscaQue'), d=$('#buscaDonde'), ul=$('#buscaLista');
  const pinta=()=>{ const a=(q.value.trim()||'fisioterapia').toLowerCase(), c=d.value.trim()||'Vigo';
    const L=[[a+' '+c,'Quiere ir pronto. Aquí manda la ficha de Google.'],[a+' cerca de mí','Está en la calle, con el móvil. Otra vez la ficha.'],[a+' precio','Compara. Una página de precios clara le contesta.'],['cómo elegir '+a,'Aún duda. Un artículo del blog le ayuda a decidir.'],['mejor '+a+' en '+c,'Quiere acertar. Deciden las reseñas y lo que cuentes en tu web.']];
    ul.replaceChildren(...L.map(([t,e])=>{ const li=document.createElement('li'), b=document.createElement('b'), s=document.createElement('span'); b.textContent=t; s.textContent=e; li.append(b,s); return li; })); };
  f.addEventListener('submit',e=>e.preventDefault()); [q,d].forEach(x=>x.addEventListener('input',pinta)); pinta();
})();
$$('[data-ficha]').forEach(b=>b.addEventListener('click',()=>{ const z=b.closest('.fg-zona'); z.dataset.estado=b.dataset.ficha; $$('[data-ficha]',z).forEach(x=>x.setAttribute('aria-pressed',x===b)); }));

/* ---------- plataformas: aprobar un mes de publicaciones ---------- */
(function(){ const z=$('#demo'); if(!z) return; const P=$$('.demo-pieza',z), img=$('#demoImg'), tx=$('#demoTxt'), dia=$('#demoDia'), n=$('#demoN'), ok=$('#demoOk'), no=$('#demoNo'), nota=$('#demoNota'); let act=0;
  const pinta=()=>{ const p=P[act]; P.forEach((x,i)=>x.setAttribute('aria-pressed',i===act)); img.src=$('img',p).src; img.alt=$('img',p).alt; tx.textContent=p.dataset.txt; dia.textContent=p.dataset.dia; const k=P.filter(x=>x.dataset.estado==='ok').length; n.textContent=k+' de '+P.length+' aprobadas'; n.style.setProperty('--p',k/P.length);
    nota.textContent=k===P.length?'Mes aprobado. Ya se puede programar.':p.dataset.estado==='no'?'Cambio pedido. Nos llega el aviso y te la devolvemos corregida.':p.dataset.estado==='ok'?'Aprobada.':'Pendiente de tu visto bueno.'; };
  P.forEach((p,i)=>p.addEventListener('click',()=>{ act=i; pinta(); }));
  const marca=e=>{ P[act].dataset.estado=e; if(e==='ok'){ const s=P.findIndex(x=>!x.dataset.estado); if(s>=0) act=s; } pinta(); };
  ok.addEventListener('click',()=>marca('ok')); no.addEventListener('click',()=>marca('no')); pinta();
})();

/* ---------- direcciones antiguas del index ---------- */
(function(){ const V={'#tu-kairea':'precios.html','#proceso':'servicios.html#proceso','#por-que':'equipo.html#por-que'}; const h=V[location.hash]; if(h&&root.dataset.tit) location.replace(h); })();
