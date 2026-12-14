import { Vector3, PerspectiveCamera, CatmullRomCurve3 } from "three";
import { clamp } from "./journey.mjs";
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
