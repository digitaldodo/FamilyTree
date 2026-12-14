import { buildWobblyPolylinePath, Point } from './hand-drawn-paths';

export const MEMBER_CARD_WIDTH = 212;
export const MEMBER_CARD_HEIGHT = 280;
export const COUPLE_CARD_GAP = 28;
export const COUPLE_CONTAINER_WIDTH = MEMBER_CARD_WIDTH * 2 + COUPLE_CARD_GAP; // 452
export const COUPLE_CONTAINER_HEIGHT = MEMBER_CARD_HEIGHT; // 280
export const JUNCTION_SIZE = 12;

export const LAYOUT_SCALE_X = 1.18;
export const LAYOUT_SCALE_Y = 1.14;

export interface ObstacleRect {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface RouteEdgeInput {
  id: string;
  sourceId: string;
  targetId: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  kind: 'PARENT' | 'SPOUSE';
  laneIndex?: number;
  laneCount?: number;
  obstacles: ObstacleRect[];
}

export interface RoutedEdgeResult {
  path: string;
  waypoints: Point[];
  midPoint: Point;
  detoured: boolean;
}

interface PaddedRect {
  id: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
}

const OBSTACLE_PADDING = 18;
const ENDPOINT_STUB = 18;
const LANE_SPACING = 8;
const CORNER_RADIUS = 16;

function padRect(rect: ObstacleRect, padding = OBSTACLE_PADDING): PaddedRect {
  return {
    id: rect.id,
    left: rect.x - padding,
    right: rect.x + rect.width + padding,
    top: rect.y - padding,
    bottom: rect.y + rect.height + padding,
  };
}

function pointInsideRect(p: Point, r: PaddedRect, eps = 0.5): boolean {
  return (
    p.x > r.left + eps &&
    p.x < r.right - eps &&
    p.y > r.top + eps &&
    p.y < r.bottom - eps
  );
}

/**
 * Checks whether an axis-aligned segment (a -> b) intersects the open interior
 * of a padded rectangle. Boundary-touching walks are permitted outside.
 */
function segmentIntersectsRect(a: Point, b: Point, r: PaddedRect): boolean {
  const minX = Math.min(a.x, b.x);
  const maxX = Math.max(a.x, b.x);
  const minY = Math.min(a.y, b.y);
  const maxY = Math.max(a.y, b.y);

  // Horizontal segment
  if (Math.abs(a.y - b.y) < 0.01) {
    const y = (a.y + b.y) / 2;
    if (y <= r.top + 0.5 || y >= r.bottom - 0.5) return false;
    return maxX > r.left + 0.5 && minX < r.right - 0.5;
  }

  // Vertical segment
  if (Math.abs(a.x - b.x) < 0.01) {
    const x = (a.x + b.x) / 2;
    if (x <= r.left + 0.5 || x >= r.right - 0.5) return false;
    return maxY > r.top + 0.5 && minY < r.bottom - 0.5;
  }

  // Diagonal fallback check (samples along segment)
  for (let t = 0.05; t <= 0.95; t += 0.1) {
    const px = a.x + (b.x - a.x) * t;
    const py = a.y + (b.y - a.y) * t;
    if (pointInsideRect({ x: px, y: py }, r)) return true;
  }
  return false;
}

function pathIntersectsObstacles(
  points: Point[],
  obstacles: PaddedRect[]
): boolean {
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    for (const obs of obstacles) {
      if (segmentIntersectsRect(a, b, obs)) {
        return true;
      }
    }
  }
  return false;
}

function dedupeSorted(values: number[], minDelta = 3): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  const result: number[] = [];
  for (const v of sorted) {
    if (result.length === 0 || v - result[result.length - 1] >= minDelta) {
      result.push(v);
    }
  }
  return result;
}

function simplifyOrthogonal(points: Point[]): Point[] {
  if (points.length <= 2) return points;
  const cleaned: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const prev = cleaned[cleaned.length - 1];
    const curr = points[i];
    if (Math.hypot(curr.x - prev.x, curr.y - prev.y) < 0.75) continue;
    if (cleaned.length >= 2) {
      const pp = cleaned[cleaned.length - 2];
      const sameX =
        Math.abs(pp.x - prev.x) < 0.75 && Math.abs(prev.x - curr.x) < 0.75;
      const sameY =
        Math.abs(pp.y - prev.y) < 0.75 && Math.abs(prev.y - curr.y) < 0.75;
      if (sameX || sameY) {
        cleaned[cleaned.length - 1] = curr;
        continue;
      }
    }
    cleaned.push(curr);
  }
  return cleaned;
}

