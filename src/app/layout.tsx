import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import "./globals.css";

const sans = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], weight: ["400", "500", "600"] });
const serif = Instrument_Serif({ variable: "--font-instrument", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });

export const metadata: Metadata = {
  title: "Gungun Pachauri, AI Engineer",
  description: "Gungun Pachauri is an AI engineer building LLM products, vision models, retrieval systems and agent tools.",
  openGraph: {
    title: "Gungun Pachauri, AI Engineer",
    description: "LLM products, vision models, retrieval systems and agent tools.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#030306",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${serif.variable}`}>
      <body>
        <div className="stars" aria-hidden>
          <i />
          <i />
        </div>
        {children}
      </body>
    </html>
  );
}
