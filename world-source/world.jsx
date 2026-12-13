import React, {
  Suspense,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei/core/RoundedBox.js";
import { Text3D } from "@react-three/drei/core/Text3D.js";
import {
  EffectComposer,
  Bloom,
  DepthOfField,
} from "@react-three/postprocessing";
import * as T from "three";
import {
  letterPose,
  hoops,
  cardGeometry,
  anchor,
  at,
  clamp,
} from "./journey.mjs";

function Type({ s, font, group }) {
  const refs = useRef([]);
  const letters = s.letters.filter((l) => l.i === group && (l.i || !s.remove));
  useFrame(() => {
    for (const [i, l] of letters.entries()) {
      let m = refs.current[i];
      if (!m) continue;
      const a = letterPose(l, s.t, s.start);
      m.visible = a.alpha > 0.01;
      m.position.copy(a.pos);
      m.rotation.set(0, a.rotation, a.angle);
      if (group === 6) m.quaternion.premultiply(s.cam.quaternion);
      m.material.opacity = a.alpha;
    }
  });
  return letters.map((l, i) => (
    <Text3D
      key={i}
      ref={(el) => {
        refs.current[i] = el;
      }}
      font={font}
      size={l.sz}
      height={l.sz * 0.082}
      bevelEnabled
      bevelSize={l.sz * 0.006}
      bevelThickness={l.sz * 0.008}
      bevelSegments={2}
      curveSegments={s.low ? 5 : 10}
      castShadow
      receiveShadow
    >
      {l.c}
      <meshStandardMaterial
        transparent
        color={group === 4 ? "#d5ecff" : group === 6 ? "#5b321d" : "#ffddae"}
        roughness={0.42}
        metalness={0.24}
      />
    </Text3D>
  ));
}
function Pages({ s }) {
  const pool = useRef([]);
  const maps = useMemo(
    () =>
      s.paperMaps.map((canvas) => {
        const texture = new T.CanvasTexture(canvas);
        texture.colorSpace = T.SRGBColorSpace;
        texture.anisotropy = 2;
        return texture;
      }),
    [],
  );
  const sheet = useMemo(() => {
    const plane = new T.PlaneGeometry(1, 1.39, 16, 3);
    const vertices = plane.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i),
        y = vertices.getY(i);
      vertices.setZ(i, 0.15 * Math.cos(x * 4.8) + x * y * 0.18);
      vertices.setY(i, y + 0.06 * Math.sin(x * 5));
    }
    plane.computeVertexNormals();
    return plane;
  }, []);
  useEffect(
    () => () => {
      sheet.dispose();
      maps.forEach((t) => t.dispose());
    },
    [maps, sheet],
  );
  useFrame(() => {
    pool.current.forEach((mesh, i) => {
      if (!mesh) return;
      const o = s.sheets[i];
      mesh.visible = !!o;
      if (!o) return;
      mesh.position.copy(o.p);
      mesh.position.y -= (Math.sin(s.clock * 0.36 + o.v) * 3) / o.k;
      mesh.rotation.set(
        0.09 * Math.sin(s.clock * 0.21 + o.v),
        o.yaw * 0.82,
        -o.tilt - 0.04 * Math.sin(s.clock * 0.22 + o.v),
        "ZYX",
      );
      mesh.scale.setScalar(o.width);
      mesh.material.opacity = o.opacity;
      mesh.material.map = maps[o.v % maps.length];
    });
  });
  return Array.from({ length: 32 }, (_, i) => (
    <mesh
      key={i}
      geometry={sheet}
      visible={false}
      receiveShadow
      ref={(m) => {
        pool.current[i] = m;
      }}
    >
      <meshStandardMaterial
        map={maps[0]}
        side={T.DoubleSide}
        transparent
        depthWrite={false}
        color="#f4e7cd"
        roughness={0.89}
      />
    </mesh>
  ));
}
function Funnel({ s }) {
  return hoops(s.w, s.h).map(({ p, r }, i) => (
    <group position={p} key={i}>
      <mesh>
        <torusGeometry args={[r, r * 0.023, 12, 100]} />
        <meshStandardMaterial
          color="#ffd292"
          metalness={0.62}
          roughness={0.35}
          emissive="#683912"
        />
      </mesh>
      <mesh>
        <torusGeometry args={[r * 1.045, r * 0.003, 6, 96]} />
        <meshBasicMaterial color="#f9ce8d" />
      </mesh>
    </group>
  ));
}
function Nodes({ s }) {
  const group = useRef();
  const geometry = useMemo(() => new T.IcosahedronGeometry(0.085, 1), []);
  useLayoutEffect(() => {
    let o = new T.Object3D();
    for (let i = 0; i < 50; i++) {
      let a = i * 2.4,
        rad = 5 + (i % 5);
      o.position.copy(at(2));
      o.position.x += (Math.sin(a) * rad * s.w) / s.h;
      o.position.y += Math.cos(a) * rad * 0.73;
      o.position.z -= 12 + (i % 9);
      o.scale.setScalar(0.3 + (i % 6) * 0.17);
      o.updateMatrix();
      group.current.setMatrixAt(i, o.matrix);
    }
    group.current.instanceMatrix.needsUpdate = true;
  }, [s.w, s.h]);
  return (
    <instancedMesh
      ref={group}
      args={[geometry, undefined, 50]}
      frustumCulled={false}
    >
      <meshStandardMaterial
        color="#fff1c5"
        emissive="#f7a03a"
        emissiveIntensity={1.4}
      />
    </instancedMesh>
  );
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
  c.width = Math.min(840, Math.floor(max / scale));
  c.height = Math.round(scale * c.width);
  const ctx = c.getContext("2d");
  let y = 0;
  for (const im of imgs) {
    let h = (im.naturalHeight / im.naturalWidth) * c.width;
    ctx.drawImage(im, 0, Math.round(y), c.width, Math.ceil(h));
    y += h;
  }
  const tex = new T.CanvasTexture(c);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}
