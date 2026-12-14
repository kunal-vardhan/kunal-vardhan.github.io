import React, {
  Suspense,
  useMemo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Text3D } from "@react-three/drei/core/Text3D.js";
import * as T from "three";
import { clamp } from "./journey.mjs";
import { cameraAt, path } from "./camera.mjs";

// Project the print layer onto the same camera at a chosen distance. Objects
// with thickness and off-axis details retain perspective as they go by.
const unit = (s, d) => (2 * d * Math.tan((s.cam.fov * Math.PI) / 360)) / s.h;
function fit(s, mesh, x, y, d, w, h) {
  const u = unit(s, d);
  mesh.position
    .set((x - s.w / 2) * u, (s.h / 2 - y) * u, -d)
    .applyMatrix4(s.cam.matrixWorld);
  mesh.quaternion.copy(s.cam.quaternion);
  mesh.scale.set(w * u, h * u, u);
}
function lines(el) {
  const range = document.createRange(),
    rows = [];
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let text;
  while ((text = walker.nextNode())) {
    for (let i = 0; i < text.length; i++) {
      range.setStart(text, i);
      range.setEnd(text, i + 1);
      const r = range.getBoundingClientRect();
      if (!r.width) continue;
      let l = rows.at(-1);
      if (!l || Math.abs(l.top - r.top) > 3) {
        l = { top: r.top, left: r.left, str: "", right: r.right };
        rows.push(l);
      }
      l.str += text.data[i];
      l.right = r.right;
    }
  }
  const rect = el.getBoundingClientRect(),
    style = getComputedStyle(el),
    lh = parseFloat(style.lineHeight);
  return rows.map((l, i) => ({
    text: l.str.trim(),
    x: l.left - rect.x,
    w: l.right - l.left,
    base: lh * (i + 0.5) + parseFloat(style.fontSize) * 0.35,
    size: parseFloat(style.fontSize),
    color: style.color,
  }));
}
function Title({ el, font, s }) {
  const refs = useRef([]);
  const rows = useMemo(() => lines(el), [el, s.w, s.h]);
  useLayoutEffect(() => {
    el.classList.add("cast");
    return () => el.classList.remove("cast");
  }, [el]);
  useFrame(() => {
    const r = el.getBoundingClientRect();
    for (const [i, line] of rows.entries()) {
      const m = refs.current[i];
      if (!m) continue;
      m.visible = r.bottom > 0 && r.top < s.h;
      if (!m.visible) continue;
      if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
      const box = m.geometry.boundingBox,
        scale = line.w / (box.max.x - box.min.x);
      const y = r.y + line.base;
      fit(s, m, r.x + line.x - box.min.x * scale, y, 17, scale, line.size);
      m.scale.z *= line.size;
      if (!s.calm) m.rotateX(clamp((y / s.h - 0.48) * 0.16, -0.08, 0.08));
    }
  });
  return rows.map((row, i) => (
    <Text3D
      key={i}
      ref={(e) => {
        refs.current[i] = e;
      }}
      font={font}
      size={1}
      height={0.043}
      letterSpacing={-0.0198}
      bevelEnabled
      bevelThickness={0.001}
      bevelSize={0.001}
      bevelSegments={1}
      curveSegments={14}
    >
      {row.text}
      <meshStandardMaterial color={row.color} roughness={0.81} />
    </Text3D>
  ));
}
async function screenshot(container, max) {
  const imgs = [...container.querySelectorAll("img")];
  await Promise.all(
    imgs.map((im) => {
      im.loading = "eager";
      return im.decode();
    }),
  );
  const scale = imgs.reduce(
    (n, im) => n + im.naturalHeight / im.naturalWidth,
    0,
  );
  const c = document.createElement("canvas");
  c.width = Math.min(920, Math.floor(max / scale));
  c.height = Math.round(c.width * scale);
  const ctx = c.getContext("2d");
  let y = 0;
  for (const im of imgs) {
    const h = (im.naturalHeight / im.naturalWidth) * c.width;
    ctx.drawImage(im, 0, Math.round(y), c.width, Math.ceil(h));
    y += h;
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
function Wall({ s }) {
  const { gl } = useThree(),
    [maps, ready] = useState([]),
    refs = useRef([]);
  useEffect(() => {
    let done = false,
      assets = [];
    Promise.all(
      s.cards.map((c) =>
        screenshot(c.roll, Math.min(8192, gl.capabilities.maxTextureSize)),
      ),
    )
      .then((arr) => {
        if (done) {
          arr.forEach((t) => t.dispose());
          return;
        }
        assets = arr;
        ready(arr);
        s.refresh();
      })
      .catch(() => {});
    return () => {
      done = true;
      assets.forEach((m) => m.dispose());
      document.documentElement.classList.remove("with-cards");
    };
  }, []);
  useFrame(() => {
    if (!maps.length) return;
    document.documentElement.classList.add("with-cards");
    maps.forEach((map, i) => {
      const g = refs.current[i],
        c = s.cards[i],
        r = c.window.getBoundingClientRect();
      if (!g) return;
      const w = c.window.clientWidth,
        h = c.window.clientHeight;
      g.visible = r.top < s.h && r.bottom > 0;
      const lead = s.active === i ? s.zoom : 0;
      const ratio = clamp(((map.image.width / map.image.height) * h) / w);
      map.repeat.y = ratio;
      map.offset.y = (1 - ratio) * (1 - c.offset);
      g.children[1].material.color.setScalar(1 - c.dim * 1.5);
      const d = 15 - Math.abs(i - 1) * 1.9 - 0.35 * lead;
      fit(
        s,
        g,
        r.x + r.width / 2,
        r.y + r.height / 2,
        d,
        w * (1 + lead * 0.032),
        h * (1 + lead * 0.032),
      );
      g.scale.z = g.scale.x;
      g.rotateY((1 - i) * 0.16 * (1 - lead));
      g.rotateX(
        clamp(((r.y + r.height / 2 - s.h / 2) / s.h) * 0.095, -0.1, 0.1),
      );
    });
  });
  return maps.map((map, i) => (
    <group
      key={i}
      ref={(e) => {
        refs.current[i] = e;
      }}
    >
      <mesh>
        <boxGeometry args={[1.03, 1.024, 0.032]} />
        <meshStandardMaterial color="#f1f6ff" />
      </mesh>
      <mesh position-z={0.0162}>
        <planeGeometry />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
    </group>
  ));
}
// Real depth between the stations. The camera flies through the margins of
// the print layout. Use one instanced draw for the suspended crystal beads.
function Trail({ s }) {
  const ref = useRef(),
    dummy = useMemo(() => new T.Object3D(), []);
  useFrame(() => {
    let count = 0;
    for (let i = 0; i < 180; i++) {
      const t = (i + 0.2) / 180;
      if (t * 8 < s.t || t * 8 > s.t + 1.6) continue;
      const point = path.getPoint(t);
      const angle = 64 * t + Math.sin(i) * 0.27;
      point.x += (i % 2 === 0 ? 1 : -1) * (5 + Math.sin(angle) * 2.2);
      point.y += Math.cos(angle) * 5.5;
      const ndc = point.clone().project(s.cam);
      if (
        ndc.z > 1 ||
        ndc.z < 0 ||
        Math.abs(ndc.x) < 0.926 ||
        Math.abs(ndc.x) > 1.16
      )
        continue;
      dummy.position.copy(point);
      dummy.scale.setScalar(0.04 + (i % 4) * 0.027);
      dummy.updateMatrix();
      ref.current.setMatrixAt(count++, dummy.matrix);
    }
    ref.current.count = count;
    ref.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      args={[undefined, undefined, 180]}
      frustumCulled={false}
      ref={ref}
    >
      <sphereGeometry args={[1, 24, 16]} />
      <meshStandardMaterial color="#5687ff" metalness={0.23} roughness={0.18} />
    </instancedMesh>
  );
}
function Leaves({ s }) {
  const ref = useRef(),
    dummy = useMemo(() => new T.Object3D(), []);
  const geometry = useMemo(() => {
    const sheet = new T.PlaneGeometry(1, 1.32, 18, 4),
      v = sheet.attributes.position;
    for (let i = 0; i < v.count; i++)
      v.setZ(i, 0.12 * Math.sin(4 * v.getX(i) + v.getY(i)));
    sheet.computeVertexNormals();
    return sheet;
  }, []);
  useFrame(() => {
    const mesh = ref.current;
    let n = 0;
    if (!s.calm && s.t > 0.35 && s.t < 7.85) {
      for (let i = 0; i < 52; i++) {
        let t = i / 52;
        if (t * 8 < s.t || t * 8 > s.t + 1.5) continue;
        const p = path.getPoint(t);
        p.x += (i % 2 ? 1 : -1) * (6.4 + 1.6 * Math.sin(17 * t));
        p.y += Math.cos(60 * t) * 3.3;
        const v = p.clone().project(s.cam);
        const edge = Math.abs(v.x);
        if (v.z > 1 || v.z < 0 || edge < 0.92 || edge > 1.28) continue;
        dummy.position.copy(p);
        dummy.rotation.set(0.5 * Math.sin(t * 41), i + s.t * 0.34, 0.31 * i);
        dummy.scale.setScalar(
          Math.min(1, 18 * (edge - 0.92)) *
            clamp((s.t - 0.35) * 6) *
            clamp((7.85 - s.t) * 6),
        );
        dummy.updateMatrix();
        mesh.setMatrixAt(n++, dummy.matrix);
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh
      ref={ref}
      args={[geometry, undefined, 52]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        color="#87a8ff"
        roughness={0.22}
        metalness={0.36}
        transparent
        opacity={0.32}
        side={T.DoubleSide}
      />
    </instancedMesh>
  );
}
function Camera({ s }) {
  const { gl, invalidate, camera } = useThree(),
    light = useRef();
  useLayoutEffect(() => {
    s.invalidate = invalidate;
    gl.domElement.addEventListener("webglcontextlost", s.fail);
    return () => {
      s.invalidate = null;
      gl.domElement.removeEventListener("webglcontextlost", s.fail);
    };
  }, []);
  useFrame(() => {
    camera.copy(s.cam);
    camera.updateMatrixWorld();
    light.current.position
      .set(5 * s.x, 4 * s.y, -9)
      .applyMatrix4(camera.matrixWorld);
  }, -5);
  return (
    <>
      <ambientLight intensity={2.18} />
      <directionalLight position={[3, 7, 9]} intensity={1.36} />
      <pointLight ref={light} color="#e1ebff" distance={32} intensity={30} />
    </>
  );
}
function Scene({ s, font }) {
  const [index, setIndex] = useState(Math.round(s.t)),
    [revision, set] = useState(0);
  useEffect(() => {
    s.resize = () => set((k) => k + 1);
    return () => (s.resize = null);
  }, []);
  useFrame(() => {
    const i = Math.round(s.t);
    if (i !== index) setIndex(i);
  });
  return (
    <>
      <Camera s={s} />
      <Trail s={s} />
      <Leaves s={s} />
      {s.w > 740 && (
        <group key={revision}>
          {s.stages.flatMap((el, i) =>
            Math.abs(i - index) <= 1
              ? [...el.querySelectorAll("h2,.stats strong")].map((e, j) => (
                  <Title key={i + "-" + j} el={e} s={s} font={font} />
                ))
              : [],
          )}
          {Math.abs(index - 2) <= 1 && <Wall s={s} />}
        </group>
      )}
    </>
  );
}
class Boundary extends React.Component {
  state = { error: false };
  static getDerivedStateFromError() {
    return { error: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.error ? null : this.props.children;
  }
}
export function mountWorld(s, font) {
  s.cameraAt = cameraAt;
  s.cam = cameraAt(s.t, s.w, s.h, s.x, s.y, s.zoom);
  const root = createRoot(document.getElementById("solid"));
  s.fail = () => {
    document.documentElement.classList.remove("with-cards");
    document
      .querySelectorAll(".cast")
      .forEach((e) => e.classList.remove("cast"));
    queueMicrotask(() => root.unmount());
  };
  // Render alongside the print layer directly into a multisampled framebuffer.
  root.render(
    <Boundary fail={s.fail}>
      <Canvas
        frameloop="demand"
        dpr={Math.min(2, Math.max(1.5, devicePixelRatio))}
        gl={{
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        }}
        onCreated={({ gl }) => {
          gl.toneMapping = T.NoToneMapping;
          gl.setClearColor(0, 0);
        }}
      >
        <Suspense fallback={null}>
          <Scene s={s} font={font} />
        </Suspense>
      </Canvas>
    </Boundary>,
  );
}
