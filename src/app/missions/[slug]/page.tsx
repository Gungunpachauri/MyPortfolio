import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Space } from "@/components/layout/Space";
import { Replay } from "@/components/replay/Replay";
import { Nav } from "@/components/layout/Nav";
import { missions } from "@/content";

export function generateStaticParams() {
  return missions.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata(props: PageProps<"/missions/[slug]">) {
  const { slug } = await props.params;
  const m = missions.find((x) => x.slug === slug);
  return { title: m ? `${m.name} · Gungun Pachauri` : "Gungun Pachauri", description: m?.what };
}

async function MissionBody({ params }: { params: PageProps<"/missions/[slug]">["params"] }) {
  const { slug } = await params;
  const i = missions.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const m = missions[i];
  const next = missions[(i + 1) % missions.length];
  return (
    <>
      <Space />
      <Nav />
      <main key={slug} style={{ "--c": m.color } as React.CSSProperties}>
      <div className="relative z-10 mx-auto max-w-[920px] px-5 pt-[clamp(6.5rem,15svh,9rem)] pb-24">
        <div className="arrive max-w-[34rem]">
          <h1 className="text-[clamp(2.4rem,5.4vw,4.4rem)] leading-none font-medium tracking-[-0.035em] text-balance">{m.name}</h1>
          <p className="mt-3 text-ink/75">{m.kind === "Internship" ? "Built during my internship" : "Built on my own"}</p>
        </div>
        <div className="card card-page arrive mt-10">
          <p className="max-w-[36ch] text-[clamp(1.15rem,2vw,1.5rem)] leading-snug text-pretty">{m.what}</p>
          <div>
            <p className="card-result">{m.result}</p>
            <p className="mt-4 max-w-[52ch] leading-snug text-pretty">{m.resultNote}</p>
          </div>
        </div>
        <div className="mt-6">
          <Replay slug={slug} />
          <p className="mt-2 text-sm text-ink/70">Played with sample data</p>
        </div>
        <div className="mt-6 rounded-3xl bg-[#08080e] p-[clamp(1.4rem,4vw,3.2rem)]">
          <h2 className="text-xl font-medium text-gold">What I did</h2>
          <p className="mt-2 max-w-[60ch] text-lg leading-relaxed text-pretty">{m.part}</p>
          <h2 className="mt-8 text-xl font-medium text-gold">Built with</h2>
          <p className="mt-2 text-lg">{m.stack.join(", ")}</p>
          {(m.live || m.code) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {m.live && (
                <a className="btn btn-gold" href={m.live} target="_blank" rel="noreferrer">
                  Visit the app
                </a>
              )}
              {m.code && (
                <a className="btn" href={m.code} target="_blank" rel="noreferrer">
                  Read the code
                </a>
              )}
            </div>
          )}
        </div>
        <Link href={`/missions/${next.slug}`} className="group mt-20 block text-center">
          <span className="text-sm">Next project</span>
          <span className="mt-1 block text-[clamp(2rem,4.6vw,3.4rem)] leading-none font-medium tracking-[-0.035em] transition-colors group-hover:text-gold">{next.name}</span>
        </Link>
      </div>
      </main>
    </>
  );
}

export default function MissionPage(props: PageProps<"/missions/[slug]">) {
  return (
    <Suspense fallback={null}>
      <MissionBody params={props.params} />
    </Suspense>
  );
}
