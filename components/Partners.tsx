
import React from 'react';
import { useTheme } from '../contexts/ThemeContext';

const Partners: React.FC = () => {
  const { theme } = useTheme();
  
  const partners = [
    { name: 'Nomads Area', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/nomad.svg' },
    { name: 'Aba Vent', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/aba.svg' },
    { name: 'Aadam', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/aadam.svg' },
    { name: 'Adilet', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/adilet.svg' },
    { name: 'Auto Hub', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/autohub.svg' },
    { name: 'Dem X', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/dem.svg' },
    { name: 'Dilgir', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/dilgir.svg' },
    { name: 'Elite', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/elite.svg' },
    { name: 'Gulin', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/gulin.svg' },
    { name: 'Icar', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/icar.svg' },
    { name: 'Kochmon', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/kochmon.svg' },
    { name: 'Moon', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/moon.svg' },
    { name: 'Nefes', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/nefes.svg' },
    { name: 'Ozgoruu', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/ozgoruu.svg' },
    { name: 'Rabat', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/rabat.svg' },
    { name: 'Tulpar', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/tulpar.svg' },
    { name: 'Uni', url: 'https://cdn.jsdelivr.net/gh/simsunhub/zero-assets@main/logos/uni.svg' },
  ];

  const marqueeItems = [...partners, ...partners, ...partners];

  return (
    <section className="py-12 md:py-20 bg-neutral-50 dark:bg-neutral-900/50 border-y border-neutral-100 dark:border-white/5 relative overflow-hidden transition-colors duration-300 min-h-[160px] flex items-center">
      <div className="absolute inset-y-0 left-0 w-32 md:w-64 bg-gradient-to-r from-neutral-50 dark:from-neutral-950 to-transparent z-10 pointer-events-none"></div>
      <div className="absolute inset-y-0 right-0 w-32 md:w-64 bg-gradient-to-l from-neutral-50 dark:from-neutral-950 to-transparent z-10 pointer-events-none"></div>
      
      <div className="w-full relative z-0">
        <div className="flex animate-marquee gap-16 md:gap-32 items-center whitespace-nowrap w-max px-8">
          {marqueeItems.map((partner, index) => (
            <div key={`${partner.name}-${index}`} className="flex-shrink-0">
               <img 
                 src={partner.url} 
                 alt={partner.name} 
                 className={`h-8 md:h-12 w-auto object-contain transition-all duration-300 filter grayscale brightness-0 opacity-30 hover:opacity-100 hover:grayscale-0 hover:brightness-100 dark:invert dark:opacity-40 dark:hover:opacity-100`}
               />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Partners;
