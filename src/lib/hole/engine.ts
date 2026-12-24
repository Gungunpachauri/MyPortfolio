import { BLUR, DOWN, FINAL, FULL, SCENE } from "./shaders";
import { H, shadowAngle, traceRays, W } from "./rays";
import { holeAt, steer } from "./state";

/** A camera position. Angles in degrees; x and y place the hole on screen (-1 to 1). */
type Pose = { r: number; inc: number; yaw: number; roll: number; x: number; y: number; look: number; dim: number };
const P = (r: number, inc: number, yaw: number, roll: number, x: number, y: number, dim = 1, look = 0): Pose => ({ r, inc, yaw, roll, x, y, dim, look });

const POSES: Record<string, { wide: Pose; tall: Pose }> = {
  hero: { wide: P(12.5, 9, 0, -16, 0, 0.02), tall: P(21, 11, 0, -24, 0, 0.06) },
  // low in the left corner, under the list; the project card is thrown out of it
  work: { wide: P(27, 13, 95, -38, -0.78, -0.76, 0.95), tall: P(24, 13, 95, -20, 0.2, 0.2, 0.22) },
  about: { wide: P(9.5, 11, 190, 14, 0.62, 0.02, 0.85), tall: P(17, 12, 190, 20, 0.3, 0.5, 0.45) },
  // Journey.tsx takes over from here, step by step
  journey: { wide: P(12, 11, 380, -16, 0.6, 0.3, 1), tall: P(22, 60, 380, 0, 0.8, 0, 0.26) },
  skills: { wide: P(17, 13, 440, -22, 0.42, 0.34, 1), tall: P(11, 5, 440, -8, 0, -0.2, 0.18) },
  quests: { wide: P(21, 12, 500, -28, 0.7, 0.72, 1), tall: P(24, 22, 500, -34, 0.4, 0.2, 0.3) },
  ask: { wide: P(17, 12, 545, 18, 0.62, 0.2, 0.95), tall: P(32, 12, 545, 18, 0.3, 0.6, 0.6) },
  // inside the edge, looking back: the whole sky squeezed into one bright circle
  inside: { wide: P(1.017, 30, 640, 0, -0.52, 0.42, 1.3, 180), tall: P(1.013, 30, 640, 0, 0, 0.46, 1.25, 180) },
  detail: { wide: P(24, 12, 40, -20, 0.72, 0.5, 0.5), tall: P(38, 14, 40, -20, 0.4, 0.74, 0.5) },
};
const KEYS = ["r", "inc", "yaw", "roll", "x", "y", "look", "dim"] as const;
const FOCAL = 1.35;
const RAD = Math.PI / 180;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (t: number) => t * t * (3 - 2 * t);

