// `npm create suraido` must produce a complete, buildable deck for every
// template — base files + the template's own config and slides.
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const CLI = resolve(import.meta.dirname, "../packages/create-suraido/index.js");
const TEMPLATES = ["default", "branding", "pitch", "marketing"] as const;
const BASE_FILES = [
  "package.json",
  "astro.config.mjs",
  "tsconfig.json",
  ".gitignore",
  "src/pages/index.astro",
  // Whole-slide components belong to the deck, not the framework — every
  // scaffold must ship its own copies for the author to edit.
  "src/components/Cover.astro",
  "src/components/Section.astro",
  "src/components/Statement.astro",
  "src/styles/slides.css",
];

const workdir = mkdtempSync(join(tmpdir(), "suraido-scaffold-"));
after(() => rmSync(workdir, { recursive: true, force: true }));

function scaffold(template: string, name: string) {
  const result = spawnSync("node", [CLI, name, "--template", template, "--no-install", "--no-git"], {
    cwd: workdir,
    encoding: "utf8",
  });
  return { ...result, dir: join(workdir, name) };
}

for (const template of TEMPLATES) {
  test(`scaffolds a complete deck — ${template}`, () => {
    const name = `deck-${template}`;
    const { status, dir, stderr } = scaffold(template, name);
    assert.equal(status, 0, stderr);

    for (const file of BASE_FILES) {
      assert.equal(existsSync(join(dir, file)), true, `${template}: missing ${file}`);
    }
    // _gitignore is renamed on the way out — it must not survive.
    assert.equal(existsSync(join(dir, "_gitignore")), false);

    const slides = readdirSync(join(dir, "src/slides")).filter((f) => f.endsWith(".astro"));
    assert.ok(slides.length > 0);

    // The project is named after the target directory.
    assert.equal(JSON.parse(readFileSync(join(dir, "package.json"), "utf8")).name, name);
  });
}

test("rejects an unknown template", () => {
  const { status } = scaffold("nope", "deck-nope");
  assert.notEqual(status, 0);
});
