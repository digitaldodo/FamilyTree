'use client';

import { memo, useMemo, useState } from 'react';
import { BaseEdge, EdgeProps } from '@xyflow/react';
import {
  buildHandDrawnParentPath,
  buildHandDrawnSpousePath,
} from './hand-drawn-paths';
import { useRoutedEdge } from './tree-routing-context';

export function RelationshipEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  style = {},
  markerEnd,
  data,
  selected,
}: EdgeProps) {
  const [isHovered, setIsHovered] = useState(false);
  const routed = useRoutedEdge(id);
  const isSpouse = data?.type === 'SPOUSE';
  const isActive = selected || isHovered;

  const fallbackPath = useMemo(() => {
    if (routed?.path) return routed.path;
    if (isSpouse) {
      return buildHandDrawnSpousePath({
        sourceX,
        sourceY,
        targetX,
        targetY,
        seed: id,
      });
    }
    return buildHandDrawnParentPath({
      sourceX,
      sourceY,
      targetX,
      targetY,
      seed: id,
    });
  }, [routed?.path, id, isSpouse, sourceX, sourceY, targetX, targetY]);

  const edgePath = routed?.path ?? fallbackPath;

  const baseStroke = isSpouse
    ? 'var(--color-tree-spouse)'
    : 'var(--color-tree-connector)';
  const activeStroke = isSpouse
    ? 'var(--color-tree-spouse-active)'
    : 'var(--color-tree-connector-active)';
  const strokeColor = isActive ? activeStroke : style.stroke || baseStroke;
  const strokeWidth = isSpouse ? (isActive ? 3.0 : 2.35) : isActive ? 3.0 : 2.35;

  const midX = routed?.midPoint.x ?? (sourceX + targetX) / 2;
  const midY = routed?.midPoint.y ?? (sourceY + targetY) / 2;

  return (
    <g
      className="react-flow__edge-relationship group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Wide transparent hover/tap zone */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={24}
        className="cursor-pointer pointer-events-stroke"
      />

      {/* Soft archival ink halo on hover/select */}
      {isActive && (
        <BaseEdge
          path={edgePath}
          style={{
            strokeWidth: 6.5,
            stroke: 'var(--color-tree-glow)',
            strokeLinecap: 'round',
            transition: 'stroke-width 0.15s ease, stroke 0.15s ease',
          }}
        />
      )}

      {/* Faint offset graphite pencil whisper pass */}
      <path
        d={edgePath}
        fill="none"
        stroke={strokeColor}
        strokeWidth={1}
        strokeOpacity={0.28}
        strokeLinecap="round"
        strokeLinejoin="round"
        transform="translate(0.7, 0.55)"
        className="pointer-events-none"
      />

      {/* Primary hand-drawn graphite connector */}
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          stroke: strokeColor,
          strokeWidth,
          strokeDasharray: 'none',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          transition: 'stroke 0.15s ease, stroke-width 0.15s ease',
        }}
      />

      {/* Interlocking rings rendered inline for standalone SPOUSE edges */}
      {isSpouse && (
        <g
          transform={`translate(${midX - 18}, ${midY - 11})`}
          className="pointer-events-none"
        >
          <rect
            x="2"
            y="1"
            width="32"
            height="20"
            rx="10"
            fill="var(--color-background)"
            fillOpacity="0.9"
          />
          <path
            d="M 13.5 4.2 C 17.6 4.0, 20.5 6.8, 20.3 11.0 C 20.1 15.2, 16.9 18.0, 13.0 17.8 C 8.9 17.6, 6.0 14.7, 6.2 10.6 C 6.4 6.5, 9.5 4.3, 13.5 4.2 Z"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M 22.8 4.1 C 27.0 4.3, 29.9 7.2, 29.7 11.3 C 29.5 15.4, 26.2 18.0, 22.4 17.8 C 18.3 17.6, 15.7 14.7, 15.9 10.6 C 16.1 6.6, 18.9 4.0, 22.8 4.1 Z"
            fill="none"
            stroke={strokeColor}
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
      )}

      {/* Gold Flow Animation Highlight (parent-child edges) */}
      {!isSpouse && (
        <path
          id={`glow-path-${id}`}
          d={edgePath}
          fill="none"
          stroke="var(--color-tree-gold, #b57d2c)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="gold-flow-edge-path opacity-0 transition-opacity"
          style={{ strokeDasharray: '2000', strokeDashoffset: '2000' }}
        />
      )}
    </g>
  );
}

export const RelationshipEdgeMemo = memo(RelationshipEdge);
