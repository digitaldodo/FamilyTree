import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeDynamicJunctionPosition,
  computeRoutedEdgePath,
  MEMBER_CARD_HEIGHT,
  MEMBER_CARD_WIDTH,
  ObstacleRect,
} from './connector-routing';
import { Point } from './hand-drawn-paths';

function segmentHitsRect(a: Point, b: Point, r: ObstacleRect): boolean {
  for (let t = 0.02; t <= 0.98; t += 0.02) {
    const x = a.x + (b.x - a.x) * t;
    const y = a.y + (b.y - a.y) * t;
    if (x > r.x && x < r.x + r.width && y > r.y && y < r.y + r.height) {
      return true;
    }
  }
  return false;
}

describe('connector-routing collision avoidance', () => {
  it('routes straight vertically when source and target are aligned with no obstacle', () => {
    const parent: ObstacleRect = {
      id: 'p1',
      x: 100,
      y: 0,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const child: ObstacleRect = {
      id: 'c1',
      x: 100,
      y: 420,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };

    const result = computeRoutedEdgePath({
      id: 'e-p1-c1',
      sourceId: 'p1',
      targetId: 'c1',
      sourceX: parent.x + parent.width / 2,
      sourceY: parent.y + parent.height,
      targetX: child.x + child.width / 2,
      targetY: child.y,
      kind: 'PARENT',
      obstacles: [parent, child],
    });

    assert.equal(result.detoured, false);
    assert.ok(result.path.startsWith('M '));
    assert.ok(result.waypoints.length >= 2);
  });

  it('detours around an unrelated member card placed directly in the path', () => {
    const junctionX = 200;
    const junctionY = 330;
    const child: ObstacleRect = {
      id: 'c1',
      x: 420,
      y: 520,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const blocker: ObstacleRect = {
      id: 'blocker',
      x: 240,
      y: 310,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };

    const result = computeRoutedEdgePath({
      id: 'e-j1-c1',
      sourceId: 'junction-p1',
      targetId: 'c1',
      sourceX: junctionX,
      sourceY: junctionY,
      targetX: child.x + child.width / 2,
      targetY: child.y,
      kind: 'PARENT',
      obstacles: [child, blocker],
    });

    assert.equal(result.detoured, true);
    for (let i = 0; i < result.waypoints.length - 1; i++) {
      assert.equal(
        segmentHitsRect(result.waypoints[i], result.waypoints[i + 1], blocker),
        false,
        `Segment ${i} should not intersect blocker card`
      );
    }
  });

  it('routes cleanly around source/target when child is dragged above parent', () => {
    const parent: ObstacleRect = {
      id: 'p1',
      x: 300,
      y: 500,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const draggedChild: ObstacleRect = {
      id: 'c1',
      x: 300,
      y: 80,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };

    const result = computeRoutedEdgePath({
      id: 'e-reversed',
      sourceId: 'p1',
      targetId: 'c1',
      sourceX: parent.x + parent.width / 2,
      sourceY: parent.y + parent.height,
      targetX: draggedChild.x + draggedChild.width / 2,
      targetY: draggedChild.y,
      kind: 'PARENT',
      obstacles: [parent, draggedChild],
    });

    assert.equal(result.detoured, true);
    for (let i = 1; i < result.waypoints.length - 2; i++) {
      assert.equal(
        segmentHitsRect(result.waypoints[i], result.waypoints[i + 1], parent),
        false,
        `Inner segment ${i} must loop outside parent card`
      );
      assert.equal(
        segmentHitsRect(
          result.waypoints[i],
          result.waypoints[i + 1],
          draggedChild
        ),
        false,
        `Inner segment ${i} must loop outside child card`
      );
    }
  });

  it('separates parallel sibling lanes so multiple connectors do not stack identically', () => {
    const childLeft: ObstacleRect = {
      id: 'cL',
      x: 40,
      y: 500,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const childRight: ObstacleRect = {
      id: 'cR',
      x: 440,
      y: 500,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };

    const leftRoute = computeRoutedEdgePath({
      id: 'e-left',
      sourceId: 'junction-root',
      targetId: 'cL',
      sourceX: 340,
      sourceY: 320,
      targetX: childLeft.x + childLeft.width / 2,
      targetY: childLeft.y,
      kind: 'PARENT',
      laneIndex: 0,
      laneCount: 2,
      obstacles: [childLeft, childRight],
    });

    const rightRoute = computeRoutedEdgePath({
      id: 'e-right',
      sourceId: 'junction-root',
      targetId: 'cR',
      sourceX: 340,
      sourceY: 320,
      targetX: childRight.x + childRight.width / 2,
      targetY: childRight.y,
      kind: 'PARENT',
      laneIndex: 1,
      laneCount: 2,
      obstacles: [childLeft, childRight],
    });

    assert.notEqual(leftRoute.path, rightRoute.path);
  });

  it('recalculates dynamic junction position and dodges obstructing cards', () => {
    const parent: ObstacleRect = {
      id: 'p1',
      x: 200,
      y: 100,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const intruder: ObstacleRect = {
      id: 'other',
      x: 190,
      y: 410,
      width: MEMBER_CARD_WIDTH,
      height: MEMBER_CARD_HEIGHT,
    };
    const rectMap = new Map<string, ObstacleRect>([
      ['p1', parent],
      ['other', intruder],
    ]);

    const pos = computeDynamicJunctionPosition({
      parentIds: ['p1'],
      childIds: ['c1'],
      nodeRectMap: rectMap,
      allObstacles: [parent, intruder],
    });

    assert.ok(pos);
    const insideIntruder =
      pos.x > intruder.x &&
      pos.x < intruder.x + intruder.width &&
      pos.y > intruder.y &&
      pos.y < intruder.y + intruder.height;
    assert.equal(insideIntruder, false);
  });
});
