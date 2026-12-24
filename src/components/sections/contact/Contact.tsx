"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { profile } from "@/content";
import { holeAt } from "@/lib/hole/state";
import { useTyping } from "@/hooks/useTyping";

type State = "writing" | "sending" | "sent" | "mail" | "failed";
const HINTS = ["Write your message here", "We're hiring an AI engineer…", "I have an idea for a project…", "I liked your work on…"];
const OPENERS = [
  { label: "We're hiring", text: `Hi ${profile.first}, we're hiring and I'd like to talk about ` },
  { label: "Let's build something", text: `Hi ${profile.first}, I have an idea I'd like to build with you: ` },
  { label: "Just saying hi", text: `Hi ${profile.first}, just saying hi! ` },
];
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** You are inside the hole. The postcard folds into a plane and leaves through the ring of light. */
export function Contact() {
  const [state, setState] = useState<State>("writing");
  const [message, setMessage] = useState("");
  const [seen, setSeen] = useState(false);
  const [copied, setCopied] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((l) => setSeen(l[l.length - 1].isIntersecting), { threshold: 0.3 });
    io.observe(root.current!);
    return () => io.disconnect();
  }, []);
  useTyping(box, HINTS, seen && state !== "sent");

  async function fly() {
    const c = card.current!;
    const p = plane.current!;
    if (calm()) return;
    const r = c.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const to = holeAt.live ? holeAt : { x: innerWidth / 2, y: innerHeight * 0.2 };
    const dx = to.x - x;
    const dy = to.y - y;
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    // fold the card up, small and thin
    await c.animate([{ transform: "none", opacity: 1 }, { transform: "scale(0.92, 0.5) rotate(-2deg)", opacity: 1, offset: 0.45 }, { transform: "scale(0.24, 0.07) rotate(-10deg)", opacity: 1, offset: 0.97 }, { transform: "scale(0.2, 0.05) rotate(-10deg)", opacity: 0 }], { duration: 620, easing: "cubic-bezier(0.6, 0, 0.7, 0.6)", fill: "forwards" }).finished;
    // then a plane takes a run-up and leaves
    await p.animate(
      [
        { transform: "translate(-50%, -50%) rotate(0deg) scale(0.4)", opacity: 0 },
        { transform: "translate(-50%, -50%) rotate(-8deg) scale(1)", opacity: 1, offset: 0.16 },
        { transform: `translate(calc(-50% + 90px), calc(-50% + 46px)) rotate(-24deg) scale(1.05)`, opacity: 1, offset: 0.4 },
        { transform: `translate(calc(-50% + ${dx * 0.3 + 90}px), calc(-50% + ${dy * 0.55 - 40}px)) rotate(${angle > 0 ? angle - 330 : angle + 10}deg) scale(0.75)`, opacity: 1, offset: 0.7 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${angle > 0 ? angle - 360 : angle}deg) scale(0.04)`, opacity: 1 },
      ],
      { duration: 1750, easing: "ease-in-out" },
    ).finished;
  }

  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(e.currentTarget);
    const body = { name: String(data.get("name")), email: String(data.get("email")), message, website: String(data.get("website")) };
    setState("sending");
    const post = fetch("/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) })
      .then((r) => r.json() as Promise<{ status: string }>)
      .catch(() => ({ status: "failed" }));
    const [res] = await Promise.all([post, fly()]);
    if (res.status === "sent") {
      setMessage("");
      form.current?.reset();
      setState("sent");
    } else if (res.status === "mail") {
      setState("mail");
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent(`Hello from ${body.name}`)}&body=${encodeURIComponent(`${message}\n\n${body.name}\n${body.email}`)}`;
    } else setState("failed");
    // whatever happened, a card comes back
    card.current?.getAnimations().forEach((a) => a instanceof CSSAnimation || a instanceof CSSTransition || a.cancel());
    if (!calm()) card.current?.animate([{ transform: "translateY(110vh) rotate(14deg)" }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }

  // the card leans toward the mouse, like something you hold
  const lean = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const r = e.currentTarget.getBoundingClientRect();
    const s = e.currentTarget.style;
    s.setProperty("--ry", `${(((e.clientX - r.left) / r.width - 0.5) * 9).toFixed(2)}deg`);
    s.setProperty("--rx", `${(((e.clientY - r.top) / r.height - 0.5) * -8).toFixed(2)}deg`);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      location.href = `mailto:${profile.email}`;
    }
  };

  const busy = state === "sending";
  const note = {
    writing: "",
    sending: "Sending your message",
    sent: "",
    mail: "Your mail app should be open with this message, ready to send. If it isn't, copy my email address.",
    failed: "That didn't get through. Your message is still here, so try again or copy my email address.",
  }[state];

  return (
    <section id="contact" data-pose="inside" className="mt-[60svh]">
      <div ref={root} className="post" data-seen={seen ? "" : undefined}>
        <div className="post-side">
          <h2 aria-label="Say hello">
            {["Say", "hello"].map((w, k) => (
              <span key={w} aria-hidden>
                {[...w].map((ch, i) => (
                  <i key={i} style={{ "--i": k * 3 + i } as React.CSSProperties}>
                    {ch}
                  </i>
                ))}
              </span>
            ))}
          </h2>
          <p className="post-status">{profile.status}</p>
          <div className="post-links">
            <button type="button" onClick={copy} aria-live="polite">
              {copied ? "Copied" : profile.email}
            </button>
            <a href={profile.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
            <a href={profile.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
            <Link href="/resume">Résumé</Link>
          </div>
        </div>

        <div className="post-hold" onPointerMove={lean} onPointerLeave={(e) => (e.currentTarget.style.setProperty("--rx", "0deg"), e.currentTarget.style.setProperty("--ry", "0deg"))}>
          <div className="post-float">
            <div ref={card} className="post-card" data-state={state}>
              <form ref={form} onSubmit={send} inert={busy || state === "sent"}>
                <div className="post-message">
                  <div className="post-openers">
                    {OPENERS.map((o) => (
                      <button
                        key={o.label}
                        type="button"
                        onClick={() => {
                          // never overwrite something the visitor wrote
                          if (!message.trim() || OPENERS.some((x) => x.text === message)) setMessage(o.text);
                          else setMessage(`${message.trimEnd()}\n${o.text}`);
                          box.current?.focus();
                        }}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                  <label className="sr-only" htmlFor="message">
                    Your message
                  </label>
                  <textarea id="message" ref={box} required maxLength={3000} value={message} onChange={(e) => setMessage(e.target.value)} placeholder={HINTS[0]} />
                </div>
                <div className="post-address">
                  <Stamp />
                  <p className="post-to">
                    To <b>{profile.first}</b>
                  </p>
                  <input name="name" aria-label="Your name" placeholder="Your name" autoComplete="name" required maxLength={100} />
                  <input name="email" type="email" aria-label="Your email" placeholder="Your email" autoComplete="email" required maxLength={200} />
                  <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="post-trap" />
                  <button type="submit">
                    Send it
                    <Plane />
                  </button>
                </div>
              </form>
              {state === "sent" && (
                <div className="post-done">
                  <Stamp />
                  <p>It&rsquo;s on its way.</p>
                  <span>Thank you. I&rsquo;ll write back soon.</span>
                  <button type="button" onClick={() => setState("writing")}>
                    Write another
                  </button>
                </div>
              )}
            </div>
          </div>
          <div ref={plane} className="post-plane" aria-hidden>
            <Plane />
          </div>
          <p role="status" className="post-note" data-quiet={busy ? "" : undefined}>
            {state === "sent" ? <span className="sr-only">Your message was sent</span> : note}
          </p>
        </div>
      </div>
    </section>
  );
}

const Plane = () => (
  <svg viewBox="0 0 100 80" aria-hidden>
    <path className="a" d="M2 6L98 40L2 74L20 40Z" />
    <path className="b" d="M20 40L98 40L2 74Z" />
  </svg>
);

const Stamp = () => (
  <div className="post-stamp" aria-hidden>
    <svg viewBox="0 0 80 92">
      <rect width="80" height="92" fill="#14100a" />
      <g className="disk">
        <ellipse cx="40" cy="44" rx="33" ry="9" />
        <ellipse className="dash" cx="40" cy="44" rx="27" ry="6" />
      </g>
      <circle className="ring" cx="40" cy="44" r="17" />
      <circle cx="40" cy="44" r="14" fill="#000" />
      <path className="front" d="M8 48Q40 62 72 48" />
    </svg>
    <svg className="mark" viewBox="0 0 120 60">
      <circle cx="28" cy="30" r="24" />
      <circle cx="28" cy="30" r="16" />
      <path d="M56 14q8 -8 16 0t16 0t16 0M56 26q8 -8 16 0t16 0t16 0M56 38q8 -8 16 0t16 0t16 0M56 50q8 -8 16 0t16 0t16 0" />
    </svg>
  </div>
);
