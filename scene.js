// Fixed full-screen WebGL backdrop: glass triangle shards floating over every section,
// inspired by laboiteaslides.fr's three.js scene. Rendered above section backgrounds
// and below content (see the layering rules in styles.css).
// If WebGL or module loading fails, the page keeps its plain CSS backgrounds.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gl-canvas');

function roundedTriangleShape() {
  // Equilateral triangle with rounded corners, built like the reference's shards.
  const v = [new THREE.Vector2(0, 1), new THREE.Vector2(-0.95, -0.65), new THREE.Vector2(0.95, -0.65)];
  const trim = 0.3; // corner rounding: 0 = sharp, 0.5 = circle-ish
  const shape = new THREE.Shape();
  for (let i = 0; i < 3; i++) {
    const corner = v[i];
    const a = new THREE.Vector2().lerpVectors(corner, v[(i + 2) % 3], trim); // toward previous
    const b = new THREE.Vector2().lerpVectors(corner, v[(i + 1) % 3], trim); // toward next
    if (i === 0) shape.moveTo(a.x, a.y);
    else shape.lineTo(a.x, a.y);
    shape.quadraticCurveTo(corner.x, corner.y, b.x, b.y);
  }
  shape.closePath();
  return shape;
}

try {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); // capped to keep big screens cheap
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);

  // Studio lighting from a procedural environment (no HDR file needed).
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  const key = new THREE.DirectionalLight(0xffffff, 2.0);
  key.position.set(4, 6, 8);
  scene.add(key);
  const warm = new THREE.DirectionalLight(0xd4af37, 0.7); // gold rim light
  warm.position.set(-6, -3, -4);
  scene.add(warm);

  // Shards sit in a rig (moves with scroll) inside a sway group (follows the pointer).
  const rig = new THREE.Group();
  const sway = new THREE.Group();
  rig.add(sway);
  scene.add(rig);

  const geometry = new THREE.ExtrudeGeometry(roundedTriangleShape(), {
    depth: 0.32, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06,
    bevelSegments: 3, curveSegments: 24,
  });
  geometry.center();

  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, metalness: 0, roughness: 0.08,
    transmission: 1, thickness: 1.4, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.08,
    transparent: true, envMapIntensity: 1.1, specularIntensity: 1,
    attenuationColor: new THREE.Color(0xd4af37), attenuationDistance: 3.5,
  });
  const redGlass = new THREE.MeshPhysicalMaterial({
    color: 0xb3121f, metalness: 0, roughness: 0.15,
    transmission: 0.85, thickness: 2, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.1,
    transparent: true, envMapIntensity: 1.0,
  });
  const goldSolid = new THREE.MeshPhysicalMaterial({
    color: 0xd4af37, metalness: 0.7, roughness: 0.28,
    clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 1.2,
  });

  const COUNT = window.innerWidth < 768 ? 34 : 54; // fewer on small screens to protect fill rate
  const shards = [];
  for (let i = 0; i < COUNT; i++) {
    const pick = Math.random();
    const material = pick < 0.62 ? glass : pick < 0.85 ? redGlass : goldSolid;
    const mesh = new THREE.Mesh(geometry, material);
    const s = 0.35 + Math.random() * 1.35;
    // Big shards keep clear of the center so text stays readable; small ones may drift closer.
    const side = Math.random() < 0.5 ? -1 : 1;
    const minX = s < 0.7 ? 1.5 : 2.8;
    mesh.position.set(
      side * (minX + Math.random() * 8),
      // Evenly spaced (plus jitter) so every scroll position gets shards, not random clumps.
      -6 + (i / COUNT) * 36 + (Math.random() - 0.5) * 2,
      -5 + Math.random() * 7,
    );
    mesh.scale.setScalar(s);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    mesh.userData = {
      baseX: mesh.position.x,
      baseY: mesh.position.y,
      bob: 0.4 + Math.random() * 0.6,
      spin: 0.1 + Math.random() * 0.35,
      phase: Math.random() * Math.PI * 2,
    };
    sway.add(mesh);
    shards.push(mesh);
  }

  // The animation runs even when the OS asks for reduced motion (the Pause button covers that);
  // only the pointer parallax, the effect most likely to cause motion sickness, follows the setting.
  const parallax = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  let paused = false;
  let hidden = false;
  let frame = 0;
  window.addEventListener('portfolio:motion', (e) => {
    paused = e.detail.paused;
    if (!paused) request();
  });
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (!hidden) request();
  });

  const resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1 ? 21 : 15; // step back on narrow screens
    camera.updateProjectionMatrix();
  };
  resize();
  window.addEventListener('resize', resize);

  const clock = new THREE.Clock();
  const draw = () => {
    const t = clock.getElapsedTime();
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const progress = max > 0 ? window.scrollY / max : 0;
    rig.position.y = -progress * 24; // drift down slowly, revealing the shard field (classic parallax)
    rig.rotation.z = progress * 0.12;
    if (parallax) {
      sway.rotation.y += (pointer.x * 0.12 - sway.rotation.y) * 0.05;
      sway.rotation.x += (pointer.y * 0.07 - sway.rotation.x) * 0.05;
    }
    for (const m of shards) {
      const u = m.userData;
      m.position.y = u.baseY + Math.sin(t * u.bob + u.phase) * 0.6;
      m.position.x = u.baseX + Math.cos(t * u.bob * 0.7 + u.phase) * 0.4;
      m.rotation.x += u.spin * 0.004;
      m.rotation.y += u.spin * 0.006;
    }
    renderer.render(scene, camera);
  };
  const loop = () => {
    draw();
    frame = paused || hidden ? 0 : requestAnimationFrame(loop);
  };
  function request() {
    if (!frame && !paused && !hidden) frame = requestAnimationFrame(loop);
  }
  request();
} catch {
  canvas.remove(); // plain CSS backgrounds remain
}

