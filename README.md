# gokulakrishnan.dev

My personal site. Built with Next.js 16, Tailwind CSS v4 and MDX.

## Stack

- **Next.js** (App Router, Cache Components) and **Tailwind CSS v4**
- **MDX** posts in `content/blog`, with headings slugged by `rehype-slug`
- **cmdk** for the ⌘K menu
- **rare-ui** components: `github-activity`, `rail-toc` and `emoji-reaction`
- **transitions.dev** CSS for the modal, number pop-in, icon swap, text reveal and page slide
- **Upstash Redis** for the visitor counter and post reactions

## Develop

```bash
npm install
cp .env.example .env.local   # optional: add Upstash credentials
npm run dev
```

Without Upstash credentials, the counters return 0 and everything else works.

## Content

- `lib/site.ts`: name, links, location and the "Updated" date
- `content/projects.ts`, `content/experience.ts`, `content/stack.ts`
- `content/posts.ts` plus `content/blog/<slug>.mdx` for each post
