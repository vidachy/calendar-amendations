import React, { useLayoutEffect, useRef, useState } from 'react';
import { UI_COPY, tText } from '../calendar/i18n';
import {
  CalendarSymbol,
  IconAlert,
  IconLock,
} from '../calendar/icons';
import { WindowControlButtons } from './WindowManager';
import {
  getNotificationsForRole,
  isQuietHoursCurrentlyActive,
} from '../calendar/selectors';
import {
  CalendarState,
  CalendarSymbolId,
  ReminderSettings,
} from '../calendar/types';

export const CALENDAR_PRESETS = [
  { color: '#153F3D', softBg: '#E6ECEB', textColor: '#153F3D', label: { en: 'Ink', de: 'Tinte' } },
  { color: '#00645C', softBg: '#D7EEE3', textColor: '#004E48', label: { en: 'Teal', de: 'Petrol' } },
  { color: '#9C4A1A', softBg: '#FBE9DC', textColor: '#7C3710', label: { en: 'Apricot', de: 'Aprikose' } },
  { color: '#2D536B', softBg: '#E5EEF4', textColor: '#1F3B4D', label: { en: 'Slate', de: 'Schiefer' } },
  { color: '#7D3E52', softBg: '#F5E8EC', textColor: '#5E2B3B', label: { en: 'Berry', de: 'Beere' } },
  { color: '#5C4D7D', softBg: '#EFEBF7', textColor: '#433561', label: { en: 'Plum', de: 'Pflaume' } },
];

export const SYMBOL_OPTIONS: CalendarSymbolId[] = ['lock', 'star', 'sun', 'home', 'leaf', 'people'];

interface ModalShellProps {
  title: string;
  closeLabel: string;
  minimizeLabel?: string;
  isMinimized?: boolean;
  onMinimize?: () => void;
  onClose: () => void;
  wide?: boolean;
  extraWide?: boolean;
  zIndex?: number;
  children: React.ReactNode;
}

