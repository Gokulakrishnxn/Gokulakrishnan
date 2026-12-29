# gokulakrishnan.dev, V26

> This is the old design. It was the live site until December 2026. The current one is on [`main`](https://github.com/Gokulakrishnxn/gokulakrishnan/tree/main) and [`V27`](https://github.com/Gokulakrishnxn/gokulakrishnan/tree/V27).

A one-column portfolio and blog with a lot of small details, built with Next.js 16, Tailwind CSS v4 and MDX. The post [How I designed this portfolio](content/blog/designing-this-portfolio.mdx) explains the thinking behind it, and [COMPONENTS.md](COMPONENTS.md) lists every part of the interface.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/home-dark.webp">
  <img src="docs/home-light.webp" alt="The home page: the GK logo and name, a short About text with inline logos, and a green GitHub graph." width="800">
</picture>

## Features

| Page | What is on it |
| --- | --- |
| `/` | About with inline logos and hover previews, a GitHub graph (7d, 30d, 90d, 1y), products, latest articles, the tech stack, experience and publications |
| `/blog` | Every post, newest first, with an RSS feed at `/rss.xml` |
| `/blog/…` | A post, with a paper-plane table of contents (a sidebar on desktop, a floating pill on phones) and emoji reactions |
| `/projects/…` | A page for Finlio, Kivo, Tidy, Clipy and Jobs, each with an animated demo |
| `/knowledge` | Links I learn from, by topic |
| `/resume` | The résumé as a page, with View PDF and Download PDF buttons |
| `/contact` | A short project-brief form. If no inbox is set up, it opens the visitor's mail app instead |
| `/analytics` | Public view counts: anonymous, totals only |
| `/privacy` | What the site collects |
| `/admin` | A private editor for blog posts. It does not exist until a password is set |

Small details:

- A floating menu with a little face whose eyes follow the pointer. After some scrolling it shows the current section and how far you have read.
- The GK logo draws itself on the home page and in the browser tab.
- A bunny in the footer sleeps at night in India and drinks coffee or listens to music by day. Click him twice to chat.
- The theme follows the system until you change it.
- Every animation respects reduced motion.

## Stack

| Area | Libraries |
| --- | --- |
| Framework | `next` 16 (App Router, Cache Components), `react` 19, `typescript` |
| Styling | `tailwindcss` v4, `tw-animate-css`, `next-themes`, `next/font` (Inter, Newsreader). Type uses San Francisco on Apple devices. |
| Content | `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `rehype-slug`, `github-slugger` |
| Components | `shadcn` CLI and `cn`, rare-ui `rail-toc` and `emoji-reaction` |
| Motion | `motion`, `lenis` for smooth scrolling, [transitions.dev](https://transitions.dev) CSS snippets |
| Icons and logos | `lucide-react`, `simple-icons`, `react-apple-emojis`, hand-drawn SVG marks in `components/icons.tsx` |
| Data | `@upstash/redis`, [Umami](https://umami.is) analytics (powers the public analytics panel), [Vercel Analytics](https://vercel.com/docs/analytics) (`@vercel/analytics`, private dashboard), the GitHub contributions API, Resend for contact emails (optional), `@anthropic-ai/sdk` for the bunny's answers (optional) |

### Design inspiration and resources

The sites and component libraries that shaped the design. They are also collected on the site's [Knowledge page](content/knowledge.ts).

| Resource | What it is |
| --- | --- |
| [transitions.dev](https://transitions.dev) | UI transition snippets (used for the number pop-in and other motion) |
| [21st](https://21st.dev) | Community-made React UI components |
| [Beautiful UI](https://beautifului.dev) | Primitives for AI-native interfaces |
| [Rare UI](https://www.rareui.com) | Components (`rail-toc`, `emoji-reaction` come from here) |
| [Arc UI](https://uiarc.dev) | React UI library for AI agents |
| [23rd](https://23rd.dev) | Opinionated UI components |
| [useLayouts](https://uselayouts.com) | Animated React components |
| [EasyUI](https://easyui.site) | Components |
| [ObsidianUI](https://obsidianui.dev) | React and Tailwind components |
| [Bencho](https://bencho.dev) | Interactive components and micro-interactions |
| [animos](https://animos.app) | Motion templates |
| [Amicro](https://amicro.dev) | Small motion details |
| [Cuelume](https://cuelume.dev) | Interaction sounds for the web |
| [Refero](https://refero.design) | UI and UX design references |
| [Mobbin](https://mobbin.com) | iOS and web app design patterns |
| [before.click](https://before.click) | App Store screenshot inspiration |
| [Vibrant Design](https://vibrant.design) | Best of the internet |

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Then open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

> **Known problem:** `npm run build` stops with a type error at `app/page.tsx` line 211, where a product link may have no address (`href={item.href}`). `npm run dev` works. This branch is kept as it was, so the error is written down here and not fixed.

## Environment variables

All of them are optional. Without them the site still works: counts show 0, the contact form falls back to the visitor's mail app, and the bunny's chat has no answers. Never commit the values.

| Variable | Used for |
| --- | --- |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Post reactions, page views when Umami isn't set, and saving contact messages |
| `UMAMI_API_KEY` | Footer view counts and the public analytics panel, read from Umami (Umami → Settings → API keys). Server-side only; it is never sent to the browser. |
| `RESEND_API_KEY` | Emailing contact messages |
| `CONTACT_FROM`, `CONTACT_TO` | Sender and recipient for those emails. `CONTACT_TO` defaults to the site email. |
| `ANTHROPIC_API_KEY` | The bunny's chat answers. They use `public/llm.txt` as the only source |
| `ADMIN_PASSWORD` | Opens the editor at `/admin`. 12 characters or more; without it the page is a 404 |
| `GITHUB_TOKEN` | Lets the editor publish: each post is saved as a commit to this repo |
| `GOOGLE_SITE_VERIFICATION` | Google Search Console's HTML tag value |

The Umami tracking script loads in production builds only. Its website ID lives in `lib/site.ts`.

## Editing content

Most changes are a single file in `content/` or `lib/site.ts`.

| What | Where |
| --- | --- |
| Name, links, location, "Updated" date, Umami ID | `lib/site.ts` |
| Email address (stored encoded so scrapers can't read it) | `lib/email.ts` |
| About text | `app/page.tsx` |
| Tech stack | `content/stack.ts` |
| Experience | `content/experience.ts` |
| Products and their pages | `content/projects.ts` |
| Knowledge links | `content/knowledge.ts` |
| Publications | `content/achievements.ts` |
| Résumé | `content/resume.ts` and `public/resume.pdf` |
| Machine-readable profile | `public/llm.txt` |

### Adding a blog post

1. Add an entry to `content/posts.json` (slug, title, date, summary, category).
2. Write the post in `content/blog/<slug>.mdx`. Use `##` and `###` headings; they become the table of contents. A YouTube link on its own line becomes a player.

The blog list, home page, sitemap and RSS feed pick it up by themselves. The editor at `/admin` does both steps for you.

## Project structure

```
app/                 pages: home, blog, projects, knowledge, resume, contact, analytics, privacy, admin
  api/               reactions, views, analytics, contact, ask
  rss.xml/           the blog's RSS feed
components/          the interface, listed in COMPONENTS.md
  admin/             the post editor
  stages/            the product demos
  stageshow/         the player the demos run in
  product-landing/   the layout of a product page
  ui/                rare-ui components (rail-toc, emoji-reaction)
content/             site content as data, and MDX posts in content/blog
lib/                 site config, Redis, Umami, SEO, share images, blog publisher
public/              images, logos, résumé PDF, llm.txt
docs/                pictures for this file
```

## Deploying

The site is designed for Vercel:

1. Import this repository into Vercel.
2. Add the environment variables above.
3. Deploy, then point the domain at the project.

The build has to pass first; see the known problem above.
