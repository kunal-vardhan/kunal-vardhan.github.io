import Lenis from "lenis";
import { gsap } from "gsap";
import {
  configurePath,
  cameraAt,
  typography,
  clamp,
  progress,
  smooth,
} from "./journey.mjs";
import { paperScene } from "./scene-model.mjs";

const $ = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];
const html = document.documentElement,
  stops = all(".stop"),
  rail = $("#rail"),
  sections = stops.map((s) => s.getAttribute("aria-label"));
const cards = all(".sample"),
  mq = matchMedia("(prefers-reduced-motion: reduce)");
const state = {
  x: 0,
  y: 0,
  t: 0,
  clock: 0,
  start: 0,
  hover: 0,
  zoom: 0,
  webgl: false,
  low:
    matchMedia("(pointer: coarse)").matches ||
    navigator.hardwareConcurrency < 5 ||
    navigator.deviceMemory < 4,
  remove: new URLSearchParams(location.search).get("hero") === "off",
  cards: cards.map(() => ({ offset: 0, speed: 0, dim: 0 })),
  activeCard: -1,
};
let current = 0,
  mouseX = 0,
  mouseY = 0,
  chosen = -1,
  dirty = true,
  lenis,
  calm = mq.matches;
const menu = $("#menu"),
  nav = $("#site-nav");
menu.onclick = () => {
  menu.setAttribute("aria-expanded", String(nav.classList.toggle("open")));
};
document.addEventListener("click", (e) => {
  if (!menu.contains(e.target)) {
    nav.classList.remove("open");
    menu.setAttribute("aria-expanded", "false");
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && nav.classList.contains("open")) menu.click();
});
for (const btn of all("[data-show]"))
  btn.onclick = () => {
    document.getElementById(btn.dataset.show).showModal();
    lenis?.stop();
  };
for (const d of all("dialog")) {
  d.onclose = () => {
    lenis?.start();
    dirty = true;
  };
  d.onclick = (e) => {
    if (e.target === d && e.clientX < d.getBoundingClientRect().left) d.close();
  };
}
function switcher(group, panels) {
  const el = $(group);
  el.hidden = false;
  const items = all(group + " button"),
    cards = all(panels);
  el.role = "tablist";
  items.forEach((b, k) => {
    b.role = "tab";
    b.id ||= cards[k].id + "-tab";
    b.setAttribute("aria-controls", cards[k].id);
    cards[k].role = "tabpanel";
    cards[k].setAttribute("aria-labelledby", b.id);
  });
  function select(i) {
    items.forEach((b, k) => {
      b.setAttribute("aria-selected", i === k);
      b.tabIndex = i === k ? 0 : -1;
      cards[k].hidden = i !== k;
    });
  }
  items.forEach((b, i) => {
    b.onclick = () => select(i);
    b.onkeydown = (e) => {
      if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
        let k =
          (i + (e.key === "ArrowLeft" ? -1 : 1) + items.length) % items.length;
        select(k);
        items[k].focus();
      }
    };
  });
  select(0);
}
switcher(".process-tabs", ".process-step");
switcher(".feedback-options", ".feedback-panel");
const go = (i) => {
  const dest = stops[i].offsetTop;
  if (lenis)
    lenis.scrollTo(dest, {
      duration: Math.min(2.45, 1 + Math.abs(current - i) * 0.25),
    });
  else scrollTo(0, dest);
};
stops.forEach((el, i) => {
  const b = document.createElement("button");
  b.innerHTML = "<span>" + sections[i] + "</span>";
  b.ariaLabel = sections[i];
  b.onclick = () => go(i);
  rail.append(b);
});
$("#next").onclick = () => go((current + 1) % 7);
for (const a of all('a[href^="#"]'))
  a.addEventListener("click", (e) => {
    let i = stops.findIndex((s) => s.id === a.hash.slice(1));
    if (a.hash === "#main") i = 0;
    if (i < 0) return;
    e.preventDefault();
    go(i);
    if (a.classList.contains("skip"))
      $(".primary").focus({ preventScroll: true });
  });
function mode(v) {
  calm = v;
  state.calm = v;
  html.classList.toggle("calm", v);
  $("#motion span").textContent = v ? "Motion off" : "Motion on";
  $("#motion").setAttribute("aria-pressed", String(!v));
  lenis?.destroy();
  lenis = null;
  if (!v)
    lenis = new Lenis({
      duration: 1.03,
      smoothWheel: true,
      syncTouch: false,
      prevent: (node) => !!node.closest?.("dialog"),
    });
  if (v && html.classList.contains("flight"))
    scrollTo(0, stops[current].offsetTop);
  state.modeChanged?.(v);
  dirty = true;
}
mode(calm);
mq.addEventListener("change", (e) => mode(e.matches));
$("#motion").onclick = () => mode(!calm);
let px = 0,
  py = 0;
