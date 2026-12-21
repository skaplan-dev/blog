/* Draws the home page's strip map the way the New Train Tracker draws its lines: each line is one
   continuous SVG path, from where it starts through every stop, and the stops sit on top of it.

   Wide screens: the three lines leave the stacked stripes under the portrait side by side, fan
   out on S-curves, and run across their rows. Stacked (phones): one line runs down the left from
   the portrait through every section, taking each section's color at its sign; a branch
   drops onto a side track one lane over.

   Markup, inside [data-map]:
     <svg data-strip>                          the drawing
     <span data-lane="<line id>" style="--c">  a stripe under the portrait, one per line
     <section data-line="<line id>" style="--c"> … <span data-stop> per stop, inside its <li>;
                                                an <li class="planned"> is reached on a dashed track
       and optionally a branch: <span data-junction> where it splits off the main line,
       <span data-main-end> where the main line ends, <span data-branch-stop> per branch stop
   The track width is the map's --track. */

const SVG_NS = 'http://www.w3.org/2000/svg';
const STACKED = '(max-width: 1100px)';

type Point = { x: number; y: number };
type Stop = Point & { planned: boolean };
type Branch = { junction: Point; mainEnd?: Point; stops: Point[] };
type Line = { color: string; top: number; left: number; stops: Stop[]; branch?: Branch };

const r = (n: number) => Math.round(n * 10) / 10;

