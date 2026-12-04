import React, { useState, useEffect } from 'react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { Language } from '../translations';
import { RouteView } from '../types';
import ZeroLogo from './ZeroLogo';

interface FloatingChromeProps {
  route: RouteView;
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

const LANGUAGES: { code: Language; label: string }[] = [
  { code: 'ru', label: 'Ru' },
  { code: 'en', label: 'En' },
  { code: 'kg', label: 'Kg' },
];

const FloatingChrome: React.FC<FloatingChromeProps> = ({ route, onNavigate }) => {
  const { language, setLanguage, t } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(min-width: 1024px)').matches : true
  );
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 120);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const showExpanded = isDesktop && route.page === 'home' && !isScrolled && !menuOpen;

  const handleLinkClick = (view: RouteView, sectionId?: string) => {
    setMenuOpen(false);
    onNavigate(view, sectionId);
  };

  return (
    <>
      {menuOpen && (
        <div
          className="menu-backdrop"
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <header className="floating-nav-wrap">
        {!menuOpen ? (
          <div className={`floating-pill ${showExpanded ? '' : 'floating-pill--compact'}`}>
            <button
              type="button"
              className="brand-wordmark"
              onClick={() => handleLinkClick({ page: 'home' })}
              aria-label="Zero Digital Home"
              title="Zero Digital"
            >
              <ZeroLogo height={16} />
            </button>

            {showExpanded ? (
              <nav className="floating-pill__links" aria-label="Primary">
                <button
                  type="button"
                  className="floating-pill__link"
                  onClick={() => handleLinkClick({ page: 'cases' })}
                >
                  {t.nav.cases}
                </button>
                <button
                  type="button"
                  className="floating-pill__link"
                  onClick={() => handleLinkClick({ page: 'home' }, 'services')}
                >
                  {t.nav.services}
                </button>
                <button
                  type="button"
                  className="floating-pill__link"
                  onClick={() => handleLinkClick({ page: 'home' }, 'planner')}
                >
                  {t.nav.lab}
                </button>
                <button
                  type="button"
                  className="floating-pill__link"
                  onClick={() => handleLinkClick({ page: 'about' })}
                >
                  {t.nav.about}
                </button>
              </nav>
            ) : (
              <>
                <span className="floating-pill__sep" aria-hidden="true" />
                <button
                  type="button"
                  className="burger-btn"
                  onClick={() => setMenuOpen(true)}
                  aria-label="Open navigation menu"
                  aria-expanded={false}
                >
                  <Menu size={16} strokeWidth={1.5} />
                </button>
              </>
            )}
          </div>
        ) : (
          <nav className="menu-popover" aria-label="Full navigation">
            <div className="menu-popover__head">
              <button
                type="button"
                className="brand-wordmark"
                onClick={() => handleLinkClick({ page: 'home' })}
                aria-label="Zero Digital Home"
              >
                <ZeroLogo height={16} />
              </button>
              <button
                type="button"
                className="burger-btn"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            <div className="menu-popover__list">
              <button
                type="button"
                className={`menu-popover__item ${route.page === 'home' ? 'menu-popover__item--active' : ''}`}
                onClick={() => handleLinkClick({ page: 'home' })}
              >
                <span>{t.nav.home}</span>
              </button>
              <button
                type="button"
                className={`menu-popover__item ${route.page === 'cases' || route.page === 'case' ? 'menu-popover__item--active' : ''}`}
                onClick={() => handleLinkClick({ page: 'cases' })}
              >
                <span>{t.nav.cases}</span>
              </button>
              <button
                type="button"
                className="menu-popover__item"
                onClick={() => handleLinkClick({ page: 'home' }, 'services')}
              >
                <span>{t.nav.services}</span>
              </button>
              <button
                type="button"
                className="menu-popover__item"
                onClick={() => handleLinkClick({ page: 'home' }, 'planner')}
              >
                <span>{t.nav.lab}</span>
              </button>
              <button
                type="button"
                className={`menu-popover__item ${route.page === 'about' ? 'menu-popover__item--active' : ''}`}
                onClick={() => handleLinkClick({ page: 'about' })}
              >
                <span>{t.nav.about}</span>
              </button>
              <button
                type="button"
                className="menu-popover__item"
                onClick={() => handleLinkClick({ page: 'about', section: 'ecosystem' })}
              >
                <span>{t.nav.ecosystem}</span>
              </button>
              <button
                type="button"
                className="menu-popover__item"
                onClick={() => handleLinkClick({ page: 'about', section: 'team' })}
              >
                <span>{t.nav.team}</span>
              </button>
            </div>

            <div className="menu-popover__foot">
              <span className="t19 op-4">{t.nav.contactLabel}</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <a
                  href="https://wa.me/905015515482"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                  style={{ fontSize: '13px', justifyContent: 'space-between' }}
                >
                  WhatsApp <ArrowUpRight size={16} strokeWidth={1.5} />
                </a>
                <a
                  href="https://www.instagram.com/zero.digital.tm/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                  style={{ fontSize: '13px', justifyContent: 'space-between' }}
                >
                  Instagram <ArrowUpRight size={16} strokeWidth={1.5} />
                </a>
                <a
                  href="https://t.me/+905015515482"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline"
                  style={{ fontSize: '13px', justifyContent: 'space-between' }}
                >
                  Telegram <ArrowUpRight size={16} strokeWidth={1.5} />
                </a>
              </div>
            </div>
          </nav>
        )}
      </header>

      <div className="floating-lang" role="group" aria-label="Language switcher">
        {LANGUAGES.map((item, idx) => (
          <React.Fragment key={item.code}>
            {idx > 0 && <span className="lang-sep">|</span>}
            <button
              type="button"
              onClick={() => setLanguage(item.code)}
              className={`lang-btn ${language === item.code ? 'lang-btn--active' : ''}`}
              aria-pressed={language === item.code}
            >
              {item.label}
            </button>
          </React.Fragment>
        ))}
      </div>
    </>
  );
};

export default FloatingChrome;
