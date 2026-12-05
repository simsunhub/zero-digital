import React, { useEffect, useRef } from 'react';

export type HeroAmbientStyle = 'saas' | 'mobile' | 'brand';

interface HeroAmbientCanvasProps {
  mode: HeroAmbientStyle;
  active: boolean;
}

/**
 * Three distinct, living architectural visual languages for Hero slides 02–04:
 * - saas:   Crisp vector CAD wireframe nodes & traveling telemetry packets
 * - mobile: Flowing generative topographic signal ribbons with cursor ripple
 * - brand:  Kinetic Swiss/Bauhaus sculptural arcs, golden grid & warm core light
 *
 * All share Zero Digital's warm obsidian / alabaster / ember (#e87234) palette,
 * leave calm negative space on the left for the headline, react to pointer movement,
 * and pause automatically when inactive or scrolled offscreen.
 */
const HeroAmbientCanvas: React.FC<HeroAmbientCanvasProps> = ({ mode, active }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 1280;
    let height = 720;
    let visible = true;
    let rafId = 0;
    let t = 0;

    const pointer = { nx: 0, ny: 0, tx: 0, ty: 0, px: -999, py: -999, inside: false };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawSaas = (time: number) => {
      const isNarrow = width < 900;
      const cx = isNarrow ? width * 0.62 : width * 0.72;
      const cy = isNarrow ? height * 0.36 : height * 0.5;
      const ox = pointer.nx * 18;
      const oy = pointer.ny * 14;

      // Subtle architectural perspective grid on the right half
      ctx.save();
      const gridStep = 44;
      const startX = Math.floor((isNarrow ? width * 0.1 : width * 0.34) / gridStep) * gridStep;
      for (let x = startX; x < width + gridStep; x += gridStep) {
        const fade = Math.min(1, Math.max(0, (x - width * 0.32) / (width * 0.35)));
        ctx.strokeStyle = `rgba(242, 239, 233, ${(0.035 * fade).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + ox * 0.25, 0);
        ctx.lineTo(x + ox * 0.25, height);
        ctx.stroke();
      }
      for (let y = 0; y < height + gridStep; y += gridStep) {
        const grad = ctx.createLinearGradient(width * 0.32, y, width, y);
        grad.addColorStop(0, 'rgba(242, 239, 233, 0)');
        grad.addColorStop(0.5, 'rgba(242, 239, 233, 0.04)');
        grad.addColorStop(1, 'rgba(242, 239, 233, 0.015)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width * 0.32, y + oy * 0.25);
        ctx.lineTo(width, y + oy * 0.25);
        ctx.stroke();
      }

      // Layered floating architectural UI wireframe cards (CAD blueprint aesthetic)
      const cards = [
        { x: cx - 190 + ox * 0.5, y: cy - 135 + oy * 0.5, w: 380, h: 250, accent: false },
        { x: cx - 135 + ox * 0.9, y: cy - 85 + oy * 0.9, w: 290, h: 175, accent: true },
        { x: cx + 75 + ox * 1.25, y: cy + 35 + oy * 1.25, w: 170, h: 105, accent: false },
      ];

      cards.forEach((c, idx) => {
        ctx.save();
        ctx.fillStyle = idx === 1 ? 'rgba(22, 21, 19, 0.72)' : 'rgba(18, 17, 15, 0.52)';
        ctx.strokeStyle = c.accent ? 'rgba(232, 114, 52, 0.38)' : 'rgba(242, 239, 233, 0.14)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(c.x, c.y, c.w, c.h, 12);
        ctx.fill();
        ctx.stroke();

        // Top window bar divider
        ctx.beginPath();
        ctx.moveTo(c.x, c.y + 30);
        ctx.lineTo(c.x + c.w, c.y + 30);
        ctx.strokeStyle = 'rgba(242, 239, 233, 0.08)';
        ctx.stroke();

        // Three subtle window dots
        for (let d = 0; d < 3; d++) {
          ctx.fillStyle = d === 0 && c.accent ? 'rgba(232, 114, 52, 0.75)' : 'rgba(242, 239, 233, 0.22)';
          ctx.beginPath();
          ctx.arc(c.x + 16 + d * 12, c.y + 15, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }

        // Live animated telemetry curve inside the main focus card
        if (idx === 1) {
          ctx.beginPath();
          const pad = 22;
          const plotW = c.w - pad * 2;
          const baseY = c.y + c.h - 32;
          for (let i = 0; i <= 48; i++) {
            const p = i / 48;
            const px = c.x + pad + p * plotW;
            const wave =
              Math.sin(p * 6.5 - time * 1.6) * 18 +
              Math.cos(p * 11 - time * 0.9) * 8 +
              p * 26;
            const py = baseY - 24 - wave;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = 'rgba(232, 114, 52, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Area glow under curve
          ctx.lineTo(c.x + c.w - pad, baseY);
          ctx.lineTo(c.x + pad, baseY);
          ctx.closePath();
          const areaGrad = ctx.createLinearGradient(0, c.y + 50, 0, baseY);
          areaGrad.addColorStop(0, 'rgba(232, 114, 52, 0.22)');
          areaGrad.addColorStop(1, 'rgba(232, 114, 52, 0)');
          ctx.fillStyle = areaGrad;
          ctx.fill();
        }

        // Live bars inside bottom-right metric card
        if (idx === 2) {
          for (let b = 0; b < 6; b++) {
            const bh = 18 + Math.sin(time * 1.4 + b * 0.9) * 12 + b * 4;
            ctx.fillStyle = b === 4 ? 'rgba(232, 114, 52, 0.78)' : 'rgba(242, 239, 233, 0.2)';
            ctx.fillRect(c.x + 22 + b * 22, c.y + c.h - 16 - bh, 10, bh);
          }
        }
        ctx.restore();
      });

      // Traveling luminous data packets along horizontal/vertical API traces
      const traces = [
        { x1: cx - 260, y1: cy - 60, x2: cx - 135, y2: cy - 60, speed: 0.42, phase: 0.1 },
        { x1: cx + 155, y1: cy - 15, x2: cx + 290, y2: cy - 15, speed: 0.36, phase: 0.55 },
        { x1: cx + 20, y1: cy - 200, x2: cx + 20, y2: cy - 85, speed: 0.3, phase: 0.8 },
      ];
      traces.forEach((tr) => {
        ctx.strokeStyle = 'rgba(242, 239, 233, 0.1)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(tr.x1 + ox * 0.6, tr.y1 + oy * 0.6);
        ctx.lineTo(tr.x2 + ox * 0.6, tr.y2 + oy * 0.6);
        ctx.stroke();

        const prog = (time * tr.speed + tr.phase) % 1;
        const px = tr.x1 + (tr.x2 - tr.x1) * prog + ox * 0.6;
        const py = tr.y1 + (tr.y2 - tr.y1) * prog + oy * 0.6;
        ctx.fillStyle = '#e87234';
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    };

    const drawMobile = (time: number) => {
      // Flowing generative topographic silk ribbons (organic signal field)
      const isNarrow = width < 900;
      const startX = isNarrow ? 0 : width * 0.24;
      const lineCount = 26;
      const segs = 72;

      ctx.save();
      for (let i = 0; i < lineCount; i++) {
        const norm = i / (lineCount - 1);
        const baseY = height * (0.18 + norm * 0.68);
        const isAccentLine = i === 11 || i === 12 || i === 13;

        ctx.beginPath();
        for (let s = 0; s <= segs; s++) {
          const u = s / segs;
          const x = startX + u * (width - startX + 20);
          const env = Math.sin(u * Math.PI); // calm at left & right edges

          const wave1 = Math.sin(u * 4.8 - time * 0.85 + norm * 4.2) * 34 * env;
          const wave2 = Math.cos(u * 8.5 + time * 0.55 - norm * 3.1) * 14 * env;

          // Interactive cursor ripple pull
          let pull = 0;
          if (pointer.inside && !reducedMotion) {
            const dist = Math.hypot(x - pointer.px, baseY - pointer.py);
            if (dist < 170) {
              pull = Math.sin((1 - dist / 170) * Math.PI) * -28;
            }
          }

          const y = baseY + wave1 + wave2 + pull;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const grad = ctx.createLinearGradient(startX, 0, width, 0);
        if (isAccentLine) {
          grad.addColorStop(0, 'rgba(232, 114, 52, 0)');
          grad.addColorStop(0.32, 'rgba(232, 114, 52, 0.52)');
          grad.addColorStop(0.68, 'rgba(232, 114, 52, 0.72)');
          grad.addColorStop(1, 'rgba(232, 114, 52, 0.08)');
          ctx.lineWidth = i === 12 ? 1.5 : 1.05;
        } else {
          const alpha = 0.08 + (1 - Math.abs(norm - 0.5) * 2) * 0.22;
          grad.addColorStop(0, 'rgba(242, 239, 233, 0)');
          grad.addColorStop(0.35, `rgba(242, 239, 233, ${alpha.toFixed(3)})`);
          grad.addColorStop(0.75, `rgba(242, 239, 233, ${(alpha * 0.85).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(242, 239, 233, 0.03)');
          ctx.lineWidth = 1;
        }

        ctx.strokeStyle = grad;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawBrand = (time: number) => {
      // Kinetic Swiss / Bauhaus sculptural light & orbital geometry
      const isNarrow = width < 900;
      const cx = isNarrow ? width * 0.64 : width * 0.73;
      const cy = isNarrow ? height * 0.36 : height * 0.49;
      const maxR = Math.min(width * 0.24, height * 0.36);
      const ox = pointer.nx * 20;
      const oy = pointer.ny * 16;

      ctx.save();

      // Soft warm studio ambient core behind the sculpture
      const coreGrad = ctx.createRadialGradient(
        cx + ox * 0.6,
        cy + oy * 0.6,
        8,
        cx + ox * 0.6,
        cy + oy * 0.6,
        maxR * 1.45
      );
      coreGrad.addColorStop(0, 'rgba(232, 114, 52, 0.22)');
      coreGrad.addColorStop(0.45, 'rgba(232, 114, 52, 0.06)');
      coreGrad.addColorStop(1, 'rgba(7, 7, 6, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx + ox * 0.6, cy + oy * 0.6, maxR * 1.45, 0, Math.PI * 2);
      ctx.fill();

      // Swiss hairline crosshairs
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.08)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - maxR * 1.5 + ox * 0.3, cy + oy * 0.3);
      ctx.lineTo(cx + maxR * 1.5 + ox * 0.3, cy + oy * 0.3);
      ctx.moveTo(cx + ox * 0.3, cy - maxR * 1.35 + oy * 0.3);
      ctx.lineTo(cx + ox * 0.3, cy + maxR * 1.35 + oy * 0.3);
      ctx.stroke();

      // Outer calibrated ring with rotating degree ticks
      const tickCount = 72;
      const rotOuter = time * 0.12;
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 + rotOuter;
        const isMajor = i % 6 === 0;
        const rIn = maxR * (isMajor ? 0.94 : 0.98);
        const rOut = maxR * 1.04;
        ctx.strokeStyle = isMajor ? 'rgba(242, 239, 233, 0.36)' : 'rgba(242, 239, 233, 0.12)';
        ctx.lineWidth = isMajor ? 1.2 : 1;
        ctx.beginPath();
        ctx.moveTo(cx + ox * 0.5 + Math.cos(a) * rIn, cy + oy * 0.5 + Math.sin(a) * rIn);
        ctx.lineTo(cx + ox * 0.5 + Math.cos(a) * rOut, cy + oy * 0.5 + Math.sin(a) * rOut);
        ctx.stroke();
      }

      // Sculptural rotating golden-ratio arcs
      const arcs = [
        { r: maxR * 0.78, start: time * 0.25, len: Math.PI * 1.15, col: 'rgba(242, 239, 233, 0.34)', lw: 1.4, p: 0.75 },
        { r: maxR * 0.54, start: -time * 0.34, len: Math.PI * 0.85, col: 'rgba(232, 114, 52, 0.82)', lw: 2, p: 1.0 },
        { r: maxR * 0.32, start: time * 0.45 + 1.2, len: Math.PI * 1.35, col: 'rgba(242, 239, 233, 0.24)', lw: 1.2, p: 1.25 },
      ];

      arcs.forEach((arc) => {
        const ax = cx + ox * arc.p;
        const ay = cy + oy * arc.p;
        ctx.strokeStyle = arc.col;
        ctx.lineWidth = arc.lw;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(ax, ay, arc.r, arc.start, arc.start + arc.len);
        ctx.stroke();

        // Orbiting anchor dot at arc tip
        const tipX = ax + Math.cos(arc.start + arc.len) * arc.r;
        const tipY = ay + Math.sin(arc.start + arc.len) * arc.r;
        ctx.fillStyle = arc.col;
        ctx.beginPath();
        ctx.arc(tipX, tipY, 3, 0, Math.PI * 2);
        ctx.fill();
      });

      // Off-center golden-ratio floating glass disc
      const discX = cx + Math.cos(time * 0.22) * maxR * 0.38 + ox * 1.1;
      const discY = cy + Math.sin(time * 0.22) * maxR * 0.26 + oy * 1.1;
      ctx.fillStyle = 'rgba(242, 239, 233, 0.04)';
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.18)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(discX, discY, maxR * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, width, height);
      pointer.nx += (pointer.tx - pointer.nx) * 0.08;
      pointer.ny += (pointer.ty - pointer.ny) * 0.08;

      if (mode === 'saas') drawSaas(t);
      else if (mode === 'mobile') drawMobile(t);
      else drawBrand(t);
    };

    resize();
    renderFrame();

    const onPointerMove = (e: PointerEvent) => {
      if (!activeRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom;
      pointer.inside = inside;
      if (inside) {
        pointer.px = e.clientX - rect.left;
        pointer.py = e.clientY - rect.top;
        pointer.tx = ((pointer.px / rect.width) - 0.5) * 2;
        pointer.ty = ((pointer.py / rect.height) - 0.5) * 2;
      } else {
        pointer.tx = 0;
        pointer.ty = 0;
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastNow = performance.now();
    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      if (!visible || !activeRef.current) return;
      if (!reducedMotion) t += dt;
      renderFrame();
    };
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: '100%', height: '100%', display: 'block' }}
    />
  );
};

export default HeroAmbientCanvas;
