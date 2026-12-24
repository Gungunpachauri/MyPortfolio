"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { missions, quests, skills, usedIn } from "@/content/site";

const COLORS = ["#fff3dc", "#ffc05f", "#fb8c3f", "#e8683c"];
const BALLS = skills.flatMap((g, group) =>
  g.top.map((name) => {
    const used = usedIn[name] ?? [];
    const longest = Math.max(...name.split(" ").map((w) => w.length));
    return { name, group, used, color: COLORS[group], longest, r: Math.max(44 + Math.min(used.length, 6) * 8, longest * 5.3) };
  }),
);
type Body = { x: number; y: number; vx: number; vy: number; r: number; wait: number };

const STEP = 1 / 120;
const G = 2100;

function Used({ name }: { name: string }) {
  const m = missions.find((x) => x.name === name);
  const href = m ? `/missions/${m.slug}` : quests.some((q) => q.name === name) ? "/#quests" : "/#journey";
  return (
    <li>
      <Link href={href}>{name}</Link>
    </li>
  );
}

/** The skills are balls with real weight: they drop in, pile up, and can be thrown. */
export function Skills() {
  const stage = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const world = useRef({ group: -1, float: false, wake: () => {}, hop: (_: number) => {}, lift: () => {}, dragged: false });
  const [group, setGroup] = useState(-1);
  const [float, setFloat] = useState(false);
  const [pick, setPick] = useState(-1);

  useEffect(() => {
    const box = stage.current!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const w = world.current;
    let W = 0;
    let H = 0;
    let wall = { r: 0, b: 0 }; // the words in the top left corner are solid too
    let bodies: Body[] = [];
    let raf = 0;
    let last = 0;
    let owed = 0;
    let still = false;
    let pace = 1; // how fast time runs: it eases to a stop once the pile is nearly at rest
    let slowing = false;
    let looked = 0;
    let then: { x: number; y: number }[] = [];
    const roof = 72; // the menu
    let seen = false;
    let held = -1;
    const hand = { x: 0, y: 0 };

    const size = () => {
      const b = box.getBoundingClientRect();
      const p = panel.current!.getBoundingClientRect();
      W = b.width;
      H = b.height;
      const wide = W >= 860;
      wall = wide ? { r: p.right - b.left, b: p.bottom - b.top } : { r: 0, b: 0 };
      const k = wide ? Math.min(1.12, Math.max(0.78, Math.sqrt((W * H) / 1.1e6))) : 0.72;
      BALLS.forEach((d, i) => {
        const r = d.r * k;
        if (bodies[i]) bodies[i].r = r;
        const s = els.current[i]!.style;
        s.width = s.height = `${Math.round(r * 2)}px`;
        s.fontSize = `${Math.min(r * 0.42, (r * 1.72) / (d.longest * 0.54)).toFixed(1)}px`;
      });
      return k;
    };
    const drop = () => {
      const k = size();
      const left = wall.r ? Math.min(wall.r + 40, W * 0.45) : 0;
      bodies = BALLS.map((d, i) => {
        const r = d.r * k;
        const lane = ((i * 7) % BALLS.length) / (BALLS.length - 1);
        return { x: left + r + lane * (W - left - 2 * r), y: -r - 20, vx: wall.r ? -260 + ((i * 53) % 200) : ((i * 53) % 160) - 80, vy: 700, r, wait: 0.05 + i * 0.045 };
      });
    };

    const step = () => {
      let waiting = 0;
      const cx = wall.r ? Math.max(W * 0.66, wall.r + 260) : W / 2;
      const cy = wall.r ? H * 0.4 : H * 0.36;
      bodies.forEach((b, i) => {
        if (b.wait > 0) {
          b.wait -= STEP;
          waiting++;
          return;
        }
        if (i === held) {
          b.vx = (hand.x - b.x) * 22;
          b.vy = (hand.y - b.y) * 22;
        } else if (w.group === BALLS[i].group) {
          // the chosen group gathers in the air
          b.vx += (cx - b.x) * 30 * STEP - b.vx * 5 * STEP;
          b.vy += (cy - b.y) * 30 * STEP - b.vy * 5 * STEP;
        } else if (w.float) {
          b.vx += Math.sin(i * 2.4 + b.y * 0.004) * 26 * STEP - b.vx * 0.35 * STEP;
          b.vy += Math.cos(i * 1.7 + b.x * 0.004) * 26 * STEP - b.vy * 0.35 * STEP;
        } else b.vy += G * STEP;
        const v = Math.hypot(b.vx, b.vy);
        if (v > 2600) {
          b.vx *= 2600 / v;
          b.vy *= 2600 / v;
        }
        b.x += b.vx * STEP;
        b.y += b.vy * STEP;
      });
      for (let n = 0; n < 12; n++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i];
          if (a.wait > 0) continue;
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j];
            if (b.wait > 0) continue;
            // the chosen ones pass in front of the others
            if (w.group >= 0 && (BALLS[i].group === w.group) !== (BALLS[j].group === w.group)) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            const min = a.r + b.r + 2;
            const d2 = dx * dx + dy * dy;
            if (d2 >= min * min || d2 === 0) continue;
            const d = Math.sqrt(d2);
            const nx = dx / d;
            const ny = dy / d;
            const ma = i === held ? 0 : 1 / (a.r * a.r);
            const mb = j === held ? 0 : 1 / (b.r * b.r);
            const sum = ma + mb;
            const push = (Math.max(0, min - d - 0.4) * 0.6) / sum;
            a.x -= nx * push * ma;
            a.y -= ny * push * ma;
            b.x += nx * push * mb;
            b.y += ny * push * mb;
            const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
            if (rel >= 0) continue;
            const imp = (-rel * (rel < -120 ? 1.35 : 1)) / sum;
            // a little grip, so the pile comes to rest
            const tx = -ny;
            const ty = nx;
            const slide = (((b.vx - a.vx) * tx + (b.vy - a.vy) * ty) * 0.06) / sum;
            a.vx -= (nx * imp - tx * slide) * ma;
            a.vy -= (ny * imp - ty * slide) * ma;
            b.vx += (nx * imp - tx * slide) * mb;
            b.vy += (ny * imp - ty * slide) * mb;
          }
          if (a.x < a.r) {
            a.x = a.r;
            if (a.vx < 0) a.vx *= -0.45;
          } else if (a.x > W - a.r) {
            a.x = W - a.r;
            if (a.vx > 0) a.vx *= -0.45;
          }
          if (a.y > H - a.r) {
            a.y = H - a.r;
            if (a.vy > 0) a.vy *= a.vy > 120 ? -0.38 : 0;
            a.vx *= 0.985;
          } else if (wall.r && a.y < a.r + roof && a.vy < 0) {
            a.y = a.r + roof;
            a.vy *= -0.45;
          }
          // the block of words
          const px = Math.min(a.x, wall.r);
          const py = Math.min(a.y, wall.b);
          const ex = a.x - px;
          const ey = a.y - py;
          const e = Math.hypot(ex, ey);
          if (wall.r && e < a.r) {
            const inside = e < 0.01;
            const nx = inside ? (wall.r - a.x < wall.b - a.y ? 1 : 0) : ex / e;
            const ny = inside ? 1 - nx : ey / e;
            const out = inside ? a.r + (nx ? wall.r - a.x : wall.b - a.y) : a.r - e;
            a.x += nx * out;
            a.y += ny * out;
            const into = a.vx * nx + a.vy * ny;
            if (into < 0) {
              a.vx -= nx * into * 1.4;
              a.vy -= ny * into * 1.4;
            }
          }
        }
      }
      return waiting;
    };
    const paint = () =>
      bodies.forEach((b, i) => {
        els.current[i]!.style.transform = `translate3d(${(b.x - b.r).toFixed(1)}px,${(b.y - b.r).toFixed(1)}px,0) rotate(${Math.max(-14, Math.min(14, b.vx * 0.022)).toFixed(1)}deg)`;
      });
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min((now - last) / 1000, 0.05);
      pace = slowing ? Math.max(0, pace - dt * 0.55) : 1;
      owed = Math.min(owed + dt * pace, 0.05);
      last = now;
      let falling = pace < 1 ? 0 : 1;
      while (owed >= STEP) {
        falling = step();
        owed -= STEP;
      }
      paint();
      // every half second: is anything still moving fast?
      if (now - looked > 500) {
        slowing = !falling && held < 0 && !w.float && bodies.every((b, i) => Math.hypot(b.x - (then[i]?.x ?? -999), b.y - (then[i]?.y ?? -999)) < 42);
        then = bodies.map((b) => ({ x: b.x, y: b.y }));
        looked = now;
      }
      still = slowing && pace === 0;
      // once the pile rests, nothing runs
      if (seen && !still) raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      still = slowing = false;
      then = [];
      if (calm) {
        w.float = false;
        for (let i = 0; i < 700; i++) step();
        return paint();
      }
      if (raf || !seen) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    w.wake = wake;
    w.hop = (i) => {
      if (calm || w.float) return;
      bodies[i].vy -= 760;
      wake();
    };

    w.lift = () => {
      if (w.float) bodies.forEach((b, i) => ((b.vx += Math.sin(i * 9.1) * 170), (b.vy -= 190 + ((i * 37) % 170))));
      wake();
    };

    drop();
    box.dataset.ready = "";
    paint();
    if (calm) wake();
    const io = new IntersectionObserver(
      (list) => {
        // a busy page gets several reports at once: only the last one is true now
        const now = list[list.length - 1].intersectionRatio > (seen ? 0 : 0.3);
        if (now === seen) return;
        seen = now;
        if (seen) return wake();
        cancelAnimationFrame(raf);
        raf = 0;
        if (!calm) {
          // drop in again next time
          drop();
          paint();
        }
      },
      { threshold: [0, 0.3, 0.35] },
    );
    io.observe(box);
    const ro = new ResizeObserver(() => {
      const b = box.getBoundingClientRect();
      if (Math.abs(b.width - W) < 1 && Math.abs(b.height - H) < 1) return;
      size();
      wake();
    });
    ro.observe(box);

    // ---- grab and throw, with a mouse only: a finger should still scroll the page ----
    let from = { x: 0, y: 0 };
    const at = (e: PointerEvent) => {
      const b = box.getBoundingClientRect();
      hand.x = Math.min(b.width, Math.max(0, e.clientX - b.left));
      hand.y = Math.min(b.height, Math.max(0, e.clientY - b.top));
    };
    const down = (e: PointerEvent) => {
      w.dragged = false;
      const i = els.current.findIndex((x) => x?.contains(e.target as Node));
      if (i < 0 || e.pointerType === "touch" || e.button || calm) return;
      from = { x: e.clientX, y: e.clientY };
      at(e);
      held = i;
      addEventListener("pointermove", drag);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", up);
    };
    const drag = (e: PointerEvent) => {
      if (Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) {
        w.dragged = true;
        box.dataset.held = "";
      }
      at(e);
      if (w.dragged) wake();
    };
    const up = (e?: Event) => {
      // a moving ball can slip away before the click counts, so choose it here
      if (e?.type === "pointerup" && !w.dragged) {
        setPick(held);
        w.hop(held);
        w.dragged = true;
      }
      held = -1;
      delete box.dataset.held;
      removeEventListener("pointermove", drag);
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
      if (w.dragged) wake();
    };
    box.addEventListener("pointerdown", down);
    return () => {
      seen = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      up();
      box.removeEventListener("pointerdown", down);
      w.wake = () => {};
    };
  }, []);

  const choose = (g: number) => {
    world.current.group = g;
    setGroup(g);
    world.current.wake();
  };
  const now = BALLS[pick];
  return (
    <section id="skills" data-pose="skills" className="skills">
      <div ref={panel} className="skills-panel">
        <h2>Skills</h2>
        <div className="skills-groups">
          {["All", ...skills.map((g) => g.label)].map((label, i) => (
            <button key={label} type="button" aria-pressed={group === i - 1} onClick={() => choose(i - 1)}>
              {i > 0 && <i style={{ background: COLORS[i - 1] }} />}
              {label}
            </button>
          ))}
        </div>
        <div className="skills-info" data-picked={now ? "" : undefined} aria-live="polite">
          {now ? (
            <div key={now.name} className="fade-in">
              <p className="skills-name">{now.name}</p>
              {now.used.length ? (
                <>
                  <p>Used in</p>
                  <ul>
                    {now.used.map((u) => (
                      <Used key={u} name={u} />
                    ))}
                  </ul>
                </>
              ) : (
                <p>In my toolkit, not in a project shown here yet.</p>
              )}
            </div>
          ) : (
            <p>
              Click a skill to see where I used it.
              <br />
              The bigger it is, the more projects.
            </p>
          )}
        </div>
      </div>
      <button
        type="button"
        className="btn skills-float"
        aria-pressed={float}
        onClick={() => {
          world.current.float = !float;
          setFloat(!float);
          world.current.lift();
        }}
      >
        {float ? "Turn gravity on" : "Turn gravity off"}
      </button>
      <div ref={stage} className="skills-stage">
        {BALLS.map((b, i) => (
          <button
            key={b.name}
            type="button"
            ref={(el) => {
              els.current[i] = el;
            }}
            className="ball"
            data-lift={group === b.group ? "" : undefined}
            data-dim={group >= 0 && group !== b.group ? "" : undefined}
            aria-pressed={pick === i}
            style={{ "--c": b.color } as React.CSSProperties}
            onClick={(e) => {
              if (e.detail && world.current.dragged) return;
              setPick(i);
              world.current.hop(i);
            }}
          >
            <span>{b.name}</span>
          </button>
        ))}
      </div>
    </section>
  );
}
