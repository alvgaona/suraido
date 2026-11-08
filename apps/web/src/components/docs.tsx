import { type SerializedPageTree, useFumadocsLoader } from 'fumadocs-core/source/client';
import type * as PageTree from 'fumadocs-core/page-tree';
import { findNeighbour, findPath } from 'fumadocs-core/page-tree';
import { AnchorProvider, TOCItem, type TOCItemType } from 'fumadocs-core/toc';
import { FullSearchTrigger } from 'fumadocs-ui/layouts/shared/slots/search-trigger';
import { MarkdownCopyButton, ViewOptionsPopover } from 'fumadocs-ui/layouts/docs/page';
import { ArrowLeft, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown } from 'lucide-react';
import { Fragment } from 'react';
import { Provider, type ProviderProps } from '@/components/provider';
import { HeaderBar } from '@/components/site-header';
import { links } from '@/lib/shared';

export interface DocsProps extends ProviderProps {
  tree: SerializedPageTree;
  title: string;
  description?: string;
  toc: TOCItemType[];
  markdownUrl: string;
  githubUrl: string;
}

const two = (n: number) => String(n).padStart(2, '0');
const label = 'font-mono text-[11px] uppercase tracking-[0.2em] text-fd-muted-foreground';
const sticky = 'sticky top-16 h-[calc(100dvh-4rem)] overflow-y-auto';

/**
 * The docs shell. A file explorer on the left, a framed page in the middle with numbered
 * sections, and a numbered outline on the right. The content is passed as children.
 */
export function Docs({ tree, title, description, toc, markdownUrl, githubUrl, children, ...props }: DocsProps) {
  const { tree: root } = useFumadocsLoader({ tree });
  // built pages end in a slash, page tree urls do not
  const pathname = props.pathname.replace(/(.)\/$/, '$1');
  const current = (node: PageTree.Node) => node.type === 'page' && node.url === pathname;
  const path = findPath(root.children, current) ?? [];
  const folder = path.find((n): n is PageTree.Folder => n.type === 'folder');
  const section = folder ? root.children.filter((n) => n.type === 'folder').indexOf(folder) + 1 : 0;
  const { previous, next } = findNeighbour(root, pathname);

  return (
    <Provider {...props}>
      <HeaderBar pathname={pathname} />
      <AnchorProvider toc={toc}>
        <div className="mx-auto grid w-full max-w-7xl flex-1 border-x lg:grid-cols-[256px_minmax(0,1fr)] xl:grid-cols-[256px_minmax(0,1fr)_232px]">
          <aside className={`${sticky} border-e max-lg:hidden`}>
            <Explorer root={root} pathname={pathname} />
          </aside>

          <main className="min-w-0">
            <details key={pathname} className="group border-b lg:hidden">
              <summary className="flex h-12 cursor-pointer list-none items-center gap-3 px-4 font-mono text-[13px] [&::-webkit-details-marker]:hidden">
                <span className="text-fd-muted-foreground">menu</span>
                <span className="truncate">{title}</span>
                <ChevronDown className="ms-auto size-4 text-fd-muted-foreground transition-transform group-open:rotate-180" />
              </summary>
              <div className="border-t">
                <Explorer root={root} pathname={pathname} />
              </div>
            </details>

            <header className="relative overflow-hidden border-b">
              <div
                aria-hidden="true"
                className="dot-grid pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_right,black,transparent_75%)]"
              />
              <div className="relative flex flex-col gap-5 px-5 pt-12 pb-10 md:px-12 md:pt-16">
                <p className={`${label} flex flex-wrap items-center gap-x-2`}>
                  <span className="size-1.5 bg-racing" />
                  {section > 0 && <span>{two(section)}</span>}
                  {section > 0 && <span>·</span>}
                  <span>{folder?.name ?? 'docs'}</span>
                </p>
                <h1 className="display text-4xl md:text-[3.25rem]">{title}</h1>
                {description && <p className="max-w-2xl text-lg text-fd-muted-foreground">{description}</p>}
                <div className="flex flex-wrap items-center gap-2 pt-1 [&_button]:rounded-[4px] [&_button]:font-mono [&_button]:lowercase">
                  <MarkdownCopyButton markdownUrl={markdownUrl} />
                  <ViewOptionsPopover markdownUrl={markdownUrl} githubUrl={githubUrl} />
                </div>
              </div>
            </header>

            <article className="relative px-5 py-12 md:px-12">
              <div aria-hidden="true" className="ticks pointer-events-none absolute inset-x-0 top-0 h-2" />
              {children}
            </article>

            <nav className="relative grid border-t sm:grid-cols-2" aria-label="Pages">
              <div aria-hidden="true" className="ticks pointer-events-none absolute inset-x-0 top-0 h-2" />
              {previous ? (
                <a href={previous.url} className="group flex flex-col gap-2 border-b p-6 hover:bg-fd-card sm:border-e sm:border-b-0 md:p-8">
                  <span className={`${label} flex items-center gap-2`}>
                    <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> previous
                  </span>
                  <span className="font-mono text-lg">{previous.name}</span>
                </a>
              ) : (
                <span className="max-sm:hidden sm:border-e" />
              )}
              {next && (
                <a href={next.url} className="group flex flex-col items-end gap-2 p-6 text-end hover:bg-fd-card md:p-8">
                  <span className={`${label} flex items-center gap-2`}>
                    next <ArrowRight className="size-3.5 text-racing transition-transform group-hover:translate-x-0.5" />
                  </span>
                  <span className="font-mono text-lg">{next.name}</span>
                </a>
              )}
            </nav>
          </main>

          <aside className={`${sticky} border-s max-xl:hidden`}>
            <Outline toc={toc} githubUrl={githubUrl} />
          </aside>
        </div>
      </AnchorProvider>
    </Provider>
  );
}

