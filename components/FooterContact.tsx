import React, { useState, useRef, useEffect } from 'react';
import { ArrowUpRight, ChevronDown, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { InquiryContext, RouteView } from '../types';
import LegalModal from './LegalModal';
import ZeroLogo from './ZeroLogo';

interface FooterContactProps {
  onNavigate: (view: RouteView, sectionId?: string) => void;
  inquiryContext: InquiryContext | null;
  onClearContext: () => void;
}

const COUNTRIES = [
  { id: 'KG', code: '+996', name: 'Kyrgyzstan', placeholder: '555 123 456' },
  { id: 'KZ', code: '+7', name: 'Kazakhstan', placeholder: '701 123 45 67' },
  { id: 'RU', code: '+7', name: 'Russia', placeholder: '999 123 45 67' },
  { id: 'TR', code: '+90', name: 'Turkey', placeholder: '505 123 45 67' },
  { id: 'UZ', code: '+998', name: 'Uzbekistan', placeholder: '90 123 45 67' },
  { id: 'AE', code: '+971', name: 'UAE', placeholder: '50 123 4567' },
  { id: 'US', code: '+1', name: 'United States', placeholder: '202 555 0123' },
  { id: 'GB', code: '+44', name: 'United Kingdom', placeholder: '7911 123456' },
] as const;

const CountryFlag: React.FC<{ id: string }> = ({ id }) => {
  const style: React.CSSProperties = {
    display: 'block',
    borderRadius: '2px',
    flexShrink: 0,
  };
  switch (id) {
    case 'KG':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="15" fill="#E8112D" />
          <circle cx="10.5" cy="7.5" r="3.4" fill="#FFEF00" />
          <circle cx="10.5" cy="7.5" r="2.2" fill="#E8112D" />
          <path d="M8.7 6.6 Q10.5 8.6 12.3 6.6 M8.7 8.4 Q10.5 6.4 12.3 8.4" stroke="#FFEF00" strokeWidth="0.6" fill="none" />
        </svg>
      );
    case 'KZ':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="15" fill="#00AFCA" />
          <rect x="1.5" y="1.5" width="1.2" height="12" fill="#FEC50C" />
          <circle cx="11.2" cy="7.2" r="2.4" fill="#FEC50C" />
          <path d="M7.6 10.6 Q11.2 12.2 14.8 10.6" stroke="#FEC50C" strokeWidth="0.9" fill="none" strokeLinecap="round" />
        </svg>
      );
    case 'RU':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="5" fill="#FFFFFF" />
          <rect y="5" width="21" height="5" fill="#0039A6" />
          <rect y="10" width="21" height="5" fill="#D52B1E" />
        </svg>
      );
    case 'TR':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="15" fill="#E30A17" />
          <circle cx="8.6" cy="7.5" r="3.3" fill="#FFFFFF" />
          <circle cx="9.6" cy="7.5" r="2.6" fill="#E30A17" />
          <circle cx="13" cy="7.5" r="1.1" fill="#FFFFFF" />
        </svg>
      );
    case 'UZ':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="4.8" fill="#0099B5" />
          <rect y="4.8" width="21" height="0.6" fill="#CE1126" />
          <rect y="5.4" width="21" height="4.2" fill="#FFFFFF" />
          <rect y="9.6" width="21" height="0.6" fill="#CE1126" />
          <rect y="10.2" width="21" height="4.8" fill="#1EB53A" />
        </svg>
      );
    case 'AE':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="5" fill="#00732F" />
          <rect y="5" width="21" height="5" fill="#FFFFFF" />
          <rect y="10" width="21" height="5" fill="#000000" />
          <rect width="5.5" height="15" fill="#FF0000" />
        </svg>
      );
    case 'US':
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="15" fill="#B22234" />
          <path d="M0 2.3H21 M0 5.3H21 M0 8.3H21 M0 11.3H21 M0 14H21" stroke="#FFFFFF" strokeWidth="1.2" />
          <rect width="9" height="8" fill="#3C3B6E" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 21 15" width="21" height="15" style={style} aria-hidden="true">
          <rect width="21" height="15" fill="#012169" />
          <path d="M0 0L21 15 M21 0L0 15" stroke="#FFFFFF" strokeWidth="2.4" />
          <path d="M10.5 0V15 M0 7.5H21" stroke="#FFFFFF" strokeWidth="3.6" />
          <path d="M10.5 0V15 M0 7.5H21" stroke="#C8102E" strokeWidth="2" />
        </svg>
      );
  }
};

