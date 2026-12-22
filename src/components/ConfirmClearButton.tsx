import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';

interface ConfirmClearButtonProps {
  onConfirmClear?: () => void;
  onConfirm?: () => void;
  count?: number;
  label?: string;
}

/**
 * Two-step inline Clear confirmation button (never uses window.confirm).
 */
export const ConfirmClearButton: React.FC<ConfirmClearButtonProps> = ({
  onConfirmClear,
  onConfirm,
  count,
  label = 'Clear',
}) => {
  const [armed, setArmed] = useState(false);

  if (count !== undefined && count <= 0) {
    return null;
  }

  const handleConfirm = () => {
    setArmed(false);
    (onConfirmClear ?? onConfirm)?.();
  };

  const buttonLabel =
    count !== undefined && label === 'Clear' ? `Clear (${count})` : label;

  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        data-testid="clear-readings-btn"
        className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-red-300 rounded-md border border-slate-700 hover:border-red-500/40 transition-colors cursor-pointer whitespace-nowrap shrink-0"
      >
        <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>{buttonLabel}</span>
      </button>
    );
  }

  return (
    <div
      className="inline-flex flex-wrap items-center gap-1.5 rounded-md border border-red-500/40 bg-red-500/10 px-2.5 py-1"
      role="alertdialog"
      aria-label="Clear all readings?"
      data-testid="clear-confirm-box"
    >
      <span className="text-[11px] font-medium text-red-200 whitespace-nowrap">
        Clear all?
      </span>
      <button
        type="button"
        onClick={handleConfirm}
        data-testid="confirm-clear-btn"
        className="px-2.5 py-1 text-[11px] font-semibold rounded bg-red-500 text-white hover:bg-red-400 transition-colors cursor-pointer whitespace-nowrap"
      >
        Confirm
      </button>
      <button
        type="button"
        onClick={() => setArmed(false)}
        data-testid="cancel-clear-btn"
        className="px-2.5 py-1 text-[11px] font-medium rounded border border-slate-600 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
      >
        Cancel
      </button>
    </div>
  );
};