function Wall({ s }) {
  const { gl } = useThree(),
    [maps, setMaps] = useState(null),
    refs = useRef([]);
  const layout = cardGeometry(s.w, s.h);
  useEffect(() => {
    let done = false,
      textures = [];
    Promise.all(
      [...document.querySelectorAll(".roll")].map((el) =>
        screenshot(el, Math.min(gl.capabilities.maxTextureSize, 8192)),
      ),
    )
      .then((arr) => {
        if (done) {
          arr.forEach((m) => m.dispose());
          return;
        }
        textures = arr;
        setMaps(arr);
        s.refresh();
      })
      .catch(() => {});
    return () => {
      done = true;
      textures.forEach((m) => m.dispose());
      document.documentElement.classList.remove("with-cards");
    };
  }, []);
  useFrame(() => {
    if (!maps) return;
    const visible = s.t > 3.72 && s.t < 4.37;
    document.documentElement.classList.toggle("with-cards", visible);
    for (let i = 0; i < 3; i++) {
      const m = maps[i],
        v = s.cards[i],
        ref = refs.current[i];
      let part = clamp(
        ((m.image.width / m.image.height) * layout[i].height) / layout[i].width,
      );
      m.repeat.y = part;
      m.offset.y = (1 - part) * (1 - v.offset);
      if (ref) {
        ref.parent.visible = visible;
        ref.material.color.setScalar(1 - v.dim * 1.7);
        ref.parent.position.z =
          layout[i].p.z + (s.activeCard === i ? s.zoom * 0.39 : 0);
      }
    }
  });
  return (
    maps &&
    layout.map(({ width, height, p, angle }, i) => (
      <group key={i} position={p} rotation-y={angle}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[width, height, 0.17]} />
          <meshStandardMaterial
            color="#d2ddea"
            metalness={0.35}
            roughness={0.38}
          />
        </mesh>
        <mesh
          ref={(e) => {
            refs.current[i] = e;
          }}
          position-z={0.092}
        >
          <planeGeometry args={[width - 0.14, height - 0.14]} />
          <meshBasicMaterial map={maps[i]} toneMapped={false} />
        </mesh>
      </group>
    ))
  );
}
function Final({ s }) {
  const rect = document.querySelector(".email").getBoundingClientRect(),
    m = useRef(),
    d = 11;
  const p = anchor(6, 0.5, (rect.top + rect.height / 2 + 3) / s.h, d, s.w, s.h);
  const h = ((rect.height + 5) * d) / s.h;
  useFrame(() => {
    if (!m.current) return;
    m.current.visible = s.t > 5.92;
    m.current.quaternion.copy(s.cam.quaternion);
  });
  return (
    <RoundedBox
      ref={m}
      position={p}
      args={[((rect.width + 4) * d) / s.h, h, 0.28]}
      radius={Math.min(h / 2, 0.14)}
      smoothness={4}
    >
      <meshStandardMaterial color="#754022" metalness={0.38} roughness={0.57} />
    </RoundedBox>
  );
}
function Camera({ s }) {
  const { camera, invalidate, gl } = useThree(),
    light = useRef(),
    entered = useRef(false);
  useLayoutEffect(() => {
    s.invalidate = invalidate;
    const lost = () => s.fail();
    gl.domElement.addEventListener("webglcontextlost", lost);
    return () => {
      gl.domElement.removeEventListener("webglcontextlost", lost);
      s.invalidate = null;
    };
  }, []);
  useFrame(() => {
    camera.copy(s.cam);
    camera.updateMatrixWorld(true);
    light.current.position.set(
      camera.position.x + s.x * 6,
      camera.position.y + s.y * 4,
      camera.position.z - 8,
    );
    if (!entered.current) {
      entered.current = true;
      s.webgl = true;
      s.refresh();
    }
  }, -10);
  return (
    <pointLight ref={light} color="#ffd6a1" distance={38} intensity={55} />
  );
}
function Scene({ s, font }) {
  const [index, setIndex] = useState(Math.round(s.t)),
    [size, setSize] = useState(0),
    [calm, setCalm] = useState(s.calm);
  useEffect(() => {
    s.resize = () => setSize((k) => k + 1);
    s.modeChanged = setCalm;
    return () => {
      s.resize = s.modeChanged = null;
    };
  }, []);
  useFrame(() => {
    let n = Math.round(s.t);
    if (n !== index) setIndex(n);
  });
  const target = useMemo(() => {
    let o = new T.Object3D();
    o.position.copy(at(index));
    o.position.z -= 18;
    return o;
  }, [index]);
  return (
    <>
      <primitive object={target} />
      <fogExp2
        attach="fog"
        args={[index === 4 ? "#0a192a" : "#140f0b", 0.009]}
      />
      {!s.low && <Pages s={s} />}
      <ambientLight intensity={1.65} color="#fff2df" />
      <directionalLight
        position={at(index).add(new T.Vector3(-12, 16, 12))}
        target={target}
        color="#fff1cf"
        intensity={2.15}
        castShadow={!s.low}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.02}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      <group key={size}>
        {[index - 1, index, index + 1]
          .filter((i) => i >= 0 && i <= 6)
          .map((i) => (
            <group
              key={i}
              ref={(g) => {
                if (g) g.visible = i === index;
              }}
            >
              <Type s={s} font={font} group={i} />
            </group>
          ))}
        {index === 2 && <Nodes s={s} />}
        {index === 3 && <Funnel s={s} />}
        {Math.abs(index - 4) <= 1 && !s.low && s.w > 730 && s.h > 620 && (
          <Wall s={s} />
        )}
        {index === 6 && <Final s={s} />}
      </group>
      <Camera s={s} />
      {!s.low && !calm && (
        <EffectComposer multisampling={0}>
          <DepthOfField
            worldFocusDistance={16}
            worldFocusRange={28}
            bokehScale={0.1}
            resolutionScale={0.5}
          />
          <Bloom mipmapBlur intensity={0.08} luminanceThreshold={1.38} />
        </EffectComposer>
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
  const root = createRoot(document.getElementById("solid"));
  s.fail = () => {
    s.webgl = false;
    document.documentElement.classList.remove("with-cards");
    s.refresh();
    queueMicrotask(() => root.unmount());
  };
  root.render(
    <Boundary fail={s.fail}>
      <Canvas
        dpr={[1, s.low ? 1.2 : 1.65]}
        shadows={!s.low}
        frameloop="demand"
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl }) => {
          gl.setClearColor(0, 0);
          gl.toneMapping = T.NoToneMapping;
        }}
      >
        <Suspense fallback={null}>
          <Scene s={s} font={font} />
        </Suspense>
      </Canvas>
    </Boundary>,
  );
}