/** The page tree as a file explorer. Sections are numbered, the open page is a solid red row. */
function Explorer({ root, pathname }: { root: PageTree.Root; pathname: string }) {
  let section = 0;
  const row = (item: PageTree.Item, nested: boolean) => {
    const active = item.url === pathname;
    return (
      <a
        key={item.url}
        href={item.url}
        aria-current={active ? 'page' : undefined}
        className={`flex items-center gap-2 py-1.5 pe-4 font-mono text-[13px] transition-colors ${nested ? 'ps-12' : 'ps-6'} ${
          active ? 'bg-racing text-white' : 'text-fd-muted-foreground hover:bg-fd-card hover:text-fd-foreground'
        }`}
      >
        {item.name}
      </a>
    );
  };

  return (
    <div className="flex min-h-full flex-col">
      <div className="flex items-center justify-between px-6 pt-5 pb-3">
        <span className={label}>docs</span>
        <span className="rounded-sm border px-1.5 font-mono text-[11px] text-fd-muted-foreground">v0.1</span>
      </div>
      <div className="px-6 pb-4">
        <FullSearchTrigger hideIfDisabled className="w-full rounded-[4px] bg-fd-card font-mono text-[13px]" />
      </div>
      <nav className="flex flex-col pb-6">
        {root.children.map((node, i) => {
          if (node.type === 'page') return row(node, false);
          if (node.type === 'separator') return <p key={i} className={`${label} px-6 pt-5 pb-2`}>{node.name}</p>;
          section += 1;
          return (
            <Fragment key={i}>
              <p className="flex items-center gap-3 border-t px-6 pt-4 pb-2 font-mono text-xs uppercase tracking-[0.15em]">
                <span className="text-fd-primary">{two(section)}</span>
                {node.name}
              </p>
              <div className="flex flex-col pb-3">
                {node.index && row(node.index, true)}
                {node.children.map((child, j) =>
                  child.type === 'page' ? row(child, true) : child.type === 'folder' && child.index ? row(child.index, true) : <Fragment key={j} />,
                )}
              </div>
            </Fragment>
          );
        })}
      </nav>
      <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 border-t px-6 py-4 font-mono text-xs text-fd-muted-foreground">
        {[
          ['demo', links.demo],
          ['changelog', links.releases],
          ['npm', links.npm],
        ].map(([text, url]) => (
          <a key={text} href={url} className="inline-flex items-center gap-0.5 hover:text-fd-foreground">
            {text} <ArrowUpRight className="size-3" />
          </a>
        ))}
      </div>
    </div>
  );
}

/** The page outline. Second-level headings carry the same numbers as the sections in the page. */
function Outline({ toc, githubUrl }: { toc: TOCItemType[]; githubUrl: string }) {
  let n = 0;
  return (
    <div className="flex min-h-full flex-col px-5 pt-5 pb-6">
      <p className={`${label} pb-4`}>on this page</p>
      {toc.length === 0 && <p className="font-mono text-xs text-fd-muted-foreground">no sections</p>}
      <div className="flex flex-col border-s">
        {toc.map((item) => {
          const top = item.depth <= 2;
          if (top) n += 1;
          return (
            <TOCItem
              key={item.url}
              href={item.url}
              className={`-ms-px flex gap-2.5 border-s py-1.5 text-[13px] text-fd-muted-foreground transition-colors hover:text-fd-foreground data-[active=true]:border-racing data-[active=true]:text-fd-foreground ${top ? 'ps-3' : 'ps-9'}`}
            >
              {top && <span className="font-mono text-[11px] leading-5 text-fd-primary">{two(n)}</span>}
              <span>{item.title}</span>
            </TOCItem>
          );
        })}
      </div>
      <div className="mt-8 flex flex-col gap-2 border-t pt-4 font-mono text-xs text-fd-muted-foreground">
        <a href={githubUrl} className="inline-flex items-center gap-1 hover:text-fd-foreground">
          edit this page <ArrowUpRight className="size-3" />
        </a>
        <a href="#" className="inline-flex items-center gap-1 hover:text-fd-foreground">
          back to top <ArrowUp className="size-3" />
        </a>
      </div>
    </div>
  );
}
