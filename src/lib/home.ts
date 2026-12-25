/* What the home page's strip map shows: posts, career and projects, each item a stop.
   The facts live in about.ts and the posts collection. */
import type { ImageMetadata } from 'astro';
import { projects, seasons, type Project, type Season } from './about';
import { getPosts, postHref } from './posts';
import { formatDay, isoDay } from './format';

/** live: open, links somewhere. planned: drawn but not yet open (a post still being written). */
export type StopKind = 'live' | 'planned';

export type Stop = {
  name: string;
  href?: string;
  note: string;
  /** A date or years, printed small beside the stop. */
  when?: string;
  /** A picture of what's there. */
  still?: ImageMetadata;
  kind: StopKind;
};

const NEXT_POST: Stop = { name: 'Next post', note: 'Under construction.', kind: 'planned' };

const seasonStop = (s: Season): Stop => ({
  name: s.club,
  ...(s.href ? { href: s.href } : {}),
  note: s.pos,
  when: s.years,
  kind: 'live',
});

const projectStop = (p: Project): Stop => ({
  name: p.name,
  href: p.href,
  note: p.blurb,
  ...(p.group === 'personal' ? { when: 'Personal' } : {}),
  kind: 'live',
});

export const getHome = async () => {
  const posts = await getPosts();
  // Oldest first, so the line runs down to today.
  const career: Season[] = seasons.toReversed();
  return {
    /** Newest first, then the one being written. */
    posts: [
      ...posts.map((post): Stop => ({
        name: post.data.title,
        href: postHref(post),
        note: post.data.description,
        when: post.data.draft ? 'Draft' : formatDay(isoDay(post.data.date)),
        ...(post.data.still ? { still: post.data.still } : {}),
        kind: 'live',
      })),
      NEXT_POST,
    ],
    career: career.filter((s) => !s.alongside).map(seasonStop),
    /** The role held alongside the last job: the interchange, where the projects begin. */
    interchange: career.filter((s) => s.alongside).map(seasonStop),
    projects: projects.filter((p) => p.group === 'transitmatters').map(projectStop),
    personal: projects.filter((p) => p.group === 'personal').map(projectStop),
  };
};
export type Home = Awaited<ReturnType<typeof getHome>>;
