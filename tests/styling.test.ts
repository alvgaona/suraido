// The two sizing knobs: author CSS can restyle any component (cascade layer),
// and the design width drives the presentation scale.
import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { startHarness, type Harness } from "./helpers/deck.ts";

let h: Harness;
before(async () => { h = await startHarness(); });
after(async () => { await h.stop(); });

test("author CSS overrides framework component styles without !important", async () => {
  const page = await h.open({ width: 1920, height: 1080, slide: 3 });
  const read = () =>
    page.evaluate(() => getComputedStyle(document.querySelector(".deck-slide.is-active .deck-title")!).fontSize);

  const framework = await read();
  assert.notEqual(framework, "40px");

  // Unlayered author CSS must beat the framework's @layer suraido rules —
  // same specificity, no !important, and it does not matter that the framework
  // stylesheet is loaded first.
  await page.addStyleTag({ content: ".deck-title { font-size: 40px; }" });
  assert.equal(await read(), "40px");
  await page.close();
});

test("the design width drives the canvas and the scale", async () => {
  const page = await h.open({ width: 1920, height: 1080 });
  const geom = await page.evaluate(() => {
    const canvas = document.getElementById("deck-canvas")!;
    return {
      cssVar: getComputedStyle(document.documentElement).getPropertyValue("--deck-width").trim(),
      // offsetWidth is the pre-transform design width; the rect is post-scale.
      design: canvas.offsetWidth,
      rendered: Math.round(canvas.getBoundingClientRect().width),
      viewport: window.innerWidth,
    };
  });
  // CSS and the runtime agree on one design width…
  assert.equal(geom.cssVar, `${geom.design}px`);
  // …and whatever it is, the deck still fills the browser (scale = vw / width).
  assert.ok(Math.abs(geom.rendered - geom.viewport) <= 1);
  await page.close();
});
