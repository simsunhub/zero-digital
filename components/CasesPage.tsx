import React, { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { ProjectCase, RouteView } from '../types';

interface CasesPageProps {
  projects: ProjectCase[];
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const CasesPage: React.FC<CasesPageProps> = ({ projects, onNavigate }) => {
  const { t, language } = useLanguage();
  const [filter, setFilter] = useState<'all' | 'product' | 'ai' | 'brand'>('all');

  const filtered =
    filter === 'all' ? projects : projects.filter((p) => p.categoryKey === filter);

  const filterKeys: ('all' | 'product' | 'ai' | 'brand')[] = ['all', 'product', 'ai', 'brand'];
  const subtitleTag =
    language === 'en' ? 'IT, AI & Design' : language === 'kg' ? 'IT, AI жана дизайн' : 'IT, AI и дизайн';

  return (
    <section className="wrap subpage-shell">
      <div className="cases-index-layout">
        <aside className="sticky-aside">
          <h1 className="t4">{t.projects.title}</h1>
          <p className="t4 op-4" style={{ marginTop: '6px' }}>
            {subtitleTag}
          </p>
          <p className="t14 op-5" style={{ marginTop: '24px', maxWidth: '280px' }}>
            {t.projects.subtitle}
          </p>

          <div className="filter-list" role="group" aria-label="Filter projects">
            {filterKeys.map((key) => {
              const count =
                key === 'all'
                  ? projects.length
                  : projects.filter((p) => p.categoryKey === key).length;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={filter === key}
                  className={`filter-list__btn ${filter === key ? 'filter-list__btn--active' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  <span>{t.projects.filters[key]}</span>
                  <span className="t21 op-4 num">{String(count).padStart(2, '0')}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="cases-index-grid">
          {filtered.map((project) => (
            <button
              key={project.id}
              type="button"
              className="case-tile"
              onClick={() => onNavigate({ page: 'case', slug: project.slug })}
            >
              <div className="case-tile__media">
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
              </div>
              <div className="case-tile__foot">
                <span className="t26">{project.title}</span>
                <span className="t19 op-4" style={{ textAlign: 'right' }}>
                  {project.category}
                </span>
              </div>
            </button>
          ))}

          {/* Embedded dark architectural inline lead-capture card (made-prod pattern) */}
          <div
            style={{
              borderRadius: 'var(--r-card)',
              background: 'var(--c-card)',
              border: '1px solid var(--c-hairline)',
              padding: '32px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              minHeight: '360px',
            }}
          >
            <div>
              <span className="t21 op-4">Zero Digital</span>
              <h2 className="t24" style={{ marginTop: '14px' }}>
                {t.projects.leadCardTitle}
              </h2>
              <p className="t14 op-5" style={{ marginTop: '12px' }}>
                {t.projects.leadCardDesc}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-pill"
                onClick={() => onNavigate({ page: 'home' }, 'contact')}
              >
                {t.projects.discuss}
              </button>
              <a
                href="https://www.instagram.com/zero.digital.tm/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline op-5"
              >
                Instagram <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CasesPage;
