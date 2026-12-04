import React, { useState, useEffect } from 'react';
import { useLanguage } from '../contexts/LanguageContext';
import { ReviewItem, RouteView, TeamMember } from '../types';

interface TeamAndReviewsProps {
  team: TeamMember[];
  reviews: ReviewItem[];
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const AUTO_CYCLE_MS = 6000;

const TeamAndReviews: React.FC<TeamAndReviewsProps> = ({ team, reviews, onNavigate }) => {
  const { t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  const active = team[activeIdx] || team[0];
  const visibleReviews = reviews.slice(0, 3);
  const leadReview = visibleReviews[0];
  const secondaryReviews = visibleReviews.slice(1);

  useEffect(() => {
    if (team.length <= 1 || paused) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % team.length);
    }, AUTO_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [team.length, paused, activeIdx]);

  if (!active) return null;

  return (
    <section id="team" className="team-section">
      <div className="wrap">
        <div className="hairline-top" style={{ paddingTop: '56px' }}>
          <div className="team-head">
            <div>
              <h2 className="t2">{t.team.title}</h2>
              <p className="t14 op-5" style={{ marginTop: '12px', marginBottom: 0, maxWidth: '540px' }}>
                {t.team.subtitle}
              </p>
            </div>
            <button
              type="button"
              className="btn-pill"
              onClick={() => onNavigate({ page: 'about', section: 'team' })}
            >
              {t.team.aboutTeamBtn}
            </button>
          </div>

          {/* Full-Bleed Borderless Horizontal Team Spotlight Stage */}
          <div
            className={`team-spotlight ${paused ? 'team-spotlight--paused' : ''}`}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {/* Full-bleed crossfading horizontal background photos */}
            <div className="team-spotlight__bg-stack" aria-hidden="true">
              {team.map((member, idx) => (
                <img
                  key={member.id}
                  src={member.photoUrl}
                  alt=""
                  className={`team-spotlight__bg-img ${idx === activeIdx ? 'is-active' : ''}`}
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== window.location.origin + member.fallbackPhoto) {
                      target.src = member.fallbackPhoto;
                    }
                  }}
                />
              ))}
              <div className="team-spotlight__scrim" />
            </div>

            <div className="team-spotlight__left">
              <div key={`id-${active.id}`} className="team-spotlight__identity">
                <h3 className="t2" style={{ margin: 0, fontWeight: 400 }}>
                  {active.name}
                </h3>
                <p
                  className="t2 op-4"
                  style={{
                    margin: '6px 0 0',
                    fontWeight: 400,
                    whiteSpace: 'pre-line',
                    lineHeight: 1.15,
                  }}
                >
                  {active.role}
                </p>
              </div>

              {/* Circular Avatar Selector with Animated SVG Progress Ring */}
              <div className="team-avatars" role="tablist" aria-label={t.nav.team}>
                {team.map((member, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={member.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={member.name}
                      className={`team-avatar ${isActive ? 'team-avatar--active' : ''}`}
                      onClick={() => setActiveIdx(idx)}
                    >
                      {isActive && (
                        <svg
                          key={`ring-${activeIdx}`}
                          className="team-avatar__ring"
                          viewBox="0 0 60 60"
                          aria-hidden="true"
                        >
                          <circle cx="30" cy="30" r="28" className="team-avatar__ring-track" />
                          <circle
                            cx="30"
                            cy="30"
                            r="28"
                            className="team-avatar__ring-progress"
                            style={{ animationDuration: `${AUTO_CYCLE_MS}ms` }}
                          />
                        </svg>
                      )}
                      <img
                        src={member.photoUrl}
                        alt={member.name}
                        loading="lazy"
                        onError={(e) => {
                          const target = e.currentTarget;
                          if (target.src !== window.location.origin + member.fallbackPhoto) {
                            target.src = member.fallbackPhoto;
                          }
                        }}
                      />
                      {isActive && <span className="team-avatar__dot" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Bio & Handle Pill */}
            <div className="team-spotlight__right" key={`bio-${active.id}`}>
              <div className="team-spotlight__bio">
                {active.bio.map((para, idx) => (
                  <p key={idx} className="t14 op-5" style={{ margin: 0, lineHeight: 1.55 }}>
                    {para}
                  </p>
                ))}
              </div>

              <a
                href={active.socialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="team-handle-pill"
              >
                <img
                  src={active.photoUrl}
                  alt=""
                  aria-hidden="true"
                  className="team-handle-pill__img"
                  onError={(e) => {
                    const target = e.currentTarget;
                    if (target.src !== window.location.origin + active.fallbackPhoto) {
                      target.src = active.fallbackPhoto;
                    }
                  }}
                />
                <span className="team-handle-pill__meta">
                  <span className="team-handle-pill__handle">{active.handle}</span>
                  <span className="team-handle-pill__name">{active.name}</span>
                </span>
              </a>
            </div>
          </div>
        </div>

        {/* Editorial Asymmetric Client Quotes */}
        {leadReview && (
          <div style={{ marginTop: '88px', paddingTop: '56px', borderTop: '1px solid var(--c-hairline-strong)' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'baseline',
                justifyContent: 'space-between',
                marginBottom: '36px',
                gap: '16px',
                flexWrap: 'wrap',
              }}
            >
              <span className="t21 op-4">{t.reviews.eyebrow}</span>
              <span className="t14 op-5">{t.reviews.title}</span>
            </div>

            <div className="editorial-quotes">
              <blockquote className="editorial-quote editorial-quote--lead">
                <p className="t24" style={{ fontWeight: 400, lineHeight: 1.4, margin: 0 }}>
                  «{leadReview.text}»
                </p>
                <footer style={{ marginTop: '24px' }}>
                  <div className="t14" style={{ fontWeight: 500 }}>{leadReview.author}</div>
                  <div className="t19 op-4" style={{ marginTop: '2px' }}>{leadReview.role}</div>
                </footer>
              </blockquote>

              <div className="editorial-quotes__stack">
                {secondaryReviews.map((review) => (
                  <blockquote key={review.id} className="editorial-quote editorial-quote--side">
                    <p className="t14 op-7" style={{ margin: 0, lineHeight: 1.6 }}>
                      «{review.text}»
                    </p>
                    <footer style={{ marginTop: '16px' }}>
                      <span className="t14" style={{ fontWeight: 500 }}>{review.author}</span>
                      <span className="t19 op-4"> · {review.role}</span>
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default TeamAndReviews;
