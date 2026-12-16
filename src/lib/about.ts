import type { Coat } from './pixelCats';

/* The About page's facts. Edit here; src/components/AboutBody.astro renders them. */

export type Season = { years: string; club: string; href?: string; pos: string };

/** A cat with `photo: null` shows a drawn placeholder until a photo is added under public/. */
export type Cat = {
  name: string | null;
  photo: string | null;
  alt: string;
  /** Which part of the photo the tile keeps when it crops, as CSS object-position. Default '50% 30%'. */
  focus?: string;
  /** Colors for the cat's pixel sprite, which roams the bottom of the About page. */
  coat: Coat;
};

export const profile = {
  name: 'Seth Kaplan',
  /** The line under the name. */
  lede: 'Software engineer in Greater Boston. Co-lead at TransitMatters since 2021.',
  /** Path under public/. */
  photo: '/seth.jpg',
  home: 'Greater Boston, MA',
  photoAlt: 'Seth Kaplan in glasses and a dark jacket, in front of a red clapboard wall.',
} satisfies Record<string, string>;

/** The ruled strip under the name: label, value. */
export const vitals = [
  ['Bats', 'Right'],
  ['Throws', 'Right'],
  ['Fav team', 'Red Sox'],
  ['Fav animal', 'Alligator'],
  ['Home', profile.home],
] as const satisfies ReadonlyArray<readonly [string, string]>;

export const seasons = [
  { years: '2021–', club: 'TransitMatters', href: 'https://transitmatters.org', pos: 'Co-lead' },
  { years: '2020–26', club: 'HubSpot', href: 'https://www.hubspot.com', pos: 'SWE → Senior → Tech Lead' },
  { years: '2016–20', club: 'UMass Lowell', pos: 'B.S. Computer Science' },
] satisfies Season[];

/** The three cats. PixelCats.astro turns each coat into a sprite and shows the name on hover. */
export const cats = [
  {
    name: 'Murray',
    photo: '/cat.jpg',
    alt: 'A grey tabby glaring at the camera from a rust-colored blanket.',
    focus: '50% 55%',
    coat: { pattern: 'tabby', base: '#b3aca2', dark: '#6e675f', light: '#e6e0d6', nose: '#c98a80', eye: '#b9a24a', outline: '#2a2724' },
  },
  {
    name: 'Wally',
    photo: '/cat2.jpg',
    alt: 'A grey-and-white tuxedo cat perched on the back of a beige chair, white paws tucked over the edge.',
    coat: { pattern: 'tuxedo', base: '#4b4f55', dark: '#3b3e43', light: '#f4f2ee', nose: '#f2a7b5', eye: '#d9c43c', outline: '#1c1d20' },
  },
  {
    name: 'Lily',
    photo: '/cat3.jpg',
    alt: 'A brown tabby stretched out on a patterned rug in a patch of sunlight.',
    focus: '50% 65%',
    coat: { pattern: 'tabby', base: '#9b7b56', dark: '#5a4430', light: '#d8c4a3', nose: '#b8766a', eye: '#9aa83f', outline: '#2a2018' },
  },
] satisfies Cat[];
