// Opens a hidden Chrome, hands over one page to work with, and always closes it again.
import { spawn } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const chrome = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

export async function withPage(work) {
  const profile = await mkdtemp(join(tmpdir(), "site-chrome-"));
  const browser = spawn(chrome, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });
  try {
    const port = await new Promise((found, failed) => {
      let log = "";
      browser.on("error", failed);
      browser.on("exit", () => failed(new Error("Chrome closed before it was ready.")));
      browser.stderr.on("data", (d) => { log += d; const m = log.match(/ws:\/\/127\.0\.0\.1:(\d+)\//); if (m) found(m[1]); });
    });
    const [tab] = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).filter((t) => t.type === "page");
    const socket = new WebSocket(tab.webSocketDebuggerUrl);
    await new Promise((open, failed) => { socket.onopen = open; socket.onerror = failed; });

    let id = 0;
    const waiting = new Map(), events = new Map();
    socket.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { const w = waiting.get(m.id); waiting.delete(m.id); if (m.error) w.failed(new Error(m.error.message)); else w.done(m.result); }
      else events.get(m.method)?.(m.params);
    };
    const send = (method, params = {}) => new Promise((done, failed) => { waiting.set(++id, { done, failed }); socket.send(JSON.stringify({ id, method, params })); });
    const run = async (expression) => {
      const { result, exceptionDetails } = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
      if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text);
      return result.value;
    };
    await send("Page.enable");
    const open = async (url) => {
      const loaded = new Promise((done) => events.set("Page.loadEventFired", done));
      const { errorText } = await send("Page.navigate", { url });
      if (errorText) throw new Error(`Couldn't open ${url} (${errorText}). Is the site running?`);
      await Promise.race([loaded, new Promise((r) => setTimeout(r, 15000))]);
      await run("document.fonts.ready.then(() => true)");
    };
    const result = await work({ send, run, open });
    socket.close();
    return result;
  } finally {
    const closed = new Promise((done) => browser.exitCode === null ? browser.once("exit", done) : done());
    browser.kill();
    await closed;
    await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}
