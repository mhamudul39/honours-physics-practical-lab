import React, { useState } from 'react';
import { BookOpen, ChevronDown, Eye } from 'lucide-react';
import { GUIDE_TEXTS, InstrumentGuideItem, toBanglaDigits } from '../data/learningGuides';
import { MobileCollapsibleSection } from './MobileCollapsibleSection';

interface InstrumentGuideSectionProps {
  instruments: InstrumentGuideItem[];
  activePartKey: string | null;
  onSelectPart: (partKey: string | null) => void;
}

export const InstrumentGuideSection: React.FC<InstrumentGuideSectionProps> = ({
  instruments,
  activePartKey,
  onSelectPart,
}) => {
  const [openId, setOpenId] = useState<string | null>(null);

  if (instruments.length === 0) return null;

  const handleToggle = (item: InstrumentGuideItem) => {
    const nextOpenId = openId === item.id ? null : item.id;
    setOpenId(nextOpenId);
    onSelectPart(nextOpenId ? item.partKey : null);
  };

  const handleJumpToApparatus = (partKey: string) => {
    onSelectPart(partKey);
    document.getElementById('apparatus')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <MobileCollapsibleSection
      id="instrument-guide"
      testId="instrument-guide-section"
      heading={GUIDE_TEXTS.instrumentHeading}
      icon={<BookOpen className="w-4 h-4 md:w-5 md:h-5 text-amber-400 shrink-0" aria-hidden="true" />}
      countLabel={toBanglaDigits(instruments.length)}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {instruments.map((item) => {
          const isOpen = openId === item.id;
          const isHighlighted = activePartKey === item.partKey;

          return (
            <div
              key={item.id}
              data-testid={`instrument-card-${item.id}`}
              className={`rounded-xl border transition-colors bg-[#111827] overflow-hidden ${
                isOpen
                  ? 'md:col-span-2 border-amber-500/60'
                  : isHighlighted
                  ? 'border-amber-500/45'
                  : 'border-slate-800 hover:border-slate-700'
              }`}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`instrument-panel-${item.id}`}
                data-testid={`instrument-toggle-${item.id}`}
                onClick={() => handleToggle(item)}
                className="w-full min-h-[48px] px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-slate-800/35 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-[15px] sm:text-base font-semibold text-slate-100 leading-snug">
                    {item.banglaName}
                  </div>
                  <div className="text-xs font-mono text-slate-400 truncate">
                    {item.englishName}
                  </div>
                </div>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-amber-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {isOpen && (
                <div
                  id={`instrument-panel-${item.id}`}
                  data-testid={`instrument-panel-${item.id}`}
                  className="px-4 pb-4 pt-3 border-t border-slate-800 space-y-4 bg-[#0d1424]/70"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="rounded-lg border border-slate-800/90 bg-[#0b1120] p-3.5 space-y-1">
                      <h3 className="text-xs font-semibold text-amber-300">
                        {GUIDE_TEXTS.whatItDoes}
                      </h3>
                      <p className="text-[15px] md:text-sm text-slate-200 leading-relaxed">
                        {item.whatItDoes}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-800/90 bg-[#0b1120] p-3.5 space-y-1">
                      <h3 className="text-xs font-semibold text-sky-300">
                        {GUIDE_TEXTS.howToUse}
                      </h3>
                      <p className="text-[15px] md:text-sm text-slate-200 leading-relaxed">
                        {item.howToUse}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-800/90 bg-[#0b1120] p-3.5 space-y-1">
                      <h3 className="text-xs font-semibold text-rose-300">
                        {GUIDE_TEXTS.commonMistakes}
                      </h3>
                      <p className="text-[15px] md:text-sm text-slate-200 leading-relaxed">
                        {item.commonMistakes}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-800/90 bg-[#0b1120] p-3.5 space-y-1">
                      <h3 className="text-xs font-semibold text-emerald-300">
                        {GUIDE_TEXTS.beforeStarting}
                      </h3>
                      <p className="text-[15px] md:text-sm text-slate-200 leading-relaxed">
                        {item.beforeStarting}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleJumpToApparatus(item.partKey)}
                      className="inline-flex items-center gap-1.5 min-h-[44px] md:min-h-0 px-3.5 py-2 md:py-1.5 text-xs font-medium rounded-lg border border-amber-500/45 text-amber-300 hover:bg-amber-500/10 transition-colors cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Apparatus</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </MobileCollapsibleSection>
  );
};
