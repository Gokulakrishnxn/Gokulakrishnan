// Takes the pictures shown when you hover a link in About, and saves them in public/previews.
// The site has to be running: pnpm previews [http://localhost:3210]
import { mkdir, writeFile } from "node:fs/promises";
import { withPage } from "./chrome.mjs";

const from = process.argv[2] ?? "http://localhost:3210";
const WIDTH = 528, RATIO = 1.6; // Twice the size of the card's picture, for sharp screens.
const out = new URL("../public/previews/", import.meta.url);

// `part` is what to frame; without it, the top of the page. `wait` is how long to let it play first.
const shots = [
  { name: "kivo", url: `${from}/kivo`, part: ".stage", wait: 7000 },
  { name: "bnry", url: "https://thebinaryholdings.com/", width: 1100 },
  { name: "quarix", url: "https://www.quarix.one/", width: 820 },
  { name: "clipy", url: `${from}/clipy`, part: ".stage" },
  { name: "tidy", url: `${from}/tidy`, part: ".stage" },
  { name: "dog-eared", url: `${from}/dog-eared`, width: 660, themes: true },
];

await mkdir(out, { recursive: true });

async function take({ name, url, part, themes, width = 1280, wait = 3500 }, { send, run, open }) {
  await send("Emulation.setDeviceMetricsOverride", { width, height: Math.round(width / RATIO), deviceScaleFactor: 1, mobile: false });
  await open(url);
  for (const theme of themes ? ["light", "dark"] : ["light"]) {
    if (themes) await run(`document.documentElement.dataset.theme = ${JSON.stringify(theme)}`);
    const box = await run(`(async () => {
      const el = ${part ? `document.querySelector(${JSON.stringify(part)})` : "null"};
      el?.scrollIntoView({ block: "center", behavior: "instant" });
      await new Promise((r) => setTimeout(r, ${theme === "dark" ? 700 : wait}));
      if (!el) return { x: 0, y: 0, width: innerWidth, height: innerHeight };
      const b = el.getBoundingClientRect();
      return { x: b.x, y: b.y + scrollY, width: b.width, height: b.height };
    })()`);
    // The largest 16:10 piece from the middle of it.
    const w = Math.min(box.width, box.height * RATIO), h = w / RATIO;
    const clip = { x: box.x + (box.width - w) / 2, y: box.y + (box.height - h) / 2, width: w, height: h, scale: WIDTH / w };
    const { data } = await send("Page.captureScreenshot", { format: "webp", quality: 84, clip, captureBeyondViewport: !!part });
    const bytes = Buffer.from(data, "base64");
    const file = `${name}${theme === "dark" ? "-dark" : ""}.webp`;
    await writeFile(new URL(file, out), bytes);
    console.log(`${file}  ${Math.round(bytes.length / 1024)} KB`);
  }
}

// Three at a time.
const queue = [...shots];
await Promise.all([1, 2, 3].map(() => withPage(async (page) => { while (queue.length) await take(queue.shift(), page); })));
