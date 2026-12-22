import React from 'react';
import { HardDrive } from 'lucide-react';

export const LOCAL_SAVE_NOTE_TEXT = 'Readings are saved in this browser';

interface LocalSaveNoteProps {
  className?: string;
}

/**
 * Small persistence indicator shown near every experiment's data table.
 */
export const LocalSaveNote: React.FC<LocalSaveNoteProps> = ({ className = '' }) => {
  return (
    <p
      data-testid="local-save-note"
      className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400 leading-snug ${className}`}
    >
      <HardDrive className="w-3.5 h-3.5 text-emerald-400/80 shrink-0" aria-hidden="true" />
      <span>{LOCAL_SAVE_NOTE_TEXT}</span>
    </p>
  );
};
