import React from 'react';
import {
  SIMULATED_TODAY,
  formatDayNumber,
  formatWeekdayShort,
  getWeekDates,
  timeToMinutes,
} from '../calendar/dateUtils';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import {
  CalendarSymbol,
  IconAlert,
  IconBan,
  IconLink,
  IconLock,
} from '../calendar/icons';
import {
  getEventAttentionSummary,
  getVisibleEvents,
  getVisibleLinksForEvent,
} from '../calendar/selectors';
import { convertEventTime, formatDayDeltaTag } from '../calendar/timezoneUtils';
import { CalendarState, EventRecord } from '../calendar/types';

interface WeekViewProps {
  state: CalendarState;
  currentTimeZone?: string;
  onSelectDate: (date: string) => void;
  onSelectEvent: (eventId: string) => void;
}

const START_HOUR = 8;
const END_HOUR = 22;
const HOUR_HEIGHT = 56; // spacious 24h week grid

export const WeekView: React.FC<WeekViewProps> = ({
  state,
  currentTimeZone = 'Europe/Vienna',
  onSelectDate,
  onSelectEvent,
}) => {
  const lang = state.language;
  const weekDates = getWeekDates(state.weekStartDate);
  const events = getVisibleEvents(state, true);
  const hours = Array.from({ length: END_HOUR - START_HOUR + 1 }, (_, i) => START_HOUR + i);
  const totalHeight = (END_HOUR - START_HOUR) * HOUR_HEIGHT;

  // Group events per day and handle simple side-by-side layout when overlapping (e.g. Alex's private conflict!)
  const layoutEventsForDay = (dayEvents: EventRecord[]) => {
    const sorted = [...dayEvents].sort(
      (a, b) => timeToMinutes(a.startTime) - timeToMinutes(b.startTime)
    );
    return sorted.map((evt, idx) => {
      const start = Math.max(START_HOUR * 60, timeToMinutes(evt.startTime));
      const end = Math.min(END_HOUR * 60, Math.max(start + 40, timeToMinutes(evt.endTime)));
      const overlaps = sorted.filter((other) => {
        if (other.id === evt.id) return false;
        const oS = timeToMinutes(other.startTime);
        const oE = timeToMinutes(other.endTime);
        return start < oE && oS < end;
      });
      const hasOverlap = overlaps.length > 0;
      const colIndex = hasOverlap
        ? sorted
            .filter((o) => {
              const oS = timeToMinutes(o.startTime);
              const oE = timeToMinutes(o.endTime);
              return start < oE && oS < end;
            })
            .findIndex((o) => o.id === evt.id)
        : 0;
      const colCount = hasOverlap ? Math.min(2, overlaps.length + 1) : 1;
      const top = ((start - START_HOUR * 60) / 60) * HOUR_HEIGHT;
      const height = Math.max(46, ((end - start) / 60) * HOUR_HEIGHT);
      return { evt, top, height, colIndex: colIndex % colCount, colCount, zIndex: idx + 1 };
    });
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
      <div className="flex-1 overflow-auto mc-scroll-x">
        <div className="min-w-[780px] flex flex-col">
          {/* Day Column Headers */}
          <div
            className="grid border-b mc-hairline sticky top-0 z-20"
            style={{
              gridTemplateColumns: '64px repeat(7, minmax(0, 1fr))',
              backgroundColor: 'var(--mc-ivory)',
            }}
          >
            <div className="border-e mc-hairline flex items-end justify-center pb-2">
              <span className="text-[11px] font-medium mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                24h
              </span>
            </div>
            {weekDates.map((dateStr) => {
              const isToday = dateStr === SIMULATED_TODAY;
              const isSelected = state.selectedDate === dateStr;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => onSelectDate(dateStr)}
                  className="mc-interactive py-2.5 px-2 border-e last:border-e-0 mc-hairline flex flex-col items-center justify-center gap-0.5 min-h-[60px]"
                  style={{
                    backgroundColor: isToday
                      ? 'var(--mc-mint-soft)'
                      : isSelected
                        ? 'var(--mc-ivory-strong)'
                        : 'transparent',
                  }}
                >
                  <span
                    className="text-xs font-medium"
                    style={{ color: isToday ? 'var(--mc-teal)' : 'var(--mc-ink-muted)' }}
                  >
                    {formatWeekdayShort(dateStr, lang)}
                  </span>
                  <span
                    className="mc-serif text-xl font-semibold leading-tight mc-tabular"
                    style={{ color: isToday ? 'var(--mc-teal)' : 'var(--mc-ink)' }}
                  >
                    {formatDayNumber(dateStr)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Time Rail + Day Grid */}
          <div
            className="grid relative pb-24 lg:pb-10"
            style={{ gridTemplateColumns: '64px repeat(7, minmax(0, 1fr))' }}
          >
            {/* Time Rail */}
            <div
              className="border-e mc-hairline relative select-none"
              style={{ height: totalHeight }}
              aria-hidden="true"
            >
              {hours.map((hour, i) => {
                if (i === hours.length - 1) return null;
                return (
                  <div
                    key={hour}
                    className="absolute inset-x-0 pe-2 text-end text-[11px] font-medium mc-tabular"
                    style={{
                      top: i * HOUR_HEIGHT - 7,
                      color: 'var(--mc-ink-muted)',
                    }}
                  >
                    {String(hour).padStart(2, '0')}:00
                  </div>
                );
              })}
            </div>

            {/* 7 Day Columns */}
            {weekDates.map((dateStr) => {
              const dayEvents = events.filter((e) => e.date === dateStr);
              const positioned = layoutEventsForDay(dayEvents);
              const isToday = dateStr === SIMULATED_TODAY;

              return (
                <div
                  key={dateStr}
                  className="relative border-e last:border-e-0 mc-hairline"
                  style={{
                    height: totalHeight,
                    backgroundColor: isToday ? 'rgba(215, 238, 227, 0.22)' : 'transparent',
                  }}
                >
                  {/* Hour hairlines */}
                  {hours.slice(0, -1).map((hour, i) => (
                    <div
                      key={hour}
                      className="absolute inset-x-0 border-b mc-hairline pointer-events-none"
                      style={{ top: (i + 1) * HOUR_HEIGHT }}
                    />
                  ))}

                  {/* Event blocks */}
                  {positioned.map(({ evt, top, height, colIndex, colCount }) => {
                    const links = getVisibleLinksForEvent(evt, state.currentRole, state.calendars);
                    const primaryCal = links[0]?.calendar;
                    const att = getEventAttentionSummary(evt, state);
                    const isSelected = state.selectedEventId === evt.id;

                    const widthPct = 100 / colCount;
                    const startPct = colIndex * widthPct;

                    return (
                      <button
                        key={evt.id}
                        type="button"
                        onClick={() => onSelectEvent(evt.id)}
                        className={`mc-interactive absolute text-start rounded-lg px-2 py-1.5 border overflow-hidden flex flex-col gap-0.5 ${
                          evt.isCancelled ? 'mc-cancelled-pattern' : ''
                        }`}
                        style={{
                          top: top + 2,
                          height: height - 4,
                          insetInlineStart: `calc(${startPct}% + 3px)`,
                          width: `calc(${widthPct}% - 6px)`,
                          backgroundColor: evt.isCancelled
                            ? 'var(--mc-danger-soft)'
                            : primaryCal?.softBg ?? 'var(--mc-surface)',
                          borderColor: isSelected
                            ? 'var(--mc-teal)'
                            : evt.isCancelled
                              ? 'rgba(155, 44, 44, 0.35)'
                              : att.hasPrivateConflict || att.needsConfirmation || att.hasUncoveredRole
                                ? 'rgba(229, 140, 82, 0.65)'
                                : 'rgba(21, 63, 61, 0.16)',
                          boxShadow: isSelected ? '0 0 0 2px var(--mc-teal)' : 'none',
                          color: evt.isCancelled
                            ? 'var(--mc-danger)'
                            : primaryCal?.textColor ?? 'var(--mc-ink)',
                        }}
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-semibold mc-tabular leading-tight">
                          <span className={evt.isCancelled ? 'line-through' : ''}>
                            {(() => {
                              const isAllDay = Boolean(evt.isAllDay || evt.eventType === 'all-day');
                              if (isAllDay) return tV3('typeAllDay', lang);
                              const srcTz = evt.sourceTimeZone ?? 'Europe/Vienna';
                              if (srcTz !== currentTimeZone) {
                                const conv = convertEventTime(evt.date, evt.startTime, evt.endTime, srcTz, currentTimeZone, { lang });
                                return `${conv.startTime}${conv.dayDelta !== 0 ? ` ${formatDayDeltaTag(conv.dayDelta, lang)}` : ''}`;
                              }
                              return evt.startTime;
                            })()}
                          </span>
                          <span className="flex items-center gap-0.5 shrink-0">
                            {evt.isCancelled && <IconBan size={12} />}
                            {!evt.isCancelled && evt.privateOwnerOnly && <IconLock size={12} />}
                            {!evt.isCancelled && links.length > 1 && <IconLink size={12} />}
                            {!evt.isCancelled &&
                              (att.needsConfirmation || att.hasUncoveredRole || att.isMoved) && (
                                <IconAlert size={12} />
                              )}
                            {primaryCal && <CalendarSymbol symbol={primaryCal.symbol} size={12} />}
                          </span>
                        </div>

                        <div
                          className={`text-xs font-semibold leading-snug line-clamp-2 ${
                            evt.isCancelled ? 'line-through' : ''
                          }`}
                        >
                          {tText(evt.title, lang)}
                        </div>

                        {height >= 72 && (
                          <div className="text-[11px] leading-tight opacity-85 truncate mt-auto">
                            {evt.isCancelled
                              ? tText(UI_COPY.cancelledLabel, lang)
                              : att.hasPrivateConflict
                                ? tText(UI_COPY.conflictPrivateOnly, lang)
                                : att.needsConfirmation
                                  ? tText(UI_COPY.needsAttention, lang)
                                  : att.hasUncoveredRole
                                    ? tText(UI_COPY.uncoveredRole, lang)
                                    : links.length > 1
                                      ? `${links.length} ${lang === 'de' ? 'Kalender' : 'calendars'}`
                                      : primaryCal
                                        ? tText(primaryCal.name, lang)
                                        : ''}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
