export const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
export const smooth = (v) => clamp(v) ** 2 * (3 - 2 * clamp(v));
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
