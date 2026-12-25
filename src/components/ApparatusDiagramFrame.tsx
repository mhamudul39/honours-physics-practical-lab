import React from 'react';

interface ApparatusDiagramFrameProps {
  title: string;
  testIdPrefix: string;
  children: React.ReactNode;
}

/**
 * Full-width apparatus diagram frame.
 * Bleeds edge-to-edge across the phone viewport (cancelling main's px-3 padding)
 * and fills 100% of the content column on desktop with zero outer margins or padding.
 */
export const ApparatusDiagramFrame: React.FC<ApparatusDiagramFrameProps> = ({
  title,
  testIdPrefix,
  children,
}) => {
  return (
    <div
      data-testid={`${testIdPrefix}-frame`}
      aria-label={title}
      className="apparatus-diagram-frame -mx-3 w-[calc(100%+1.5rem)] sm:mx-0 sm:w-full rounded-none sm:rounded-xl border-y border-x-0 sm:border border-slate-800 bg-[#0b1120] p-0 overflow-hidden"
    >
      {children}
    </div>
  );
};
