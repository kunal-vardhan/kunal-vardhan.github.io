import { Vector3, PerspectiveCamera, CatmullRomCurve3, MathUtils } from "three";
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export function noise(i) {
  let t = Math.sin(i * 48.192 + 67.12) * 25841.84;
  return t - Math.floor(t);
}
export const names = [
  "Kunal Vardhan",
  "About me",
  "Expertise",
  "Services",
  "Selected work",
  "Results",
  "Let’s talk",
];
export const stops = [
  [0, 0, 0],
  [2, 1, -48],
  [-9, 2, -96],
  [3, 0, -144],
  [7, 0, -192],
  [-5, 1, -240],
  [-8, 23, -282],
];
const points = [];
for (let i = 0; i < 6; i++) {
  let [x, y, z] = stops[i],
    [dx, dy] = stops[i + 1];
  points.push(
    [x, y, z],
    [x, y, z - 14],
    [x + (dx - x) * 0.72, y + (dy - y) * 0.68, z - 34],
  );
}
points.push(stops[6], [-8, 40, -287]);
export const path = new CatmullRomCurve3(
  points.map((a) => new Vector3(...a)),
  false,
  "centripetal",
);
export function configurePath(w, h) {
  const m = w <= 730 || h <= 620;
  path.points[10].x = 3 + (m ? 0 : 3.35);
  path.points[11].x = 3 + (m ? 0 : 3.94);
  path.points[10].y = m ? 1.25 : 0;
  path.points[11].y = m ? 0.15 : 0;
  path.updateArcLengths();
}
export const at = (t) => path.getPoint(clamp((3 * t) / (points.length - 1)));
export const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));
export const progress = (p) =>
  p < 1
    ? smooth(p)
    : Math.floor(p) +
      0.014 * Math.min((p % 1) / 0.46, 1) +
      0.986 * smooth(((p % 1) - 0.46) / 0.54);
