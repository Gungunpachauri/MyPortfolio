import Link from "next/link";
import { journey, missions, profile, quests, skills } from "@/content/site";

export const metadata = { title: "Résumé · Gungun Pachauri" };

/** The plain version: everything a recruiter needs, no physics. */
export default function Resume() {
  const work = journey.filter((s) => s.points);
  return (
    <main className="relative min-h-svh bg-[#f6f3ee] text-[#17141c]">
      <div className="mx-auto max-w-3xl px-5 py-24">
        <Link href="/" className="text-sm text-[#7a5a2a] underline-offset-4 hover:underline">
          ← Back to the portfolio
        </Link>
        <h1 className="mt-8 text-5xl font-semibold tracking-tight">
          {profile.first} <span className="font-serif font-normal italic">{profile.last}</span>
        </h1>
        <p className="mt-3 text-lg text-[#5b5560]">
          {profile.role} · {profile.location} ·{" "}
          <a className="underline" href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
        </p>
        <p className="mt-6 text-lg leading-relaxed">{profile.short}</p>

        <h2 className="mt-14 text-sm font-semibold tracking-[0.12em] text-[#9a6a20]">EXPERIENCE</h2>
        {work.map((s) => (
          <section key={s.title} className="mt-5">
            <h3 className="text-xl font-semibold">
              {s.title}, {s.org}
            </h3>
            <p className="text-sm text-[#6b6570]">{s.when}</p>
            <ul className="mt-3 list-disc space-y-1.5 pl-5">
              {s.points?.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </section>
        ))}

        <h2 className="mt-14 text-sm font-semibold tracking-[0.12em] text-[#9a6a20]">SKILLS</h2>
        {skills.map((g) => (
          <p key={g.id} className="mt-3 leading-relaxed">
            <b className="font-semibold">{g.label}:</b> {g.items.join(", ")}
          </p>
        ))}

        <h2 className="mt-14 text-sm font-semibold tracking-[0.12em] text-[#9a6a20]">PROJECTS</h2>
        {missions.map((m) => (
          <section key={m.slug} className="mt-5">
            <h3 className="text-xl font-semibold">
              {m.name} <span className="text-sm font-normal text-[#6b6570]">· {m.kind}</span>
            </h3>
            <p className="mt-1">{m.what}</p>
            <p className="mt-1 text-sm text-[#6b6570]">
              {m.result}. {m.stack.join(", ")}.
            </p>
          </section>
        ))}
        {quests.map((q) => (
          <section key={q.name} className="mt-5">
            <h3 className="text-lg font-semibold">{q.name}</h3>
            <p className="mt-1 text-sm">{q.text}</p>
          </section>
        ))}

        <h2 className="mt-14 text-sm font-semibold tracking-[0.12em] text-[#9a6a20]">EDUCATION & AWARDS</h2>
        {journey
          .filter((s) => !s.points)
          .map((s) => (
            <section key={s.title} className="mt-4">
              <h3 className="font-semibold">
                {s.title}, {s.org} <span className="text-sm font-normal text-[#6b6570]">· {s.when}</span>
              </h3>
              <p className="text-sm">{s.text}</p>
            </section>
          ))}

        <p className="mt-14 flex gap-6">
          <a className="font-semibold underline" href={profile.linkedin}>
            LinkedIn
          </a>
          <a className="font-semibold underline" href={profile.github}>
            GitHub
          </a>
        </p>
      </div>
    </main>
  );
}