addEventListener(
  "pointermove",
  (e) => {
    if (e.pointerType === "mouse") {
      px = (e.clientX / innerWidth) * 2 - 1;
      py = 1 - (e.clientY / innerHeight) * 2;
    }
  },
  { passive: true },
);
document.documentElement.addEventListener("pointerleave", () => (px = py = 0));
cards.forEach((a, i) => {
  a.onpointerenter = (e) => {
    if (e.pointerType !== "touch") chosen = i;
  };
  a.onpointerleave = () => (chosen = -1);
  a.onfocus = () => (chosen = i);
  a.onblur = () => (chosen = -1);
});
function dimensions() {
  cards.forEach((a, i) => {
    const roll = a.querySelector(".roll");
    state.cards[i].travel = Math.max(
      0,
      roll.offsetHeight - a.querySelector(".window").clientHeight,
    );
    state.cards[i].roll = roll;
  });
  dirty = true;
}
const watch = new ResizeObserver(dimensions);
all(".roll").forEach((el) => watch.observe(el));
function sampleMotion(dt) {
  const hot = (state.activeCard =
      current === 4 && Math.abs(state.t - 4) < 0.05 ? chosen : -1),
    ease = 1 - Math.exp(-dt * 5.6);
  state.zoom += ((hot < 0 || calm ? 0 : 1) - state.zoom) * ease;
  state.hover += ((hot < 0 || calm ? 0 : hot - 1) - state.hover) * ease;
  state.cards.forEach((item, i) => {
    const v = !calm && hot === i && item.offset < 1 ? 0.04 : 0;
    item.speed += (v - item.speed) * ease;
    if (calm) {
      item.speed = 0;
      item.offset = 0;
      item.dim = 0;
    }
    item.offset = clamp(item.offset + item.speed * dt);
    if (hot === i) item.rewind = 0;
    else if (item.offset > 0 && !calm) {
      item.rewind = (item.rewind || 0) + dt;
      if (item.rewind > 0.85) item.offset *= Math.exp(-dt * 2.1);
      if (item.offset < 0.00001) item.offset = 0;
    }
    item.dim +=
      ((!calm && hot !== -1 && hot !== i ? 0.34 : 0) - item.dim) * ease;
    if (
      item.roll &&
      (item.last !== item.offset || item.travel !== item.previousTravel)
    ) {
      item.roll.style.transform =
        "translate3d(0," + -item.offset * item.travel + "px,0)";
      item.last = item.offset;
      item.previousTravel = item.travel;
    }
  });
}
async function begin() {
  const font = await fetch("/world-assets/gentilis-regular.json").then((r) =>
    r.json(),
  );
  const draw = paperScene($("#paper"), state, font);
  html.classList.add("flight");
  const resize = () => {
    state.w = document.documentElement.clientWidth;
    state.h = innerHeight;
    state.dpr = Math.min(devicePixelRatio, state.low ? 1.2 : 1.65);
    configurePath(state.w, state.h);
    state.letters = typography(state.w, state.h, font);
    dimensions();
    state.resize?.();
    dirty = true;
  };
  resize();
  addEventListener("resize", resize);
  addEventListener("scroll", () => (dirty = true), { passive: true });
  let previous = -1,
    priorTime = 0,
    origin = performance.now(),
    lastT = -1;
  function update(time) {
    const now = performance.now(),
      dt = Math.min(0.18, (now - priorTime) / 1000);
    if (document.hidden || $("dialog[open]")) return;
    if (calm && !dirty) return;
    lenis?.raf(now);
    let s = 0;
    while (s < 6 && scrollY >= stops[s + 1].offsetTop - 1) s++;
    let fraction = clamp(
      (scrollY - stops[s].offsetTop) / stops[s].offsetHeight,
    );
    const raw = s + (s === 6 ? 0 : fraction);
    const t = calm ? s : progress(raw);
    current = Math.round(t);
    if (previous !== current) {
      stops.forEach((el, i) => {
        el.classList.toggle("active", i === current);
        el.inert = i !== current;
        const b = rail.children[i];
        if (i === current) b.setAttribute("aria-current", "step");
        else b.removeAttribute("aria-current");
      });
      $("#next span").textContent =
        current === 0
          ? "Scroll to explore"
          : current === 6
            ? "Back to top"
            : sections[current + 1];
      html.dataset.section = stops[current].id;
      if (current === 4) {
        all(".roll img").forEach((e) => (e.loading = "eager"));
        dimensions();
      }
      previous = current;
      dirty = true;
    }
    let fade = calm ? 1 : 1 - smooth((Math.abs(current - t) - 0.032) / 0.22);
    if (!calm && current === 6) fade = smooth((t - 5.76) / 0.215);
    stops[current].style.setProperty("--fade", fade);
    stops[current].inert = fade < 0.1;
    if (
      !dirty &&
      Math.abs(t - lastT) < 0.000001 &&
      dt < (state.low ? 1 / 30 : 1 / 62)
    )
      return;
    sampleMotion(dt);
    priorTime = now;
    lastT = t;
    dirty = false;
    state.start = calm ? 0 : 1 - smooth((now - origin) / 1250);
    state.t = t;
    state.clock += calm ? 0 : dt;
    state.x = calm ? 0 : state.x + (px - state.x) * (1 - Math.exp(-dt * 3.4));
    state.y = calm ? 0 : state.y + (py - state.y) * (1 - Math.exp(-dt * 3.4));
    state.cam = cameraAt(
      t,
      state.w,
      state.h,
      state.x,
      state.y,
      state.hover,
      state.zoom,
      state.cam,
    );
    draw();
    state.invalidate?.();
  }
  update(0);
  gsap.ticker.add(update);
  state.refresh = () => {
    dirty = true;
  };
  const probe = document.createElement("canvas"),
    gl = probe.getContext("webgl2");
  if (gl) {
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    import("./world.jsx")
      .then((m) => m.mountWorld(state, font))
      .catch((err) => console.warn("Using the canvas renderer", err));
  }
  const hash = location.hash.slice(1),
    target = document.getElementById(hash);
  if (target) {
    const scene = target.closest(".stop");
    if (scene) scrollTo(0, scene.offsetTop);
    const d = target.closest("dialog");
    if (d) d.showModal();
  }
}
begin().catch((e) => {
  console.error(e);
  html.classList.remove("flight");
  stops.forEach((s) => (s.inert = false));
  lenis?.destroy();
});
