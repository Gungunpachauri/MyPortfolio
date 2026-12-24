"use client";

import { useEffect, useRef, useState } from "react";
import { path, type Step } from "@/content/site";
import { holeAt, steer } from "@/lib/hole/state";
import { stepper } from "@/lib/stepper";
import { Board, Built, Certs, Degree, Medal, Sheet } from "./Sketches";

const N = path.length;

/** The internship is closest to the hole; every step after it is further away. */
const pose = (i: number) =>
  i === 0
    ? { r: 12, inc: 11, yaw: 380, roll: -16, x: 0.6, y: 0.3, dim: 1 }
    : { r: 21 + i * 6, inc: 12, yaw: 380 + i * 34, roll: -16 - i * 12, x: 0.8, y: 0.62, dim: 0.95 };

/** What each step looks like: a different object for each kind of thing. */
function Thing({ s }: { s: Step }) {
  switch (s.id) {
    case "internship":
      return <Built s={s} />;
    case "paper":
      return <Sheet s={s} />;
    case "hackathon":
      return <Medal />;
    case "courses":
      return <Certs s={s} />;
    case "degree":
      return <Degree s={s} />;
    case "school":
      return <Board s={s} />;
  }
}

/** One scroll, one step, the most important first. On phones the steps are stacked. */
export function Journey() {
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const [on, setOn] = useState(0);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const pinned = matchMedia("(min-width: 900px) and (min-height: 560px)");
    const steps = stepper(el, pinned, N, "below");
    jump.current = (i) => steps.go(i, "instant");
    let raf = 0;
    let mine = false;
    const camera = (i: number | null) => {
      if (i !== null) steer.to = pose(i);
      else if (mine) steer.to = null;
      mine = i !== null;
    };
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      setStacked(!pinned.matches);
      steps.near(pinned.matches && r.top < innerHeight * 1.5 && r.bottom > -innerHeight * 0.5);
      // the drawings rest while the section is not the one being looked at
      const edge = pinned.matches ? 0.12 : 0.9;
      el.toggleAttribute("data-live", r.top < innerHeight * edge && r.bottom > innerHeight * (1 - edge));
      if (!pinned.matches) {
        // stacked on phones: the step in the middle of the screen is the live one
        const mid = [...el.querySelectorAll(".step")].map((x) => x.getBoundingClientRect()).map((q) => Math.abs(q.top + q.height / 2 - innerHeight / 2));
        setOn(mid.indexOf(Math.min(...mid)));
        return camera(null);
      }
      const i = Math.min(N - 1, Math.max(0, steps.hold()));
      el.style.setProperty("--hx", `${Math.round(holeAt.live ? holeAt.x : innerWidth * 0.8)}px`);
      el.style.setProperty("--hy", `${Math.round(holeAt.live ? holeAt.y : innerHeight * 0.3)}px`);
      setOn(i);
      camera(r.top < innerHeight * 0.4 && r.bottom > innerHeight * 0.6 ? i : null);
    };
    const ask = () => (raf ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      steps.near(false);
      camera(null);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section id="journey" ref={root} data-pose="journey" className="path" style={{ "--count": N } as React.CSSProperties} aria-label="Journey">
      <div className="path-pin">
        {path.map((s, i) => (
          <article key={s.id} className="step" data-kind={s.id} data-on={on === i ? "" : undefined} inert={!stacked && on !== i}>
            <div className="step-text">
              <p className="step-type">
                <b>{s.type}</b>
                <span>{s.when}</span>
              </p>
              <h2>{s.title}</h2>
              <p className="step-where">{s.where}</p>
              {s.line && <p className="step-line">{s.line}</p>}
            </div>
            <Thing s={s} />
          </article>
        ))}
        <nav className="path-nav" aria-label="Steps of the journey">
          {path.map((s, i) => (
            <button key={s.id} type="button" aria-current={on === i ? "true" : undefined} onClick={() => jump.current(i)}>
              {s.type}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
