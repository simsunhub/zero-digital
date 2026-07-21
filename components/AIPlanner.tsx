
import React, { useState } from 'react';
import { Sparkles, Loader2, CheckCircle2, ArrowRight, MessageCircle } from 'lucide-react';
import { generateProjectBrief } from '../services/geminiService';
import { AIProjectBrief } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

const AIPlanner: React.FC = () => {
  const { t, language } = useLanguage();
  const [idea, setIdea] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIProjectBrief | null>(null);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!idea.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const brief = await generateProjectBrief(idea, language);
      setResult(brief);
    } catch (err) {
      setError('Error generating brief. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppUrl = () => {
    if (!result) return '#';
    const message = `🚀 *New AI Brief Request*\n\n📌 *Idea:* ${idea}\n\n📝 *Summary:* ${result.summary}\n\n🛠 *Stack:* ${result.technologies.join(', ')}\n\n⏱ *Estimate:* ${result.estimatedTimeline}`;
    return `https://wa.me/905015515482?text=${encodeURIComponent(message)}`;
  };

  return (
    <section className="py-24 bg-neutral-50 dark:bg-[#080808] border-y border-neutral-200 dark:border-neutral-900 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-6">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-black text-neutral-500 dark:text-neutral-400 text-sm font-medium mb-6">
            <Sparkles size={14} className="text-orange-500" />
            <span>{t.planner.badge}</span>
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tighter mb-6 text-neutral-900 dark:text-white">
            {t.planner.title}
          </h2>
          <p className="text-neutral-500 dark:text-neutral-500 max-w-lg mx-auto leading-relaxed">
            {t.planner.subtitle}
          </p>
        </div>

        <div className="bg-white dark:bg-black p-6 md:p-10 border border-neutral-200 dark:border-neutral-900 shadow-xl dark:shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-500/10 transition-colors"></div>

          {!result ? (
            <div className="space-y-8 relative z-10">
              <div>
                <textarea
                  id="idea"
                  rows={4}
                  className="w-full bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 p-4 text-neutral-900 dark:text-white placeholder-neutral-400 dark:placeholder-neutral-700 focus:border-orange-500 focus:outline-none transition-colors resize-none text-lg"
                  placeholder={t.planner.placeholder}
                  value={idea}
                  onChange={(e) => setIdea(e.target.value)}
                />
              </div>
              <button
                onClick={handleGenerate}
                disabled={loading || !idea.trim()}
                className="w-full bg-neutral-900 dark:bg-white text-white dark:text-black font-bold py-4 hover:bg-orange-500 dark:hover:bg-orange-500 dark:hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 z-20 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    {t.planner.btnGenerating}
                  </>
                ) : (
                  <>
                    {t.planner.btnGenerate} <ArrowRight size={20} />
                  </>
                )}
              </button>
              {error && <p className="text-red-500 text-sm text-center">{error}</p>}
            </div>
          ) : (
            <div className="relative z-10">
              <div className="flex justify-between items-center mb-8 border-b border-neutral-100 dark:border-neutral-900 pb-6">
                <h3 className="text-2xl font-bold text-neutral-900 dark:text-white">{t.planner.resultTitle}</h3>
                <button
                  onClick={() => setResult(null)}
                  className="text-sm text-neutral-500 hover:text-orange-500 transition-colors"
                >
                  {t.planner.restart}
                </button>
              </div>

              <div className="space-y-10">
                <div>
                  <h4 className="text-orange-500 text-xs font-mono mb-3 uppercase tracking-wider">{t.planner.summary}</h4>
                  <p className="text-neutral-700 dark:text-neutral-300 leading-relaxed text-lg">{result.summary}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="bg-neutral-50 dark:bg-neutral-900/30 p-6 border border-neutral-100 dark:border-neutral-800">
                        <h4 className="text-neutral-400 dark:text-neutral-500 text-xs font-mono mb-4 uppercase tracking-wider">{t.planner.stack}</h4>
                        <div className="flex flex-wrap gap-2">
                            {result.technologies.map((tech, i) => (
                            <span key={i} className="bg-white dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 px-3 py-1 text-sm font-medium border border-neutral-200 dark:border-neutral-700">
                                {tech}
                            </span>
                            ))}
                        </div>
                    </div>
                    
                    <div className="bg-neutral-50 dark:bg-neutral-900/30 p-6 border border-neutral-100 dark:border-neutral-800">
                        <h4 className="text-neutral-400 dark:text-neutral-500 text-xs font-mono mb-4 uppercase tracking-wider">{t.planner.timeline}</h4>
                        <p className="text-3xl font-bold text-neutral-900 dark:text-white mb-1">{result.estimatedTimeline}</p>
                        <p className="text-neutral-500 text-xs">{t.planner.estimation}</p>
                    </div>
                </div>

                <div>
                  <h4 className="text-neutral-400 dark:text-neutral-500 text-xs font-mono mb-4 uppercase tracking-wider">{t.planner.features}</h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {result.keyFeatures.map((feature, i) => (
                      <li key={i} className="flex items-start gap-3 text-neutral-700 dark:text-neutral-300">
                        <CheckCircle2 size={18} className="text-orange-500 shrink-0 mt-1" />
                        <span className="leading-snug">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="pt-8 border-t border-neutral-100 dark:border-neutral-900 flex justify-center">
                    <a 
                        href={getWhatsAppUrl()}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-neutral-900 dark:bg-white hover:bg-orange-500 dark:hover:bg-orange-500 hover:text-white text-white dark:text-black px-10 py-4 font-bold transition-colors w-full md:w-auto flex items-center justify-center gap-2 z-20 cursor-pointer rounded-sm shadow-lg dark:shadow-none"
                    >
                        <MessageCircle size={20} />
                        {t.planner.whatsappBtn}
                    </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default AIPlanner;