const draw = (map: HTMLElement): void => {
  const svg = map.querySelector<SVGSVGElement>('svg[data-strip]');
  if (!svg) return;
  const box = map.getBoundingClientRect();
  const local = (x: number, y: number): Point => ({ x: x - box.left, y: y - box.top });
  const style = getComputedStyle(map);
  const track = parseFloat(style.getPropertyValue('--track')) || 10;

  const lines = new Map<string, Line>();
  for (const section of map.querySelectorAll<HTMLElement>('[data-line]')) {
    const rect = section.getBoundingClientRect();
    const centre = (el: Element): Point => {
      const n = el.getBoundingClientRect();
      return local(n.left + n.width / 2, n.top + n.height / 2);
    };
    const stops = [...section.querySelectorAll<HTMLElement>('[data-stop]')].map(
      (node): Stop => ({ ...centre(node), planned: node.closest('li')?.classList.contains('planned') ?? false }),
    );
    const id = section.dataset.line;
    if (!id || stops.length === 0) continue;
    const { x: left, y: top } = local(rect.left, rect.top);
    const junction = section.querySelector('[data-junction]');
    const mainEnd = section.querySelector('[data-main-end]');
    const branchStops = [...section.querySelectorAll('[data-branch-stop]')].map(centre);
    const color = getComputedStyle(section).getPropertyValue('--c').trim();
    lines.set(id, {
      color,
      top,
      left,
      stops,
      ...(junction && branchStops.length > 0
        ? { branch: { junction: centre(junction), ...(mainEnd ? { mainEnd: centre(mainEnd) } : {}), stops: branchStops } }
        : {}),
    });
  }

  svg.setAttribute('width', String(box.width));
  svg.setAttribute('height', String(box.height));
  svg.setAttribute('viewBox', `0 0 ${r(box.width)} ${r(box.height)}`);
  svg.replaceChildren();

  const stroke = (d: string, color: string, dashed = false): void => {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', color);
    p.setAttribute('stroke-width', String(track));
    if (dashed) p.setAttribute('stroke-dasharray', `${track * 1.2} ${track * 0.8}`);
    svg.append(p);
  };

  /** The solid run through a line's open stops, then a dashed run on to a planned one. */
  const runs = (stops: Stop[], axis: 'H' | 'V'): { solid: string; dashed: string } => {
    const open = stops.filter((s) => !s.planned);
    const lastOpen = open.at(-1);
    const solid = open.map((s) => `${axis} ${r(axis === 'H' ? s.x : s.y)}`).join(' ');
    const planned = stops.filter((s) => s.planned);
    const dashed =
      lastOpen && planned.length > 0
        ? `M ${r(lastOpen.x)} ${r(lastOpen.y)} ` +
          planned.map((s) => `${axis} ${r(axis === 'H' ? s.x : s.y)}`).join(' ')
        : '';
    return { solid, dashed };
  };

  if (!matchMedia(STACKED).matches) {
    // Side by side out of the portrait's stripes, then an S-curve up or down onto each row.
    for (const [id, line] of lines) {
      const lane = map.querySelector<HTMLElement>(`[data-lane="${id}"]`);
      const first = line.stops[0];
      if (!lane || !first) continue;
      const l = lane.getBoundingClientRect();
      const o = local(l.right, l.top + l.height / 2);
      const p1 = { x: o.x + track * 2, y: o.y };
      const p2 = { x: line.left, y: first.y };
      const k = (p2.x - p1.x) / 2;
      const { solid, dashed } = runs(line.stops, 'H');
      const { branch } = line;
      // The main line runs on past its last stop to where it ends, or at least to the junction.
      const onward = branch ? ` H ${r((branch.mainEnd ?? branch.junction).x)}` : '';
      // Start a pixel inside the stripe so the two never show a seam.
      stroke(
        `M ${r(o.x - 1)} ${r(o.y)} H ${r(p1.x)} ` +
          `C ${r(p1.x + k)} ${r(p1.y)} ${r(p2.x - k)} ${r(p2.y)} ${r(p2.x)} ${r(p2.y)} ${solid}${onward}`,
        line.color,
      );
      if (dashed) stroke(dashed, line.color, true);
      if (branch) {
        // Off the main line at the junction, an S-curve down to the branch's lane, then through its stops.
        const [b0, ...rest] = branch.stops;
        if (!b0) continue;
        const j = branch.junction;
        const kb = (b0.x - j.x) / 2;
        stroke(
          `M ${r(j.x)} ${r(j.y)} C ${r(j.x + kb)} ${r(j.y)} ${r(b0.x - kb)} ${r(b0.y)} ${r(b0.x)} ${r(b0.y)}` +
            rest.map((b) => ` H ${r(b.x)}`).join(''),
          line.color,
        );
      }
    }
    return;
  }

  // Stacked: one line down from its own stripe under the portrait, through each section in
  // reading order, crossing the stripes below its own.
  const ordered = [...lines.entries()].toSorted(([, a], [, b]) => a.top - b.top);
  const [firstId, firstLine] = ordered[0] ?? [];
  const lane = firstId ? map.querySelector<HTMLElement>(`[data-lane="${firstId}"]`) : null;
  const head = firstLine?.stops[0];
  if (!lane || !head) return;
  const l = lane.getBoundingClientRect();
  let at: Point = { x: head.x, y: local(0, l.top + l.height / 2).y };
  let previous: string | undefined;
  for (const [, line] of ordered) {
    const { solid, dashed } = runs(line.stops, 'V');
    // Between sections the line keeps the color it had, changing at the next section's sign.
    if (previous && line.top > at.y) {
      stroke(`M ${r(at.x)} ${r(at.y)} V ${r(line.top + 1)}`, previous);
      at = { x: at.x, y: line.top };
    }
    stroke(`M ${r(at.x)} ${r(at.y)} ${solid}`, line.color);
    previous = line.color;
    if (dashed) stroke(dashed, line.color, true);
    const last = line.stops.at(-1);
    if (last) at = last;
    // A branch leaves the line at its junction and drops onto a side track one lane over; the
    // line itself carries straight on past it to the next section.
    const [b0, ...rest] = line.branch?.stops ?? [];
    const j = line.branch?.junction;
    if (b0 && j) {
      const mid = (j.y + b0.y) / 2;
      stroke(
        `M ${r(at.x)} ${r(j.y)} C ${r(at.x)} ${r(mid)} ${r(b0.x)} ${r(mid)} ${r(b0.x)} ${r(b0.y)}` +
          rest.map((b) => ` V ${r(b.y)}`).join(''),
        line.color,
      );
    }
  }
};

export const mountStrip = (): void => {
  for (const map of document.querySelectorAll<HTMLElement>('[data-map]')) {
    const redraw = () => draw(map);
    redraw();
    new ResizeObserver(redraw).observe(map);
    matchMedia(STACKED).addEventListener('change', redraw);
    // Web fonts can move the stops after first paint.
    void document.fonts.ready.then(redraw);
  }
};
