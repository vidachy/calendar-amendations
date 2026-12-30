import React from 'react';
import { IconAlert, IconClose } from '../calendar/icons';

interface ConfirmDialogProps {
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  secondaryActionLabel?: string;
  onSecondaryAction?: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Accessible in-page confirmation modal (never uses window.confirm / window.alert).
 */
export const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
  title,
  body,
  confirmLabel,
  cancelLabel,
  danger = true,
  secondaryActionLabel,
  onSecondaryAction,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-[70] flex items-center justify-center p-4 mc-animate-fade"
    style={{ backgroundColor: 'rgba(21, 63, 61, 0.48)' }}
    onClick={onCancel}
  >
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => e.stopPropagation()}
      className="w-full max-w-md rounded-2xl border mc-hairline p-5 flex flex-col gap-4 mc-animate-sheet"
      style={{ backgroundColor: 'var(--mc-ivory)' }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {danger && (
            <span className="shrink-0 mt-0.5" style={{ color: 'var(--mc-danger)' }}>
              <IconAlert size={19} />
            </span>
          )}
          <h2 className="mc-serif text-lg font-semibold leading-snug" style={{ color: 'var(--mc-ink)' }}>
            {title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="mc-interactive min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFE9DC]"
          style={{ color: 'var(--mc-ink)' }}
          aria-label={cancelLabel}
        >
          <IconClose size={18} />
        </button>
      </div>

      <p className="text-sm leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
        {body}
      </p>

      <div className="flex flex-wrap justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold border mc-hairline"
          style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
        >
          {cancelLabel}
        </button>
        {secondaryActionLabel && onSecondaryAction && (
          <button
            type="button"
            onClick={onSecondaryAction}
            className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            {secondaryActionLabel}
          </button>
        )}
        <button
          type="button"
          onClick={onConfirm}
          className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold"
          style={{
            backgroundColor: danger ? 'var(--mc-danger)' : 'var(--mc-teal)',
            color: '#FFFDF8',
          }}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  </div>
);
