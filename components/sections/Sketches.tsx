import Link from "next/link";
import type { Step } from "@/content/site";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;
/** A line that draws itself, `t` seconds after the step arrives. */
const D = ({ d, t = 0, ...p }: { d: string; t?: number } & React.SVGProps<SVGPathElement>) => <path className="draw" d={d} pathLength={1} style={v({ "--t": `${t}s` })} {...p} />;
/** A dot that keeps running along a path. */
const Run = ({ d, r = 3.5, t = 0, s = 3 }: { d: string; r?: number; t?: number; s?: number }) => <circle className="run" r={r} style={v({ offsetPath: `path("${d}")`, "--t": `${t}s`, "--s": `${s}s` })} />;

/* ---------- degree: a tiny working model of each subject ---------- */

const L = [
  [14, [12, 32, 52]],
  [60, [8, 24, 40, 56]],
  [106, [20, 44]],
] as const;
const wires = L.slice(0, 2).flatMap(([x, ys], k) => ys.flatMap((y) => L[k + 1][1].map((q) => `M${x} ${y}L${L[k + 1][0]} ${q}`)));
const BARS = [34, 14, 50, 24, 42, 8];
const RANK = BARS.map((b) => BARS.filter((x) => x < b).length);
const TREE = [
  [60, 10],
  [32, 32],
  [88, 32],
  [18, 54],
  [46, 54],
  [74, 54],
  [102, 54],
];
const RING = [
  [16, 32],
  [46, 10],
  [92, 14],
  [106, 46],
  [54, 54],
];

const MODELS: Record<string, React.ReactNode> = {
  "Artificial intelligence": (
    <>
      <path className="thin" d={wires.join("")} />
      <Run d="M14 12L60 40L106 20" s={2.4} />
      <Run d="M14 52L60 24L106 44" s={2.4} t={0.8} />
      <Run d="M14 32L60 56L106 44" s={2.4} t={1.6} />
      {L.flatMap(([x, ys]) => ys.map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" />))}
    </>
  ),
  "Machine learning": (
    <>
      {[[12, 52], [26, 42], [36, 48], [50, 34], [62, 38], [74, 24], [88, 26], [104, 10]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="4" />
      ))}
      <path className="hot fit" d="M6 32H114" />
    </>
  ),
  "Data structures": (
    <>
      <path className="thin" d="M60 10L32 32L18 54M32 32L46 54M60 10L88 32L74 54M88 32L102 54" />
      {TREE.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="7" />
          <circle className="visit" cx={x} cy={y} r="7" style={v({ "--t": `${[0, 1, 4, 2, 3, 5, 6][i] * 0.45}s` })} />
        </g>
      ))}
    </>
  ),
  Algorithms: BARS.map((h, i) => <rect key={h} className="sort" x={9 + i * 18} y={60 - h} width="12" height={h} rx="2" style={v({ "--x": `${(RANK[i] - i) * 18}px`, "--t": `${i * 0.06}s` })} />),
  Databases: [44, 27, 10].map((y, i) => (
    <g key={y} className="stack" style={v({ "--t": `${i * 0.16}s` })}>
      <path d={`M34 ${y}v9a26 6 0 0 0 52 0v-9z`} />
      <ellipse className="lid" cx="60" cy={y} rx="26" ry="6" />
    </g>
  )),
  "Operating systems": [8, 28, 48].map((y, i) => (
    <g key={y}>
      <rect className="slot" x="8" y={y} width="104" height="11" rx="5.5" />
      <rect className="load" x="8" y={y} width="104" height="11" rx="5.5" style={v({ "--t": `${i * 1.1}s` })} />
    </g>
  )),
  Networks: (
    <>
      <path className="thin" d="M16 32L46 10L92 14L106 46L54 54ZM46 10L54 54M16 32L92 14M54 54L92 14" />
      <Run d="M16 32L46 10L54 54L92 14L106 46" s={4} />
      <Run d="M106 46L54 54L16 32L92 14L46 10" s={4} t={2} />
      {RING.map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="6.5" />
      ))}
    </>
  ),
};

