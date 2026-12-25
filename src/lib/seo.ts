/* Site-wide SEO and link-preview settings. */
import { contact, profile } from './about';

/** The site's name: browser tabs, link previews and the masthead. */
export const SITE_NAME = 'Seth Was Here';
export const AUTHOR = profile.name;
export const DEFAULT_DESCRIPTION =
  'Seth Kaplan: software engineer and TransitMatters co-lead in Greater Boston. Posts and charts about the T.';

export type ShareImage = { src: string; width: number; height: number; alt: string };

/** The home page's strip map, used for every page that has no image of its own: a static
    1200×630 screenshot of the home page (a 1560×819 window of the production build, scaled down). Retake it when the
    home page changes. */
export const DEFAULT_IMAGE: ShareImage = {
  src: '/og/home.png',
  width: 1200,
  height: 630,
  alt: "Seth Kaplan's home page: his photo and name, with a green line arriving from his career, a blue line of projects, and a red line leading out to his posts.",
};

/** A post's share image: its own `image` if it has one, else the one drawn at build time
    (see src/pages/og/posts/[id].png.ts). */
export const postImage = (id: string, title: string, image?: string): ShareImage => ({
  src: image ?? `/og/posts/${id}.png`,
  width: 1200,
  height: 630,
  alt: title,
});

const SAME_AS = contact.filter((c) => c.href.startsWith('https://')).map((c) => c.href);

export const personLd = (site: URL | undefined): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: site?.href,
  image: site ? new URL(profile.photo, site).href : undefined,
  jobTitle: 'Software engineer',
  homeLocation: { '@type': 'Place', name: profile.home },
  memberOf: { '@type': 'Organization', name: 'TransitMatters', url: 'https://transitmatters.org' },
  sameAs: SAME_AS,
});

export const postLd = (
  site: URL | undefined,
  post: { title: string; description: string; date: Date; path: string; image: string },
): Record<string, unknown> => ({
  '@context': 'https://schema.org',
  '@type': 'BlogPosting',
  headline: post.title,
  description: post.description,
  datePublished: post.date.toISOString().slice(0, 10),
  url: site ? new URL(post.path, site).href : undefined,
  image: site ? new URL(post.image, site).href : undefined,
  author: { '@type': 'Person', name: profile.name, url: site?.href },
});
