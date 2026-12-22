// Kairea · Taller 3D: escena que se monta con el scroll.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const sec = document.getElementById('taller');
const lienzo = document.getElementById('tallerLienzo');
const caps = sec ? [...sec.querySelectorAll('.tcap')] : [];
const riel = sec ? [...sec.querySelectorAll('.taller-riel button')] : [];
const pista = sec ? sec.querySelector('.taller-pista') : null;

const plano = () => { if (sec) sec.classList.add('plano'); };

if (!sec || !lienzo || matchMedia('(prefers-reduced-motion: reduce)').matches) plano();
else {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { renderer = null; }
  if (!renderer) plano(); else iniciar(renderer);
}

function iniciar(renderer) {
  const MOVIL = matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  const C = { ink: 0x1C1512, deep: 0x100C0A, terra: 0xC1502E, ambar: 0xE8A94C, crema: 0xF5EFE6, crema2: 0xE9DFD0, gris: 0x2B211C };

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, MOVIL ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = !MOVIL;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(C.ink);
  scene.fog = new THREE.Fog(C.ink, 90, 240);

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 400);

  // Luz
  scene.add(new THREE.HemisphereLight(0xfff3e4, 0x2a1a12, 1.35));
  const sol = new THREE.DirectionalLight(0xffffff, 2.4);
  sol.position.set(8, 18, 12);
  sol.castShadow = !MOVIL;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.camera.left = -18; sol.shadow.camera.right = 18;
  sol.shadow.camera.top = 18; sol.shadow.camera.bottom = -18;
  sol.shadow.bias = -0.0004;
  scene.add(sol, sol.target);
  const calida = new THREE.PointLight(0xE8A94C, 30, 40, 2);
  calida.position.set(-6, 6, 8);
  scene.add(calida);

  // Suelo: retícula de maquetación
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(500, 300), new THREE.ShadowMaterial({ opacity: 0.38 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; scene.add(suelo);
  const reticula = new THREE.GridHelper(500, 250, 0xF5EFE6, 0xF5EFE6);
  reticula.material.transparent = true; reticula.material.opacity = 0.06; reticula.position.y = 0.002;
  scene.add(reticula);

  // Utilidades
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const tramo = (p, a, b) => clamp((p - a) / (b - a));
  const lerp = (a, b, t) => a + (b - a) * t;
  const suave = t => t * t * (3 - 2 * t);
  const salida = t => 1 - Math.pow(1 - t, 3);
  const vaiven = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const rebote = t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
    return n * (t -= 2.625 / d) * t + 0.984375;
  };
  const azar = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(20261221);
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.02, ...extra });
  const caja = (w, h, d, r = 0.08) => new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2, h / 2, d / 2));
  const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const interactivos = [];
  const tocable = m => { m.userData.empuje = new THREE.Vector3(); m.userData.giro = 0; interactivos.push(m); return m; };

  const cargador = new THREE.TextureLoader();
  const textura = (url, aspecto) => {
    const t = cargador.load(url, tx => {
      const img = tx.image; const a = img.width / img.height;
      if (a > aspecto) { tx.repeat.set(aspecto / a, 1); tx.offset.set((1 - aspecto / a) / 2, 0); }
      else { tx.repeat.set(1, a / aspecto); tx.offset.set(0, (1 - a / aspecto) / 2); }
      tx.needsUpdate = true;
    });
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };
  const lienzoTexto = (w, h, pinta) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    pinta(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    return t;
  };

  /* ---------- 01 · WEBS: los bloques caen dentro del navegador ---------- */
  const web = new THREE.Group(); scene.add(web);
  const panel = sombra(new THREE.Mesh(caja(12.4, 8, 0.3, 0.25), mat(C.crema)));
  panel.position.set(0, 4.4, 0); web.add(panel);
  const barra = new THREE.Mesh(caja(12.4, 0.7, 0.34, 0.2), mat(C.gris));
  barra.position.set(0, 8.05, 0); web.add(barra);
  [C.terra, C.ambar, C.crema].forEach((c, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 24), mat(c));
    b.rotation.x = Math.PI / 2; b.position.set(-5.7 + i * 0.42, 8.05, 0.2); web.add(b);
  });
  const url = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 0.4), new THREE.MeshBasicMaterial({
    map: lienzoTexto(840, 80, (g, w, h) => {
      g.fillStyle = '#3a2d26'; g.beginPath(); g.roundRect(0, 0, w, h, 40); g.fill();
      g.fillStyle = '#F5EFE6'; g.font = '500 40px Inter, sans-serif'; g.textBaseline = 'middle'; g.fillText('kaireaestudio.com', 36, h / 2 + 2);
    }), transparent: true, toneMapped: false
  }));
  url.position.set(0, 8.05, 0.19); web.add(url);

  const huecos = [
    { w: 11.6, h: 0.55, x: 0, y: 7.15, c: C.gris },
    { w: 6.6, h: 3.4, x: -2.35, y: 4.95, c: C.terra },
    { w: 4.3, h: 3.4, x: 3.45, y: 4.95, img: 'img/melena-redes-portada.webp' },
    { w: 4.2, h: 0.42, x: -2.95, y: 5.85, c: C.crema, z: 0.55 },
    { w: 3.1, h: 0.42, x: -3.5, y: 5.2, c: C.crema, z: 0.55 },
    { w: 1.9, h: 0.55, x: -4.0, y: 4.0, c: C.ambar, z: 0.55 },
    { w: 3.6, h: 1.9, x: -3.9, y: 1.95, img: 'img/vereda-redes-portada.webp' },
    { w: 3.6, h: 1.9, x: 0, y: 1.95, c: C.ambar },
    { w: 3.6, h: 1.9, x: 3.9, y: 1.95, img: 'img/casa-almendro-redes-portada.webp' },
  ];
  const bloques = huecos.map((h, i) => {
    const geo = caja(h.w, h.h, 0.32, 0.1);
    let m;
    if (h.img) {
      const lado = mat(C.crema2);
      const cara = new THREE.MeshStandardMaterial({ map: textura(h.img, h.w / h.h), roughness: 0.6 });
      m = new THREE.Mesh(geo, [lado, lado, lado, lado, cara, lado]);
    } else m = new THREE.Mesh(geo, mat(h.c));
    sombra(m); tocable(m); web.add(m);
    m.userData.hueco = new THREE.Vector3(h.x, h.y, h.z || 0.33);
    m.userData.origen = new THREE.Vector3(h.x + (azar() - .5) * 6, h.y + 14 + azar() * 6, (h.z || 0.33) + (azar() - .5) * 3);
    m.userData.rot = new THREE.Vector3((azar() - .5) * 2.4, (azar() - .5) * 2.4, (azar() - .5) * 3);
    m.userData.ini = 0.015 + i * 0.016; m.userData.dur = 0.05;
    return m;
  });

  /* ---------- 02 · REDES: las publicaciones caen en la cuadrícula del perfil ---------- */
  const redes = new THREE.Group(); redes.position.set(22, 0, 0); scene.add(redes);
  const fotos = ['brasa-brava', 'vereda', 'fierro', 'casa-almendro', 'bigotudo', 'melena', 'guateque', 'savia', 'colmillo'];
  const movil = sombra(new THREE.Mesh(caja(9.2, 10.6, 0.35, 0.7), mat(C.gris)));
  movil.position.set(0, 5.5, -0.42); redes.add(movil);
  const barraPerfil = new THREE.Mesh(caja(8.2, 0.7, 0.1, 0.3), mat(0x3a2d26)); barraPerfil.position.set(0, 9.9, -0.2); redes.add(barraPerfil);
  const avatar = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 28), mat(C.terra)); avatar.rotation.x = Math.PI / 2; avatar.position.set(-3.6, 9.9, -0.12); redes.add(avatar);
  const hojas = fotos.map((f, i) => {
    const w = 2.6, h = 2.6;
    const m = sombra(tocable(new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: textura('img/' + f + '-redes-portada.webp', 1), roughness: 0.7, side: THREE.DoubleSide }))));
    redes.add(m);
    const col = i % 3, fila = Math.floor(i / 3);
    m.userData.hueco = new THREE.Vector3((col - 1) * 2.78, 7.95 - fila * 2.78, -0.2 + 0.01 * i);
    m.userData.origen = new THREE.Vector3((col - 1) * 2.78 + (azar() - .5) * 8, 18 + azar() * 6, 3 + azar() * 3);
    m.userData.fase = azar() * Math.PI * 2;
    m.userData.ini = 0.255 + i * 0.012; m.userData.dur = 0.07;
    const chincheta = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), mat(i % 2 ? C.terra : C.ambar, { roughness: 0.3 }));
    chincheta.castShadow = true; chincheta.scale.setScalar(0.001); redes.add(chincheta);
    m.userData.chincheta = chincheta;
    return m;
  });

  /* ---------- 03 · SEO Y BLOG: letras con peso y una línea que sube ---------- */
  const tipo = new THREE.Group(); tipo.position.set(44, 0, 0); scene.add(tipo);
  const palabra = ['B', 'L', 'O', 'G'];
  const tonos = [[C.terra, '#F5EFE6'], [C.crema, '#1C1512'], [C.ambar, '#1C1512'], [C.crema, '#C1502E']];
  const letras = palabra.map((l, i) => {
    const [fondo, tinta] = tonos[i];
    const cara = new THREE.MeshStandardMaterial({ roughness: 0.5, map: lienzoTexto(320, 400, (g, w, h) => {
      g.fillStyle = '#' + new THREE.Color(fondo).getHexString(); g.fillRect(0, 0, w, h);
      g.fillStyle = tinta; g.textAlign = 'center'; g.font = '700 330px Fraunces, Georgia, serif'; g.fillText(l, w / 2, h * 0.8); }) });
    const lado = mat(fondo);
    const m = sombra(tocable(new THREE.Mesh(caja(2.4, 3, 0.9, 0.14), [lado, lado, lado, lado, cara, lado])));
    tipo.add(m);
    const x = (i - 1.5) * 2.75;
    m.userData.hueco = new THREE.Vector3(x, 1.5, (i % 2 ? 0.35 : -0.15));
    m.userData.rotFin = (azar() - .5) * 0.22;
    m.userData.origen = new THREE.Vector3(x + (azar() - .5) * 4, 16 + azar() * 8, (azar() - .5) * 4);
    m.userData.rot = new THREE.Vector3(azar() * 6 - 3, azar() * 6 - 3, azar() * 4 - 2);
    m.userData.ini = 0.455 + i * 0.02; m.userData.dur = 0.06;
    return m;
  });
  const curva = new THREE.CubicBezierCurve3(
    new THREE.Vector3(-6.2, 4.3, 0.4), new THREE.Vector3(-2.5, 4.4, 0.4),
    new THREE.Vector3(1.5, 5.2, 0.4), new THREE.Vector3(6.2, 8.4, 0.4));
  const trazo = new THREE.Mesh(new THREE.TubeGeometry(curva, 160, 0.07, 10, false), new THREE.MeshBasicMaterial({ color: C.ambar, toneMapped: false }));
  trazo.geometry.setDrawRange(0, 0); tipo.add(trazo);
  const totalIdx = trazo.geometry.index.count;
  const puntos = [0, 0.33, 0.66, 1].map(u => { const a = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), new THREE.MeshBasicMaterial({ color: u === 1 ? C.terra : C.crema, toneMapped: false })); a.position.copy(curva.getPoint(u)); a.scale.setScalar(0.001); a.userData.u = u; tipo.add(a); return a; });

  /* ---------- 04 · PLATAFORMAS A MEDIDA: un panel que se monta solo ---------- */
  const plata = new THREE.Group(); plata.position.set(66, 0, 0); scene.add(plata);
  const tablero = sombra(new THREE.Mesh(caja(12, 7.8, 0.3, 0.3), mat(C.crema))); tablero.position.set(0, 4.5, 0); plata.add(tablero);
  const cab = new THREE.Mesh(caja(12, 0.7, 0.34, 0.2), mat(C.gris)); cab.position.set(0, 8.05, 0); plata.add(cab);
  const altos = [1.6, 2.6, 2.1, 3.5, 3, 4.4];
  const barras = altos.map((h, i) => {
    const m = sombra(tocable(new THREE.Mesh(caja(0.95, h, 0.5, 0.1), mat([C.terra, C.ambar, C.gris][i % 3]))));
    plata.add(m);
    m.userData.hueco = new THREE.Vector3(-4.9 + i * 1.25, 1.2 + h / 2, 0.45);
    m.userData.origen = new THREE.Vector3(-4.9 + i * 1.25 + (azar() - .5) * 3, 16 + azar() * 6, 2 + azar() * 2);
    m.userData.rot = new THREE.Vector3(azar() * 4 - 2, azar() * 4 - 2, azar() * 4 - 2);
    m.userData.ini = 0.645 + i * 0.016; m.userData.dur = 0.055;
    return m;
  });
  const extras = [
    [new THREE.TorusGeometry(1.05, 0.34, 20, 48), C.terra, [4.1, 5.6, 0.5]],
    [caja(3, 0.55, 0.3, 0.27), C.ambar, [4.1, 3.3, 0.4]],
    [caja(3, 0.55, 0.3, 0.27), C.gris, [4.1, 2.45, 0.4]],
    [caja(2, 0.55, 0.3, 0.27), C.terra, [3.6, 1.6, 0.4]],
  ].map(([g, c, pos], i) => {
    const m = sombra(tocable(new THREE.Mesh(g, mat(c)))); plata.add(m);
    m.userData.hueco = new THREE.Vector3(...pos);
    m.userData.origen = new THREE.Vector3(pos[0] + (azar() - .5) * 4, 17 + azar() * 5, 3);
    m.userData.rot = new THREE.Vector3(azar() * 4 - 2, azar() * 4 - 2, azar() * 4 - 2);
    m.userData.ini = 0.72 + i * 0.018; m.userData.dur = 0.055;
    return m;
  });
  const montables = [...barras, ...extras];

  /* ---------- 05 · TODO ENCAJA: llueven píxeles y forman el logo ---------- */
  const LOGO = { x: 35, y: 18, z: -18, ancho: 30 };
  let pixeles = null, datosPix = [];
  const dummy = new THREE.Object3D();
  const imgLogo = new Image();
  imgLogo.onload = () => {
    const paso = MOVIL ? 6 : 4;
    const c = document.createElement('canvas'); c.width = imgLogo.width; c.height = imgLogo.height;
    const g = c.getContext('2d'); g.drawImage(imgLogo, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    const esc = LOGO.ancho / c.width;
    for (let y = 0; y < c.height; y += paso) for (let x = 0; x < c.width; x += paso) {
      const k = (y * c.width + x) * 4;
      if (d[k + 3] < 140) continue;
      datosPix.push({
        fin: new THREE.Vector3(LOGO.x + (x - c.width / 2) * esc, LOGO.y + (c.height / 2 - y) * esc, LOGO.z + (azar() - .5) * 0.6),
        ini: new THREE.Vector3(LOGO.x + (azar() - .5) * 60, LOGO.y + 30 + azar() * 30, LOGO.z + (azar() - .5) * 30),
        giro: azar() * 6, retraso: (c.height - y) / c.height * 0.55 + azar() * 0.25,
        col: new THREE.Color(`rgb(${d[k]},${d[k + 1]},${d[k + 2]})`)
      });
    }
    const lado = paso * esc * 0.92;
    pixeles = new THREE.InstancedMesh(new RoundedBoxGeometry(lado, lado, lado, 2, lado * 0.15), mat(0xffffff, { roughness: 0.4 }), datosPix.length);
    pixeles.castShadow = !MOVIL;
    datosPix.forEach((p, i) => pixeles.setColorAt(i, p.col));
    scene.add(pixeles);
  };
  imgLogo.src = 'img/isologo.webp';

  /* ---------- Piezas que suelta el usuario al tocar ---------- */
  const sueltas = [];
  const formas = [
    () => new THREE.SphereGeometry(0.45, 28, 20),
    () => caja(0.85, 0.85, 0.85, 0.12),
    () => new THREE.ConeGeometry(0.45, 1, 28),
    () => new THREE.TorusGeometry(0.38, 0.16, 16, 32),
    () => new THREE.CylinderGeometry(0.4, 0.4, 0.3, 28),
  ];
  const coloresSueltas = [C.terra, C.ambar, C.crema, 0x2F5D50, 0xF0260C];
  const raycaster = new THREE.Raycaster();
  const ratonNDC = new THREE.Vector2(9, 9);
  const planoSuelo = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function soltar(ndcX, ndcY) {
    raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);
    const p = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(planoSuelo, p)) p.copy(mira);
    const m = sombra(new THREE.Mesh(formas[Math.floor(azar() * formas.length)](), mat(coloresSueltas[Math.floor(azar() * coloresSueltas.length)], { roughness: 0.35 })));
    m.position.set(p.x + (azar() - .5), 11 + azar() * 3, p.z + (azar() - .5));
    m.userData.v = new THREE.Vector3((azar() - .5) * 2, 0, (azar() - .5) * 2);
    m.userData.w = new THREE.Vector3(azar() * 6 - 3, azar() * 6 - 3, azar() * 6 - 3);
    m.userData.r = 0.45;
    scene.add(m); sueltas.push(m);
    if (sueltas.length > (MOVIL ? 18 : 36)) { const v = sueltas.shift(); scene.remove(v); v.geometry.dispose(); v.material.dispose(); }
  }

  /* ---------- Cámara: recorrido por el estudio ---------- */
  const claves = [
    [0.00, [0, 5.2, 26], [0, 4.5, 0]],
    [0.17, [-1.8, 6, 23.5], [0, 4.6, 0]],
    [0.25, [22, 6, 27], [22, 5.5, 0]],
    [0.40, [23.6, 6.6, 25], [22, 5.6, 0]],
    [0.46, [44, 5.2, 21], [44, 3.6, 0]],
    [0.61, [42.6, 6, 19.5], [44, 4, 0]],
    [0.66, [66, 5.2, 25], [66, 4.5, 0]],
    [0.80, [64.4, 6, 23], [66, 4.6, 0]],
    [0.92, [35, 30, 98], [35, 9.5, -4]],
    [1.00, [35, 27, 90], [35, 10.5, -4]],
  ].map(([p, a, b]) => [p, new THREE.Vector3(...a), new THREE.Vector3(...b)]);
  const posCam = new THREE.Vector3(), mira = new THREE.Vector3(), tmpA = new THREE.Vector3();
  function camara(p) {
    let i = 0;
    while (i < claves.length - 2 && p > claves[i + 1][0]) i++;
    const [p0, a0, b0] = claves[i], [p1, a1, b1] = claves[i + 1];
    const t = vaiven(tramo(p, p0, p1));
    posCam.lerpVectors(a0, a1, t); mira.lerpVectors(b0, b1, t);
    // Encaje en pantallas estrechas
    const k = Math.max(1, 1.08 / camera.aspect);
    tmpA.subVectors(posCam, mira); const dist = tmpA.length();
    tmpA.multiplyScalar(k); posCam.copy(mira).add(tmpA);
    // En pantallas anchas, la escena se desplaza a la derecha para dejar sitio al texto
    const lado = Math.min(dist * 0.15, 4.2) * clamp((camera.aspect - 1.15) * 2.2);
    posCam.x -= lado; mira.x -= lado;
  }

  /* ---------- Scroll, ratón y tamaño ---------- */
  let objetivo = 0, progreso = 0, visible = false, ultimoCap = -1;
  const raton = { x: 0, y: 0, sx: 0, sy: 0 };
  const medir = () => {
    const r = sec.getBoundingClientRect();
    objetivo = clamp(-r.top / Math.max(1, r.height - innerHeight));
  };
  addEventListener('scroll', medir, { passive: true });
  function ajustar() {
    const w = lienzo.clientWidth, h = lienzo.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  addEventListener('resize', () => { ajustar(); medir(); });
  lienzo.addEventListener('pointermove', e => {
    const r = lienzo.getBoundingClientRect();
    raton.x = ((e.clientX - r.left) / r.width) * 2 - 1; raton.y = -((e.clientY - r.top) / r.height) * 2 + 1;
    ratonNDC.set(raton.x, raton.y);
  });
  lienzo.addEventListener('pointerleave', () => { ratonNDC.set(9, 9); raton.x = raton.y = 0; });
  let toques = 0;
  lienzo.addEventListener('click', e => {
    const r = lienzo.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 2 - 1, y = -((e.clientY - r.top) / r.height) * 2 + 1;
    const n = MOVIL ? 2 : 3;
    for (let i = 0; i < n; i++) soltar(x + (azar() - .5) * 0.1, y + (azar() - .5) * 0.1);
    toques++;
  });
  riel.forEach((b, i) => b.addEventListener('click', () => {
    const marcas = [0.08, 0.34, 0.54, 0.74, 0.97];
    const r = sec.getBoundingClientRect();
    scrollTo({ top: scrollY + r.top + marcas[i] * (r.height - innerHeight), behavior: 'smooth' });
  }));
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible) { ajustar(); medir(); reloj.getDelta(); requestAnimationFrame(bucle); }
  }, { rootMargin: '200px 0px' }).observe(sec);

  /* ---------- Bucle ---------- */
  const reloj = new THREE.Clock();
  let tiempo = 0;
  function bucle() {
    if (!visible) return;
    requestAnimationFrame(bucle);
    const dt = Math.min(reloj.getDelta(), 0.05); tiempo += dt;
    progreso += (objetivo - progreso) * Math.min(1, dt * 7);
    const p = progreso;

    // Capítulos y riel
    const cap = p < 0.21 ? 0 : p < 0.43 ? 1 : p < 0.63 ? 2 : p < 0.84 ? 3 : 4;
    if (cap !== ultimoCap) {
      caps.forEach((c, i) => c.classList.toggle('activo', i === cap));
      riel.forEach((b, i) => b.setAttribute('aria-current', i === cap ? 'step' : 'false'));
      ultimoCap = cap;
    }
    if (pista) pista.classList.toggle('oculta', toques > 0 || p > 0.9);

    // Cámara con paralaje del ratón
    raton.sx += (raton.x - raton.sx) * Math.min(1, dt * 3);
    raton.sy += (raton.y - raton.sy) * Math.min(1, dt * 3);
    camara(p);
    camera.position.copy(posCam).add(tmpA.set(raton.sx * 1.2, raton.sy * 0.7, 0));
    camera.lookAt(mira);
    const dCam = camera.position.distanceTo(mira);
    scene.fog.near = Math.max(60, dCam * 1.1); scene.fog.far = Math.max(200, dCam * 2.8);
    sol.position.set(mira.x + 8, 18, 12); sol.target.position.copy(mira); sol.target.position.y = 0;
    calida.position.set(mira.x - 6, 6, 8);

    // Ratón: empujar piezas
    raycaster.setFromCamera(ratonNDC, camera);
    const toc = ratonNDC.x < 5 ? raycaster.intersectObjects(interactivos, false)[0] : null;
    if (toc) {
      const u = toc.object.userData;
      u.empuje.addScaledVector(raycaster.ray.direction, 0.55 * dt * 6).y += 0.6 * dt;
      u.giro += dt * 3;
      lienzo.style.cursor = 'grab';
    } else lienzo.style.cursor = 'pointer';
    interactivos.forEach(m => { const u = m.userData; u.empuje.multiplyScalar(1 - Math.min(1, dt * 3)); u.giro *= 1 - Math.min(1, dt * 2.5); });

    // 01 Webs
    const salidaWeb = tramo(p, 0.2, 0.27);
    bloques.forEach(m => {
      const u = m.userData, t = tramo(p, u.ini, u.ini + u.dur), b = rebote(t);
      m.position.set(lerp(u.origen.x, u.hueco.x, salida(t)), lerp(u.origen.y, u.hueco.y, b), lerp(u.origen.z, u.hueco.z, salida(t))).add(u.empuje);
      m.rotation.set(u.rot.x * (1 - salida(t)), u.rot.y * (1 - salida(t)) + Math.sin(tiempo * 8) * u.giro * 0.05, u.rot.z * (1 - salida(t)));
      m.visible = t > 0;
    });
    web.rotation.y = Math.sin(tiempo * 0.4) * 0.04 - salidaWeb * 0.35;

    // 02 Redes: las publicaciones caen como papel y se colocan en la cuadrícula
    hojas.forEach(m => {
      const u = m.userData, t = tramo(p, u.ini, u.ini + u.dur), s = salida(t), q = 1 - s;
      m.position.set(lerp(u.origen.x, u.hueco.x, s) + Math.sin(t * Math.PI * 3 + u.fase) * 1.6 * q, lerp(u.origen.y, u.hueco.y, s), lerp(u.origen.z, u.hueco.z, s)).add(u.empuje);
      m.rotation.set(Math.sin(t * Math.PI * 2 + u.fase) * 0.9 * q - 0.02 * u.giro, Math.sin(tiempo * 6) * u.giro * 0.08, Math.sin(t * Math.PI * 4 + u.fase) * 0.7 * q);
      m.visible = t > 0;
      const ch = u.chincheta, tc = rebote(tramo(p, u.ini + u.dur, u.ini + u.dur + 0.015));
      ch.scale.setScalar(Math.max(0.001, tc)); ch.position.set(u.hueco.x + 1.15, u.hueco.y + 1.15, u.hueco.z + 0.15);
    });

    // 03 SEO y blog
    letras.forEach(m => {
      const u = m.userData, t = tramo(p, u.ini, u.ini + u.dur), b = rebote(t), s = salida(t);
      m.position.set(lerp(u.origen.x, u.hueco.x, s), lerp(u.origen.y, u.hueco.y, b), lerp(u.origen.z, u.hueco.z, s)).add(u.empuje);
      m.rotation.set(u.rot.x * (1 - s), u.rot.y * (1 - s) + u.rotFin * s + Math.sin(tiempo * 7) * u.giro * 0.06, u.rot.z * (1 - s));
      m.visible = t > 0;
    });
    const tp = suave(tramo(p, 0.53, 0.61));
    trazo.geometry.setDrawRange(0, Math.floor(totalIdx * tp / 3) * 3);
    puntos.forEach(a => a.scale.setScalar(Math.max(0.001, rebote(clamp((tp - a.userData.u * 0.96) * 12)) * (tp > 0 ? 1 : 0))));

    // 04 Plataformas a medida
    montables.forEach(m => {
      const u = m.userData, t = tramo(p, u.ini, u.ini + u.dur), b = rebote(t), s = salida(t);
      m.position.set(lerp(u.origen.x, u.hueco.x, s), lerp(u.origen.y, u.hueco.y, b), lerp(u.origen.z, u.hueco.z, s)).add(u.empuje);
      m.rotation.set(u.rot.x * (1 - s), u.rot.y * (1 - s) + Math.sin(tiempo * 7) * u.giro * 0.06, u.rot.z * (1 - s));
      m.visible = t > 0;
    });
    extras[0].rotation.z += tiempo * 0.4 * (p > 0.78 ? 1 : 0);

    // 05 Logo de píxeles
    if (pixeles) {
      const base = tramo(p, 0.83, 0.97);
      datosPix.forEach((d, i) => {
        const t = tramo(base, d.retraso * 0.75, d.retraso * 0.75 + 0.25), b = rebote(t), s = salida(t);
        dummy.position.set(lerp(d.ini.x, d.fin.x, s), lerp(d.ini.y, d.fin.y, b), lerp(d.ini.z, d.fin.z, s));
        dummy.rotation.set(d.giro * (1 - s), d.giro * (1 - s), 0);
        dummy.scale.setScalar(t > 0 ? 1 : 0.0001);
        dummy.updateMatrix(); pixeles.setMatrixAt(i, dummy.matrix);
      });
      pixeles.instanceMatrix.needsUpdate = true;
      pixeles.rotation.y = 0;
    }

    // Piezas sueltas: gravedad y rebote
    sueltas.forEach(m => {
      const u = m.userData;
      u.v.y -= 22 * dt;
      m.position.addScaledVector(u.v, dt);
      if (m.position.y < u.r) {
        m.position.y = u.r;
        if (Math.abs(u.v.y) > 1.2) u.v.y *= -0.48; else u.v.y = 0;
        u.v.x *= 0.86; u.v.z *= 0.86; u.w.multiplyScalar(0.8);
      }
      m.rotation.x += u.w.x * dt; m.rotation.y += u.w.y * dt; m.rotation.z += u.w.z * dt;
    });

    renderer.render(scene, camera);
  }

  // Las letras se pintan con Fraunces: esperar a que cargue antes del primer dibujo
  if (document.fonts && document.fonts.load) {
    Promise.all([document.fonts.load('700 100px Fraunces'), document.fonts.load('500 40px Inter')]).then(() => {
      letras.forEach((m, i) => {
        const cara = m.material[4];
        const [fondo, tinta] = tonos[i];
        const nueva = lienzoTexto(320, 400, (g, w, h) => {
          g.fillStyle = '#' + new THREE.Color(fondo).getHexString(); g.fillRect(0, 0, w, h);
          g.fillStyle = tinta; g.textAlign = 'center'; g.font = '700 330px Fraunces, Georgia, serif'; g.fillText(palabra[i], w / 2, h * 0.8);
        });
        cara.map.dispose(); cara.map = nueva; cara.needsUpdate = true;
      });
    }).catch(() => {});
  }
  ajustar(); medir();
  sec.classList.add('listo');
}
