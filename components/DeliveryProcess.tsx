import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { RouteView } from '../types';

interface DeliveryProcessProps {
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const DeliveryProcess: React.FC<DeliveryProcessProps> = ({ onNavigate }) => {
  const { t, language } = useLanguage();

  const ctaLabel =
    language === 'en'
      ? 'Full methodology'
      : language === 'kg'
      ? 'Толук процесс жөнүндө'
      : 'Подробнее о процессе';

  return (
    <section id="process" className="process-section">
      <div className="wrap">
        <div className="hairline-top" style={{ paddingTop: '56px' }}>
          <div className="team-head" style={{ marginBottom: '48px' }}>
            <h2 className="t2" style={{ whiteSpace: 'pre-line' }}>
              {t.about.processTitle}
            </h2>
            <button
              type="button"
              className="link-underline"
              onClick={() => onNavigate({ page: 'about', section: 'about-process' })}
            >
              <span>{ctaLabel}</span>
              <ArrowRight size={15} strokeWidth={1.5} />
            </button>
          </div>

          <div className="process-grid">
            {t.about.processPhases.map((group, idx) => (
              <div key={group.phase} className="process-col">
                <div className="t19 op-4 num">0{idx + 1}</div>
                <h3 className="t8" style={{ marginTop: '8px', marginBottom: '16px' }}>
                  {group.phase.replace(/^\d+\s*·\s*/, '')}
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {group.steps.map((step) => (
                    <div key={step} className="t14 op-5">
                      {step.replace(/^\d+\s+/, '')}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default DeliveryProcess;
