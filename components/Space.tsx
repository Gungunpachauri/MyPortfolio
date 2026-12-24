"use client";

import { useEffect, useRef } from "react";

/**
 * The live black hole behind a page. Sections say where the camera should be
 * with `data-pose`; the engine reads the page's own scroll position and never
 * touches it. Without WebGL2, or with reduced motion, a still picture stays.
 */
export function Space() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const canvas = ref.current;
    if (!canvas || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop = () => {};
    let gone = false;
    import("@/lib/hole/engine").then(({ startHole }) => {
      if (gone) return;
      stop = startHole(
        canvas,
        () => (root.dataset.hole = "live"),
        () => delete root.dataset.hole,
      );
    });
    return () => {
      gone = true;
      stop();
      delete root.dataset.hole;
    };
  }, []);
  return (
    <div className="space" aria-hidden>
      <canvas ref={ref} />
    </div>
  );
}
