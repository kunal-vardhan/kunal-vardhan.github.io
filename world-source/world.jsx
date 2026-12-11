import React, { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, Component } from 'react';
import { createRoot } from 'react-dom/client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Text3D } from '@react-three/drei/core/Text3D.js';
import { useFont } from '@react-three/drei/core/useFont.js';
import { useTexture } from '@react-three/drei/core/Texture.js';
import { EffectComposer, Bloom, DepthOfField } from '@react-three/postprocessing';
import * as THREE from 'three';
import Lenis from 'lenis';
import { gsap } from 'gsap';

const FONT = '/world-assets/gentilis-regular.json';
import { journeyPath } from './journey.mjs';
const journey = { progress: 0, pointer: new THREE.Vector2(), reduced: false };
const clamp = THREE.MathUtils.clamp;
const ease = gsap.parseEase('power1.inOut');
const at = new THREE.Vector3(), ahead = new THREE.Vector3();
const view = new THREE.Vector3(), cursorLight = new THREE.Vector3();
function random(seed) { const x = Math.sin(seed * 78.233 + 12.9898) * 43758.5453; return x - Math.floor(x); }

class SceneBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error) { this.props.onFail(error); }
  render() { return this.state.failed ? null : this.props.children; }
}

function CameraFlight({ low }) {
  const light = useRef();
  const { camera, size } = useThree();
  useFrame(({ clock }, dt) => {
    const p = journey.reduced ? 0 : journey.progress;
    // A broad reading plateau, then forward motion without scroll snapping.
    const t = p < .23 ? p * .11 : .0253 + ease((p - .23) / .77) * .9747;
    journeyPath.getPointAt(t, at);
    journeyPath.getPointAt(Math.min(1, t + .035), ahead);
    if (t > .965) ahead.set(6, 2, -39);
    // Pull back on portrait displays so both rows of the name stay in frame.
    const aspect = size.width / size.height;
    at.z += Math.max(0, 1.65 / aspect - 1) * 18 * (1 - t);
    const sway = journey.reduced ? 0 : .32;
    at.x += journey.pointer.x * sway;
    at.y += journey.pointer.y * sway * .5;
    if (!journey.reduced) at.y += Math.sin(clock.elapsedTime * .28) * .035;
    camera.position.copy(at);
    view.copy(ahead);
    view.x += journey.pointer.x * sway * .22;
    camera.lookAt(view);
    camera.rotateX(-(aspect < 1 ? .22 : .11) * (1 - t));
    if (light.current) {
      cursorLight.set(at.x + journey.pointer.x * 7, at.y + journey.pointer.y * 4 + 2, at.z - 8);
      light.current.position.lerp(cursorLight, 1 - Math.exp(-dt * 3));
    }
  });
  return <pointLight ref={light} position={[0, 5, 12]} color="#ffd7a0" intensity={low ? 90 : 150} distance={42} decay={2} />;
}

function Name({ low }) {
  const font = useFont(FONT);
  const letters = useRef([]);
  const layout = useMemo(() => {
    const result = [];
    for (const [word, y] of [['KUNAL', 3.1], ['VARDHAN', -1.25]]) {
      const size = 3.05, space = .19;
      const widths = [...word].map(c => font.data.glyphs[c].ha / font.data.resolution * size + space);
      let x = -widths.reduce((a, b) => a + b, 0) / 2;
      [...word].forEach((letter, i) => { result.push({ letter, x, y, size, phase: result.length }); x += widths[i]; });
    }
    return result;
  }, [font]);
  useFrame(({ clock }) => {
    const entry = journey.reduced ? 1 : ease(clamp(clock.elapsedTime / 2.2, 0, 1));
    const exit = journey.reduced ? 0 : ease(clamp((journey.progress - .49) / .25, 0, 1));
    layout.forEach((item, i) => {
      const m = letters.current[i]; if (!m) return;
      const side = item.x < 0 ? -1 : 1;
      m.position.set(item.x + (1 - entry) * side * (2 + random(i) * 3) + exit * side * 8,
        item.y + (1 - entry) * (random(i + 23) - .5) * 7 + exit * (item.y > 0 ? 4 : -4),
        (1 - entry) * (random(i + 47) - .5) * 9 + exit * 4);
      m.rotation.set((1 - entry) * .2 + exit * side * .35, (1 - entry) * side * .35 + exit * side * .7, exit * side * .15);
    });
  });
  return <group>{layout.map((item, i) => <Text3D key={i} ref={el => letters.current[i] = el}
    font={font.data} size={item.size} height={.52}
    curveSegments={low ? 5 : 10} bevelEnabled bevelThickness={.025} bevelSize={.018} bevelSegments={2}
    position={[item.x, item.y, 0]} castShadow receiveShadow>
    {item.letter}<meshStandardMaterial color="#d5b78b" metalness={.64} roughness={.3} />
  </Text3D>)}</group>;
}

