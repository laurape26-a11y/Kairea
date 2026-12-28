// Kairea · cabeceras con piezas que caen, se amontonan y saltan al hacer scroll.
// La página dice qué piezas quiere con data-piezas en .hero3.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as CANNON from 'cannon-es';

const hero = document.querySelector('.hero3[data-piezas]');
const zona = hero && hero.querySelector('.hero3-caja');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let renderer = null;
if (zona && !quieto) { try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { renderer = null; } }
if (renderer) Promise.race([Promise.all([document.fonts.load('600 80px Fraunces'), document.fonts.load('600 40px Inter')]), new Promise(r => setTimeout(r, 1500))]).then(arrancar, arrancar);

function arrancar() {
  const MOVIL = matchMedia('(max-width: 860px), (pointer: coarse)').matches;
  const INT = document.documentElement.classList.contains('int');
  const C = { ink: '#1C1512', terra: '#C1502E', ambar: '#E8A94C', crema: '#F5EFE6', blanco: '#FFFBF5', oscuro: '#8A3519' };
  const lienzo = renderer.domElement; lienzo.setAttribute('aria-hidden', 'true'); zona.append(lienzo);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOVIL ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(28, 1, .1, 60);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6b4a3a, 1.9));
  const sol = new THREE.DirectionalLight(0xffffff, 2.5); sol.position.set(-4, 11, 7); sol.castShadow = true;
  sol.shadow.mapSize.set(MOVIL ? 1024 : 2048, MOVIL ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 9, bottom: -4 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .03;
  scene.add(sol);
  const piso = new THREE.Mesh(new THREE.PlaneGeometry(40, 20), new THREE.ShadowMaterial({ opacity: .26 })); piso.rotation.x = -Math.PI / 2; piso.receiveShadow = true; scene.add(piso);

  /* ---- física ---- */
  const mundo = new CANNON.World({ gravity: new CANNON.Vec3(0, -20, 0) });
  mundo.allowSleep = true; mundo.solver.iterations = 12; mundo.defaultContactMaterial.friction = .35; mundo.defaultContactMaterial.restitution = .28;
  const pared = (x, y, z, ex, ey, ez) => { const b = new CANNON.Body({ mass: 0, shape: new CANNON.Plane() }); b.position.set(x, y, z); b.quaternion.setFromEuler(ex, ey, ez); mundo.addBody(b); return b; };
  pared(0, 0, 0, -Math.PI / 2, 0, 0); const estrecho = /webs|redes|trabajos|precios|equipo|plataformas/.test(hero.dataset.piezas), FZ = estrecho ? [-.72, .78] : [-1.3, 1.5]; // con poco fondo las piezas planas se quedan de pie
  pared(0, 0, FZ[0], 0, 0, 0); pared(0, 0, FZ[1], 0, Math.PI, 0);
  const izq = pared(-4, 0, 0, 0, Math.PI / 2, 0), der = pared(4, 0, 0, 0, -Math.PI / 2, 0);
  const dedo = new CANNON.Body({ type: CANNON.Body.KINEMATIC, shape: new CANNON.Sphere(.55) }); dedo.position.set(0, -20, 0); mundo.addBody(dedo);

  /* ---- fábrica de piezas ---- */
  const azar = (a = 0, b = 1) => a + Math.random() * (b - a);
  const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .5, ...o });
  const caja = (w, h, d, r = .08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, d / 2.1));
  const L = new THREE.TextureLoader(), memo = {};
  const foto = (url, asp) => memo[url + asp] ||= L.load(url, t => { const a = t.image.width / t.image.height; if (a > asp) { t.repeat.set(asp / a, 1); t.offset.set((1 - asp / a) / 2, 0); } else { t.repeat.set(1, a / asp); t.offset.set(0, (1 - a / asp) / 2); } t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; despierta(); });
  const pintado = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const cajaF = (w, h, d) => new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2));
  const cara = (map, lado, w, h, d, r) => { const l = mat(lado), f = new THREE.MeshStandardMaterial({ map, roughness: .55 }); return [new THREE.Mesh(caja(w, h, d, r), [l, l, l, l, f, f]), cajaF(w, h, d), w * h * d]; };
  const letra = (t, fondo, tinta, s = 1.05) => { const m = new THREE.MeshStandardMaterial({ roughness: .5, map: pintado(256, 256, (g, w) => { g.fillStyle = fondo; g.fillRect(0, 0, w, w); g.fillStyle = tinta; g.font = '600 ' + (t.length > 1 ? 120 : 190) + 'px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, w / 2 + 12); }) }); return [new THREE.Mesh(caja(s, s, s, .14), m), cajaF(s, s, s), s ** 3]; };
  const moneda = (t, fondo, tinta, r = .66, d = .2) => { const tapa = new THREE.MeshStandardMaterial({ roughness: .35, metalness: .1, map: pintado(256, 256, (g, w) => { g.fillStyle = fondo; g.fillRect(0, 0, w, w); g.strokeStyle = tinta; g.lineWidth = 9; g.beginPath(); g.arc(w / 2, w / 2, 106, 0, 7); g.stroke(); g.fillStyle = tinta; g.font = '600 140px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, w / 2 + 8); }) }); return [new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 48), [mat(tinta), tapa, tapa]), new CANNON.Cylinder(r, r, d, 16), r * r * 3 * d]; };
  const disco = (url, color, r = .85) => { const t = foto(url, 1), c = new THREE.MeshStandardMaterial({ map: t, roughness: .55 }); return [new THREE.Mesh(new THREE.CylinderGeometry(r, r, .26, 48), [mat(color), c, c]), new CANNON.Cylinder(r, r, .26, 16), r * r * .8]; };
  const forma = (f, color, w, h, d = .3) => { const s = new THREE.Shape(); f(s); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 3, curveSegments: 20 }); g.center(); return [new THREE.Mesh(g, mat(color)), cajaF(w, h, d + .08), w * h * d]; };
  const globo = color => forma(s => { s.moveTo(-.55, .45); s.lineTo(.55, .45); s.quadraticCurveTo(.8, .45, .8, .2); s.lineTo(.8, -.15); s.quadraticCurveTo(.8, -.4, .55, -.4); s.lineTo(-.15, -.4); s.lineTo(-.5, -.72); s.lineTo(-.45, -.4); s.lineTo(-.55, -.4); s.quadraticCurveTo(-.8, -.4, -.8, -.15); s.lineTo(-.8, .2); s.quadraticCurveTo(-.8, .45, -.55, .45); }, color, 1.6, 1.1);
  const corazon = color => forma(s => { s.moveTo(0, -.6); s.bezierCurveTo(-1.1, .05, -.75, .75, -.3, .6); s.bezierCurveTo(-.1, .55, 0, .35, 0, .3); s.bezierCurveTo(0, .35, .1, .55, .3, .6); s.bezierCurveTo(.75, .75, 1.1, .05, 0, -.6); }, color, 1.3, 1.1);
  const chincheta = color => { const o = new THREE.Group(), m = mat(color), b = new THREE.Mesh(new THREE.SphereGeometry(.5, 32, 24), m), p = new THREE.Mesh(new THREE.ConeGeometry(.42, .85, 32), m), c = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), mat(C.crema)); b.position.y = .35; p.position.y = -.25; p.rotation.x = Math.PI; c.position.set(0, .38, .36); o.add(b, p, c); return [o, cajaF(.85, 1.5, .85), .6]; };
  const lupa = color => { const o = new THREE.Group(), a = new THREE.Mesh(new THREE.TorusGeometry(.5, .11, 16, 40), mat(color)), v = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .05, 32), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .35, roughness: .1 })), m = new THREE.Mesh(new THREE.CylinderGeometry(.11, .11, .85, 20), mat(C.crema)); a.position.y = v.position.y = .4; v.rotation.x = Math.PI / 2; m.position.y = -.55; o.add(a, v, m); return [o, cajaF(1.2, 1.95, .24), .5]; };
  const ventana = url => { const w = 1.9, h = 1.32, d = .16; const p = cara(foto(url, w / h), C.ink, w, h, d, .07); const b = new THREE.Mesh(caja(w + .02, .2, d + .03, .06), mat(C.ink)); b.position.y = h / 2 - .02; [C.terra, C.ambar, C.crema].forEach((c, i) => { const s = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 10), mat(c)); s.position.set(-w / 2 + .14 + i * .12, h / 2 - .02, d / 2 + .02); p[0].add(s); }); p[0].add(b); return p; };
  const post = url => cara(foto(url, .8), C.blanco, 1.08, 1.35, .14, .06);
  const movil = url => cara(foto(url, .56), C.ink, .98, 1.74, .16, .08);
  const ficha = (f, lado) => cara(pintado(320, 240, f), lado, 1.6, 1.2, .24, .1);
  const grafica = () => ficha((g, w, h) => { g.fillStyle = C.crema; g.fillRect(0, 0, w, h); [60, 95, 80, 130, 165].forEach((a, i) => { g.fillStyle = i === 4 ? C.terra : C.ink; g.fillRect(36 + i * 52, h - 30 - a, 34, a); }); }, C.crema);
  const agenda = () => ficha((g, w, h) => { g.fillStyle = C.blanco; g.fillRect(0, 0, w, h); g.fillStyle = C.ink; g.fillRect(0, 0, w, 44); for (let i = 0; i < 15; i++) { g.fillStyle = [3, 7, 11].includes(i) ? C.terra : i === 9 ? C.ambar : '#e6dccd'; g.fillRect(20 + i % 5 * 58, 60 + Math.floor(i / 5) * 58, 48, 48); } }, C.ink);
  const visto = () => ficha((g, w, h) => { g.fillStyle = C.ink; g.fillRect(0, 0, w, h); g.strokeStyle = C.ambar; g.lineWidth = 16; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(34, 118); g.lineTo(58, 142); g.lineTo(98, 94); g.stroke(); g.fillStyle = C.crema; g.font = '600 38px Inter, sans-serif'; g.textBaseline = 'middle'; g.fillText('Aprobado', 122, 120); }, C.ink);
  const palanca = () => { const o = new THREE.Group(), b = new THREE.Mesh(new THREE.CapsuleGeometry(.36, .7, 8, 24), mat(C.ambar)), s = new THREE.Mesh(new THREE.SphereGeometry(.33, 28, 20), mat(C.blanco)); b.rotation.z = Math.PI / 2; s.position.set(.35, 0, .14); o.add(b, s); return [o, cajaF(1.42, .72, .72), .7]; };
  const im = x => 'img/' + x + '.webp';
  const W = ['carmin-web-portada', 'guateque-web-portada', 'mesa-larga-web-portada', 'vereda-web-portada', 'casa-almendro-web-portada', 'bigotudo-web-portada', 'brasa-brava-web-portada', 'fierro-web-portada'].map(im);
  const R = ['melena', 'vereda', 'casa-almendro', 'guateque', 'bigotudo', 'savia', 'colmillo', 'fierro'].map(x => im(x + '-redes-portada'));
  const V = ['vereda', 'fierro', 'bigotudo', 'brasa-brava'].map(x => im(x + '-reel-portada'));
  const din = INT ? '$' : '€';
  const JUEGOS = {
    webs: () => [...W.map(u => () => ventana(u)), () => letra('</>', C.ambar, C.ink), () => letra('Aa', C.crema, C.ink), () => palanca(), () => letra('#', C.ink, C.crema, .8)],
    redes: () => [...R.map(u => () => post(u)), ...V.slice(0, 2).map(u => () => movil(u)), () => corazon(C.ambar), () => corazon(C.ink), () => globo(C.crema), () => globo(C.ambar), () => letra('@', C.ink, C.crema, .95)],
    seo: () => [...'SEOBLOG'].map((l, i) => () => letra(l, [C.terra, C.ambar, C.crema][i % 3], i % 3 ? C.ink : C.crema, 1.12)).concat([() => lupa(C.ambar), () => lupa(C.terra), () => chincheta(C.terra), () => chincheta(C.ambar), () => letra('1', C.crema, C.terra, .9), () => grafica()]),
    plataformas: () => [grafica, agenda, visto, palanca, agenda, grafica, () => letra('✓', C.terra, C.crema, .95), palanca, visto, () => letra('IA', C.ink, C.ambar, 1.05), () => letra('+', C.crema, C.terra, .85)],
    servicios: () => [() => ventana(W[1]), () => post(R[0]), () => letra('S', C.terra, C.crema), () => letra('E', C.crema, C.ink), () => letra('O', C.ink, C.ambar), agenda, () => ventana(W[3]), () => post(R[2]), visto, () => corazon(C.terra), () => chincheta(C.terra), () => post(R[4]), grafica],
    trabajos: () => [...W.slice(0, 5).map(u => () => ventana(u)), ...R.slice(0, 5).map(u => () => post(u)), ...V.slice(0, 3).map(u => () => movil(u))],
    precios: () => [154, 220, 590, 133, 950, 1290].map((n, i) => () => cara(pintado(320, 200, (g, w, h) => { g.fillStyle = [C.crema, C.ambar, C.ink][i % 3]; g.fillRect(0, 0, w, h); g.fillStyle = i % 3 === 2 ? C.crema : C.ink; g.font = '600 ' + (INT ? 84 : 98) + 'px Fraunces, Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(INT ? '$' + n : n + ' €', w / 2, h / 2 + 6); }), [C.crema, C.ambar, C.ink][i % 3], 1.75, 1.1, .2, .1)).concat(Array.from({ length: 10 }, (_, i) => () => moneda(din, i % 2 ? C.ambar : C.crema, i % 2 ? C.ink : C.terra, i % 3 ? .6 : .74))),
    equipo: () => ['silvia', 'marta', 'toni', 'pilar', 'nuria', 'sebas'].map((n, i) => () => disco('img/cara-' + n + '.webp', i % 2 ? C.ambar : C.terra, .98)).concat([...'KAIREA'].map((l, i) => () => letra(l, [C.ink, C.terra, C.ambar][i % 3], i % 3 === 2 ? C.ink : C.crema, .86))),
    dudas: () => Array.from({ length: 13 }, (_, i) => () => letra(['?', '?', '¿', '?', '!'][i % 5], [C.terra, C.ambar, C.ink][i % 3], i % 3 === 1 ? C.ink : C.crema, [.8, 1.05, 1.3][i % 3])),
    contacto: () => [() => globo(C.crema), () => globo(C.ambar), () => letra('@', C.ink, C.crema, 1.1), () => globo(C.ink), () => corazon(C.ambar), () => globo(C.crema), () => letra('!', C.ambar, C.ink, .95), () => globo(C.ambar), () => letra('¿', C.crema, C.terra, .9), () => globo(C.ink), () => letra('?', C.crema, C.terra, .9)],
  };

  const juego = (JUEGOS[hero.dataset.piezas] || JUEGOS.servicios)(), P = [];
  let mitad = 3.6, techo = 8, vivo = false, dormido = 0;
  const despierta = () => { dormido = 0; };
  function suelta(f, x, y) {
    const [o, s, m] = f(); o.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
    const canto = s instanceof CANNON.Cylinder;
    const b = new CANNON.Body({ mass: Math.max(.3, m * 1.2), shape: s, linearDamping: .06, angularDamping: .12, sleepSpeedLimit: .25, sleepTimeLimit: .6 });
    b.position.set(x ?? azar(-mitad + 1, mitad - 1), y ?? techo, estrecho ? azar(-.1, .2) : azar(-.5, .6)); b.quaternion.setFromEuler(canto ? Math.PI / 2 + azar(-.1, .1) : azar(-.2, .2), azar(-.3, .3), azar(-.7, .7)); b.angularVelocity.set(azar(-1, 1), azar(-1, 1), azar(-3, 3)); b.velocity.y = -3;
    mundo.addBody(b); scene.add(o); P.push({ o, b }); despierta();
    if (P.length > juego.length + 8) { const v = P.shift(); mundo.removeBody(v.b); scene.remove(v.o); }
  }
  function talla() {
    const w = zona.clientWidth, h = zona.clientHeight; if (!w || !h) return; renderer.setSize(w, h, false); camera.aspect = w / h;
    const d = Math.max(11.6, 10.6 / Math.max(.55, camera.aspect)) * (MOVIL && camera.aspect > 1 ? .82 : 1), alto = Math.tan(14 * Math.PI / 180) * d;
    camera.position.set(0, alto * .95 + 1.2, d); camera.lookAt(0, alto * .86, 0); camera.updateProjectionMatrix();
    mitad = alto * camera.aspect * .93; techo = alto * 2 + 2.4; izq.position.x = -mitad; der.position.x = mitad; P.forEach(p => { p.b.position.x = Math.max(-mitad + .6, Math.min(mitad - .6, p.b.position.x)); p.b.wakeUp(); }); despierta();
  }
  talla(); new ResizeObserver(talla).observe(zona);

  /* ---- quien visita ---- */
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 0, 1), -.3), pt = new THREE.Vector3(), v2 = new THREE.Vector2(); let quitar;
  const donde = e => { const r = lienzo.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(v2, camera); return ray.ray.intersectPlane(plano, pt); };
  zona.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !donde(e)) return; const lejos = dedo.position.y < -10; if (lejos) dedo.position.set(pt.x, Math.max(.6, pt.y), .3); dedo.velocity.set((pt.x - dedo.position.x) * 14, (Math.max(.6, pt.y) - dedo.position.y) * 14, 0); P.forEach(p => { if (p.b.position.distanceTo(dedo.position) < 2.2) p.b.wakeUp(); }); despierta(); clearTimeout(quitar); quitar = setTimeout(() => { dedo.velocity.set(0, 0, 0); dedo.position.set(0, -20, 0); }, 160); });
  zona.addEventListener('pointerleave', () => { dedo.velocity.set(0, 0, 0); dedo.position.set(0, -20, 0); });
  zona.addEventListener('click', e => { if (!donde(e)) return; P.forEach(p => { const dx = p.b.position.x - pt.x, dy = p.b.position.y - pt.y, d = Math.hypot(dx, dy); if (d < 2.4) { p.b.wakeUp(); p.b.velocity.x += dx * 2.4; p.b.velocity.y += (2.4 - d) * 4.6; p.b.angularVelocity.set(azar(-6, 6), azar(-6, 6), azar(-6, 6)); } }); suelta(juego[Math.floor(Math.random() * juego.length)], Math.max(-mitad + .8, Math.min(mitad - .8, pt.x))); });
  let y0 = scrollY;
  addEventListener('scroll', () => { const d = scrollY - y0; y0 = scrollY; if (!vivo) return; const k = Math.min(1, Math.abs(d) / 90); if (k < .12) return; P.forEach(p => { if (p.b.position.y < techo * .55 && Math.random() < .5) { p.b.wakeUp(); p.b.velocity.y += k * azar(1.6, 4.4); p.b.angularVelocity.x += azar(-3, 3) * k; p.b.angularVelocity.z += azar(-3, 3) * k; } }); despierta(); }, { passive: true });

  let antes = 0, i = 0, prox = 0;
  function paso(t) {
    if (!vivo) return; requestAnimationFrame(paso);
    const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
    if (i < juego.length && t > prox) { suelta(juego[i++]); prox = t + 105; }
    if (dormido > 40) return;
    mundo.step(1 / 60, dt, 3);
    P.forEach(({ o, b }) => { o.position.copy(b.position); o.quaternion.copy(b.quaternion); if (b.position.y < -3) { b.position.set(0, techo, 0); b.velocity.setZero(); } });
    dormido = i >= juego.length && P.every(p => p.b.sleepState === CANNON.Body.SLEEPING) ? dormido + 1 : 0;
    renderer.render(scene, camera); if (!hero.classList.contains('listo') && i > 3) hero.classList.add('listo');
  }
  new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v && !vivo) { vivo = true; antes = performance.now(); requestAnimationFrame(paso); } else if (!v) vivo = false; }).observe(zona);
}
