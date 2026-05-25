
import React, { useState, useEffect } from 'react';
import { Menu, X, Globe, Sun, Moon } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { Language } from '../translations';

const Navbar: React.FC = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
        document.body.style.overflow = 'unset';
    }
  }, [mobileMenuOpen]);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const navLinks = [
    { name: t.nav.services, href: '#services' },
    { name: t.nav.work, href: '#work' },
    { name: t.nav.process, href: '#process' },
    { name: t.nav.planner, href: '#planner' },
  ];

  const languages: { code: Language; label: string }[] = [
    { code: 'ru', label: 'RU' },
    { code: 'en', label: 'EN' },
    { code: 'kg', label: 'KG' },
  ];

  const isBackgroundVisible = isScrolled && !mobileMenuOpen;

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ease-in-out ${
        isScrolled ? 'py-1.5 lg:py-2.5' : 'py-2 lg:py-4'
      } ${
        isBackgroundVisible
          ? 'bg-white/80 dark:bg-neutral-950/90 backdrop-blur-xl border-b border-neutral-200 dark:border-white/5' 
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-6 md:px-12 flex items-center justify-between relative z-50">
        <a 
          href="#" 
          className="relative z-50 block group" 
          onClick={(e) => handleScroll(e, '#')}
        >
           <img 
             src="https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/zero.svg" 
             alt="Zero Digital" 
             className={`h-12 md:h-16 w-auto object-contain transition-all ${theme === 'light' ? 'invert brightness-0' : ''}`}
           />
        </a>

        <div className="hidden lg:flex items-center space-x-8">
          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScroll(e, link.href)}
              className="text-sm font-medium text-neutral-500 dark:text-neutral-400 hover:text-black dark:hover:text-white transition-colors hover:scale-105 transform duration-200"
            >
              {link.name}
            </a>
          ))}
          
          <div className="flex items-center gap-4 border-l border-neutral-200 dark:border-white/20 pl-6 ml-2">
            <div className="flex items-center gap-2">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`text-xs font-bold uppercase transition-colors px-1 ${
                    language === lang.code ? 'text-orange-500' : 'text-neutral-400 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>

            <button
              onClick={toggleTheme}
              className="p-2 rounded-full hover:bg-neutral-100 dark:hover:bg-white/10 transition-colors text-neutral-500 dark:text-neutral-400"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>

          <a
            href="#contact"
            onClick={(e) => handleScroll(e, '#contact')}
            className="bg-neutral-900 dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-full text-sm font-bold hover:bg-orange-500 hover:text-white dark:hover:bg-orange-500 dark:hover:text-white transition-all duration-300 shadow-sm"
          >
            {t.nav.cta}
          </a>
        </div>

        <button
          className="lg:hidden text-neutral-900 dark:text-white z-50 p-1 relative transition-colors hover:text-orange-500"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

        <div
          className={`fixed inset-0 bg-white dark:bg-neutral-950 z-40 flex flex-col items-center justify-start pt-24 space-y-6 transition-all duration-300 lg:hidden ${
            mobileMenuOpen ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'
          }`}
        >
          <div className="absolute top-1/4 left-1/4 w-[200px] h-[200px] bg-orange-500/10 rounded-full blur-[60px] pointer-events-none"></div>

          {navLinks.map((link) => (
            <a
              key={link.name}
              href={link.href}
              onClick={(e) => handleScroll(e, link.href)}
              className="text-3xl font-bold tracking-tighter text-neutral-400 hover:text-orange-500 dark:hover:text-orange-500 transition-colors relative z-10"
            >
              {link.name}
            </a>
          ))}

          <div className="flex flex-col items-center gap-6 mt-4 relative z-10">
            <div className="flex gap-6">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setLanguage(lang.code)}
                  className={`text-lg font-bold uppercase transition-colors px-2 py-1 ${
                    language === lang.code ? 'text-orange-500 border-b border-orange-500' : 'text-neutral-400'
                  }`}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            
            <button
              onClick={toggleTheme}
              className="flex items-center gap-2 px-6 py-2 rounded-full bg-neutral-100 dark:bg-white/10 text-neutral-900 dark:text-white font-bold"
            >
              {theme === 'dark' ? <><Sun size={20} /> Light Mode</> : <><Moon size={20} /> Dark Mode</>}
            </button>
          </div>

           <a
            href="#contact"
            onClick={(e) => handleScroll(e, '#contact')}
            className="mt-4 text-xl font-bold bg-neutral-900 dark:bg-white text-white dark:text-black px-10 py-4 rounded-full relative z-10 hover:bg-orange-500 dark:hover:bg-orange-500 transition-colors"
          >
            {t.nav.cta}
          </a>
        </div>
    </nav>
  );
};

export default Navbar;
