# gokulakrishnan.dev

My personal site: a one-column portfolio and blog with a lot of small details. It's built with Next.js 16, Tailwind CSS v4 and MDX.

The post [How I designed this portfolio](content/blog/designing-this-portfolio.mdx) explains the thinking behind it.

## Features

- **Home**: an About section with inline logos and hover previews, a GitHub contribution graph (7d / 30d / 90d / 1y), the tech stack, an expandable Experience timeline, and Publications. A Certifications section appears once it has entries.
- **Blog**: MDX posts with a filterable grid, a reading-progress bar and a paper-plane table of contents. The table of contents is a sidebar on desktop and a floating pill on phones. Posts also have emoji reactions with counts and a copy-link button.
- **Resume**: the résumé as a page, with View PDF and Download PDF buttons. It prints cleanly.
- **Contact**: a short project-brief form. If no inbox is set up, it opens the visitor's mail app instead.
- **Small details**:
  - The GK logo animates in a loop in the nav and the browser-tab icon.
  - A bunny beside the clock in the footer sleeps at night in Pondicherry and blinks during the day.
  - A blue verified tick sits next to the name.
  - The home page shows a view count with an eye icon. Tap it (or the chart icon on other pages) to open the public `/analytics` page: views, visitors, people online now, a daily chart, and top countries, pages, referrers, browsers, systems and devices. It is anonymous and aggregate-only.
- **Responsive**: tested from 280px to 1440px. Phones get a menu button, and every tap target is at least 32px. Every animation respects reduced motion.

## Stack

| Area | Libraries |
| --- | --- |
| Framework | `next` 16 (App Router, Cache Components), `react` 19, `typescript` |
| Styling | `tailwindcss` v4, `tw-animate-css`, `next-themes`, `next/font` (Inter, Newsreader). Type uses San Francisco on Apple devices. |
| Content | `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `rehype-slug`, `github-slugger` |
| Components | `shadcn` CLI and `cn`, rare-ui `rail-toc` and `emoji-reaction` |
| Motion | `motion`, [transitions.dev](https://transitions.dev) CSS snippets |
| Icons and logos | `lucide-react`, `simple-icons`, `react-apple-emojis`, hand-drawn SVG marks in `components/icons.tsx` |
| Data | `@upstash/redis`, [Umami](https://umami.is) analytics (powers the public analytics panel), [Vercel Analytics](https://vercel.com/docs/analytics) (`@vercel/analytics`, private dashboard), the GitHub contributions API, Resend for contact emails (optional) |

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

## Environment variables

All of them are optional. Without them the site still works: counts show 0, and the contact form falls back to the visitor's mail app.

| Variable | Used for |
| --- | --- |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Post reactions, page views when Umami isn't set, and saving contact messages |
| `UMAMI_API_KEY` | Footer view counts and the public analytics panel, read from Umami (Umami → Settings → API keys). Server-side only; it is never sent to the browser. |
| `RESEND_API_KEY` | Emailing contact messages |
| `CONTACT_FROM`, `CONTACT_TO` | Sender and recipient for those emails. `CONTACT_TO` defaults to the site email. |

The Umami tracking script loads in production builds only. Its website ID lives in `lib/site.ts`.

## Editing content

Most changes are a single file in `content/` or `lib/site.ts`.

| What | Where |
| --- | --- |
| Name, links, location, "Updated" date, Umami ID | `lib/site.ts` |
| Email address (stored encoded so scrapers can't read it) | `lib/email.ts` |
| About text | `app/page.tsx` |
| Tech stack | `content/stack.ts` |
| Experience timeline | `content/experience.ts` |
| Publications, honors, certifications | `content/achievements.ts` |
| Résumé | `content/resume.ts` and `public/resume.pdf` |
| Machine-readable profile | `public/llm.txt` |

### Adding a blog post

1. Add an entry to `content/posts.ts` (slug, title, date, summary, category, cover).
2. Write the post in `content/blog/<slug>.mdx`. Use `##` and `###` headings; they become the table of contents.
3. Add a cover image to `public/blog/` (1200×630).

The blog index, sitemap, ⌘K menu and view counts pick it up automatically.

### Adding a certification

Add an entry to `certifications` in `content/achievements.ts`. The Certifications section appears on the home page as soon as the list has an entry.

## Project structure

```
app/                 routes: home, projects, blog, resume, contact, privacy
  api/               reactions, views, analytics, contact
  rss.xml/           the blog's RSS feed
components/          UI: nav, footer, ⌘K menu, lists, logos, animations
  ui/                rare-ui components (rail-toc, emoji-reaction)
content/             site content as data, and MDX posts in content/blog
lib/                 site config, Redis, Umami, SEO, share images, blog publisher
public/              images, logos, résumé PDF, llm.txt
```

## Deploying

The site is designed for Vercel:

1. Import this repository into Vercel.
2. Add the environment variables above.
3. Deploy, then point the domain at the project.
