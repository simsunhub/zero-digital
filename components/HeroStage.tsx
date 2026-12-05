import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { RouteView } from '../types';
import { prefersReducedMotion } from '../utils/fluidMotion';
import HeroGlyphCanvas from './HeroGlyphCanvas';
import HeroAmbientCanvas, { HeroAmbientStyle } from './HeroAmbientCanvas';

interface HeroStageProps {
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const SLIDE_CONFIG: (
  | { id: string; kind: 'glyph' }
  | { id: string; kind: 'ambient'; mode: HeroAmbientStyle }
)[] = [
  { id: 'ai', kind: 'glyph' },
  { id: 'saas', kind: 'ambient', mode: 'saas' },
  { id: 'mobile', kind: 'ambient', mode: 'mobile' },
  { id: 'brand', kind: 'ambient', mode: 'brand' },
];

const SLIDE_INTERVAL_MS = 6000;

const HeroStage: React.FC<HeroStageProps> = ({ onNavigate }) => {
  const { t } = useLanguage();
  const [activeIndex, setActiveIndex] = useState(0);
  const visualRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDE_CONFIG.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let rafId = 0;

    const applyParallax = () => {
      rafId = 0;
      const y = window.scrollY;
      if (y > 900) return;
      if (visualRef.current) {
        visualRef.current.style.transform = `translate3d(0, ${(y * 0.16).toFixed(1)}px, 0)`;
      }
      if (copyRef.current) {
        const opacity = Math.max(0.25, 1 - y / 680);
        copyRef.current.style.transform = `translate3d(0, ${(-y * 0.06).toFixed(1)}px, 0)`;
        copyRef.current.style.opacity = opacity.toFixed(3);
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(applyParallax);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  const currentSlide = t.hero.slides[activeIndex] || t.hero.slides[0];

  return (
    <section className="hero-stage" aria-label="Hero showcase">
      <div className="hero-visual-layer" ref={visualRef}>
        {SLIDE_CONFIG.map((slide, idx) => (
          <div
            key={slide.id}
            className={`hero-slide ${idx === activeIndex ? 'hero-slide--active' : ''}`}
            aria-hidden={idx !== activeIndex}
          >
            {slide.kind === 'glyph' ? (
              <HeroGlyphCanvas variant="ai" active={idx === activeIndex} />
            ) : (
              <HeroAmbientCanvas mode={slide.mode} active={idx === activeIndex} />
            )}
          </div>
        ))}
        <div className="hero-shade" />
      </div>

      <div className="wrap hero-content" ref={copyRef}>
        <div className="hero-copy">
          <h1 className="t1" style={{ whiteSpace: 'pre-line' }}>
            {t.hero.title}
          </h1>
          <p className="hero-sub">{t.hero.desc}</p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn-pill btn-pill--solid"
              onClick={() => onNavigate({ page: 'home' }, 'contact')}
            >
              {t.hero.discuss}
            </button>
            <button
              type="button"
              className="link-underline"
              onClick={() => onNavigate({ page: 'cases' })}
            >
              {t.hero.viewWork}
            </button>
          </div>
        </div>

        <div className="hero-switcher">
          <span className="hero-switcher__caption num">
            {currentSlide.tag} · {currentSlide.caption}
          </span>
          <div className="hero-dots" role="tablist" aria-label="Showcase slides">
            {SLIDE_CONFIG.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`${idx + 1}: ${t.hero.slides[idx]?.caption}`}
                className={`hero-dot ${idx === activeIndex ? 'hero-dot--active' : ''}`}
                onClick={() => setActiveIndex(idx)}
              >
                {idx === activeIndex && <span key={activeIndex} className="hero-dot__fill" />}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroStage;