export function Degree({ s }: { s: Step }) {
  return (
    <div className="thing degree">
      <p className="figure">
        <span className="sr-only">{s.figure!.value}</span>
        <span className="reel" aria-hidden>
          {[...s.figure!.value].map((c, i) =>
            /\d/.test(c) ? (
              <i key={i}>
                <b style={v({ "--up": Number(c), "--t": `${i * 0.12}s` })}>
                  {Array.from({ length: Number(c) + 1 }, (_, n) => (
                    <u key={n}>{n}</u>
                  ))}
                </b>
              </i>
            ) : (
              c
            ),
          )}
        </span>
        <small>{s.figure!.label}</small>
      </p>
      <ul>
        {s.topics!.map((t) => (
          <li key={t}>
            <svg viewBox="0 0 120 64" aria-hidden>
              {MODELS[t]}
            </svg>
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- school: the blackboard, drawn in chalk ---------- */

const ARC = "M16 96Q74 -44 132 96";
const WAVE = "M12 60C26 14 40 14 54 60S82 106 96 60S124 14 138 60";
const HEX = [0, 1, 2, 3, 4, 5].map((i) => [Math.sin((i * Math.PI) / 3), -Math.cos((i * Math.PI) / 3)]);
const pt = (i: number, r: number) => `${(75 + HEX[i % 6][0] * r).toFixed(1)} ${(58 + HEX[i % 6][1] * r).toFixed(1)}`;

const CHALK: Record<string, { note: React.ReactNode; art: React.ReactNode }> = {
  Physics: {
    note: "s = ut + ½at²",
    art: (
      <>
        <D d="M16 8V96H144" t={1.1} />
        <D d={ARC} t={1.5} className="draw blue" />
        <D d="M16 96L38 58M30 60L38 58L38 67" t={2} />
        <Run d={ARC} r={6} s={2.2} t={1.1} />
      </>
    ),
  },
  Chemistry: {
    note: (
      <>
        C<sub>6</sub>H<sub>6</sub>
      </>
    ),
    art: (
      <g className="spin">
        <D d={`M${HEX.map((_, i) => pt(i, 30)).join("L")}Z`} t={1.5} />
        <D d="M91 58A16 16 0 1 1 59 58A16 16 0 1 1 91 58" t={2} className="draw pink" />
        {HEX.map((_, i) => (
          <D key={i} d={`M${pt(i, 30)}L${pt(i, 42)}`} t={2.2 + i * 0.07} />
        ))}
        {HEX.map((_, i) => (
          <circle key={i} className="atom" cx={pt(i, 47).split(" ")[0]} cy={pt(i, 47).split(" ")[1]} r="4.5" style={v({ "--t": `${2.3 + i * 0.07}s` })} />
        ))}
      </g>
    ),
  },
  Maths: {
    note: "y = sin x",
    art: (
      <>
        <D d="M12 10V108M6 60H146" t={1.9} />
        <D d={WAVE} t={2.3} className="draw gold" />
        <Run d={WAVE} r={6} s={3.4} t={1.7} />
      </>
    ),
  },
};

export function Board({ s }: { s: Step }) {
  return (
    <div className="thing board">
      <p className="figure">
        <span className="sr-only">{s.figure!.value}</span>
        <svg viewBox="0 0 330 124" aria-hidden>
          <text className="chalk-fill" x="2" y="116">
            {s.figure!.value}
          </text>
          <text className="chalk-line" x="2" y="116">
            {s.figure!.value}
          </text>
          <D d="M8 122C90 116 200 126 318 118" t={1} className="draw gold" />
        </svg>
        <small>{s.figure!.label}</small>
      </p>
      <ul>
        {s.topics!.map((t) => (
          <li key={t}>
            <svg viewBox="0 0 150 116" aria-hidden>
              {CHALK[t].art}
            </svg>
            <b>{t}</b>
            <span>{CHALK[t].note}</span>
          </li>
        ))}
      </ul>
      <i className="chalks" aria-hidden />
    </div>
  );
}

/* ---------- internship: what each piece of work does ---------- */

const JOBS: Record<string, React.ReactNode> = {
  "Document AI": (
    <>
      <rect className="paper" x="16" y="6" width="56" height="72" rx="4" />
      <path className="ink" d="M25 19H50M25 31H63M25 41H58M25 51H63M25 61H44" />
      <path className="hot scan" d="M10 10H78" />
      {[20, 42, 64].map((y, i) => (
        <g key={y}>
          <Run d={`M66 ${y}C92 ${y} 92 42 122 ${y}`} s={2.6} t={i * 0.4} />
          <g className="pop" style={v({ "--t": `${0.7 + i * 0.4}s` })}>
            <rect className="warm" x="128" y={y - 4} width="18" height="8" rx="4" />
            <rect className="paper" x="150" y={y - 4} width={[28, 20, 25][i]} height="8" rx="4" />
          </g>
        </g>
      ))}
      <path className="line" d="M122 8C112 8 118 42 110 42C118 42 112 76 122 76M184 8C194 8 188 42 196 42C188 42 194 76 184 76" />
    </>
  ),
  "Computer vision": (
    <>
      <rect className="dusk" x="8" y="4" width="184" height="76" rx="8" />
      <g transform="rotate(-8 62 46)">
        <rect className="paper" x="24" y="30" width="74" height="33" rx="3" />
        <path className="ink" d="M31 39H60M31 47H78M74 56H91" />
      </g>
      <g transform="rotate(9 148 44)">
        <rect className="warm" x="126" y="22" width="42" height="48" rx="4" />
        <path className="ink" d="M134 32H160M134 40H152M134 58H160" />
      </g>
      <g className="snap" style={v({ "--t": "0s" })}>
        <path className="hot" d="M16 34V22H28M94 22H106V34M106 60V72H94M28 72H16V60" />
        <text x="17" y="16">Cheque</text>
      </g>
      <g className="snap" style={v({ "--t": "0.6s" })}>
        <path className="hot" d="M118 32V20H130M166 20H178V32M178 62V74H166M130 74H118V62" />
        <text x="119" y="14">Passbook</text>
      </g>
    </>
  ),
  "AI agents": (
    <>
      <path className="line" d="M46 42L150 14M46 42H150M46 42L150 70" />
      {[14, 42, 70].map((y, i) => (
        <g key={y}>
          <Run d={`M46 42L150 ${y}L46 42`} s={3} t={i * 0.8} r={4.5} />
          <rect className="paper" x="146" y={y - 11} width="36" height="22" rx="6" />
          <rect className="warm flash" x="146" y={y - 11} width="36" height="22" rx="6" style={v({ "--t": `${1.35 + i * 0.8}s` })} />
          <path className="ink" d={[`M156 ${y - 4}H172V${y + 5}H156ZL164 ${y + 2}L172 ${y - 4}`, `M157 ${y + 5}V${y}M164 ${y + 5}V${y - 5}M171 ${y + 5}V${y - 2}`, `M155 ${y}H173M155 ${y - 5}H173M155 ${y + 5}H167`][i]} />
        </g>
      ))}
      <circle className="ring" cx="42" cy="42" r="24" />
      <circle className="warm" cx="42" cy="42" r="21" />
      <path className="paper star" d="M42 28C43 38 46 41 56 42C46 43 43 46 42 56C41 46 38 43 28 42C38 41 41 38 42 28Z" />
    </>
  ),
  "Secure backend": (
    <>
      <path className="line" d="M6 48H194" />
      <Run d="M8 48H84" s={2.4} r={5} />
      <Run d="M116 48H192" s={2.4} t={1.2} r={5} />
      <path className="shackle" d="M86 40V26a14 14 0 0 1 28 0V40" />
      <rect className="warm" x="76" y="36" width="48" height="40" rx="8" />
      <path className="ink tick" d="M89 56L97 64L112 48" pathLength={1} />
    </>
  ),
};

export function Built({ s }: { s: Step }) {
  return (
    <ul className="built">
      {s.built!.map((b) => (
        <li key={b.name}>
          <svg viewBox="0 0 200 84" aria-hidden>
            {JOBS[b.name]}
          </svg>
          <h3>{b.name}</h3>
          <p>{b.text}</p>
          <p className="built-stack">{b.stack}</p>
          {b.slug && (
            <Link href={`/missions/${b.slug}`} aria-label={`Details of ${b.name}`}>
              Details
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

/* ---------- the paper: an iceberg order, found by the model ---------- */

const REST = "M58 84H168L196 128L172 172L128 236L92 206L48 164L34 118Z";

export function Sheet({ s }: { s: Step }) {
  return (
    <div className="thing sheet">
      <p className="sheet-title">{s.topics![0]}</p>
      <svg viewBox="0 0 380 250" role="img" aria-label="A small visible order above a much larger hidden one">
        <rect className="sea" x="0" y="82" width="380" height="168" />
        <g className="bob">
          <path className="hidden-line" d={REST} />
          <path className="hidden-fill" d={REST} />
          <path className="tip" d="M84 84L104 34L122 8L138 46L152 84Z" />
          {[0, 1, 2].map((i) => (
            <Run key={i} d={`M${[84, 146, 118][i]} ${[170, 150, 210][i]}L118 60`} s={3.6} t={2.2 + i * 1.2} r={5} />
          ))}
        </g>
        <g className="waves">
          <path d={`M-80 82${Array.from({ length: 8 }, () => "q20 -9 40 0t40 0").join("")}`} />
        </g>
        <path className="sonar" d="M0 84H380" />
        <text x="196" y="46">What the market sees</text>
        <g className="found">
          <text x="224" y="150">The hidden order</text>
          <circle cx="211" cy="145" r="5" />
        </g>
      </svg>
    </div>
  );
}

/* ---------- the medal ---------- */

const LEAVES = [-1, 1].flatMap((side) =>
  Array.from({ length: 9 }, (_, i) => {
    const a = ((22 + i * 14.5) * Math.PI) / 180;
    return { side, i, x: Math.round(180 + side * Math.sin(a) * 138), y: Math.round(272 + Math.cos(a) * 138), turn: Math.round(side * (90 - (22 + i * 14.5)) + (i % 2 ? 28 : -28) * side) };
  }),
);
const BITS = Array.from({ length: 16 }, (_, i) => ({ x: 14 + ((i * 97) % 334), c: ["#fff3dc", "#ffc05f", "#fb8c3f", "#e8683c"][i % 4], t: ((i * 7) % 16) * 0.32, s: 3.6 + (i % 5) * 0.5 }));

export function Medal() {
  return (
    <svg className="thing medal" viewBox="0 0 360 430" aria-hidden>
      {BITS.map((b, i) => (
        <rect key={i} className="bit" x={b.x} y="0" width={i % 3 ? 8 : 12} height="12" rx="2" fill={b.c} style={v({ "--t": `${b.t.toFixed(2)}s`, "--s": `${b.s}s` })} />
      ))}
      {LEAVES.map((l) => (
        <g key={`${l.side}${l.i}`} transform={`translate(${l.x} ${l.y}) rotate(${l.turn})`}>
          <path className="leaf" d="M0 -17C10 -8 10 8 0 17C-10 8 -10 -8 0 -17Z" style={v({ "--t": `${l.i * 0.07}s` })} />
        </g>
      ))}
      <g className="swing">
        <path fill="#e8683c" d="M88 0H142L206 186H150Z" />
        <path fill="#fff3dc" d="M272 0H218L154 186H210Z" />
        <circle cx="180" cy="272" r="98" fill="#ffb552" />
        <circle cx="180" cy="272" r="83" fill="none" stroke="#14100a" strokeWidth="3" />
        <clipPath id="coin">
          <circle cx="180" cy="272" r="98" />
        </clipPath>
        <text x="180" y="284">SIH</text>
        <text className="small" x="180" y="318">
          2024
        </text>
        <g clipPath="url(#coin)">
          <path className="shine" d="M40 380L110 160H150L80 380Z" />
        </g>
      </g>
    </svg>
  );
}

/* ---------- the courses, stamped one after another ---------- */

const ICONS = [
  // the loss coming down
  <>
    <path className="line" d="M8 6V42H42" />
    <Run d="M10 10C14 34 24 37 42 38" s={2.6} r={4} />
    <path className="hot" d="M10 10C14 34 24 37 42 38" />
  </>,
  // words as vectors
  <>
    <path className="line" d="M8 6V42H42" />
    <path className="hot vec" d="M8 42L36 26" />
    <path className="pale vec late" d="M8 42L36 26" />
  </>,
  // a tree, visited
  <>
    <path className="line" d="M24 10L12 36M24 10L36 36" />
    {[
      [24, 10],
      [12, 36],
      [36, 36],
    ].map(([x, y], i) => (
      <g key={x}>
        <circle className="paper" cx={x} cy={y} r="6" />
        <circle className="visit" cx={x} cy={y} r="6" style={v({ "--t": `${i * 0.6}s` })} />
      </g>
    ))}
  </>,
  // parts that fit together
  <>
    <rect className="paper" x="7" y="7" width="15" height="15" rx="3" />
    <rect className="paper" x="26" y="26" width="15" height="15" rx="3" />
    <rect className="warm swap" x="26" y="7" width="15" height="15" rx="3" />
  </>,
  // a branch, merged
  <>
    <path className="line" d="M14 6V42M14 34C34 30 34 26 34 14" />
    <Run d="M34 14C34 26 34 30 14 34V8" s={2.8} r={4.5} />
    {[
      [14, 8],
      [14, 40],
      [34, 12],
    ].map(([x, y]) => (
      <circle key={y} className="paper" cx={x} cy={y} r="4.5" />
    ))}
  </>,
];

export function Certs({ s }: { s: Step }) {
  return (
    <ul className="thing certs">
      {s.links!.map((l, i) => (
        <li key={l.href}>
          <a href={l.href} target="_blank" rel="noreferrer" aria-label={`${l.label}, ${l.sub}: see the certificate`}>
            <svg className="course" viewBox="0 0 48 48" aria-hidden>
              {ICONS[i]}
            </svg>
            <span>
              <b>{l.label}</b>
              {l.sub}
            </span>
            <svg className="seal" viewBox="0 0 48 48" style={v({ "--t": `${i * 0.22}s` })} aria-hidden>
              <circle cx="24" cy="24" r="20" />
              <path d="M15 25L22 32L34 17" />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
