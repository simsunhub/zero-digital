import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface EcosystemDeckProps {
  id?: string;
}

const EcosystemDeck: React.FC<EcosystemDeckProps> = ({ id = 'ecosystem' }) => {
  const { t } = useLanguage();
  const [activeIdx, setActiveIdx] = useState(0);

  const pillars = t.ecosystem.pillars;
  const active = pillars[activeIdx] || pillars[0];
  const prev = () => setActiveIdx((i) => (i - 1 + pillars.length) % pillars.length);
  const next = () => setActiveIdx((i) => (i + 1) % pillars.length);

  return (
    <section id={id} className="ecosystem-section">
      <div className="wrap">
        <div className="ecosystem-top">
          <div>
            <h2 className="t1" style={{ whiteSpace: 'pre-line' }}>
              {t.ecosystem.title}
            </h2>
          </div>
          <p className="t14 op-5" style={{ maxWidth: '384px', margin: 0, justifySelf: 'start' }}>
            {t.ecosystem.subtitle}
          </p>
        </div>

        {/* Clear named tabs + Prev/Next arrows */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '16px',
            flexWrap: 'wrap',
            marginBottom: '32px',
          }}
        >
          <div className="quiet-options" role="tablist" aria-label="Ecosystem pillars">
            {pillars.map((pillar, idx) => (
              <button
                key={pillar.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIdx}
                className={`quiet-option ${idx === activeIdx ? 'quiet-option--active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                {pillar.title}
              </button>
            ))}
          </div>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
            <span className="t19 op-4 num">
              {active.index} / 0{pillars.length}
            </span>
            <button type="button" className="circle-arrow" onClick={prev} aria-label="Previous">
              <ArrowLeft size={16} strokeWidth={1.5} />
            </button>
            <button type="button" className="circle-arrow" onClick={next} aria-label="Next">
              <ArrowRight size={16} strokeWidth={1.5} />
            </button>
          </div>
        </div>

        <div className="ecosystem-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} key={`list-${active.id}`}>
            <h3 className="t4">{active.title}</h3>
            <div style={{ borderTop: '1px solid var(--c-hairline)' }}>
              {active.items.map((item) => (
                <div
                  key={item}
                  className="t14 op-7"
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px solid var(--c-hairline)',
                  }}
                >
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="ecosystem-stage" key={active.id}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                flexWrap: 'wrap',
                paddingBottom: '16px',
                borderBottom: '1px solid var(--c-hairline)',
              }}
            >
              <span className="t19 op-5">{active.code}</span>
              <span className="t19 op-4">{active.sla}</span>
            </div>

            <div style={{ margin: '28px 0' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  gap: '16px',
                  flexWrap: 'wrap',
                  marginBottom: '16px',
                }}
              >
                <span className="t2 num" style={{ color: 'var(--c-accent)' }}>
                  {active.highlightStat.value}
                </span>
                <span className="t14 op-5">{active.highlightStat.label}</span>
              </div>
              <p className="t14 op-5" style={{ maxWidth: '520px', margin: 0 }}>
                {active.description}
              </p>
            </div>

            <div
              style={{
                paddingTop: '16px',
                borderTop: '1px solid var(--c-hairline)',
              }}
            >
              <span className="t19 op-4">{active.stack.join(' · ')}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EcosystemDeck;