// A second, smaller scene for the stack section: a ring of solid triangles (no glass,
// so it stays cheap next to the full-screen shards). It turns as the active category changes.
function initStackGL() {
  const canvas = document.getElementById('stack-canvas');
  const section = document.getElementById('skills');
  if (!canvas || !section) return;
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    canvas.remove();
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 30);
  camera.position.z = 7;
  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const key = new THREE.DirectionalLight(0xffffff, 2.2);
  key.position.set(3, 4, 6);
  scene.add(key);
  const warm = new THREE.DirectionalLight(0xd4af37, 1.1);
  warm.position.set(-4, -2, 2);
  scene.add(warm);

  const geometry = new THREE.ExtrudeGeometry(roundedTriangleShape(), {
    depth: 0.28, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05,
    bevelSegments: 2, curveSegments: 12,
  });
  geometry.center();
  const materials = [0xd4af37, 0xb3121f, 0xfaf6ec].map((color) => new THREE.MeshStandardMaterial({
    color, roughness: 0.32, metalness: 0.25,
  }));

  const ring = new THREE.Group();
  ring.position.x = 2.1; // keep the ring toward the right, off the category labels
  const count = 15;
  for (let i = 0; i < count; i++) {
    const mesh = new THREE.Mesh(geometry, materials[i % materials.length]);
    const a = (i / count) * Math.PI * 2;
    mesh.position.set(Math.cos(a) * 2.5, Math.sin(a) * 1.35, Math.sin(a * 2) * 0.45);
    mesh.rotation.set(a, a * 0.4, 0);
    mesh.scale.setScalar(0.26 + (i % 4) * 0.05);
    ring.add(mesh);
  }
  scene.add(ring);

  let paused = false;
  let visible = true;
  let frame = 0;
  let spin = 0;
  let offset = 0;
  window.addEventListener('portfolio:motion', (e) => {
    paused = e.detail.paused;
    if (!paused) play();
  });

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  const draw = () => {
    const w = canvas.clientWidth;
    if (w && canvas.width !== Math.round(w * renderer.getPixelRatio())) resize();
    const categories = 5;
    const target = (+section.dataset.active || 0) * (Math.PI * 2 / categories);
    offset += (target - offset) * 0.08;
    if (!paused) spin += 0.004;
    ring.rotation.y = spin + offset;
    ring.rotation.x = Math.sin(spin * 2) * 0.12;
    renderer.render(scene, camera);
  };
  const loop = () => {
    draw();
    frame = paused || !visible ? 0 : requestAnimationFrame(loop);
  };
  function play() {
    if (!frame && !paused && visible) frame = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', () => { resize(); if (!frame) draw(); });
  if ('ResizeObserver' in window) new ResizeObserver(() => { resize(); if (!frame) draw(); }).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      play();
    }).observe(canvas);
  }
  // Spins even when the OS asks for reduced motion; the Pause button stops it, same as the hero shards.
  play();
}

initStackGL();
