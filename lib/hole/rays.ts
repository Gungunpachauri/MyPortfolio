/**
 * How light bends around the hole, worked out once per camera distance on the
 * CPU and handed to the shader as a small table. The shader then only looks
 * things up, so it stays fast on laptop graphics.
 *
 * Units: the horizon is at r = 1. Each column is one viewing angle, each row
 * is how far around the hole the ray has travelled; the value is 1/r.
 */
export const W = 256;
export const H = 256;
export const PHI_MAX = 9.8;
const B_CRIT = 2.598076;

/** Angle (from straight at the hole) inside which every ray falls in. */
export function shadowAngle(r: number) {
  const s = Math.min(1, (B_CRIT * Math.sqrt(1 - 1 / r)) / r);
  return r > 1.5 ? Math.asin(s) : Math.PI - Math.asin(s);
}

export function traceRays(r: number, path: Float32Array, exit: Float32Array) {
  const u0 = 1 / r;
  const crit = shadowAngle(r);
  const sub = 2;
  const h = PHI_MAX / (H - 1) / sub;
  const k = u0 * Math.sqrt(1 - u0);
  let firstOut = -1;
  for (let i = 0; i < W; i++) {
    // columns crowd together around the edge of the shadow, where it matters
    const s = (i / (W - 1)) * 2 - 1;
    const a = Math.min(Math.PI - 0.002, Math.max(0.002, s < 0 ? crit * (1 - s * s) : crit + (Math.PI - crit) * s * s));
    let u = u0;
    let v = (k * Math.cos(a)) / Math.sin(a);
    let acc = -u + 1.5 * u * u;
    let out = -1;
    let inside = false;
    for (let j = 0; j < H; j++) {
      path[j * W + i] = inside ? 1.4 : out >= 0 && u < -0.3 ? -0.3 : u;
      if (inside) continue;
      for (let q = 0; q < sub; q++) {
        if (out >= 0 && u < -0.3) break;
        const before = u;
        u += v * h + 0.5 * acc * h * h;
        const next = -u + 1.5 * u * u;
        v += 0.5 * (acc + next) * h;
        acc = next;
        if (u >= 1.02) {
          inside = true;
          break;
        }
        if (out < 0 && u <= 0) out = (j * sub + q + before / (before - u)) * h;
      }
    }
    exit[i] = s < 0 ? PHI_MAX : out < 0 ? PHI_MAX : out;
    if (s >= 0 && firstOut < 0) firstOut = i;
  }
  for (let i = 0; i < firstOut; i++) exit[i] = exit[firstOut];
}
