# Context

What this site is, how it is put together, and what was decided along the way. Read this first before changing anything.

## The two versions

| Branch | What it holds |
| --- | --- |
| `V26` | The old design, exactly as it was on `main` |
| `V27` | This one: a new site, built from an empty folder |

## The idea

A personal site for Gokulakrishnan. One narrow column, short first-person lines and small details that react when you touch them. [benji.org](https://benji.org) was the model for the layout, spacing and motion. The words are plain and say only things that are true.

## Pages

| Address | What it is | Where to edit it |
| --- | --- | --- |
| `/` | Profile, About, Elsewhere, GitHub heatmap, Building, Work, Writing | `app/page.tsx`, `content/work.tsx` |
| `/finlio`, `/kivo` and six more | One page per product, each with a small working demo | `content/projects.tsx`, `components/demos/` |
| `/writing/…` | Essays | `content/writing/*.md` |
| `/dog-eared` | The reading room: thoughts, books, essays, passages and trails | `content/dog-eared/*.md` |
| `/resume` | A formal, one-page resume, also as a PDF | `content/resume.ts` |

To add an essay or a dog-eared page, copy a file in that folder and change it. The top part of the file (between the `---` lines) sets the title, date and links.

Name, email, links and the site description are in `lib/site.ts`.

## Running it

```bash
pnpm install
pnpm dev --port 3210
```

| Command | What it does |
| --- | --- |
| `pnpm build` | Builds the real site |
| `pnpm typecheck` | Checks the code for mistakes |
| `pnpm resume:pdf` | Redraws `public/resume.pdf`. Needs the site running on port 3210 |
| `pnpm previews` | Takes new pictures for the link previews. Needs the site running on port 3210 |

Built with Next.js 16, React 19, TypeScript and plain CSS. No CSS framework and no animation library.

## Decisions

- **Resume:** it reads like a normal professional resume, not like the portfolio. No introduction line, one A4 page, and plain text in reading order so job sites can scan it. Run `pnpm resume:pdf` after every change.
- **Work on the home page** has its own friendlier text in `content/work.tsx`, so changing the resume does not change the home page.
- **Quarix** is described as a studio. The word "Founder" is not used.
- **Theme:** a sun and moon button with a soft switch sound. Colours for dark live under `html[data-theme="dark"]`.
- **Link previews** appear on hover, on laptops only.
- **Elsewhere** shows words on a laptop and only icons on a phone.
- **Email** opens a new message in the visitor's own mail app.
- **The bunny** in the footer sleeps, reacts, works on a laptop and opens a chat after a few taps. His answers are written by hand in `content/bunny.ts`. He is not connected to an AI model.
- **View count:** it carries on from the old site's number. Only the published site adds to it. Local copies and previews only read it, and it hides when it can't be read.
- **Product logos** are always in colour.

## Before publishing

1. Set `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` where the site is hosted, or the view count stays hidden. Never put the values in this repo.
2. Old links to `/blog`, `/projects` and `/knowledge` are sent to the new pages in `next.config.ts`. The old `/contact`, `/analytics`, `/privacy` and `/admin` pages have no replacement here.

## Good to know when changing code

- This version of Next.js differs from older ones. `AGENTS.md` says where its own guides are.
- In one CSS rule, don't mix `transform` with `translate`, `rotate` or `scale`. The build drops the separate ones.
- When something waits to be seen on screen (`IntersectionObserver`), read the last entry it reports, not the first. Reading the first one sometimes kept the view count hidden and demos frozen.
- The phone layout starts at 600px wide and has been checked down to 320px.
