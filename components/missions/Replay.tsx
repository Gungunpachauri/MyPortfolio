"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { SCENES, type Scene } from "./replays";

/** How long the finished picture stays before the scene plays again. */
const HOLD = 5000;

/** Plays one project's scene, scaled to fit whatever box it is given. */
export function Replay({ slug, bare = false }: { slug: string; bare?: boolean }) {
  const stage = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const [step, setStep] = useState({ n: 3, k: 0, html: "" });

  const play = useCallback(async () => {
    const id = ++run.current;
    const box = stage.current;
    if (!box) return;
    const tall = box.clientWidth < 560;
    const [w, h] = tall ? [340, 540] : [900, 480];
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const alive = () => id === run.current;
    const wait = (ms: number) => new Promise<void>((ok, stop) => setTimeout(() => (alive() ? ok() : stop(new Error("stopped"))), calm ? 0 : ms));
    const c: Scene = {
      tall,
      wait,
      steps: (n, k, html) => !bare && alive() && setStep({ n, k, html }),
      to: (el, frames, ms, delay = 0, easing = "cubic-bezier(0.16, 1, 0.3, 1)", iterations = 1) => {
        el.animate(frames, calm ? { duration: 0, fill: "both" } : { duration: ms, delay, easing, iterations, fill: "both" });
      },
      count: (el, from, to, ms, unit = "") => {
        const t0 = performance.now();
        const tick = (t: number) => {
          const k = calm ? 1 : Math.min(1, Math.max(0, (t - t0) / ms));
          el.textContent = Math.round(from + (to - from) * (1 - (1 - k) ** 2)) + unit;
          if (k < 1 && el.isConnected) requestAnimationFrame(tick);
        };
        tick(t0);
      },
    };
    try {
      for (;;) {
        const scene = document.createElement("div");
        scene.className = `sc${tall ? " tall" : ""}`;
        scene.style.cssText = `width:${w}px;height:${h}px;zoom:${Math.min(box.clientWidth / w, box.clientHeight / h)}`;
        box.replaceChildren(scene);
        await SCENES[slug]?.(scene, c);
        if (calm) return;
        await wait(HOLD);
        c.to(scene, { opacity: [1, 0] }, 300, 0, "ease");
        await wait(320);
      }
    } catch (e) {
      if (!(e instanceof Error && e.message === "stopped")) throw e;
    }
  }, [slug, bare]);

  useEffect(() => {
    play();
    // a turned phone or a resized window gets a freshly fitted scene
    let w = stage.current!.clientWidth;
    let t: ReturnType<typeof setTimeout>;
    const ro = new ResizeObserver(([e]) => {
      if (Math.abs(e.contentRect.width - w) < 2) return;
      w = e.contentRect.width;
      clearTimeout(t);
      t = setTimeout(play, 200);
    });
    ro.observe(stage.current!);
    return () => {
      clearTimeout(t);
      ro.disconnect();
      run.current++;
    };
  }, [play]);

  if (bare) return <div ref={stage} className="rp-stage" role="img" aria-label="Animated demo of the project at work" />;
  return (
    <div className="holo rounded-2xl">
      <div ref={stage} className="rp-stage h-[30rem] max-sm:h-[34rem]" role="img" aria-label="Animated demo of the project at work" />
      <div className="flex items-center justify-between gap-4 border-t border-white/10 px-5 py-3.5 text-sm">
        <p>
          <span className="mr-3 text-ink/65 tabular-nums">
            {step.k + 1} of {step.n}
          </span>
          <span className="[&_b]:text-(--c)" dangerouslySetInnerHTML={{ __html: step.html }} />
        </p>
        <button type="button" onClick={play} className="shrink-0 cursor-pointer underline decoration-white/30 underline-offset-4 hover:decoration-gold">
          Replay
        </button>
      </div>
    </div>
  );
}
