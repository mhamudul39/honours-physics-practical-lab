import React from 'react';
import { Info } from 'lucide-react';

interface NoiseNoticeProps {
  /** e.g. "±0.2 cm", "±0.1 s", "±1%" */
  toleranceText: string;
}

export const NoiseNotice: React.FC<NoiseNoticeProps> = ({ toleranceText }) => (
  <p
    data-testid="noise-notice"
    className="flex items-start gap-2 rounded-lg border border-slate-800/90 bg-[#0d1424] px-3 py-2 text-xs text-slate-400 leading-relaxed"
  >
    <Info className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" aria-hidden="true" />
    <span>
      Small realistic measurement noise ({toleranceText}) is added, just like in a real physics lab.
    </span>
  </p>
);
