"use client";

import { useEffect, useState } from "react";

const v = (o: Record<string, string | number>) => o as React.CSSProperties;
const yes = (b: boolean) => (b ? "" : undefined);
/**
 * `live` is true while the door is open and on screen; `win` is called once the goal is met.
 * The button to press next carries `data-next`, so the demo hand can find it.
 */
export type Game = { live: boolean; win: () => void };

/* ---------- Elevatr: take a startup idea up to where people notice it ---------- */
const FLOORS = [
  {
    name: "Idea",
    art: (
      <>
        <path className="line" d="M20 70H130" />
        <path className="paper" d="M48 14H102V70H48Z" />
        <path className="write" pathLength={1} d="M57 28H92M57 40H86M57 52H92" />
        <path className="pencil" d="M0 0L5 -12L24 -31L31 -24L12 -5Z" />
      </>
    ),
  },
  {
    name: "Pitch",
    art: (
      <>
        <path className="line" d="M12 52H56V70M12 52V70" />
        <circle className="full" cx="34" cy="17" r="8" />
        <path className="full" d="M23 50V36Q23 28 34 28Q45 28 45 36V50Z" />
        <path className="say" d="M52 12Q58 19 52 26M61 7Q70 19 61 31M70 2Q82 19 70 36" />
        {[82, 102, 122, 142].map((x, i) => (
          <path key={x} className="head" style={v({ "--n": i })} d={`M${x - 8} 72Q${x - 8} 62 ${x} 62Q${x + 8} 62 ${x + 8} 72ZM${x} 46a6.5 6.5 0 1 0 .01 0Z`} />
        ))}
      </>
    ),
  },
  {
    name: "Compete",
    art: (
      <>
        <path className="line" d="M14 70H142M132 4V70" strokeDasharray="5 6" />
        {[8, 29, 50].map((y, i) => (
          <rect key={y} className={i === 1 ? "race me" : "race"} style={v({ "--n": i })} x="14" y={y} width="112" height="14" rx="4" />
        ))}
      </>
    ),
  },
  {
    name: "Noticed",
    art: (
      <>
        <path className="beam" d="M20 78L62 0H92Z" />
        <path className="beam two" d="M130 78L58 0H88Z" />
        <path className="star" d="M75 10L82 29L102 30L86 42L92 62L75 50L58 62L64 42L48 30L68 29Z" />
        {[14, 34, 114, 136].map((x, i) => (
          <path key={x} className="heart" style={v({ "--n": i })} d={`M${x} 66l-7 -7q-3 -6 3 -7q3 0 4 3q1 -3 4 -3q6 1 3 7Z`} />
        ))}
      </>
    ),
  },
];
function Lift({ win }: Game) {
  const [at, setAt] = useState(0);
  const up = () => {
    if (at === 3) return;
    setAt(at + 1);
    if (at === 2) win();
  };
  return (
    <div className="lift" style={v({ "--at": at })}>
      {FLOORS.map((f, i) => (
        <div key={f.name} className="floor" style={v({ "--i": i })} data-on={yes(at >= i)} data-here={yes(at === i)}>
          <p>{f.name}</p>
          <svg viewBox="0 0 156 78" aria-hidden>
            {f.art}
          </svg>
        </div>
      ))}
      <div className="shaft">
        <button type="button" className="cabin" onClick={up} data-next={yes(at < 3)} aria-label={at === 3 ? "The startup got noticed" : `Send the startup up to ${FLOORS[at + 1].name}`} data-top={yes(at === 3)}>
          <Bulb />
          <i key={`a${at}`} />
          <i key={`b${at}`} />
        </button>
      </div>
    </div>
  );
}
const Bulb = ({ box = "0 0 80 60" }) => (
  <svg viewBox={box} aria-hidden>
    <circle className="bulb" cx="40" cy="26" r="15" />
    <path className="cap" d="M33 42H47M35 48H45" />
    <path className="rays" d="M40 5V1M57 11L61 7M23 11L19 7M64 27H69M16 27H11" />
  </svg>
);

