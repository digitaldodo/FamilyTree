'use client';

import * as React from 'react';
import { Edge, Node } from '@xyflow/react';
import {
  COUPLE_CONTAINER_HEIGHT,
  COUPLE_CONTAINER_WIDTH,
  computeDynamicJunctionPosition,
  computeRoutedEdgePath,
  JUNCTION_SIZE,
  MEMBER_CARD_HEIGHT,
  MEMBER_CARD_WIDTH,
  ObstacleRect,
  RoutedEdgeResult,
} from './connector-routing';

const EdgeRoutesContext = React.createContext<Map<string, RoutedEdgeResult>>(
  new Map()
);

export function useRoutedEdge(edgeId: string): RoutedEdgeResult | undefined {
  const routes = React.useContext(EdgeRoutesContext);
  return routes.get(edgeId);
}

function getNodeBounds(node: Node): ObstacleRect | null {
  if (node.type !== 'member' && node.type !== 'coupleContainer') {
    return null;
  }
  const defaultWidth =
    node.type === 'coupleContainer'
      ? COUPLE_CONTAINER_WIDTH
      : MEMBER_CARD_WIDTH;
  const defaultHeight =
    node.type === 'coupleContainer'
      ? COUPLE_CONTAINER_HEIGHT
      : MEMBER_CARD_HEIGHT;

  return {
    id: node.id,
    x: node.position.x,
    y: node.position.y,
    width: node.measured?.width ?? defaultWidth,
    height: node.measured?.height ?? defaultHeight,
  };
}

function getHandleAnchor(
  node: Node,
  handleId: string | null | undefined,
  rectMap: Map<string, ObstacleRect>
): { x: number; y: number } | null {
  if (node.type === 'familyJunction') {
    const cx = node.position.x + JUNCTION_SIZE / 2;
    if (handleId === 'junction-target') {
      return { x: cx, y: node.position.y + 2 };
    }
    if (handleId === 'junction-source') {
      return { x: cx, y: node.position.y + JUNCTION_SIZE - 2 };
    }
    return { x: cx, y: node.position.y + JUNCTION_SIZE / 2 };
  }

  const rect = rectMap.get(node.id);
  if (!rect) return null;

  switch (handleId) {
    case 'child-target':
      return { x: rect.x + rect.width / 2, y: rect.y };
    case 'parent-source':
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height };
    case 'spouse':
      return { x: rect.x + rect.width, y: rect.y + rect.height * 0.34 };
    case 'spouse-target':
      return { x: rect.x, y: rect.y + rect.height * 0.34 };
    default:
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
  }
}

/**
 * Recomputes positions for all `familyJunction` nodes when member/couple nodes
 * are dragged so junction dots track their parent family unit naturally.
 */
export function repositionJunctionNodes(nodes: Node[]): Node[] {
  const nodeRectMap = new Map<string, ObstacleRect>();
  const allObstacles: ObstacleRect[] = [];

  for (const node of nodes) {
    const bounds = getNodeBounds(node);
    if (bounds) {
      nodeRectMap.set(node.id, bounds);
      allObstacles.push(bounds);
    }
  }

  let changed = false;
  const nextNodes = nodes.map((node) => {
    if (node.type !== 'familyJunction') return node;
    const parentIds = Array.isArray(node.data?.parentIds)
      ? (node.data.parentIds as string[])
      : [];
    const childIds = Array.isArray(node.data?.childIds)
      ? (node.data.childIds as string[])
      : [];

    if (parentIds.length === 0) return node;

    const pos = computeDynamicJunctionPosition({
      parentIds,
      childIds,
      nodeRectMap,
      allObstacles,
    });
    if (!pos) return node;

    const nextX = pos.x - JUNCTION_SIZE / 2;
    const nextY = pos.y - JUNCTION_SIZE / 2;
    if (
      Math.abs(nextX - node.position.x) < 0.25 &&
      Math.abs(nextY - node.position.y) < 0.25
    ) {
      return node;
    }

    changed = true;
    return {
      ...node,
      position: { x: nextX, y: nextY },
    };
  });

  return changed ? nextNodes : nodes;
}

export function TreeRoutingProvider({
  nodes,
  edges,
  children,
}: {
  nodes: Node[];
  edges: Edge[];
  children: React.ReactNode;
}) {
  const routeMap = React.useMemo(() => {
    const map = new Map<string, RoutedEdgeResult>();
    const nodeById = new Map<string, Node>();
    const nodeRectMap = new Map<string, ObstacleRect>();
    const obstacles: ObstacleRect[] = [];

    for (const node of nodes) {
      nodeById.set(node.id, node);
      const bounds = getNodeBounds(node);
      if (bounds) {
        nodeRectMap.set(node.id, bounds);
        obstacles.push(bounds);
      }
    }

    // Group edges sharing the same source node so parallel child branches get
    // ordered, non-overlapping lane offsets sorted left-to-right by target X.
    const outgoingGroups = new Map<string, Edge[]>();
    for (const edge of edges) {
      const list = outgoingGroups.get(edge.source) ?? [];
      list.push(edge);
      outgoingGroups.set(edge.source, list);
    }

    const laneMeta = new Map<string, { index: number; count: number }>();
    outgoingGroups.forEach((group) => {
      const sorted = [...group].sort((a, b) => {
        const ax = nodeById.get(a.target)?.position.x ?? 0;
        const bx = nodeById.get(b.target)?.position.x ?? 0;
        return ax - bx;
      });
      sorted.forEach((edge, idx) => {
        laneMeta.set(edge.id, { index: idx, count: sorted.length });
      });
    });

    for (const edge of edges) {
      const sourceNode = nodeById.get(edge.source);
      const targetNode = nodeById.get(edge.target);
      if (!sourceNode || !targetNode) continue;

      const sourceAnchor = getHandleAnchor(
        sourceNode,
        edge.sourceHandle,
        nodeRectMap
      );
      const targetAnchor = getHandleAnchor(
        targetNode,
        edge.targetHandle,
        nodeRectMap
      );
      if (!sourceAnchor || !targetAnchor) continue;

      const lane = laneMeta.get(edge.id) ?? { index: 0, count: 1 };
      const kind = edge.data?.type === 'SPOUSE' ? 'SPOUSE' : 'PARENT';

      map.set(
        edge.id,
        computeRoutedEdgePath({
          id: edge.id,
          sourceId: edge.source,
          targetId: edge.target,
          sourceX: sourceAnchor.x,
          sourceY: sourceAnchor.y,
          targetX: targetAnchor.x,
          targetY: targetAnchor.y,
          kind,
          laneIndex: lane.index,
          laneCount: lane.count,
          obstacles,
        })
      );
    }

    return map;
  }, [nodes, edges]);

  return (
    <EdgeRoutesContext.Provider value={routeMap}>
      {children}
    </EdgeRoutesContext.Provider>
  );
}
