import React from 'react';

interface MobileStickyBarProps {
  children: React.ReactNode;
}

/**
 * Thumb-reachable bottom control bar shown exclusively on mobile (< md).
 * Hidden on desktop and in print view.
 */
export const MobileStickyBar: React.FC<MobileStickyBarProps> = ({ children }) => {
  return (
    <div
      data-testid="mobile-sticky-bar"
      className="no-print md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-slate-700/90 bg-[#0f172a]/95 backdrop-blur-md px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(0,0,0,0.45)]"
    >
      <div className="max-w-lg mx-auto space-y-2">{children}</div>
    </div>
  );
};
