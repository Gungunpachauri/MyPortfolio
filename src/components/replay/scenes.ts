/**
 * One short scene per project. Each is drawn on a fixed canvas (900 x 480 on
 * wide screens, 340 x 540 on phones) that Replay scales to fit, so everything
 * can be placed exactly. All text is fixed sample content, never user input.
 */
type Frames = Keyframe[] | PropertyIndexedKeyframes;
export type Scene = {
  tall: boolean;
  wait: (ms: number) => Promise<void>;
  /** Animate and keep the end state. */
  to: (el: Element, frames: Frames, ms: number, delay?: number, ease?: string, times?: number) => void;
  /** Count a number up. */
  count: (el: Element, from: number, to: number, ms: number, unit?: string) => void;
  steps: (count: number, current: number, html: string) => void;
};

const OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
const IO = "cubic-bezier(0.65, 0, 0.3, 1)";
const EMBER = "#f2783c";

const one = <T extends Element = HTMLElement>(s: ParentNode, q: string) => s.querySelector(q) as T;
const all = <T extends Element = HTMLElement>(s: ParentNode, q: string) => [...s.querySelectorAll(q)] as T[];
/** A placed box. */
const box = (x: number, y: number, w: number | null, h: number | null, cls: string, html = "", style = "") =>
  `<div class="a ${cls}" style="left:${x}px;top:${y}px;${w === null ? "" : `width:${w}px;`}${h === null ? "" : `height:${h}px;`}${style}">${html}</div>`;
const words = (t: string) => t.split(" ").map((w) => `<i class="w">${w}</i>`).join(" ");
const move = (x: number, y: number, more = "") => `translate(${x}px, ${y}px) ${more}`;
/** The same "random" number every time, so a scene never jumps on replay. */
const rnd = (n: number) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const appear = (c: Scene, els: Element | Element[], delay = 0, gap = 70, y = 16) =>
  [els].flat().forEach((e, i) => c.to(e, { opacity: [0, 1], transform: [move(0, y), "none"] }, 600, delay + i * gap));
/** A line of text arrives word by word, in well under half a second. */
const say = (c: Scene, el: Element, delay = 0) => all(el, ".w").forEach((w, i) => c.to(w, { opacity: [0, 1], transform: [move(0, 12), "none"] }, 380, delay + i * 32));

type P = [number, number];
/** Send a spark along a curve. */
const travel = (c: Scene, el: Element, [a, b, d, e]: [P, P, P, P], ms: number, delay = 0) => {
  const frames = Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    const u = 1 - t;
    const at = (k: 0 | 1) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * d[k] + t ** 3 * e[k];
    return { transform: move(at(0), at(1)), opacity: i === 0 || i === 16 ? 0 : 1 };
  });
  c.to(el, frames, ms, delay, "ease-in-out");
};

