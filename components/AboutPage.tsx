import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import EcosystemDeck from './EcosystemDeck';

const AboutPage: React.FC = () => {
  const { t } = useLanguage();
  const [squadIdx, setSquadIdx] = useState(0);
  const [bioTab, setBioTab] = useState<'profile' | 'stack' | 'approach'>('profile');

  const squads = t.team.squads;
  const activeSquad = squads[squadIdx] || squads[0];

  const jumpTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const prevSquad = () => setSquadIdx((i) => (i - 1 + squads.length) % squads.length);
  const nextSquad = () => setSquadIdx((i) => (i + 1) % squads.length);

  return (
    <div className="subpage-shell">
      {/* 01 · Agency */}
      <section id="agency" className="wrap" style={{ paddingBottom: '96px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '16px',
            marginBottom: '40px',
          }}
        >
          <span className="t21 op-7">{t.about.eyebrow}</span>
          <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
            <button type="button" className="t21 op-7" onClick={() => jumpTo('agency')}>
              01 {t.nav.about}
            </button>
            <button type="button" className="t21 op-4" onClick={() => jumpTo('about-ecosystem')}>
              02 {t.nav.ecosystem}
            </button>
            <button type="button" className="t21 op-4" onClick={() => jumpTo('about-process')}>
              03 {t.about.processEyebrow.replace(/^03 · /, '')}
            </button>
            <button type="button" className="t21 op-4" onClick={() => jumpTo('about-team')}>
              04 {t.nav.team}
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
            gap: '32px',
            alignItems: 'start',
            paddingBottom: '56px',
            borderBottom: '1px solid var(--c-hairline)',
          }}
        >
          <h1 className="t1" style={{ whiteSpace: 'pre-line' }}>
            {t.about.heroTitle}
          </h1>
          <p className="t14 op-5" style={{ maxWidth: '380px', margin: 0, paddingTop: '8px' }}>
            {t.about.heroSub}
          </p>
        </div>

        <div style={{ paddingTop: '48px' }}>
          <h2 className="t2" style={{ marginBottom: '32px' }}>
            {t.about.principlesTitle}
          </h2>

          <div style={{ borderTop: '1px solid var(--c-hairline)' }}>
            {t.about.principles.map((p) => (
              <div key={p.num} className="principle-row">
                <span className="t21 op-4 num">{p.num}</span>
                <span className="t24">{p.title}</span>
                <p className="t14 op-5" style={{ margin: 0 }}>
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Ecosystem */}
      <EcosystemDeck id="about-ecosystem" />

      {/* 03 · 11-step Process (hairline columns, no equal boxed cards) */}
      <section id="about-process" className="wrap" style={{ paddingBottom: '104px' }}>
        <div className="hairline-top" style={{ paddingTop: '56px' }}>
          <span className="t21 op-4" style={{ display: 'block', marginBottom: '12px' }}>
            {t.about.processEyebrow}
          </span>
          <h2 className="t2" style={{ whiteSpace: 'pre-line', marginBottom: '40px' }}>
            {t.about.processTitle}
          </h2>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: '32px 24px',
            }}
          >
            {t.about.processPhases.map((group) => (
              <div
                key={group.phase}
                style={{
                  paddingTop: '16px',
                  borderTop: '1px solid var(--c-hairline-strong)',
                }}
              >
                <div className="t21" style={{ color: 'var(--c-accent)', marginBottom: '16px' }}>
                  {group.phase}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {group.steps.map((step) => (
                    <div
                      key={step}
                      className="t14 op-7"
                      style={{
                        padding: '10px 0',
                        borderBottom: '1px solid var(--c-hairline)',
                      }}
                    >
                      {step}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 · Team Disciplines (no fake AI emblem circle, no fake @handles) */}
      <section id="about-team" className="wrap" style={{ paddingBottom: '64px' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '32px',
            alignItems: 'end',
            marginBottom: '40px',
            paddingTop: '56px',
            borderTop: '1px solid var(--c-hairline-strong)',
          }}
        >
          <div>
            <span className="t21 op-4" style={{ display: 'block', marginBottom: '12px' }}>
              {t.about.teamEyebrow}
            </span>
            <h2 className="t2">{t.about.teamHeadline}</h2>
          </div>
          <p className="t14 op-5" style={{ margin: 0, maxWidth: '420px' }}>
            {t.about.teamSub}
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '40px',
            alignItems: 'start',
          }}
        >
          {/* Left architectural specification card */}
          <div
            style={{
              borderRadius: 'var(--r-panel)',
              background: 'var(--c-card)',
              border: '1px solid var(--c-hairline)',
              padding: '28px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '28px',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span className="t21 op-4 num">
                0{squadIdx + 1} / 0{squads.length}
              </span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="circle-arrow"
                  onClick={prevSquad}
                  aria-label="Previous squad"
                >
                  <ArrowLeft size={16} strokeWidth={1.5} />
                </button>
                <button
                  type="button"
                  className="circle-arrow"
                  onClick={nextSquad}
                  aria-label="Next squad"
                >
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>

            <div>
              <h3 className="t2">{activeSquad.name}</h3>
              <p className="t14 op-5" style={{ marginTop: '8px', marginBottom: 0 }}>
                {activeSquad.leadTitle}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--c-hairline)' }}>
              {activeSquad.roles.map((role, idx) => (
                <div
                  key={role}
                  className="t14 op-7"
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    padding: '10px 0',
                    borderBottom: '1px solid var(--c-hairline)',
                  }}
                >
                  <span>{role}</span>
                  <span className="t21 op-4 num">0{idx + 1}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right tabbed breakdown */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '8px' }}>
            <div
              style={{
                display: 'flex',
                gap: '24px',
                paddingBottom: '12px',
                borderBottom: '1px solid var(--c-hairline)',
                flexWrap: 'wrap',
              }}
            >
              {(['profile', 'stack', 'approach'] as const).map((tabKey) => (
                <button
                  key={tabKey}
                  type="button"
                  className="t14"
                  style={{
                    color: bioTab === tabKey ? 'var(--c-text-1)' : 'var(--c-text-3)',
                    fontWeight: bioTab === tabKey ? 500 : 400,
                  }}
                  onClick={() => setBioTab(tabKey)}
                >
                  {t.team.tabs[tabKey]}
                </button>
              ))}
            </div>

            <div>
              {bioTab === 'profile' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <p className="t24" style={{ fontWeight: 400, margin: 0 }}>
                    {activeSquad.summary}
                  </p>
                  <p className="t14 op-5" style={{ margin: 0 }}>
                    {activeSquad.path}
                  </p>
                </div>
              )}

              {bioTab === 'stack' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="t14 op-7">{activeSquad.roles.join(' · ')}</div>
                  <div className="t21 op-4">{activeSquad.stack.join(' · ')}</div>
                </div>
              )}

              {bioTab === 'approach' && (
                <p className="t24" style={{ fontWeight: 400, margin: 0 }}>
                  {activeSquad.approach}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Bottom 4-column top-border selector rail */}
        <div className="team-rail">
          {squads.map((squad, idx) => (
            <button
              key={squad.id}
              type="button"
              className={`team-rail__item ${idx === squadIdx ? 'team-rail__item--active' : ''}`}
              onClick={() => setSquadIdx(idx)}
            >
              <div>
                <div className="t21 op-4 num">0{idx + 1}</div>
                <div className="t14" style={{ fontWeight: 500, marginTop: '4px' }}>
                  {squad.name}
                </div>
                <div className="t19 op-4">{squad.role}</div>
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
