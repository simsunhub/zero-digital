import React, { useEffect, useRef } from 'react';

/**
 * Unslop Code-Glyph Canvas (derived from heydamir/unslop effects.md)
 * Draws an architectural software-system form on the right half of the hero
 * using Zero Digital's engineering symbols (. : / { } < > = 0 1), leaving
 * calm negative space on the left for the headline.
 * Gently reacts to cursor movement across the hero and pauses offscreen.
 */
const HeroGlyphCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const chars = [' ', '.', ':', '/', '{', '}', '<', '>', '=', '0', '1'];
    const cell = 11;
    let rafId = 0;
    let lastTime = 0;
    let step = 0;
    let visible = true;
    const pointer = { x: -999, y: -999, active: false };
    const smoothPointer = { x: -999, y: -999 };
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    interface CellPoint {
      x: number;
      y: number;
      px: number;
      py: number;
      baseLight: number;
      isAccent: boolean;
      seed: number;
    }

    let cells: CellPoint[] = [];

    const buildGrid = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(320, Math.floor(rect.width));
      const h = Math.max(320, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cols = Math.floor(w / cell);
      const rows = Math.floor(h / cell);
      const isNarrow = w < 900;

      const cx = isNarrow ? cols * 0.68 : cols * 0.72;
      const cy = isNarrow ? rows * 0.34 : rows * 0.48;
      const rx = Math.min(cols * 0.24, rows * 0.44);
      const ry = rx * 0.85;

      const nextCells: CellPoint[] = [];

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const dx = (x - cx) / rx;
          const dy = (y - cy) / ry;

          const manhattan = Math.abs(dx) + Math.abs(dy);
          const radial = Math.sqrt(dx * dx + dy * dy);

          const leftFade = Math.min(1, Math.max(0, (x / cols - (isNarrow ? 0.05 : 0.26)) * 2.4));
          if (leftFade <= 0.02) continue;

          let light = 0;
          let isAccent = false;

          if (manhattan < 1.38 && manhattan > 0.82) {
            const ring = 1 - Math.abs(manhattan - 1.1) / 0.28;
            light = Math.max(light, ring * 0.65);
          }

          if (Math.abs(dx) < 0.62 && Math.abs(dy) < 0.62) {
            const plane = 0.48 + 0.34 * Math.cos((dx - dy) * 3.1);
            light = Math.max(light, plane);
            if (Math.abs(dx + dy) < 0.14) {
              isAccent = true;
              light = 0.92;
            }
          }

          if (Math.abs(dy) < 0.08 && dx > 0.6 && dx < 1.9) {
            light = Math.max(light, (1 - (dx - 0.6) / 1.3) * 0.72);
            isAccent = true;
          }

          if (radial < 1.9) {
            light = Math.max(light, (1 - radial / 1.9) * 0.22);
          }

          light *= leftFade;
          if (light > 0.08) {
            nextCells.push({
              x,
              y,
              px: x * cell + cell / 2,
              py: y * cell + cell / 2,
              baseLight: Math.min(1, light),
              isAccent,
              seed: Math.sin(x * 12.9898 + y * 78.233) * 43758.5453,
            });
          }
        }
      }

      cells = nextCells;
    };

    const draw = (tick: number) => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      ctx.font = '500 10px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (pointer.active) {
        smoothPointer.x += (pointer.x - smoothPointer.x) * 0.28;
        smoothPointer.y += (pointer.y - smoothPointer.y) * 0.28;
      }

      const influenceRadius = 110;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const flicker = !reducedMotion && Math.sin(c.seed * 0.1 + tick * 0.45) > 0.9 ? 1 : 0;

        let boost = 0;
        let nearCursor = false;
        if (pointer.active && !reducedMotion) {
          const dist = Math.hypot(c.px - smoothPointer.x, c.py - smoothPointer.y);
          if (dist < influenceRadius) {
            boost = (1 - dist / influenceRadius) * 0.45;
            if (dist < 64) nearCursor = true;
          }
        }

        const effectiveLight = Math.min(1, c.baseLight + boost);
        const idx = Math.min(
          chars.length - 1,
          Math.max(1, Math.floor(effectiveLight * (chars.length - 1)) + flicker)
        );

        if (c.isAccent || nearCursor) {
          ctx.fillStyle = `rgba(232, 114, 52, ${(0.42 + effectiveLight * 0.54).toFixed(2)})`;
        } else {
          ctx.fillStyle = `rgba(242, 239, 233, ${(0.12 + effectiveLight * 0.62).toFixed(2)})`;
        }

        ctx.fillText(chars[idx], c.px, c.py);
      }
    };

    buildGrid();
    draw(0);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;

      if (inside) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        if (!pointer.active) {
          smoothPointer.x = pointer.x;
          smoothPointer.y = pointer.y;
        }
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const onResize = () => {
      buildGrid();
      draw(step);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const interval = pointer.active ? 80 : 125;
      if (!visible || now - lastTime < interval) return;
      lastTime = now;
      draw(++step);
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
      }}
    />
  );
};

export default HeroGlyphCanvas;
