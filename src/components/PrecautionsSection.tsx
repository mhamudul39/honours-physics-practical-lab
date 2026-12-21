import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { STANDING_TEXTS } from '../data/experimentsContent';
import { toBanglaDigits } from '../data/learningGuides';
import { MobileCollapsibleSection } from './MobileCollapsibleSection';

interface PrecautionsSectionProps {
  items: string[];
  heading?: string;
}

export const PrecautionsSection: React.FC<PrecautionsSectionProps> = ({
  items,
  heading = STANDING_TEXTS.precautionsHeading,
}) => {
  return (
    <MobileCollapsibleSection
      id="precautions"
      heading={heading}
      icon={<ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />}
      countLabel={toBanglaDigits(items.length)}
    >
      <div
        className="rounded-xl border border-slate-800 bg-[#111827] p-4 md:p-5"
        data-testid="precautions-section"
      >
        <ol className="space-y-2.5 text-[15px] md:text-sm leading-relaxed text-slate-200">
          {items.map((item, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/15 text-emerald-300 font-mono text-xs font-semibold shrink-0">
                {idx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      </div>
    </MobileCollapsibleSection>
  );
};
