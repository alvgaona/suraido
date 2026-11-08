import Link from 'fumadocs-core/link';
import {
  CodeBlock,
  CodeBlockTab,
  CodeBlockTabs,
  CodeBlockTabsList,
  CodeBlockTabsTrigger,
  Pre,
} from 'fumadocs-ui/components/codeblock';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { ArrowRight } from 'lucide-react';
import type { ReactNode } from 'react';
import { Provider, type ProviderProps } from '@/components/provider';
import { GitHubIcon, repo, tabs, TopTabs } from '@/components/top-bar';
import { docsRoute } from '@/lib/shared';
import { Logo } from '@/components/logo';

const install = [
  { pm: 'pnpm', cmd: 'pnpm create suraido my-deck' },
  { pm: 'npm', cmd: 'npm create suraido@latest my-deck' },
  { pm: 'yarn', cmd: 'yarn create suraido my-deck' },
  { pm: 'bun', cmd: 'bun create suraido my-deck' },
];

const features: { title: string; text: string; chips: string[] }[] = [
  {
    title: 'Slides as components.',
    text: 'One Astro file per slide, collected in filename order. No central list to keep in sync.',
    chips: ['src/slides/', '<Slide>', '<Deck>'],
  },
  {
    title: 'One page, one runtime.',
    text: 'The deck runs as a single static page. Letterbox scaling, deep links and fragments.',
    chips: ['#3', '<Steps>', '1920 px'],
  },
  {
    title: 'Present like a pro.',
    text: 'Overview grid, presenter view with notes and timer, and a command palette for every action.',
    chips: ['O', 'P', '⌘K'],
  },
  {
    title: 'Native-resolution portals.',
    text: 'Embed live sites and demos at their real size inside a scaled slide.',
    chips: ['<Portal>', 'iframe'],
  },
  {
    title: 'Maths and theorems.',
    text: 'KaTeX at build time, and amsthm-style environments that number themselves.',
    chips: ['<Math>', '<Theorem>', '<Proof>'],
  },
  {
    title: 'Charts and diagrams.',
    text: 'Recharts islands and Mermaid diagrams, opt-in and themed from the deck palette.',
    chips: ['<BarChart>', '<Mermaid>', '.mmd'],
  },
  {
    title: 'Themes, dark and light.',
    text: 'Five built-in themes, or your own CSS file on the --deck-* variables. One deck can carry both modes.',
    chips: ['midnight', 'pitch', '--deck-*', 'T'],
  },
  {
    title: 'Your CSS wins.',
    text: 'An explicit cascade order, so Tailwind utilities and plain CSS beat the framework without !important.',
    chips: ['@layer', 'tailwind', 'deck-*'],
  },
  {
    title: 'PDF export.',
    text: 'Every slide rendered by headless Chromium and assembled into one PDF.',
    chips: ['deck.pdf', 'playwright'],
  },
];

/** A section label marked with the same small square as the current tab. */
function Heading({ children }: { children: ReactNode }) {
  return (
    <h2 className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
      <span className="size-1.5 bg-fd-foreground" />
      {children}
    </h2>
  );
}

/** Print crop marks: a short corner in each corner of the parent. */
function CropMarks() {
  const corner = 'absolute size-4 border-fd-muted-foreground/50';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-4">
      <span className={`${corner} start-0 top-0 border-s border-t`} />
      <span className={`${corner} end-0 top-0 border-e border-t`} />
      <span className={`${corner} start-0 bottom-0 border-s border-b`} />
      <span className={`${corner} end-0 bottom-0 border-e border-b`} />
    </div>
  );
}

function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="bg-fd-muted px-1.5 py-0.5 font-mono text-[0.6875rem] text-fd-muted-foreground">
      {children}
    </span>
  );
}