export const ModalShell: React.FC<ModalShellProps> = ({
  title,
  closeLabel,
  minimizeLabel = 'Minimise',
  isMinimized = false,
  onMinimize,
  onClose,
  wide = false,
  extraWide = false,
  zIndex = 50,
  children,
}) => {
  const bodyRef = useRef<HTMLDivElement>(null);
  const savedScrollRef = useRef(0);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    if (!isMinimized) {
      el.scrollTop = savedScrollRef.current;
    }
  }, [isMinimized]);

  const handleMinimize = () => {
    if (!onMinimize) return;
    if (bodyRef.current) {
      savedScrollRef.current = bodyRef.current.scrollTop;
    }
    onMinimize();
  };

  const maxW = extraWide ? 'sm:max-w-5xl' : wide ? 'sm:max-w-2xl' : 'sm:max-w-lg';

  return (
    <div
      hidden={isMinimized}
      aria-hidden={isMinimized || undefined}
      className={`fixed inset-0 items-end sm:items-center justify-center p-0 sm:p-4 mc-animate-fade ${
        isMinimized ? 'hidden' : 'flex'
      }`}
      style={{ backgroundColor: 'rgba(21, 63, 61, 0.4)', zIndex }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className={`w-full ${maxW} max-h-[90vh] rounded-t-2xl sm:rounded-2xl border mc-hairline flex flex-col overflow-hidden mc-animate-sheet shadow-xl`}
        style={{ backgroundColor: 'var(--mc-ivory)' }}
      >
        <div
          dir="ltr"
          className="px-4 sm:px-5 py-3 border-b mc-hairline flex items-center justify-between gap-3 shrink-0"
        >
          <h2
            dir="auto"
            className="mc-serif text-lg sm:text-xl font-semibold truncate text-start flex-1 min-w-0"
            style={{ color: 'var(--mc-ink)' }}
          >
            {title}
          </h2>
          <WindowControlButtons
            onMinimize={onMinimize ? handleMinimize : undefined}
            onClose={onClose}
            minimizeLabel={minimizeLabel}
            closeLabel={closeLabel}
          />
        </div>
        <div
          ref={bodyRef}
          onScroll={(e) => {
            if (!isMinimized) savedScrollRef.current = e.currentTarget.scrollTop;
          }}
          className="flex-1 overflow-y-auto p-4 sm:p-5"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export const CreateCalendarModal: React.FC<{
  state: CalendarState;
  isMinimized?: boolean;
  onMinimize?: () => void;
  minimizeLabel?: string;
  zIndex?: number;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    symbol: CalendarSymbolId;
    color: string;
    softBg: string;
    textColor: string;
    isSensitive: boolean;
  }) => void;
}> = ({ state, isMinimized, onMinimize, minimizeLabel, zIndex, onClose, onSubmit }) => {
  const lang = state.language;
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState<CalendarSymbolId>('lock');
  const [presetIdx, setPresetIdx] = useState(0);
  const [isSensitive, setIsSensitive] = useState(true);

  return (
    <ModalShell
      title={tText(UI_COPY.createCalendarTitle, lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      minimizeLabel={minimizeLabel}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      onClose={onClose}
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          const p = CALENDAR_PRESETS[presetIdx];
          onSubmit({
            name,
            symbol,
            color: p.color,
            softBg: p.softBg,
            textColor: p.textColor,
            isSensitive,
          });
          onClose();
        }}
      >
        <label className="flex flex-col gap-1">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.calendarNameLabel, lang)}
          </span>
          <input
            type="text"
            required
            placeholder={lang === 'de' ? 'z. B. Nachbarschaftshilfe' : 'e.g. Support notes'}
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.calendarSymbolLabel, lang)}
          </span>
          <div className="flex flex-wrap gap-2">
            {SYMBOL_OPTIONS.map((sym) => {
              const active = symbol === sym;
              return (
                <button
                  key={sym}
                  type="button"
                  onClick={() => setSymbol(sym)}
                  className="mc-interactive min-h-[44px] min-w-[44px] rounded-lg border flex items-center justify-center"
                  style={{
                    backgroundColor: active ? 'var(--mc-teal)' : 'var(--mc-surface)',
                    color: active ? '#FFFDF8' : 'var(--mc-ink)',
                    borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                  }}
                  aria-label={sym}
                >
                  <CalendarSymbol symbol={sym} size={18} />
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.calendarColorLabel, lang)}
          </span>
          <div className="flex flex-wrap gap-2">
            {CALENDAR_PRESETS.map((p, idx) => {
              const active = presetIdx === idx;
              return (
                <button
                  key={p.color}
                  type="button"
                  onClick={() => setPresetIdx(idx)}
                  className="mc-interactive min-h-[44px] px-3 rounded-lg border text-xs font-semibold flex items-center gap-2"
                  style={{
                    backgroundColor: p.softBg,
                    color: p.textColor,
                    borderColor: active ? p.color : 'transparent',
                    boxShadow: active ? `0 0 0 2px ${p.color}` : 'none',
                  }}
                >
                  <CalendarSymbol symbol={symbol} size={14} />
                  <span>{tText(p.label, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <label className="flex items-start gap-2.5 min-h-[44px] cursor-pointer text-xs leading-relaxed">
          <input
            type="checkbox"
            checked={isSensitive}
            onChange={(e) => setIsSensitive(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-[#00645C]"
          />
          <span style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.calendarSensitiveLabel, lang)}
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="mc-interactive min-h-[44px] px-4 rounded-lg text-sm font-semibold border mc-hairline"
            style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-surface)' }}
          >
            {tText(UI_COPY.cancel, lang)}
          </button>
          <button
            type="submit"
            className="mc-interactive min-h-[44px] px-5 rounded-lg text-sm font-semibold"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            {tText(UI_COPY.save, lang)}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const NotificationsModal: React.FC<{
  state: CalendarState;
  isMinimized?: boolean;
  onMinimize?: () => void;
  minimizeLabel?: string;
  zIndex?: number;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onOpenEvent: (eventId: string) => void;
  onUpdateSettings: (patch: Partial<ReminderSettings>) => void;
  onSetClock: (hhmm: string) => void;
}> = ({
  state,
  isMinimized,
  onMinimize,
  minimizeLabel,
  zIndex,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onOpenEvent,
  onUpdateSettings,
  onSetClock,
}) => {
  const lang = state.language;
  const items = getNotificationsForRole(state);
  const quietNow = isQuietHoursCurrentlyActive(state);
  const s = state.reminderSettings;
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});

  return (
    <ModalShell
      title={tText(UI_COPY.notificationsTitle, lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      minimizeLabel={minimizeLabel}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      onClose={onClose}
    >
      <div className="flex flex-col gap-6">
        {/* Notices list */}
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
              {quietNow
                ? tText(UI_COPY.quietActiveNow, lang)
                : tText(UI_COPY.quietInactiveNow, lang)}
              {' · '}
              <span className="mc-tabular">{state.simulatedNowTime}</span>
            </span>
            {items.length > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-xs font-semibold underline underline-offset-4"
                style={{ color: 'var(--mc-teal)' }}
              >
                {tText(UI_COPY.markAllRead, lang)}
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div
              className="p-4 rounded-xl border mc-hairline text-sm"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink-muted)' }}
            >
              {tText(UI_COPY.noNotifications, lang)}
            </div>
          ) : (
            <ul className="flex flex-col gap-2">
              {items.map((n) => {
                const isRead = Boolean(n.readBy[state.currentRole]);
                const held = quietNow && !n.isUrgent;
                const useGeneric = s.genericPreviewsOnly && !revealedIds[n.id];

                return (
                  <li
                    key={n.id}
                    className="p-3.5 rounded-xl border mc-hairline flex flex-col gap-2"
                    style={{
                      backgroundColor: n.isUrgent
                        ? 'var(--mc-apricot-soft)'
                        : isRead
                          ? 'var(--mc-ivory)'
                          : 'var(--mc-surface)',
                      opacity: held ? 0.72 : 1,
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold flex-wrap">
                        {n.isUrgent && (
                          <span
                            className="inline-flex items-center gap-1"
                            style={{ color: 'var(--mc-apricot-ink)' }}
                          >
                            <IconAlert size={13} />
                            <span>{tText(UI_COPY.urgentLabel, lang)}</span>
                          </span>
                        )}
                        {held && (
                          <span style={{ color: 'var(--mc-ink-muted)' }}>
                            · {tText(UI_COPY.heldDuringQuiet, lang)}
                          </span>
                        )}
                        <span style={{ color: isRead ? 'var(--mc-ink-muted)' : 'var(--mc-teal)' }}>
                          {n.isUrgent || held ? '· ' : ''}
                          {isRead
                            ? tText(UI_COPY.readLabel, lang)
                            : tText(UI_COPY.unreadLabel, lang)}
                        </span>
                      </div>
                      <span className="text-[11px] mc-tabular shrink-0" style={{ color: 'var(--mc-ink-muted)' }}>
                        {n.createdAt.slice(11)}
                      </span>
                    </div>

                    <div className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                      {useGeneric ? tText(n.genericTitle, lang) : tText(n.detailTitle, lang)}
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                      {useGeneric ? tText(n.genericBody, lang) : tText(n.detailBody, lang)}
                    </p>

                    <div className="flex flex-wrap gap-2 pt-1">
                      {s.genericPreviewsOnly && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({ ...prev, [n.id]: !prev[n.id] }))
                          }
                          className="mc-interactive min-h-[38px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold"
                          style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                        >
                          {useGeneric
                            ? tText(UI_COPY.showFullDetailsInInbox, lang)
                            : tText(UI_COPY.hideDetailsInInbox, lang)}
                        </button>
                      )}
                      {n.eventId && (
                        <button
                          type="button"
                          onClick={() => {
                            onMarkRead(n.id);
                            onOpenEvent(n.eventId!);
                            onClose();
                          }}
                          className="mc-interactive min-h-[38px] px-3 rounded-lg text-xs font-semibold"
                          style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                        >
                          {tText(UI_COPY.openEvent, lang)}
                        </button>
                      )}
                      {!isRead && (
                        <button
                          type="button"
                          onClick={() => onMarkRead(n.id)}
                          className="mc-interactive min-h-[38px] px-2.5 rounded-lg text-xs font-semibold underline underline-offset-4"
                          style={{ color: 'var(--mc-ink-muted)' }}
                        >
                          {tText(UI_COPY.markRead, lang)}
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Reminder settings & quiet hours */}
        <section className="pt-4 border-t mc-hairline flex flex-col gap-3">
          <h3 className="mc-serif text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.reminderSettingsHeading, lang)}
          </h3>
          <div className="flex flex-col gap-1">
            {(
              [
                ['oneDayBefore', UI_COPY.rem1Day],
                ['oneHourBefore', UI_COPY.rem1Hour],
                ['twentyMinBeforeDeparture', UI_COPY.rem20MinDep],
              ] as const
            ).map(([key, labelObj]) => (
              <label key={key} className="flex items-center gap-2.5 min-h-[40px] cursor-pointer text-sm">
                <input
                  type="checkbox"
                  checked={s[key]}
                  onChange={(e) => onUpdateSettings({ [key]: e.target.checked })}
                  className="w-4 h-4 accent-[#00645C]"
                />
                <span>{tText(labelObj, lang)}</span>
              </label>
            ))}
          </div>

          <h4 className="text-sm font-semibold pt-2" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.quietHoursHeading, lang)}
          </h4>
          <label className="flex items-center gap-2.5 min-h-[40px] cursor-pointer text-sm">
            <input
              type="checkbox"
              checked={s.quietHoursEnabled}
              onChange={(e) => onUpdateSettings({ quietHoursEnabled: e.target.checked })}
              className="w-4 h-4 accent-[#00645C]"
            />
            <span>{tText(UI_COPY.quietHoursEnable, lang)}</span>
          </label>
          <div className="grid grid-cols-3 gap-2">
            <label className="flex flex-col gap-1 text-xs">
              <span style={{ color: 'var(--mc-ink-muted)' }}>Start</span>
              <input
                type="time"
                value={s.quietStart}
                onChange={(e) => onUpdateSettings({ quietStart: e.target.value })}
                className="min-h-[44px] px-2 rounded-lg border mc-hairline mc-tabular text-xs"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span style={{ color: 'var(--mc-ink-muted)' }}>End</span>
              <input
                type="time"
                value={s.quietEnd}
                onChange={(e) => onUpdateSettings({ quietEnd: e.target.value })}
                className="min-h-[44px] px-2 rounded-lg border mc-hairline mc-tabular text-xs"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span style={{ color: 'var(--mc-ink-muted)' }}>{tText(UI_COPY.simulatedClockLabel, lang)}</span>
              <input
                type="time"
                value={state.simulatedNowTime}
                onChange={(e) => onSetClock(e.target.value)}
                className="min-h-[44px] px-2 rounded-lg border mc-hairline mc-tabular text-xs"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              />
            </label>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
            {tText(UI_COPY.quietHoursNote, lang)}
          </p>

          <label className="flex items-start gap-2.5 min-h-[44px] cursor-pointer text-xs leading-relaxed pt-2 border-t mc-hairline">
            <input
              type="checkbox"
              checked={s.genericPreviewsOnly}
              onChange={(e) => onUpdateSettings({ genericPreviewsOnly: e.target.checked })}
              className="mt-0.5 w-4 h-4 accent-[#00645C]"
            />
            <div>
              <div className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {tText(UI_COPY.genericPreviewsLabel, lang)}
              </div>
              <div style={{ color: 'var(--mc-ink-muted)' }}>
                {tText(UI_COPY.genericPreviewsActiveHint, lang)}
              </div>
            </div>
          </label>
        </section>

        {/* Quiet ethical / scope footer */}
        <section className="pt-4 border-t mc-hairline text-xs leading-relaxed flex flex-col gap-2" style={{ color: 'var(--mc-ink-muted)' }}>
          <div className="flex items-start gap-2">
            <IconLock size={14} className="shrink-0 mt-0.5" />
            <span>{tText(UI_COPY.essentialFreeNote, lang)}</span>
          </div>
          <p>{tText(UI_COPY.noRealPushNote, lang)}</p>
        </section>
      </div>
    </ModalShell>
  );
};