/**
 * Finds an orthogonal route on a compressed Hanan visibility grid from
 * `startStub` to `endStub` avoiding all padded obstacles with a turn penalty
 * so routes stay clean, direct, and elbowed only when necessary.
 */
function findOrthogonalDetour(
  startStub: Point,
  endStub: Point,
  obstacles: PaddedRect[],
  laneOffset: number
): Point[] | null {
  const xs: number[] = [startStub.x, endStub.x, (startStub.x + endStub.x) / 2];
  const ys: number[] = [startStub.y, endStub.y, (startStub.y + endStub.y) / 2];

  let minX = Math.min(startStub.x, endStub.x) - 90;
  let maxX = Math.max(startStub.x, endStub.x) + 90;
  let minY = Math.min(startStub.y, endStub.y) - 90;
  let maxY = Math.max(startStub.y, endStub.y) + 90;

  for (const obs of obstacles) {
    minX = Math.min(minX, obs.left - 32);
    maxX = Math.max(maxX, obs.right + 32);
    minY = Math.min(minY, obs.top - 32);
    maxY = Math.max(maxY, obs.bottom + 32);

    xs.push(obs.left - 4 + laneOffset * 0.5, obs.right + 4 + laneOffset * 0.5);
    ys.push(obs.top - 4 + laneOffset * 0.5, obs.bottom + 4 + laneOffset * 0.5);
  }

  xs.push(minX, maxX);
  ys.push(minY, maxY);

  const gridX = dedupeSorted(xs, 4);
  const gridY = dedupeSorted(ys, 4);

  const findClosestIndex = (arr: number[], target: number) => {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < arr.length; i++) {
      const d = Math.abs(arr[i] - target);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  };

  const sxIdx = findClosestIndex(gridX, startStub.x);
  const syIdx = findClosestIndex(gridY, startStub.y);
  const exIdx = findClosestIndex(gridX, endStub.x);
  const eyIdx = findClosestIndex(gridY, endStub.y);

  // If stubs happen to fall inside an unrelated obstacle after snapping, nudge outside
  const W = gridX.length;
  const H = gridY.length;
  const totalStates = W * H * 2; // 2 orientations: 0 = horiz arrival, 1 = vert arrival
  const dist = new Float64Array(totalStates).fill(Infinity);
  const prev = new Int32Array(totalStates).fill(-1);
  const visited = new Uint8Array(totalStates);

  const stateId = (ix: number, iy: number, dir: number) =>
    (iy * W + ix) * 2 + dir;

  const isBlockedPoint = (p: Point) => {
    for (const obs of obstacles) {
      if (pointInsideRect(p, obs, 0.2)) return true;
    }
    return false;
  };

  const canTraverse = (a: Point, b: Point) => {
    for (const obs of obstacles) {
      if (segmentIntersectsRect(a, b, obs)) return false;
    }
    return true;
  };

  // Min-heap priority queue
  const heap: { state: number; f: number; g: number }[] = [];
  const push = (state: number, g: number, ix: number, iy: number) => {
    const h =
      Math.abs(gridX[ix] - gridX[exIdx]) + Math.abs(gridY[iy] - gridY[eyIdx]);
    const f = g + h;
    heap.push({ state, f, g });
    let idx = heap.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (heap[parent].f <= heap[idx].f) break;
      const tmp = heap[parent];
      heap[parent] = heap[idx];
      heap[idx] = tmp;
      idx = parent;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop()!;
    if (heap.length > 0) {
      heap[0] = last;
      let idx = 0;
      const len = heap.length;
      while (true) {
        let smallest = idx;
        const l = idx * 2 + 1;
        const r = idx * 2 + 2;
        if (l < len && heap[l].f < heap[smallest].f) smallest = l;
        if (r < len && heap[r].f < heap[smallest].f) smallest = r;
        if (smallest === idx) break;
        const tmp = heap[smallest];
        heap[smallest] = heap[idx];
        heap[idx] = tmp;
        idx = smallest;
      }
    }
    return top;
  };

  for (const d of [0, 1]) {
    const s = stateId(sxIdx, syIdx, d);
    dist[s] = 0;
    push(s, 0, sxIdx, syIdx);
  }

  const dirs = [
    { dx: 1, dy: 0, orient: 0 },
    { dx: -1, dy: 0, orient: 0 },
    { dx: 0, dy: 1, orient: 1 },
    { dx: 0, dy: -1, orient: 1 },
  ];

  let goalState = -1;
  let iterations = 0;
  const maxIterations = Math.min(totalStates * 3, 18000);

  while (heap.length > 0 && iterations++ < maxIterations) {
    const cur = pop();
    if (visited[cur.state]) continue;
    visited[cur.state] = 1;

    const orient = cur.state & 1;
    const cell = cur.state >> 1;
    const ix = cell % W;
    const iy = Math.floor(cell / W);

    if (ix === exIdx && iy === eyIdx) {
      goalState = cur.state;
      break;
    }

    const fromPt = { x: gridX[ix], y: gridY[iy] };

    for (const d of dirs) {
      const nx = ix + d.dx;
      const ny = iy + d.dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      const toPt = { x: gridX[nx], y: gridY[ny] };

      const isGoalCell = nx === exIdx && ny === eyIdx;
      if (!isGoalCell && isBlockedPoint(toPt)) continue;
      if (!canTraverse(fromPt, toPt)) continue;

      const stepCost =
        Math.abs(toPt.x - fromPt.x) + Math.abs(toPt.y - fromPt.y);
      const turnPenalty = orient === d.orient ? 0 : 28;
      const nextState = stateId(nx, ny, d.orient);
      const nextG = cur.g + stepCost + turnPenalty;

      if (nextG < dist[nextState]) {
        dist[nextState] = nextG;
        prev[nextState] = cur.state;
        push(nextState, nextG, nx, ny);
      }
    }
  }

  if (goalState === -1) return null;

  const rawPoints: Point[] = [];
  let cursor = goalState;
  while (cursor !== -1) {
    const cell = cursor >> 1;
    const ix = cell % W;
    const iy = Math.floor(cell / W);
    rawPoints.push({ x: gridX[ix], y: gridY[iy] });
    cursor = prev[cursor];
  }
  rawPoints.reverse();

  // Replace snapped first/last coordinates with exact stub points
  if (rawPoints.length > 0) {
    rawPoints[0] = startStub;
    rawPoints[rawPoints.length - 1] = endStub;
  }
  return rawPoints;
}

