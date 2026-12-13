import { Vector3 } from "three";
import {
  at,
  noise,
  smooth,
  anchor,
  project,
  clamp,
  letterPose,
  hoops,
  atmosphere,
} from "./journey.mjs";
const words = [
  "Search intent",
  "Content strategy",
  "API platforms",
  "B2B SaaS",
  "Discovery",
  "Product stories",
  "Digital adoption",
  "Organic growth",
  "Technical SEO",
];
const safelyOutside = (x, y, w, h) =>
  Math.abs(x) > 4 * w || Math.abs(y) > 4 * h;
export function paperTexture(i) {
  let s = document.createElement("canvas");
  s.width = 400;
  s.height = 556;
  const c = s.getContext("2d"),
    g = c.createLinearGradient(0, 0, 400, 500);
  g.addColorStop(0, "#baa181");
  g.addColorStop(0.27, "#fff3d9");
  g.addColorStop(0.7, "#edd6ae");
  g.addColorStop(1, "#98724e");
  c.fillStyle = g;
  c.fillRect(0, 0, 400, 556);
  c.fillStyle = "#5a3827";
  c.fillRect(30, 38, 340, 2);
  c.font = "14px Arial";
  c.fillText("K U N A L    V A R D H A N", 30, 30);
  c.font = "italic 38px Georgia";
  c.fillText(words[i % 9], 30, 100, 340);
  c.font = "15px Georgia";
  const lines = [
    "Content marketing and SEO for B2B SaaS teams.",
    "I help buyers find your product, understand how",
    "it works and see why they’d choose it.",
    "The research, briefs and decisions behind the work.",
    "A product comparison built around the buyer’s",
    "decision. What are buyers trying to figure out?",
  ];
  for (let k = 0; k < 18; k++) {
    let y = 140 + k * 20 + (k > 5 ? 14 : 0) + (k > 11 ? 14 : 0);
    if (i % 3 === 1 && k < 6) {
      if (k === 0) {
        c.fillStyle = "#5e4233";
        c.fillRect(30, 126, 337, 110);
        c.fillStyle = "#ffedc8";
        c.font = "italic 92px Georgia";
        c.fillText("Aa", 56, 212);
        c.font = "15px Georgia";
        c.fillStyle = "#5e4233";
      }
      continue;
    }
    c.fillText(lines[(k + i) % 6], 30, y, 338);
  }
  c.fillRect(30, 526, 340, 1);
  return s;
}
function outlines(data) {
  const letters = {};
  for (let [c, g] of Object.entries(data.glyphs)) {
    if (!g.o) continue;
    const a = g.o.trim().split(/ +/),
      p = new Path2D(),
      n = () => Number(a.shift()) / data.resolution;
    while (a.length) {
      let act = a.shift(),
        x = n(),
        y = -n();
      if (act === "m") p.moveTo(x, y);
      if (act === "l") p.lineTo(x, y);
      if (act === "q") p.quadraticCurveTo(n(), -n(), x, y);
      if (act === "b") p.bezierCurveTo(n(), -n(), n(), -n(), x, y);
    }
    letters[c] = p;
  }
  return letters;
}
export function paperScene(canvas, state, font) {
  const ctx = canvas.getContext("2d", { alpha: false }),
    glyphs = outlines(font),
    papers = Array.from({ length: 6 }, (_, i) => paperTexture(i));
  state.paperMaps = papers;
  state.sheets = [];
  let w,
    h,
    ratio,
    cam,
    clock,
    t,
    blue,
    light,
    small,
    points = [];
  const projection = (p) => project(cam, p, w, h);
  function flare(x, y, r, col, n = 1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + col + "," + n + ")");
    g.addColorStop(0.27, "rgba(" + col + "," + n * 0.42 + ")");
    g.addColorStop(1, "rgba(" + col + ",0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function scenePoint(i, x, y, d) {
    return anchor(i, x, y, d, w, h);
  }
  function layout() {
    points = [];
    for (let i = 0; i < 6; i++) {
      let count = i === 1 ? 24 : i === 0 ? 18 : 10;
      for (let j = 0; j < count; j++) {
        let v = i * 31 + j,
          side = j % 2 ? -1 : 1,
          z = 6 + noise(v + 100) * 41,
          px = 0.5 + side * (0.345 + noise(v + 5) * 0.28),
          py = noise(v + 29) * 1.12 - 0.06,
          size = 0.025 + noise(v + 91) * 0.088;
        if (i === 0 && j < 8) {
          [px, py, z, size] = [
            [0.062, 0.35, 9, 0.127],
            [0.913, 0.325, 11, 0.144],
            [0.158, 0.655, 14, 0.079],
            [0.872, 0.698, 16, 0.085],
            [0.219, 0.166, 18, 0.048],
            [0.776, 0.156, 19, 0.045],
            [-0.018, 0.8, 6, 0.139],
            [1.025, 0.79, 5, 0.133],
          ][j];
          if (small) {
            px = px < 0.5 ? px * 0.45 : 1 - (1 - px) * 0.45;
            size *= 0.55;
          }
        }
        if (i === 1) {
          px = 0.5 + side * (0.32 + noise(v) * 0.25);
          size *= 0.89;
        }
        if (i > 1) size *= 0.55;
        if (i === 0 && j >= 10) py = 0.13 + py * 0.68;
        let letter = i === 0 ? [8, 9, 12, 17, 19].includes(j) : j % 3 === 1;
        if (i === 0 && j === 8) {
          px = 0.126;
          py = 0.51;
          size = 0.057;
        }
        if (i === 0 && j === 9) {
          px = 0.864;
          py = 0.496;
          size = 0.051;
        }
        points.push({
          i,
          j,
          v,
          p: scenePoint(i, px, py, z),
          width: (z * size * w) / h,
          tilt: (noise(v + 22) - 0.5) * 1.14,
          yaw: side * (0.3 + noise(v + 40) * 0.82),
          letter,
          alpha: i === 0 && j < 8 ? 0.92 : j < 5 ? 0.64 : 0.43,
        });
      }
    }
  }
  function leaves() {
    state.sheets.length = 0;
    const visible = [];
    for (const o of points) {
      if (Math.abs(o.i - t) > 1.16) continue;
      const [x, y, k, d] = projection(o.p),
        s = k * o.width;
      if (
        d < 0.6 ||
        d > 68 ||
        s < 2 ||
        x < -s * 2 ||
        x > w + 2 * s ||
        y < -2 * s ||
        y > h + 2 * s
      )
        continue;
      visible.push({ ...o, x, y, k, d, s });
    }
    visible.sort((a, b) => b.d - a.d);
    for (const o of visible) {
      const { x, y, s, d, v, j, i } = o;
      let a = o.alpha * clamp((68 - d) / 31) * clamp((d - 0.7) / 3);
      if (Math.abs(t - i) > 0.5) a *= 0.46;
      if (i === 1 && t < 0.7) a *= 0.4;
      if (i === 1 && j >= 7) a *= 0.65;
      if (i === 3 && x < w * 0.51 && y > h * 0.28 && y < h * 0.75) a *= 0.1;
      if (i === 0 && j >= 10) a *= 0.55;
      a *=
        clamp((y / h - 0.065) / 0.13, 0.1, 1) *
        clamp((0.95 - y / h) / 0.16, 0.12, 1);
      a *= 1 - smooth((t - 5.1) / 0.28);
      if (x > w * 0.165 && x < w * 0.835 && y > h * 0.16 && y < h * 0.83)
        a *= 0.21 + 0.79 * smooth(((t % 1) - 0.04) / 0.24);
      if (state.low && j > 12 && j % 2) continue;
      // The same camera and depth fade drive the GPU meshes and the canvas fallback.
      if (
        state.webgl &&
        !o.letter &&
        !state.low &&
        a > 0.01 &&
        state.sheets.length < 32
      ) {
        state.sheets.push({ ...o, opacity: a });
        continue;
      }
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(x, y + Math.sin(clock * 0.36 + v) * 3);
      ctx.rotate(o.tilt + 0.037 * Math.sin(v + clock * 0.22));
      ctx.scale(s, s);
      if (o.letter) {
        ctx.font = "italic 1.28px Georgia";
        ctx.textAlign = "center";
        ctx.fillStyle = "#81502a";
        let l = "&gS?WaR"[v % 7];
        ctx.fillText(l, 0.04, 0.36);
        ctx.fillStyle = blue ? "#91b5df" : "#ffd896";
        ctx.fillText(l, 0, 0.33);
      } else {
        const texture = papers[v % 6],
          n = state.low ? 8 : clamp(Math.ceil(s / 8), 7, 28);
        const side = o.yaw > 0 ? 1 : -1;
        const vertex = (u) => {
          const f = 1 / (1 + ((Math.sin(o.yaw) * o.width) / d) * u),
            b = 0.14 * Math.cos(u * 3.8 + v + clock * 0.16);
          return [
            u * Math.cos(o.yaw * 0.8) * f,
            (b + u * side * 0.21) * f,
            1.39,
          ];
        };
        for (let m = 0; m < n; m++) {
          let a = vertex(m / n - 0.5),
            b = vertex((m + 1) / n - 0.5);
          ctx.save();
          ctx.transform(b[0] - a[0], b[1] - a[1], 0, a[2], a[0], a[1] - 0.695);
          ctx.drawImage(texture, (400 * m) / n, 0, 400 / n, 556, 0, 0, 1.09, 1);
          ctx.fillStyle =
            "rgba(69,37,16," + (0.12 + 0.115 * Math.sin((m / n) * 5 + v)) + ")";
          ctx.fillRect(0, 0, 1.09, 1);
          ctx.restore();
        }
      }
      ctx.restore();
    }
  }
  function route() {
    const tail = clamp(t - 0.16, 0, 6),
      end = clamp(t + 1.52, 0, 6.02);
    const mult = small ? 0.75 : 1;
    const col = blue ? "131,188,250" : "255,173,78";
    for (let j = 0; j < (state.low ? 2 : 5); j++) {
      ctx.beginPath();
      let started = false;
      const samples = state.low ? 48 : 92;
      for (let i = 0; i <= samples; i++) {
        let phase = tail + ((end - tail) * i) / samples,
          pt = at(phase);
        pt.x +=
          (Math.sin(phase * 8 + 0.05 * j) * 5.8 +
            Math.sin(phase * 14 + j * 0.15) * 1.7) *
          mult;
        pt.y -= 5.8 + Math.sin(phase * 6 + j * 0.21) * 1.3;
        const [x, y, k, z] = projection(pt);
        if (z < 1) {
          started = false;
          continue;
        }
        if (!started) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
        started = true;
      }
      ctx.globalAlpha =
        (1 - smooth((t - 5.15) / 0.42)) *
        (0.09 + 0.91 * smooth((Math.abs(Math.round(t) - t) - 0.015) / 0.19));
      if (!j) {
        ctx.strokeStyle = "rgba(" + col + ",.07)";
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.strokeStyle = "rgba(" + col + ",.23)";
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      ctx.strokeStyle = "rgba(" + col + "," + (j ? 0.26 : 0.95) + ")";
      ctx.lineWidth = j ? 0.65 : 1.3;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // A pair of fine filament trails frame the page at each reading position.
    if (t < 5.6) {
      ctx.save();
      ctx.globalAlpha =
        (1 - smooth((t - 5.12) / 0.42)) *
        (1 - smooth((Math.abs(Math.round(t) - t) - 0.06) / 0.23));
      const v = clock * 0.13 + t * 3;
      for (let j = 0; j < 6; j++) {
        const y = h * (0.79 + 0.018 * Math.sin(v + 0.25 * j));
        ctx.beginPath();
        ctx.moveTo(-w * 0.1, h * (0.55 + j * 0.011));
        ctx.bezierCurveTo(
          0.22 * w,
          h * (1.15 - j * 0.01),
          0.37 * w,
          y,
          0.73 * w,
          h * (0.875 + j * 0.006),
        );
        ctx.bezierCurveTo(
          0.91 * w,
          h * (0.91 - j * 0.008),
          1.03 * w,
          h * (0.68 + j * 0.018),
          1.09 * w,
          h * 0.64,
        );
        ctx.strokeStyle = "rgba(" + col + "," + (j === 2 ? 0.64 : 0.17) + ")";
        ctx.lineWidth = j === 2 ? 1.35 : 0.68;
        ctx.stroke();
      }
      ctx.restore();
    }
    if (t > 5.32) {
      const blend = smooth((t - 5.3) / 0.69);
      ctx.save();
      ctx.globalAlpha = blend;
      const node = (u) => {
        const v = at(u),
          x = 0.09 - (v.z / 282) * 0.82,
          y = 0.785 + v.x * 0.006 + Math.sin(u * 1.95) * 0.038;
        return [x * w, (small ? 0.012 : 0) * h + y * h];
      };
      ctx.beginPath();
      for (let k = 0; k <= 240; k++) {
        let [x, y] = node(k / 40);
        if (k === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = "#d8914370";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.strokeStyle = "#a56132";
      ctx.lineWidth = 1.55;
      ctx.stroke();
      for (let i = 0; i < 7; i++) {
        const [x, y] = node(i);
        flare(x, y, 21, "225,139,46", 0.55);
        ctx.fillStyle = "#915125";
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
        if (!small) {
          ctx.font = "15px Body,Arial";
          ctx.textAlign = "center";
          ctx.fillText(
            [
              "Home",
              "About",
              "Skills",
              "Services",
              "Work",
              "Results",
              "Contact",
            ][i],
            x,
            y + 24,
          );
        }
      }
      ctx.restore();
    }
  }
  function dust() {
    const count = state.low ? 240 : 660;
    for (let i = 0; i < count; i++) {
      const z = noise(i + 35) * 80 + clock * 0.13,
        delta = ((z + t * -48 + 320) % 80) + 1;
      let x = (noise(i + 91) - 0.5) * 62,
        y = (noise(i + 440) - 0.5) * 36;
      x =
        w * 0.5 +
        ((x + Math.sin(i + clock * 0.12) * 0.24 - state.x * 0.21) * h) / delta;
      y =
        h * 0.5 +
        ((y + Math.cos(i + clock * 0.2) * 0.2 - state.y * 0.11) * h) / delta;
      if (x < 0 || y < 0 || x > w || y > h) continue;
      let r = clamp(16 / delta, 0.35, 1.6) * (0.35 + noise(i + 477));
      ctx.globalAlpha = 0.23 + noise(i + 12) * 0.6;
      ctx.fillStyle = light ? "#be7b46" : blue ? "#a2ddff" : "#ffd48b";
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      if (i % 7 === 0)
        flare(x, y, r * 7, blue ? "94,162,244" : "255,157,54", 0.39);
    }
    ctx.globalAlpha = 1;
  }
  function letters() {
    for (const l of state.letters) {
      if (Math.abs(t - l.i) > 0.55 || (!l.i && state.remove)) continue;
      const { pos, angle, rotation, alpha } = letterPose(l, t, state.start),
        [x, y, k, d] = projection(pos);
      if (d < 0.45 || alpha <= 0 || safelyOutside(x, y, w, h)) continue;
      const s = k * l.sz;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(s * Math.cos(rotation), s);
      const shape = glyphs[l.c],
        base = blue ? "#98c5eb" : light ? "#5c301d" : "#ffd499";
      if (!shape) {
        ctx.restore();
        continue;
      }
      ctx.globalAlpha = alpha;
      const depth = clamp(s * 0.047, 1, 9);
      for (let i = depth; i > 0; i--) {
        ctx.save();
        ctx.translate((i / s) * 0.55, i / s);
        ctx.fillStyle = blue ? "#304862" : light ? "#a87247" : "#734223";
        ctx.fill(shape, "evenodd");
        ctx.restore();
      }
      const fill = ctx.createLinearGradient(0, -0.87, 0, 0.13);
      fill.addColorStop(0, light ? "#3b2119" : "#fff7e6");
      fill.addColorStop(0.42, light ? "#5a3726" : blue ? "#d5ecff" : "#ffe7c2");
      fill.addColorStop(1, base);
      ctx.fillStyle = fill;
      ctx.fill(shape, "evenodd");
      ctx.lineWidth = 0.006;
      ctx.strokeStyle = light ? "#502e1d" : "#fff1ce";
      ctx.stroke(shape);
      ctx.restore();
    }
  }
  function network() {
    if (Math.abs(t - 2) > 0.83) return;
    const nodes = [
        "Semantic clustering",
        "Topical authority",
        "Internal linking",
        "GEO",
        "AEO",
        "Search intent",
      ],
      centres = [];
    const loc = small
      ? [
          [0.31, 0.32],
          [0.66, 0.398],
          [0.32, 0.49],
          [0.76, 0.55],
          [0.19, 0.616],
          [0.585, 0.658],
        ]
      : [
          [0.235, 0.416],
          [0.482, 0.318],
          [0.75, 0.415],
          [0.635, 0.59],
          [0.352, 0.6],
          [0.486, 0.482],
        ];
    loc.forEach(([x, y], i) =>
      centres.push(scenePoint(2, x, y, [18, 17, 19, 15, 19, 14][i])),
    );
    let lines = (a, b) => {
      ctx.beginPath();
      ctx.moveTo(a[0], a[1]);
      ctx.lineTo(b[0], b[1]);
      ctx.strokeStyle = "#eac88e6b";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    };
    for (const [i, v] of centres.entries()) {
      const p = projection(v);
      if (p[3] < 1) continue;
      for (const j of [i + 1, 5])
        if (i !== j && centres[j] && projection(centres[j])[3] > 0)
          lines(p, projection(centres[j]));
      for (let j = 0; j < 7; j++) {
        let ang = (6.28 * j) / 7 + i + clock * 0.045,
          r = (0.55 + noise(i * 7 + j) * 1.18) * (small ? 0.44 : 1);
        const b = projection(
          v
            .clone()
            .add(
              new Vector3(
                Math.cos(ang) * r,
                Math.sin(ang) * r,
                noise(j + i) * 1.65,
              ),
            ),
        );
        if (b[3] < 0.7) continue;
        lines(p, b);
        flare(b[0], b[1], 7, "255,178,79", 0.8);
        ctx.fillStyle = "#ffd093";
        ctx.beginPath();
        ctx.arc(b[0], b[1], 2.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    centres.forEach((v, i) => {
      const [x, y, k, d] = projection(v);
      if (d < 0.8) return;
      flare(x, y, 32, "255,177,73", 0.87);
      ctx.fillStyle = "#fff2bd";
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.font =
        "500 " + (small ? 15 : clamp(w * 0.016, 18, 26)) + "px Body,Arial";
      ctx.textAlign = "center";
      ctx.lineWidth = 3;
      ctx.lineJoin = "round";
      ctx.strokeStyle = "#11131d";
      ctx.strokeText(nodes[i], x, y + 25);
      ctx.fillStyle = "#faeacf";
      ctx.fillText(nodes[i], x, y + 25);
    });
  }
  function rings() {
    if (Math.abs(t - 3) > 0.96) return;
    for (const { p, r, name } of hoops(w, h).reverse()) {
      const [x, y, k, d] = projection(p),
        R = k * r;
      if (d < 0.8) continue;
      const fill = ctx.createLinearGradient(x - R, y - R, x + R, y + R);
      ["#6b3d1e", "#ffdaa0", "#a36030", "#fff1c3", "#663d22"].forEach((a, i) =>
        fill.addColorStop(i / 4, a),
      );
      ctx.beginPath();
      ctx.arc(x, y, R, 0, Math.PI * 2);
      ctx.strokeStyle = fill;
      ctx.lineWidth = state.webgl ? 0.7 : Math.max(2, R * 0.048);
      ctx.stroke();
      ctx.lineWidth = 1;
      ctx.strokeStyle = "#ffdb9166";
      ctx.beginPath();
      ctx.arc(x, y, R * 1.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.font = "600 " + clamp(R * 0.115, 12, 34) + "px Body,Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffe0af";
      ctx.fillText(name, x, y - R * 0.78);
    }
  }
  return function draw() {
    cam = state.cam;
    t = state.t;
    clock = state.clock;
    blue = t > 3.68 && t < 5.42;
    light = t > 5.82;
    if (w !== state.w || h !== state.h || ratio !== state.dpr) {
      w = state.w;
      h = state.h;
      small = w <= 730 || h <= 620;
      ratio = state.dpr;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      layout();
    }
    ctx.fillStyle = "rgb(" + atmosphere(t) + ")";
    ctx.fillRect(0, 0, w, h);
    const a = 1 - smooth((t - 5.35) / 0.6);
    flare(
      w * 0.5,
      h * 0.395,
      Math.max(w * 0.46, h * 0.55),
      blue ? "24,75,144" : "154,83,29",
      a * 0.43,
    );
    flare(
      w * 0.48,
      h * 0.413,
      w * 0.26,
      blue ? "118,179,252" : "239,146,53",
      a * 0.16,
    );
    flare(
      w * (0.5 + state.x * 0.5),
      h * (0.5 - state.y * 0.5),
      w * 0.21,
      "255,179,89",
      a * 0.1,
    );
    dust();
    route();
    leaves();
    network();
    rings();
    if (!state.webgl) letters();
  };
}
