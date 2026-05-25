
import React, { useState, useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

const Services: React.FC = () => {
  const { t } = useLanguage();
  const [activeService, setActiveService] = useState(t.services.items[0]);

  useEffect(() => {
    setActiveService(prev => {
        const found = t.services.items.find(item => item.id === prev.id);
        return found || t.services.items[0];
    });
  }, [t]);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const element = document.querySelector(href);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="pt-10 md:pt-16 pb-24 bg-white dark:bg-neutral-950 text-neutral-900 dark:text-white relative transition-colors duration-300">
      <div className="max-w-[1400px] mx-auto px-6 md:px-12">
        <div className="mb-20">
          <h2 className="text-4xl md:text-6xl font-bold tracking-tighter max-w-2xl leading-none">
            {t.services.title}
          </h2>
          <div className="h-[1px] w-full bg-neutral-100 dark:bg-neutral-900 mt-12"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-24">
          <div className="lg:col-span-5 flex flex-col">
            {t.services.items.map((service) => (
              <button
                key={service.id}
                onMouseEnter={() => setActiveService(service)}
                className={`text-left text-2xl md:text-4xl transition-all duration-300 py-6 border-b border-neutral-100 dark:border-neutral-900 group flex items-center justify-between ${
                  activeService.id === service.id ? 'text-neutral-900 dark:text-white pl-4' : 'text-neutral-400 dark:text-neutral-600 hover:text-neutral-900 dark:hover:text-neutral-300'
                }`}
              >
                <span className="tracking-tight font-bold">{service.title}</span>
                <ArrowRight className={`w-6 h-6 transition-all duration-300 ${activeService.id === service.id ? 'opacity-100 text-orange-500 translate-x-0' : 'opacity-0 -translate-x-4'}`} />
              </button>
            ))}
          </div>

          <div className="lg:col-span-7 relative">
             <div className="lg:sticky lg:top-32 glass-card p-8 md:p-12 rounded-2xl shadow-sm dark:shadow-none border border-neutral-200 dark:border-white/5">
                <div className="flex justify-between items-start mb-8">
                    <h3 className="text-3xl font-bold">{activeService.title}</h3>
                    <div className="bg-orange-500/10 text-orange-500 px-4 py-1 rounded-full text-sm font-mono font-bold">
                        {activeService.id.padStart(2, '0')}
                    </div>
                </div>

                <p className="text-neutral-600 dark:text-neutral-300 text-lg leading-relaxed mb-12">
                    {activeService.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-8 border-t border-neutral-200 dark:border-white/10">
                    <div>
                        <h4 className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-2">{t.services.timelineLabel}</h4>
                        <div className="text-xl font-medium text-neutral-900 dark:text-white flex items-center gap-2">
                            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                            {activeService.timeline}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-xs text-neutral-400 dark:text-neutral-500 uppercase tracking-widest mb-2">{t.services.budgetLabel}</h4>
                        <div className="text-xl font-medium text-neutral-900 dark:text-white">
                            {activeService.price}
                        </div>
                    </div>
                </div>
                
                <div className="mt-12">
                     <a 
                        href="#contact" 
                        onClick={(e) => handleScroll(e, '#contact')}
                        className="inline-flex items-center gap-2 text-neutral-900 dark:text-white font-bold hover:text-orange-500 dark:hover:text-orange-500 transition-colors"
                     >
                        {t.services.orderBtn} <ArrowRight size={18} />
                     </a>
                </div>
             </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Services;
