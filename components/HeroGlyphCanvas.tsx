import React, { useEffect, useRef } from 'react';

export type HeroGlyphVariant = 'ai' | 'saas' | 'mobile' | 'brand';

interface HeroGlyphCanvasProps {
  variant?: HeroGlyphVariant;
  active?: boolean;
}

/**
 * Unslop Code-Glyph Canvas (derived from heydamir/unslop effects.md)
 * Draws themed, living architectural software-system forms on the right half
 * of the hero for each discipline (AI, SaaS, Mobile, Brand), leaving calm
 * negative space on the left for the headline.
 * Gently reacts to cursor movement across the hero and pauses when offscreen/inactive.
 */
const HeroGlyphCanvas: React.FC<HeroGlyphCanvasProps> = ({ variant = 'ai', active = true }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const charSets: Record<HeroGlyphVariant, string[]> = {
      ai: [' ', '.', ':', '/', '{', '}', '<', '>', '=', '0', '1'],
      saas: [' ', '.', ':', '-', '+', '|', '[', ']', '=', '#', '0'],
      mobile: [' ', '.', ':', '|', '(', ')', '/', '0', '1', '*', '+'],
      brand: [' ', '.', ':', '+', 'x', '/', '\\', 'o', 'O', '0', '*'],
    };
    const chars = charSets[variant];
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
      dx: number;
      dy: number;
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

          if (variant === 'ai') {
            // Original Slide 01 — untouched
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
          } else if (variant === 'saas') {
            // Slide 02 — Modular Web / SaaS Window & Live Data Telemetry Wave
            const inFrame = Math.abs(dx) < 1.26 && Math.abs(dy) < 0.86;
            const onOuterBorder =
              inFrame && (Math.abs(Math.abs(dx) - 1.22) < 0.07 || Math.abs(Math.abs(dy) - 0.82) < 0.07);
            const onHeaderBar = Math.abs(dx) < 1.2 && Math.abs(dy + 0.56) < 0.06;
            const onSidebar = dy > -0.56 && dy < 0.8 && Math.abs(dx + 0.62) < 0.06;

            if (onOuterBorder || onHeaderBar || onSidebar) {
              light = Math.max(light, 0.72);
            } else if (inFrame) {
              // Subtle modular grid inside dashboard
              const gridLine = Math.abs((dx * 4) % 1) < 0.12 || Math.abs((dy * 3) % 1) < 0.12;
              light = Math.max(light, gridLine ? 0.32 : 0.14);

              // Telemetry chart curve in right main pane
              if (dx > -0.52 && dx < 1.12 && dy > -0.45 && dy < 0.72) {
                const waveY = 0.12 - 0.34 * Math.sin(dx * 3.2 - 0.5) * Math.cos(dx * 1.4);
                const distCurve = Math.abs(dy - waveY);
                if (distCurve < 0.1) {
                  light = 0.94;
                  isAccent = true;
                } else if (dy > waveY && dy < 0.68) {
                  light = Math.max(light, (1 - (dy - waveY) / 0.9) * 0.42);
                }
              }

              // Sidebar navigation rows
              if (dx > -1.12 && dx < -0.7 && dy > -0.42 && dy < 0.65) {
                if (Math.abs(((dy + 0.4) * 3.5) % 1) < 0.35) {
                  light = Math.max(light, 0.54);
                  if (dy > -0.42 && dy < -0.22) isAccent = true;
                }
              }
            }

            if (radial < 1.95) {
              light = Math.max(light, (1 - radial / 1.95) * 0.16);
            }
          } else if (variant === 'mobile') {
            // Slide 03 — Mobile Device Silhouette + Concentric Signal Ripples
            const bw = 0.52;
            const bh = 1.02;
            const cr = 0.18;
            const qx = Math.max(Math.abs(dx) - (bw - cr), 0);
            const qy = Math.max(Math.abs(dy) - (bh - cr), 0);
            const sdfPhone = Math.hypot(qx, qy) - cr;

            // Phone chassis outline
            if (Math.abs(sdfPhone) < 0.065) {
              light = Math.max(light, 0.86);
            } else if (sdfPhone < 0) {
              // Inside screen: dynamic island + glowing app card + action bar
              light = Math.max(light, 0.22);
              if (Math.abs(dx) < 0.18 && Math.abs(dy + 0.82) < 0.05) {
                light = 0.88;
                isAccent = true;
              }
              if (Math.abs(dx) < 0.36 && dy > -0.46 && dy < 0.18) {
                const cardVal = 0.48 + 0.28 * Math.cos((dx + dy) * 4.2);
                light = Math.max(light, cardVal);
                if (Math.abs(dy + 0.14) < 0.09) isAccent = true;
              }
              if (Math.abs(dx) < 0.34 && dy > 0.34 && dy < 0.56) {
                light = Math.max(light, 0.58);
              }
              if (Math.abs(dx) < 0.2 && Math.abs(dy - 0.86) < 0.04) {
                light = 0.72;
              }
            }

            // Concentric wireless/signal ripples radiating around device
            if (sdfPhone > 0.12 && radial < 1.85) {
              const ripple = Math.sin(radial * 8.5);
              if (ripple > 0.62) {
                const fade = 1 - radial / 1.85;
                light = Math.max(light, fade * 0.68);
                if (radial > 0.95 && radial < 1.32) isAccent = true;
              } else {
                light = Math.max(light, (1 - radial / 1.85) * 0.16);
              }
            }
          } else {
            // Slide 04 — Brand & Design System (Golden Ratio Circles + Architectural Crosshair)
            const r1 = Math.abs(radial - 0.96);
            const r2 = Math.abs(radial - 0.56);
            const rOffset = Math.abs(Math.hypot(dx - 0.36, dy + 0.18) - 0.64);
            const rOffset2 = Math.abs(Math.hypot(dx + 0.34, dy - 0.22) - 0.52);

            if (r1 < 0.065) {
              light = Math.max(light, (1 - r1 / 0.065) * 0.82);
            }
            if (r2 < 0.06) {
              light = Math.max(light, (1 - r2 / 0.06) * 0.9);
              isAccent = true;
            }
            if (rOffset < 0.055) {
              light = Math.max(light, (1 - rOffset / 0.055) * 0.68);
            }
            if (rOffset2 < 0.055) {
              light = Math.max(light, (1 - rOffset2 / 0.055) * 0.62);
            }

            // Architectural crosshair & 45° golden axis
            if (radial < 1.45 && (Math.abs(dx) < 0.045 || Math.abs(dy) < 0.045)) {
              light = Math.max(light, (1 - radial / 1.45) * 0.58);
            }
            if (radial < 1.1 && Math.abs(dx - dy) < 0.065) {
              light = Math.max(light, 0.78);
              isAccent = true;
            }
            if (radial < 1.9) {
              light = Math.max(light, (1 - radial / 1.9) * 0.18);
            }
          }

          light *= leftFade;
          if (light > 0.08) {
            nextCells.push({
              x,
              y,
              px: x * cell + cell / 2,
              py: y * cell + cell / 2,
              dx,
              dy,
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

        // Subtle live wave motion tailored to each discipline
        let waveBoost = 0;
        let dynamicAccent = c.isAccent;
        if (!reducedMotion && variant === 'saas') {
          const pulse = Math.sin(c.dx * 3.0 - tick * 0.18);
          if (pulse > 0.82 && Math.abs(c.dy) < 0.65) waveBoost = 0.22;
        } else if (!reducedMotion && variant === 'mobile') {
          const rad = Math.hypot(c.dx, c.dy);
          const pulse = Math.sin(rad * 6.5 - tick * 0.24);
          if (rad > 0.62 && pulse > 0.78) {
            waveBoost = 0.28;
            if (pulse > 0.92) dynamicAccent = true;
          }
        } else if (!reducedMotion && variant === 'brand') {
          const angle = Math.atan2(c.dy, c.dx);
          const sweep = Math.sin(angle * 2 - tick * 0.14);
          if (sweep > 0.84) waveBoost = 0.2;
        }

        let boost = waveBoost;
        let nearCursor = false;
        if (pointer.active && !reducedMotion) {
          const dist = Math.hypot(c.px - smoothPointer.x, c.py - smoothPointer.y);
          if (dist < influenceRadius) {
            boost += (1 - dist / influenceRadius) * 0.45;
            if (dist < 64) nearCursor = true;
          }
        }

        const effectiveLight = Math.min(1, c.baseLight + boost);
        const idx = Math.min(
          chars.length - 1,
          Math.max(1, Math.floor(effectiveLight * (chars.length - 1)) + flicker)
        );

        if (dynamicAccent || nearCursor) {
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
      if (!activeRef.current) return;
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
      if (!visible || !activeRef.current || now - lastTime < interval) return;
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
  }, [variant]);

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
