import { useRef } from 'react';
import { useModal } from '../../lib/useModal';

interface Props {
  title: string;
  message?: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Sky dialog for one decision: a short title, an optional message, and two
 * buttons. Cancel gets initial focus so a destructive action is never the
 * default (pull-down-buttons.md › confirm destructive intent).
 */
export default function Alert({ title, message, confirmLabel, destructive, onConfirm, onCancel }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);
  const ref = useModal<HTMLDivElement>(onCancel, () => cancelRef.current);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-scrim fade-in p-4" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="alert-title"
        aria-describedby={message ? 'alert-message' : undefined}
        tabIndex={-1}
        className="sky-dialog flex flex-col gap-3.5 max-w-[420px] sheet-in outline-none"
      >
        <h2 id="alert-title" className="sky-title break-words">{title}</h2>
        {message && <p id="alert-message" className="sky-meta">{message}</p>}
        <div className="sky-btns justify-end mt-2">
          <button ref={cancelRef} onClick={onCancel} className="sky-btn sky-btn--quiet">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`sky-btn ${destructive ? 'sky-btn--danger' : ''}`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
