/* The home page as a strip map: posts, projects and career are lines, each item a stop.
   The facts live in about.ts and the posts collection. */
import { projects, seasons, type Season } from './about';
import { getPosts, postHref } from './posts';
import { formatDay, isoDay } from './format';

/** The T's line colors, used only for lines and stops (see PRODUCT.md, Brand Commitments). */
export const LINE_COLORS = {
  red: '#DA291C',
  orange: '#ED8B00',
  green: '#00843D',
  blue: '#003DA5',
} as const;
export type LineColor = keyof typeof LINE_COLORS;

/** live: open, links somewhere. planned: drawn but not yet open (a post still being written). */
export type StopKind = 'live' | 'planned';

export type Stop = {
  name: string;
  /** Shorter name for tight labels (door-strip diagonals). */
  short: string;
  href?: string;
  note: string;
  /** A date or years, printed small beside the stop. */
  when?: string;
  kind: StopKind;
};

export type LineId = 'career' | 'posts' | 'projects';

/** A branch off the end of a line: its own stops, split off in `at` while the main line runs on to `until`. */
export type Branch = { at: string; until?: string; stops: Stop[] };

export type StripLine = {
  id: LineId;
  name: string;
  color: LineColor;
  stops: Stop[];
  branch?: Branch;
};

/** "2020–26" -> { from: "2020", to: "2026" }; "2021–" -> { from: "2021" }. */
const span = (years: string): { from: string; to?: string } => {
  const [from = years, to = ''] = years.split('–');
  if (!to) return { from };
  return { from, to: to.length === 2 ? `${from.slice(0, 2)}${to}` : to };
};

export const getLines = async (): Promise<StripLine[]> => {
  const posts = await getPosts();
  const postStops: Stop[] = posts.map((post) => ({
    name: post.data.title,
    short: post.data.shortTitle ?? post.data.title,
    href: postHref(post),
    note: post.data.description,
    when: post.data.draft ? 'Draft' : formatDay(isoDay(post.data.date)),
    kind: 'live',
  }));
    const projectStops: Stop[] = projects.map((p) => ({
    name: p.name,
    short: p.name,
    href: p.href,
    note: p.blurb,
    when: p.group === 'personal' ? 'Personal' : 'TransitMatters',
    kind: 'live',
  }));

  /* Career runs oldest first, so the line ends at today. A role held alongside the one before it
     branches off, in the year it began, while the main line runs on to that earlier role's end. */
  const toStop = (s: Season): Stop => ({
    name: s.club,
    short: s.club,
    ...(s.href ? { href: s.href } : {}),
    note: s.pos,
    when: s.years,
    kind: 'live',
  });
  const chronological: Season[] = seasons.toReversed();
  const main = chronological.filter((s) => !s.alongside);
  const side = chronological.filter((s) => s.alongside);
  const first = side[0];
  const before = first ? main.at(-1) : undefined;
  const until = before ? span(before.years).to : undefined;
  const careerStops: Pick<StripLine, 'stops' | 'branch'> = {
    stops: main.map(toStop),
    ...(first ? { branch: { at: span(first.years).from, ...(until ? { until } : {}), stops: side.map(toStop) } } : {}),
  };

  return [
    { id: 'career', name: 'Career', color: 'green', ...careerStops },
    {
      id: 'posts',
      name: 'Posts',
      color: 'red',
      stops: [
        ...postStops,
        { name: 'Next post', short: 'Next post', note: 'Under construction.', kind: 'planned' },
      ],
    },
    { id: 'projects', name: 'Projects', color: 'blue', stops: projectStops },
  ];
};
