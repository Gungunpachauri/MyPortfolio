import { Nav } from "@/components/Nav";
import { Space } from "@/components/Space";
import { About } from "@/components/sections/About";
import { Ask } from "@/components/sections/Ask";
import { Contact } from "@/components/sections/Contact";
import { Journey } from "@/components/sections/Journey";
import { Quests } from "@/components/sections/Quests";
import { Skills } from "@/components/sections/Skills";
import { Work } from "@/components/sections/Work";
import { profile } from "@/content/site";

export default function Home() {
  return (
    <>
      <Space />
      <Nav />
      <main>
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

        <Work />

        <About />

        <Journey />

        <Skills />

        <Quests />

        <Ask />

        <section id="contact" data-pose="inside" className="mt-[60svh]">
          <Contact />
        </section>
      </main>
    </>
  );
}
