// Fixed full-screen WebGL backdrop: glass triangle shards floating over every section,
// Hero-only triangle field, inspired by laboiteaslides.fr. If WebGL fails, the hero stays flat red.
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
  const warm = new THREE.DirectionalLight(0xc6a15b, 0.45); // a gold hint, not a spotlight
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
    attenuationColor: new THREE.Color(0xc6a15b), attenuationDistance: 4,
  });
  const redGlass = new THREE.MeshPhysicalMaterial({
    color: 0x6b2433, metalness: 0, roughness: 0.18,
    transmission: 0.85, thickness: 2, ior: 1.5,
    clearcoat: 1, clearcoatRoughness: 0.1,
    transparent: true, envMapIntensity: 1.0,
  });
  const goldSolid = new THREE.MeshPhysicalMaterial({
    color: 0xc6a15b, metalness: 0.55, roughness: 0.32,
    clearcoat: 1, clearcoatRoughness: 0.15, envMapIntensity: 1.2,
  });

  const COUNT = window.innerWidth < 768 ? 10 : 16;
  const shards = [];
  for (let i = 0; i < COUNT; i++) {
    const pick = Math.random();
    const material = pick < 0.78 ? glass : pick < 0.92 ? redGlass : goldSolid;
    const mesh = new THREE.Mesh(geometry, material);
    const s = 0.4 + Math.random() * 0.85;
    const side = Math.random() < 0.5 ? -1 : 1;
    mesh.position.set(
      side * (3.4 + Math.random() * 4.2), // stay at the edges so the headline stays clear
      -3.6 + Math.random() * 7.2,
      -2 + Math.random() * 3.5,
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

  // Triangles stay inside the hero. The loop stops only when the tab is hidden or the hero is off screen.
  const pointer = { x: 0, y: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  let hidden = false;
  let visible = true;
  let frame = 0;
  const clock = new THREE.Clock();
  document.addEventListener('visibilitychange', () => {
    hidden = document.hidden;
    if (!hidden) request();
  });

  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = w / h < 1 ? 21 : 15;
    camera.updateProjectionMatrix();
  };
  const draw = () => {
    const t = clock.getElapsedTime();
    if (canvas.clientWidth && canvas.width !== Math.round(canvas.clientWidth * renderer.getPixelRatio())) resize();
    sway.rotation.y += (pointer.x * 0.12 - sway.rotation.y) * 0.05;
    sway.rotation.x += (pointer.y * 0.07 - sway.rotation.x) * 0.05;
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
    frame = hidden || !visible ? 0 : requestAnimationFrame(loop);
  };
  function request() {
    if (!frame && !hidden && visible) frame = requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener('resize', resize);
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(canvas);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      request();
    }).observe(canvas);
  }
  request();
} catch {
  canvas.remove(); // the hero keeps its flat red background
}
