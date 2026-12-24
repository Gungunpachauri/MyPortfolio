/** Shortest time between two steps, so each card can land. */
const REST = 900;

/**
 * One scroll, one step. Inside a pinned section a wheel turn, swipe or page key
 * moves exactly one card, however hard it was; past the first or last card the
 * page scrolls normally again. `cur` is the card being shown: -1 above the
 * section, N below it. If the browser glides on by itself, `hold` puts it back.
 * With `gate`, a glide that began outside stops at the door, so what comes before
 * the section is not rushed past; "below" does so only for those coming back up.
 */
export function stepper(el: HTMLElement, pinned: MediaQueryList, N: number, gate: boolean | "below" = false) {
  let cur = -1;
  let since = -1e4; // when the last step was made
  let leaving = 0; // the direction the visitor is leaving in
  let arriving = 0; // until when a smooth move into the showcase may take
  const at = (i: number) => {
    const r = el.getBoundingClientRect();
    return scrollY + r.top + ((i + 0.5) / N) * (r.height - innerHeight);
  };
  const place = () => {
    const r = el.getBoundingClientRect();
    if (r.top > 1) return -1;
    if (r.bottom < innerHeight - 1) return N;
    return Math.min(N - 1, Math.max(0, Math.floor((-r.top / (r.height - innerHeight)) * N)));
  };
  const go = (i: number, behavior: ScrollBehavior) => {
    since = performance.now();
    arriving = behavior === "smooth" ? since + REST : 0;
    leaving = 0;
    cur = i;
    scrollTo({ top: at(i), behavior });
  };
  /** True when the page should not scroll by itself. */
  const move = (dir: 1 | -1, fresh: boolean) => {
    const r = el.getBoundingClientRect();
    const inside = r.top <= 1 && r.bottom >= innerHeight - 1;
    const entering = dir > 0 ? r.top > 1 && r.top < innerHeight * 0.85 : r.bottom < innerHeight - 1 && r.bottom > innerHeight * 0.15;
    const resting = performance.now() - since < REST;
    if (!inside && !entering) {
      if (cur < 0 || cur >= N) leaving = 0; // fully out
      return resting;
    }
    if (resting) return true;
    if (leaving === dir) return false;
    if (entering) {
      if ((gate === true || (gate && dir < 0)) && !fresh) return true;
      go(dir > 0 ? 0 : N - 1, matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth");
      return true;
    }
    if (!fresh) return true;
    const i = Math.min(N - 1, Math.max(0, cur));
    if (i + dir < 0 || i + dir >= N) {
      leaving = dir;
      return false;
    }
    go(i + dir, "instant");
    return true;
  };

  let wheelAt = -1e4; // when the fingers last moved
  let heardAt = -1e4; // when the page got to know, which is later if it was busy
  let level = 0; // how strong the scroll is now, smoothed
  let low = 0; // the weakest it has been since the last step
  let notches = 0; // even mouse-wheel notches in a row
  let notch = 0;
  let way = 0;
  // A busy laptop drops frames, and a freeze must not look like a pause between
  // two swipes: count the frozen time while the wheel is moving.
  let beat = 0;
  let frozen = 0;
  const pulse = (t: number) => {
    frozen += Math.max(0, t - beat - 34);
    beat = t;
    if (t - heardAt < 1500) requestAnimationFrame(pulse);
    else beat = 0;
  };
  const wheel = (e: WheelEvent) => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !pinned.matches) return;
    const now = e.timeStamp;
    heardAt = performance.now();
    if (!beat) {
      beat = heardAt;
      requestAnimationFrame(pulse);
    }
    const gap = now - wheelAt - frozen - Math.max(0, heardAt - beat - 34);
    const d = Math.abs(e.deltaY) * devicePixelRatio;
    // several moves can arrive as one: compare speed, not size
    const speed = (d * 16) / Math.min(400, Math.max(16, now - wheelAt));
    const dir = e.deltaY > 0 ? 1 : -1;
    const quiet = gap > 200;
    wheelAt = now;
    frozen = 0;
    // notches are all the same size, or a whole number of them at once; fingers never are
    const times = Math.max(d, notch) / Math.max(1, Math.min(d, notch));
    notches = !quiet && d >= 80 && Math.abs(times - Math.round(times)) < 0.01 ? notches + 1 : 0;
    notch = d;
    if (quiet || dir !== way) level = low = speed;
    else level += (speed - level) * 0.25;
    // a slow drag is still building up in its first moments
    low = now - since < REST ? level : Math.min(low, level);
    // After the fingers lift, a touchpad glides on for a second or two. That is
    // still the same swipe. A new one starts after a pause, a turn, or a clear
    // push while the glide is dying out. A mouse wheel kept spinning goes on.
    const fresh = quiet || dir !== way || level > low * 3 + 25 || (notches > 5 && now - since > 1100);
    if (move(dir, fresh) && e.cancelable) e.preventDefault();
    way = dir;
  };
  /** Follow the page, but never let a glide run through the projects. */
  const hold = () => {
    const now = performance.now();
    const p = place();
    if (p === cur) {
      arriving = 0;
      return cur;
    }
    if (now < arriving) return cur;
    if (!pinned.matches || now - heardAt > 250) return (cur = p);
    const outside = p < 0 || p >= N;
    if (cur < 0 || cur >= N) {
      if (outside) return (cur = p);
      go(cur < 0 ? 0 : N - 1, "instant");
    } else if (outside && leaving) cur = p;
    else scrollTo({ top: at(cur), behavior: "instant" });
    return cur;
  };
  const key = (e: KeyboardEvent) => {
    if (!pinned.matches || e.ctrlKey || e.metaKey || e.altKey) return;
    if ((e.target as HTMLElement).closest?.("input, textarea, select, [contenteditable]")) return;
    const space = e.key === " " && !(e.target as HTMLElement).closest?.("button, a");
    const dir = e.key === "ArrowDown" || e.key === "PageDown" || (space && !e.shiftKey) ? 1 : e.key === "ArrowUp" || e.key === "PageUp" || space ? -1 : 0;
    if (dir && move(dir, true)) e.preventDefault();
  };
  let y0 = 0;
  let used = false;
  const down = (e: TouchEvent) => {
    y0 = e.touches[0].clientY;
    used = false;
  };
  const swipe = (e: TouchEvent) => {
    if (!pinned.matches || e.touches.length > 1 || !e.cancelable) return;
    const dy = y0 - e.touches[0].clientY;
    if (used) return e.preventDefault();
    if (Math.abs(dy) < 6) return;
    if (move(dy > 0 ? 1 : -1, true)) {
      used = true;
      e.preventDefault();
    }
  };
  // listen only near the showcase, so the rest of the page scrolls untouched
  let on = false;
  const near = (yes: boolean) => {
    if (yes === on) return;
    on = yes;
    const f = yes ? "addEventListener" : "removeEventListener";
    window[f]("wheel", wheel as EventListener, { passive: false });
    window[f]("keydown", key as EventListener);
    window[f]("touchstart", down as EventListener, { passive: true });
    window[f]("touchmove", swipe as EventListener, { passive: false });
  };
  return { near, go, hold };
}
