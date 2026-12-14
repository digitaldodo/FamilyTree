'use client';

import * as React from 'react';
import { useTheme } from 'next-themes';

interface TrailPoint {
  x: number;
  y: number;
  t: number;
  speed: number;
  jitter: number;
}

interface ContactMark {
  x: number;
  y: number;
  t: number;
}

const TRAIL_LIFETIME_MS = 480;
const MARK_LIFETIME_MS = 260;

/**
 * Theme-aware sharpened graphite pencil cursor and fleeting paper-grain trail.
 * Runs imperatively on Canvas + GPU-transformed SVG ref with zero React re-renders
 * on pointer movement. Automatically disables on touch/coarse-pointer devices
 * and when `prefers-reduced-motion` is enabled.
 */
export function GraphitePencilCursor() {
  const { resolvedTheme } = useTheme();
  const [enabled, setEnabled] = React.useState(false);

  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const pencilRef = React.useRef<HTMLDivElement | null>(null);

  const isDarkRef = React.useRef(false);

  React.useEffect(() => {
    isDarkRef.current = resolvedTheme === 'dark';
  }, [resolvedTheme]);

  React.useEffect(() => {
    const fineQuery = window.matchMedia('(pointer: fine)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(fineQuery.matches && !motionQuery.matches);
    };

    evaluate();
    fineQuery.addEventListener('change', evaluate);
    motionQuery.addEventListener('change', evaluate);

    return () => {
      fineQuery.removeEventListener('change', evaluate);
      motionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  React.useEffect(() => {
    const root = document.documentElement;
    if (!enabled) {
      delete root.dataset.graphiteCursor;
      return;
    }

    root.dataset.graphiteCursor = 'true';

    const canvas = canvasRef.current;
    const pencilEl = pencilRef.current;
    if (!canvas || !pencilEl) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resizeCanvas = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const trail: TrailPoint[] = [];
    const marks: ContactMark[] = [];
    let rafId: number | null = null;
    let lastX = -100;
    let lastY = -100;
    let lastMoveTime = 0;
    let pointCounter = 0;
    let cursorVisible = false;

    const isNativeInputTarget = (target: EventTarget | null): boolean => {
      if (!(target instanceof Element)) return false;
      return Boolean(
        target.closest(
          'input, textarea, select, [contenteditable="true"], [data-no-pencil-cursor="true"]'
        )
      );
    };

    const setPencilVisibility = (visible: boolean, target?: EventTarget | null) => {
      const dragging = document.body.dataset.treeDragging === 'true';
      const hideForInput = isNativeInputTarget(target ?? null);
      const shouldShow = visible && !dragging && !hideForInput;
      pencilEl.style.opacity = shouldShow ? '1' : '0';
      cursorVisible = shouldShow;
    };

    const drawFrame = () => {
      const now = performance.now();
      const dark = isDarkRef.current;

      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      // Prune expired points & contact marks
      while (trail.length > 0 && now - trail[0].t > TRAIL_LIFETIME_MS) {
        trail.shift();
      }
      while (marks.length > 0 && now - marks[0].t > MARK_LIFETIME_MS) {
        marks.shift();
      }

      const dragging = document.body.dataset.treeDragging === 'true';

      if (!dragging && trail.length > 1) {
        const strokeRgb = dark ? '238, 224, 198' : '48, 35, 24';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 1; i < trail.length; i++) {
          const p0 = trail[i - 1];
          const p1 = trail[i];
          const dist = Math.hypot(p1.x - p0.x, p1.y - p0.y);
          if (dist > 72) continue;

          const age = 1 - (now - p1.t) / TRAIL_LIFETIME_MS;
          if (age <= 0) continue;

          const baseAlpha = Math.max(0, Math.min(1, age * age)) * (dark ? 0.38 : 0.32);
          const width = Math.max(0.75, Math.min(2.1, 1.55 - p1.speed * 0.012));

          // Primary graphite contact line
          ctx.strokeStyle = `rgba(${strokeRgb}, ${baseAlpha.toFixed(3)})`;
          ctx.lineWidth = width;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.lineTo(p1.x, p1.y);
          ctx.stroke();

          // Textured dry paper grain whisper offset
          ctx.strokeStyle = `rgba(${strokeRgb}, ${(baseAlpha * 0.45).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.moveTo(p0.x + p0.jitter, p0.y - p0.jitter * 0.6);
          ctx.lineTo(p1.x + p1.jitter, p1.y + p1.jitter * 0.7);
          ctx.stroke();
        }
      }

      // Brief understated pencil-contact tap mark
      for (const m of marks) {
        const age = 1 - (now - m.t) / MARK_LIFETIME_MS;
        if (age <= 0) continue;
        const rgb = dark ? '243, 232, 210' : '36, 26, 19';
        const r = 2 + (1 - age) * 5.5;

        ctx.fillStyle = `rgba(${rgb}, ${(age * 0.34).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${rgb}, ${(age * 0.24).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(m.x, m.y, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (trail.length > 0 || marks.length > 0) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    };

    const scheduleRender = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;

      const x = e.clientX;
      const y = e.clientY;
      pencilEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      setPencilVisibility(true, e.target);

      const dragging = document.body.dataset.treeDragging === 'true';
      const hasTextSelection =
        Boolean(window.getSelection()?.toString().length) && (e.buttons & 1) === 1;

      if (dragging || hasTextSelection || isNativeInputTarget(e.target)) {
        if (dragging && trail.length > 0) {
          trail.length = 0;
          scheduleRender();
        }
        return;
      }

      const now = performance.now();
      const dist = Math.hypot(x - lastX, y - lastY);

      if (dist >= 2.8) {
        const dt = Math.max(1, now - lastMoveTime);
        const speed = (dist / dt) * 16;
        pointCounter += 1;
        trail.push({
          x,
          y,
          t: now,
          speed,
          jitter: ((pointCounter % 3) - 1) * 0.85,
        });
        if (trail.length > 44) trail.shift();
        lastX = x;
        lastY = y;
        lastMoveTime = now;
        scheduleRender();
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (
        document.body.dataset.treeDragging === 'true' ||
        isNativeInputTarget(e.target)
      ) {
        return;
      }
      marks.push({ x: e.clientX, y: e.clientY, t: performance.now() });
      scheduleRender();
    };

    const handleMouseLeave = () => {
      if (cursorVisible) {
        pencilEl.style.opacity = '0';
        cursorVisible = false;
      }
    };

    // Keep visibility reactive while dragging changes body attribute
    const observer = new MutationObserver(() => {
      if (document.body.dataset.treeDragging === 'true') {
        pencilEl.style.opacity = '0';
        trail.length = 0;
        scheduleRender();
      } else if (lastX >= 0 && lastY >= 0) {
        pencilEl.style.opacity = '1';
      }
    });
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-tree-dragging'],
    });

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      delete root.dataset.graphiteCursor;
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
      observer.disconnect();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isDark = resolvedTheme === 'dark';

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-[9997] print:hidden"
      />
      <div
        ref={pencilRef}
        aria-hidden="true"
        className="fixed top-0 left-0 pointer-events-none z-[9999] opacity-0 transition-opacity duration-100 print:hidden"
        style={{ willChange: 'transform' }}
      >
        {/* Sharpened graphite pencil positioned with exact tip at (0, 0) */}
        <svg
          width="30"
          height="30"
          viewBox="0 0 32 32"
          fill="none"
          className="-translate-x-[1px] -translate-y-[1px] drop-shadow-[0_2px_3px_rgba(0,0,0,0.22)]"
        >
          {/* Wooden shaved cone */}
          <path
            d="M 1.2 1.2 L 10.6 5.6 L 5.6 10.6 Z"
            fill={isDark ? '#B9A383' : '#DFC397'}
            stroke={isDark ? '#E8D9BC' : '#3B2618'}
            strokeWidth="0.9"
            strokeLinejoin="round"
          />
          {/* Dark charcoal / ivory graphite sharpened tip */}
          <path
            d="M 0.8 0.8 L 4.6 2.6 L 2.6 4.6 Z"
            fill={isDark ? '#F5E9D3' : '#1E1510'}
          />
          {/* Pencil hexagonal barrel */}
          <path
            d="M 10.6 5.6 L 27.5 22.5 C 28.4 23.4, 28.4 24.8, 27.5 25.7 L 25.7 27.5 C 24.8 28.4, 23.4 28.4, 22.5 27.5 L 5.6 10.6 Z"
            fill={isDark ? '#6D5C49' : '#4C3626'}
            stroke={isDark ? '#F3E8D2' : '#241A13'}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          {/* Subtle facet shading ridge */}
          <path
            d="M 8.2 8.2 L 24.8 24.8"
            stroke={isDark ? 'rgba(255,248,232,0.42)' : 'rgba(235,212,174,0.32)'}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Brass ferrule & eraser cap */}
          <path
            d="M 21.8 26.8 L 26.8 21.8 L 28.6 23.6 L 23.6 28.6 Z"
            fill={isDark ? '#D9A441' : '#B57D2C'}
          />
        </svg>
      </div>
    </>
  );
}
