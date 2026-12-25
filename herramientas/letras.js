/* Kairea · letras para Instagram. Son caracteres Unicode, no tipografías. */
(function(){
'use strict';
const {$,$$,el}=K, mesa=$('#mesa'); if(!mesa) return;
const cp=String.fromCodePoint, AZ=/[A-Z]/, az=/[a-z]/, N9=/[0-9]/;
/* mayúsculas, minúsculas, cifras y excepciones de cada alfabeto */
const alf=(M,m,n,x)=>c=>x&&x[c]?x[c]:AZ.test(c)&&M?cp(M+c.charCodeAt(0)-65):az.test(c)&&m?cp(m+c.charCodeAt(0)-97):N9.test(c)&&n?cp(n+ +c):c;
const mapa=(a,b)=>{ const A=[...a], B=[...b]; return c=>{ const i=A.indexOf(c); return i<0?c:B[i]; }; }, raya=u=>c=>/\s/.test(c)?c:c+u;
const circ=c=>c==='0'?'⓪':N9.test(c)?cp(0x2460+ +c-1):AZ.test(c)?cp(0x24B6+c.charCodeAt(0)-65):az.test(c)?cp(0x24D0+c.charCodeAt(0)-97):c;
const ALREVES=mapa("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890.,?!'()¿¡","ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz∀ᗺƆᗡƎℲ⅁HIſʞ˥WNOԀΌᴚS⊥∩ΛMX⅄ZƖᄅƐㄣϛ9ㄥ860˙'¿¡,)(?!");
const E=[
['Negrita',alf(0x1D5D4,0x1D5EE,0x1D7EC)],['Cursiva',alf(0x1D608,0x1D622)],['Negrita cursiva',alf(0x1D63C,0x1D656)],['Negrita con remates',alf(0x1D400,0x1D41A,0x1D7CE)],
['Manuscrita',alf(0x1D49C,0x1D4B6,0,{B:'ℬ',E:'ℰ',F:'ℱ',H:'ℋ',I:'ℐ',L:'ℒ',M:'ℳ',R:'ℛ',e:'ℯ',g:'ℊ',o:'ℴ'})],['Máquina de escribir',alf(0x1D670,0x1D68A,0x1D7F6)],
['Versalitas',mapa('abcdefghijklmnopqrstuvwxyz','ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ')],['En círculos',circ],['Tachada',raya('\u0336')],['Subrayada',raya('\u0332')],
['Manuscrita gruesa',alf(0x1D4D0,0x1D4EA)],['Hueca',alf(0x1D538,0x1D552,0x1D7D8,{C:'ℂ',H:'ℍ',N:'ℕ',P:'ℙ',Q:'ℚ',R:'ℝ',Z:'ℤ'})],['Gótica',alf(0x1D504,0x1D51E,0,{C:'ℭ',H:'ℌ',I:'ℑ',R:'ℜ',Z:'ℨ'})],['Gótica gruesa',alf(0x1D56C,0x1D586)],
['Cursiva con remates',alf(0x1D434,0x1D44E,0,{h:'ℎ'})],['Palo fino',alf(0x1D5A0,0x1D5BA,0x1D7E2)],['Ancha',c=>/[!-~]/.test(c)?cp(c.charCodeAt(0)+0xFEE0):c],['Círculos negros',c=>/[a-z]/i.test(c)?cp(0x1F150+c.toUpperCase().charCodeAt(0)-65):c],
['Cuadrados',c=>/[a-z]/i.test(c)?cp(0x1F130+c.toUpperCase().charCodeAt(0)-65):c],['Cuadrados negros',c=>/[a-z]/i.test(c)?cp(0x1F170+c.toUpperCase().charCodeAt(0)-65):c],['Pequeñas, arriba',mapa('abcdefghijklmnoprstuvwxyz0123456789','ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖʳˢᵗᵘᵛʷˣʸᶻ⁰¹²³⁴⁵⁶⁷⁸⁹')],['Del revés',ALREVES]];
const GRATIS=10, ADORNOS=['','✦ § ✦','→ § ←','· § ·','【 § 】','✿ § ✿','— § —','☼ § ☼'];
/* la tilde se separa de la letra para que la letra también cambie */
const pasa=(t,f,n)=>{ if(n==='Pequeñas, arriba') t=t.toLowerCase(); const r=[...t.normalize('NFD')].map(c=>/[\u0300-\u036f]/.test(c)?c:f(c)); return (n==='Del revés'?r.reverse():r).join('').normalize('NFC'); };
let sel=0, solo=null;
const texto=()=>$('#txt').value||'Pan de masa madre en Getafe';
function parte(f,n){ const t=texto(); if(!solo||!$('#txt').value) return pasa(t,f,n); return t.slice(0,solo[0])+pasa(t.slice(...solo),f,n)+t.slice(solo[1]); }
const pon=s=>{ const a=$('#adorno').value; return a&&K.pro?a.replace('§',()=>s):s; };
function pinta(){ const [n,f]=E[sel], s=pon(parte(f,n)); $('#bio').textContent=s; $('#cuenta').textContent=[...s].length+' de 150 caracteres. Las letras especiales suelen contar doble en algunas redes.'; $('#nombreE').textContent=n;
  $$('#estilos li').forEach((li,i)=>{ if(E[i]&&li.dataset.i){ $('span',li).textContent=+li.dataset.i>=GRATIS&&!K.pro?pasa('Muestra',E[i][1],E[i][0]):pon(parte(E[i][1],E[i][0])); li.classList.toggle('puesto',i===sel); } }); }
$('#estilos').append(...E.map(([n],i)=>{ const li=el('li'), b=el('button','mini-b','Copiar'); li.dataset.i=i; b.type='button'; b.setAttribute('aria-label','Copiar en '+n.toLowerCase()); if(i>=GRATIS) b.dataset.pro='«'+n+'» va en la versión completa, con otros once estilos y los adornos.'; b.addEventListener('click',()=>{ sel=i; pinta(); K.copia(pon(parte(E[i][1],n)),b); }); li.append(el('b','',n),el('span','',''),b); return li; }));
$('#adorno').append(...ADORNOS.map(a=>{ const o=el('option','',a?a.replace('§','tu texto'):'Sin adorno'); o.value=a; return o; }));
const marca=()=>{ const t=$('#txt'), a=t.selectionStart, b=t.selectionEnd; solo=b>a&&b-a<t.value.length?[a,b]:null; $('#que').textContent=solo?'Solo cambia «'+t.value.slice(...solo)+'».':'Selecciona una palabra para cambiar solo esa.'; pinta(); };
['input','select','keyup','mouseup','touchend'].forEach(v=>$('#txt').addEventListener(v,()=>setTimeout(marca))); $('#adorno').addEventListener('change',pinta);
$('#copiar').addEventListener('click',e=>K.copia($('#bio').textContent,e.currentTarget)); document.addEventListener('kpro',pinta); K.listo.then(pinta); K.marca(); mesa.hidden=false; marca();
})();