/** The home page: a fixed panel with the name and links, and the README beside it. */
export function Readme(props: ProviderProps) {
  return (
    <Provider {...props}>
      <div className="flex min-h-dvh flex-col lg:flex-row">
        <aside className="relative flex flex-col justify-between gap-12 overflow-hidden border-b p-6 lg:sticky lg:top-0 lg:h-dvh lg:w-[40%] lg:border-e lg:border-b-0 lg:p-9">
          <CropMarks />
          {/* a faint 16:9 frame, the shape every slide starts from */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute end-[12%] top-[11%] hidden aspect-video w-[40%] border border-fd-border lg:block"
          >
            <span className="absolute -bottom-6 start-0 font-mono text-[0.6875rem] text-fd-muted-foreground/70">
              16:9 · 1920 × 1080 px
            </span>
          </div>
          <Link href="/" className="relative" aria-label="suraido home">
            <Logo className="text-lg" />
          </Link>
          <div className="relative flex flex-col gap-8">
            <p className="font-mono text-xs uppercase tracking-wider text-fd-muted-foreground">
              スライド · suraido · slide
            </p>
            <h1 className="max-w-md text-4xl leading-tight tracking-tight lg:text-5xl">
              A slide framework on Astro
            </h1>
            <div className="flex gap-3">
              <Link
                href={docsRoute}
                className="inline-flex items-center gap-2 bg-fd-foreground px-5 py-2.5 text-fd-background hover:opacity-90"
              >
                Get Started <ArrowRight className="size-4" />
              </Link>
              <Link href={repo} className="inline-flex items-center gap-2 border px-5 py-2.5 hover:bg-fd-accent">
                <GitHubIcon className="size-4" /> GitHub
              </Link>
            </div>
          </div>
          <div className="relative flex items-center justify-between font-mono text-xs text-fd-muted-foreground">
            <div className="flex gap-3">
              {tabs.slice(1).map((tab, i) => (
                <span key={tab.text} className="flex gap-3">
                  {i > 0 && <span>/</span>}
                  <Link href={tab.url} className="hover:text-fd-foreground">
                    {tab.text}
                  </Link>
                </span>
              ))}
            </div>
            <ThemeSwitch className="rounded-none border-0 p-0 *:rounded-none *:p-1.25" />
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-11 border-b bg-fd-background max-md:hidden">
            <TopTabs />
          </header>
          <div className="flex flex-col gap-10 p-6 lg:p-10">
            <section className="flex flex-col gap-6">
              <Heading>Readme</Heading>
              <p className="text-lg text-fd-muted-foreground">
                Author slides as <span className="text-fd-foreground">Astro components</span>, present them as a{' '}
                <span className="text-fd-foreground">single static page</span> with a presenter view, and export the
                deck to <span className="text-fd-foreground">PDF</span>.
              </p>
              <CodeBlockTabs defaultValue={install[0].pm} className="my-0">
                <CodeBlockTabsList>
                  {install.map(({ pm }) => (
                    <CodeBlockTabsTrigger key={pm} value={pm}>
                      {pm}
                    </CodeBlockTabsTrigger>
                  ))}
                </CodeBlockTabsList>
                {install.map(({ pm, cmd }) => (
                  <CodeBlockTab key={pm} value={pm}>
                    <CodeBlock>
                      <Pre>
                        <code>
                          <span className="line">{cmd}</span>
                        </code>
                      </Pre>
                    </CodeBlock>
                  </CodeBlockTab>
                ))}
              </CodeBlockTabs>
            </section>

            <section className="flex flex-col gap-6">
              <Heading>Features</Heading>
              <div className="grid gap-px border bg-fd-border sm:grid-cols-2 xl:grid-cols-3">
                {features.map((f, i) => (
                  <div key={f.title} className="flex flex-col gap-2 bg-fd-background p-6">
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="font-medium">{f.title}</h3>
                      <span className="font-mono text-xs text-fd-muted-foreground">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <p className="text-sm text-fd-muted-foreground">{f.text}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                      {f.chips.map((c) => (
                        <Chip key={c}>{c}</Chip>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        </main>
      </div>
    </Provider>
  );
}
