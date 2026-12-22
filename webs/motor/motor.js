// Motor 3D de las webs de Kairea: una escena fija detrás de la página.
// Cada sección con data-f="formación" recoloca las piezas: saltan, caen y rebotan al hacer scroll.
// La marca (body[data-marca]) decide qué piezas hay y de qué color.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const lienzo = document.getElementById('escena');
const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');

const MARCO = /[?&]marco=1/.test(location.search);       // dentro del portfolio de Kairea: se ve, no se sale
/* Aparición de textos, menú y formularios: se vuelven a enlazar al cambiar de página */
const mira = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('ve'); mira.unobserve(e.target); } }), { threshold: 0.12 });
function enlazar() {
  if (MARCO) document.querySelectorAll('footer .fin a').forEach(x => x.replaceWith(x.textContent));
  document.querySelectorAll('.sube').forEach(e => mira.observe(e));
  const bm = document.getElementById('menu'), nav = document.getElementById('nav');
  if (bm && nav) bm.onclick = () => { const a = nav.classList.toggle('abierto'); bm.setAttribute('aria-expanded', a); };
  document.querySelectorAll('form[data-ok]').forEach(f => f.onsubmit = e => { e.preventDefault(); const p = f.querySelector('.ok'); if (p) p.textContent = f.dataset.ok; f.reset(); });
}
enlazar();

