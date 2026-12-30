import React from 'react';
import {
  SIMULATED_TODAY,
  formatDateLong,
  formatDayNumber,
  formatTimeRange,
  formatWeekdayShort,
  getWeekDates,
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
import { convertEventTime, formatDayDeltaTag, getTimeZoneLabel } from '../calendar/timezoneUtils';
import { CalendarState, EventRecord } from '../calendar/types';

interface AgendaViewProps {
  state: CalendarState;
  currentTimeZone?: string;
  onSelectDate: (date: string) => void;
  onSelectEvent: (eventId: string) => void;
  onShowAllCalendars: () => void;
}

export const AgendaView: React.FC<AgendaViewProps> = ({
  state,
  currentTimeZone = 'Europe/Vienna',
  onSelectDate,
  onSelectEvent,
  onShowAllCalendars,
}) => {
  const lang = state.language;
  const weekDates = getWeekDates(state.weekStartDate);
  const events = getVisibleEvents(state, true);

  // Group events starting from the current week and upcoming 5 weeks so series dates stay clear
  const agendaDates = Array.from(
    new Set(
      events
        .map((e) => e.date)
        .filter((d) => d >= state.weekStartDate)
    )
  ).sort();

  const eventsByDate = new Map<string, EventRecord[]>();
  for (const evt of events) {
    if (!eventsByDate.has(evt.date)) eventsByDate.set(evt.date, []);
    eventsByDate.get(evt.date)!.push(evt);
  }

  const anyFilterOff = Object.values(state.activeCalendarFilterIds).some((v) => v === false);

  return (
    <div className="flex flex-col flex-1 min-h-0">
      {/* Horizontal Date Strip (Monday–Sunday) */}
      <div
        className="border-b mc-hairline px-3 py-2.5 lg:px-6 mc-scroll-x"
        style={{ backgroundColor: 'var(--mc-surface)' }}
        role="group"
        aria-label={tText(UI_COPY.dayStripLabel, lang)}
      >
        <div className="grid grid-cols-7 gap-1 min-w-[308px] max-w-2xl">
          {weekDates.map((dateStr) => {
            const isSelected = state.selectedDate === dateStr;
            const isToday = dateStr === SIMULATED_TODAY;
            const dayEvents = eventsByDate.get(dateStr) ?? [];
            const hasAlert = dayEvents.some((e) => {
              const s = getEventAttentionSummary(e, state);
              return s.needsConfirmation || s.hasUncoveredRole || s.hasPrivateConflict || s.isMoved;
            });

            return (
              <button
                key={dateStr}
                type="button"
                onClick={() => {
                  onSelectDate(dateStr);
                  const anchor = document.getElementById(`agenda-day-${dateStr}`);
                  if (anchor) anchor.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                aria-pressed={isSelected}
                aria-label={`${formatDateLong(dateStr, lang)} (${dayEvents.length})`}
                className="mc-interactive min-h-[56px] px-1 py-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--mc-teal)'
                    : isToday
                      ? 'var(--mc-mint-soft)'
                      : 'transparent',
                  color: isSelected ? '#FFFDF8' : 'var(--mc-ink)',
                }}
              >
                <span className="text-[11px] font-medium opacity-85">
                  {formatWeekdayShort(dateStr, lang).slice(0, 2)}
                </span>
                <span className="text-sm font-semibold mc-tabular">
                  {formatDayNumber(dateStr)}
                </span>
                <span
                  className="text-[10px] font-semibold leading-none h-2.5 flex items-center"
                  style={{
                    color: isSelected
                      ? '#FBE9DC'
                      : hasAlert
                        ? 'var(--mc-apricot-ink)'
                        : 'var(--mc-ink-muted)',
                  }}
                >
                  {dayEvents.length > 0 ? (hasAlert ? '!' : '·') : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chronological Agenda List — generous bottom padding so sticky Add button never covers last item */}
      <div className="flex-1 overflow-y-auto px-4 py-4 lg:px-6 lg:py-6 pb-32 lg:pb-12">
        {agendaDates.length === 0 ? (
          <div
            className="max-w-lg py-12 px-6 rounded-xl border mc-hairline"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            <p className="mc-serif text-xl font-semibold mb-2" style={{ color: 'var(--mc-ink)' }}>
              {anyFilterOff
                ? tText(UI_COPY.emptyCalendarsFilter, lang)
                : tText(UI_COPY.emptyAgenda, lang)}
            </p>
            {anyFilterOff && (
              <button
                type="button"
                onClick={onShowAllCalendars}
                className="mc-interactive mt-3 min-h-[44px] px-4 rounded-lg text-sm font-semibold"
                style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
              >
                {tText(UI_COPY.allCalendarsShown, lang)}
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-7 max-w-3xl">
            {agendaDates.map((dateStr) => {
              const dayEvents = eventsByDate.get(dateStr) ?? [];
              const isToday = dateStr === SIMULATED_TODAY;
              return (
                <section
                  key={dateStr}
                  id={`agenda-day-${dateStr}`}
                  className="scroll-mt-4"
                >
                  <div className="flex items-baseline gap-2.5 pb-2 border-b mc-hairline mb-2">
                    <h2
                      className="mc-serif text-lg font-semibold"
                      style={{ color: isToday ? 'var(--mc-teal)' : 'var(--mc-ink)' }}
                    >
                      {formatDateLong(dateStr, lang)}
                    </h2>
                    {isToday && (
                      <span
                        className="text-xs font-semibold"
                        style={{ color: 'var(--mc-teal)' }}
                      >
                        · {tText(UI_COPY.simulatedTodayLabel, lang)}
                      </span>
                    )}
                  </div>

                  <ul className="divide-y mc-hairline">
                    {dayEvents.map((evt) => {
                      const links = getVisibleLinksForEvent(evt, state.currentRole, state.calendars);
                      const primaryCal = links[0]?.calendar;
                      const att = getEventAttentionSummary(evt, state);
                      const isSelected = state.selectedEventId === evt.id;

                      return (
                        <li key={evt.id}>
                          <button
                            type="button"
                            onClick={() => onSelectEvent(evt.id)}
                            className={`mc-interactive w-full text-start py-3.5 px-3 -mx-1 rounded-lg flex items-start gap-3 min-h-[64px] ${
                              evt.isCancelled ? 'mc-cancelled-pattern' : ''
                            }`}
                            style={{
                              backgroundColor: isSelected
                                ? 'var(--mc-mint-soft)'
                                : 'transparent',
                            }}
                          >
                            {/* Time column */}
                            <div
                              className="w-[70px] shrink-0 pt-0.5 mc-tabular text-xs font-semibold"
                              style={{
                                color: evt.isCancelled
                                  ? 'var(--mc-danger)'
                                  : 'var(--mc-ink-muted)',
                              }}
                            >
                              <div className={evt.isCancelled ? 'line-through' : ''}>
                                {evt.startTime}
                              </div>
                              <div className="font-normal opacity-80">{evt.endTime}</div>
                            </div>

                            {/* Symbol */}
                            {primaryCal && (
                              <span
                                className="w-8 h-8 rounded-md flex items-center justify-center shrink-0 mt-0.5"
                                style={{
                                  backgroundColor: evt.isCancelled
                                    ? 'var(--mc-danger-soft)'
                                    : primaryCal.softBg,
                                  color: evt.isCancelled
                                    ? 'var(--mc-danger)'
                                    : primaryCal.textColor,
                                }}
                                aria-hidden="true"
                              >
                                {evt.isCancelled ? (
                                  <IconBan size={16} />
                                ) : (
                                  <CalendarSymbol symbol={primaryCal.symbol} size={16} />
                                )}
                              </span>
                            )}

                            {/* Event details */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-2">
                                <h3
                                  className={`text-sm font-semibold leading-snug break-words ${
                                    evt.isCancelled ? 'line-through' : ''
                                  }`}
                                  style={{
                                    color: evt.isCancelled
                                      ? 'var(--mc-danger)'
                                      : 'var(--mc-ink)',
                                  }}
                                >
                                  {tText(evt.title, lang)}
                                </h3>
                              </div>

                              {/* Clean unboxed metadata row */}
                              {(() => {
                                const srcTz = evt.sourceTimeZone ?? 'Europe/Vienna';
                                const isAllDay = Boolean(evt.isAllDay || evt.eventType === 'all-day');
                                const localConv =
                                  !isAllDay && srcTz !== currentTimeZone
                                    ? convertEventTime(evt.date, evt.startTime, evt.endTime, srcTz, currentTimeZone, { lang })
                                    : null;
                                return (
                                  <div
                                    className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs"
                                    style={{ color: 'var(--mc-ink-muted)' }}
                                  >
                                    <span className="truncate max-w-[210px]">
                                      {links.map((l) => tText(l.calendar.name, lang)).join(' · ')}
                                    </span>
                                    <span aria-hidden="true">·</span>
                                    <span className="mc-tabular">
                                      {isAllDay ? tV3('typeAllDay', lang) : formatTimeRange(evt.startTime, evt.endTime)}
                                    </span>
                                    {localConv && (
                                      <>
                                        <span aria-hidden="true">·</span>
                                        <span className="mc-tabular font-semibold" style={{ color: 'var(--mc-teal)' }}>
                                          {getTimeZoneLabel(currentTimeZone).city} {localConv.startTime}
                                          {localConv.dayDelta !== 0 ? ` ${formatDayDeltaTag(localConv.dayDelta, lang)}` : ''}
                                        </span>
                                      </>
                                    )}
                                    <span aria-hidden="true">·</span>
                                    <span className="truncate max-w-[220px]">
                                      {tText(evt.location, lang)}
                                    </span>
                                  </div>
                                );
                              })()}

                              {/* Explicit text+icon status signals (never colour-only) */}
                              {(evt.isCancelled ||
                                evt.privateOwnerOnly ||
                                links.length > 1 ||
                                att.isMoved ||
                                att.needsConfirmation ||
                                att.hasUncoveredRole ||
                                att.hasPrivateConflict) && (
                                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
                                  {evt.isCancelled && (
                                    <span
                                      className="inline-flex items-center gap-1"
                                      style={{ color: 'var(--mc-danger)' }}
                                    >
                                      <IconBan size={13} />
                                      <span>{tText(UI_COPY.cancelledLabel, lang)}</span>
                                    </span>
                                  )}
                                  {att.isMoved && (
                                    <span
                                      className="inline-flex items-center gap-1"
                                      style={{ color: 'var(--mc-apricot-ink)' }}
                                    >
                                      <IconAlert size={13} />
                                      <span>{tText(UI_COPY.movedLabel, lang)}</span>
                                    </span>
                                  )}
                                  {att.needsConfirmation && (
                                    <span
                                      className="inline-flex items-center gap-1"
                                      style={{ color: 'var(--mc-apricot-ink)' }}
                                    >
                                      <IconAlert size={13} />
                                      <span>{tText(UI_COPY.needsAttention, lang)}</span>
                                    </span>
                                  )}
                                  {att.hasUncoveredRole && (
                                    <span
                                      className="inline-flex items-center gap-1"
                                      style={{ color: 'var(--mc-apricot-ink)' }}
                                    >
                                      <IconAlert size={13} />
                                      <span>{tText(UI_COPY.uncoveredRole, lang)}</span>
                                    </span>
                                  )}
                                  {att.hasPrivateConflict && (
                                    <span
                                      className="inline-flex items-center gap-1"
                                      style={{ color: 'var(--mc-danger)' }}
                                    >
                                      <IconLock size={13} />
                                      <span>{tText(UI_COPY.conflictPrivateOnly, lang)}</span>
                                    </span>
                                  )}
                                  {links.length > 1 && (
                                    <span
                                      className="inline-flex items-center gap-1 font-medium"
                                      style={{ color: 'var(--mc-teal)' }}
                                    >
                                      <IconLink size={13} />
                                      <span>
                                        {tText(UI_COPY.linkedInCalendars, lang).replace(
                                          '{n}',
                                          String(links.length)
                                        )}
                                      </span>
                                    </span>
                                  )}
                                  {evt.privateOwnerOnly && (
                                    <span
                                      className="inline-flex items-center gap-1 font-medium"
                                      style={{ color: 'var(--mc-ink)' }}
                                    >
                                      <IconLock size={13} />
                                      <span>{tText(UI_COPY.visibilityPrivate, lang)}</span>
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
