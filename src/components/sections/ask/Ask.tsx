"use client";

import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport } from "ai";
import { useEffect, useRef, useState } from "react";
import { holeAt, steer } from "@/lib/hole/state";
import { useTyping } from "@/hooks/useTyping";

const CARDS = [
  { q: "What have you built with AI agents?", c: "#fff3dc" },
  { q: "What did you do in your internship?", c: "#ffc96f" },
  { q: "How does Bunko avoid spoilers?", c: "#fb8c3f" },
  { q: "Are you open to a role?", c: "#ef6d3d" },
];
const HINTS = ["Ask about my work", "Which models have you trained?", "What is an MCP server?", "What is your tech stack?"];

/** The question leaves as a card and falls into the hole. */
function throwIn(from: HTMLElement, text: string, color: string) {
  if (!holeAt.live || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from.getBoundingClientRect();
  const card = document.createElement("div");
  card.className = "thrown";
  card.textContent = text;
  card.setAttribute("aria-hidden", "true");
  Object.assign(card.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${Math.min(r.width, 300)}px`, background: color });
  document.body.append(card);
  const dx = holeAt.x - r.left - Math.min(r.width, 300) / 2;
  const dy = holeAt.y - r.top - card.offsetHeight / 2;
  card
    .animate(
      [
        { transform: "none", opacity: 1 },
        { transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 110}px) rotate(-14deg) scale(0.9)`, opacity: 1, offset: 0.45 },
        { transform: `translate(${dx}px, ${dy}px) rotate(200deg) scale(0.02)`, opacity: 1 },
      ],
      { duration: 950, easing: "cubic-bezier(0.45, 0, 0.55, 1)" },
    )
    .finished.finally(() => card.remove());
}

/** You talk to the black hole: it comes closer to think, and moves with every word it says. */
export function Ask() {
  const { messages, sendMessage, setMessages, status, error } = useChat({ transport: new DefaultChatTransport({ api: "/api/ask" }) });
  const [input, setInput] = useState("");
  const [asked, setAsked] = useState<string[]>([]);
  const [seen, setSeen] = useState(false);
  const root = useRef<HTMLElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const talk = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";
  const last = messages.at(-1);
  const said = last?.role === "assistant" ? last.parts.reduce((n, p) => n + (p.type === "text" ? p.text.length : 0), 0) : 0;
  const mood = useRef({ thinking: false, loud: 0 });

  useEffect(() => {
    const io = new IntersectionObserver((l) => setSeen(l[l.length - 1].isIntersecting), { threshold: 0.45 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useTyping(field, HINTS, seen);

  useEffect(() => {
    mood.current.thinking = status === "submitted";
  }, [status]);
  useEffect(() => {
    if (said) mood.current.loud = 1;
    talk.current?.scrollTo({ top: talk.current.scrollHeight });
  }, [said, messages.length]);

  // the hole is the one you are talking to
  useEffect(() => {
    if (!seen || matchMedia("(prefers-reduced-motion: reduce), (max-width: 899px)").matches) return;
    let raf = 0;
    let was = performance.now();
    let turn = 545;
    const tick = (now: number) => {
      const dt = Math.min(50, now - was);
      was = now;
      const m = mood.current;
      m.loud *= Math.exp(-dt / 420);
      if (m.thinking) turn += dt * 0.05;
      const beat = m.loud * Math.sin(now * 0.012);
      steer.to = m.thinking ? { r: 11.5, inc: 16, yaw: turn, roll: 30, x: 0.58, y: 0.16, dim: 1 } : { r: 17 - m.loud * 2 + beat * 1.6, inc: 12, yaw: turn, roll: 18 + beat * 5, x: 0.62, y: 0.2, dim: 0.95 };
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      steer.to = null;
    };
  }, [seen]);

  const ask = (text: string, from: HTMLElement, color = "#fff3dc") => {
    const t = text.trim();
    if (!t || busy) return;
    throwIn(from, t, color);
    setInput("");
    setAsked((a) => [...a, t]);
    sendMessage({ text: t });
  };
  const left = CARDS.filter((c) => !asked.includes(c.q));

  return (
    <section id="ask" ref={root} data-pose="ask" className="twin" data-seen={seen ? "" : undefined} data-talking={messages.length ? "" : undefined}>
      <div className="twin-head">
        <h2>Ask me anything</h2>
        <p>My AI twin answers from my real work.</p>
      </div>

      {messages.length === 0 ? (
        <ul className="twin-hand" aria-label="Questions to start with">
          {CARDS.map((c, i) => (
            <li key={c.q} style={{ "--i": i, "--c": c.c } as React.CSSProperties}>
              <button type="button" onClick={(e) => ask(c.q, e.currentTarget, c.c)}>
                {c.q}
                <svg viewBox="0 0 24 24" aria-hidden>
                  <path d="M5 19L19 5M8 5H19V16" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div ref={talk} className="twin-talk" aria-live="polite" aria-busy={busy} tabIndex={0} role="log" aria-label="Conversation">
          {messages.map((m) => {
            const text = m.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
            return m.role === "user" ? (
              <p key={m.id} className="twin-q">
                {text}
              </p>
            ) : (
              <p key={m.id} className="twin-a">
                {text.split(/(\s+)/).map((w, i) => (
                  <span key={i}>{w}</span>
                ))}
              </p>
            );
          })}
          {status === "submitted" && (
            <p className="twin-wait">
              <span className="sr-only">Thinking</span>
              {[0, 1, 2, 3, 4, 5, 6].map((i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </p>
          )}
          {error && <p className="twin-error">I couldn&apos;t answer just now. Wait a moment and ask again.</p>}
        </div>
      )}

      <div className="twin-foot">
        {messages.length > 0 && (
          <div className="twin-more">
            {left.map((c) => (
              <button key={c.q} type="button" disabled={busy} style={{ "--c": c.c } as React.CSSProperties} onClick={(e) => ask(c.q, e.currentTarget, c.c)}>
                {c.q}
              </button>
            ))}
            {!busy && (
              <button
                type="button"
                className="twin-again"
                onClick={() => {
                  setMessages([]);
                  setAsked([]);
                }}
              >
                Start over
              </button>
            )}
          </div>
        )}
        <form
          className="twin-bar"
          onSubmit={(e) => {
            e.preventDefault();
            ask(input, field.current!);
          }}
        >
          <input ref={field} aria-label="Your question" placeholder={HINTS[0]} maxLength={500} autoComplete="off" value={input} onChange={(e) => setInput(e.target.value)} />
          <button type="submit" disabled={busy}>
            {busy ? "Thinking" : "Ask"}
          </button>
        </form>
      </div>
    </section>
  );
}
