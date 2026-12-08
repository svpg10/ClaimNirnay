// Topographic contour rings, generated once and deterministic so server and client markup match.
type Pt = [number, number];

function ring(cx: number, cy: number, r0: number, seed: number, stretch: number): string {
  const n = 40;
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2;
    const r = r0 + 0.11 * r0 * Math.sin(3 * t + seed) + 0.07 * r0 * Math.sin(5 * t + seed * 1.7) + 0.05 * r0 * Math.cos(2 * t + seed * 0.6);
    pts.push([cx + r * Math.cos(t) * stretch, cy + r * Math.sin(t)]);
  }
  // closed Catmull-Rom → cubic Bézier
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

const BIG = Array.from({ length: 12 }, (_, i) => ring(420, 300, 26 + i * 30, 0.8 + i * 0.22, 1.25));
const SMALL = Array.from({ length: 5 }, (_, i) => ring(110, 560, 18 + i * 24, 2.4 + i * 0.3, 1.1));

export function ContourArt({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 800 700" fill="none" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <g stroke="currentColor" strokeWidth="1.1">
        {BIG.map((d, i) => <path key={i} d={d} opacity={i % 4 === 3 ? 0.9 : 0.5} strokeWidth={i % 4 === 3 ? 1.6 : 1.1} />)}
        {SMALL.map((d, i) => <path key={`s${i}`} d={d} opacity={0.45} />)}
      </g>
    </svg>
  );
}