export function cameraAt(
  t,
  w,
  h,
  x = 0,
  y = 0,
  hover = 0,
  zoom = 0,
  cam = new PerspectiveCamera(),
) {
  const p = at(t),
    q = at(t + 0.09),
    lift = smooth((t - 5.18) / 0.82);
  const phase = Math.abs(Math.round(t) - t);
  const moving = smooth((phase - 0.04) / 0.2);
  const dir = q
    .sub(p)
    .normalize()
    .lerp(new Vector3(0, 0, -1), 1 - moving)
    .normalize();
  const drift = hover * 0.24;
  p.x += x * 0.115 + drift;
  p.y += y * 0.07;
  p.z -= zoom * 0.32;
  dir.x += x * 0.004;
  dir.y += y * 0.003;
  const reverse = new Vector3(-3, 0, -150).sub(p).normalize();
  if (lift > 0) {
    // Turn on a continuous arc even as the camera looks back down the route.
    const yaw =
      Math.atan2(-dir.x, -dir.z) * (1 - lift) +
      (-Math.PI + Math.atan2(reverse.x, reverse.z)) * lift;
    const pitch = Math.asin(dir.y) * (1 - lift) + Math.asin(reverse.y) * lift;
    dir.set(
      -Math.sin(yaw) * Math.cos(pitch),
      Math.sin(pitch),
      -Math.cos(yaw) * Math.cos(pitch),
    );
  }
  q.copy(p).add(dir);
  cam.position.copy(p);
  cam.aspect = w / h;
  cam.fov = 53;
  cam.near = 0.1;
  cam.far = 450;
  cam.updateProjectionMatrix();
  cam.lookAt(q);
  cam.updateMatrixWorld();
  return cam;
}
export const project = (cam, v, w, h) => {
  let p = v.clone().applyMatrix4(cam.matrixWorldInverse),
    z = -p.z,
    k = h / (2 * Math.tan((cam.fov * Math.PI) / 360) * z);
  return [w * 0.5 + p.x * k, h * 0.5 - p.y * k, k, z];
};
export const anchor = (i, x, y, d, w, h) => {
  if (i === 6)
    return new Vector3(((x - 0.5) * d * w) / h, (0.5 - y) * d, -d).applyMatrix4(
      cameraAt(6, w, h).matrixWorld,
    );
  const [X, Y, Z] = stops[i];
  return new Vector3(X + ((x - 0.5) * d * w) / h, Y + (0.5 - y) * d, Z - d);
};
export function typography(w, h, font) {
  const small = w <= 730 || h <= 620;
  const list = [];
  function row(i, word, x, y, width, height, depth = 18) {
    const letters = Array.from(word),
      advance = letters.map((c) => font.glyphs[c].ha / font.resolution),
      length = advance.reduce((a, b) => a + b, 0);
    const sz = Math.min((width * w) / h / length, height / 0.87) * depth,
      origin = anchor(i, x, y, depth, w, h);
    let offset = (-length * sz) / 2;
    letters.forEach((c, k) => {
      if (c !== " ")
        list.push({
          c,
          sz,
          i,
          k,
          word,
          pos: origin
            .clone()
            .add(
              new Vector3(offset, -sz * 0.31, 0).applyQuaternion(
                cameraAt(i, w, h).quaternion,
              ),
            ),
          side: offset + (advance[k] * sz) / 2 < 0 ? -1 : 1,
        });
      offset += advance[k] * sz;
    });
  }
  if (small) {
    row(0, "Kunal", 0.5, 0.283, 0.62, 0.09);
    row(0, "Vardhan", 0.5, 0.393, 0.81, 0.09);
  } else row(0, "Kunal Vardhan", 0.5, 0.36, 0.675, 0.143);
  for (let i = 1; i < 7; i++)
    row(
      i,
      names[i].replace("’", "'"),
      0.5,
      [0, small ? 0.187 : 0.2, 0.19, 0.185, 0.18, 0.16, 0.26][i],
      small ? 0.73 : 0.48,
      small ? 0.058 : 0.074,
    );
  row(5, "5", 0.36, small ? 0.252 : 0.315, 0.15, small ? 0.094 : 0.139, 14);
  row(5, "70+", 0.64, small ? 0.252 : 0.315, 0.232, small ? 0.094 : 0.139, 15);
  return list;
}
export function letterPose(l, t, start) {
  let d = t - l.i,
    enter = l.i === 0 ? start : smooth((-d - 0.06) / 0.42),
    exit = smooth((d - 0.16) / 0.25);
  const pos = l.pos.clone(),
    v = enter + exit;
  pos.x += l.side * v * (l.sz * 1.8 + noise(l.k) * 2);
  pos.y += v * (noise(l.k + 20) - 0.5) * l.sz * 3;
  pos.z += v * (noise(l.k + 13) * 3 + exit * 1.8);
  return {
    pos,
    rotation: v * l.side * 0.9,
    angle: (noise(l.k) - 0.5) * v * 1.1,
    alpha:
      (1 - smooth((d - 0.34) / 0.09)) *
      (l.i === 6 ? smooth((d + 0.065) / 0.055) : smooth((d + 0.46) / 0.18)),
  };
}
export function hoops(w, h) {
  const m = w <= 730 || h <= 620;
  return [0, 1, 2].map((i) => {
    const d = [12, 24, 35][i],
      r =
        (m
          ? Math.min(0.109, (w / h) * 0.26)
          : Math.min(0.248, (w / h) * 0.161)) *
        12 *
        (1 - i * 0.195);
    const p = anchor(3, m ? 0.5 : 0.694, m ? 0.395 : 0.51, 12, w, h);
    if (m) p.y *= 1 - i * 0.45;
    p.x = 3 + (m ? 0 : [3.1, 3.76, 3.96][i]);
    p.z = stops[3][2] - d;
    return { p, r, name: ["TOFU", "MOFU", "BOFU"][i] };
  });
}
export function cardGeometry(w, h) {
  const width = Math.min(1800, w) * 0.74;
  return [-1, 0, 1].map((i) => {
    const d = 18 - Math.abs(i) * 1.5;
    return {
      p: anchor(4, 0.5 + (i * width * 0.3466667) / w, 0.495, d, w, h),
      width: (width * 0.30666667 * d) / h,
      height: 0.33 * d,
      angle: -i * 0.2094,
    };
  });
}
export const colors = [
  "#100c09",
  "#18120f",
  "#0c121a",
  "#130e0a",
  "#071729",
  "#151522",
  "#fff2d9",
];
export function atmosphere(t) {
  let i = Math.min(5, Math.floor(t)),
    v = smooth((t - i - 0.41) / 0.59);
  return colors[i]
    .slice(1)
    .match(/../g)
    .map((c, j) =>
      Math.round(
        MathUtils.lerp(
          parseInt(c, 16),
          parseInt(colors[i + 1].slice(1 + j * 2, 3 + j * 2), 16),
          v,
        ),
      ),
    );
}
