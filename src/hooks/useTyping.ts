import { useEffect, type RefObject } from "react";

/** Types example lines into an empty field's placeholder, one after another. */
export function useTyping(field: RefObject<HTMLInputElement | HTMLTextAreaElement | null>, lines: string[], on: boolean) {
  useEffect(() => {
    if (!on || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const f = field.current;
    if (!f) return;
    let line = 0;
    let n = 0;
    const t = setInterval(() => {
      if (f.value) return;
      const text = lines[line];
      n++;
      // type it, leave it to be read, then the next one
      if (n > text.length + 34) {
        n = 0;
        line = (line + 1) % lines.length;
      }
      f.placeholder = text.slice(0, Math.max(1, n));
    }, 55);
    return () => {
      clearInterval(t);
      f.placeholder = lines[0];
    };
  }, [field, lines, on]);
}
