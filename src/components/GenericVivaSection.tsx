import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { VivaItem } from '../data/experimentsContent';
import { toBanglaDigits } from '../data/learningGuides';
import { MobileCollapsibleSection } from './MobileCollapsibleSection';

interface GenericVivaSectionProps {
  heading: string;
  questions: VivaItem[];
}

export const GenericVivaSection: React.FC<GenericVivaSectionProps> = ({
  heading,
  questions,
}) => {
  const [openIds, setOpenIds] = useState<number[]>([]);

  const toggleItem = (id: number) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <MobileCollapsibleSection
      id="viva"
      heading={heading}
      icon={<HelpCircle className="w-4 h-4 text-amber-400 shrink-0 md:hidden" aria-hidden="true" />}
      countLabel={toBanglaDigits(questions.length)}
      cardOnDesktop
    >
      <div className="divide-y divide-slate-800/80 border-t border-slate-800 md:border-t-0">
        {questions.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
                className="w-full min-h-[48px] flex items-center justify-between gap-3 md:gap-4 px-4 md:px-5 py-3.5 md:py-4 text-left hover:bg-slate-800/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-slate-800/50"
              >
                <span className="flex items-start gap-2.5 md:gap-3 text-[15px] leading-relaxed text-slate-100">
                  <span className="font-mono text-xs font-semibold text-amber-400 pt-1 shrink-0 tabular-nums">
                    {String(item.id).padStart(2, '0')}.
                  </span>
                  <span>{item.question}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180 text-amber-400' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <div className="px-4 md:px-5 pb-4 pl-10 md:pl-12 text-[15px] leading-relaxed text-slate-300 bg-[#0d1424]/70 border-t border-slate-800/50 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </MobileCollapsibleSection>
  );
};