type Prog = { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> };
type Target = { t: WebGLTexture; f: WebGLFramebuffer; w: number; h: number };
export function startHole(canvas: HTMLCanvasElement, onReady: () => void, onFail: () => void) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" })!;
  if (!gl || !gl.getExtension("EXT_color_buffer_float")) {
    onFail();
    return () => {};
  }
  const par = gl.getExtension("KHR_parallel_shader_compile");
  let dead = false;
  let raf = 0;
  const off: (() => void)[] = [];
  const on = (t: EventTarget, e: string, f: (e: Event) => void) => {
    t.addEventListener(e, f, { passive: true });
    off.push(() => t.removeEventListener(e, f));
  };

  // ---- programs, compiled in the background so the page never waits ----
  const make = (vs: string, fs: string) => {
    const p = gl.createProgram()!;
    for (const [k, s] of [
      [gl.VERTEX_SHADER, vs],
      [gl.FRAGMENT_SHADER, fs],
    ] as const) {
      const sh = gl.createShader(k)!;
      gl.shaderSource(sh, s);
      gl.compileShader(sh);
      gl.attachShader(p, sh);
    }
    gl.linkProgram(p);
    return p;
  };
  const raw = { scene: make(FULL, SCENE), down: make(FULL, DOWN), blur: make(FULL, BLUR), final: make(FULL, FINAL) };
  const progs = {} as Record<keyof typeof raw, Prog>;
  const link = () => {
    for (const k of Object.keys(raw) as (keyof typeof raw)[]) {
      const p = raw[k];
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error("hole:", k, gl.getProgramInfoLog(p), ...(gl.getAttachedShaders(p) ?? []).map((s) => gl.getShaderInfoLog(s)));
        return false;
      }
      const u: Prog["u"] = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const n = gl.getActiveUniform(p, i)!.name;
        u[n] = gl.getUniformLocation(p, n);
      }
      progs[k] = { p, u };
    }
    return true;
  };

  // ---- textures ----
  const texture = (filter: number, wrap: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    return t;
  };
  const pathTex = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, W, H);
  const exitTex = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, W, 1);
  const noiseTex = texture(gl.LINEAR_MIPMAP_LINEAR, gl.REPEAT);
  const nameTex = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
  const path = new Float32Array(W * H);
  const exit = new Float32Array(W);
  let traced = 0;

  const target = (w: number, h: number): Target => {
    const t = texture(gl.LINEAR, gl.CLAMP_TO_EDGE);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
    const f = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    return { t, f, w, h };
  };
  let T: Record<"scene" | "b1" | "b2" | "b3", Target> | null = null;
  const drop = () => T && Object.values(T).forEach((x) => (gl.deleteTexture(x.t), gl.deleteFramebuffer(x.f)));

  // ---- size ----
  let vw = 0;
  let vh = 0;
  let dpr = 1;
  let quality = 0;
  const LEVELS = [
    { dpr: 1.25, scene: 0.66 },
    { dpr: 1.1, scene: 0.6 },
    { dpr: 1, scene: 0.55 },
    { dpr: 0.8, scene: 0.5 },
  ];
  const resize = () => {
    vw = innerWidth;
    vh = canvas.clientHeight || innerHeight;
    const L = LEVELS[quality];
    dpr = Math.min(devicePixelRatio || 1, L.dpr);
    canvas.width = Math.round(vw * dpr);
    canvas.height = Math.round(vh * dpr);
    drop();
    const w = Math.round(canvas.width * L.scene * (dpr <= 1 && quality === 0 ? 1.4 : 1));
    const h = Math.round((w * canvas.height) / canvas.width);
    const q = (k: number) => [Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))] as const;
    T = { scene: target(w, h), b1: target(...q(3)), b2: target(...q(10)), b3: target(...q(10)) };
    layout();
    drawName();
  };

  // ---- where the page's sections are ----
  type Span = { from: number; to: number; pose: string };
  let spans: Span[] = [];
  let hero: HTMLElement | null = null;
  let heroEnd = 1;
  const layout = () => {
    const y0 = scrollY;
    const box = (el: Element) => el.getBoundingClientRect();
    // Next keeps the page you came from in the document, hidden: skip it
    const find = (q: string) => [...document.querySelectorAll<HTMLElement>(q)].filter((el) => el.getClientRects().length);
    spans = find("[data-pose]").map((el) => {
      const b = box(el);
      const top = b.top + y0;
      return { from: top, to: Math.max(top, top + b.height - vh), pose: el.dataset.pose! };
    });
    hero = find("[data-name]")[0] ?? null;
    heroEnd = vh * 0.85;
  };

  // ---- the name, copied from the real heading so both line up ----
  let nameReady = false;
  const drawName = () => {
    nameReady = false;
    if (!hero) return;
    const c2 = document.createElement("canvas");
    c2.width = canvas.width;
    c2.height = canvas.height;
    const c = c2.getContext("2d")!;
    const holder = hero.getBoundingClientRect();
    hero.querySelectorAll<HTMLElement>("[data-word]").forEach((w) => {
      const st = getComputedStyle(w);
      const px = parseFloat(st.fontSize);
      const b = w.getBoundingClientRect();
      c.font = `${st.fontStyle} ${px * dpr}px ${st.fontFamily}`;
      c.textBaseline = "alphabetic";
      const m = c.measureText(w.dataset.word!);
      const mid = b.top - holder.top + b.height / 2;
      c.fillStyle = "#fff";
      c.fillText(w.dataset.word!, b.left * dpr, mid * dpr + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2);
    });
    gl.bindTexture(gl.TEXTURE_2D, nameTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
    nameReady = true;
  };

  // ---- camera ----
  const cam: Pose = { ...P(60, 24, -50, -40, 0, 0.02) };
  const aim: Pose = { ...cam };
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
  const readPose = (y: number) => {
    const kind = vw / vh < 0.9 ? "tall" : "wide";
    const get = (n: string) => (POSES[n] ?? POSES.detail)[kind];
    if (!spans.length) return Object.assign(aim, get("detail"));
    let i = 0;
    while (i < spans.length - 1 && y >= spans[i + 1].from) i++;
    const a = spans[i];
    const b = spans[i + 1];
    if (!b || y <= a.to) return Object.assign(aim, get(a.pose));
    const t = ease(clamp((y - a.to) / Math.max(1, b.from - a.to)));
    const A = get(a.pose);
    const B = get(b.pose);
    for (const k of KEYS) aim[k] = k === "r" ? Math.exp(mix(Math.log(A.r), Math.log(B.r), t)) : mix(A[k], B[k], t);
    return aim;
  };

  const quad = (p: Prog, t: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.f : null);
    gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height);
    gl.useProgram(p.p);
  };
  const bind = (u: WebGLUniformLocation | null, unit: number, t: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.uniform1i(u, unit);
  };

  const blank = gl.createVertexArray()!;
  let last = 0;
  let time = 0;
  let show = 0;
  let slow = 0;
  let seen = 0;
  const frame = (now: number) => {
    if (dead) return;
    raf = requestAnimationFrame(frame);
    if (!T || document.hidden) return;
    const gap = now - last;
    const dt = Math.min(0.05, gap / 1000);
    last = now;
    time += dt;
    show = Math.min(1, show + dt * 1.6);
    seen++;
    // if this computer can't keep up, draw a little less instead of stuttering
    if (seen > 30 && gap < 250) {
      slow = clamp(slow + (gap > 21 ? 1 : -0.35), 0, 60);
      if (slow > 26 && quality < LEVELS.length - 1) {
        quality++;
        slow = 0;
        seen = 0;
        resize();
      }
    }

    const y = scrollY;
    readPose(y);
    if (steer.to) Object.assign(aim, steer.to);
    const follow = 1 - Math.exp(-dt * 5.5);
    mouse.sx += (mouse.x - mouse.sx) * (1 - Math.exp(-dt * 3));
    mouse.sy += (mouse.y - mouse.sy) * (1 - Math.exp(-dt * 3));
    const open = hero ? 1 - clamp(y / heroEnd) : 0;
    aim.x += mouse.sx * mix(0.03, 0.34, open) + Math.sin(time * 0.31) * 0.05 * open;
    aim.y += mouse.sy * mix(0.03, 0.4, open) + Math.sin(time * 0.43) * 0.05 * open;
    aim.inc += Math.sin(time * 0.24) * 1.6 + mouse.sy * -3;
    aim.yaw += time * 0.8;
    aim.roll += mouse.sx * -3 + Math.sin(time * 0.17) * 2;
    for (const k of KEYS) cam[k] = k === "r" ? Math.exp(mix(Math.log(cam.r), Math.log(aim.r), follow)) : mix(cam[k], aim[k], follow);

    if (Math.abs(cam.r - traced) > cam.r * 0.0008) {
      traced = cam.r;
      traceRays(cam.r, path, exit);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, pathTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, H, gl.RED, gl.FLOAT, path);
      gl.bindTexture(gl.TEXTURE_2D, exitTex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, W, 1, gl.RED, gl.FLOAT, exit);
    }

    const i = cam.inc * RAD;
    const a = cam.yaw * RAD;
    const C = [Math.cos(i) * Math.sin(a), Math.sin(i), Math.cos(i) * Math.cos(a)];
    const R = [Math.cos(a), 0, -Math.sin(a)];
    const U = [-Math.sin(i) * Math.sin(a), Math.cos(i), -Math.sin(i) * Math.cos(a)];
    const cl = Math.cos(cam.look * RAD);
    const sl = Math.sin(cam.look * RAD);
    const F = C.map((c, k) => -c * cl + U[k] * sl);
    const Up = C.map((c, k) => U[k] * cl + c * sl);
    const crit = shadowAngle(cam.r);
    const wide = vw / vh;
    const ox = cam.x * wide;
    const oy = cam.y;
    const roll = cam.roll * RAD;
    const sr = crit < 1.35 ? Math.tan(crit) * FOCAL : 4; // shadow radius, in half-heights
    holeAt.x = ((ox / wide + 1) / 2) * vw;
    holeAt.y = ((1 - oy) / 2) * vh;
    holeAt.live = true;

    // 1. the hole
    gl.disable(gl.BLEND);
    gl.bindVertexArray(blank);
    let p = progs.scene;
    quad(p, T.scene);
    bind(p.u.uPath, 0, pathTex);
    bind(p.u.uExit, 1, exitTex);
    bind(p.u.uNoise, 2, noiseTex);
    gl.uniform2f(p.u.uRes, T.scene.w, T.scene.h);
    gl.uniform2f(p.u.uOff, ox, oy);
    gl.uniform3fv(p.u.uC, C);
    gl.uniform3fv(p.u.uR, R);
    gl.uniform3fv(p.u.uU, Up);
    gl.uniform3fv(p.u.uF, F);
    gl.uniform1f(p.u.uDist, cam.r);
    gl.uniform1f(p.u.uCrit, crit);
    gl.uniform1f(p.u.uFocal, FOCAL);
    gl.uniform1f(p.u.uTime, time);
    gl.uniform1f(p.u.uRoll, roll);
    gl.uniform1f(p.u.uDim, cam.dim);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 2. glow
    p = progs.down;
    quad(p, T.b1);
    bind(p.u.uT, 0, T.scene.t);
    gl.uniform2f(p.u.uRes, T.b1.w, T.b1.h);
    gl.uniform1f(p.u.uCut, 0.7);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    quad(p, T.b2);
    bind(p.u.uT, 0, T.b1.t);
    gl.uniform2f(p.u.uRes, T.b2.w, T.b2.h);
    gl.uniform1f(p.u.uCut, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    p = progs.blur;
    for (let n = 1; n <= 2; n++) {
      quad(p, T.b3);
      bind(p.u.uT, 0, T.b2.t);
      gl.uniform2f(p.u.uRes, T.b3.w, T.b3.h);
      gl.uniform2f(p.u.uDir, n * 1.2, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      quad(p, T.b2);
      bind(p.u.uT, 0, T.b3.t);
      gl.uniform2f(p.u.uRes, T.b2.w, T.b2.h);
      gl.uniform2f(p.u.uDir, 0, n * 1.2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    // 3. put together, with the name bent by gravity
    p = progs.final;
    quad(p, null);
    bind(p.u.uT, 0, T.scene.t);
    bind(p.u.uB, 1, T.b1.t);
    bind(p.u.uB2, 2, T.b2.t);
    bind(p.u.uName, 3, nameTex);
    gl.uniform2f(p.u.uRes, canvas.width, canvas.height);
    gl.uniform2f(p.u.uHole, holeAt.x * dpr, canvas.height - holeAt.y * dpr);
    gl.uniform1f(p.u.uEin, (sr / 2) * 1.18);
    gl.uniform1f(p.u.uNameOn, nameReady && hero && y < heroEnd ? ease(clamp((time - 0.25) / 0.9)) : 0);
    gl.uniform1f(p.u.uFall, clamp(y / heroEnd));
    gl.uniform1f(p.u.uShow, show);
    gl.uniform1f(p.u.uTime, time % 10);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  // ---- begin ----
  const img = new Image();
  img.src = "/space/noise.webp";
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-instrument").trim() || "Georgia";
  const compiled = () => !par || Object.values(raw).every((p) => gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR));
  const fonts = document.fonts.load(`italic 40px ${serif}`).catch(() => {});
  Promise.all([img.decode(), fonts]).then(() => {
    const wait = () => {
      if (dead) return;
      if (!compiled()) {
        raf = requestAnimationFrame(wait);
        return;
      }
      if (!link()) return onFail();
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      resize();
      Object.assign(cam, readPose(scrollY));
      if (hero && scrollY < 50) Object.assign(cam, { r: 34, inc: 30, roll: -50 });
      last = performance.now();
      onReady();
      raf = requestAnimationFrame(frame);
    };
    wait();
  }, onFail);

  let rt = 0;
  on(window, "resize", () => {
    clearTimeout(rt);
    rt = window.setTimeout(() => T && resize(), 160);
  });
  on(window, "pointermove", (e) => {
    const p = e as PointerEvent;
    if (p.pointerType === "touch") return;
    mouse.x = (p.clientX / innerWidth) * 2 - 1;
    mouse.y = 1 - (p.clientY / innerHeight) * 2;
  });
  on(canvas, "webglcontextlost", () => {
    cancelAnimationFrame(raf);
    onFail();
  });
  const ro = new ResizeObserver(() => T && layout());
  ro.observe(document.body);
  return () => {
    dead = true;
    holeAt.live = false;
    cancelAnimationFrame(raf);
    clearTimeout(rt);
    ro.disconnect();
    off.forEach((f) => f());
    drop();
    [pathTex, exitTex, noiseTex, nameTex].forEach((t) => gl.deleteTexture(t));
    Object.values(raw).forEach((p) => gl.deleteProgram(p));
  };
}

