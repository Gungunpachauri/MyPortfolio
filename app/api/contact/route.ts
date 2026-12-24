import { z } from "zod";
import { profile } from "@/content/site";
import { limited } from "@/lib/limit";

const Body = z.object({ name: z.string().trim().min(1).max(100), email: z.email().max(200), message: z.string().trim().min(1).max(3000), website: z.string().max(200) });

/** Sends through Resend when a key is set; otherwise tells the page to use the visitor's mail app. */
export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ status: "failed" }, { status: 400 });
  const { name, email, message, website } = parsed.data;
  if (website) return Response.json({ status: "sent" }); // only bots fill the hidden field
  if (!process.env.RESEND_API_KEY) return Response.json({ status: "mail" });
  if (limited(req, "contact", 4, 600_000)) return Response.json({ status: "failed" }, { status: 429 });
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      from: "Portfolio <onboarding@resend.dev>",
      to: process.env.CONTACT_EMAIL || profile.email,
      reply_to: email,
      subject: `Portfolio message from ${name.replace(/[\r\n]+/g, " ")}`,
      text: `${message}\n\n${name}\n${email}`,
    }),
  }).catch(() => null);
  return r?.ok ? Response.json({ status: "sent" }) : Response.json({ status: "failed" }, { status: 502 });
}
