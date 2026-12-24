# Gungun Pachauri: portfolio

A personal portfolio built around a live black hole, drawn in raw WebGL2.

Next.js 16, React 19, Tailwind CSS 4, TypeScript and the Vercel AI SDK with Gemini. No animation or physics libraries.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site on http://localhost:3000 |
| `npm run build` | Makes the production build |
| `npm run start` | Serves the production build |
| `npm run typecheck` | Checks the types |

## Environment variables

Set these in `.env.local`, or in the project settings on Vercel.

| Name | Needed for |
| --- | --- |
| `GOOGLE_GENERATIVE_AI_API_KEY` | "Ask me anything" |
| `RESEND_API_KEY` | Optional. Sends contact messages directly; without it the form opens the visitor's mail app |
| `CONTACT_EMAIL` | Optional. Where contact messages go |

## Project structure

```
public/space/          images used by the black hole
src/
  app/                 pages, API routes and globals.css
    api/ask/           answers for "Ask me anything"
    api/contact/       sends contact messages
    missions/[slug]/   one page per project
    resume/            the résumé page
  components/
    layout/            navigation and the space background
    replay/            the animated project demos
    sections/          one folder per home page section
  content/             all the words, projects and links
  hooks/               shared React hooks
  lib/
    hole/              the black hole: engine, shaders, light paths
    stepper.ts         one scroll moves one step
    rate-limit.ts      limits for the API routes
  styles/              one stylesheet per section, plus shared styles
```

To change what the site says, edit the files in `src/content`.
