// ============================================================
//  THREE.JS SCENE — refined single centerpiece.
//  A morphing noise-displaced sphere with fresnel rim glow,
//  wrapped in a subtle particle halo. Pure black. Premium.
// ============================================================
import * as THREE from 'three';
import {
  sphereVertex,
  sphereFragment,
  pointsVertex,
  pointsFragment,
} from './shaders.js';

export function initScene(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: 'high-performance',
  });
  const pr = Math.min(window.devicePixelRatio, 2);
  renderer.setPixelRatio(pr);
  renderer.setSize(window.innerWidth, window.innerHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.z = 7.2;

  const group = new THREE.Group();
  scene.add(group);

  // ---- Morphing sphere centerpiece ----
  const isMobile = window.innerWidth < 768;
  const detail = isMobile ? 96 : 180;
  const sphereGeo = new THREE.IcosahedronGeometry(1.55, detail >= 180 ? 64 : 40);
  const sphereUniforms = {
    uTime: { value: 0 },
    uAmp: { value: 0.30 },
    uScroll: { value: 0 },
  };
  const sphereMat = new THREE.ShaderMaterial({
    vertexShader: sphereVertex,
    fragmentShader: sphereFragment,
    uniforms: sphereUniforms,
  });
  const sphere = new THREE.Mesh(sphereGeo, sphereMat);
  group.add(sphere);

  // whisper-faint wireframe shell — just a hint of depth, not a cage
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(2.05, 1),
    new THREE.MeshBasicMaterial({
      color: 0x101015,
      wireframe: true,
      transparent: true,
      opacity: 0.12,
    })
  );
  group.add(shell);

  // ---- Particle halo ----
  const COUNT = isMobile ? 600 : 1200;
  const positions = new Float32Array(COUNT * 3);
  const scales = new Float32Array(COUNT);
  const speeds = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    // distribute on a shell around the sphere
    const r = 3 + Math.random() * 9;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(ph) * Math.cos(th);
    positions[i * 3 + 1] = r * Math.cos(ph) * 0.7;
    positions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th) - 2;
    scales[i] = Math.random() * 0.8 + 0.2;
    speeds[i] = Math.random() * 0.4 + 0.05;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
  pGeo.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));
  const pUniforms = {
    uTime: { value: 0 },
    uScroll: { value: 0 },
    uMouse: { value: new THREE.Vector2() },
    uPixelRatio: { value: pr },
  };
  const points = new THREE.Points(
    pGeo,
    new THREE.ShaderMaterial({
      vertexShader: pointsVertex,
      fragmentShader: pointsFragment,
      uniforms: pUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  scene.add(points);

  // ---- State ----
  const target = new THREE.Vector2(0, 0);
  const mouse = new THREE.Vector2(0, 0);
  let scroll = 0;
  let vel = 0;
  const clock = new THREE.Clock();
  let running = true;

  function layout() {
    // shift centerpiece toward the right on wide screens (kvs-style);
    // on tablet + mobile, sit it high as a crown above the name so it
    // never overlaps the headline.
    const w = window.innerWidth;
    const wide = w > 900;
    const mobile = w < 768;
    if (wide) {
      group.position.x = 1.9;
      group.position.y = 0.2;
      group.scale.setScalar(1);
    } else {
      // crown above the name — tighter on phones, roomier on tablets
      group.position.x = 0;
      group.position.y = mobile ? 2.7 : 3.1;
      group.scale.setScalar(mobile ? 0.56 : 0.82);
    }
  }
  function isMobileNow() {
    return window.innerWidth < 768;
  }

  function onMouse(nx, ny) {
    target.set(nx, ny);
  }
  function setScroll(p, v = 0) {
    scroll = p;
    vel = v;
  }
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    layout();
  }

  function render() {
    if (!running) return;
    const t = clock.getElapsedTime();
    mouse.lerp(target, 0.05);

    sphereUniforms.uTime.value = t;
    sphereUniforms.uScroll.value = scroll;
    pUniforms.uTime.value = t;
    pUniforms.uScroll.value = scroll;
    pUniforms.uMouse.value.set(mouse.x, mouse.y);

    // gentle autonomous + mouse rotation
    group.rotation.y += 0.0016 + Math.abs(vel) * 0.0004;
    group.rotation.x = mouse.y * 0.25;
    group.rotation.y += (mouse.x * 0.3 - 0) * 0.0;
    sphere.rotation.y = -mouse.x * 0.4;
    shell.rotation.x += 0.0008;
    shell.rotation.y -= 0.0012;
    points.rotation.y = t * 0.02;

    // scroll: object recedes & shrinks slightly, halo drifts
    group.position.z = -scroll * 3.2;
    sphereUniforms.uAmp.value = 0.30 + Math.min(Math.abs(vel) * 0.018, 0.2);

    camera.position.x += (mouse.x * 0.4 - camera.position.x) * 0.04;
    camera.position.y += (-mouse.y * 0.3 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
  }

  function pause() {
    running = false;
  }
  function resume() {
    if (!running) {
      running = true;
      clock.start();
    }
  }

  layout();
  return { render, resize, onMouse, setScroll, pause, resume };
}
