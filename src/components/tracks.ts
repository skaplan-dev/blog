/* Draws the home page's tracks the way the New Train Tracker draws its lines: continuous SVG paths,
   with the stops on top. HomeMap.astro measures its stops and says where each line goes; this file
   turns those points into rounded paths and keeps them in step with the layout. */

const SVG_NS = 'http://www.w3.org/2000/svg';
const STACKED = '(max-width: 1100px)';

export type Point = { x: number; y: number };
export type Box = { left: number; right: number; top: number; bottom: number };
type LineStyle = { width?: number; radius?: number; dashed?: boolean };
type Stroke = { d: string; color: string; width: number; dashed: boolean };

export type Pen = {
  /** Size of the map. */
  width: number;
  height: number;
  /** x of the window's edges, in the map's coordinates: for tracks that run off the page. */
  edgeLeft: number;
  edgeRight: number;
  /** One column (phones and tablets). */
  stacked: boolean;
  /** Centers of every match, in page order. */
  all: (selector: string) => Point[];
  box: (selector: string) => Box | undefined;
  line: (points: Point[], color: string, style?: LineStyle) => void;
};

const r = (n: number) => Math.round(n * 10) / 10;

/** A polyline with its corners rounded off by true arcs. */
const rounded = (points: Point[], radius: number): string => {
  const [first, ...rest] = points;
  if (!first) return '';
  let d = `M ${r(first.x)} ${r(first.y)}`;
  rest.forEach((p, i) => {
    const before = points[i];
    const after = points[i + 2];
    if (!before || !after) {
      d += ` L ${r(p.x)} ${r(p.y)}`;
      return;
    }
    const inLen = Math.hypot(p.x - before.x, p.y - before.y);
    const outLen = Math.hypot(after.x - p.x, after.y - p.y);
    if (inLen < 0.5 || outLen < 0.5) return;
    const u = { x: (p.x - before.x) / inLen, y: (p.y - before.y) / inLen };
    const v = { x: (after.x - p.x) / outLen, y: (after.y - p.y) / outLen };
    const cross = u.x * v.y - u.y * v.x;
    const turn = Math.atan2(Math.abs(cross), u.x * v.x + u.y * v.y);
    if (turn < 0.01) {
      d += ` L ${r(p.x)} ${r(p.y)}`;
      return;
    }
    const t = Math.min(radius * Math.tan(turn / 2), inLen / 2, outLen / 2);
    const arc = t / Math.tan(turn / 2);
    d +=
      ` L ${r(p.x - u.x * t)} ${r(p.y - u.y * t)}` +
      ` A ${r(arc)} ${r(arc)} 0 0 ${cross > 0 ? 1 : 0} ${r(p.x + v.x * t)} ${r(p.y + v.y * t)}`;
  });
  return d;
};

export const mountTracks = (draw: (pen: Pen) => void): void => {
  const map = document.querySelector<HTMLElement>('[data-map]');
  const svg = map?.querySelector<SVGSVGElement>('svg[data-tracks]');
  if (!map || !svg) return;
  let last = '';

  const redraw = (): void => {
    const origin = map.getBoundingClientRect();
    const strokes: Stroke[] = [];
    draw({
      width: origin.width,
      height: origin.height,
      edgeLeft: -origin.left,
      edgeRight: document.documentElement.clientWidth - origin.left,
      stacked: matchMedia(STACKED).matches,
      all: (selector) =>
        [...map.querySelectorAll(selector)].map((el) => {
          const b = el.getBoundingClientRect();
          return { x: b.left + b.width / 2 - origin.left, y: b.top + b.height / 2 - origin.top };
        }),
      box: (selector) => {
        const b = map.querySelector(selector)?.getBoundingClientRect();
        if (!b) return undefined;
        return {
          left: b.left - origin.left,
          right: b.right - origin.left,
          top: b.top - origin.top,
          bottom: b.bottom - origin.top,
        };
      },
      line: (points, color, { width = 10, radius = 40, dashed = false } = {}) => {
        if (points.length > 1) strokes.push({ d: rounded(points, radius), color, width, dashed });
      },
    });

    const next = JSON.stringify(strokes);
    if (next === last) return;
    // The lines run out from their start once, on the first drawing; a resize just redraws.
    svg.classList.toggle('drawing', last === '');
    last = next;
    svg.setAttribute('width', String(origin.width));
    svg.setAttribute('height', String(origin.height));
    svg.replaceChildren(
      ...strokes.map((s) => {
        const p = document.createElementNS(SVG_NS, 'path');
        p.setAttribute('d', s.d);
        p.setAttribute('fill', 'none');
        p.setAttribute('stroke', s.color);
        p.setAttribute('stroke-width', String(s.width));
        if (s.dashed) p.setAttribute('stroke-dasharray', `${s.width * 1.1} ${s.width * 0.8}`);
        else p.setAttribute('pathLength', '1');
        p.classList.add(s.dashed ? 'dashed' : 'solid');
        return p;
      })
    );
  };

  // Wait for the stylesheet and fonts, so the first (animated) drawing is measured on the final layout.
  const loaded = new Promise<void>((done) => {
    if (document.readyState === 'complete') done();
    else addEventListener('load', () => done(), { once: true });
  });
  void Promise.all([loaded, document.fonts.ready]).then(() => {
    redraw();
    new ResizeObserver(redraw).observe(map);
    matchMedia(STACKED).addEventListener('change', redraw);
  });
};
