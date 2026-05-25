
import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Hero: React.FC = () => {
  const { t } = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setMousePos({
          x: ((e.clientX - rect.left) / rect.width) * 100,
          y: ((e.clientY - rect.top) / rect.height) * 100,
        });
      }
    };

    const container = containerRef.current;
    if (container) {
      container.addEventListener('mousemove', handleMouseMove);
      container.addEventListener('mouseenter', () => setIsHovering(true));
      container.addEventListener('mouseleave', () => setIsHovering(false));
    }

    return () => {
      if (container) {
        container.removeEventListener('mousemove', handleMouseMove);
        container.removeEventListener('mouseenter', () => setIsHovering(true));
        container.removeEventListener('mouseleave', () => setIsHovering(false));
      }
    };
  }, []);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section 
      ref={containerRef}
      className="relative lg:min-h-[82vh] flex items-center pt-24 md:pt-32 lg:pt-44 pb-12 md:pb-16 lg:pb-0 overflow-hidden bg-white dark:bg-neutral-950 transition-colors duration-300"
    >
      {/* Dynamic Color Style */}
      <style>{`
        @keyframes spotlightColorChange {
          0% { --spotlight-color: rgba(255, 77, 0, 0.25); --accent-solid: #ff4d00; }
          33% { --spotlight-color: rgba(255, 120, 0, 0.2); --accent-solid: #ff7800; }
          66% { --spotlight-color: rgba(230, 0, 60, 0.18); --accent-solid: #e6003c; }
          100% { --spotlight-color: rgba(255, 77, 0, 0.25); --accent-solid: #ff4d00; }
        }
        .animate-color-cycle {
          animation: spotlightColorChange 10s ease-in-out infinite;
        }
      `}</style>

      {/* 1. Interactive Spotlight Layer (Animated Color) */}
      <div 
        className={`absolute inset-0 z-0 transition-opacity duration-700 pointer-events-none animate-color-cycle hidden dark:block ${isHovering ? 'opacity-100' : 'opacity-40'}`}
        style={{
          background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, var(--spotlight-color) 0%, transparent 60%)`,
        }}
      />

      {/* 2. Grid Layer - 9% Opacity, No Blur */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-[0.09] animate-grid-scroll"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,0,0,0.5) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,0,0,0.5) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          maskImage: 'radial-gradient(ellipse at center, black 70%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 70%, transparent 100%)',
        }}
      />
      
      {/* Dark Mode Grid Adjustment - 9% Opacity */}
      <div 
        className="absolute inset-0 z-0 pointer-events-none opacity-0 dark:opacity-[0.09] animate-grid-scroll"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.4) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.4) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
        }}
      />

      {/* 3. Static Blurs with Sync Color */}
      <div className="absolute top-[10%] right-[-5%] w-[600px] h-[600px] bg-orange-500/10 dark:bg-orange-500/5 rounded-full blur-[120px] pointer-events-none animate-pulse-slow animate-color-cycle z-0 hidden dark:block" style={{ backgroundColor: 'var(--spotlight-color)' }}></div>

      {/* Bottom fade out */}
      <div className="absolute inset-0 z-0 bg-gradient-to-t from-white dark:from-neutral-950 via-transparent to-transparent pointer-events-none"></div>

      <div className="relative z-10 max-w-[1400px] w-full mx-auto px-6 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12 items-center h-full lg:pb-20">
        
        <div className="md:col-span-8 flex flex-col justify-center">
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-8xl font-bold tracking-tighter leading-[1.1] mb-8 animate-slide-up text-neutral-900 dark:text-white drop-shadow-sm relative z-10">
            {t.hero.title}<br />
            <span className="text-orange-500">{t.hero.subtitle}</span>
            </h1>

            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 animate-slide-up" style={{ animationDelay: '0.2s' }}>
                <a 
                    href="#contact" 
                    onClick={(e) => handleScroll(e, '#contact')}
                    className="group bg-neutral-900 dark:bg-white text-white dark:text-black px-8 py-4 rounded-full font-bold flex items-center justify-center gap-2 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-all duration-300 z-20 shadow-lg animate-color-cycle"
                    style={{ '--tw-ring-color': 'var(--accent-solid)' } as React.CSSProperties}
                >
                    {t.hero.startProject} <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                </a>
                <a 
                    href="#work" 
                    onClick={(e) => handleScroll(e, '#work')}
                    className="px-8 py-4 rounded-full font-medium text-neutral-900 dark:text-white border border-neutral-200 dark:border-white/20 hover:bg-neutral-50 dark:hover:bg-white/10 transition-colors flex items-center justify-center z-20 backdrop-blur-sm"
                >
                    {t.hero.ourCases}
                </a>
            </div>
        </div>

        <div className="md:col-span-4 flex flex-col justify-center items-start md:items-end text-left md:text-right space-y-6 md:space-y-8 animate-slide-up" style={{ animationDelay: '0.4s' }}>
            <p className="text-neutral-500 dark:text-neutral-400 max-w-xs text-sm md:text-base leading-relaxed border-l-2 md:border-l-0 md:border-r-2 border-orange-500 pl-4 md:pl-0 md:pr-4 bg-white/5 dark:bg-transparent backdrop-blur-sm p-2 md:p-0 animate-color-cycle" style={{ borderColor: 'var(--accent-solid)' }}>
                {t.hero.desc}
            </p>

            <a 
                href="https://wa.me/905059192894" 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-neutral-900 dark:text-white border-b border-black/30 dark:border-white/30 pb-1 hover:text-orange-500 hover:border-orange-500 transition-colors cursor-pointer z-20 font-medium animate-color-cycle"
                style={{ '--hover-color': 'var(--accent-solid)' } as React.CSSProperties}
            >
                {t.hero.whatsapp}
                <ArrowRight size={16} />
            </a>
        </div>

      </div>
    </section>
  );
};

export default Hero;
