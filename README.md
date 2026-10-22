# gokulakrishnan.dev

My personal site: a one-column portfolio and blog with a lot of small details. It's built with Next.js 16, Tailwind CSS v4 and MDX.

The post [How I designed this portfolio](content/blog/designing-this-portfolio.mdx) explains the thinking behind it.

## Features

- **Home**: an About section with inline logos and hover previews, a GitHub contribution graph (7d / 30d / 90d / 1y), the tech stack, an expandable Experience timeline, Publications, and Honors & Leadership. A Certifications section appears once it has entries.
- **Works**: banner cards for each project, with GitHub and website icons, plus a detail page with its role, status, stack and links.
- **Blog**: MDX posts with a filterable grid, a reading-progress bar and a paper-plane table of contents. The table of contents is a sidebar on desktop and a floating pill on phones. Posts also have emoji reactions with counts and a copy-link button.
- **Resume**: the résumé as a page, with View PDF and Download PDF buttons. It prints cleanly.
- **Analytics**: click the 👁 count in the footer. Live Umami stats with metric cards, a traffic chart, top pages, referrers, countries, browsers and devices, plus "What I'm working on": each project's progress and a 90-day GitHub commit strip.
- **Contact**: a short project-brief form. If no inbox is set up, it opens the visitor's mail app instead.
- **Ask Acsah**: Gokul's AI assistant (Google Gemini). Open it from the nav or with ⌘K / Ctrl+K. She answers questions about his work from the site's own content, streams replies, and has a Siri-style glow and a live voice orb.
- **Small details**:
  - The GK logo animates in a loop in the nav and the browser-tab icon, and the tab title types itself in.
  - A bunny beside the clock in the footer sleeps at night in Pondicherry and blinks during the day.
  - There are soft interface sounds, with a toggle in the footer.
  - A blue verified tick sits next to the name.
  - Each page has a view count with an eye icon.
- **Responsive**: tested from 280px to 1440px. Phones get a menu button, and every tap target is at least 32px. Every animation respects reduced motion.

## Stack

| Area | Libraries |
| --- | --- |
| Framework | `next` 16 (App Router, Cache Components), `react` 19, `typescript` |
| Styling | `tailwindcss` v4, `tw-animate-css`, `next-themes`, `next/font` (Inter, Newsreader). Type uses San Francisco on Apple devices. |
| Content | `@next/mdx`, `@mdx-js/loader`, `@mdx-js/react`, `rehype-slug`, `github-slugger` |
| Components | `shadcn` CLI and `cn`, rare-ui `rail-toc` and `emoji-reaction`, uiarc `line-chart`, `donut-chart` and `metric-card`, Obsidian UI `status-bars`, beui `voice-orb` |
| Motion and sound | `motion`, [transitions.dev](https://transitions.dev) CSS snippets, `cuelume` |
| Icons and logos | `lucide-react`, `simple-icons`, `react-apple-emojis`, hand-drawn SVG marks in `components/icons.tsx` |
| AI | `@google/genai` (Gemini) for Acsah |
| Data | `@upstash/redis`, [Umami](https://umami.is) analytics, the GitHub contributions API, Resend for contact emails (optional) |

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
| `UMAMI_API_KEY` | Per-page view counts and the analytics page, read from Umami (Umami → Settings → API keys) |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Acsah, the AI assistant. `GEMINI_MODEL` is optional |
| `GITHUB_TOKEN` | Commit strips for private repos on the analytics page |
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
| Projects in progress (analytics page) | `content/now.ts` |
| Acsah's instructions and voice | `lib/acsah.ts` (her knowledge is built from the content files automatically) |
| Projects (Works) | `content/projects.ts`, with banners in `public/works/` |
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
app/                 routes: home, works, blog, resume, contact, privacy
  api/               reactions, views, contact (route handlers)
components/          UI: nav, footer, ⌘K menu, lists, logos, animations
  ui/                rare-ui components (rail-toc, emoji-reaction)
  blog-grid/         the filterable blog grid
content/             site content as data, and MDX posts in content/blog
lib/                 site config, Redis, Umami, sound, GK logo animation
public/              images, logos, blog covers, résumé PDF, llm.txt
```

## Deploying

The site is designed for Vercel:

1. Import this repository into Vercel.
2. Add the environment variables above.
3. Deploy, then point the domain at the project.
