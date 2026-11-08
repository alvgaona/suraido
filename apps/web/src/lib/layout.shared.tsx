import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';
import { links, repo } from './shared';
import { Logo } from '@/components/logo';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: { title: <Logo className="text-sm" /> },
    links: [
      { text: 'Demo', url: links.demo, external: true },
      { text: 'Changelog', url: links.releases, external: true },
      { text: 'npm', url: links.npm, external: true },
    ],
    githubUrl: repo,
  };
}
