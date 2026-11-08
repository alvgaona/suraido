import { SearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { ThemeSwitch } from 'fumadocs-ui/layouts/shared/slots/theme-switch';
import { ArrowRight, Menu } from 'lucide-react';
import type { ComponentProps } from 'react';
import { Logo } from '@/components/logo';
import { Provider, type ProviderProps } from '@/components/provider';
import { links, repo } from '@/lib/shared';

const nav = [
  { text: 'docs', url: links.docs },
  { text: 'templates', url: '/#templates' },
  { text: 'demo', url: links.demo },
  { text: 'changelog', url: links.releases },
];

/** The announcement bar and the sticky top navigation of the marketing pages. */
export function SiteHeader(props: ProviderProps) {
  return (
    <Provider {...props}>
      <a
        href={links.quickstart}
        className="inverse group flex h-10 items-center justify-center gap-2 px-4 text-center text-[13px]"
      >
        <span className="font-mono text-racing">v0.1</span>
        <span className="truncate">Command palette, portals, presenter view and PDF export</span>
        <ArrowRight className="size-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
      </a>
      <HeaderBar pathname={props.pathname} />
    </Provider>
  );
}

/** The sticky top navigation, shared by the home page and the docs. Needs a Provider above it. */
export function HeaderBar({ pathname }: { pathname: string }) {
  return (
    <header className="sticky top-0 z-40 border-b bg-fd-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-8 px-4 md:px-6">
        {/* logo and menu share a text baseline */}
        <div className="flex items-baseline gap-8">
          <a href="/" aria-label="suraido home" className="flex items-baseline">
            <Logo className="text-lg" />
          </a>
          <nav className="flex items-baseline gap-1 max-md:hidden">
            {nav.map((item) => (
              <a
                key={item.text}
                href={item.url}
                data-active={item.url.startsWith('/docs') && pathname.startsWith('/docs')}
                className="btn btn-sm btn-ghost data-[active=true]:text-fd-foreground"
              >
                {item.text}
              </a>
            ))}
          </nav>
        </div>
        <div className="ms-auto flex items-center gap-2">
          <SearchTrigger hideIfDisabled className="rounded-md p-2 text-fd-muted-foreground hover:text-fd-foreground" />
          <ThemeSwitch className="max-sm:hidden" />
          <a href={repo} className="btn btn-sm btn-outline max-sm:hidden">
            <GitHubIcon className="size-3.5" /> github
          </a>
          <a href={links.quickstart} className="btn btn-sm btn-primary">
            get started
          </a>
          <details className="relative md:hidden">
            <summary className="list-none rounded-md p-2 text-fd-muted-foreground [&::-webkit-details-marker]:hidden" aria-label="Menu">
              <Menu className="size-4" />
            </summary>
            <div className="absolute end-0 top-full mt-2 flex w-48 flex-col rounded-md border bg-fd-popover p-1 shadow-lg">
              {nav.map((item) => (
                <a key={item.text} href={item.url} className="btn btn-ghost justify-start">
                  {item.text}
                </a>
              ))}
              <a href={repo} className="btn btn-ghost justify-start">
                github
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function GitHubIcon(props: ComponentProps<'svg'>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2 0 1.9 1.2 1.9 1.2 1 1.8 2.8 1.3 3.5 1 0-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8 0 3.2.9.8 1.3 1.9 1.3 3.2 0 4.6-2.8 5.6-5.5 5.9.5.4.9 1.1.9 2.3v3.3c0 .3.1.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}
