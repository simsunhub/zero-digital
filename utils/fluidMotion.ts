/**
 * Lightweight GPU-only fluid motion utilities:
 * - Smooth quintic/quartic scroll helper
 * - Delegated magnetic button float (pointerType === 'mouse' only)
 * - IntersectionObserver staggered scroll-reveal
 * Respects prefers-reduced-motion: reduce at all times.
 */

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

let activeScrollRaf = 0;

export function smoothScrollTo(targetY: number, durationMs = 640): void {
  if (typeof window === 'undefined') return;
  const clamped = Math.max(
    0,
    Math.min(targetY, document.documentElement.scrollHeight - window.innerHeight)
  );

  if (prefersReducedMotion() || durationMs <= 0) {
    window.scrollTo(0, clamped);
    return;
  }

  if (activeScrollRaf) cancelAnimationFrame(activeScrollRaf);

  const startY = window.scrollY;
  const delta = clamped - startY;
  if (Math.abs(delta) < 2) {
    window.scrollTo(0, clamped);
    return;
  }

  const startTime = performance.now();

  const cancelOnUserInput = () => {
    if (activeScrollRaf) {
      cancelAnimationFrame(activeScrollRaf);
      activeScrollRaf = 0;
    }
    cleanup();
  };

  const cleanup = () => {
    window.removeEventListener('wheel', cancelOnUserInput);
    window.removeEventListener('touchstart', cancelOnUserInput);
  };

  window.addEventListener('wheel', cancelOnUserInput, { passive: true, once: true });
  window.addEventListener('touchstart', cancelOnUserInput, { passive: true, once: true });

  const tick = (now: number) => {
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
    // Ease-out quartic: brisk start, silky floating landing
    const eased = 1 - Math.pow(1 - t, 4);
    window.scrollTo(0, startY + delta * eased);

    if (t < 1) {
      activeScrollRaf = requestAnimationFrame(tick);
    } else {
      activeScrollRaf = 0;
      cleanup();
    }
  };

  activeScrollRaf = requestAnimationFrame(tick);
}

export function smoothScrollToElement(elementId: string, offsetPx = 88): void {
  const el = document.getElementById(elementId);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - offsetPx;
  smoothScrollTo(top, 680);
}

/**
 * Delegated magnetic floating hover for primary buttons & action icons.
 * Uses CSS custom properties --mag-x / --mag-y so CSS :active states still work cleanly.
 */
export function initMagneticControls(): () => void {
  if (typeof window === 'undefined' || prefersReducedMotion()) return () => {};

  const SELECTOR = '.btn-pill, .circle-arrow, .floating-dock__top';
  let activeEl: HTMLElement | null = null;

  const reset = (el: HTMLElement | null) => {
    if (!el) return;
    el.style.setProperty('--mag-x', '0px');
    el.style.setProperty('--mag-y', '0px');
  };

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(SELECTOR) || null;

    if (activeEl && activeEl !== target) {
      reset(activeEl);
      activeEl = null;
    }

    if (!target || (target as HTMLButtonElement).disabled) return;
    activeEl = target;

    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    const strengthX = target.classList.contains('circle-arrow') ? 3.5 : 4.5;
    const strengthY = target.classList.contains('circle-arrow') ? 3.5 : 3.2;

    target.style.setProperty('--mag-x', `${(relX * strengthX).toFixed(2)}px`);
    target.style.setProperty('--mag-y', `${(relY * strengthY).toFixed(2)}px`);
  };

  const onPointerLeave = () => {
    reset(activeEl);
    activeEl = null;
  };

  document.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave, { passive: true });

  return () => {
    reset(activeEl);
    document.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerleave', onPointerLeave);
  };
}

/**
 * Observes editorial blocks & cards on the active route and floats them in smoothly once.
 */
export function initScrollReveals(root: ParentNode = document): () => void {
  if (typeof window === 'undefined') return () => {};

  const TARGET_SELECTOR = [
    '.project-card',
    '.services-left',
    '.service-row',
    '.metrics-row',
    '.lab-header',
    '.estimator-grid > div:not(.sticky-aside)',
    '.process-col',
    '.ecosystem-top',
    '.ecosystem-grid > div',
    '.team-head',
    '.discipline-rail',
    '.discipline-detail',
    '.editorial-quotes',
    '.footer-grid > div',
    '.contact-card',
    '.case-tile',
    '.principle-row',
  ].join(', ');

  const nodes = Array.from(root.querySelectorAll<HTMLElement>(TARGET_SELECTOR));
  if (!nodes.length) return () => {};

  if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
    nodes.forEach((n) => {
      n.classList.remove('reveal-pending');
      n.classList.add('reveal-visible');
    });
    return () => {};
  }

  const vh = window.innerHeight || 800;

  nodes.forEach((el, idx) => {
    if (el.classList.contains('reveal-visible')) return;
    const rect = el.getBoundingClientRect();
    if (rect.top < vh * 0.92) {
      el.classList.add('reveal-visible');
    } else {
      el.classList.add('reveal-pending');
      el.style.setProperty('--reveal-delay', `${(idx % 4) * 45}ms`);
    }
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target as HTMLElement;
          el.classList.remove('reveal-pending');
          el.classList.add('reveal-visible');
          observer.unobserve(el);
        }
      });
    },
    { threshold: 0.06, rootMargin: '0px 0px -36px 0px' }
  );

  nodes.forEach((el) => {
    if (el.classList.contains('reveal-pending')) {
      observer.observe(el);
    }
  });

  return () => observer.disconnect();
}
