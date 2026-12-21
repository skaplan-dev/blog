/* Seth's facts: profile, career and projects. The home page's strip map is built from them (src/lib/home.ts). */

export type Season = {
  years: string;
  club: string;
  href?: string;
  pos: string;
  /** Held alongside the role before it: the career line branches off for it. */
  alongside?: boolean;
};

export const profile = {
  name: 'Seth Kaplan',
  /** The line under the name. The no-break space keeps the dot on the first line if it wraps. */
  lede: 'Full-stack software engineer\u00a0· Boston',
  /** Path under public/. */
  photo: '/seth.jpg',
  home: 'Greater Boston, MA',
  photoAlt: 'Seth Kaplan in glasses and a dark jacket, in front of a red clapboard wall.',
} satisfies Record<string, string>;

export const seasons = [
  { years: '2021–', club: 'TransitMatters', href: 'https://transitmatters.org', pos: 'Co-lead', alongside: true },
  { years: '2020–26', club: 'HubSpot', href: 'https://www.hubspot.com', pos: 'SWE → Senior → Tech Lead' },
  { years: '2016–20', club: 'UMass Lowell', pos: 'B.S. Computer Science' },
] satisfies Season[];

export type Project = { name: string; href: string; blurb: string; group: 'transitmatters' | 'personal' };

/** The home page's projects: things Seth has shipped code to. */
export const projects = [
  {
    name: 'Data Dashboard',
    href: 'https://dashboard.transitmatters.org',
    blurb: 'How the T is running: travel times, headways, slow zones and ridership.',
    group: 'transitmatters',
  },
  {
    name: 'CIP Explorer',
    href: 'https://cip.labs.transitmatters.org',
    blurb: "Compares editions of the MBTA's Capital Investment Plan: what's new, what was dropped, what's funded.",
    group: 'transitmatters',
  },
  {
    name: 'Shutdown Tracker',
    href: 'https://shutdowns.labs.transitmatters.org',
    blurb: 'Every planned subway shutdown, past and upcoming, on one calendar.',
    group: 'transitmatters',
  },
  {
    name: 'New Train Tracker',
    href: 'https://traintracker.transitmatters.org',
    blurb: 'New Orange, Red and Green Line trains as they come into service.',
    group: 'transitmatters',
  },
  {
    name: 'MBTA Savant',
    href: 'https://github.com/skaplan-dev/mbta-savant',
    blurb: 'Baseball Savant-style stat pages for MBTA vehicles.',
    group: 'personal',
  },
] satisfies Project[];

/** Where to reach Seth: the icon links on the home page and in the post index. */
export const contact = [
  { label: 'Email', href: 'mailto:sethkaplan73@gmail.com', icon: 'mail' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sethkaplan73', icon: 'linkedin' },
  { label: 'GitHub', href: 'https://github.com/skaplan-dev', icon: 'github' },
] as const;
