import Link from "next/link";
import { profile } from "@/content/site";

const LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/#about", label: "About" },
  { href: "/#journey", label: "Journey" },
  { href: "/#skills", label: "Skills" },
  { href: "/#ask", label: "Ask me" },
  { href: "/#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="fixed inset-x-0 top-0 z-30 bg-linear-to-b from-void via-void/75 to-transparent pb-3">
      <nav className="mx-auto flex h-16 max-w-[1360px] items-center gap-7 px-5 lg:px-10 max-sm:gap-4 text-[15px]" aria-label="Main">
        <Link href="/" className="mr-auto font-serif text-2xl whitespace-nowrap italic">
          {profile.first} {profile.last}
        </Link>
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={`py-2 transition-colors hover:text-gold ${l.label === "Work" ? "" : l.label === "Contact" ? "max-sm:hidden" : "max-md:hidden"}`}>
            {l.label}
          </Link>
        ))}
        <Link href="/resume" className="rounded-full border border-gold/60 px-4 py-1.5 text-gold transition-colors hover:bg-gold hover:text-[#1b1206]">
          Résumé
        </Link>
      </nav>
    </header>
  );
}
