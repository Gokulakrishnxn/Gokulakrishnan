# gokulakrishnan.dev

My personal site: one narrow column with my work, products, writing, a reading room and a resume. Built with Next.js, React and plain CSS.

**[Visit the site](https://www.gokulakrishnan.dev)** · [UI components](COMPONENTS.md) · [Design decisions](CONTEXT.md)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.webp">
  <img src="docs/home-light.webp" alt="The home page: photo and name at the top, then About, Elsewhere, a GitHub heatmap and the list of products." width="800">
</picture>

## What is on it

| Page | What you find there |
| --- | --- |
| `/` | About, links, GitHub heatmap, products, work and writing |
| `/finlio` `/kivo` `/tidy` `/clipy` `/visor` `/haven` `/walkie` `/jobs` | One page per product, each with a small demo that plays by itself |
| `/writing/…` | Essays |
| `/dog-eared` | The reading room: thoughts, essays, books, passages and a trail of questions. Visitors can fold the corner of a page to keep it |
| `/knowledge` | The knowledge base: 39 links to courses, YouTube channels, papers, design and UI components. The book icon in the footer opens it |
| `/resume` | A one-page resume, also as a [PDF](public/resume.pdf) |

And some small things: a light and dark theme, previews when you hover a link, a view counter, and a bunny in the footer. Click him twice to chat.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev --port 3210
```

Then open http://localhost:3210.

| Command | What it does |
| --- | --- |
| `pnpm dev` | Runs the site while you work on it |
| `pnpm build` | Builds the real site |
| `pnpm start` | Runs the built site |
| `pnpm typecheck` | Checks the code for mistakes |
| `pnpm resume:pdf` | Draws `public/resume.pdf` again from the resume page |
| `pnpm previews` | Takes new pictures for the link previews |

The last two need Google Chrome, and the site running on port 3210.

## Change the content

| To change | Open |
| --- | --- |
| Name, email, site description | `lib/site.ts` |
| About and the links under Elsewhere | `app/page.tsx` |
| Work on the home page | `content/work.tsx` |
| Products and their pages | `content/projects.tsx` |
| Essays | `content/writing/` |
| Reading room | `content/dog-eared/` |
| Knowledge base | `content/knowledge.ts` |
| Resume | `content/resume.ts`, then run `pnpm resume:pdf` |
| What the bunny answers | `content/bunny.ts` |
| Colours, fonts and spacing | `app/globals.css` |

### Add an essay

Make a file such as `content/writing/my-essay.md`. The file name becomes the address: `/writing/my-essay`.

```md
---
title: My essay
line: a few words shown beside the title
date: 2027-01-15
---

The text. Use ## for a heading.
```

### Add a page to the reading room

Make a file in `content/dog-eared/`. `kind` is `thought`, `essay`, `book`, `passage` or `trail`.

```md
---
kind: book
title: The name of the book
by: The author
date: 2027-01-15
pages: 320
---

Why I kept it.
```

### Add a link to the knowledge base

Open `content/knowledge.ts` and add one line under its topic. It can be a site, a YouTube channel, a single video or a UI library.

```ts
{ title: "Name", href: "https://example.com", about: "Why it is worth opening." },
```

To give it an icon, save a small square picture in `public/knowledge` and add `icon: "name.png"`. Without one, a video gets a play mark and anything else gets its first letter.

## Settings

The site runs without any settings. Only the view count needs them:

| Name | What it is |
| --- | --- |
| `UPSTASH_REDIS_REST_URL` | Address of the [Upstash](https://upstash.com) database that keeps the count |
| `UPSTASH_REDIS_REST_TOKEN` | Its token |

Set them in Vercel, or in a file called `.env.local` on your computer. Never commit them. Only the live site adds to the count.

Visits are also recorded in [Umami](https://umami.is), without cookies. That needs no setting: the site's ID is in `lib/site.ts`, and only the live address is counted.

## Folders

```
app/          pages, the view count API and the main styles
components/   the interface, listed in COMPONENTS.md
  demos/      the product demos
content/      the words: work, products, essays, reading room, links, resume, bunny
lib/          site details and helpers
public/       photo, logos, preview pictures and the resume PDF
scripts/      draws the resume PDF and the preview pictures
docs/         pictures for this file
```

## Branches

| Branch | What it holds |
| --- | --- |
| `main` | The live site. Every push to it is published by Vercel |
| `V27` | The current design, the same as `main` |
| `V26` | The old design |

## Thanks

[benji.org](https://benji.org) was the model for the layout, spacing and motion. The fonts are [Albert Sans](https://fonts.google.com/specimen/Albert+Sans) and [Nothing You Could Do](https://fonts.google.com/specimen/Nothing+You+Could+Do).
