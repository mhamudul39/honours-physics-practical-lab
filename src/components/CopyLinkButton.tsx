import React, { useEffect, useRef, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import { SHARE_TEXTS } from '../data/experimentsContent';
import {
  buildExperimentShareUrl,
  copyTextToClipboard,
} from '../utils/shareLink';

interface CopyLinkButtonProps {
  experimentId: string;
  variant?: 'card' | 'header';
  className?: string;
}

export const CopyLinkButton: React.FC<CopyLinkButtonProps> = ({
  experimentId,
  variant = 'header',
  className = '',
}) => {
  const [copied, setCopied] = useState<boolean>(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = async () => {
    const url = buildExperimentShareUrl(
      window.location.origin,
      window.location.pathname,
      experimentId
    );
    await copyTextToClipboard(url);
    setCopied(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopied(false);
    }, 2400);
  };

  const baseStyles =
    variant === 'card'
      ? 'inline-flex items-center justify-center gap-1.5 min-h-[44px] md:min-h-0 px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0'
      : 'inline-flex items-center justify-center gap-1.5 min-h-[40px] md:min-h-0 px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0';

  const toneStyles = copied
    ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
    : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-amber-500/50 hover:text-amber-200';

  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleCopy}
        data-testid={`copy-link-${experimentId}`}
        aria-label={copied ? SHARE_TEXTS.linkCopied : SHARE_TEXTS.copyLink}
        className={`${baseStyles} ${toneStyles}`}
      >
        {copied ? (
          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        )}
        <span className={variant === 'header' ? 'hidden sm:inline' : ''}>
          {copied ? SHARE_TEXTS.linkCopied : SHARE_TEXTS.copyLink}
        </span>
      </button>

      {copied && variant === 'header' && (
        <span
          role="status"
          aria-live="polite"
          data-testid="copy-link-toast"
          className="sm:hidden fixed bottom-32 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-lg bg-emerald-600 text-white text-xs font-medium shadow-lg whitespace-nowrap"
        >
          {SHARE_TEXTS.linkCopied}
        </span>
      )}
    </div>
  );
};