/**
 * Computes an obstacle-avoiding rounded-elbow polyline and hand-drawn SVG path.
 */
export function computeRoutedEdgePath(input: RouteEdgeInput): RoutedEdgeResult {
  const {
    id,
    sourceId,
    targetId,
    sourceX,
    sourceY,
    targetX,
    targetY,
    kind,
    laneIndex = 0,
    laneCount = 1,
    obstacles,
  } = input;

  const laneOffset =
    laneCount > 1 ? (laneIndex - (laneCount - 1) / 2) * LANE_SPACING : 0;

  const start: Point = { x: sourceX, y: sourceY };
  const end: Point = { x: targetX, y: targetY };

  // Pad all member/couple obstacle rects, excluding junction nodes naturally
  // because junctions are not in `obstacles`. Keep source/target nodes padded slightly
  // smaller (6px) so stubs exiting bottom/top aren't blocked while body still cannot be crossed!
  const paddedObstacles: PaddedRect[] = obstacles.map((obs) => {
    const isEndpoint = obs.id === sourceId || obs.id === targetId;
    return padRect(obs, isEndpoint ? 6 : OBSTACLE_PADDING);
  });

  // Compute exit and entry stubs clear of endpoint bounds
  let startStub: Point;
  let endStub: Point;

  if (kind === 'SPOUSE') {
    const dir = targetX >= sourceX ? 1 : -1;
    startStub = { x: sourceX + dir * ENDPOINT_STUB, y: sourceY };
    endStub = { x: targetX - dir * ENDPOINT_STUB, y: targetY };
  } else {
    // Parent -> Junction, or Junction -> Child
    const isSourceJunction = sourceId.startsWith('junction-');
    const isTargetJunction = targetId.startsWith('junction-');
    startStub = {
      x: sourceX,
      y: sourceY + (isSourceJunction ? 4 : ENDPOINT_STUB),
    };
    endStub = {
      x: targetX,
      y: targetY - (isTargetJunction ? 4 : ENDPOINT_STUB),
    };
  }

  let bodyWaypoints: Point[] | null = null;
  let detoured = false;

  if (kind === 'SPOUSE') {
    const midX = (startStub.x + endStub.x) / 2;
    const directCandidates: Point[][] = [
      [startStub, endStub],
      [
        startStub,
        { x: midX + laneOffset, y: startStub.y },
        { x: midX + laneOffset, y: endStub.y },
        endStub,
      ],
    ];
    for (const candidate of directCandidates) {
      if (!pathIntersectsObstacles(candidate, paddedObstacles)) {
        bodyWaypoints = candidate;
        break;
      }
    }
  } else {
    const isFromJunction = sourceId.startsWith('junction-');
    const isDownward = endStub.y >= startStub.y - 2;

    if (isDownward) {
      // Reference archival style: branch cleanly horizontally along junction Y
      // or along a mid horizontal channel with per-lane offset
      const defaultMidY = isFromJunction
        ? start.y + 4 + Math.abs(laneOffset) * 0.6
        : (startStub.y + endStub.y) / 2 + laneOffset;

      const candidateYs = [
        defaultMidY,
        (startStub.y + endStub.y) / 2 + laneOffset,
        startStub.y + Math.max(8, (endStub.y - startStub.y) * 0.28) + laneOffset,
        startStub.y + Math.max(8, (endStub.y - startStub.y) * 0.72) + laneOffset,
      ];

      // Straight vertical drop first when nearly aligned vertically
      if (Math.abs(startStub.x - endStub.x) < 4) {
        if (!pathIntersectsObstacles([startStub, endStub], paddedObstacles)) {
          bodyWaypoints = [startStub, endStub];
        }
      }

      if (!bodyWaypoints) {
        for (const cy of candidateYs) {
          const zPath: Point[] = [
            startStub,
            { x: startStub.x, y: cy },
            { x: endStub.x, y: cy },
            endStub,
          ];
          if (!pathIntersectsObstacles(zPath, paddedObstacles)) {
            bodyWaypoints = zPath;
            break;
          }
        }
      }
    }
  }

  // Collision fallback via Hanan Grid A* when direct channel is blocked
  if (!bodyWaypoints) {
    detoured = true;
    const gridRoute = findOrthogonalDetour(
      startStub,
      endStub,
      paddedObstacles,
      laneOffset
    );
    if (gridRoute && gridRoute.length >= 2) {
      bodyWaypoints = gridRoute;
    } else {
      // Ultimate safe outer bypass around all obstacles (route via clear top/bottom channel)
      const minLeft = paddedObstacles.reduce(
        (acc, r) => Math.min(acc, r.left - 24),
        Math.min(startStub.x, endStub.x) - 60
      );
      const maxRight = paddedObstacles.reduce(
        (acc, r) => Math.max(acc, r.right + 24),
        Math.max(startStub.x, endStub.x) + 60
      );
      const minTop = paddedObstacles.reduce(
        (acc, r) => Math.min(acc, r.top - 24),
        Math.min(startStub.y, endStub.y) - 60
      );
      const useLeft =
        Math.abs(startStub.x - minLeft) + Math.abs(endStub.x - minLeft) <=
        Math.abs(maxRight - startStub.x) + Math.abs(maxRight - endStub.x);
      const bypassX = (useLeft ? minLeft : maxRight) + laneOffset;
      bodyWaypoints = [
        startStub,
        { x: startStub.x, y: minTop + laneOffset },
        { x: bypassX, y: minTop + laneOffset },
        { x: bypassX, y: endStub.y },
        endStub,
      ];
    }
  }

  const combined = simplifyOrthogonal([start, ...bodyWaypoints, end]);
  const rounded = expandRoundedCorners(combined, CORNER_RADIUS);

  const wobbleAmplitude = kind === 'SPOUSE' ? 1.15 : 1.35;
  const svgPath = buildWobblyPolylinePath(
    rounded,
    id,
    wobbleAmplitude,
    30
  );

  // Compute midpoint along the polyline for spouse rings or badges
  const midIdx = Math.floor(combined.length / 2);
  const a = combined[Math.max(0, midIdx - 1)];
  const b = combined[Math.min(combined.length - 1, midIdx)];
  const midPoint = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };

  return {
    path: svgPath,
    waypoints: combined,
    midPoint,
    detoured,
  };
}

