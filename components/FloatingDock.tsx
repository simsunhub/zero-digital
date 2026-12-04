import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, MessageCircle, Send, Calculator, ArrowUpRight, X } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { RouteView } from '../types';
import { smoothScrollTo } from '../utils/fluidMotion';

interface FloatingDockProps {
  onNavigate: (view: RouteView, sectionId?: string) => void;
  route: RouteView;
}

const HOME_SECTIONS = [
  { id: 'work', num: '01', ru: 'Проекты', en: 'Projects', kg: 'Долбоорлор' },
  { id: 'services', num: '02', ru: 'Услуги', en: 'Services', kg: 'Кызматтар' },
  { id: 'planner', num: '03', ru: 'Калькулятор', en: 'Scope Lab', kg: 'Калькулятор' },
  { id: 'process', num: '04', ru: 'Процесс', en: 'Process', kg: 'Процесс' },
  { id: 'team', num: '05', ru: 'Команда', en: 'Team', kg: 'Команда' },
] as const;

const FloatingDock: React.FC<FloatingDockProps> = ({ onNavigate, route }) => {
  const { language } = useLanguage();
  const [visible, setVisible] = useState(false);
  const [nearContact, setNearContact] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [activeSec, setActiveSec] = useState<string>('work');
  const [open, setOpen] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const dockRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(pct);
      setVisible(y > 260);

      if (route.page === 'home') {
        const probeY = window.innerHeight * 0.42;
        for (let i = HOME_SECTIONS.length - 1; i >= 0; i--) {
          const el = document.getElementById(HOME_SECTIONS[i].id);
          if (el && el.getBoundingClientRect().top <= probeY) {
            setActiveSec(HOME_SECTIONS[i].id);
            break;
          }
        }
      }

      const contactEl = document.getElementById('contact');
      if (contactEl) {
        const rect = contactEl.getBoundingClientRect();
        setNearContact(rect.top < window.innerHeight - 120);
      } else {
        setNearContact(false);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route.page]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleMagneticMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = ((e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)) * 4.5;
    const dy = ((e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)) * 3.2;
    setOffset({ x: dx, y: dy });
  };

  const resetMagnetic = () => setOffset({ x: 0, y: 0 });

  const labels =
    language === 'en'
      ? {
          cta: 'Discuss project',
          quickTitle: 'Quick contact',
          estimate: 'MVP Estimator',
          form: 'Leave a request',
          top: 'Back to top',
        }
      : language === 'kg'
      ? {
          cta: 'Долбоорду талкуулоо',
          quickTitle: 'Тез байланыш',
          estimate: 'MVP Калькулятор',
          form: 'Өтүнмө калтыруу',
          top: 'Өйдө чыгуу',
        }
      : {
          cta: 'Обсудить проект',
          quickTitle: 'Быстрая связь',
          estimate: 'Калькулятор MVP',
          form: 'Оставить заявку',
          top: 'Наверх',
        };

  const activeSectionMeta =
    HOME_SECTIONS.find((s) => s.id === activeSec) || HOME_SECTIONS[0];
  const activeSectionLabel =
    language === 'en'
      ? activeSectionMeta.en
      : language === 'kg'
      ? activeSectionMeta.kg
      : activeSectionMeta.ru;

  const radius = 17;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - scrollProgress);
  const showDock = visible && !nearContact;

  return (
    <div
      ref={dockRef}
      className={`floating-dock ${showDock ? 'floating-dock--visible' : ''}`}
      aria-hidden={!showDock}
    >
      {open && (
        <div className="floating-dock__popover" role="menu" aria-label={labels.quickTitle}>
          <div className="floating-dock__pop-head">
            <span className="t21 op-4">{labels.quickTitle}</span>
            <button
              type="button"
              className="burger-btn"
              onClick={() => setOpen(false)}
              aria-label="Close quick menu"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>

          <a
            href="https://wa.me/905015515482"
            target="_blank"
            rel="noopener noreferrer"
            className="floating-dock__item"
            onClick={() => setOpen(false)}
          >
            <span className="floating-dock__item-left">
              <MessageCircle size={16} strokeWidth={1.5} />
              <span>WhatsApp</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.5} className="op-4" />
          </a>

          <a
            href="https://t.me/+905015515482"
            target="_blank"
            rel="noopener noreferrer"
            className="floating-dock__item"
            onClick={() => setOpen(false)}
          >
            <span className="floating-dock__item-left">
              <Send size={16} strokeWidth={1.5} />
              <span>Telegram</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.5} className="op-4" />
          </a>

          <button
            type="button"
            className="floating-dock__item"
            onClick={() => {
              setOpen(false);
              onNavigate({ page: 'home' }, 'planner');
            }}
          >
            <span className="floating-dock__item-left">
              <Calculator size={16} strokeWidth={1.5} />
              <span>{labels.estimate}</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.5} className="op-4" />
          </button>

          <button
            type="button"
            className="floating-dock__item floating-dock__item--primary"
            onClick={() => {
              setOpen(false);
              onNavigate({ page: 'home' }, 'contact');
            }}
          >
            <span>{labels.form}</span>
            <ArrowUpRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      <div className="floating-dock__bar">
        {route.page === 'home' && (
          <button
            type="button"
            className="floating-dock__section"
            onClick={() => {
              const curIdx = HOME_SECTIONS.findIndex((s) => s.id === activeSec);
              const nextSec = HOME_SECTIONS[(curIdx + 1) % HOME_SECTIONS.length];
              onNavigate({ page: 'home' }, nextSec.id);
            }}
            title={activeSectionLabel}
          >
            <span className="op-4 num">{activeSectionMeta.num}</span>
            <span key={activeSec} className="floating-dock__section-label">
              {activeSectionLabel}
            </span>
          </button>
        )}

        <button
          type="button"
          className="floating-dock__cta"
          onClick={() => setOpen((prev) => !prev)}
          onMouseMove={handleMagneticMove}
          onMouseLeave={resetMagnetic}
          aria-expanded={open}
          style={{
            transform: `translate3d(${offset.x.toFixed(1)}px, ${offset.y.toFixed(1)}px, 0)`,
          }}
        >
          <span>{labels.cta}</span>
        </button>

        <button
          type="button"
          className="floating-dock__top"
          onClick={() => {
            setOpen(false);
            smoothScrollTo(0, 680);
          }}
          aria-label={labels.top}
          title={labels.top}
        >
          <svg className="floating-dock__ring" viewBox="0 0 40 40" aria-hidden="true">
            <circle className="floating-dock__ring-bg" cx="20" cy="20" r={radius} />
            <circle
              className="floating-dock__ring-fg"
              cx="20"
              cy="20"
              r={radius}
              style={{
                strokeDasharray: circumference,
                strokeDashoffset: dashOffset,
              }}
            />
          </svg>
          <ArrowUp size={16} strokeWidth={1.5} />
        </button>
      </div>
    </div>
  );
};

export default FloatingDock;
