import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowUpRight, ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { smoothScrollToElement } from '../utils/fluidMotion';
import { InquiryContext, ProjectCase, RouteView } from '../types';

interface CaseStudyPageProps {
  projects: ProjectCase[];
  slug: string;
  onNavigate: (view: RouteView, sectionId?: string) => void;
  onAttachContext: (ctx: InquiryContext) => void;
}

const SECTIONS = ['case-about', 'case-challenge', 'case-architecture', 'case-results'] as const;

const CaseStudyPage: React.FC<CaseStudyPageProps> = ({
  projects,
  slug,
  onNavigate,
  onAttachContext,
}) => {
  const { t, language } = useLanguage();
  const [activeSec, setActiveSec] = useState<string>('case-about');

  const currentIdx = Math.max(
    0,
    projects.findIndex((p) => p.slug === slug)
  );
  const project = projects[currentIdx] || projects[0];
  const nextProject = projects[(currentIdx + 1) % projects.length];

  useEffect(() => {
    const onScroll = () => {
      for (let i = SECTIONS.length - 1; i >= 0; i--) {
        const el = document.getElementById(SECTIONS[i]);
        if (el && el.getBoundingClientRect().top <= 200) {
          setActiveSec(SECTIONS[i]);
          break;
        }
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [slug]);

  if (!project) return null;

  const navLabels: Record<(typeof SECTIONS)[number], string> = {
    'case-about': t.projects.caseNav.about,
    'case-challenge': t.projects.caseNav.challenge,
    'case-architecture': t.projects.caseNav.architecture,
    'case-results': t.projects.caseNav.results,
  };

  const scrollToSec = (id: string) => {
    smoothScrollToElement(id, 96);
  };

  const handleSimilarProject = () => {
    onAttachContext({
      source: 'case',
      label: `${language === 'en' ? 'Case' : 'Кейс'}: ${project.title}`,
      details:
        language === 'en'
          ? `Interested in a similar project to "${project.title}" (${project.category}).`
          : language === 'kg'
          ? `«${project.title}» (${project.category}) кейсине окшош долбоор кызыктырат.`
          : `Интересует похожий проект на кейс «${project.title}» (${project.category}).`,
    });
    onNavigate({ page: 'home' }, 'contact');
  };

  return (
    <article className="wrap subpage-shell">
      <div className="case-detail-layout">
        <aside className="sticky-aside">
          <button
            type="button"
            className="link-underline op-5"
            style={{ marginBottom: '24px' }}
            onClick={() => onNavigate({ page: 'cases' })}
          >
            <ArrowLeft size={14} />
            <span>{t.projects.caseNav.backToCases}</span>
          </button>

          <h1 className="t4">{project.title}</h1>
          <p className="t8 op-4" style={{ marginTop: '8px' }}>
            {project.category}
          </p>
          <p className="t14 op-5" style={{ marginTop: '18px', maxWidth: '280px' }}>
            {project.description}
          </p>

          <nav className="case-detail-nav" aria-label="Case sections">
            {SECTIONS.map((id) => {
              const isActive = activeSec === id;
              return (
                <button
                  key={id}
                  type="button"
                  className={`case-detail-nav__item ${isActive ? 'case-detail-nav__item--active' : ''}`}
                  onClick={() => scrollToSec(id)}
                >
                  <span
                    style={{
                      width: '5px',
                      height: '5px',
                      borderRadius: '50%',
                      background: isActive ? 'var(--c-accent)' : 'transparent',
                      transition: 'background-color 200ms var(--ease)',
                    }}
                  />
                  <span>{navLabels[id]}</span>
                </button>
              );
            })}
          </nav>

          <div style={{ marginTop: '32px', display: 'flex', flexDirection: 'column', gap: '12px', alignItems: 'flex-start' }}>
            <button type="button" className="btn-pill" onClick={handleSimilarProject}>
              {t.projects.discuss}
            </button>
            {project.projectUrl && project.projectUrl.startsWith('http') && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline op-7"
              >
                {t.projects.openLive} <ArrowUpRight size={14} />
              </a>
            )}
          </div>
        </aside>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>
          {/* Section 1: Overview & Hero Visual */}
          <div id="case-about" style={{ scrollMarginTop: '110px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '20px',
                paddingBottom: '24px',
                borderBottom: '1px solid var(--c-hairline-soft)',
                marginBottom: '24px',
              }}
            >
              <div>
                <div className="t21 op-4">{t.projects.caseNav.client}</div>
                <div className="t14" style={{ marginTop: '6px' }}>{project.client}</div>
              </div>
              <div>
                <div className="t21 op-4">{t.projects.caseNav.category}</div>
                <div className="t14" style={{ marginTop: '6px' }}>{project.category}</div>
              </div>
              <div>
                <div className="t21 op-4">{t.projects.caseNav.year}</div>
                <div className="t14" style={{ marginTop: '6px' }}>{project.year}</div>
              </div>
            </div>

            <div
              style={{
                width: '100%',
                aspectRatio: '16 / 10',
                borderRadius: '12px',
                overflow: 'hidden',
                background: '#141414',
                border: '1px solid rgba(255,255,255,0.08)',
              }}
            >
              <img
                src={project.imageUrl}
                alt={project.title}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (target.src !== window.location.origin + project.fallbackImage) {
                    target.src = project.fallbackImage;
                  }
                }}
              />
            </div>
          </div>

          {/* Section 2: Challenge & Solution (hairline columns, no boxed cards) */}
          <div
            id="case-challenge"
            style={{
              scrollMarginTop: '110px',
              paddingTop: '36px',
              borderTop: '1px solid var(--c-hairline-strong)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '36px',
            }}
          >
            <div>
              <span className="t21 op-4">01 · Challenge</span>
              <p className="t10 op-7" style={{ marginTop: '12px', marginBottom: 0 }}>
                {project.challenge}
              </p>
            </div>
            <div>
              <span className="t21 op-4">02 · Solution</span>
              <p className="t10 op-7" style={{ marginTop: '12px', marginBottom: 0 }}>
                {project.solution}
              </p>
            </div>
          </div>

          {/* Section 3: Architecture & Deliverables (inline mono stack + hairline list) */}
          <div
            id="case-architecture"
            style={{
              scrollMarginTop: '110px',
              paddingTop: '36px',
              borderTop: '1px solid var(--c-hairline-strong)',
            }}
          >
            <h2 className="t24" style={{ marginBottom: '12px' }}>
              {t.projects.caseNav.architecture}
            </h2>

            <div className="t21 op-4" style={{ marginBottom: '24px' }}>
              {project.stack.join(' · ')}
            </div>

            <div style={{ borderTop: '1px solid var(--c-hairline)' }}>
              {project.deliverables.map((item, idx) => (
                <div
                  key={item}
                  className="t14 op-7"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '16px',
                    padding: '14px 0',
                    borderBottom: '1px solid var(--c-hairline)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '12px' }}>
                    <Check size={15} strokeWidth={1.75} style={{ color: 'var(--c-accent)', flexShrink: 0 }} />
                    <span>{item}</span>
                  </span>
                  <span className="t21 op-4 num">0{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Section 4: Results (hairline metric columns, no equal boxes) */}
          <div
            id="case-results"
            style={{
              scrollMarginTop: '110px',
              paddingTop: '36px',
              borderTop: '1px solid var(--c-hairline-strong)',
            }}
          >
            <h2 className="t24" style={{ marginBottom: '24px' }}>
              {t.projects.caseNav.results}
            </h2>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '28px' }}>
              {project.metrics.map((m) => (
                <div
                  key={m.label}
                  style={{
                    paddingTop: '16px',
                    borderTop: '1px solid var(--c-hairline)',
                  }}
                >
                  <div className="t2 num">{m.value}</div>
                  <div className="t19 op-5" style={{ marginTop: '8px' }}>
                    {m.label}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Next Case Row */}
          {nextProject && nextProject.slug !== project.slug && (
            <button
              type="button"
              className="footer-nav-row"
              onClick={() => onNavigate({ page: 'case', slug: nextProject.slug })}
              style={{
                marginTop: '16px',
                padding: '28px 0',
                borderTop: '1px solid var(--c-hairline-strong)',
                borderBottom: '1px solid var(--c-hairline)',
              }}
            >
              <div>
                <div className="t21 op-4">{t.projects.caseNav.nextCase}</div>
                <div className="t4" style={{ marginTop: '8px' }}>
                  {nextProject.title}
                </div>
              </div>
              <span className="circle-arrow" style={{ width: '44px', height: '44px' }}>
                <ArrowRight size={18} strokeWidth={1.5} />
              </span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

export default CaseStudyPage;
