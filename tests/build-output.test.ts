// What actually ships: only the fonts the deck selected, and a theme that
// carries the dual-mode contract. Pure build-output assertions, no browser.
import assert from "node:assert/strict";
import { test } from "node:test";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DIST } from "./helpers/deck.ts";

const REPO = join(import.meta.dirname, "..");

const assets = readdirSync(join(DIST, "_astro"));
const woff2 = assets.filter((f) => f.endsWith(".woff2"));
const css = assets.filter((f) => f.endsWith(".css")).map((f) => readFileSync(join(DIST, "_astro", f), "utf8")).join("\n");

// The demo config selects geist + geist-mono + fraunces.
const shipped = (family: string) => woff2.some((f) => f.startsWith(`${family}-`));

test("ships the fonts the deck selected", () => {
  assert.equal(shipped("geist"), true);
  assert.equal(shipped("geist-mono"), true);
  assert.equal(shipped("fraunces"), true);
});

test("does NOT ship bundled fonts the deck did not select", () => {
  // The whole point of the on-demand font registry: unselected families must
  // leave no woff2 behind, even though suraido depends on them.
  assert.equal(shipped("inter"), false);
  assert.equal(shipped("jetbrains-mono"), false);
});

test("the injected theme carries the dual-mode contract", () => {
  assert.ok(css.includes("--deck-supports-toggle"));
  assert.ok(css.includes("#101010")); // the dark background
  assert.match(css, /\[data-theme=["']?light["']?\]/); // quotes get minified away
});

test("the display font resolves to the serif slot", () => {
  assert.ok(css.includes("--deck-font-display"));
  assert.ok(css.includes("Fraunces Variable"));
});

test("cascade order puts Tailwind utilities above framework components", () => {
  // Utilities must beat deck-* classes, or `class="deck-title text-6xl"` would
  // silently ignore the utility. Order is declared up front so it never depends
  // on import order: components < suraido < slides < utilities < unlayered.
  const css = readFileSync(join(REPO, "packages/suraido/styles/global.css"), "utf8");
  const decl = css.match(/@layer\s+([^;]+);/)?.[1] ?? "";
  const at = (name: string) => decl.split(",").findIndex((l) => l.trim() === name);
  assert.ok(at("suraido") > at("base")); // beats preflight
  assert.ok(at("utilities") > at("suraido")); // utilities win
  assert.ok(at("slides") > at("suraido")); // a deck's own slide styles win
  assert.ok(at("utilities") > at("slides"));
});
