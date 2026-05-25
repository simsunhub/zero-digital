
import React from 'react';
import { useLanguage } from '../contexts/LanguageContext';

const Process: React.FC = () => {
  const { t } = useLanguage();

  const teamRoles = [
      { title: t.process.roles.strategy, roles: ['AI Architect', 'Project Manager', 'Business Analyst', 'Prompt Engineer'] },
      { title: t.process.roles.marketing, roles: ['SMM Specialists', 'Content Creators', 'Copywriters', 'Targetologist'] },
      { title: t.process.roles.dev, roles: ['Backend Devs', 'Frontend Devs', 'Mobile Devs', 'DevOps'] },
      { title: t.process.roles.design, roles: ['UI/UX Designers', 'Brand Designers', 'Motion Designers', '3D Artists'] },
  ];

  return (
    <section id="process" className="py-24 bg-white dark:bg-neutral-950 overflow-hidden transition-colors duration-300">
        <div className="max-w-[1400px] mx-auto px-6 md:px-12">
            
            <div className="mb-32">
                <div className="flex flex-col md:flex-row justify-between items-start mb-16 gap-8">
                    <h2 className="text-4xl md:text-5xl font-bold max-w-xl whitespace-pre-line text-neutral-900 dark:text-white">
                        {t.process.teamTitle}
                    </h2>
                    
                    <div className="flex gap-4 opacity-30 dark:opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center font-bold text-xs text-blue-500 dark:text-blue-400">Re</div>
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center font-bold text-xs text-orange-600 dark:text-orange-400">Py</div>
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center font-bold text-xs text-purple-600 dark:text-purple-400">Figma</div>
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center font-bold text-xs text-green-600 dark:text-green-400">Node</div>
                        <div className="w-10 h-10 bg-neutral-100 dark:bg-neutral-800 rounded-lg flex items-center justify-center font-bold text-xs text-blue-700 dark:text-blue-600">AI</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
                    {teamRoles.map((category) => (
                        <div key={category.title}>
                            <h3 className="text-xl font-bold mb-6 text-neutral-900 dark:text-white">{category.title}</h3>
                            <ul className="space-y-3">
                                {category.roles.map((role) => (
                                    <li key={role} className="text-neutral-500 dark:text-neutral-400 text-sm hover:text-orange-500 dark:hover:text-orange-500 transition-colors cursor-default">
                                        {role}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>

            <div>
                 <div className="mb-16 relative">
                    <h2 className="text-4xl md:text-5xl font-bold text-neutral-900 dark:text-white">{t.process.stepsTitle}</h2>
                    <div className="absolute top-2 right-0 w-3 h-3 bg-orange-500 rounded-full animate-pulse-slow"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-24 gap-y-12">
                    {t.process.steps.map((step, index) => (
                        <div key={index} className="flex items-center gap-8 group border-b border-neutral-100 dark:border-neutral-900 pb-8 hover:border-neutral-300 dark:hover:border-neutral-700 transition-colors">
                            <span className="text-4xl md:text-5xl font-thin text-neutral-200 dark:text-neutral-800 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors font-mono">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="text-lg md:text-xl font-medium text-neutral-500 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white transition-colors">
                                {step}
                            </span>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    </section>
  );
};

export default Process;
