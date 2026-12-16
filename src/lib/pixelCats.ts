/* Pixel sprites of the three cats. Each pose is drawn on a small grid from labeled parts
   (body, head, legs, tail, muzzle…), then each coat paints those labels and an outline is
   traced around the whole shape. No image files: the sprites are generated in the browser. */

export type Coat = {
  pattern: 'tabby' | 'tuxedo';
  base: string;
  dark: string;
  light: string;
  nose: string;
  eye: string;
  outline: string;
};

export const POSES = ['walk0', 'walk1', 'run0', 'run1', 'sit', 'sleep', 'scratch0', 'scratch1'] as const;
export type Pose = (typeof POSES)[number];

/** Parts a pose is drawn with; the coat decides each one's color. */
type Part = 'body' | 'head' | 'leg' | 'paw' | 'tail' | 'chest' | 'muzzle' | 'nose' | 'eye' | 'shut';
type Grid = (Part | null)[][];

/** Drawing area; sprites get one pixel of margin on every side for the outline. */
const W = 24;
const H = 16;
export const SPRITE_W = W + 2;
export const SPRITE_H = H + 2;

function grid(): Grid {
  return Array.from({ length: H }, () => Array.from({ length: W }, () => null));
}
function px(g: Grid, x: number, y: number, part: Part | null) {
  const row = g[y];
  if (row && x >= 0 && x < W) row[x] = part;
}
function rect(g: Grid, x: number, y: number, w: number, h: number, part: Part) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(g, i, j, part);
}
function leg(g: Grid, x: number, top: number, bottom: number) {
  rect(g, x, top, 2, bottom - top, 'leg');
  rect(g, x, bottom, 2, 1, 'paw');
}
/** A head facing the viewer, with ears, at (x, y) = top-left of the 7×6 skull. */
function head(g: Grid, x: number, y: number, asleep = false) {
  rect(g, x, y, 7, 6, 'head');
  px(g, x, y, null);
  px(g, x + 6, y, null);
  // ears
  px(g, x, y - 1, 'head');
  px(g, x, y - 2, 'head');
  px(g, x + 1, y - 1, 'head');
  px(g, x + 6, y - 1, 'head');
  px(g, x + 6, y - 2, 'head');
  px(g, x + 5, y - 1, 'head');
  rect(g, x + 2, y + 3, 3, 2, 'muzzle');
  px(g, x + 3, y + 3, 'nose');
  if (asleep) {
    rect(g, x + 1, y + 2, 2, 1, 'shut');
    rect(g, x + 4, y + 2, 2, 1, 'shut');
  } else {
    px(g, x + 2, y + 2, 'eye');
    px(g, x + 4, y + 2, 'eye');
  }
}

function drawPose(pose: Pose): Grid {
  const g = grid();
  switch (pose) {
    case 'walk0':
    case 'walk1': {
      const b = pose === 'walk1';
      // tail up, swaying
      for (const [x, y] of b
        ? [[4, 8], [3, 7], [3, 6], [3, 5], [2, 4], [2, 3]]
        : [[4, 8], [3, 7], [2, 6], [2, 5], [1, 4], [2, 3]])
        px(g, x ?? 0, y ?? 0, 'tail');
      rect(g, 5, 8, 12, 4, 'body');
      px(g, 5, 8, null);
      rect(g, 14, 10, 3, 2, 'chest');
      const legs: [number, boolean][] = b
        ? [[6, true], [9, false], [12, false], [15, true]]
        : [[5, false], [8, true], [13, true], [15, false]];
      for (const [x, lifted] of legs) leg(g, x, 12, lifted ? 14 : 15);
      head(g, 15, 4);
      break;
    }
    case 'run0': {
      // stretched out mid-stride
      for (const [x, y] of [[3, 8], [2, 8], [1, 7], [0, 7]]) px(g, x ?? 0, y ?? 0, 'tail');
      rect(g, 4, 7, 14, 4, 'body');
      rect(g, 15, 9, 3, 2, 'chest');
      rect(g, 17, 11, 2, 1, 'leg');
      rect(g, 19, 12, 2, 1, 'paw');
      rect(g, 4, 11, 2, 1, 'leg');
      rect(g, 2, 12, 2, 1, 'paw');
      head(g, 16, 3);
      break;
    }
    case 'run1': {
      // legs gathered under
      for (const [x, y] of [[3, 7], [2, 6], [1, 6], [0, 5]]) px(g, x ?? 0, y ?? 0, 'tail');
      rect(g, 5, 7, 12, 5, 'body');
      px(g, 5, 7, null);
      rect(g, 14, 9, 3, 3, 'chest');
      leg(g, 8, 12, 13);
      leg(g, 11, 12, 14);
      head(g, 15, 3);
      break;
    }
    case 'sit': {
      // tail curled along the ground
      rect(g, 3, 14, 6, 1, 'tail');
      px(g, 3, 13, 'tail');
      rect(g, 7, 10, 6, 5, 'body'); // haunch
      rect(g, 10, 7, 6, 8, 'body');
      rect(g, 13, 8, 3, 6, 'chest');
      leg(g, 12, 12, 14);
      leg(g, 14, 12, 14);
      head(g, 11, 2);
      break;
    }
    case 'scratch0':
    case 'scratch1': {
      // up on the hind legs, front paws raking the post to the right
      const up = pose === 'scratch0';
      rect(g, 3, 14, 5, 1, 'tail');
      px(g, 3, 13, 'tail');
      rect(g, 7, 11, 6, 4, 'body'); // haunch
      rect(g, 9, 7, 6, 6, 'body');
      rect(g, 12, 8, 3, 4, 'chest');
      leg(g, 8, 13, 15);
      leg(g, 11, 13, 15);
      rect(g, 15, up ? 6 : 8, 3, 2, 'leg');
      rect(g, 18, up ? 5 : 7, 1, 3, 'paw');
      rect(g, 15, up ? 9 : 10, 2, 2, 'leg');
      rect(g, 17, up ? 9 : 10, 1, 2, 'paw');
      head(g, 9, 2);
      break;
    }
    case 'sleep': {
      // a loaf, head down, tail wrapped round the front
      rect(g, 5, 10, 13, 5, 'body');
      px(g, 5, 10, null);
      px(g, 17, 10, null);
      rect(g, 6, 15, 12, 1, 'tail');
      head(g, 13, 8, true);
      break;
    }
  }
  return g;
}

