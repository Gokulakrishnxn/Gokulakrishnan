# UI components

Every part of the interface: what it does, where it is used, what you can pass to it, and which file to open. For how to run and edit the site, see [README.md](README.md).

- [Design basics](#design-basics)
- [Which page uses what](#which-page-uses-what)
- [On every page](#on-every-page)
- [Home page](#home-page)
- [Footer](#footer)
- [Reading pages](#reading-pages)
- [Building blocks for product pages](#building-blocks-for-product-pages)
- [Building blocks for demos](#building-blocks-for-demos)
- [The eight product demos](#the-eight-product-demos)
- [Resume](#resume)
- [Rules for a new component](#rules-for-a-new-component)

## Design basics

All of these are in `app/globals.css`.

| What | Value |
| --- | --- |
| Main font | Albert Sans, 14px with 20px lines |
| Handwriting | Nothing You Could Do, for margin notes |
| Code | The device's own mono font (SF Mono on a Mac) |
| Column | 550px wide (`--col`). The resume uses 700px |
| Phone layout | 600px wide and below |
| Motion curve | `--ease`, fast at the start and soft at the end |

### Colours

Use the variable, never the raw colour, so dark mode works by itself.

| Variable | For | Light | Dark |
| --- | --- | --- | --- |
| `--bg` | Page | `#fdfdfc` | `#121211` |
| `--ink` | Main text | `#111` | `#ededea` |
| `--ink-1` | Paragraphs | 74% ink | 74% ink |
| `--ink-2` | Quiet text: dates, labels | 50% black | 56% white |
| `--ink-3` | Very quiet marks | 28% black | 30% white |
| `--line` | Borders | 13% black | 15% white |
| `--tile` | Demo backgrounds | `#f8f8f7` | `#1c1c1b` |
| `--marker` | Yellow highlighter | `#ffd84a` | `#66540f` |
| `--focus` | Keyboard focus ring | `#1668ff` | `#7aa7ff` |
| `--heat-0` to `--heat-4` | GitHub heatmap, from none to many | greys | greys |

Dark colours live under `:root[data-theme="dark"]`, for screens only, so a printed page is always black on white.

## Which page uses what

| Page | Components |
| --- | --- |
| Every page | `Reveal`, `ThemeSync` |
| `/` | `Profile`, `LinkPreviews`, `Row`, `Platforms`, `Heatmap`, `Work`, `Footer` with `Views` |
| `/finlio` and the other products | `FoldName`, a demo, `Section`, `Noted`, `Mark`, `Code`, `Parts`, `SectionPill`, `Footer` |
| `/writing/…` | `FoldName`, `SectionPill`, `Footer` |
| `/dog-eared` | `FoldName`, `Pages`, `SectionPill`, `Footer` |
| `/knowledge` | `FoldName`, the link list, `SectionPill`, `Footer` |
| `/resume` | `ThemeToggle`, and parts of its own |

## On every page

### `ThemeToggle` and `ThemeSync`

`components/theme.tsx`

`ThemeToggle` is the sun and moon button. The new theme opens as a circle from the button, with a soft switch sound (`lib/switch-sound.ts`). The choice is saved on the visitor's device. With reduced motion on, the theme changes at once.

`ThemeSync` shows nothing. It keeps other open tabs and the phone's browser bar on the same theme.

The first visit is always light. A small script in `lib/theme.ts` sets the saved theme before the page is drawn, so there is no flash.

### `Reveal`

`components/reveal.tsx`

Shows nothing. It marks any element that has `data-reveal` with `data-seen` the first time it is on screen, and the CSS plays the animation. `Noted` and `Mark` use it.

### Styles without a component

| Class | What it does |
| --- | --- |
| `.topfade` | Page content fades out under the top of the window |
| `.group` | A home page section: label on the left, content on the right |
| `.fade` | Fades a section in when the page opens. `--i` sets its place in the order |
| `.dashes` | A list with short dashes instead of dots |

## Home page

### `Profile`

`components/profile.tsx`

Photo, name, blue tick, "Updated" date, and the Resume pill with the PDF and theme buttons. The date is the day the site was last built. On phones the PDF button is hidden, because the resume page has its own Download button.

### `Row`

`components/row.tsx`

One line in a list. Used in Elsewhere, Building, Writing and Reading.

| Prop | What it is |
| --- | --- |
| `name` | The bold text |
| `desc` | Quiet text after the name |
| `href` | Where the line goes |
| `meta` | Text on the right, such as a date |
| `logo` | Path of a small product logo |
| `icon` | An SVG path from `lib/icons.ts`. Inside a list with the class `marks`, phones show the icon instead of the words |
| `handle` | Set it when `desc` is a username |
| `isNew` | Adds a "New" tag |
| `child` | Indents the line under the one above |

```tsx
<Row logo="/logos/kivo.svg" name="Kivo" desc="dictation that stays on your machine" href="/kivo" meta="macOS, iOS" />
```

### `Platforms`

`components/platforms.tsx`

Where a product runs, on the right of its line. iOS and macOS show only the Apple mark. The others show their word and a small symbol: a globe for Web, the robot for Android, four squares for Windows, a prompt for CLI and a database for Open data. With three or more platforms only the symbols show. Point at them to read the words.

| Prop | What it is |
| --- | --- |
| `on` | A list such as `["macOS", "iOS"]`. It comes from `platforms` in `content/projects.tsx` |

### `LinkPreviews`

`components/link-previews.tsx`, pictures in `content/previews.ts`

Hover a link and a card shows where it goes. There is one card: move to the next link and it slides across. It also opens with the keyboard, and Escape closes it. Laptops only (840px and wider, with a mouse).

| Prop | What it is |
| --- | --- |
| `cards` | The previews to use, by name |
| `className` | Class for the wrapper |

Mark each link with the name of its card:

```tsx
<LinkPreviews cards={{ quarix: previews.quarix }}>
  <p>I also run <a data-peek="quarix" href="https://www.quarix.one/">Quarix</a>.</p>
</LinkPreviews>
```

### `Heatmap`

`components/heatmap.tsx`, data from `lib/github.ts`

One year of GitHub activity. Point at a day, or use the arrow keys, to read its date and count. If GitHub can't be reached, it uses the saved copy in `content/github-snapshot.json`.

| Prop | What it is |
| --- | --- |
| `days` | Each day with its date, count and level (0 to 4) |
| `total` | Contributions in the last 12 months |

### `Work`

`components/work.tsx`, text in `content/work.tsx`

One line per job. Press it and the details open underneath. It uses the browser's own `<details>`, so it works without JavaScript. `child: true` indents a line under the one above.

## Footer

### `Footer`

`components/footer.tsx`

The bunny on the left. On the right, a small book that opens the knowledge base and turns a page when you point at it, then the © line. Pass `views` to show the view count. Only the home page does.

### `Views`

`components/views.tsx`, `lib/views.ts`, `app/api/views/route.ts`

A small mechanical counter. The digits roll into place when you reach the footer. Each visitor counts once per browser session, and bots are not counted. If the number can't be read, nothing is shown, never a made-up number.

### `FooterPet`

`components/footer-pet.tsx`

A bunny drawn from text characters.

| When | What he does |
| --- | --- |
| 10 am to 10 pm in India | Awake. Every nine seconds he moves on: idle, laptop, coffee, music, toy blaster |
| 10 pm to 10 am in India | Asleep, with small z's |
| You move the mouse | His eyes follow it |
| One click | Hearts and a short line in a bubble |
| Two clicks | The chat opens |

### `FooterChat`

`components/footer-chat.tsx`, answers in `content/bunny.ts`

The chat that grows out of the bunny. It loads only when needed. The answers are written by hand and picked by matching words in the question. It is not connected to an AI model, and nothing a visitor types leaves their device. Escape, or a click outside, closes it.

| Prop | What it is |
| --- | --- |
| `pet` | The bunny's button, so focus can go back to it |
| `closing` | Plays the closing animation |
| `onClose` | Called when the chat should close |
| `onTalk` | Tells the bunny when he is talking, so his face changes |

## Reading pages

### `FoldName`

`components/fold-name.tsx`

The name beside the page, which links home. As you scroll, the letters leave until only part of the second "k" is left, which looks like a back arrow. Point at it and the name comes back. On narrower screens it stays still above the title.

### `SectionPill`

`components/section-pill.tsx`

The floating pill at the bottom. A ring shows how far you have read, and the text shows the current section. Press it for a list of sections. It appears after some scrolling, steps aside for the footer, and stays hidden on pages with fewer than two sections.

| Prop | What it is |
| --- | --- |
| `title` | The name for the top of the page |

It finds sections by itself: any heading with an `id` and `data-section`.

### `Pages`

`components/dog-eared.tsx`, text in `content/dog-eared/*.md`

The Dog-eared reading room. A visitor can fold the corner of a page, and it stays folded on their device. "Folded by you" shows only those pages.

| `kind` in the file | How it looks |
| --- | --- |
| `thought` | A short dated note |
| `essay` | Title, author and a comment |
| `book` | The same, plus a spine on a shelf that lifts when you point at it |
| `passage` | A copied quote on a piece of paper |
| `trail` | A question on a line through the years |

### The knowledge base

`app/knowledge/page.tsx`, `app/knowledge/knowledge.css`, links in `content/knowledge.ts`

A list of links by topic, with a jump list at the top. Point at one and the others step back. On a phone the icons move inside the column and grow. Every link opens in a new tab.

| Field | What it is |
| --- | --- |
| `title`, `href`, `about` | The name, the address and why it is worth opening |
| `icon` | Optional. A small square picture in `public/knowledge`. Without one, a video gets a play mark and anything else gets its first letter |
| `iconDark` | Optional. A second picture for the dark theme |
| `black` | Set it for a plain black mark, so it turns white on the dark theme |
| `language` | Set it when the link is not in English. It shows beside the name |

The right side is filled in by itself: a channel shows its @name, a video shows "YouTube", and a site shows its address.

## Building blocks for product pages

`components/prose.tsx`, used in `content/projects.tsx`

| Component | What it does | Pass it |
| --- | --- | --- |
| `Section` | A heading that `SectionPill` can find | `title` |
| `Noted` | A paragraph with a handwritten note in the margin | `note` |
| `Mark` | A yellow highlighter stroke, drawn when it is first seen | The words |
| `Code` | A terminal command with a copy button | The command as text |
| `Parts` | A list of terms and explanations | `items`, as pairs |

```tsx
<Section title="How it works">
  <Noted note="this took a week">Text with <Mark>the important part</Mark>.</Noted>
  <Code>npx something --fast</Code>
</Section>
```

`Copy` (`components/copy.tsx`) is the copy button inside `Code`. The icon turns into a tick for a moment.

## Building blocks for demos

`components/stage.tsx`, shared styles in `components/demos/base.css`

Demos are drawn with HTML and CSS, not video. They play only while they are on screen.

| Component | What it does | Pass it |
| --- | --- | --- |
| `Stage` | A small theatre: drawn at a fixed size and scaled to fit | `w`, `h`, `label` (read out by screen readers), `interactive` if people can use it |
| `Bento` | Arranges several stages in a grid, with a caption | `caption`, and `layout`: `a` wide then narrow, `b` narrow then wide, `c` three equal, `d` two equal |
| `useBeats` | Steps through a script, one moment at a time | The length of each step, and the step to show when motion is reduced |
| `Typed` | Text that types itself. The layout never moves | `on`, `speed` |
| `Roll` | Digits that roll to a new number | `value` |
| `Cursor` | A mouse pointer | `x`, `y`, `down`, `hidden` |
| `Key` | A keyboard key | `down` |
| `Wave` | A sound wave | `n` bars, `on` |

```tsx
function Hello() {
  const beat = useBeats([800, 1600], 1);
  return <Typed on={beat === 1}>Good morning</Typed>;
}

<Stage w={370} h={176} label="A greeting types itself."><Hello /></Stage>
```

## The eight product demos

Each one is a `.tsx` and a `.css` file in `components/demos/`, and fills the `Demo` part of a product in `content/projects.tsx`.

| Demo | What it shows |
| --- | --- |
| `FinlioDemo` | A sample portfolio adds up and explains why a stock might move. Also a year chart, greetings in six languages, four apps folding into one, and a refusal to give advice |
| `KivoDemo` | A key is held, a wave listens, and a clean sentence lands in an email. Also the fn key, the iPhone, filler words being removed, and speaking against typing |
| `TidyDemo` | A Mac is scanned and the junk goes to the Trash. Also two photos becoming one, a CPU chart, and a file coming back out of the Trash |
| `ClipyDemo` | A copied link loses its tracking. Also a sum with its answer, a warning on a dangerous command, the paperclip and the shortcut |
| `VisorDemo` | A risky command is paused, made safer and approved. Also the cost of a run, and its steps on a timeline |
| `HavenDemo` | Selected notes go to an agent and the task finishes in the notch. Also a task log, and Touch ID approving a sign-in |
| `WalkieDemo` | Two phones on one channel. **You can hold the button to talk.** Also taking turns, and a voice wave |
| `JobsDemo` | A map of India's largest jobs. **You can switch between pay, growth, education and AI exposure.** Also the pay range, and which numbers are estimates |

## Resume

`app/resume/page.tsx`, `app/resume/resume.css`, text in `content/resume.ts`

It has its own plain parts, not shared with the rest of the site, so it stays formal: `Section`, `Item` (title, role, dates, links and points) and `Points`. The same page makes the PDF. Its print styles fit it on one A4 page, in the order a job site's scanner reads.

## Rules for a new component

1. Use the colour variables, so dark mode works.
2. Check it at 1000px, 375px and 320px wide.
3. Respect reduced motion.
4. Make it work with a keyboard, and give icon buttons an `aria-label`.
5. Don't mix `transform` with `translate`, `rotate` or `scale` in one CSS rule. The build drops the separate ones.
6. With `IntersectionObserver`, read the last entry it gives you, not the first.
