import React from 'react';
import {
  SIMULATED_TODAY,
  formatDayNumber,
  formatWeekdayShort,
  getMonthGridDates,
  getWeekDates,
} from '../calendar/dateUtils';
import { UI_COPY, tText } from '../calendar/i18n';
import { CalendarSymbol, IconAlert, IconBan } from '../calendar/icons';
import {
  getEventAttentionSummary,
  getVisibleEvents,
  getVisibleLinksForEvent,
} from '../calendar/selectors';
import { convertEventTime, formatDayDeltaTag } from '../calendar/timezoneUtils';
import { CalendarState } from '../calendar/types';

interface MonthViewProps {
  state: CalendarState;
  currentTimeZone?: string;
  onSelectDate: (date: string) => void;
  onSelectEvent: (eventId: string) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  state,
  currentTimeZone = 'Europe/Vienna',
  onSelectDate,
  onSelectEvent,
}) => {
  const lang = state.language;
  const gridDates = getMonthGridDates(state.monthAnchor);
  const currentMonthPrefix = state.monthAnchor.slice(0, 7);
  const weekdayHeaders = getWeekDates(gridDates[0]);
  const events = getVisibleEvents(state, true);

  return (
    <div className="flex-1 min-h-0 overflow-auto p-3 lg:p-6 pb-28 lg:pb-10">
      <div
        className="border mc-hairline rounded-xl overflow-hidden min-w-[640px]"
        style={{ backgroundColor: 'var(--mc-surface)' }}
      >
        {/* Monday-start weekday header */}
        <div
          className="grid grid-cols-7 border-b mc-hairline"
          style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
        >
          {weekdayHeaders.map((dateStr) => (
            <div
              key={dateStr}
              className="py-2.5 px-2 text-xs font-semibold text-start border-e last:border-e-0 mc-hairline"
              style={{ color: 'var(--mc-ink-muted)' }}
            >
              {formatWeekdayShort(dateStr, lang)}
            </div>
          ))}
        </div>

        {/* 6 week rows */}
        <div className="grid grid-cols-7">
          {gridDates.map((dateStr) => {
            const inMonth = dateStr.startsWith(currentMonthPrefix);
            const isToday = dateStr === SIMULATED_TODAY;
            const isSelected = state.selectedDate === dateStr;
            const dayEvents = events.filter((e) => e.date === dateStr);

            return (
              <div
                key={dateStr}
                className="min-h-[104px] p-1.5 border-b border-e mc-hairline flex flex-col gap-1"
                style={{
                  backgroundColor: isToday
                    ? 'var(--mc-mint-soft)'
                    : inMonth
                      ? 'var(--mc-surface)'
                      : 'var(--mc-ivory)',
                  opacity: inMonth ? 1 : 0.62,
                }}
              >
                <button
                  type="button"
                  onClick={() => onSelectDate(dateStr)}
                  className="self-start min-w-[28px] h-7 px-1.5 rounded-md text-xs font-semibold mc-tabular flex items-center justify-center hover:bg-[#EFE9DC]"
                  style={{
                    backgroundColor: isSelected ? 'var(--mc-teal)' : 'transparent',
                    color: isSelected
                      ? '#FFFDF8'
                      : isToday
                        ? 'var(--mc-teal)'
                        : 'var(--mc-ink)',
                  }}
                >
                  {formatDayNumber(dateStr)}
                </button>

                <div className="flex flex-col gap-1">
                  {dayEvents.map((evt) => {
                    const links = getVisibleLinksForEvent(evt, state.currentRole, state.calendars);
                    const primaryCal = links[0]?.calendar;
                    const att = getEventAttentionSummary(evt, state);
                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => onSelectEvent(evt.id)}
                        className={`mc-interactive w-full text-start px-1.5 py-1 rounded text-[11px] font-medium flex items-center gap-1 min-h-[28px] ${
                          evt.isCancelled ? 'mc-cancelled-pattern line-through' : ''
                        }`}
                        style={{
                          backgroundColor: evt.isCancelled
                            ? 'var(--mc-danger-soft)'
                            : primaryCal?.softBg ?? 'var(--mc-ivory-strong)',
                          color: evt.isCancelled
                            ? 'var(--mc-danger)'
                            : primaryCal?.textColor ?? 'var(--mc-ink)',
                        }}
                        title={`${evt.startTime} ${tText(evt.title, lang)}`}
                      >
                        <span className="shrink-0">
                          {evt.isCancelled ? (
                            <IconBan size={11} />
                          ) : att.hasUncoveredRole || att.needsConfirmation || att.hasPrivateConflict ? (
                            <IconAlert size={11} />
                          ) : primaryCal ? (
                            <CalendarSymbol symbol={primaryCal.symbol} size={11} />
                          ) : null}
                        </span>
                        <span className="mc-tabular shrink-0">
                          {(() => {
                            const isAllDay = Boolean(evt.isAllDay || evt.eventType === 'all-day');
                            if (isAllDay) return '•';
                            const srcTz = evt.sourceTimeZone ?? 'Europe/Vienna';
                            if (srcTz !== currentTimeZone) {
                              const conv = convertEventTime(evt.date, evt.startTime, evt.endTime, srcTz, currentTimeZone, { lang });
                              return `${conv.startTime}${conv.dayDelta !== 0 ? formatDayDeltaTag(conv.dayDelta, lang) : ''}`;
                            }
                            return evt.startTime;
                          })()}
                        </span>
                        <span className="truncate">{tText(evt.title, lang)}</span>
                      </button>
                    );
                  })}
                  {dayEvents.length === 0 && inMonth && (
                    <span className="sr-only">{tText(UI_COPY.noEventsInMonth, lang)}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
