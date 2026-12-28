import { Minus, Plus } from 'lucide-react';

/** Sky switch, used only in a list row. The button is larger than the track, so the target stays. */
export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="shrink-0 w-[51px] h-[31px] grid place-items-center rounded-full"
    >
      <span aria-hidden className={`block w-10 h-6 rounded-full border-[1.5px] transition-colors duration-200 ${checked ? 'bg-fill border-fill' : 'bg-field border-line-strong'}`}>
        <span className={`block w-4 h-4 mt-[2.5px] ml-[2.5px] rounded-full transition-[translate,background-color] duration-300 ${checked ? 'translate-x-4 bg-on-fill' : 'bg-line-strong'}`} />
      </span>
    </button>
  );
}

/**
 * Stepper with its value shown beside it (steppers.md). Shift-click moves in
 * larger steps for a wide range.
 */
export function Stepper({
  value, onChange, min, max, step, bigStep, label, format,
}: {
  value: number; onChange: (v: number) => void; min: number; max: number; step: number; bigStep: number;
  label: string; format: (v: number) => string;
}) {
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const nudge = (dir: 1 | -1, e: React.MouseEvent) => onChange(clamp(value + dir * (e.shiftKey ? bigStep : step)));
  return (
    <div role="group" aria-label={label} className="flex items-center gap-3">
      <output aria-live="polite" className="font-mono text-[13px] text-ink2 min-w-[4ch] text-right whitespace-nowrap">{format(value)}</output>
      <div className="flex items-center h-[34px] rounded-full border border-line-strong bg-field">
        <button
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={(e) => nudge(-1, e)}
          className="tap w-11 h-8 grid place-items-center rounded-l-full hover:bg-wash disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span aria-hidden className="w-px h-4 bg-line" />
        <button
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={(e) => nudge(1, e)}
          className="tap w-11 h-8 grid place-items-center rounded-r-full hover:bg-wash disabled:opacity-35 disabled:hover:bg-transparent"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

/** A quiet icon button: toolbars and rows. */
export function ToolButton({ label, onClick, active, children }: { label: string; onClick: () => void; active?: boolean; children: React.ReactNode }) {
  return (
    <button
      aria-label={label}
      title={label}
      aria-pressed={active}
      onClick={onClick}
      className={`tap sky-btn sky-btn--quiet sky-btn--sm sky-btn--icon ${active ? 'bg-wash text-accent' : ''}`}
    >
      {children}
    </button>
  );
}
