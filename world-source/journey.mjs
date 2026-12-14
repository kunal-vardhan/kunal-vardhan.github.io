import { Vector3, PerspectiveCamera, CatmullRomCurve3 } from "three";
export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
export const points = [
  [0, 0, 0],
  [3, -1, -28],
  [-3, 1, -56],
  [0, 2, -84],
  [-6, 0, -112],
  [4, 0, -140],
  [0, 2, -168],
  [3, 0, -196],
  [-2, 13, -222],
];
export const path = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
export function cameraAt(
  t,
  w,
  h,
  x = 0,
  y = 0,
  zoom = 0,
  cam = new PerspectiveCamera(),
) {
  const p = path.getPoint(clamp(t / 8)),
    look = path.getPoint(clamp((t + 0.32) / 8));
  const dir = look
    .sub(p)
    .normalize()
    .lerp(new Vector3(0, 0, -1), 0.6);
  p.x += x * 0.17;
  p.y += y * 0.12;
  p.z -= zoom * 0.4;
  cam.position.copy(p);
  cam.aspect = w / h;
  cam.fov = 44;
  cam.near = 0.1;
  cam.far = 350;
  cam.updateProjectionMatrix();
  cam.lookAt(dir.add(p));
  cam.updateMatrixWorld();
  return cam;
}
export function progress(scroll, centres) {
  let i = 0;
  while (i < centres.length - 2 && scroll >= centres[i + 1]) i++;
  const v = clamp((scroll - centres[i]) / (centres[i + 1] - centres[i]));
  return i + 0.24 * v + 0.76 * smooth(v);
}
export function advance(item, dt, active, calm) {
  const speed = active && item.offset < 1 ? 1 / 25 : 0;
  item.speed += (speed - item.speed) * (1 - Math.exp(-dt * 5.6));
  item.offset = clamp(item.offset + item.speed * dt);
  if (active) item.rewind = 0;
  else if (item.offset > 0) {
    item.rewind = (item.rewind || 0) + dt;
    if (item.rewind > 0.84) item.offset *= Math.exp(-dt * 2.1);
    if (item.offset < 0.00001) item.offset = 0;
  }
  if (calm) item.offset = item.speed = 0;
}
