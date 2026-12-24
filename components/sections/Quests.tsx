"use client";

import { useEffect, useRef, useState } from "react";
import { quests } from "@/content/site";
import { steer } from "@/lib/hole/state";
import { stepper } from "@/lib/stepper";
import { GAMES } from "./Games";

type Quest = (typeof quests)[number];
const COLORS = ["#fff3dc", "#ffc05f", "#fb8c3f", "#e8683c"];
const N = quests.length;
/** The hole swings round a little further with every door. */
const pose = (i: number) => ({ r: 21 - i * 1.5, inc: 12 + i * 3, yaw: 500 + i * 42, roll: -28 + i * 17, x: 0.7 - i * 0.05, y: 0.72, dim: 1 });

/** One scroll opens one door. The game behind it plays itself until the visitor takes over. */
export function Quests() {
  const root = useRef<HTMLElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const [open, setOpen] = useState(0);
  const [won, setWon] = useState<string[]>([]);
  const [seen, setSeen] = useState(false);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const pinned = matchMedia("(min-width: 900px) and (min-height: 560px)");
    const steps = stepper(el, pinned, N, true);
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
      const wide = pinned.matches;
      setStacked(!wide);
      steps.near(wide && r.top < innerHeight * 1.5 && r.bottom > -innerHeight * 0.5);
      setSeen(r.top < innerHeight * (wide ? 0.3 : 0.7) && r.bottom > innerHeight * (wide ? 0.7 : 0.3));
      if (!wide) {
        const mid = [...el.querySelectorAll(".door-game")].map((x) => x.getBoundingClientRect()).map((q) => Math.abs(q.top + q.height / 2 - innerHeight / 2));
        setOpen(mid.indexOf(Math.min(...mid)));
        return camera(null);
      }
      const i = Math.min(N - 1, Math.max(0, steps.hold()));
      setOpen(i);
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
    <section id="quests" ref={root} data-pose="quests" className="quests" data-seen={seen ? "" : undefined} style={{ "--count": N } as React.CSSProperties}>
      <div className="quests-pin">
        <div className="quests-head">
          <h2>Side quests</h2>
          <p aria-live="polite">
            {won.length === N ? (
              <>
                All four done. <a href="#contact">Now come and say hello</a>
              </>
            ) : won.length ? (
              <>
                You finished {won.length} of {N}
              </>
            ) : (
              <>Small builds you can play with</>
            )}
          </p>
        </div>
        <ul className="doors">
          {quests.map((q, i) => {
            const on = open === i;
            const done = won.includes(q.name);
            return (
              <li key={q.name} className="door" data-open={on || stacked ? "" : undefined} data-live={on && seen ? "" : undefined} style={{ "--c": COLORS[i], "--n": i } as React.CSSProperties}>
                <button type="button" className="door-front" onClick={() => jump.current(i)} aria-label={`Open ${q.name}`} inert={on || stacked}>
                  <span>{q.name}</span>
                  {done ? <Tick /> : <div className="icon">{GAMES[q.name].icon}</div>}
                </button>
                <div className="door-room" inert={!on && !stacked}>
                  <div className="door-text">
                    <h3>{q.name}</h3>
                    <p className="door-line">{q.short}</p>
                    <ul aria-label="Built with">
                      {q.stack.map((s) => (
                        <li key={s} className="tech">
                          {s}
                        </li>
                      ))}
                    </ul>
                    <div className="icon">{GAMES[q.name].icon}</div>
                    <p className="door-links">
                      {q.live && (
                        <a className="btn btn-dark" href={q.live} target="_blank" rel="noreferrer" aria-label={`Open ${q.name}, in a new tab`}>
                          Open it
                        </a>
                      )}
                      <a className="btn btn-line" href={q.code} target="_blank" rel="noreferrer" aria-label={`Code of ${q.name}, in a new tab`}>
                        Code
                      </a>
                    </p>
                  </div>
                  {/* a fresh game each time the door opens */}
                  <Room key={on ? "open" : "shut"} q={q} live={on && seen} finish={() => setWon((w) => (w.includes(q.name) ? w : [...w, q.name]))} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Room({ q, live, finish }: { q: Quest; live: boolean; finish: () => void }) {
  const g = GAMES[q.name];
  const play = useRef<HTMLDivElement>(null);
  const hand = useRef<HTMLDivElement>(null);
  const mine = useRef(false); // the visitor is playing, not the demo
  const [demo, setDemo] = useState(true);
  const [round, setRound] = useState(0);
  const [won, setWon] = useState(false);
  const again = () => {
    setWon(false);
    setRound((r) => r + 1);
  };
  const take = () => {
    mine.current = true;
    setDemo(false);
  };

  // the demo: a hand glides to the next button and presses it
  useEffect(() => {
    const box = play.current!;
    const h = hand.current!;
    if (!live || !demo || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (won) {
      const t = setTimeout(again, 3400);
      return () => clearTimeout(t);
    }
    let raf = 0;
    let last = performance.now();
    let ready = last + g.wait;
    let x = box.clientWidth * 0.5;
    let y = box.clientHeight + 30;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(50, now - last);
      last = now;
      const to = box.querySelector<HTMLElement>("[data-next]");
      if (!to || now < ready - 900) return;
      const b = box.getBoundingClientRect();
      const r = to.getBoundingClientRect();
      const tx = r.left - b.left + r.width * 0.55;
      const ty = r.top - b.top + r.height * 0.6;
      const k = 1 - Math.exp(-dt / 130);
      x += (tx - x) * k;
      y += (ty - y) * k;
      h.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      if (now > ready && Math.hypot(tx - x, ty - y) < 16) {
        ready = now + g.beat;
        h.firstElementChild!.animate([{ transform: "none" }, { transform: "scale(0.78)" }, { transform: "none" }], 260);
        to.click();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [live, demo, won, round, g]);

  return (
    <div className="door-game">
      <p className="goal" data-won={won ? "" : undefined} aria-live={demo ? "off" : "polite"}>
        {won && <Tick />}
        <span>{won ? g.won : g.goal}</span>
        {(demo || won) && (
          <button
            type="button"
            onClick={() => {
              take();
              again();
            }}
          >
            {demo ? "Let me play" : "Again"}
          </button>
        )}
      </p>
      <div
        ref={play}
        className="play"
        data-demo={demo && live ? "" : undefined}
        onClickCapture={(e) => {
          // the hand's own presses are not trusted events, a visitor's are
          if (!e.nativeEvent.isTrusted || mine.current) return;
          take();
          if (won) {
            e.stopPropagation();
            again();
          }
        }}
      >
        <g.Play
          key={round}
          live={live}
          win={() => {
            setWon(true);
            if (mine.current) finish();
          }}
        />
        <div ref={hand} className="hand" aria-hidden>
          <svg viewBox="0 0 40 46">
            <path d="M4 3L35 27L21 29L28 42L21 45L14 32L5 41Z" />
          </svg>
        </div>
      </div>
    </div>
  );
}

function Tick() {
  return (
    <svg className="won" viewBox="0 0 48 48" aria-hidden>
      <circle cx="24" cy="24" r="21" />
      <path d="M15 25L22 32L34 17" />
    </svg>
  );
}
