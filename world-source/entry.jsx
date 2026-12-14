import Lenis from "lenis";
import { gsap } from "gsap";
import { progress, advance, clamp } from "./journey.mjs";
const root = document.documentElement;
const stages = [...document.querySelectorAll("[data-stage]")];
const cards = [...document.querySelectorAll(".sample")].map((el) => ({
  el,
  window: el.querySelector(".window"),
  roll: el.querySelector(".roll"),
  offset: 0,
  speed: 0,
  dim: 0,
}));
const s = {
  cards,
  stages,
  x: 0,
  y: 0,
  t: 0,
  zoom: 0,
  active: -1,
  low:
    matchMedia("(pointer:coarse)").matches ||
    navigator.hardwareConcurrency < 5 ||
    navigator.deviceMemory < 4,
};
let lenis,
  tx = 0,
  ty = 0,
  hot = -1,
  prev = 0,
  dirty = true;
function mode() {
  lenis?.destroy();
  lenis = null;
  s.calm = root.classList.contains("calm");
  if (!s.calm)
    lenis = new Lenis({
      duration: 0.94,
      anchors: { offset: 0 },
      stopInertiaOnNavigate: true,
      prevent: (node) => node.closest?.("dialog,.brand-window"),
    });
  dirty = true;
}
mode();
addEventListener("studio-motion", mode);
for (const [i, c] of cards.entries()) {
  c.el.onpointerenter = (e) => {
    if (e.pointerType !== "touch") hot = i;
  };
  c.el.onfocus = () => (hot = i);
  c.el.onpointerleave = c.el.onblur = () => (hot = -1);
}
addEventListener(
  "pointermove",
  (e) => {
    if (e.pointerType === "mouse") {
      tx = (e.clientX / innerWidth) * 2 - 1;
      ty = 1 - (e.clientY / innerHeight) * 2;
    }
  },
  { passive: true },
);
const observer = new ResizeObserver(measure);
function measure() {
  s.w = root.clientWidth;
  s.h = innerHeight;
  s.centres = stages.map(
    (el) => el.offsetTop + el.offsetHeight * 0.5 - s.h * 0.5,
  );
  s.centres[0] = 0;
  s.centres[8] = root.scrollHeight - innerHeight;
  for (const c of cards)
    c.travel = Math.max(0, c.roll.offsetHeight - c.window.clientHeight);
  s.resize?.();
  dirty = true;
}
measure();
stages.forEach((el) => observer.observe(el));
cards.forEach((c) => observer.observe(c.roll));
addEventListener("resize", measure);
addEventListener("scroll", () => (dirty = true), { passive: true });
function update() {
  const now = performance.now(),
    dt = Math.min(0.095, (now - prev) / 1000);
  if (document.hidden || document.querySelector("dialog[open]")) return;
  lenis?.raf(now);
  const busy =
    (hot >= 0 && (s.zoom < 0.999 || cards[hot].offset < 1)) ||
    cards.some(
      (c) => (c.offset > 0 && c.offset < 1) || (c.offset === 1 && hot < 0),
    ) ||
    Math.abs(s.x - tx) + Math.abs(s.y - ty) > 0.002 ||
    (hot < 0 && s.zoom > 0.001);
  if (!dirty && (s.calm || !busy || dt < 0.014)) return;
  dirty = false;
  prev = now;
  const ease = 1 - Math.exp(-5 * dt);
  s.x = s.calm ? 0 : s.x + (tx - s.x) * ease;
  s.y = s.calm ? 0 : s.y + (ty - s.y) * ease;
  s.t = progress(scrollY, s.centres);
  s.active = s.calm ? -1 : hot;
  s.zoom = s.calm ? 0 : s.zoom + ((hot < 0 ? 0 : 1) - s.zoom) * ease;
  if (s.cameraAt) s.cam = s.cameraAt(s.t, s.w, s.h, s.x, s.y, s.zoom, s.cam);
  cards.forEach((c, i) => {
    advance(c, dt, i === hot, s.calm);
    c.dim += ((!s.calm && hot >= 0 && hot !== i ? 0.3 : 0) - c.dim) * ease;
    const y = -c.offset * c.travel;
    if (c.y !== y) {
      c.roll.style.transform = "translate3d(0," + y + "px,0)";
      c.y = y;
    }
  });
  s.invalidate?.();
}
s.refresh = () => (dirty = true);
update();
gsap.ticker.add(update);
if (!s.low && !s.calm && !navigator.connection?.saveData) {
  const probe = document.createElement("canvas");
  const gl = probe.getContext("webgl2", { failIfMajorPerformanceCaveat: true });
  if (gl) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    Promise.all([
      import("./world.jsx"),
      fetch("/studio/type.json").then((r) => r.json()),
      document.fonts.ready,
    ])
      .then(([app, font]) => app.mountWorld(s, font))
      .catch(() => s.fail?.());
  }
}