/* Paso entre páginas sin recargar: se cambia el contenido y las piezas vuelven a caer */
let aqui = location.href.split('#')[0], ocupado = false, alCambiar = () => {};
async function ir(url, guardar = true) {
  if (ocupado) return; ocupado = true;
  let h = null; try { const r = await fetch(url); if (r.ok) h = await r.text(); } catch (e) {}
  if (!h) { location.href = url; return; }
  const d = new DOMParser().parseFromString(h, 'text/html');
  d.querySelectorAll('[href],[src]').forEach(el => { for (const a of ['href', 'src']) { const v = el.getAttribute(a); if (v && !/^(#|[a-z]+:)/i.test(v)) el.setAttribute(a, new URL(v, url).href); } });
  document.body.style.transition = 'opacity .25s'; document.body.style.opacity = 0; await new Promise(r => setTimeout(r, 260));
  for (const sel of ['header', 'main', 'footer']) document.querySelector(sel).replaceWith(document.adoptNode(d.querySelector(sel)));
  document.title = d.title; aqui = url.split('#')[0];
  if (guardar && !MARCO) try { history.pushState({}, '', url); } catch (e) {}
  const ancla = url.split('#')[1], dest = ancla && document.getElementById(ancla);
  scrollTo({ top: dest ? dest.getBoundingClientRect().top + scrollY - 90 : 0, behavior: 'instant' });
  enlazar(); alCambiar(); document.body.style.opacity = 1; ocupado = false;
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]'); if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const u = new URL(a.getAttribute('href'), aqui);
  if (u.origin !== location.origin || !/\/webs\/[^/]+\/.*\.html$/.test(u.pathname) || !u.pathname.includes('/webs/' + document.body.dataset.marca + '/')) return;
  e.preventDefault();
  if (u.href.split('#')[0] === aqui) { const dest = u.hash && document.getElementById(u.hash.slice(1)); scrollTo({ top: dest ? dest.getBoundingClientRect().top + scrollY - 90 : 0, behavior: 'smooth' }); document.getElementById('nav')?.classList.remove('abierto'); return; }
  ir(u.href);
});
addEventListener('popstate', () => { if (location.href.split('#')[0] !== aqui) ir(location.href, false); });

/* ---------- Marcas: piezas y materiales ---------- */
const MARCAS = {
  'brasa-brava': { piezas: [['brasa', 16], ['llama', 7], ['sal', 9]] },
  'fierro': { piezas: [['disco', 14], ['barra', 4], ['pesa', 8]] },
  'casa-almendro': { piezas: [['almendra', 14], ['hoja', 10], ['sol', 3], ['arco', 4]] },
  'bigotudo': { piezas: [['ovillo', 12], ['caja', 6], ['cascabel', 8], ['pez', 5]] },
};
const marca = MARCAS[document.body.dataset.marca];

let renderer = null;
if (lienzo && marca && !QUIETO) { try { renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; } }
if (!renderer) document.documentElement.classList.add('sin3d'); else arrancar();

function arrancar() {
  const MOVIL = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOVIL ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !MOVIL; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const fondo = new THREE.Color(getComputedStyle(document.body).backgroundColor);
  scene.background = fondo.clone();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x3a2a22, 1.5));
  const sol = new THREE.DirectionalLight(0xffffff, 2.6); sol.position.set(5, 12, 9); sol.castShadow = !MOVIL;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11 }); sol.shadow.bias = -0.0004;
  scene.add(sol);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(80, 60), new THREE.ShadowMaterial({ opacity: 0.22 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const salida = t => 1 - Math.pow(1 - t, 3);
  const rebote = t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; };
  const azar = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
  const css = n => getComputedStyle(document.body).getPropertyValue(n).trim() || '#888';
  const C = { a: css('--c1'), b: css('--c2'), c: css('--c3'), d: css('--c4') };
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.02, ...o });
  const malla = (g, m) => { const x = new THREE.Mesh(g, m); x.castShadow = true; x.receiveShadow = true; return x; };

  /* Fábrica de piezas: cada una devuelve [objeto, radio aproximado] */
  const FAB = {
    brasa: i => { const g = new THREE.IcosahedronGeometry(0.46 + azar() * 0.2, 0); const m = malla(g, mat(i % 3 ? '#1a1310' : '#2a1711', { emissive: i % 3 ? '#F0260C' : '#ff7a1a', emissiveIntensity: 0.3, roughness: 0.9, flatShading: true })); m.userData.late = 1; return [m, 0.5]; },
    llama: i => [malla(new THREE.ConeGeometry(0.3, 1 + azar() * 0.5, 5), mat(i % 2 ? '#F0260C' : '#ff9a2e', { emissive: '#F0260C', emissiveIntensity: 0.5, flatShading: true })), 0.55],
    sal: () => [malla(new RoundedBoxGeometry(0.34, 0.34, 0.34, 2, 0.05), mat('#F5EAD8', { roughness: 0.3 })), 0.2],
    disco: i => { const r = [0.95, 0.78, 0.62][i % 3]; const g = new THREE.Group(); const col = [C.b, '#1b1c1b', '#f4f4f1'][i % 3];
      const d = malla(new THREE.CylinderGeometry(r, r, 0.24, 48), mat(col, { roughness: 0.6 })); const c = malla(new THREE.CylinderGeometry(r * 0.32, r * 0.32, 0.27, 32), mat('#8b8f93', { metalness: 0.8, roughness: 0.3 })); const h = malla(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 20), mat('#0b0c0b'));
      g.add(d, c, h); g.rotation.x = Math.PI / 2; const o = new THREE.Group(); o.add(g); return [o, r]; },
    barra: () => { const o = new THREE.Group(); const b = malla(new THREE.CylinderGeometry(0.07, 0.07, 4.2, 20), mat('#aeb3b7', { metalness: 0.9, roughness: 0.25 })); b.rotation.z = Math.PI / 2; o.add(b);
      [-1, 1].forEach(s => { const t = malla(new THREE.CylinderGeometry(0.12, 0.12, 0.9, 20), mat('#6d7276', { metalness: 0.9, roughness: 0.3 })); t.rotation.z = Math.PI / 2; t.position.x = s * 1.7; o.add(t); }); return [o, 0.14]; },
    pesa: i => { const o = new THREE.Group(); const b = malla(new THREE.SphereGeometry(0.42, 28, 20), mat(i % 2 ? '#1b1c1b' : C.b, { roughness: 0.55 })); const a = malla(new THREE.TorusGeometry(0.25, 0.07, 12, 28), mat('#1b1c1b')); a.position.y = 0.45; o.add(b, a); return [o, 0.42]; },
    almendra: i => { const m = malla(new THREE.SphereGeometry(0.4, 28, 20), mat(i % 3 ? '#c98f5a' : '#F7EEDD', { roughness: 0.65 })); m.scale.set(0.62, 1, 0.42); const o = new THREE.Group(); o.add(m); return [o, 0.4]; },
    hoja: i => { const m = malla(new THREE.SphereGeometry(0.55, 24, 16), mat(i % 2 ? '#2f6b5e' : '#1d5048', { roughness: 0.7 })); m.scale.set(0.42, 1, 0.08); const o = new THREE.Group(); o.add(m); return [o, 0.5]; },
    sol: () => [malla(new THREE.SphereGeometry(0.7, 36, 24), mat('#EA6A43', { emissive: '#EA6A43', emissiveIntensity: 0.25 })), 0.7],
    arco: () => { const o = new THREE.Group(); const a = malla(new THREE.TorusGeometry(0.75, 0.2, 16, 40, Math.PI), mat('#F7EEDD', { roughness: 0.8 })); a.position.y = 0.9;
      [-0.75, 0.75].forEach(x => { const p = malla(new THREE.CylinderGeometry(0.2, 0.2, 0.9, 20), mat('#F7EEDD', { roughness: 0.8 })); p.position.set(x, 0.45, 0); o.add(p); }); o.add(a); const w = new THREE.Group(); o.position.y = -0.8; w.add(o); return [w, 0.85]; },
    ovillo: i => { const col = [C.a, C.b, C.c, '#ffffff'][i % 4]; const o = new THREE.Group(); const r = 0.42 + azar() * 0.22; o.add(malla(new THREE.SphereGeometry(r, 28, 20), mat(col, { roughness: 0.95 })));
      for (let k = 0; k < 3; k++) { const t = malla(new THREE.TorusGeometry(r * 1.005, 0.025, 8, 40), mat(col, { roughness: 1 })); t.rotation.set(azar() * 3, azar() * 3, 0); t.material.color.offsetHSL(0, 0, -0.08); o.add(t); } return [o, r]; },
    caja: () => { const s = 0.75 + azar() * 0.35; return [malla(new RoundedBoxGeometry(s, s * 0.8, s, 2, 0.03), mat('#c9a070', { roughness: 0.9 })), s * 0.45]; },
    cascabel: () => [malla(new THREE.SphereGeometry(0.2, 24, 16), mat('#f2c14e', { metalness: 0.85, roughness: 0.25 })), 0.2],
    pez: i => { const o = new THREE.Group(); const c = malla(new THREE.SphereGeometry(0.32, 24, 16), mat(i % 2 ? C.b : '#7fd0c4')); c.scale.set(1.5, 0.8, 0.5); const t = malla(new THREE.ConeGeometry(0.24, 0.4, 3), c.material); t.rotation.z = Math.PI / 2; t.position.x = 0.6; o.add(c, t); return [o, 0.3]; },
  };

  const grupo = new THREE.Group(); scene.add(grupo);
  const P = [];
  marca.piezas.forEach(([tipo, n]) => { const total = MOVIL ? Math.ceil(n * 0.7) : n; for (let i = 0; i < total; i++) { const [o, r] = FAB[tipo](i); grupo.add(o); P.push({ o, r, tipo, d: azar(), g: new THREE.Vector3(azar() * 6 - 3, azar() * 6 - 3, azar() * 6 - 3), a: new THREE.Vector3(), b: new THREE.Vector3(), ra: new THREE.Euler(), rb: new THREE.Euler(), emp: new THREE.Vector3() }); } });
  P.sort((x, y) => x.d - y.d); const N = P.length;

  /* ---------- Formaciones: dónde se posa cada pieza ---------- */
  const R = (i, k = 1) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const F = {
    monton: (i, p) => { const capa = Math.floor(Math.sqrt(i * 0.9)); const a = i * 2.4, rad = Math.max(0, 2.6 - capa * 0.42) * Math.sqrt(R(i)); return [[Math.cos(a) * rad, p.r + capa * 0.52 * (0.6 + p.r), Math.sin(a) * rad * 0.7], [R(i, 2) * 6, R(i, 3) * 6, R(i, 4) * 6]]; },
    anillo: (i, p) => { const a = i / N * Math.PI * 2; return [[Math.cos(a) * 2.7, 3.1 + Math.sin(a) * 2.7, R(i) * 0.6 - 0.3], [0, 0, a + Math.PI / 2]]; },
    rejilla: (i, p) => { const c = Math.ceil(Math.sqrt(N * 1.3)), f = Math.ceil(N / c); return [[(i % c - (c - 1) / 2) * 0.98, 0.9 + (f - 1 - Math.floor(i / c)) * 1.05, 0], [0, 0, 0]]; },
    fila: (i, p) => [[(i - (N - 1) / 2) * (6.4 / N) * 1.15, p.r, (i % 2) * 0.9 - 0.45], [0, R(i) * 1, 0]],
    espiral: (i, p) => { const a = i * 0.62; return [[Math.cos(a) * 1.7, 0.6 + i * (5.6 / N), Math.sin(a) * 1.7], [a, a, 0]]; },
    arco: (i, p) => { const u = i / (N - 1) * 2 - 1; return [[u * 3.3, 1.3 + u * u * 2.6, -Math.abs(u) * 0.4], [0, 0, u * 0.8]]; },
    nube: (i, p) => [[(R(i) - 0.5) * 6.4, 1.2 + R(i, 2) * 4.6, (R(i, 3) - 0.5) * 3], [R(i, 4) * 6, R(i, 5) * 6, R(i, 6) * 6]],
    torres: (i, p) => { const col = i % 5, piso = Math.floor(i / 5); return [[(col - 2) * 1.35, p.r + piso * (p.r * 1.25 + 0.3), (col % 2) * 0.7 - 0.35], [0, piso * 0.5, 0]]; },
    suelo: (i, p) => [[(R(i) - 0.5) * 9, p.r, (R(i, 2) - 0.5) * 4.5], [R(i, 3) * 6, R(i, 4) * 6, R(i, 5) * 6]],
  };
  const flotan = { anillo: 1, espiral: 1, arco: 1, nube: 1, rejilla: 1 };

  /* ---------- Secciones ---------- */
  let secs = [], macizas = [];
  const colorDe = el => new THREE.Color(el.dataset.fondo || getComputedStyle(el).getPropertyValue('--fondo').trim() || fondo);
  function medir() {
    secs = [...document.querySelectorAll('[data-f]')].map(el => { const r = el.getBoundingClientRect(); return { el, c: r.top + scrollY + r.height / 2, f: F[el.dataset.f] ? el.dataset.f : 'monton', lado: el.dataset.lado === 'izq' ? -1 : el.dataset.lado === 'centro' ? 0 : 1, col: colorDe(el) }; });
    const tope = document.documentElement.scrollHeight - innerHeight / 2;      // la primera y la última sección se alcanzan aunque sean cortas
    secs.forEach((s, i) => { s.c = Math.min(s.c, tope - (secs.length - 1 - i)); if (!i) s.c = Math.max(s.c, innerHeight / 2); });
    macizas = [...document.querySelectorAll('.lleno')];
  }
  function talla() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); medir(); }
  addEventListener('resize', talla);
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  addEventListener('pointermove', e => { raton.x = e.clientX / innerWidth * 2 - 1; raton.y = e.clientY / innerHeight * 2 - 1; });

  /* Piezas que suelta quien visita al tocar el fondo */
  const sueltas = [];
  addEventListener('click', e => {
    if (e.target.closest('a,button,input,textarea,select,label,summary,.lleno,header,footer')) return;
    const tipos = marca.piezas.map(p => p[0]);
    for (let k = 0; k < 2; k++) { const [o, r] = FAB[tipos[Math.floor(azar() * tipos.length)]](Math.floor(azar() * 9)); const x = (e.clientX / innerWidth * 2 - 1) * 5.5 * camera.aspect / 1.6 - grupo.position.x;
      o.position.set(x + azar() - 0.5, 9 + azar() * 2, 1 + azar() * 2); grupo.add(o); sueltas.push({ o, r, v: new THREE.Vector3(azar() - 0.5, 0, azar() - 0.5), w: new THREE.Vector3(azar() * 6 - 3, azar() * 6 - 3, azar() * 6 - 3) }); }
    while (sueltas.length > 24) { const v = sueltas.shift(); grupo.remove(v.o); }
  });

  let actual = -1, tiempo = 0, antes = performance.now(), ladoS = 1, vel = 0, ultY = scrollY;
  const va = new THREE.Vector3(), colS = fondo.clone();
  function poner(k, quien) { const s = secs[k]; P.forEach((p, i) => { const [pos, rot] = F[s.f](i, p); p[quien].set(...pos); p['r' + quien].set(...rot); }); }

  function bucle(ahora) {
    requestAnimationFrame(bucle);
    const dt = Math.min(0.05, (ahora - antes) / 1000); antes = ahora; tiempo += dt;
    if (!secs.length) return;
    if (macizas.some(e => { const b = e.getBoundingClientRect(); return b.top <= 0 && b.bottom >= innerHeight; })) return;
    vel = lerp(vel, (scrollY - ultY) / Math.max(dt, 0.001) / innerHeight, 0.15); ultY = scrollY;

    const centro = scrollY + innerHeight / 2;
    let k = 0; while (k < secs.length - 2 && centro > secs[k + 1].c) k++;
    const A = secs[k], B = secs[Math.min(k + 1, secs.length - 1)];
    const t = A === B ? 0 : clamp((centro - A.c) / (B.c - A.c) * 1.5 - 0.25);
    if (k !== actual) { actual = k; poner(k, 'a'); poner(Math.min(k + 1, secs.length - 1), 'b'); }

    const estrecho = camera.aspect < 1;
    ladoS = lerp(ladoS, lerp(A.lado, B.lado, t), Math.min(1, dt * 4));
    grupo.position.x = estrecho ? 0 : ladoS * Math.min(3.6, camera.aspect * 2.1);
    const ck = estrecho ? 0 : 1 - Math.min(1, Math.abs(ladoS));        // secciones centradas: el montón sube y se aparta del texto
    grupo.scale.setScalar(estrecho ? 0.62 : 1 - 0.34 * ck);
    grupo.position.y = estrecho ? 3.4 : 4.4 * ck;
    raton.sx = lerp(raton.sx, raton.x, Math.min(1, dt * 3)); raton.sy = lerp(raton.sy, raton.y, Math.min(1, dt * 3));
    grupo.rotation.y = raton.sx * 0.28 + Math.sin(tiempo * 0.3) * 0.05;
    camera.position.set(0, 3.4 - raton.sy * 0.5, 15.5); camera.lookAt(0, 3, 0);
    colS.copy(A.col).lerp(B.col, t); scene.background.lerp(colS, Math.min(1, dt * 6));
    suelo.position.y = grupo.position.y;

    const fa = flotan[A.f] ? 1 : 0, fb = flotan[B.f] ? 1 : 0, flota = lerp(fa, fb, t);
    P.forEach((p, i) => {
      const entrada = clamp((tiempo - 0.25 - p.d * 1.1) / 1.1);            // caída inicial al abrir la página
      const ti = clamp((t - p.d * 0.42) / 0.58);
      const apice = Math.max(p.a.y, p.b.y) + 2.2 + p.d * 2.4;
      let y;
      if (ti <= 0) y = p.a.y; else if (ti < 0.32) y = lerp(p.a.y, apice, salida(ti / 0.32)); else y = lerp(apice, p.b.y, rebote((ti - 0.32) / 0.68));
      const s = salida(ti);
      va.set(lerp(p.a.x, p.b.x, s), y, lerp(p.a.z, p.b.z, s));
      va.y += (1 - rebote(entrada)) * 16;
      va.y += Math.sin(tiempo * 1.1 + i) * 0.1 * flota;
      p.emp.multiplyScalar(1 - Math.min(1, dt * 3));
      p.o.position.copy(va).add(p.emp);
      const enAire = Math.sin(Math.PI * ti) + (1 - entrada);
      p.o.rotation.set(lerp(p.ra.x, p.rb.x, s) + p.g.x * enAire, lerp(p.ra.y, p.rb.y, s) + p.g.y * enAire + tiempo * 0.25 * flota, lerp(p.ra.z, p.rb.z, s) + p.g.z * enAire);
      if (p.o.userData.late) p.o.material.emissiveIntensity = 0.28 + Math.sin(tiempo * 3 + i) * 0.2 + Math.min(1, Math.abs(vel)) * 0.5;
    });
    sueltas.forEach(m => { m.v.y -= 22 * dt; m.o.position.addScaledVector(m.v, dt); if (m.o.position.y < m.r) { m.o.position.y = m.r; m.v.y = Math.abs(m.v.y) > 1.2 ? -m.v.y * 0.48 : 0; m.v.x *= 0.86; m.v.z *= 0.86; m.w.multiplyScalar(0.8); } m.o.rotation.x += m.w.x * dt; m.o.rotation.y += m.w.y * dt; m.o.rotation.z += m.w.z * dt; });
    renderer.render(scene, camera);
  }
  alCambiar = () => { medir(); actual = -1; tiempo = 0; };
  talla(); if (document.fonts) document.fonts.ready.then(medir); addEventListener('load', medir);
  lienzo.classList.add('lista'); requestAnimationFrame(bucle);
}
