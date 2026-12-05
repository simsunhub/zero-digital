import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Loader2, ArrowRight, Check, RotateCcw } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { generateProjectBrief } from '../services/geminiService';
import { AIProjectBrief, InquiryContext, RouteView } from '../types';

interface ProductLabProps {
  onAttachContext: (ctx: InquiryContext) => void;
  onNavigate: (view: RouteView, sectionId?: string) => void;
}

function useTweenNumber(target: number, durationMs = 240): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startVal = currentRef.current;
    if (startVal === target) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startVal + (target - startVal) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, durationMs]);

  return display;
}

const ProductLab: React.FC<ProductLabProps> = ({ onAttachContext, onNavigate }) => {
  const { t, language } = useLanguage();
  const [activeTab, setActiveTab] = useState<'estimator' | 'ai'>('estimator');

  const [productTypeId, setProductTypeId] = useState('saas');
  const [selectedModules, setSelectedModules] = useState<string[]>(['auth', 'ai_mod']);
  const [scaleId, setScaleId] = useState('mvp');

  const [idea, setIdea] = useState('');
  const [selectedPresetIdx, setSelectedPresetIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [brief, setBrief] = useState<AIProjectBrief | null>(null);

  useEffect(() => {
    if (selectedPresetIdx !== null && t.lab.ai.presets[selectedPresetIdx]) {
      setIdea(t.lab.ai.presets[selectedPresetIdx]);
    }
  }, [language, selectedPresetIdx, t.lab.ai.presets]);

  const toggleModule = (id: string) => {
    setSelectedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const estimate = useMemo(() => {
    const typeObj =
      t.lab.estimator.productTypes.find((p) => p.id === productTypeId) ||
      t.lab.estimator.productTypes[0];
    const scaleObj =
      t.lab.estimator.scales.find((s) => s.id === scaleId) || t.lab.estimator.scales[0];

    const modulesList = t.lab.estimator.modules.filter((m) => selectedModules.includes(m.id));
    const modulesUsd = modulesList.reduce((acc, m) => acc + m.usd, 0);
    const modulesWeeks = modulesList.reduce((acc, m) => acc + m.weeks, 0);

    const minUsd = Math.round(((typeObj.baseUsd + modulesUsd) * scaleObj.mult) / 100) * 100;
    const maxUsd = Math.round((minUsd * 1.28) / 100) * 100;

    const minWeeks = Math.max(
      2,
      Math.round(
        (typeObj.baseWeeks + modulesWeeks) *
          (scaleId === 'enterprise' ? 1.3 : scaleId === 'growth' ? 1.15 : 1)
      )
    );
    const maxWeeks = minWeeks + 2;

    const stack = Array.from(
      new Set([
        ...typeObj.stack,
        ...(selectedModules.includes('ai_mod') ? ['Gemini / OpenAI'] : []),
        ...(selectedModules.includes('tg_mini') ? ['Telegram WebApp'] : []),
      ])
    );

    return {
      typeObj,
      scaleObj,
      modulesList,
      minUsd,
      maxUsd,
      minWeeks,
      maxWeeks,
      stack,
    };
  }, [productTypeId, selectedModules, scaleId, t]);

  const animMinUsd = useTweenNumber(estimate.minUsd);
  const animMaxUsd = useTweenNumber(estimate.maxUsd);

  const formatNum = (val: number) => val.toLocaleString('en-US');

  const buildEstimateMessage = () => {
    const mods = estimate.modulesList.map((m) => m.label).join(', ') || 'Core MVP';
    return `Zero Digital — IT Estimate\n• Product: ${estimate.typeObj.label}\n• Scale: ${estimate.scaleObj.label}\n• Modules: ${mods}\n• Budget: $${formatNum(estimate.minUsd)} – $${formatNum(estimate.maxUsd)}\n• Timeline: ${estimate.minWeeks}–${estimate.maxWeeks} ${t.lab.estimator.weeksUnit}`;
  };

  const handleAttachEstimate = () => {
    onAttachContext({
      source: 'estimator',
      label: `${estimate.typeObj.label} · $${formatNum(estimate.minUsd)}–$${formatNum(estimate.maxUsd)}`,
      details: buildEstimateMessage(),
    });
    onNavigate({ page: 'home' }, 'contact');
  };

  const handleGenerateBrief = async () => {
    if (!idea.trim()) return;
    setLoading(true);
    try {
      const res = await generateProjectBrief(idea, language);
      setBrief(res);
    } finally {
      setLoading(false);
    }
  };

  const buildBriefMessage = () => {
    if (!brief) return '';
    return `Zero Digital — Technical Brief\n• Idea: ${idea.trim()}\n• Summary: ${brief.summary}\n• Stack: ${brief.technologies.join(', ')}\n• Timeline: ${brief.estimatedTimeline}${brief.estimatedBudget ? `\n• Budget: ${brief.estimatedBudget}` : ''}`;
  };

  const handleAttachBrief = () => {
    if (!brief) return;
    onAttachContext({
      source: 'ai-brief',
      label: `Brief · ${brief.estimatedTimeline}`,
      details: buildBriefMessage(),
    });
    onNavigate({ page: 'home' }, 'contact');
  };

  const activeScaleObj =
    t.lab.estimator.scales.find((s) => s.id === scaleId) || t.lab.estimator.scales[0];

  return (
    <section id="planner" className="lab-section">
      <div className="wrap">
        <div className="hairline-top" style={{ paddingTop: '56px' }}>
          <div className="lab-header" style={{ borderBottom: 'none', paddingBottom: '40px' }}>
            <h2 className="t2" style={{ whiteSpace: 'pre-line' }}>
              {t.lab.title}
            </h2>

            <div className="lab-tabs-minimal" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'estimator'}
                className={`lab-tab-link ${activeTab === 'estimator' ? 'lab-tab-link--active' : ''}`}
                onClick={() => setActiveTab('estimator')}
              >
                {t.lab.tabs.estimator}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'ai'}
                className={`lab-tab-link ${activeTab === 'ai' ? 'lab-tab-link--active' : ''}`}
                onClick={() => setActiveTab('ai')}
              >
                {t.lab.tabs.aiBrief}
              </button>
            </div>
          </div>

          {activeTab === 'estimator' ? (
            <div className="estimator-grid" style={{ paddingTop: 0, alignItems: 'start' }}>
              {/* Left: Calm, airy configuration without price/line clutter */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '36px' }}>
                <div>
                  <div className="t19 op-4" style={{ marginBottom: '14px' }}>
                    {t.lab.estimator.step1.replace(/^01 · /, '')}
                  </div>
                  <div className="quiet-options">
                    {t.lab.estimator.productTypes.map((item) => {
                      const active = productTypeId === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={active}
                          className={`quiet-option ${active ? 'quiet-option--active' : ''}`}
                          onClick={() => setProductTypeId(item.id)}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="t19 op-4" style={{ marginBottom: '14px' }}>
                    {t.lab.estimator.step2.replace(/^02 · /, '')}
                  </div>
                  <div className="quiet-options">
                    {t.lab.estimator.modules.map((mod) => {
                      const active = selectedModules.includes(mod.id);
                      return (
                        <button
                          key={mod.id}
                          type="button"
                          aria-pressed={active}
                          className={`quiet-option ${active ? 'quiet-option--active' : ''}`}
                          onClick={() => toggleModule(mod.id)}
                        >
                          {active && <Check size={14} strokeWidth={2} />}
                          <span>{mod.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="t19 op-4" style={{ marginBottom: '14px' }}>
                    {t.lab.estimator.step3.replace(/^03 · /, '')}
                  </div>
                  <div className="quiet-options">
                    {t.lab.estimator.scales.map((scale) => {
                      const active = scaleId === scale.id;
                      return (
                        <button
                          key={scale.id}
                          type="button"
                          aria-pressed={active}
                          className={`quiet-option ${active ? 'quiet-option--active' : ''}`}
                          onClick={() => setScaleId(scale.id)}
                        >
                          {scale.label.split(' · ')[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Right: Clean, quiet summary card with generous negative space */}
              <div className="estimate-summary">
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div>
                    <div className="t19 op-4">{t.lab.estimator.budgetLabel}</div>
                    <div className="t2 num" style={{ marginTop: '8px' }}>
                      ${formatNum(animMinUsd)} – ${formatNum(animMaxUsd)}
                    </div>
                    <div className="t14 op-5 num" style={{ marginTop: '6px' }}>
                      {estimate.minWeeks}–{estimate.maxWeeks} {t.lab.estimator.weeksUnit} · {activeScaleObj.label.split(' · ')[0]}
                    </div>
                  </div>

                  <div className="t19 op-4" style={{ paddingTop: '16px', borderTop: '1px solid var(--c-hairline)' }}>
                    {estimate.stack.join(' · ')}
                  </div>
                </div>

                <button
                  type="button"
                  className="btn-pill btn-pill--solid"
                  style={{ width: '100%' }}
                  onClick={handleAttachEstimate}
                >
                  <span>{t.lab.estimator.transferBtn}</span>
                  <ArrowRight size={16} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth: '720px' }}>
              {!brief ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div className="quiet-options">
                    {t.lab.ai.presets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        className={`quiet-option ${selectedPresetIdx === idx || idea === preset ? 'quiet-option--active' : ''}`}
                        onClick={() => {
                          setSelectedPresetIdx(idx);
                          setIdea(preset);
                        }}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <textarea
                    rows={4}
                    value={idea}
                    onChange={(e) => {
                      setSelectedPresetIdx(null);
                      setIdea(e.target.value);
                    }}
                    placeholder={t.lab.ai.placeholder}
                    style={{
                      width: '100%',
                      borderRadius: 'var(--r-control)',
                      background: 'var(--c-card)',
                      border: 'none',
                      padding: '16px',
                      fontSize: '15px',
                      lineHeight: 1.5,
                      color: 'var(--c-text-1)',
                      resize: 'vertical',
                    }}
                  />

                  <div>
                    <button
                      type="button"
                      className="btn-pill btn-pill--solid"
                      disabled={loading || !idea.trim()}
                      onClick={handleGenerateBrief}
                    >
                      {loading ? (
                        <>
                          <Loader2
                            size={16}
                            strokeWidth={1.5}
                            style={{ animation: 'spin 1s linear infinite' }}
                          />
                          <span>{t.lab.ai.btnGenerating}</span>
                        </>
                      ) : (
                        <>
                          <span>{t.lab.ai.btnGenerate}</span>
                          <ArrowRight size={16} strokeWidth={1.5} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div style={{ maxWidth: '840px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '16px',
                      flexWrap: 'wrap',
                      paddingBottom: '16px',
                      borderBottom: '1px solid var(--c-hairline)',
                    }}
                  >
                    <h3 className="t24">{t.lab.ai.resultTitle}</h3>
                    <button
                      type="button"
                      className="link-underline op-5"
                      onClick={() => {
                        setBrief(null);
                        setIdea('');
                      }}
                    >
                      <RotateCcw size={16} strokeWidth={1.5} />
                      <span>{t.lab.ai.restart}</span>
                    </button>
                  </div>

                  <div>
                    <div className="t21 op-4" style={{ marginBottom: '8px' }}>
                      {t.lab.ai.summary}
                    </div>
                    <p className="t10 op-7" style={{ margin: 0 }}>
                      {brief.summary}
                    </p>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                      gap: '24px',
                      padding: '20px 0',
                      borderTop: '1px solid var(--c-hairline)',
                      borderBottom: '1px solid var(--c-hairline)',
                    }}
                  >
                    <div>
                      <div className="t21 op-4" style={{ marginBottom: '8px' }}>
                        {t.lab.ai.timeline}
                      </div>
                      <div className="t4 num">{brief.estimatedTimeline}</div>
                      {brief.estimatedBudget && (
                        <div className="t14 op-5 num" style={{ marginTop: '4px' }}>
                          {brief.estimatedBudget}
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="t21 op-4" style={{ marginBottom: '8px' }}>
                        {t.lab.ai.stack}
                      </div>
                      <div className="t14 op-7">{brief.technologies.join(' · ')}</div>
                    </div>
                  </div>

                  <div>
                    <div className="t21 op-4" style={{ marginBottom: '12px' }}>
                      {t.lab.ai.features}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      {brief.keyFeatures.map((feat, idx) => (
                        <div
                          key={feat}
                          className="t14 op-7"
                          style={{
                            display: 'flex',
                            gap: '12px',
                            padding: '12px 0',
                            borderBottom: '1px solid var(--c-hairline)',
                          }}
                        >
                          <span className="t21 op-4">0{idx + 1}</span>
                          <span>{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn-pill btn-pill--solid"
                      onClick={handleAttachBrief}
                    >
                      <span>{t.lab.ai.transferBtn}</span>
                      <ArrowRight size={16} strokeWidth={1.5} />
                    </button>
                    <a
                      href={`https://wa.me/905015515482?text=${encodeURIComponent(buildBriefMessage())}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="link-underline op-5"
                    >
                      {t.lab.ai.whatsappBtn}
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ProductLab;