/**
 * Expands sharp orthogonal bends into rounded bevel points so the hand-drawn
 * stroke curves naturally through turns rather than forming sharp 90deg corners.
 */
function expandRoundedCorners(points: Point[], radius: number): Point[] {
  if (points.length <= 2) return points;
  const out: Point[] = [points[0]];

  for (let i = 1; i < points.length - 1; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const next = points[i + 1];

    const v1x = curr.x - prev.x;
    const v1y = curr.y - prev.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);

    if (len1 < 2 || len2 < 2) {
      out.push(curr);
      continue;
    }

    const r = Math.min(radius, len1 * 0.42, len2 * 0.42);
    const pBefore: Point = {
      x: curr.x - (v1x / len1) * r,
      y: curr.y - (v1y / len1) * r,
    };
    const pAfter: Point = {
      x: curr.x + (v2x / len2) * r,
      y: curr.y + (v2y / len2) * r,
    };
    // Quadratic midpoint approximation for smooth corner arc
    const pMid: Point = {
      x: 0.25 * pBefore.x + 0.5 * curr.x + 0.25 * pAfter.x,
      y: 0.25 * pBefore.y + 0.5 * curr.y + 0.25 * pAfter.y,
    };

    out.push(pBefore, pMid, pAfter);
  }

  out.push(points[points.length - 1]);
  return out;
}