const FooterContact: React.FC<FooterContactProps> = ({
  onNavigate,
  inquiryContext,
  onClearContext,
}) => {
  const { t, language } = useLanguage();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [countryId, setCountryId] = useState('KG');
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [method, setMethod] = useState<'WhatsApp' | 'Telegram'>('WhatsApp');
  const [tgNotice, setTgNotice] = useState(false);

  const [legalModal, setLegalModal] = useState<{ open: boolean; type: 'privacy' | 'terms' }>({
    open: false,
    type: 'privacy',
  });

  const countryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (countryRef.current && !countryRef.current.contains(e.target as Node)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const activeCountry = COUNTRIES.find((c) => c.id === countryId) || COUNTRIES[0];
  const filteredCountries = COUNTRIES.filter(
    (c) =>
      c.name.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.id.toLowerCase().includes(countrySearch.toLowerCase()) ||
      c.code.includes(countrySearch)
  );

  const digitCount = phone.replace(/\D/g, '').length;
  const isValid = name.trim().length > 0 && digitCount >= 6;

  const handlePhoneChange = (value: string) => {
    setPhone(value.replace(/[^\d\s()+-]/g, ''));
  };

  const buildInquiryMessage = () => {
    const base =
      language === 'en'
        ? `Hello. My name is ${name.trim()}.\nPhone: ${activeCountry.code} ${phone.trim()}\nChannel: ${method}\n\nI would like to discuss an IT project with Zero Digital.`
        : language === 'kg'
        ? `Саламатсызбы. Менин атым ${name.trim()}.\nТелефон: ${activeCountry.code} ${phone.trim()}\nБайланыш каналы: ${method}\n\nZero Digital менен IT-долбоорду талкуулагым келет.`
        : `Здравствуйте. Меня зовут ${name.trim()}.\nТелефон: ${activeCountry.code} ${phone.trim()}\nКанал связи: ${method}\n\nХочу обсудить IT-проект с Zero Digital.`;
    if (inquiryContext) {
      return `${base}\n\n${inquiryContext.details}`;
    }
    return base;
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const text = buildInquiryMessage();
    if (method === 'Telegram') {
      navigator.clipboard?.writeText(text).catch(() => {});
      setTgNotice(true);
      window.setTimeout(() => setTgNotice(false), 5000);
      window.open('https://t.me/+905015515482', '_blank', 'noopener,noreferrer');
    } else {
      window.open(
        `https://wa.me/905015515482?text=${encodeURIComponent(text)}`,
        '_blank',
        'noopener,noreferrer'
      );
    }
  };

  return (
    <footer id="contact" className="footer-section">
      <div className="wrap">
        <div className="hairline-top" style={{ marginBottom: '48px' }} />

        <div className="footer-grid">
          <div>
            <button
              type="button"
              className="footer-nav-row"
              onClick={() => onNavigate({ page: 'cases' })}
            >
              <span className="t2">{t.nav.cases}</span>
              <span className="circle-arrow">
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </button>
            <button
              type="button"
              className="footer-nav-row"
              onClick={() => onNavigate({ page: 'about' })}
            >
              <span className="t2">{t.nav.about}</span>
              <span className="circle-arrow">
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </button>
            <button
              type="button"
              className="footer-nav-row"
              onClick={() => onNavigate({ page: 'home' }, 'process')}
            >
              <span className="t2">{t.about.processEyebrow.replace(/^03 · /, '')}</span>
              <span className="circle-arrow">
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </button>
            <button
              type="button"
              className="footer-nav-row"
              onClick={() => onNavigate({ page: 'about', section: 'team' })}
            >
              <span className="t2">{t.nav.team}</span>
              <span className="circle-arrow">
                <ArrowUpRight size={16} strokeWidth={1.5} />
              </span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', paddingTop: '8px' }}>
            <div>
              <div className="t19 op-4" style={{ marginBottom: '4px' }}>
                {t.footer.contactTitle}
              </div>
              <a href="tel:+905015515482" className="t8 num" style={{ display: 'inline-block' }}>
                +90 501 551 54 82
              </a>
            </div>

            <div>
              <div className="t19 op-4" style={{ marginBottom: '4px' }}>
                {t.footer.emailTitle}
              </div>
              <a
                href="mailto:zerodigital.tm.info@gmail.com"
                className="t8"
                style={{ display: 'inline-block', wordBreak: 'break-word' }}
              >
                zerodigital.tm.info@gmail.com
              </a>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: '48px',
              paddingTop: '8px',
              minHeight: '248px',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '16px' }}>
              <a
                href="https://wa.me/905015515482"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                WhatsApp
              </a>
              <a
                href="https://www.instagram.com/zero.digital.tm/"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                Instagram
              </a>
              <a
                href="https://t.me/+905015515482"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                Telegram
              </a>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <button
                type="button"
                className="t19 op-4"
                style={{ textAlign: 'left' }}
                onClick={() => setLegalModal({ open: true, type: 'privacy' })}
              >
                {t.footer.privacy}
              </button>
              <button
                type="button"
                className="t19 op-4"
                style={{ textAlign: 'left' }}
                onClick={() => setLegalModal({ open: true, type: 'terms' })}
              >
                {t.footer.terms}
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Elevated Contact Card */}
        <div className="contact-card">
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '28px' }}>
            <h2 className="t4">{t.footer.ctaTitle}</h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <p className="t14 op-5" style={{ margin: 0, maxWidth: '340px' }}>
                {t.footer.ctaDesc}
              </p>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap' }}>
              <a
                href="https://wa.me/905015515482"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                {t.footer.writeWa}
              </a>
              <a
                href="https://t.me/+905015515482"
                target="_blank"
                rel="noopener noreferrer"
                className="link-underline"
              >
                {t.footer.writeTg}
              </a>
            </div>
          </div>

          <form
            onSubmit={handleFormSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}
          >
            {inquiryContext && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  padding: '10px 12px',
                  borderRadius: 'var(--r-control)',
                  background: 'var(--c-raised)',
                  border: '1px solid var(--c-hairline-strong)',
                  fontSize: '13px',
                }}
              >
                <span>
                  <span className="op-5">{t.footer.attachedContext} </span>
                  <strong style={{ fontWeight: 500 }}>{inquiryContext.label}</strong>
                </span>
                <button
                  type="button"
                  onClick={onClearContext}
                  aria-label={t.footer.clearContext}
                  style={{ color: 'var(--c-text-2)' }}
                >
                  <X size={16} strokeWidth={1.5} />
                </button>
              </div>
            )}

            <div className="hairline-input-row">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t.footer.namePlaceholder}
                className="hairline-input"
                aria-label={t.footer.namePlaceholder}
                required
              />
            </div>

            <div className="hairline-input-row" style={{ gap: '14px', position: 'relative' }}>
              <div ref={countryRef} style={{ position: 'relative', flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => setCountryOpen((prev) => !prev)}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '15px',
                    whiteSpace: 'nowrap',
                    padding: '4px 0',
                    color: 'var(--c-text-1)',
                  }}
                  aria-label="Select country code"
                  aria-expanded={countryOpen}
                >
                  <CountryFlag id={activeCountry.id} />
                  <ChevronDown size={14} strokeWidth={1.75} className="op-4" />
                  <span className="num">{activeCountry.code}</span>
                </button>

                {countryOpen && (
                  <div className="popover-menu">
                    <input
                      type="text"
                      value={countrySearch}
                      onChange={(e) => setCountrySearch(e.target.value)}
                      placeholder={t.footer.searchCountry}
                      style={{
                        width: '100%',
                        padding: '8px 10px',
                        marginBottom: '6px',
                        borderRadius: '6px',
                        background: 'var(--c-panel)',
                        border: '1px solid var(--c-hairline)',
                        outline: 'none',
                        fontSize: '13px',
                      }}
                    />
                    {filteredCountries.length > 0 ? (
                      filteredCountries.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className={`popover-option ${c.id === countryId ? 'popover-option--active' : ''}`}
                          onClick={() => {
                            setCountryId(c.id);
                            setCountryOpen(false);
                            setCountrySearch('');
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '10px' }}>
                            <CountryFlag id={c.id} />
                            <span>{c.name}</span>
                          </span>
                          <span className="t19 op-4 num">{c.code}</span>
                        </button>
                      ))
                    ) : (
                      <div className="t19 op-4" style={{ padding: '10px 12px' }}>
                        {t.footer.noCountries}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <input
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder={activeCountry.placeholder}
                className="hairline-input num"
                style={{ minWidth: 0 }}
                aria-label="Phone number"
                required
              />
            </div>

            <div
              className="segment-bar"
              style={{ gridTemplateColumns: '1fr 1fr', maxWidth: '240px' }}
              role="group"
              aria-label={t.footer.methodPlaceholder}
            >
              {(['WhatsApp', 'Telegram'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  aria-pressed={method === opt}
                  className={`segment-bar__btn ${method === opt ? 'segment-bar__btn--active' : ''}`}
                  onClick={() => setMethod(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', paddingTop: '4px' }}>
              <button
                type="submit"
                className="btn-pill btn-pill--solid"
                disabled={!isValid}
                style={{ minWidth: '148px' }}
              >
                {t.footer.submit}
              </button>
              <p className="t19 op-4" style={{ margin: 0, maxWidth: '240px' }}>
                {t.footer.legalPrefix}{' '}
                <button
                  type="button"
                  className="link-underline"
                  style={{ fontSize: '13px', color: 'var(--c-text-2)' }}
                  onClick={() => setLegalModal({ open: true, type: 'privacy' })}
                >
                  {t.footer.legalLink}
                </button>
              </p>
            </div>

            <div className="t19 op-4">
              {tgNotice ? (
                <span style={{ color: 'var(--c-accent)' }}>{t.footer.copiedTgNotice}</span>
              ) : method === 'Telegram' ? (
                t.footer.disclaimerTg
              ) : (
                t.footer.disclaimerWa
              )}
            </div>
          </form>
        </div>

        <div
          style={{
            marginTop: '28px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <ZeroLogo height={13} color="#78736b" />
            <span className="t19 op-3">{t.footer.copyright}</span>
          </div>
          <span className="t21 op-3">Web · Mobile · AI · Design</span>
        </div>
      </div>

      <LegalModal
        isOpen={legalModal.open}
        onClose={() => setLegalModal((prev) => ({ ...prev, open: false }))}
        title={legalModal.type === 'privacy' ? t.legal.privacyTitle : t.legal.termsTitle}
        content={legalModal.type === 'privacy' ? t.legal.privacyContent : t.legal.termsContent}
      />
    </footer>
  );
};

export default FooterContact;