export const SCENES: Record<string, (s: HTMLElement, c: Scene) => Promise<void>> = {
  /* loose numbers fly together into the chart that answers the question */
  async "analytics-assistant"(s, c) {
    const T = c.tall;
    const size = T ? 17 : 36;
    const base = T ? 330 : 412;
    const X = (i: number) => (T ? 14 + i * 81 : 60 + i * 205);
    const D: [string, number, number, string][] = [
      ["Store A", 103, 21, ""],
      ["Store B", 91, 18, "Two best-sellers sold out"],
      ["Store C", 108, 22, ""],
      ["Store D", 74, 15, "Road closure, fewer visitors"],
    ];
    let h = box(T ? 14 : 40, T ? 18 : 28, T ? 312 : 820, null, "ask", words("Which stores missed target, and why?"));
    D.forEach(([, , n], i) => {
      for (let k = 0; k < n; k++) h += box(X(i) + (k % 4) * size, base - (Math.floor(k / 4) + 1) * size, size - (T ? 2 : 4), size - (T ? 2 : 4), "cell", "", `border-radius:${T ? 3 : 6}px" data-i="${i}`);
    });
    h += box(T ? 8 : 36, base - 5 * size - 2, T ? 324 : 828, 2, "goal") + box(T ? 284 : 818, base - 5 * size - (T ? 24 : 26), null, null, "small goal-t", "Target");
    D.forEach(([n, v, , why], i) => {
      h += box(X(i), base + 8, T ? 74 : 190, null, "lab", `${T ? n.slice(-1) : n} <b>${v}%</b>`);
      if (why) h += T ? box(14, i === 1 ? 392 : 456, 312, 50, "why", `<b>${n}</b> ${why}`) : box(X(i) - 14, 134, 176, null, "why", why);
    });
    s.innerHTML = h;
    c.steps(3, 0, "<b>Ask</b> in plain language");
    say(c, one(s, ".ask"));
    all(s, ".cell").forEach((e, n) => {
      const x = rnd(n) * (T ? 320 : 860) - e.offsetLeft;
      const y = (T ? 100 : 110) + rnd(n + 200) * (T ? 400 : 340) - e.offsetTop;
      const far = move(x, y, `rotate(${rnd(n + 9) * 300 - 150}deg) scale(0.45)`);
      c.to(
        e,
        [
          { opacity: 0, transform: far },
          { opacity: 0.75, transform: move(x * 0.94, y * 0.94, "scale(0.45)"), offset: 0.3, easing: IO },
          { opacity: 1, transform: "none" },
        ],
        1500,
        Number(e.dataset.i) * 130 + rnd(n + 50) * 260,
        "linear",
      );
    });
    c.steps(3, 1, "<b>See</b> the chart, built from governed data");
    for (const e of all(s, ".lab")) c.to(e, { opacity: [0, 1] }, 400, 1300);
    c.to(one(s, ".goal"), { transform: ["scaleX(0)", "none"] }, 700, 1700);
    c.to(one(s, ".goal-t"), { opacity: [0, 1] }, 300, 2000);
    for (const e of all(s, ".why")) c.to(e, { opacity: [0, 0] }, 1);
    await c.wait(2300);
    for (const e of all(s, '.cell[data-i="1"], .cell[data-i="3"]')) e.style.background = EMBER;
    c.steps(3, 2, "<b>Know</b> the reason behind it");
    all(s, ".why").forEach((e, i) => c.to(e, { opacity: [0, 1], transform: [move(0, 26, "scale(0.9)"), "none"] }, 650, 150 + i * 180));
    await c.wait(1000);
  },

  /* fields lift off the scan, pass through the model, land as checked data */
  async "po-extraction"(s, c) {
    const T = c.tall;
    const [px, py, pw, ph] = T ? [44, 14, 252, 196] : [54, 56, 290, 368];
    const [rx, ry, rw, rh] = T ? [14, 286, 312, 240] : [548, 56, 312, 368];
    const lens: P = T ? [170, 248] : [446, 240];
    const F: [string, string, number][] = [
      ["vendor", "Northwind Supplies", 0.24],
      ["po", "4471", 0.37],
      ["item", "Steel brackets × 400", 0.55],
      ["item", "Hex bolts × 2,000", 0.68],
      ["total", "₹1,86,400", 0.84],
    ];
    const row = T ? 34 : 50;
    const top = ry + (T ? 14 : 28);
    let h = box(px + 10, py + 8, pw, ph, "paper", "", "transform:rotate(4deg);opacity:0.35") + box(px + 4, py + 4, pw, ph, "paper", "", "transform:rotate(-2.5deg);opacity:0.6");
    h += box(px, py, pw, ph, "paper", `<b class="a" style="left:20px;top:${T ? 14 : 24}px;font-size:${T ? 14 : 18}px">Purchase order</b>${F.map(([, v, y]) => `<span class="a src" style="left:20px;top:${ph * y}px">${v}</span>`).join("")}`);
    h += box(px - 8, py, pw + 16, 3, "beam");
    h += box(lens[0] - 38, lens[1] - 38, 76, 76, "lens", T ? "" : `<span class="a small" style="top:88px;left:-22px;width:120px;text-align:center">Qwen3-VL</span>`);
    h += box(rx, ry, rw, rh, "panel");
    F.forEach(([k, v], i) => {
      h += box(rx + 20, top + i * row, 70, null, "mono dim key", k) + box(rx + (T ? 82 : 92), top + i * row, null, null, "val", v);
    });
    h += box(rx + 20, ry + rh - (T ? 48 : 66), rw - 40, null, "ok", "Schema valid");
    s.innerHTML = h;
    c.steps(3, 0, "<b>Scan</b> the purchase order");
    c.to(one(s, ".beam"), [{ transform: "none", opacity: 1 }, { transform: move(0, ph), opacity: 1, offset: 0.95 }, { transform: move(0, ph), opacity: 0 }], 1000, 0, "ease-in-out");
    all(s, ".src").forEach((e, i) => c.to(e, { backgroundColor: ["rgb(242 150 60 / 0)", "rgb(242 150 60 / 0.42)"] }, 250, F[i][2] * 1000));
    c.to(one(s, ".ok"), { opacity: [0, 0] }, 1);
    all(s, ".key").forEach((e, i) => c.to(e, { opacity: [0, 1] }, 300, 1050 + i * 190));
    all(s, ".val").forEach((e, i) => {
      const x0 = px + 20 - e.offsetLeft;
      const y0 = py + ph * F[i][2] - e.offsetTop;
      const w = e.offsetWidth / 2;
      c.to(
        e,
        [
          { opacity: 0, transform: move(x0, y0) },
          { opacity: 1, transform: move(x0, y0), offset: 0.08, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)" },
          { opacity: 1, transform: move(lens[0] - e.offsetLeft - w, lens[1] - e.offsetTop - 11, "scale(0.3)"), offset: 0.5, easing: OUT },
          { opacity: 1, transform: "none" },
        ],
        1250,
        650 + i * 190,
        "linear",
      );
    });
    c.to(one(s, ".lens"), [{ transform: "scale(0.85)" }, { transform: "scale(1.12)" }, { transform: "scale(0.85)" }], 380, 1050, "ease-in-out", 4);
    await c.wait(1000);
    c.steps(3, 1, "<b>Read</b> it with the vision model");
    await c.wait(1700);
    c.steps(3, 2, "<b>Return</b> schema-validated JSON");
    c.to(one(s, ".panel"), { borderColor: ["rgb(127 224 166 / 0)", "rgb(127 224 166 / 0.7)"] }, 500);
    c.to(one(s, ".ok"), { opacity: [0, 1], transform: ["scale(1.25)", "none"] }, 500);
    await c.wait(700);
  },

  /* a crooked phone photo: find each document, cut it out, straighten, read */
  async "kyc-vision"(s, c) {
    const T = c.tall;
    const A = T ? { x: 14, y: 14, w: 250, h: 112, fx: 14, fy: 60, r: -11 } : { x: 54, y: 44, w: 370, h: 168, fx: 26, fy: 92, r: -11 };
    const B = T ? { x: 14, y: 284, w: 200, h: 116, fx: 104, fy: -10, r: 9 } : { x: 520, y: 44, w: 270, h: 168, fx: 8, fy: 160, r: 9 };
    const doc = (o: typeof A, cls: string, html: string) => box(o.x, o.y, o.w, o.h, `docu ${cls}`, html);
    const frame = (o: typeof A, t: string) => box(o.x + o.fx - 10, o.y + o.fy - (T ? 18 : 30), o.w + 20, o.h + (T ? 36 : 60), "found", `<span>${t}</span>`);
    const bar = (w: number) => `<u style="width:${w}%"></u>`;
    const fields = (o: typeof A, F: [string, string][]) =>
      F.map(([k, v], i) => box(o.x, o.y + o.h + (T ? 14 : 34) + i * (T ? 34 : 54), T ? 312 : 330, null, "field-row", `<span>${k}</span><b>${v}</b>`)).join("");
    s.innerHTML =
      box(0, 0, T ? 340 : 900, T ? 540 : 480, "desk") +
      doc(A, "cheque", `<b>Cheque</b>${bar(62)}${bar(44)}${T ? "" : bar(74)}<em>₹ ••,•••</em>`) +
      doc(B, "book", `<b>Passbook</b>${bar(70)}${bar(52)}${bar(60)}`) +
      frame(A, "Cheque 98%") +
      frame(B, "Passbook 96%") +
      fields(A, [["Account", "•••• •••• 3456"], ["IFSC", "••••0001234"], ["Amount", "₹ ••,•••"]]) +
      fields(B, [["Holder", "A. Sharma"], ["Account", "•••• 7781"], ["Branch", "Noida"]]);
    c.steps(3, 0, "<b>Find</b> each document in the photo");
    const docs = all(s, ".docu");
    const pose = [A, B].map((o) => move(o.fx, o.fy, `rotate(${o.r}deg)`));
    docs.forEach((e, i) => c.to(e, { transform: [pose[i], pose[i]] }, 1));
    for (const e of all(s, ".field-row")) c.to(e, { opacity: [0, 0] }, 1);
    all(s, ".found").forEach((e, i) => {
      c.to(e, [{ opacity: 0, transform: "scale(1.5)" }, { opacity: 1, transform: "scale(0.97)", offset: 0.6 }, { opacity: 1, transform: "none" }], 520, 250 + i * 330);
    });
    await c.wait(1550);
    c.steps(3, 1, "<b>Cut out</b> and straighten");
    for (const e of all(s, ".found")) c.to(e, { opacity: [1, 0] }, 250);
    c.to(one(s, ".desk"), { opacity: [1, 0] }, 700);
    docs.forEach((e, i) => c.to(e, { transform: [pose[i], "none"] }, 900, i * 110));
    await c.wait(750);
    c.steps(3, 2, "<b>Read</b> the fields, numbers masked");
    all(s, ".field-row").forEach((e, i) => c.to(e, { opacity: [0, 1], transform: [move(0, -14), "none"] }, 450, (i % 3) * 130 + (i > 2 ? 180 : 0)));
    await c.wait(900);
  },

  /* the model thinks, reaches out to real tools, and brings the answer home */
  async "mcp-agent"(s, c) {
    const T = c.tall;
    const hub: P = T ? [170, 158] : [416, 236];
    const R = T ? 40 : 60;
    const Y = T ? [234, 298, 362] : [54, 199, 344];
    const [tx, tw, th] = T ? [64, 262, 54] : [604, 256, 82];
    const task: P = T ? [170, 74] : [290, 120];
    const home: P = T ? [30, 446] : [290, 366];
    const wire = (i: number): [P, P, P, P] =>
      T ? [[hub[0] - R, hub[1]], [26, hub[1]], [26, Y[i] + th / 2], [tx, Y[i] + th / 2]] : [[hub[0] + R, hub[1]], [540, hub[1]], [530, Y[i] + th / 2], [tx, Y[i] + th / 2]];
    const inn: [P, P, P, P] = T ? [task, [170, 90], [170, 100], [170, hub[1] - R]] : [task, [350, 120], [416, 130], [416, hub[1] - R]];
    const out: [P, P, P, P] = T ? [[hub[0] - R, hub[1]], [14, hub[1]], [14, 360], home] : [[416, hub[1] + R], [416, 340], [360, 366], home];
    const path = ([a, b, d, e]: [P, P, P, P]) => `<path d="M${a} C${b} ${d} ${e}" />`;
    const tools = [["orders.search", "214 orders"], ["analytics.group_by", "Northwind, ₹9.8 lakh"], ["mail.draft", "Draft saved"]];
    s.innerHTML =
      `<svg class="a wires" width="${T ? 340 : 900}" height="${T ? 540 : 480}">${path(inn)}${tools.map((_, i) => path(wire(i))).join("")}${path(out)}</svg>` +
      box(T ? 14 : 40, T ? 14 : 72, T ? 312 : 250, null, "ask task", words("Find last month's top vendor and draft an email."), `font-size:${T ? 19 : 23}px`) +
      box(hub[0] - R, hub[1] - R, R * 2, R * 2, "hub", "LLM") +
      tools.map(([n, r], i) => box(tx, Y[i], tw, th, "tool", `<span class="mono">${n}</span><b>${r}</b>`)).join("") +
      box(T ? 14 : 40, T ? 434 : 300, T ? 312 : 250, null, "mail", `<span class="small">Email draft to finance</span>Top vendor: <b>Northwind Supplies</b>, ₹9.8 lakh from 41 orders.`) +
      "<div class='a spark'></div>".repeat(8);
    const sp = all(s, ".spark");
    const tool = all(s, ".tool");
    c.steps(3, 0, "<b>Plan</b> the task");
    say(c, one(s, ".task"));
    c.to(one(s, ".hub"), { opacity: [0, 1], transform: ["scale(0.4)", "none"] }, 700, 100);
    appear(c, tool, 200, 90);
    for (const e of all(s, ".tool b")) c.to(e, { opacity: [0, 0] }, 1);
    c.to(one(s, ".mail"), { opacity: [0, 0] }, 1);
    c.to(one(s, ".wires"), { opacity: [0, 1] }, 600, 300);
    travel(c, sp[0], inn, 500, 650);
    await c.wait(1100);
    c.steps(3, 1, "<b>Call</b> real tools over MCP");
    for (let i = 0; i < 3; i++) {
      const w = wire(i);
      c.to(one(s, ".hub"), [{ transform: "none" }, { transform: "scale(1.12)" }, { transform: "none" }], 350);
      travel(c, sp[1 + i * 2], w, 420);
      await c.wait(400);
      tool[i].classList.add("on");
      c.to(one(tool[i], "b"), { opacity: [0, 1], transform: [move(0, 8), "none"] }, 350);
      travel(c, sp[2 + i * 2], [w[3], w[2], w[1], w[0]], 420, 180);
      await c.wait(520);
    }
    c.steps(3, 2, "<b>Bring back</b> the finished work");
    travel(c, sp[7], out, 520);
    c.to(one(s, ".mail"), { opacity: [0, 1], transform: [move(T ? 0 : 60, T ? -30 : 0, "scale(0.85)"), "none"] }, 650, 420);
    await c.wait(1000);
  },

  /* a shelf of chapters: the search light can't pass your bookmark */
  async bunko(s, c) {
    const T = c.tall;
    const [x0, pitch, w, base] = T ? [14, 16.5, 14, 306] : [50, 42.4, 36, 338];
    const tallness = (i: number) => (T ? 120 : 160) + rnd(i + 3) * (T ? 34 : 50);
    const mark = x0 + 8 * pitch - (pitch - w) / 2;
    const end = x0 + 19 * pitch;
    let h = box(T ? 14 : 40, T ? 16 : 26, T ? 312 : 820, null, "ask", words("Why does the captain refuse to turn back?"));
    for (let i = 0; i < 19; i++) {
      const t = tallness(i);
      h += box(x0 + i * pitch, base - t, w, t, `spine ${i < 8 ? "read" : ""}`, T ? "" : `<span>${i + 1}</span>`);
    }
    h += box(x0 - 10, base, end - x0 + 14, 4, "shelf");
    h += box(x0, base - (T ? 175 : 235), T ? 40 : 90, T ? 175 : 235, "light");
    h += box(mark - (T ? 2 : 4), base - (T ? 176 : 232), T ? 4 : 8, T ? 196 : 262, "ribbon");
    h += box(T ? mark + 10 : mark + 22, base - (T ? 196 : 244), null, null, "small locked", T ? "Not read yet: locked" : "Not read yet, so it stays locked");
    h += box(T ? 14 : 40, T ? 340 : 378, T ? 312 : 820, null, "answer", `He swore an oath on the dock to finish the voyage, and his brother's letter makes turning back feel like betrayal. <span class="cite">Chapter 3</span> <span class="cite">Chapter 6</span>`);
    s.innerHTML = h;
    const sp = all(s, ".spine");
    c.steps(3, 0, "<b>Ask</b> about the story");
    say(c, one(s, ".ask"));
    sp.forEach((e, i) => c.to(e, { opacity: [0, 1], transform: [move(0, 60), "none"] }, 600, i * 28));
    c.to(one(s, ".ribbon"), { transform: ["scaleY(0)", "none"], opacity: [1, 1] }, 600, 500);
    c.to(one(s, ".locked"), { opacity: [0, 0] }, 1);
    c.to(one(s, ".answer"), { opacity: [0, 0] }, 1);
    c.to(one(s, ".light"), { opacity: [0, 0] }, 1);
    await c.wait(900);
    c.steps(3, 1, "<b>Search</b> only the chapters you've read");
    const stop = mark - x0 - (T ? 40 : 90);
    c.to(
      one(s, ".light"),
      [
        { opacity: 0, transform: move(-20, 0) },
        { opacity: 1, transform: "none", offset: 0.08 },
        { opacity: 1, transform: move(stop, 0), offset: 0.62, easing: "cubic-bezier(0.1, 0.9, 0.4, 1)" },
        { opacity: 1, transform: move(stop - (T ? 14 : 40), 0), offset: 0.8 },
        { opacity: 0, transform: move(stop - (T ? 14 : 40), 0) },
      ],
      1900,
      0,
      "ease-in",
    );
    for (const [i, t] of [[2, 560], [5, 900]]) {
      c.to(sp[i], { transform: ["none", move(0, T ? -20 : -34)] }, 600, t);
      setTimeout(() => sp[i].classList.add("hit"), t);
    }
    // the light hits the bookmark, and the unread chapters shudder
    c.to(one(s, ".ribbon"), [{ transform: "none" }, { transform: "scaleX(2.6)" }, { transform: "none" }], 420, 1170);
    sp.slice(8).forEach((e, i) => c.to(e, [{ transform: "none" }, { transform: `rotate(${2.4 - i * 0.12}deg)` }, { transform: "none" }], 420, 1180 + i * 22));
    c.to(one(s, ".locked"), { opacity: [0, 1] }, 400, 1300);
    await c.wait(1750);
    c.steps(3, 2, "<b>Answer</b> with citations, zero spoilers");
    appear(c, one(s, ".answer"));
    await c.wait(900);
  },

  /* handwriting turns into clean text as the model passes over it */
  async "receipt-oracle"(s, c) {
    const T = c.tall;
    const [x, y, w, h] = T ? [40, 14, 260, 268] : [64, 36, 340, 408];
    const L: [string, string][] = [["Al Noor Stores", ""], ["14/09/26", ""], ["Dates 1kg", "32.00"], ["Tea pack", "18.50"], ["Water ×6", "12.00"], ["Total", "62.50"]];
    const lines = (hand: boolean) =>
      L.map(([a, b], i) => {
        const wob = hand ? `transform:rotate(${rnd(i) * 5 - 2.5}deg) translateX(${rnd(i + 7) * 12}px)` : "";
        return `<div class="a line" style="top:${(i + 0.45) * (h / 6.4)}px;${wob}"><span>${a}</span><b>${b}</b></div>`;
      }).join("");
    const nx = T ? 14 : 480;
    const ny = T ? 312 : 96;
    s.innerHTML =
      box(x, y, w, h, "hand", lines(true) + `<i class="a stain"></i>`) +
      box(x, y, w, h, "mask", `<div class="typed">${lines(false)}</div>`) +
      box(x - 12, y - 2, w + 24, 4, "beam") +
      box(nx, ny, null, null, "dim cap", "Entity precision, unseen documents") +
      box(nx, ny + (T ? 22 : 26), null, null, "huge", "45%") +
      box(nx, ny + (T ? 132 : 206), T ? 312 : 380, T ? 12 : 16, "meter", `<i></i><u style="left:45%"></u>`) +
      box(nx, ny + (T ? 154 : 234), T ? 312 : 380, null, "small ends", `<span>Base model 45%</span><b>Fine-tuned 90%</b>`);
    c.steps(3, 0, "<b>Start</b> with messy handwriting");
    c.to(one(s, ".hand"), { opacity: [0, 1], transform: [move(0, 40, "rotate(-7deg)"), "none"] }, 700);
    c.to(one(s, ".mask"), { transform: [move(0, -h), move(0, -h)], opacity: [0, 0] }, 1);
    c.to(one(s, ".beam"), { opacity: [0, 0] }, 1);
    appear(c, [one(s, ".cap"), one(s, ".huge"), one(s, ".meter")], 250);
    c.to(one(s, ".meter i"), { transform: ["scaleX(0)", "scaleX(0.45)"] }, 700, 400);
    c.to(one(s, ".ends b"), { opacity: [0, 0] }, 1);
    await c.wait(1100);
    c.steps(3, 1, "<b>Read</b> it with the fine-tuned model");
    const ms = 1700;
    c.to(one(s, ".mask"), { transform: [move(0, -h), "none"], opacity: [1, 1] }, ms, 0, "linear");
    c.to(one(s, ".typed"), { transform: [move(0, h), "none"] }, ms, 0, "linear");
    c.to(one(s, ".beam"), [{ opacity: 1, transform: "none" }, { opacity: 1, transform: move(0, h), offset: 0.98 }, { opacity: 0, transform: move(0, h) }], ms, 0, "linear");
    c.to(one(s, ".meter i"), { transform: ["scaleX(0.45)", "scaleX(0.9)"] }, ms, 0, "ease-in-out");
    c.count(one(s, ".huge"), 45, 90, ms, "%");
    await c.wait(ms);
    c.steps(3, 2, "<b>Doubled</b> entity precision");
    c.to(one(s, ".ends b"), { opacity: [0, 1] }, 400);
    c.to(one(s, ".huge"), [{ transform: "none" }, { transform: "scale(1.07)" }, { transform: "none" }], 450);
    await c.wait(700);
  },

  /* a radar sweeps the market; four businesses are worth a look */
  async leadscout(s, c) {
    const T = c.tall;
    const [cx, cy, r] = T ? [170, 108, 98] : [240, 240, 204];
    const L: [string, number, number, number][] = [
      ["The Vermont Country Store", 72, 40, 0.62],
      ["Jacobsen Salt Co.", 64, 130, 0.42],
      ["Lodge Cast Iron", 56, 215, 0.74],
      ["Hammacher Schlemmer", 33, 305, 0.5],
    ];
    const spot = (deg: number, d: number): P => [cx + Math.sin((deg * Math.PI) / 180) * d * r, cy - Math.cos((deg * Math.PI) / 180) * d * r];
    const [lx, lw] = T ? [14, 312] : [500, 360];
    const ly = T ? 220 : 32;
    const lh = T ? 37 : 50;
    const ey = T ? 384 : 264;
    const S: [string, number][] = [["Reachability", 20], ["Fit", 36], ["Buy-box", 8], ["Data", 8]];
    let h = `<svg class="a rings" width="${T ? 340 : 480}" height="${T ? 220 : 480}">${[1, 0.68, 0.36].map((k) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" />`).join("")}</svg>`;
    h += box(cx - r, cy - r, r * 2, r * 2, "sweep");
    for (let i = 0; i < 24; i++) {
      const [x, y] = spot(rnd(i + 20) * 360, 0.15 + rnd(i + 70) * 0.8);
      h += box(x - 2, y - 2, 4, 4, "speck");
    }
    for (const [, , a, d] of L) {
      const [x, y] = spot(a, d);
      const k = T ? 5 : 8;
      h += box(x - k, y - k, k * 2, k * 2, "ping", "<i></i>");
    }
    L.forEach(([n, v], i) => (h += box(lx, ly + i * lh, lw, lh - 6, "lead", `<span>${n}</span><b>${v}</b>`)));
    h += box(lx, ey, null, null, "small dim ex", "Why The Vermont Country Store scores 72");
    h += box(lx, ey + (T ? 24 : 34), lw, T ? 34 : 48, "parts", S.map(([, v], i) => `<i style="flex:${v};opacity:${1 - i * 0.2}">${v}</i>`).join(""));
    h += box(lx, ey + (T ? 68 : 98), lw, null, "keys", S.map(([n, v], i) => `<span><u style="opacity:${1 - i * 0.2}"></u>${n} <b>${v}</b></span>`).join(""));
    s.innerHTML = h;
    c.steps(3, 0, "<b>Scan</b> the market");
    c.to(one(s, ".rings"), { opacity: [0, 1] }, 500);
    all(s, ".speck").forEach((e, i) => c.to(e, { opacity: [0, 0.5] }, 300, i * 15));
    c.to(one(s, ".sweep"), [{ transform: "rotate(0deg)", opacity: 1 }, { transform: "rotate(720deg)", opacity: 1, offset: 0.85 }, { transform: "rotate(850deg)", opacity: 0.25 }], 4400, 0, "linear");
    for (const e of [...all(s, ".parts i"), one(s, ".ex"), ...all(s, ".keys span")]) c.to(e, { opacity: [0, 0] }, 1);
    const pings = all(s, ".ping");
    const leads = all(s, ".lead");
    L.forEach(([, v, a], i) => {
      const t = (a / 360) * 1870;
      c.to(pings[i], { opacity: [0, 1], transform: ["scale(0)", "none"] }, 450, t);
      c.to(one(pings[i], "i"), { opacity: [0.9, 0], transform: ["none", "scale(4.5)"] }, 1100, t);
      const [x, y] = [pings[i].offsetLeft - leads[i].offsetLeft, pings[i].offsetTop - leads[i].offsetTop];
      c.to(leads[i], { opacity: [0, 1], transform: [move(x * 0.6, y * 0.6, "scale(0.5)"), "none"] }, 800, t + 120);
      setTimeout(() => leads[i].isConnected && c.count(one(leads[i], "b"), 0, v, 700), t + 200);
    });
    await c.wait(900);
    c.steps(3, 1, "<b>Rank</b> every lead");
    await c.wait(1500);
    c.steps(3, 2, "<b>Explain</b> every point");
    leads[0].classList.add("top");
    c.to(one(s, ".ex"), { opacity: [0, 1] }, 400);
    all(s, ".parts i").forEach((e, i) => c.to(e, { opacity: [0, 1 - i * 0.2], transform: ["scaleX(0)", "none"] }, 500, 100 + i * 170));
    appear(c, all(s, ".keys span"), 220, 170, 8);
    await c.wait(1500);
  },

  /* the voices of the call settle into the score */
  async prepwise(s, c) {
    const T = c.tall;
    const n = 48;
    const [x0, pitch, w, cy, H] = T ? [14, 6.3, 4, 250, 130] : [40, 16.2, 9, 258, 186];
    const F: [string, number][] = [["Communication", 82], ["Technical depth", 74], ["Problem solving", 79]];
    const says: [string, string][] = [
      ["AI interviewer", "How would you design a rate limiter for a public API?"],
      ["You", "A token bucket per API key, kept in Redis so every server shares the count."],
      ["Feedback", "Ready the moment the call ends."],
    ];
    const gap = T ? 5 : 22;
    let h = says.map(([a, b]) => box(T ? 14 : 40, T ? 16 : 28, T ? 312 : 820, null, "line-up", `<span class="who">${a}</span><span class="ask">${words(b)}</span>`)).join("");
    for (let i = 0; i < n; i++) h += box(x0 + i * pitch, cy - H / 2, w, H, "bar", "", `border-radius:${w / 2}px`);
    F.forEach(([k, v], g) => (h += box(x0 + g * (16 * pitch + gap), cy + (T ? 56 : 74), 16 * pitch, null, "mark", `<b>${v}</b>${k}`)));
    s.innerHTML = h;
    const bars = all(s, ".bar");
    const up = all(s, ".line-up");
    for (const e of [...up, ...all(s, ".mark")]) c.to(e, { opacity: [0, 0] }, 1);
    const talk = (seed: number, ms: number) =>
      bars.forEach((b, i) => {
        const hill = 0.25 + 0.75 * Math.sin(((i + 0.5) / n) * Math.PI);
        const f = Array.from({ length: 9 }, (_, k) => ({ transform: `scaleY(${k === 0 || k === 8 ? 0.05 : 0.08 + hill * rnd(seed + i * 11 + k * 3.7) * 0.92})` }));
        c.to(b, f, ms, 0, "ease-in-out");
      });
    const show = (k: number) => {
      if (k) c.to(up[k - 1], { opacity: [1, 0], transform: ["none", move(0, -14)] }, 220);
      c.to(up[k], { opacity: [0, 1] }, 200, k ? 160 : 0);
      say(c, up[k], k ? 160 : 0);
    };
    c.steps(3, 0, "<b>Listen</b> to the AI interviewer");
    show(0);
    talk(1, 1700);
    await c.wait(1750);
    c.steps(3, 1, "<b>Answer</b> out loud");
    for (const b of bars) b.classList.add("me");
    show(1);
    talk(400, 2100);
    await c.wait(2150);
    c.steps(3, 2, "<b>Get</b> your feedback");
    show(2);
    bars.forEach((b, i) => {
      const g = Math.floor(i / 16);
      if ((i % 16) / 16 >= F[g][1] / 100) b.classList.add("off");
      c.to(b, { transform: [`scaleY(0.05)`, move(g * gap, 0, "scaleY(0.52)")] }, 800, (i % 16) * 22);
    });
    all(s, ".mark").forEach((e, g) => {
      c.to(e, { opacity: [0, 1], transform: [move(0, 14), "none"] }, 500, 350 + g * 90);
      c.count(one(e, "b"), 0, F[g][1], 900);
    });
    await c.wait(1300);
  },

  /* weak lines peel off the page and come back as advice */
  async resumind(s, c) {
    const T = c.tall;
    const [x, y, w, h] = T ? [14, 12, 312, 212] : [54, 32, 390, 416];
    const L: [string, 0 | 1][] = [
      ["Built REST APIs serving 40k users", 1],
      ["Worked on various projects", 0],
      ["Cut query time 60% with Redis", 1],
      ["Team player, hard worker", 0],
      ["Docker, AWS, PostgreSQL", 1],
    ];
    const tips = [["Worked on various projects", "Name one project and its result"], ["Team player, hard worker", "Show it with a real example"], ["Kafka", "In the job post, not in your résumé"]];
    const ly = (i: number) => (T ? 64 : 112) + i * (T ? 28 : 56);
    const [ax, aw] = T ? [14, 312] : [500, 360];
    const ay = (i: number) => (T ? 346 + i * 63 : 212 + i * 82);
    const [dx, dy, dr] = T ? [62, 286, 42] : [568, 108, 68];
    s.innerHTML =
      box(x, y, w, h, "paper cv", `<b class="a" style="left:22px;top:${T ? 12 : 24}px;font-size:${T ? 17 : 24}px">Priya Verma</b><span class="a" style="left:22px;top:${T ? 35 : 58}px;opacity:0.65">Backend developer</span>${L.map(([t, k], i) => `<span class="a cvl" data-k="${k}" style="left:14px;right:14px;top:${ly(i)}px">${t}</span>`).join("")}`) +
      box(x - 8, y, w + 16, 3, "beam") +
      `<svg class="a dial" style="left:${dx - dr}px;top:${dy - dr}px" width="${dr * 2}" height="${dr * 2}" viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" /><circle class="fill" cx="50" cy="50" r="44" pathLength="100" /></svg>` +
      box(dx - dr, dy - (T ? 17 : 27), dr * 2, null, "dial-n", "0") +
      box(dx + dr + (T ? 18 : 28), dy - (T ? 24 : 30), null, null, "dial-t", `<b>Job match</b><br>Backend Engineer`) +
      tips.map(([a, b], i) => box(ax, ay(i), aw, T ? 55 : 70, "tip", `<span>${a}</span><b>${b}</b>`)).join("");
    const lines = all(s, ".cvl");
    c.steps(3, 0, "<b>Scan</b> the résumé against the job");
    c.to(one(s, ".cv"), { opacity: [0, 1], transform: [move(-30, 20, "rotate(-4deg)"), "none"] }, 600);
    for (const e of all(s, ".tip")) c.to(e, { opacity: [0, 0] }, 1);
    c.to(one(s, ".fill"), { strokeDashoffset: [100, 100] }, 1);
    const ms = 1500;
    c.to(one(s, ".beam"), [{ opacity: 0, transform: "none" }, { opacity: 1, transform: "none", offset: 0.02 }, { opacity: 1, transform: move(0, h), offset: 0.97 }, { opacity: 0, transform: move(0, h) }], ms, 350, "linear");
    lines.forEach((e, i) => setTimeout(() => e.classList.add(L[i][1] ? "good" : "weak"), 350 + ((ly(i) + 10) / h) * ms));
    await c.wait(700);
    c.steps(3, 1, "<b>Score</b> it like a hiring system would");
    c.to(one(s, ".fill"), { strokeDashoffset: [100, 22] }, 1300, 0, "ease-in-out");
    c.count(one(s, ".dial-n"), 0, 78, 1300);
    await c.wait(1350);
    c.steps(3, 2, "<b>Fix</b> the weak lines");
    all(s, ".tip").forEach((e, i) => {
      const src = i < 2 ? lines[i * 2 + 1] : null;
      const fx = src ? x + 14 - ax : 0;
      const fy = src ? y + src.offsetTop - ay(i) : 40;
      c.to(e, { opacity: [0, 1], transform: [move(fx, fy, "scale(0.9)"), "none"] }, 900, i * 260);
    });
    await c.wait(1500);
  },
};
