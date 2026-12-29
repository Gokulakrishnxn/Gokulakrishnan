// Draws public/resume.pdf from the /resume page, using the Chrome on this machine.
// The site has to be running: pnpm resume:pdf [http://localhost:3210]
import { writeFile } from "node:fs/promises";
import { withPage } from "./chrome.mjs";

const from = process.argv[2] ?? "http://localhost:3210";
const live = "https://www.gokulakrishnan.dev";

await withPage(async ({ send, run, open }) => {
  await open(`${from}/resume`);
  // Links inside the PDF have to lead to the real site, not to this machine.
  const found = await run(`(() => {
    for (const a of document.querySelectorAll("main a[href^='/']")) a.href = ${JSON.stringify(live)} + a.getAttribute("href");
    return !!document.querySelector(".cv-page");
  })()`);
  if (!found) throw new Error("That page isn't the resume.");
  const pdf = await send("Page.printToPDF", { preferCSSPageSize: true, generateTaggedPDF: true });
  const bytes = Buffer.from(pdf.data, "base64");
  await writeFile(new URL("../public/resume.pdf", import.meta.url), bytes);
  const pages = bytes.toString("latin1").match(/\/Type\s*\/Page\b(?!s)/g)?.length;
  console.log(`public/resume.pdf, ${pages} page${pages === 1 ? "" : "s"}, ${Math.round(bytes.length / 1024)} KB`);
});
