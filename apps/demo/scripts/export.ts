// Export the built deck to PDF: serve dist/, drive headless Chromium over each
// slide (via the single-page hash runtime), screenshot at 1920×1080, assemble
// with pdf-lib. Run `astro build` first (the `export` npm script does both).
// Pass a deck path to export another page: `pnpm export es` writes deck-es.pdf.
import { chromium } from "playwright";
import { PDFDocument } from "pdf-lib";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, resolve } from "node:path";

const dist = resolve("dist");
const deck = (process.argv[2] ?? "").replace(/^\/+|\/+$/g, "");
const outPdf = resolve(deck ? `deck-${deck.replaceAll("/", "-")}.pdf` : "deck.pdf");
const W = 1920;
const H = 1080;
const TYPES: Record<string, string> = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "text/javascript",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = createServer(async (req, res) => {
  let p = new URL(req.url!, "http://x").pathname;
  if (p === "/") p = "/index.html";
  if (p.endsWith("/")) p += "index.html";
  try {
    const body = await readFile(join(dist, p));
    res.writeHead(200, { "content-type": TYPES[extname(p)] ?? "application/octet-stream" }).end(body);
  } catch {
    res.writeHead(404).end("404");
  }
});
await new Promise<void>((done) => server.listen(0, done));
const base = `http://localhost:${(server.address() as AddressInfo).port}`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await page.goto(`${base}/${deck ? `${deck}/` : ""}#1`, { waitUntil: "networkidle" });
const count = await page.evaluate(() => document.querySelectorAll(".deck-slide").length);

const pdf = await PDFDocument.create();
for (let i = 1; i <= count; i++) {
  await page.evaluate((n) => {
    location.hash = `#${n}`;
  }, i);
  await page.waitForTimeout(500);
  const png = await page.screenshot({ clip: { x: 0, y: 0, width: W, height: H } });
  const img = await pdf.embedPng(png);
  pdf.addPage([W, H]).drawImage(img, { x: 0, y: 0, width: W, height: H });
  console.log(`slide ${i}/${count}`);
}
await writeFile(outPdf, await pdf.save());
console.log(`Exported ${count} slides → ${outPdf}`);
await browser.close();
server.closeAllConnections();
server.close();