/* ---------- AfterThought: stick notes on an answer, so you find it again ---------- */
const NOTES = [
  { on: "tokens", kind: "Look up", x: 64, y: 5, r: -5, c: "#fb8c3f" },
  { on: "attention", kind: "Key idea", x: 71, y: 36, r: 5, c: "#ffdf9f" },
  { on: "all at once", kind: "Flashcard", x: 62, y: 67, r: -4, c: "#fff3dc" },
];
const ANSWER = ["It", "splits", "the", "text", "into", 0, "and", "uses", 1, "to", "weigh", "every", "word", "against", "the", "others,", 2];
function Notes({ win }: Game) {
  const [stuck, setStuck] = useState<number[]>([]);
  const stick = (i: number) => {
    if (stuck.includes(i)) return;
    setStuck([...stuck, i]);
    if (stuck.length === 2) win();
  };
  const next = NOTES.findIndex((_, i) => !stuck.includes(i));
  return (
    <div className="chat" data-all={yes(next < 0)}>
      <p className="ask">How does a transformer read?</p>
      <p className="answer">
        {ANSWER.map((w, k) =>
          typeof w === "string" ? (
            <span key={k} className="word" style={v({ "--k": k })}>
              {w}{" "}
            </span>
          ) : (
            <span key={k} className="word" style={v({ "--k": k })}>
              <button type="button" className="mark" onClick={() => stick(w)} data-next={yes(w === next)} data-on={yes(stuck.includes(w))}>
                {NOTES[w].on}
              </button>{" "}
            </span>
          ),
        )}
      </p>
      {NOTES.map((n, i) => (
        <div key={n.on} className="note" data-on={yes(stuck.includes(i))} aria-hidden={!stuck.includes(i)} style={v({ "--i": i, "--x": `${n.x}%`, "--y": `${n.y}%`, "--r": `${n.r}deg`, "--c": n.c })}>
          <div>
            <b>{n.kind}</b>
            {n.on}
            <svg viewBox="0 0 120 26" aria-hidden>
              <path pathLength={1} d="M2 6H108M2 20H74" />
            </svg>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Churn prediction: the model spots who is about to leave, you keep them ---------- */
const PEOPLE = Array.from({ length: 8 }, (_, i) => ({ x: 6 + (i % 4) * 17, y: i < 4 ? 17 : 54, risk: [82, 64, 91, 73, 88, 69, 95, 77][i] }));
const ORDER = [2, 5, 0, 7, 4, 1, 6, 3];
function Churn({ live, win }: Game) {
  const [state, setState] = useState<("here" | "leaving" | "saved")[]>(() => PEOPLE.map(() => "here"));
  const saved = state.filter((s) => s === "saved").length;
  useEffect(() => {
    if (!live || saved >= 3) return;
    const next = () =>
      setState((s) => {
        if (s.filter((x) => x === "leaving").length >= 2) return s;
        const i = ORDER.find((k) => s[k] === "here");
        return i === undefined ? s : s.map((x, k) => (k === i ? "leaving" : x));
      });
    const a = setTimeout(next, 700);
    const t = setInterval(next, 1900);
    return () => {
      clearTimeout(a);
      clearInterval(t);
    };
  }, [live, saved]);
  const set = (i: number, to: "here" | "saved") => setState((s) => s.map((x, k) => (k === i ? to : x)));
  const first = saved < 3 ? ORDER.find((k) => state[k] === "leaving") : undefined;
  return (
    <div className="shop" data-live={yes(live)} data-won={yes(saved >= 3)}>
      <i className="scan" aria-hidden />
      <div className="exit" data-busy={yes(first !== undefined)} aria-hidden>
        <span>Exit</span>
        <i />
      </div>
      {PEOPLE.map((p, i) => (
        <button
          key={i}
          type="button"
          className="person"
          data-state={saved >= 3 && state[i] === "leaving" ? "here" : state[i]}
          data-next={yes(i === first)}
          disabled={state[i] !== "leaving" || saved >= 3}
          aria-label={state[i] === "leaving" ? `Keep the customer with ${p.risk}% risk` : state[i] === "saved" ? "Customer kept" : "Happy customer"}
          style={v({ "--x": p.x, "--y": p.y, "--n": i })}
          onAnimationEnd={(e) => e.animationName === "leave" && set(i, "here")}
          onClick={() => {
            set(i, "saved");
            if (saved === 2) win();
          }}
        >
          <span className="stroll">
            <Face />
          </span>
          <span className="risk">{p.risk}% risk</span>
          <svg className="love" viewBox="0 0 40 36" aria-hidden>
            <path d="M20 34L4 18Q-2 6 9 3Q17 2 20 10Q23 2 31 3Q42 6 36 18Z" />
          </svg>
        </button>
      ))}
      <p className="score">
        Kept {Math.min(saved, 3)} of 3
        {[0, 1, 2].map((i) => (
          <i key={i} data-on={yes(saved > i)} />
        ))}
      </p>
    </div>
  );
}
const Face = () => (
  <svg viewBox="0 0 60 70" aria-hidden>
    <path className="foot" d="M21 54V66" />
    <path className="foot two" d="M39 54V66" />
    <circle cx="30" cy="30" r="27" />
    <path d="M21 25V28M39 25V28" />
    <path className="smile" d="M19 36Q30 47 41 36" />
    <path className="frown" d="M20 43Q30 33 40 43" />
  </svg>
);

/* ---------- Multi-agent system: pass one job through the team in the right order ---------- */
const TEAM = [
  {
    name: "Writer",
    x: 77,
    y: 26,
    n: 2,
    art: <path className="ink" pathLength={1} d="M20 10H100M20 24H88M20 38H100M20 52H64" />,
  },
  {
    name: "Planner",
    x: 23,
    y: 26,
    n: 0,
    art: (
      <>
        <path d="M46 12H100M46 31H88M46 50H96" />
        <path className="ink" pathLength={1} d="M18 12L24 18L34 6M18 31L24 37L34 25M18 50L24 56L34 44" />
      </>
    ),
  },
  {
    name: "Checker",
    x: 23,
    y: 74,
    n: 3,
    art: (
      <>
        <path d="M60 3L88 12V32Q86 50 60 59Q34 50 32 32V12Z" />
        <path className="ink" pathLength={1} d="M46 30L57 41L76 19" />
      </>
    ),
  },
  {
    name: "Researcher",
    x: 77,
    y: 74,
    n: 1,
    art: (
      <>
        <path d="M14 6H48V56H14ZM66 6H106V56H66ZM22 18H40M22 30H40M74 18H98M74 30H98M74 42H90" />
        <g className="lens">
          <circle cx="30" cy="26" r="13" />
          <path d="M40 36L50 47" />
        </g>
      </>
    ),
  },
];
const SPOT = [...TEAM].sort((a, b) => a.n - b.n);
const MIDDLE = { x: 50, y: 50 };
function Team({ win }: Game) {
  const [done, setDone] = useState(0);
  const [wrong, setWrong] = useState(-1);
  const job = done && done < 4 ? SPOT[done - 1] : MIDDLE;
  const give = (n: number) => {
    if (n < done) return;
    if (n !== done) return setWrong(n);
    setWrong(-1);
    setDone(done + 1);
    if (done === 3) win();
  };
  return (
    <div className="team" data-all={yes(done === 4)}>
      <svg className="wires" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
        {[...SPOT, MIDDLE].map((s, i) => {
          const from = i ? SPOT[i - 1] : MIDDLE;
          return <path key={i} d={`M${from.x} ${from.y}L${s.x} ${s.y}`} data-on={yes(done > i || done === 4)} />;
        })}
      </svg>
      {TEAM.map((a) => (
        <button
          key={a.name}
          type="button"
          className="agent"
          style={v({ "--x": `${a.x}%`, "--y": `${a.y}%`, "--n": a.n })}
          data-on={yes(done > a.n)}
          data-busy={yes(done === a.n + 1)}
          data-next={yes(done === a.n)}
          data-wrong={yes(wrong === a.n)}
          onAnimationEnd={(e) => e.animationName === "no" && setWrong(-1)}
          onClick={() => give(a.n)}
        >
          <svg viewBox="0 0 120 62" aria-hidden>
            {a.art}
          </svg>
          {a.name}
        </button>
      ))}
      <p className="job" style={v({ "--x": `${job.x}%`, "--y": `${job.y}%` })} data-done={yes(done === 4)} data-on={yes(done > 0)}>
        <span>{done === 4 ? "Done" : "Job"}</span>
      </p>
    </div>
  );
}

/** `wait`: before the demo hand's first press; `beat`: between presses. */
export const GAMES: Record<string, { goal: string; won: string; wait: number; beat: number; icon: React.ReactNode; Play: (g: Game) => React.ReactNode }> = {
  Elevatr: { goal: "Press the lift to take the idea to the top.", won: "The idea got noticed.", wait: 1700, beat: 1900, icon: <Bulb box="12 0 56 52" />, Play: Lift },
  AfterThought: {
    goal: "Stick a note on the three underlined parts.",
    won: "Three notes saved for later.",
    wait: 2100,
    beat: 1100,
    icon: (
      <svg viewBox="0 0 60 60" aria-hidden>
        <path className="leaf" d="M6 6H54V40L40 54H6Z" />
        <path d="M40 54V40H54M16 20H42M16 31H34" />
      </svg>
    ),
    Play: Notes,
  },
  "Churn prediction": { goal: "Catch three customers before they leave.", won: "Three customers stayed.", wait: 2700, beat: 1800, icon: <Face />, Play: Churn },
  "Multi-agent system": {
    goal: "Pass the job along. Who should go first?",
    won: "The team finished the job.",
    wait: 1300,
    beat: 1900,
    icon: (
      <svg viewBox="0 0 60 60" aria-hidden>
        <path d="M12 12H48V48H12Z" />
        {[12, 48].flatMap((x) => [12, 48].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r="8" />))}
        <circle className="runner" cx="12" cy="12" r="5" />
      </svg>
    ),
    Play: Team,
  },
};
