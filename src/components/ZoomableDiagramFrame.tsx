import React, { useEffect, useState } from 'react';
import { Maximize2, X } from 'lucide-react';

interface ZoomableDiagramFrameProps {
  title: string;
  testIdPrefix: string;
  children: React.ReactNode;
  interactive?: boolean;
}

/**
 * Full-width apparatus diagram frame with tap-to-enlarge lightbox modal.
 * Fills full phone width with minimal outer padding and lets users tap
 * the diagram (or the Enlarge button) to inspect a larger fullscreen view.
 */
export const ZoomableDiagramFrame: React.FC<ZoomableDiagramFrameProps> = ({
  title,
  testIdPrefix,
  children,
  interactive = false,
}) => {
  const [enlarged, setEnlarged] = useState(false);

  useEffect(() => {
    if (!enlarged) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setEnlarged(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [enlarged]);

  return (
    <>
      <div className="w-full rounded-xl border border-slate-800 bg-[#0d1526] p-0.5 sm:p-2 overflow-hidden">
        {interactive ? (
          <div className="w-full">
            <div className="w-full">
              {enlarged ? (
                <div className="min-h-[200px] flex items-center justify-center rounded-lg bg-[#0b1120] text-xs font-mono text-slate-400">
                  Viewing enlarged diagram…
                </div>
              ) : (
                children
              )}
            </div>
            <div className="mt-1 px-2 pb-1 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
              <span>Interactive apparatus · Tap Enlarge for full view</span>
              <button
                type="button"
                onClick={() => setEnlarged(true)}
                aria-label={`Enlarge ${title}`}
                data-testid={`${testIdPrefix}-enlarge-trigger`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 bg-slate-900/90 text-slate-200 hover:border-sky-500/50 hover:text-sky-200 transition-colors cursor-pointer"
              >
                <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Enlarge</span>
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setEnlarged(true)}
            aria-label={`Enlarge ${title}`}
            data-testid={`${testIdPrefix}-enlarge-trigger`}
            className="group relative block w-full text-left rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 cursor-zoom-in"
          >
            <div className="w-full">
              {enlarged ? (
                <div className="min-h-[200px] flex items-center justify-center rounded-lg bg-[#0b1120] text-xs font-mono text-slate-400">
                  Viewing enlarged diagram…
                </div>
              ) : (
                children
              )}
            </div>
            <div className="mt-1 px-2 pb-1 flex items-center justify-between gap-2 text-[11px] font-mono text-slate-400 group-hover:text-sky-300 transition-colors">
              <span>Tap diagram to enlarge</span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-700 bg-slate-900/90 text-slate-300 group-hover:border-sky-500/50 group-hover:text-sky-200">
                <Maximize2 className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>Enlarge</span>
              </span>
            </div>
          </button>
        )}
      </div>

      {enlarged && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Enlarged ${title}`}
          data-testid={`${testIdPrefix}-enlarge-modal`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/92 backdrop-blur-sm p-2 sm:p-6"
          onClick={() => setEnlarged(false)}
        >
          <div
            className="w-full max-w-6xl max-h-[94vh] flex flex-col rounded-xl border border-slate-700 bg-[#0d1526] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-3 sm:px-4 py-2.5 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between gap-2">
              <span className="text-xs sm:text-sm font-semibold text-slate-100 truncate">
                {title} — Enlarged View
              </span>
              <button
                type="button"
                onClick={() => setEnlarged(false)}
                aria-label="Close enlarged diagram"
                data-testid={`${testIdPrefix}-enlarge-close`}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-800 text-xs font-semibold text-slate-200 hover:bg-slate-700 hover:text-white cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>
            <div className="p-2 sm:p-4 overflow-auto flex-1 bg-[#0b1120]">
              <div className="w-full min-w-[680px] sm:min-w-full">{children}</div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
