import { Nav } from "@/components/layout/Nav";
import { Space } from "@/components/layout/Space";
import { About } from "@/components/sections/about/About";
import { Ask } from "@/components/sections/ask/Ask";
import { Contact } from "@/components/sections/contact/Contact";
import { Hero } from "@/components/sections/hero/Hero";
import { Journey } from "@/components/sections/journey/Journey";
import { Quests } from "@/components/sections/quests/Quests";
import { Skills } from "@/components/sections/skills/Skills";
import { Work } from "@/components/sections/work/Work";

export default function Home() {
  return (
    <>
      <Space />
      <Nav />
      <main>
        <Hero />
        <Work />
        <About />
        <Journey />
        <Skills />
        <Quests />
        <Ask />
        <Contact />
      </main>
    </>
  );
}