function paint(part: Part, x: number, y: number, coat: Coat): string {
  const tabby = coat.pattern === 'tabby';
  const colors: Record<Part, string> = {
    body: tabby && x % 3 === 0 && y < 12 ? coat.dark : coat.base,
    tail: tabby && (x + y) % 2 === 0 ? coat.dark : coat.base,
    head: tabby && y <= 5 && x % 2 === 0 ? coat.dark : coat.base,
    leg: tabby ? coat.base : coat.light,
    paw: coat.light,
    chest: coat.light,
    muzzle: coat.light,
    nose: coat.nose,
    eye: coat.eye,
    shut: coat.outline,
  };
  return colors[part];
}

/** Renders one pose in one coat to a canvas at 1 pixel per cell. */
export function renderSprite(pose: Pose, coat: Coat): HTMLCanvasElement {
  const g = drawPose(pose);
  const canvas = document.createElement('canvas');
  canvas.width = SPRITE_W;
  canvas.height = SPRITE_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const filled = (x: number, y: number) => (g[y]?.[x] ?? null) !== null;
  for (let y = -1; y <= H; y++) {
    for (let x = -1; x <= W; x++) {
      const part = g[y]?.[x] ?? null;
      if (part) {
        ctx.fillStyle = paint(part, x, y, coat);
      } else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        ctx.fillStyle = coat.outline;
      } else {
        continue;
      }
      ctx.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  return canvas;
}

/** The scratching post: carpet base and perch, sisal rope wound round the post. */
export const POST_W = 14;
export const POST_H = 34;
export function renderPost(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = POST_W;
  canvas.height = POST_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const OUTLINE = '#2a2420';
  const CARPET = '#8b7fa8';
  const CARPET_DARK = '#6c6189';
  // perch
  fill(OUTLINE, 0, 0, 14, 5);
  fill(CARPET, 1, 1, 12, 3);
  fill(CARPET_DARK, 1, 3, 12, 1);
  // post: sisal bands
  fill(OUTLINE, 3, 5, 8, 25);
  for (let y = 5; y < 30; y++) fill(y % 2 ? '#c9a46a' : '#a9824d', 4, y, 6, 1);
  fill('#e0c08a', 4, 5, 1, 25);
  // base
  fill(OUTLINE, 0, 29, 14, 5);
  fill(CARPET, 1, 30, 12, 3);
  fill(CARPET_DARK, 1, 32, 12, 1);
  return canvas;
}

/** A wall shelf for the cats: a wooden plank on two brackets. */
export const SHELF_W = 26;
export const SHELF_H = 8;
export function renderShelf(): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = SHELF_W;
  canvas.height = SHELF_H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const fill = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const OUTLINE = '#2a2420';
  // plank
  fill(OUTLINE, 0, 0, 26, 4);
  fill('#c08a52', 1, 1, 24, 1);
  fill('#9c6b3a', 1, 2, 24, 1);
  // brackets
  for (const x of [4, 19]) {
    fill(OUTLINE, x, 4, 3, 1);
    fill(OUTLINE, x, 5, 2, 1);
    fill(OUTLINE, x, 6, 1, 2);
  }
  return canvas;
}

/** Tiny pixel heart and "z", drawn the same way. */
export function renderGlyph(kind: 'heart' | 'z', color: string): HTMLCanvasElement {
  const rows =
    kind === 'heart'
      ? ['.##.##.', '#######', '#######', '.#####.', '..###..', '...#...']
      : ['####', '..#.', '.#..', '####'];
  const canvas = document.createElement('canvas');
  canvas.width = rows[0]?.length ?? 0;
  canvas.height = rows.length;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  ctx.fillStyle = color;
  rows.forEach((row, y) => {
    row.split('').forEach((c, x) => {
      if (c === '#') ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
}
