# AGENTS.md — suraido

## What it is
suraido (スライド, "slide") is a slide framework on Astro. Slides are Astro components, the deck
is one static page with a small client runtime (letterbox scaling, navigation, fragments, overview,
command palette, native-resolution portals, presenter view) and exports to PDF.

## Repo
pnpm workspace.
- `packages/suraido`, published as `suraido`. Astro integration, components, `DeckLayout`/`Deck`,
  runtime, presenter, themes, `suraido/react` islands.
- `packages/create-suraido`, the `pnpm create suraido` scaffolder. Its starters live in
  `templates/` (`base` plus one folder per template).
- `apps/demo`, a suraido deck about suraido. `pnpm dev` and `pnpm build` run it, and the tests in
  `tests/` drive its build in headless Chromium.
- `apps/web`, the Fumadocs docs site on Astro. `pnpm docs` runs it. Pages are in
  `apps/web/content/docs`.

## Decisions (agreed; change them only with the user)
- **Astro, static output only.** One page, no server.
- **`Slide` is the only slide-level component.** Covers, section dividers and the like are design
  decisions, so they live in the deck's own `src/components/` (the scaffolder ships editable copies).
- **Theme contract is `--deck-*` CSS variables on `:root`.** Built-in themes are files in
  `packages/suraido/themes/`. A dual-mode theme sets `--deck-supports-toggle: 1` and a
  `:root[data-theme="light"]` block.
- **Explicit cascade order.** Tailwind base < `deck-*` components < deck slide styles < Tailwind
  utilities < unlayered CSS. Users never need `!important`.
- **Heavy features are opt-in.** Recharts, React and Mermaid are optional peers. Bundled fonts ship
  only when selected. `math: false` drops KaTeX.
- **Docs: Fumadocs on Astro** (`apps/web`). `@fumadocs/astro` is 0.x, keep it pinned to an exact
  version. `apps/web` pins `astro` to 7.4.6 for the same reason as posuta: 7.4.7 moved to Sätteri
  0.11 while `@fumadocs/astro` 0.2.1 is on 0.10. Unpin once `@fumadocs/astro` moves.

## Plans
Plans live in `.agents/plans/` and are not tracked in git.

## Rules
- Conventional Commits, `type(scope): subject`. A commit-msg hook and CI check them.
- Releases: bump `packages/suraido` and `packages/create-suraido` to the same version, then push a
  `vX.Y.Z` tag. CI publishes both to npm and writes the release notes with git-cliff.
- Tests use `node --test` with `node:assert`. Run `pnpm test` (it builds the demo first).
- A change to a component or the runtime should keep `pnpm typecheck` and `pnpm test` green.
- Documentation prose (docs, READMEs, site copy) has no semicolons, no colons and no inline code
  with parentheses. Code, frontmatter keys and component props are exempt.