/**
 * Computes a collision-free position for a dynamic family junction knot
 * given current positions of its parent and child nodes during initial layout
 * or live dragging.
 */
export function computeDynamicJunctionPosition(params: {
  parentIds: string[];
  childIds: string[];
  nodeRectMap: Map<string, ObstacleRect>;
  allObstacles: ObstacleRect[];
}): Point | null {
  const { parentIds, childIds, nodeRectMap, allObstacles } = params;
  if (parentIds.length === 0) return null;

  let parentSumX = 0;
  let parentBottomMaxY = -Infinity;
  let validParents = 0;

  for (const pId of parentIds) {
    const r = nodeRectMap.get(pId);
    if (!r) continue;
    parentSumX += r.x + r.width / 2;
    parentBottomMaxY = Math.max(parentBottomMaxY, r.y + r.height);
    validParents++;
  }
  if (validParents === 0) return null;

  let childTopMinY = Infinity;
  let childSumX = 0;
  let validChildren = 0;
  for (const cId of childIds) {
    const r = nodeRectMap.get(cId);
    if (!r) continue;
    childSumX += r.x + r.width / 2;
    childTopMinY = Math.min(childTopMinY, r.y);
    validChildren++;
  }

  const parentCenterX = parentSumX / validParents;
  let targetX =
    validChildren > 0 && Math.abs(childSumX / validChildren - parentCenterX) > 420
      ? parentCenterX * 0.75 + (childSumX / validChildren) * 0.25
      : parentCenterX;

  let targetY = parentBottomMaxY + 46;
  if (validChildren > 0 && childTopMinY > parentBottomMaxY + 28) {
    const availableGap = childTopMinY - parentBottomMaxY;
    targetY = parentBottomMaxY + Math.min(48, Math.max(24, availableGap * 0.36));
  }

  // Ensure junction dot itself doesn't hide underneath any card AND doesn't get
  // pushed into a crowded generation row where horizontal branches cross cards
  const junctionPad = 20;
  const isClearSpot = (x: number, y: number) =>
    allObstacles.every(
      (obs) =>
        x <= obs.x - junctionPad ||
        x >= obs.x + obs.width + junctionPad ||
        y <= obs.y - junctionPad ||
        y >= obs.y + obs.height + junctionPad
    );

  const isBandMostlyClear = (y: number) =>
    allObstacles.every(
      (obs) => y <= obs.y - 12 || y >= obs.y + obs.height + 12
    );

  if (!isClearSpot(targetX, targetY)) {
    // Search small vertical offsets first (preferring clear inter-generation bands),
    // then gentle horizontal shifts near parentCenterX
    const candidateYs = [
      parentBottomMaxY + 34,
      parentBottomMaxY + 56,
      parentBottomMaxY + 20,
      ...(validChildren > 0 && Number.isFinite(childTopMinY)
        ? [childTopMinY - 28, childTopMinY - 48]
        : []),
    ];

    let resolved = false;
    for (const cy of candidateYs) {
      if (isClearSpot(targetX, cy) && isBandMostlyClear(cy)) {
        targetY = cy;
        resolved = true;
        break;
      }
    }
    if (!resolved) {
      for (const cy of candidateYs) {
        if (isClearSpot(targetX, cy)) {
          targetY = cy;
          resolved = true;
          break;
        }
      }
    }
    if (!resolved) {
      for (const dx of [-140, 140, -260, 260]) {
        if (isClearSpot(targetX + dx, targetY)) {
          targetX = targetX + dx;
          break;
        }
      }
    }
  }

  return { x: targetX, y: targetY };
}
