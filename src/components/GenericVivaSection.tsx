import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { VivaItem } from '../data/experimentsContent';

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
    <section
      id="viva"
      className="scroll-mt-20 rounded-xl border border-slate-800 bg-[#111827] overflow-hidden"
    >
      <div className="px-5 py-4 border-b border-slate-800">
        <h2 className="text-lg font-semibold text-slate-100">{heading}</h2>
      </div>

      <div className="divide-y divide-slate-800/80">
        {questions.map((item) => {
          const isOpen = openIds.includes(item.id);
          return (
            <div key={item.id}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleItem(item.id)}
                className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-slate-800/35 transition-colors cursor-pointer focus-visible:outline-none focus-visible:bg-slate-800/50"
              >
                <span className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-100">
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
                <div className="px-5 pb-4 pl-12 text-[15px] leading-relaxed text-slate-300 bg-[#0d1424]/70 border-t border-slate-800/50 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
};
