"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Replay } from "@/components/missions/Replay";
import { missions } from "@/content/site";
import { holeAt } from "@/lib/hole/state";
import { stepper } from "@/lib/stepper";

const GROUPS = [
  { title: "At my internship", kind: "Internship" },
  { title: "On my own", kind: "Personal build" },
] as const;

/** The card lands with its headline, and the demo slides up over it straight after. */
function Demo({ slug, result, live }: { slug: string; result: string; live: boolean }) {
  const [play, setPlay] = useState(false);
  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(() => setPlay(live), calm ? 0 : live ? 1150 : 600);
    return () => clearTimeout(t);
  }, [live]);
  return (
    <div className="demo">
      <p className="card-result">{result}</p>
      {play && (
        <div className="demo-screen">
          <Replay slug={slug} bare />
        </div>
      )}
    </div>
  );
}

const N = missions.length;

export function Work() {
  const root = useRef<HTMLElement>(null);
  const cards = useRef<HTMLDivElement>(null);
  const jump = useRef<(i: number) => void>(() => {});
  const [on, setOn] = useState(0);
  const [near, setNear] = useState(false);
  const [stacked, setStacked] = useState(false);

  useEffect(() => {
    const el = root.current!;
    const box = cards.current!;
    const pinned = matchMedia("(min-width: 900px) and (min-height: 560px)");
    const steps = stepper(el, pinned, N);
    jump.current = (i) => steps.go(i, "instant");
    let raf = 0;
    const read = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (!r.height) return;
      steps.near(pinned.matches && r.top < innerHeight * 1.5 && r.bottom > -innerHeight * 0.5);
      setNear(r.top < innerHeight * 0.7 && r.bottom > innerHeight * 0.3);
      setStacked(!pinned.matches);
      if (pinned.matches) {
        setOn(Math.min(N - 1, Math.max(0, steps.hold())));
        const b = box.getBoundingClientRect();
        const x = holeAt.live ? holeAt.x : innerWidth * 0.17;
        const y = holeAt.live ? holeAt.y : innerHeight * 0.8;
        box.style.setProperty("--hx", String(Math.round(x - b.left)));
        box.style.setProperty("--hy", String(Math.round(y - b.top)));
      } else {
        // on phones the cards are simply stacked: the one in the middle is current
        let best = 0;
        let d = Infinity;
        [...box.children].forEach((c, i) => {
          const q = c.getBoundingClientRect();
          const e = Math.abs(q.top + q.height / 2 - innerHeight / 2);
          if (e < d) [best, d] = [i, e];
        });
        setOn(best);
      }
    };
    const ask = () => (raf ||= requestAnimationFrame(read));
    read();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(raf);
      steps.near(false);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <section id="work" ref={root} data-pose="work" className="work mx-auto max-w-[1360px] px-5 lg:px-10" style={{ "--count": missions.length } as React.CSSProperties}>
      <div className="work-pin">
        <div className="self-start pt-[clamp(1rem,7svh,5rem)]">
          <h2 className="text-[clamp(2.2rem,4vw,3.4rem)] leading-none font-medium tracking-[-0.035em]">My work</h2>
          <p className="mt-3 text-sm text-ink/70">Demos play with sample data</p>
          <nav className="work-list mt-6" aria-label="Projects">
            {GROUPS.map((g) => (
              <div key={g.kind} className="mb-5">
                <p className="mb-1 text-sm text-gold">{g.title}</p>
                {missions.map((m, i) =>
                  m.kind === g.kind ? (
                    <button key={m.slug} type="button" className="pick text-lg leading-tight" aria-current={on === i ? "true" : undefined} onClick={() => jump.current(i)}>
                      {m.name}
                    </button>
                  ) : null,
                )}
              </div>
            ))}
          </nav>
        </div>
        <div ref={cards} className="cards">
          {missions.map((m, i) => (
            <article key={m.slug} className="card" data-on={on === i ? "" : undefined} inert={!stacked && on !== i} style={{ "--c": m.color } as React.CSSProperties}>
              <div className="flex items-start justify-between gap-x-10 gap-y-4 max-sm:flex-col">
                <div>
                  <h3 className="text-[clamp(1.5rem,2.2vw,2rem)] leading-tight font-medium tracking-[-0.02em]">{m.name}</h3>
                  <p className="mt-1 max-w-[62ch] text-[clamp(1rem,1.2vw,1.1rem)] leading-snug text-pretty">{m.line}</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
                    {m.stack.map((t) => (
                      <li key={t} className="tech">
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="flex shrink-0 gap-3">
                  {m.live && (
                    <a className="btn btn-dark" href={m.live} target="_blank" rel="noreferrer" aria-label={`Visit ${m.name}, opens in a new tab`}>
                      Visit
                    </a>
                  )}
                  <Link className="btn btn-line" href={`/missions/${m.slug}`} aria-label={`Details of ${m.name}`}>
                    Details
                  </Link>
                </div>
              </div>
              <Demo slug={m.slug} result={m.result} live={near && on === i} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
