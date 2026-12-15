// A deck in two languages: a second page (/es/) with its own slides, its own
// <html lang>, and a presenter that follows the page that opened it.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { slideCount, startHarness, waitReady, type Harness } from "./helpers/deck.ts";

let h: Harness;
before(async () => { h = await startHarness(); });
after(async () => { await h.stop(); });

const lang = (page: import("playwright").Page) => page.evaluate(() => document.documentElement.lang);

test("each deck page carries its own lang and slides", async () => {
  const en = await h.open({ width: 1920, height: 1080 });
  const es = await h.open({ width: 1920, height: 1080, path: "/es/" });
  assert.equal(await lang(en), "en");
  assert.equal(await lang(es), "es");
  assert.ok((await slideCount(es)) > 0);
  assert.match(await es.title(), /suraido/);
  assert.ok(await es.getByText("Escribir con componentes").count());
  await en.close();
  await es.close();
});

/** A deck page in its own context, so a presenter page can join it on the sync channel. */
async function openShared(hash: string) {
  const context = await h.browser.newContext({ viewport: { width: 1920, height: 1080 } });
  await context.route("**/*", (route) =>
    route.request().url().startsWith(h.origin) ? route.continue() : route.abort(),
  );
  const deck = await context.newPage();
  await deck.goto(`${h.origin}/es/${hash}`, { waitUntil: "domcontentloaded" });
  await waitReady(deck);
  return { context, deck };
}

/** Open the presenter the way the deck does (P key), and return the URL it would load. */
async function presenterUrl(page: import("playwright").Page): Promise<string> {
  await page.evaluate(() => {
    (window as any).__opened = "";
    window.open = ((url: string | URL) => { (window as any).__opened = String(url); return null; }) as typeof window.open;
  });
  await page.keyboard.press("p");
  return page.evaluate(() => (window as any).__opened);
}

test("the presenter follows the deck page that opened it", async () => {
  const { context, deck: es } = await openShared("#3");
  const url = new URL(await presenterUrl(es));
  assert.equal(url.pathname, "/presenter/");
  assert.equal(url.searchParams.get("deck"), "/es/");
  assert.equal(url.hash, "#3");

  const presenter = await context.newPage();
  await presenter.goto(url.href);
  await presenter.waitForFunction(() => document.querySelector<HTMLIFrameElement>("[data-current]")?.src.includes("/es/?preview#3"));
  await context.close();
});

test("the presenter ignores a deck on another origin", async () => {
  const { context } = await openShared("#1");
  const presenter = await context.newPage();
  await presenter.goto(`${h.origin}/presenter/?deck=${encodeURIComponent("https://example.com/")}`);
  await presenter.waitForFunction(() => !!document.querySelector<HTMLIFrameElement>("[data-current]")?.src);
  const src = await presenter.evaluate(() => document.querySelector<HTMLIFrameElement>("[data-current]")!.src);
  assert.ok(src.startsWith(`${h.origin}/?preview`), src);
  await context.close();
});

test("the command palette switches language on the same slide", async () => {
  const page = await h.open({ width: 1920, height: 1080, slide: 4 });
  const langs = await page.evaluate(() => window.__suraidoDeck!.languages());
  assert.deepEqual(langs, [
    { code: "en", name: "English", current: true },
    { code: "es", name: "Español", current: false },
  ]);

  await page.keyboard.press("Control+k");
  await page.locator(".deck-cmdk__input").fill("español");
  await page.keyboard.press("Enter");
  await page.waitForURL(`${h.origin}/es/#4`);
  await waitReady(page);
  assert.equal(await lang(page), "es");
  await page.close();
});
