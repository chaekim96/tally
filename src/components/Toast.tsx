import { TriangleAlert, X } from 'lucide-react';

export interface ToastMsg { kind: 'info' | 'warn'; text: string }

/**
 * A banner that stays until dismissed. Timed auto-dismissal is hard on people
 * who need longer to read (accessibility.md › Cognitive).
 */
export default function Toast({ msg, onDone }: { msg: ToastMsg | null; onDone: () => void }) {
  if (!msg) return null;
  return (
    <div className="fixed bottom-5 inset-x-4 z-50 flex justify-center pointer-events-none safe-pb">
      <div role="status" aria-live="polite" className="sky-toast pointer-events-auto sheet-in">
        {msg.kind === 'warn' && <TriangleAlert className="w-[18px] h-[18px] text-warn shrink-0" aria-hidden />}
        <span className="flex-1 py-1.5">{msg.text}</span>
        <button onClick={onDone} aria-label="Dismiss" className="tap sky-btn sky-btn--quiet sky-btn--sm sky-btn--icon shrink-0">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
