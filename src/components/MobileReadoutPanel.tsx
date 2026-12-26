import React from 'react';

export interface MobileReadoutItem {
  label: string;
  value: string;
  tone?: 'amber' | 'sky' | 'emerald' | 'rose' | 'slate';
  color?: string;
}

interface MobileReadoutPanelProps {
  title: string;
  status?: {
    text: string;
    tone: 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';
  };
  statusText?: string;
  statusColor?: string;
  items: MobileReadoutItem[];
  note?: string;
  hint?: string;
  hintHighlight?: boolean;
}

const VALUE_TONE_CLASS: Record<NonNullable<MobileReadoutItem['tone']>, string> = {
  amber: 'text-amber-300',
  sky: 'text-sky-300',
  emerald: 'text-emerald-300',
  rose: 'text-rose-300',
  slate: 'text-slate-100',
};

const HEX_COLOR_CLASS: Record<string, string> = {
  '#fbbf24': 'text-amber-400',
  '#fde68a': 'text-amber-200',
  '#fb923c': 'text-orange-400',
  '#38bdf8': 'text-sky-400',
  '#7dd3fc': 'text-sky-300',
  '#bae6fd': 'text-sky-200',
  '#34d399': 'text-emerald-400',
  '#6ee7b7': 'text-emerald-300',
  '#a7f3d0': 'text-emerald-200',
  '#fb7185': 'text-rose-400',
  '#fca5a5': 'text-red-300',
  '#a5b4fc': 'text-indigo-300',
  '#e2e8f0': 'text-slate-200',
  '#cbd5e1': 'text-slate-300',
  '#94a3b8': 'text-slate-400',
  '#64748b': 'text-slate-500',
};

const STATUS_TONE_CLASS: Record<
  NonNullable<MobileReadoutPanelProps['status']>['tone'],
  string
> = {
  emerald: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-300',
  amber: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  rose: 'border-rose-500/40 bg-rose-950/50 text-rose-300',
  sky: 'border-sky-500/40 bg-sky-950/50 text-sky-300',
  slate: 'border-slate-700 bg-slate-900/80 text-slate-300',
};

function resolveStatusToneFromColor(
  color?: string
): NonNullable<MobileReadoutPanelProps['status']>['tone'] {
  if (!color) return 'slate';
  const c = color.toLowerCase();
  if (c === 'emerald' || c === '#34d399' || c === '#6ee7b7' || c === '#10b981' || c === '#a7f3d0') {
    return 'emerald';
  }
  if (c === 'amber' || c === '#fbbf24' || c === '#fde68a' || c === '#f59e0b' || c === '#fb923c') {
    return 'amber';
  }
  if (c === 'rose' || c === '#fb7185' || c === '#fca5a5' || c === '#f43f5e' || c === '#ef4444') {
    return 'rose';
  }
  if (c === 'sky' || c === '#38bdf8' || c === '#7dd3fc' || c === '#a5b4fc' || c === '#bae6fd') {
    return 'sky';
  }
  return 'slate';
}

function resolveItemValueClass(item: MobileReadoutItem): string {
  if (item.color) {
    const mapped = HEX_COLOR_CLASS[item.color.toLowerCase()];
    if (mapped) return mapped;
  }
  return VALUE_TONE_CLASS[item.tone ?? 'slate'];
}

/**
 * Compact 2-column live readout panel rendered below the full-width apparatus diagram
 * exclusively on phone viewports (< 768px), so the apparatus scene uses 100% of phone width.
 */
export const MobileReadoutPanel: React.FC<MobileReadoutPanelProps> = ({
  title,
  status,
  statusText,
  statusColor,
  items,
  note,
  hint,
  hintHighlight,
}) => {
  const resolvedStatus =
    status ??
    (statusText
      ? { text: statusText, tone: resolveStatusToneFromColor(statusColor) }
      : undefined);
  const resolvedNote = note ?? hint;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0d1526] p-3 space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
          {title}
        </span>
        {resolvedStatus && (
          <span
            className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${STATUS_TONE_CLASS[resolvedStatus.tone]}`}
          >
            {resolvedStatus.text}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        {items.map((item) => (
          <div
            key={item.label}
            className="rounded-lg border border-slate-800/90 bg-slate-900/80 px-2.5 py-1.5 min-w-0"
          >
            <div className="text-[11px] text-slate-400 truncate">{item.label}</div>
            <div
              className={`text-xs font-mono font-semibold tabular-nums leading-tight break-words ${resolveItemValueClass(item)}`}
            >
              {item.value}
            </div>
          </div>
        ))}
      </div>

      {resolvedNote && (
        <p
          className={`text-[11px] font-mono leading-snug ${
            hintHighlight ? 'text-emerald-300 font-semibold' : 'text-slate-400'
          }`}
        >
          {resolvedNote}
        </p>
      )}
    </div>
  );
};
