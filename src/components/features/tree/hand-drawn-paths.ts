export interface Point {
  x: number;
  y: number;
}

/** Deterministic 32-bit FNV-1a hash so hand-drawn jitter never flickers on re-render. */
export function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Deterministic PRNG returning values in [0, 1). */
function createSeededRandom(seedStr: string): () => number {
  let state = hashSeed(seedStr) || 1;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Subdivides straight line segments into organic quadratic Bézier strokes
 * with restrained deterministic graphite wobble.
 */
export function buildWobblyPolylinePath(
  points: Point[],
  seed: string,
  amplitude = 1.65,
  segmentLength = 28
): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;

  const rand = createSeededRandom(seed);
  const parts: string[] = [`M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`];

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dist = Math.hypot(dx, dy);

    if (dist < 1) continue;

    const nx = -dy / dist;
    const ny = dx / dist;
    const steps = Math.max(1, Math.round(dist / segmentLength));

    for (let s = 1; s <= steps; s++) {
      const tPrev = (s - 1) / steps;
      const tCurr = s / steps;
      const tMid = (tPrev + tCurr) / 2;

      const isLastPoint = i === points.length - 2 && s === steps;
      const endJitter = isLastPoint ? 0 : (rand() - 0.5) * amplitude * 1.1;
      const midJitter = (rand() - 0.5) * amplitude * 2.1;

      const targetX = start.x + dx * tCurr + nx * endJitter;
      const targetY = start.y + dy * tCurr + ny * endJitter;
      const ctrlX = start.x + dx * tMid + nx * midJitter;
      const ctrlY = start.y + dy * tMid + ny * midJitter;

      parts.push(
        `Q ${ctrlX.toFixed(2)} ${ctrlY.toFixed(2)}, ${targetX.toFixed(2)} ${targetY.toFixed(2)}`
      );
    }
  }

  return parts.join(' ');
}

/**
 * Top-to-bottom stepped hand-drawn graphite path for parent/junction/child edges.
 */
export function buildHandDrawnParentPath({
  sourceX,
  sourceY,
  targetX,
  targetY,
  seed,
}: {
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  seed: string;
}): string {
  const dx = targetX - sourceX;
  const dy = targetY - sourceY;

  if (Math.abs(dx) < 6) {
    return buildWobblyPolylinePath(
      [
        { x: sourceX, y: sourceY },
        { x: targetX, y: targetY },
      ],
      seed,
      1.45,
      26
    );
  }

  // Stepped path with slightly beveled corners so bends look naturally sketched
  const midY = sourceY + dy * 0.5;
  const corner = Math.min(14, Math.abs(dx) * 0.35, Math.abs(dy) * 0.25);
  const signX = dx >= 0 ? 1 : -1;
  const signY = dy >= 0 ? 1 : -1;

  const waypoints: Point[] = [
    { x: sourceX, y: sourceY },
    { x: sourceX, y: midY - corner * signY },
    { x: sourceX + corner * signX, y: midY },
    { x: targetX - corner * signX, y: midY },
    { x: targetX, y: midY + corner * signY },
    { x: targetX, y: targetY },
  ];

  return buildWobblyPolylinePath(waypoints, seed, 1.55, 28);
}

/**
 * Organic horizontal/curved graphite stroke for spouse connections.
 */
export function buildHandDrawnSpousePath({
  sourceX,
  sourceY,
  targetX,
  targetY,
  seed,
}: {
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  seed: string;
}): string {
  return buildWobblyPolylinePath(
    [
      { x: sourceX, y: sourceY },
      { x: targetX, y: targetY },
    ],
    seed,
    1.5,
    22
  );
}
