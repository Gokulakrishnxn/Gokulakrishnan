# UI components, V26

Every part of the old design: what it does and where it is used. How to run the site is in [README.md](README.md).

- [Design basics](#design-basics)
- [On every page](#on-every-page)
- [Home page](#home-page)
- [Blog](#blog)
- [Product pages](#product-pages)
- [Contact and analytics](#contact-and-analytics)
- [Admin](#admin)
- [Not used](#not-used)

## Design basics

- **Layout:** one column, `36.375rem` wide. The text grows a little on large screens (106% from 1280px, 110% from 1600px).
- **Fonts:** San Francisco on Apple devices, Inter elsewhere. Newsreader italic for the serif accents.
- **Theme:** follows the system. `next-themes` puts a `dark` class on the page.
- **Motion:** three timing curves, `--ease-snappy`, `--ease-smooth` and `--ease-smooth-out`. Everything stops for people who ask for reduced motion.

| Colour | Light | Dark |
| --- | --- | --- |
| Background | `#fcfcfc` | `#0d0d0e` |
| Text | `#111111` | `#ececec` |
| Quiet text | black at 40% | white at 42% |
| Soft fill | `#f4f4f5` | `#18181a` |
| Card | `#ffffff` | `#141416` |
| Border | `#f2f2f2` | `#1b1b1d` |

The GitHub graph has its own five greens, `--gh-0` to `--gh-4`. All of these are in `app/globals.css`.

## On every page

| Component | What it does |
| --- | --- |
| `nav` | The header. It holds the floating menu |
| `pill-nav` | The menu. At the top it says MENU and lists the pages and social links. After scrolling it shows the current section, a progress ring and a list of sections. The little face looks at your pointer |
| `ask-orb` | A glass orb that opens a search bar and answers questions about me. Built, but hidden |
| `footer` | Local time, the bunny, view count, links and the theme button |
| `local-time` | The time in India. Takes `timeZone` |
| `footer-pet` | The bunny. Asleep from 10pm to 10am in India; otherwise resting, drinking coffee, listening to music or playing. One click gives hearts, two clicks open the chat. Takes `timeZone` |
| `bunny-chat` | The chat above the bunny. Answers come from `/api/ask`. Takes `open`, `anchor` and `onClose` |
| `page-views` | The view count. Opens `/analytics` |
| `theme-toggle` | Light and dark |
| `smooth-scroll` | Smooth scrolling with Lenis. Add `data-lenis-prevent` to anything that scrolls by itself |
| `preview-clamp` | Keeps hover cards inside the screen |
| `animated-favicon` | Draws the GK logo in the browser tab |

## Home page

| Component | What it does | Main props |
| --- | --- | --- |
| `reveal` | Fades a section in. With `nav`, the section is also listed in the menu | `nav`, `delay` |
| `preview-link` | A link in the text with a logo and a hover card | `href`, `label`, `icon`, `preview` |
| `resume-pill` | The Resume button with a PDF icon | |
| `contribution-graph` | The GitHub graph, with 7d, 30d, 90d and 1y | |
| `animated-number` | A number whose digits pop in. Also used by the view count and reactions | |
| `year-list` | Rows grouped by year, used for articles | `items` |
| `tech-icon` | The logo of a tool in Stack | `name` |
| `brand-tile` | The square logo beside a job | |
| `icons` | Logos drawn as SVG: GK, Quarix, Kivo, Finlio, Bnry, GitHub, LinkedIn, Gmail, X and the blue tick | |
| `hindustan-logo` | The logo of the university | |

## Blog

| Component | What it does | Main props |
| --- | --- | --- |
| `post-toc` | Collects the headings of a post for the table of contents | |
| `side-rail` | Puts it beside the text from 1024px, and in a floating pill below that | |
| `ui/rail-toc` | The table of contents: a paper plane flies along a line to the current heading | `items`, `title`, `offset`, `indent`, `containerRef` |
| `post-reactions` | Emoji reactions, one per visitor | `slug` |
| `ui/emoji-reaction` | The emoji picker and its counts | `emojis`, `emojiData`, `onReact` |
| `youtube-embed` | A video that loads only after you press play | `id`, `start`, `title` |

## Product pages

| Component | What it does | Main props |
| --- | --- | --- |
| `product-landing/product-landing` | The layout for Finlio, Kivo, Tidy, Jobs and Quarix | `name`, `icon`, `lead`, `actions`, `note`, `stage`, `command`, `features`, `why` |
| `product-landing/copy-command` | An install command with a copy button | |
| `stageshow/stageshow` | The player for a demo. It moves a pretend cursor, clicks, presses keys and waits, following a script. It has a pause button, and shows a still picture for reduced motion | `initial`, `still`, `script`, `caption`, `width`, `height`, `background`, `cursorStart`, `pan` |
| `stages/finlio-stage` | A sample portfolio, its morning brief and why it may have moved | |
| `stages/kivo-stage` | Holding fn and speaking, with the text landing in Mail and then a chat | |
| `stages/tidy-stage` | A scan that counts up, a clean, and confetti | |
| `stages/jobs-stage` | A map of 13 of the 367 occupations, coloured by pay, growth, education or AI exposure | |

Clipy has its own page and demo in `app/projects/clipy/`.

## Contact and analytics

| Component | What it does | Used on |
| --- | --- | --- |
| `section` | A titled section. Takes `title`, `nav` and `delay` | Contact, analytics, privacy, resume |
| `contact-form` | The project brief: what is needed, when, and a budget in USD or INR | Contact |
| `email-address` | The email address, shown on the page | Contact |
| `email-link` | An email link. The address is put together only in the browser, so scrapers can't read it | Contact, privacy, resume |
| `analytics-view` | Charts and lists for 7 days, 30 days or all time | Analytics |

## Admin

| Component | What it does |
| --- | --- |
| `admin/login-form` | Asks for the password |
| `admin/admin-header` | The top bar |
| `admin/editor-page` | Loads a new post, a draft or a published post |
| `admin/post-editor` | The Markdown editor: draft, publish, and image upload. ⌘S saves |

## Not used

These files are still in `components/`, but no page shows them. They were kept from earlier versions of the design.

`achievement-list`, `building-groups`, `certifications-list`, `experience-list`, `photo-carousel`, `publications-list`, `section-header`, `stack-list`, `timeline-list`, `ui/hook-sidebar`
