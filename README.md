# Gungun Pachauri: portfolio

A personal portfolio built around a live black hole, drawn in raw WebGL2.

Next.js 16, React 19, Tailwind CSS 4, TypeScript and the Vercel AI SDK with Gemini. No animation or physics libraries.

## Run it

```bash
npm install
npm run dev
```

## Environment variables

Put these in `.env.local`, or in the project settings on Vercel.

| Name | Needed for |
| --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | "Ask me anything" |
| `RESEND_API_KEY` | Optional. Sends contact messages directly; without it the form opens the visitor's mail app |
| `CONTACT_EMAIL` | Optional. Where contact messages go |

## Where things are

- `content/site.ts`: all the words, projects and links
- `components/sections`: one file per section
- `lib/hole`: the black hole
