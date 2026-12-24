"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile, verbs } from "@/content/site";
import { holeAt } from "@/lib/hole/state";
import { stepper } from "@/lib/stepper";

type Word = { live: boolean };
const N = verbs.length;
const WORDS: Record<string, (w: Word) => React.ReactNode> = { see: See, read: Read, talk: Talk, act: Act };
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Runs `frame` on every screen refresh while the word is the one being looked at. */
function useFrames(live: boolean, start: () => ((now: number, dt: number) => void) | void) {
  const begin = useRef(start);
  useEffect(() => {
    begin.current = start;
  });
  useEffect(() => {
    if (!live || still()) return;
    const frame = begin.current();
    if (!frame) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      frame(now, Math.min(50, now - last));
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live]);
}

/** Where the mouse is, and when it last moved. A finger does not count. */
const mouse = { x: 0, y: 0, at: -1e5 };

/** One sentence, four endings. One scroll changes the word, and every word does what it says. */
export function About() {
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const [on, setOn] = useState(0);
  const [seen, setSeen] = useState(false);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const pinned = matchMedia("(min-width: 900px) and (min-height: 560px)");
    const steps = stepper(el, pinned, N);
    jump.current = (i) => steps.go(i, "instant");
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      const wide = pinned.matches;
      setStacked(!wide);
      steps.near(wide && r.top < innerHeight * 1.5 && r.bottom > -innerHeight * 0.5);
      setSeen(r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.6);
      if (wide) return setOn(Math.min(N - 1, Math.max(0, steps.hold())));
      const mid = [...el.querySelectorAll(".verb")].map((x) => x.getBoundingClientRect()).map((q) => Math.abs(q.top + q.height / 2 - innerHeight / 2));
      setOn(mid.indexOf(Math.min(...mid)));
    };
    const ask = () => (raf ||= requestAnimationFrame(read));
    const move = (e: PointerEvent) => {
      if (e.pointerType === "mouse") Object.assign(mouse, { x: e.clientX, y: e.clientY, at: performance.now() });
    };
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      steps.near(false);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
      removeEventListener("pointermove", move);
    };
  }, []);

  return (
    <section id="about" ref={root} data-pose="about" className="about" data-seen={seen ? "" : undefined} style={{ "--count": N } as React.CSSProperties} aria-label="About me">
      <div className="about-pin">
        <div className="about-head">
          <p>
            Hi, I&rsquo;m {profile.first}, an AI engineer and computer science graduate. <b>{profile.status}</b>
          </p>
          <h2>I build AI that can</h2>
        </div>
        {verbs.map((v, i) => {
          const W = WORDS[v.word];
          const live = on === i && seen;
          return (
            <article key={v.word} className="verb" data-word={v.word} data-on={on === i ? "" : undefined} data-live={live ? "" : undefined} inert={!stacked && on !== i}>
              <h3 className="sr-only">
                {v.word}: {v.tech}
              </h3>
              <W live={live} />
              <div className="proof">
                <p className="tech-name" aria-hidden>
                  {v.tech} <span>{v.from}</span>
                </p>
                <p>
                  {v.proof} <Link href={v.href}>{v.link}</Link>
                </p>
              </div>
            </article>
          );
        })}
        <nav className="about-nav" aria-label="What I build">
          {verbs.map((v, i) => (
            <button key={v.word} type="button" aria-current={on === i ? "true" : undefined} onClick={() => jump.current(i)}>
              {v.tech}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

/* ---------- see: the two e's are eyes, and what they look at gets a box ---------- */
function See({ live }: Word) {
  const box = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const word = useRef<HTMLDivElement>(null);
  useFrames(live, () => {
    const b = box.current!;
    const area = b.parentElement!;
    const eyes = [...word.current!.querySelectorAll<SVGElement>(".eye")].map((e) => ({ e, p: e.querySelector<SVGElement>(".pupil")!, x: 0, y: 0 }));
    const cv = document.querySelector<HTMLElement>('header a[href="/resume"], nav a[href="/resume"]');
    let at: { x: number; y: number; w: number; h: number } | null = null;
    const t0 = performance.now();
    return (now, dt) => {
      const A = area.getBoundingClientRect();
      let to = { x: mouse.x, y: mouse.y, w: 92, h: 92 };
      let name = "You";
      if (now - mouse.at > 2600) {
        const r = cv?.getBoundingClientRect();
        if (r?.width && Math.floor((now - t0) / 2600) % 2) {
          to = { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width + 22, h: r.height + 20 };
          name = "Résumé";
        } else if (innerWidth < 900) {
          // on a phone the hole is behind the text, so look at the link instead
          const l = area.querySelector(".proof a")!.getBoundingClientRect();
          to = { x: l.left + l.width / 2, y: l.top + l.height / 2, w: l.width + 26, h: l.height + 16 };
          name = "Link";
        } else {
          const s = Math.min(innerWidth, innerHeight) * 0.5;
          to = holeAt.live ? { x: holeAt.x, y: holeAt.y, w: s, h: s } : { x: innerWidth * 0.8, y: innerHeight * 0.4, w: s, h: s };
          name = "Black hole";
        }
      }
      at ??= { x: innerWidth / 2, y: innerHeight / 2, w: 300, h: 300 };
      const k = 1 - Math.exp(-dt / 110);
      for (const q of ["x", "y", "w", "h"] as const) at[q] += (to[q] - at[q]) * k;
      b.style.transform = `translate(${(at.x - at.w / 2 - A.left).toFixed(1)}px, ${(at.y - at.h / 2 - A.top).toFixed(1)}px)`;
      b.style.width = `${at.w.toFixed(1)}px`;
      b.style.height = `${at.h.toFixed(1)}px`;
      if (tag.current!.textContent !== name) tag.current!.textContent = name;
      for (const o of eyes) {
        const r = o.e.getBoundingClientRect();
        const dx = at.x - (r.left + r.width / 2);
        const dy = at.y - (r.top + r.height * 0.36);
        const d = Math.hypot(dx, dy) || 1;
        const far = Math.min(1, d / (r.width * 0.9));
        o.x += ((dx / d) * 15 * far - o.x) * k;
        o.y += ((dy / d) * 6 * far - o.y) * k;
        o.p.setAttribute("transform", `translate(${o.x.toFixed(2)} ${o.y.toFixed(2)})`);
      }
    };
  });
  return (
    <>
      <div ref={word} className="big" aria-hidden>
        <span className="ch">s</span>
        {[0, 1].map((i) => (
          <svg key={i} className="ch eye" viewBox="0 0 100 100">
            <path className="white" d="M16 50a34 34 0 0 1 68 0Z" />
            <g className="pupil">
              <circle cx="50" cy="36" r="12.5" />
              <circle className="glint" cx="54" cy="32" r="3.5" />
            </g>
            <path className="lid" d="M16 50a34 34 0 0 1 68 0Z" />
            <path className="letter" d="M12 53H90V50A40 40 0 1 0 79 77.5" />
          </svg>
        ))}
      </div>
      <div ref={box} className="spotted" aria-hidden>
        <span ref={tag}>You</span>
      </div>
    </>
  );
}

/* ---------- read: noise until the light has passed over it ---------- */
const NOISE = "#%&@$?/<>{}01=+*";
function Read({ live }: Word) {
  const word = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLElement>(null);
  useFrames(live, () => {
    const w = word.current!;
    const L = [...w.querySelectorAll<HTMLElement>(".ch")].map((e) => ({ e, fake: e.querySelector<HTMLElement>("i")!, mid: e.offsetLeft + e.offsetWidth / 2, clear: false }));
    const end = L[3].mid + L[3].e.offsetWidth;
    let x = -60;
    let t = -250;
    let swap = 0;
    return (now, dt) => {
      const hand = now - mouse.at < 1800;
      if (hand) {
        x += (Math.min(end, Math.max(-40, mouse.x - w.getBoundingClientRect().left)) - x) * (1 - Math.exp(-dt / 90));
        t = ((x + 60) / (end + 60)) * 2300;
      } else {
        t += dt;
        if (t > 4300) t = -300; // stay readable for a while, then start over
        x = -60 + Math.min(1, Math.max(0, t / 2300)) * (end + 60);
      }
      beam.current!.style.transform = `translateX(${x.toFixed(1)}px)`;
      beam.current!.style.opacity = hand || t < 2300 ? "1" : "0";
      const fresh = now > swap;
      if (fresh) swap = now + 70;
      for (const l of L) {
        const clear = x > l.mid;
        if (clear !== l.clear) l.e.toggleAttribute("data-clear", (l.clear = clear));
        if (fresh && !clear) l.fake.textContent = NOISE[(Math.random() * NOISE.length) | 0];
      }
    };
  });
  return (
    <div ref={word} className="big" aria-hidden>
      {[..."read"].map((c, i) => (
        <span key={i} className="ch">
          <b>{c}</b>
          <i>{"#%?&"[i]}</i>
        </span>
      ))}
      <i ref={beam} className="beam-light" />
    </div>
  );
}

/* ---------- talk: the word moves with its own voice ---------- */
const LINES = ["Which stores missed target?", "Why did sales drop?", "Show me last month.", "Here is the chart."];
function Talk({ live }: Word) {
  const word = useRef<HTMLDivElement>(null);
  const says = useRef<HTMLSpanElement>(null);
  useFrames(live, () => {
    const letters = [...word.current!.querySelectorAll<HTMLElement>(".ch")];
    const bars = [...word.current!.querySelectorAll<HTMLElement>(".wave i")];
    let line = 0;
    let t = -400;
    let loud = 0;
    let shown = "";
    return (now, dt) => {
      t += dt;
      const text = LINES[line];
      const n = Math.min(text.length, Math.max(0, Math.floor(t / 48)));
      if (t > text.length * 48 + 1500) {
        line = (line + 1) % LINES.length;
        t = -250;
      }
      if (shown !== text.slice(0, n)) says.current!.textContent = shown = text.slice(0, n);
      const talking = n > 0 && n < text.length && text[n] !== " " ? 1 : 0;
      loud += (talking - loud) * (1 - Math.exp(-dt / (talking ? 50 : 130)));
      letters.forEach((e, i) => {
        const s = loud * (0.5 + 0.5 * Math.sin(now * 0.021 + i * 1.9)) * (0.6 + 0.4 * Math.sin(now * 0.0083 + i * 4));
        e.style.transform = `scale(${(1 - s * 0.05).toFixed(3)}, ${(1 + s * 0.3).toFixed(3)})`;
      });
      bars.forEach((e, i) => {
        const s = 0.06 + loud * Math.abs(Math.sin(now * 0.011 + i * 0.8) * Math.sin(now * 0.0047 + i * 2.3)) * Math.sin(((i + 1) / (bars.length + 1)) * Math.PI);
        e.style.transform = `scaleY(${s.toFixed(3)})`;
      });
    };
  });
  return (
    <div ref={word} className="big" aria-hidden>
      {[..."talk"].map((c, i) => (
        <span key={i} className="ch">
          {c}
        </span>
      ))}
      <div className="voice">
        <p>
          <span ref={says}>{LINES[0]}</span>
        </p>
        <div className="wave">
          {Array.from({ length: 22 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- act: a claw puts the word back together; pull a letter out and it does it again ---------- */
const MESS = [
  { at: 0.84, y: 0.13, r: 38 },
  { at: 0.65, y: 0.1, r: -75 },
  { at: 0.47, y: 0.06, r: 104 },
];
function Act({ live }: Word) {
  const word = useRef<HTMLDivElement>(null);
  const claw = useRef<HTMLDivElement>(null);
  const pull = useRef<{ i: number; x: number; y: number } | null>(null);
  useFrames(live, () => {
    const w = word.current!;
    const em = parseFloat(getComputedStyle(w).fontSize);
    const L = [...w.querySelectorAll<HTMLElement>(".ch")].map((e) => ({ e, mid: e.offsetLeft + e.offsetWidth / 2, x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 }));
    const h = w.clientHeight;
    const mess = () =>
      L.forEach((l, i) => {
        l.tx = MESS[i].at * w.clientWidth - l.mid;
        l.ty = MESS[i].y * em;
        l.tr = MESS[i].r;
      });
    const c = { x: w.clientWidth * 0.6, y: -h * 1.2, grip: 0 };
    let job = -1; // the letter being fetched
    let holds = false;
    let until = performance.now() + 1900; // readable first, then it falls apart
    let tidy = true;
    return (now, dt) => {
      const k = 1 - Math.exp(-dt / 120);
      const p = pull.current;
      if (p) {
        const l = L[p.i];
        const b = w.getBoundingClientRect();
        l.tx = mouse.x - b.left - p.x;
        l.ty = mouse.y - b.top - p.y;
        l.tr = 14;
        if (job === p.i) (job = -1), (holds = false);
        tidy = false;
        until = Math.max(until, now + 250);
      }
      if (now > until) {
        if (job < 0) {
          job = L.findIndex((l, i) => p?.i !== i && Math.hypot(l.tx, l.ty) > 3);
          if (job < 0 && !p) {
            // all in place: rest for a moment, then make a new mess
            if (tidy) mess();
            until = now + (tidy ? 900 : 2600);
            tidy = !tidy;
          }
        } else {
          const l = L[job];
          const gx = holds ? l.mid : l.mid + l.x;
          const gy = holds ? 0 : l.y;
          if (Math.hypot(gx - c.x, gy - c.y) < 5) {
            if (holds) {
              l.tx = l.ty = l.tr = l.x = l.y = 0;
              job = -1;
            }
            holds = !holds;
            until = now + 170;
          }
        }
      }
      const l = L[job];
      const gx = l ? (holds ? l.mid : l.mid + l.x) : c.x;
      const gy = l ? (holds ? 0 : l.y) : -h * 1.9;
      const near = Math.abs(gx - c.x) < em * 0.12;
      if (now > until - 1 || !l) {
        c.x += (gx - c.x) * k;
        // lift first, then travel, then lower
        c.y += ((near ? gy : Math.min(gy, -em * 0.2)) - c.y) * k;
      }
      c.grip += ((holds ? 1 : 0) - c.grip) * (1 - Math.exp(-dt / 50));
      if (l && holds) {
        l.tx = l.x = c.x - l.mid;
        l.ty = l.y = c.y;
        l.tr = 0;
      }
      for (const q of L) {
        q.x += (q.tx - q.x) * k;
        q.y += (q.ty - q.y) * k;
        q.r += (q.tr - q.r) * k;
        q.e.style.transform = `translate(${q.x.toFixed(1)}px, ${q.y.toFixed(1)}px) rotate(${q.r.toFixed(1)}deg)`;
      }
      claw.current!.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`;
      claw.current!.style.setProperty("--grip", c.grip.toFixed(2));
    };
  });
  useEffect(() => {
    const up = () => (pull.current = null);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    return () => {
      removeEventListener("pointerup", up);
      removeEventListener("pointercancel", up);
    };
  }, []);
  return (
    <div ref={word} className="big" aria-hidden>
      {[..."act"].map((ch, i) => (
        <span
          key={i}
          className="ch"
          onPointerDown={(e) => {
            if (e.pointerType !== "mouse" || e.button || still()) return;
            e.preventDefault();
            const b = word.current!.getBoundingClientRect();
            const m = new DOMMatrix(getComputedStyle(e.currentTarget).transform);
            Object.assign(mouse, { x: e.clientX, y: e.clientY });
            pull.current = { i, x: e.clientX - b.left - m.e, y: e.clientY - b.top - m.f };
          }}
        >
          {ch}
        </span>
      ))}
      <div ref={claw} className="claw">
        <svg viewBox="0 0 120 90">
          <path className="arm" d="M46 14L16 40L26 78" />
          <path className="arm two" d="M74 14L104 40L94 78" />
          <rect x="38" y="2" width="44" height="26" rx="9" />
        </svg>
      </div>
    </div>
  );
}
