import React, { useState } from 'react';
import { Plus, ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { InquiryContext, RouteView, ServiceItem } from '../types';

interface ServicesCapabilitiesProps {
  onNavigate: (view: RouteView, sectionId?: string) => void;
  onSelectService: (ctx: InquiryContext) => void;
}

const ServicesCapabilities: React.FC<ServicesCapabilitiesProps> = ({
  onNavigate,
  onSelectService,
}) => {
  const { t } = useLanguage();
  const [openId, setOpenId] = useState<string | null>(null);

  const handleOrder = (service: ServiceItem) => {
    onSelectService({
      source: 'service',
      label: service.title,
      details: `${service.title} (${service.priceUsd} / ${service.priceKgs}, ${service.timeline})`,
    });
    onNavigate({ page: 'home' }, 'contact');
  };

  return (
    <section id="services" className="services-section">
      <div className="wrap">
        <div className="hairline-top" />

        <div className="services-grid">
          <div className="services-left">
            <div>
              <h2 className="t2" style={{ whiteSpace: 'pre-line' }}>
                {t.services.title}
              </h2>
              <p className="t14 op-5" style={{ marginTop: '16px', maxWidth: '360px' }}>
                {t.services.subtitle}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn-pill"
                onClick={() => onNavigate({ page: 'home' }, 'planner')}
              >
                {t.services.estimateCta}
              </button>
              <button
                type="button"
                className="link-underline"
                onClick={() => onNavigate({ page: 'about' })}
              >
                {t.services.aboutBtn}
              </button>
            </div>
          </div>

          <div className="services-list">
            {t.services.items.map((service) => {
              const isOpen = openId === service.id;
              return (
                <div
                  key={service.id}
                  className={`service-row ${isOpen ? 'service-row--open' : ''}`}
                >
                  <button
                    type="button"
                    className="service-row__trigger"
                    onClick={() => setOpenId(isOpen ? null : service.id)}
                    aria-expanded={isOpen}
                  >
                    <span className="service-row__title">{service.title}</span>
                    <span className="service-row__scope">{service.shortScope}</span>
                    <Plus size={16} strokeWidth={1.5} className="service-row__chevron" />
                  </button>

                  <div
                    className={`service-row__collapse ${isOpen ? 'service-row__collapse--open' : ''}`}
                    aria-hidden={!isOpen}
                  >
                    <div className="service-row__collapse-inner">
                      <div className="service-row__body">
                        <p className="t14 op-5" style={{ margin: 0, maxWidth: '520px' }}>
                          {service.description}
                        </p>

                        <div
                          style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: '16px',
                            paddingTop: '8px',
                          }}
                        >
                          <div className="t14 op-4 num">
                            {service.timeline} · <span className="op-7">{service.priceUsd}</span>
                          </div>

                          <button
                            type="button"
                            className="link-underline"
                            tabIndex={isOpen ? 0 : -1}
                            onClick={() => handleOrder(service)}
                          >
                            <span>{t.services.orderBtn}</span>
                            <ArrowRight size={15} strokeWidth={1.5} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="metrics-row">
          <div className="t19 op-4">Zero Digital · 2022–2026</div>

          <div className="metrics-grid">
            {t.metrics.map((metric) => (
              <div key={metric.label}>
                <div className="metric-item__val">{metric.value}</div>
                <div className="metric-item__label">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServicesCapabilities;
