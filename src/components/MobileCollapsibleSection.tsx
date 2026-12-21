import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface MobileCollapsibleSectionProps {
  id: string;
  heading: React.ReactNode;
  icon?: React.ReactNode;
  countLabel?: string;
  testId?: string;
  /** Render the desktop wrapper with card chrome (used by Viva) */
  cardOnDesktop?: boolean;
  children: React.ReactNode;
}

/**
 * Standing-template responsive section wrapper:
 * - Desktop (md+): renders heading + content always visible, unchanged.
 * - Mobile (< md): renders a compact >=44px accordion toggle, closed by default.
 */
export const MobileCollapsibleSection: React.FC<MobileCollapsibleSectionProps> = ({
  id,
  heading,
  icon,
  countLabel,
  testId,
  cardOnDesktop = false,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <section
      id={id}
      data-testid={testId}
      className={`scroll-mt-20 ${
        cardOnDesktop
          ? 'rounded-xl border border-slate-800 bg-[#111827] overflow-hidden'
          : 'md:space-y-3'
      }`}
    >
      {/* Mobile accordion trigger (< md), closed by default */}
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={`${id}-mobile-body`}
        data-testid={`mobile-accordion-${id}`}
        onClick={() => setMobileOpen((prev) => !prev)}
        className={`md:hidden w-full min-h-[44px] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
          cardOnDesktop
            ? 'hover:bg-slate-800/35'
            : 'rounded-xl border border-slate-800 bg-[#111827] hover:border-slate-700'
        }`}
      >
        <span className="flex items-center gap-2 min-w-0">
          {icon}
          <span className="text-[15px] font-semibold text-slate-100 truncate">
            {heading}
          </span>
          {countLabel && (
            <span className="text-xs font-mono text-slate-400 shrink-0 tabular-nums">
              ({countLabel})
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-amber-400 shrink-0 transition-transform duration-200 ${
            mobileOpen ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Desktop always-visible heading (md+) */}
      <div
        className={`hidden md:flex items-center gap-2 ${
          cardOnDesktop ? 'px-5 py-4 border-b border-slate-800' : ''
        }`}
      >
        {icon}
        <h2
          className={`font-semibold text-slate-100 ${
            cardOnDesktop ? 'text-lg' : 'text-lg sm:text-xl'
          }`}
        >
          {heading}
        </h2>
      </div>

      {/* Body: toggled on mobile, always visible on desktop */}
      <div
        id={`${id}-mobile-body`}
        className={`${
          mobileOpen ? 'block' : 'hidden'
        } md:block ${cardOnDesktop ? '' : 'mt-2.5 md:mt-0'}`}
      >
        {children}
      </div>
    </section>
  );
};
