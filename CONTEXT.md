# Context

What this site is, how it is put together, and what was decided along the way. Read this first before changing anything.

How to run and edit the site is in [README.md](README.md). Every part of the interface is in [COMPONENTS.md](COMPONENTS.md).

## Branches

| Branch | What it holds |
| --- | --- |
| `main` | The live site. Vercel publishes it by itself after every push |
| `V27` | The current design, the same as `main` |
| `V26` | The old design, kept to look back at |

## The idea

A personal site for Gokulakrishnan. One narrow column, short first-person lines and small details that react when you touch them. [benji.org](https://benji.org) was the model for the layout, spacing and motion. The words are plain and say only things that are true.

## Pages

| Address | What it is | Where to edit it |
| --- | --- | --- |
| `/` | Profile, About, Elsewhere, GitHub heatmap, Building, Work, Writing | `app/page.tsx`, `content/work.tsx` |
| `/finlio`, `/kivo` and six more | One page per product, each with a small working demo | `content/projects.tsx`, `components/demos/` |
| `/writing/…` | Essays | `content/writing/*.md` |
| `/dog-eared` | The reading room: thoughts, books, essays, passages and trails | `content/dog-eared/*.md` |
| `/knowledge` | Every link worth keeping, by topic. Opened from the book icon in the footer | `content/knowledge.ts` |
| `/resume` | A formal, one-page resume, also as a PDF | `content/resume.ts` |

## Decisions

- **Resume:** it reads like a normal professional resume, not like the portfolio. No introduction line, one A4 page, and plain text in reading order so job sites can scan it. Run `pnpm resume:pdf` after every change.
- **Work on the home page** has its own friendlier text in `content/work.tsx`, so changing the resume does not change the home page.
- **Quarix** is described as a studio. The word "Founder" is not used.
- **Theme:** a sun and moon button with a soft switch sound. Colours for dark live under `html[data-theme="dark"]`.
- **Link previews** appear on hover, on laptops only.
- **Elsewhere** shows words on a laptop and only icons on a phone.
- **Email** opens a new message in the visitor's own mail app.
- **The bunny** in the footer sleeps, reacts, works on a laptop and opens a chat on a double click. His answers are written by hand in `content/bunny.ts`. He is not connected to an AI model.
- **View count:** it carries on from the old site's number. Only the published site adds to it. Local copies and previews only read it, and it hides when it can't be read.
- **Umami:** records every visit on the live site, without cookies, in the same Umami website the old site used. The footer number does not come from Umami, because reading it from code needs their paid plan. The two numbers differ: Umami counts every page load, the footer counts one per visitor per session, on the home page only.
- **Knowledge base:** the 39 links came over from the old site with their icons. Icons are saved in this repo, so opening the page does not contact those sites.
- **Product logos** are always in colour.

## Publishing

- Pushing to `main` changes the live site. Try changes on another branch first: Vercel gives each one its own preview link.
- The view count needs `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` in Vercel. Never put the values in this repo.
- Old links to `/blog`, `/projects`, `/works` and `/contact` are sent to the new pages in `next.config.ts`. The old `/analytics`, `/privacy`, `/admin`, `/rss.xml` and `/llm.txt` have no replacement here.

## Good to know when changing code

- This version of Next.js differs from older ones. `AGENTS.md` says where its own guides are.
- In one CSS rule, don't mix `transform` with `translate`, `rotate` or `scale`. The build drops the separate ones.
- When something waits to be seen on screen (`IntersectionObserver`), read the last entry it reports, not the first. Reading the first one sometimes kept the view count hidden and demos frozen.
- The phone layout starts at 600px wide and has been checked down to 320px.
- Built with plain CSS. No CSS framework and no animation library.
