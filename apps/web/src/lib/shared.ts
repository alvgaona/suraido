import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'suraido';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

export const gitConfig = {
  user: 'alvgaona',
  repo: 'suraido',
  branch: 'main',
};

const getDocsUrl = createGetUrl(docsRoute);

export function getPageMarkdownUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs];
  if (segments.length === 0) {
    segments.push('index.md');
  } else {
    segments[segments.length - 1] += '.md';
  }

  return { segments, url: getDocsUrl(segments, page.locale) };
}

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.webp'];

  return { segments, url: getImageUrl(segments, page.locale) };
}

export const repo = `https://github.com/${gitConfig.user}/${gitConfig.repo}`;

export const links = {
  docs: docsRoute,
  quickstart: `${docsRoute}/get-started/quickstart`,
  demo: `${repo}/tree/${gitConfig.branch}/apps/demo`,
  releases: `${repo}/releases`,
  npm: 'https://www.npmjs.com/package/suraido',
  issues: `${repo}/issues`,
};