function pageTexture() {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 360;
  const c = canvas.getContext('2d'); c.fillStyle = '#e2d6bd'; c.fillRect(0, 0, 256, 360);
  c.fillStyle = '#8d7759'; c.fillRect(25, 28, 42, 3);
  c.fillStyle = '#514735'; c.fillRect(25, 53, 175, 7); c.fillRect(25, 67, 123, 7);
  for (let i = 0; i < 23; i++) { c.fillStyle = i % 7 === 0 ? '#9b876b' : '#b8aa92'; c.fillRect(25, 99 + i * 9, i % 5 === 4 ? 110 : 205, 2); }
  c.fillStyle = '#a18b69'; c.fillRect(25, 328, 24, 2);
  const t = new THREE.CanvasTexture(canvas); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function Pages({ low, reduced }) {
  const mesh = useRef();
  const count = low ? 26 : 72;
  const texture = useMemo(pageTexture, []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const items = useMemo(() => Array.from({ length: count }, (_, i) => ({
    x: (i % 2 ? -1 : 1) * (7 + random(i + 10) * 10) + (i > count * .5 ? 3 : 0),
    y: (random(i + 80) - .5) * 20, z: 9 - random(i + 120) * 94,
    s: .65 + random(i + 170) * 1.3,
    rx: (random(i + 210) - .5) * .7, ry: (random(i + 240) - .5) * 1.1,
    rz: (random(i + 290) - .5) * 1.3,
  })), [count]);
  function update(time) {
    if (!mesh.current) return;
    items.forEach((p, i) => {
      dummy.position.set(p.x, p.y + Math.sin(time * .12 + i) * .18, p.z);
      dummy.rotation.set(p.rx, p.ry + Math.sin(time * .08 + i) * .04, p.rz);
      dummy.scale.set(p.s, p.s, p.s); dummy.updateMatrix(); mesh.current.setMatrixAt(i, dummy.matrix);
    }); mesh.current.instanceMatrix.needsUpdate = true;
  }
  useLayoutEffect(() => update(0), [items]);
  useFrame(({ clock }) => { if (!reduced) update(clock.elapsedTime); });
  useEffect(() => () => texture.dispose(), [texture]);
  return <instancedMesh ref={mesh} args={[null, null, count]} frustumCulled={false}>
    <planeGeometry args={[1.7, 2.4]} />
    <meshStandardMaterial map={texture} color="#c0ac8d" roughness={.86} side={THREE.DoubleSide} />
  </instancedMesh>;
}

function Dust({ low, reduced }) {
  const ref = useRef();
  const coords = useMemo(() => new Float32Array(Array.from({ length: (low ? 80 : 250) * 3 }, (_, i) =>
    i % 3 === 2 ? 18 - random(i + 400) * 115 : (random(i + 400) - .5) * 48)), [low]);
  useFrame(({ clock }) => { if (ref.current && !reduced) ref.current.rotation.z = Math.sin(clock.elapsedTime * .015) * .025; });
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[coords, 3]} /></bufferGeometry>
    <pointsMaterial color="#e2b777" size={.025} sizeAttenuation transparent opacity={.46} depthWrite={false} />
  </points>;
}

function Thread() {
  const geometry = useMemo(() => {
    const points = journeyPath.getPoints(180).map(p => new THREE.Vector3(p.x - 1.5, -5.8, p.z));
    return new THREE.BufferGeometry().setFromPoints(points);
  }, []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <line geometry={geometry}><lineBasicMaterial color="#e8a65b" transparent opacity={.55} /></line>;
}

function Book() {
  const texture = useTexture('/work-previews/digitalapi-home-01.webp');
  return <group position={[10, -1.1, -1.5]} rotation={[.16, -.5, -.15]} scale={.82}>
    <mesh castShadow><boxGeometry args={[2.9, 3.7, .44]} /><meshStandardMaterial color="#633b22" roughness={.5} /></mesh>
    <mesh position={[.08, 0, .27]}><boxGeometry args={[2.63, 3.47, .22]} /><meshStandardMaterial color="#e4d8bd" /></mesh>
    <mesh position={[0, 0, .44]}><boxGeometry args={[2.9, 3.7, .08]} /><meshStandardMaterial color="#342b21" /></mesh>
    <mesh position={[.1, .25, .491]}><planeGeometry args={[2.35, 2.45]} /><meshStandardMaterial map={texture} roughness={.6} /></mesh>
  </group>;
}

function Ready({ stage }) {
  const { invalidate } = useThree();
  useEffect(() => {
    stage.classList.add('world-ready');
    window.dispatchEvent(new Event('resize'));
    invalidate();
    return () => stage.classList.remove('world-ready');
  }, [stage, invalidate]);
  return null;
}

function World({ stage, onFail }) {
  const mq = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)'), []);
  const [reduced, setReduced] = useState(mq.matches);
  const [active, setActive] = useState(true);
  const low = useMemo(() => matchMedia('(pointer: coarse)').matches || (navigator.hardwareConcurrency || 8) < 6 || (navigator.deviceMemory || 8) < 4, []);
  const removeHero = new URLSearchParams(location.search).get('hero') === 'off';
  useEffect(() => {
    const change = e => setReduced(e.matches); mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, [mq]);
  useEffect(() => {
    journey.reduced = reduced;
    stage.classList.toggle('world-calm', reduced);
    const button = stage.querySelector('.world-motion');
    button.hidden = false;
    button.textContent = reduced ? 'Motion off' : 'Motion on';
    button.setAttribute('aria-pressed', String(!reduced));
    const toggle = () => setReduced(v => !v);
    button.addEventListener('click', toggle);
    let lenis;
    let tick;
    if (!reduced) {
      lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false, anchors: true });
      tick = time => lenis.raf(time * 1000); gsap.ticker.add(tick);
    }
    const pointer = e => journey.pointer.set((e.clientX / innerWidth - .5) * 2, (.5 - e.clientY / innerHeight) * 2);
    const leave = () => journey.pointer.set(0, 0);
    if (!reduced) window.addEventListener('pointermove', pointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', leave);
    const intro = stage.querySelector('.world-intro');
    const proof = stage.querySelector('.world-proof');
    const update = () => {
      const r = stage.getBoundingClientRect();
      journey.progress = reduced ? 0 : clamp(-r.top / Math.max(1, stage.offsetHeight - innerHeight), 0, 1);
      const opacity = reduced ? 1 : 1 - clamp((journey.progress - .23) / .14, 0, 1);
      stage.style.setProperty('--intro-opacity', opacity.toFixed(3));
      stage.style.setProperty('--journey-progress', journey.progress.toFixed(4));
      intro.inert = opacity < .05; proof.inert = opacity < .05;
      document.body.classList.toggle('in-world', r.bottom > 85 && r.top < innerHeight);
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
    return () => {
      button.removeEventListener('click', toggle); lenis?.destroy(); if (tick) gsap.ticker.remove(tick);
      window.removeEventListener('pointermove', pointer); window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update); document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, [reduced, stage]);
  useEffect(() => {
    let intersects = true;
    const visibility = () => setActive(intersects && !document.hidden);
    const io = new IntersectionObserver(([entry]) => { intersects = entry.isIntersecting; visibility(); });
    io.observe(stage); document.addEventListener('visibilitychange', visibility);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', visibility); };
  }, [stage]);
  return <Canvas shadows={!low} dpr={[1, low ? 1.25 : 1.75]}
    camera={{ position: [0, 1.7, 26], fov: 43, near: .1, far: 145 }}
    gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
    frameloop={reduced || !active ? 'demand' : 'always'}
    onCreated={({ gl }) => {
      gl.setClearColor('#080b0e'); gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.3;
      gl.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); onFail(); }, { once: true });
    }}>
    <fog attach="fog" args={['#080b0e', 24, 105]} />
    <ambientLight intensity={.52} color="#b9c6d0" />
    <hemisphereLight args={['#d6dbd8', '#1c1612', 1.1]} />
    <directionalLight position={[-8, 9, 9]} color="#ffe0af" intensity={3.2} castShadow={!low}
      shadow-mapSize={[1024, 1024]} shadow-camera-left={-18} shadow-camera-right={18}
      shadow-camera-top={15} shadow-camera-bottom={-15} shadow-normalBias={.05} />
    <pointLight position={[12, 1, -7]} color="#d39b58" intensity={160} distance={45} />
    <pointLight position={[-10, 4, -36]} color="#819ebc" intensity={180} distance={60} />
    <CameraFlight low={low} />
    <Pages low={low} reduced={reduced} />
    <Thread /><Dust low={low} reduced={reduced} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -6, -22]} receiveShadow>
      <planeGeometry args={[150, 200]} /><meshStandardMaterial color="#0b0d0e" roughness={.8} metalness={.15} />
    </mesh>
    <Suspense fallback={null}>
      {!removeHero && <Name low={low} />}
      <Ready stage={stage} />
    </Suspense>
    {!removeHero && <Suspense fallback={null}><Book /></Suspense>}
    {!low && !reduced && <EffectComposer multisampling={0}>
      <DepthOfField worldFocusDistance={25} worldFocusRange={80} bokehScale={.25} resolutionScale={.5} />
      <Bloom intensity={.12} luminanceThreshold={1.6} luminanceSmoothing={.5} mipmapBlur />
    </EffectComposer>}
  </Canvas>;
}

export function mountWorld(stage, onFail) {
  const root = createRoot(document.getElementById('world-canvas'));
  const fail = error => { onFail(error); queueMicrotask(() => root.unmount()); };
  root.render(<SceneBoundary onFail={fail}><World stage={stage} onFail={fail} /></SceneBoundary>);
}
