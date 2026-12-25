/** Line-drawn roses and leaves. Everything is computed, so it stays sharp and weighs nothing. */

const n = (value: number) => value.toFixed(1);
const at = (cx: number, cy: number, radius: number, angle: number) =>
  `${n(cx + radius * Math.cos(angle))} ${n(cy + radius * Math.sin(angle))}`;

/** A rose seen from above: rings of petals around a small spiral. */
function rose(cx: number, cy: number, size: number, turn = 0) {
  const paths = [
    `M${at(cx, cy, size * 0.04, turn)} C${at(cx, cy, size * 0.2, turn + 1)} ${at(cx, cy, size * 0.24, turn + 2.6)} ${at(cx, cy, size * 0.17, turn + 3.9)} S${at(cx, cy, size * 0.3, turn + 6)} ${at(cx, cy, size * 0.27, turn + 7.2)}`,
  ];
  for (const [inner, outer, count, shift] of [
    [0.27, 0.52, 3, 0.3],
    [0.44, 0.8, 4, 0.9],
    [0.66, 1.18, 5, 0.2],
  ]) {
    for (let i = 0; i < count; i++) {
      const start = turn + shift + (i * 2 * Math.PI) / count;
      const end = start + (2 * Math.PI) / count + 0.32;
      const lean = (end - start) * 0.22;
      paths.push(
        `M${at(cx, cy, size * inner, start)} C${at(cx, cy, size * outer, start + lean * 0.4)} ${at(cx, cy, size * outer, end - lean)} ${at(cx, cy, size * inner * 1.04, end)}`,
      );
    }
  }
  return paths;
}

function leaf(x: number, y: number, length: number, angle: number) {
  const tip = at(x, y, length, angle);
  return [
    `M${n(x)} ${n(y)} Q${at(x, y, length * 0.62, angle - 0.55)} ${tip} Q${at(x, y, length * 0.62, angle + 0.55)} ${n(x)} ${n(y)}`,
    `M${n(x)} ${n(y)} L${at(x, y, length * 0.78, angle)}`,
  ];
}

/** A curved stem with leaves on both sides and buds near the end. */
function sprig(x: number, y: number, dx: number, dy: number, bend: number, leaves: number, leafSize: number) {
  const length = Math.hypot(dx, dy);
  const mx = x + dx / 2 - (dy / length) * bend;
  const my = y + dy / 2 + (dx / length) * bend;
  const paths = [`M${n(x)} ${n(y)} Q${n(mx)} ${n(my)} ${n(x + dx)} ${n(y + dy)}`];
  for (let i = 1; i <= leaves; i++) {
    const t = 0.12 + (0.86 * i) / leaves;
    const px = (1 - t) ** 2 * x + 2 * (1 - t) * t * mx + t * t * (x + dx);
    const py = (1 - t) ** 2 * y + 2 * (1 - t) * t * my + t * t * (y + dy);
    const heading = Math.atan2(
      2 * (1 - t) * (my - y) + 2 * t * (y + dy - my),
      2 * (1 - t) * (mx - x) + 2 * t * (x + dx - mx),
    );
    const side = i === leaves ? 0 : i % 2 ? 0.75 : -0.75;
    paths.push(...leaf(px, py, leafSize * (1.1 - t * 0.5), heading + side));
  }
  return paths;
}

const divider = [
  ...rose(150, 30, 19),
  ...sprig(174, 30, 112, 0, -16, 7, 21),
  ...sprig(126, 30, -112, 0, 16, 7, 21),
];

const corner = [
  ...rose(62, 62, 40, 0.4),
  ...rose(122, 40, 23, 1.4),
  ...rose(38, 122, 26, 2.2),
  ...sprig(142, 34, 128, -14, 22, 8, 30),
  ...sprig(34, 148, -12, 132, -22, 8, 30),
  ...sprig(98, 88, 62, 58, 14, 6, 26),
];

type Props = {
  className?: string;
  /** Skip the drawing animation. Needed for content added after the page has loaded. */
  still?: boolean;
};

function Drawing({
  paths,
  box,
  className,
  width,
  still,
}: Props & { paths: string[]; box: string; width: number }) {
  return (
    <svg
      aria-hidden
      data-reveal={still ? undefined : "draw"}
      viewBox={box}
      fill="none"
      stroke="currentColor"
      strokeWidth={width}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`ornament pointer-events-none ${className}`}
    >
      {paths.map((d, index) => (
        <path key={index} d={d} pathLength={1} style={{ "--i": index } as React.CSSProperties} />
      ))}
    </svg>
  );
}

export const Divider = ({ className = "", still }: Props) => (
  <Drawing still={still} paths={divider} box="0 0 300 60" width={0.9} className={`mx-auto w-64 text-gold sm:w-80 ${className}`} />
);

/** Sits in the top left. Rotate or mirror it for the other corners. */
export const Corner = ({ className = "", still }: Props) => (
  <Drawing still={still} paths={corner} box="0 0 290 290" width={1} className={`absolute w-[min(46vw,20rem)] text-gold ${className}`} />
);
