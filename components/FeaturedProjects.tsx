import React, { useState, useEffect, useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { ProjectCase, RouteView } from '../types';

interface FeaturedProjectsProps {
  projects: ProjectCase[];
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const FeaturedProjects: React.FC<FeaturedProjectsProps> = ({ projects, onNavigate }) => {
  const { t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sideRef = useRef<HTMLDivElement | null>(null);
  const mainRef = useRef<HTMLDivElement | null>(null);

  const featured = projects.slice(0, 4);
  const activeProject = featured[activeIdx] || featured[0];

  useEffect(() => {
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const viewportMid = window.innerHeight * 0.45;
      let closestIdx = 0;
      let minDist = Number.POSITIVE_INFINITY;

      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const center = rect.top + rect.height / 2;
        const dist = Math.abs(center - viewportMid);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });

      setActiveIdx(closestIdx);

      const sideEl = sideRef.current;
      const mainEl = mainRef.current;
      if (sideEl && mainEl) {
        if (window.innerWidth >= 1024) {
          const mainRect = mainEl.getBoundingClientRect();
          const maxOffset = Math.max(0, mainEl.offsetHeight - sideEl.offsetHeight);
          const clamped = Math.max(0, Math.min(104 - mainRect.top, maxOffset));
          sideEl.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
        } else {
          sideEl.style.transform = '';
        }
      }
    };

    const onScrollOrResize = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    update();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [featured.length]);

  if (!activeProject) {
    return (
      <section id="work" className="wrap projects-split" aria-busy="true">
        <div className="projects-split__side">
          <div className="projects-split__title-group">
            <h2 className="t4">{t.projects.title}</h2>
            <div style={{ height: '28px', width: '160px', borderRadius: '6px', background: 'var(--c-card)', marginTop: '8px' }} />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
            <div style={{ height: '14px', width: '90%', borderRadius: '4px', background: 'var(--c-card)' }} />
            <div style={{ height: '14px', width: '72%', borderRadius: '4px', background: 'var(--c-card)' }} />
          </div>
        </div>
        <div className="projects-split__main">
          <div className="project-card" style={{ background: 'var(--c-card)' }} />
          <div className="project-card" style={{ background: 'var(--c-card)' }} />
        </div>
      </section>
    );
  }

  return (
    <section id="work" className="wrap projects-split">
      <div className="projects-split__side" ref={sideRef}>
        <div>
          <div className="projects-split__title-group">
            <h2 className="t4">{t.projects.title}</h2>
            <p className="t4 projects-split__active-name" key={activeProject.id}>
              {activeProject.title}
            </p>
          </div>

          <div className="projects-split__meta" key={`meta-${activeProject.id}`}>
            <span className="t21 op-4">{activeProject.category}</span>
            <p className="t14 op-5" style={{ margin: 0 }}>
              {activeProject.description}
            </p>
            <div className="t21 op-4" style={{ paddingTop: '8px', borderTop: '1px solid var(--c-hairline)' }}>
              {activeProject.stack.slice(0, 3).join(' · ')}
            </div>
          </div>
        </div>

        <div className="projects-split__actions">
          <button
            type="button"
            className="btn-pill"
            onClick={() => onNavigate({ page: 'home' }, 'contact')}
          >
            {t.projects.discuss}
          </button>
          <button
            type="button"
            className="link-underline"
            onClick={() => onNavigate({ page: 'cases' })}
          >
            {t.projects.allProjects}
          </button>
        </div>
      </div>

      <div className="projects-split__main" ref={mainRef}>
        {featured.map((project, idx) => {
          const isActive = idx === activeIdx;
          return (
            <div
              key={project.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => setActiveIdx(idx)}
            >
              <button
                type="button"
                className={`project-card ${isActive ? 'project-card--active' : ''}`}
                onClick={() => onNavigate({ page: 'case', slug: project.slug })}
                aria-label={`${t.projects.viewProject}: ${project.title}`}
              >
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  loading="lazy"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== window.location.origin + project.fallbackImage) {
                      target.src = project.fallbackImage;
                    }
                  }}
                />
                <span className="project-card__badge">
                  <span>{t.projects.viewProject}</span>
                  <ArrowUpRight size={16} strokeWidth={1.5} />
                </span>
              </button>

              <div className="project-card__mobile-meta">
                <div>
                  <div className="t26">{project.title}</div>
                  <div className="t19 op-4" style={{ marginTop: '4px' }}>
                    {project.category}
                  </div>
                </div>
                <button
                  type="button"
                  className="circle-arrow"
                  onClick={() => onNavigate({ page: 'case', slug: project.slug })}
                  aria-label={project.title}
                >
                  <ArrowUpRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default FeaturedProjects;
