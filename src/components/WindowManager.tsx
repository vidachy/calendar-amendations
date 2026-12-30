import React from 'react';
import { IconClose, IconMinimize, IconRestore } from '../calendar/icons';

export type WindowId =
  | 'create-event'
  | 'edit-event'
  | 'create-calendar'
  | 'manage-calendars'
  | 'manage-scenarios'
  | 'access'
  | 'notifications'
  | 'language'
  | 'timezones'
  | 'meeting-planner'
  | 'event-drawer';

export interface MinimizedWindowEntry {
  id: WindowId;
  title: string;
}

interface WindowControlButtonsProps {
  onMinimize?: () => void;
  onClose: () => void;
  minimizeLabel?: string;
  closeLabel: string;
}

/**
 * Consistent upper-right window controls (− beside ×) across LTR and RTL layouts.
 */
export const WindowControlButtons: React.FC<WindowControlButtonsProps> = ({
  onMinimize,
  onClose,
  minimizeLabel = 'Minimise',
  closeLabel,
}) => (
  <div className="mc-window-controls" dir="ltr">
    {onMinimize && (
      <button
        type="button"
        onClick={onMinimize}
        className="mc-interactive min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFE9DC]"
        style={{ color: 'var(--mc-ink-muted)' }}
        aria-label={minimizeLabel}
        title={minimizeLabel}
      >
        <IconMinimize size={18} />
      </button>
    )}
    <button
      type="button"
      onClick={onClose}
      className="mc-interactive min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFE9DC]"
      style={{ color: 'var(--mc-ink)' }}
      aria-label={closeLabel}
      title={closeLabel}
    >
      <IconClose size={19} />
    </button>
  </div>
);

interface MinimizedFloatingBarProps {
  windows: MinimizedWindowEntry[];
  barLabel: string;
  restoreLabel: string;
  closeLabel: string;
  unsavedHint: string;
  onRestore: (id: WindowId) => void;
  onClose: (id: WindowId) => void;
}

export const MinimizedFloatingBar: React.FC<MinimizedFloatingBarProps> = ({
  windows,
  barLabel,
  restoreLabel,
  closeLabel,
  unsavedHint,
  onRestore,
  onClose,
}) => {
  if (windows.length === 0) return null;

  return (
    <nav
      aria-label={barLabel}
      className="fixed bottom-3 inset-x-3 sm:inset-x-auto sm:end-4 sm:start-auto z-[70] max-w-[calc(100vw-1.5rem)]"
    >
      <div
        className="flex items-center gap-1.5 p-1.5 rounded-xl border mc-hairline-strong shadow-lg mc-scroll-x"
        style={{ backgroundColor: 'var(--mc-surface)' }}
      >
        <span
          className="hidden sm:inline text-[11px] font-semibold px-2 shrink-0"
          style={{ color: 'var(--mc-ink-muted)' }}
          title={unsavedHint}
        >
          {barLabel}
        </span>
        {windows.map((win) => (
          <div
            key={win.id}
            className="flex items-center rounded-lg border mc-hairline shrink-0 overflow-hidden"
            style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
          >
            <button
              type="button"
              onClick={() => onRestore(win.id)}
              className="mc-interactive min-h-[38px] px-2.5 flex items-center gap-1.5 text-xs font-semibold hover:bg-[#E7E0D0]"
              style={{ color: 'var(--mc-ink)' }}
              aria-label={`${restoreLabel}: ${win.title}`}
              title={`${restoreLabel} · ${unsavedHint}`}
            >
              <IconRestore size={14} className="shrink-0 opacity-80" />
              <span className="max-w-[140px] truncate">{win.title}</span>
            </button>
            <button
              type="button"
              onClick={() => onClose(win.id)}
              className="mc-interactive min-h-[38px] min-w-[34px] flex items-center justify-center border-s mc-hairline hover:bg-[#FDECEC]"
              style={{ color: 'var(--mc-ink-muted)' }}
              aria-label={`${closeLabel}: ${win.title}`}
              title={closeLabel}
            >
              <IconClose size={14} />
            </button>
          </div>
        ))}
      </div>
    </nav>
  );
};
