import { profile } from "@/content";

/** First screen: the hole bends the name (see data-word in lib/hole/engine.ts). */
export function Hero() {
  return (
    <section className="hero" data-pose="hero">
      <div className="hero-pin" data-name>
        <h1 className="font-serif text-[clamp(4.6rem,15vw,15rem)] leading-[0.85] italic" aria-label={`${profile.first} ${profile.last}`}>
          <span data-word={profile.first} className="name absolute top-[max(11svh,88px)] left-[4.5vw]">
            {profile.first}
          </span>
          <span data-word={profile.last} className="name absolute right-[4.5vw] bottom-[6svh] max-sm:right-[8vw] max-sm:bottom-[25svh]">
            {profile.last}
          </span>
        </h1>
        <p className="hero-text absolute bottom-[6.5svh] left-[4.5vw] text-[clamp(1.05rem,1.4vw,1.25rem)]">AI engineer in {profile.location}</p>
      </div>
    </section>
  );
}
