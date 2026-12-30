import React, { useMemo, useState } from 'react';
import { addDays, formatDateShort } from '../calendar/dateUtils';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import { IconAlert, IconCheck, IconClose, IconPlus } from '../calendar/icons';
import { canEditEventsInCalendar, getVisibleCalendars } from '../calendar/selectors';
import {
  CORE_TEST_ZONES,
  assessMeetingConvenience,
  convertEventTime,
  formatDayDeltaTag,
  getAllAvailableTimeZones,
  getTimeZoneLabel,
  getWallPartsInZone,
  resolveLocalDateTime,
  searchTimeZones,
} from '../calendar/timezoneUtils';
import { CalendarState, EventScheduleType } from '../calendar/types';
import { ModalShell } from './CreateModals';

interface MeetingPlannerModalProps {
  state: CalendarState;
  defaultSourceZone: string;
  defaultParticipants: string[];
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onClose: () => void;
  onSaveEvent: (payload: {
    title: string;
    calendarId: string;
    date: string;
    startTime: string;
    endTime: string;
    location: string;
    note: string;
    privateOwnerOnly: boolean;
    sourceTimeZone: string;
    eventType: EventScheduleType;
    isAllDay: boolean;
    participantTimeZones: string[];
    recurrenceRule: 'none' | 'weekly';
    repeatWeeklyCount: number;
  }) => void;
}

const DST_SHORTCUT_DATES = [
  { date: '2027-01-15', label: 'Jan 15 (Winter)' },
  { date: '2027-03-16', label: 'Mar 16 (US DST)' },
  { date: '2027-03-28', label: 'Mar 28 (EU Gap)' },
  { date: '2027-07-15', label: 'Jul 15 (Summer)' },
  { date: '2027-10-31', label: 'Oct 31 (EU Fall)' },
];

function addMinutesToHHMM(hhmm: string, mins: number): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = ((h * 60 + m + mins) % (24 * 60) + 24 * 60) % (24 * 60);
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export const MeetingPlannerModal: React.FC<MeetingPlannerModalProps> = ({
  state,
  defaultSourceZone,
  defaultParticipants,
  isMinimized,
  onMinimize,
  zIndex,
  onClose,
  onSaveEvent,
}) => {
  const lang = state.language;
  const writableCalendars = getVisibleCalendars(state).filter((c) =>
    canEditEventsInCalendar(c, state.currentRole)
  );
  const allZones = useMemo(() => getAllAvailableTimeZones(), []);

  const [title, setTitle] = useState('International coordination call');
  const [calendarId, setCalendarId] = useState(writableCalendars[0]?.id ?? state.calendars[0]?.id ?? '');
  const [date, setDate] = useState(state.selectedDate || '2027-01-15');
  const [sourceTimeZone, setSourceTimeZone] = useState(defaultSourceZone || 'Europe/Berlin');
  const [startTime, setStartTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [eventType, setEventType] = useState<EventScheduleType>('online');
  const [location, setLocation] = useState('Video link (offline demo)');
  const [note, setNote] = useState('');
  const [repeatWeekly, setRepeatWeekly] = useState(false);
  const [preferLaterOffset, setPreferLaterOffset] = useState(false);
  const [zoneSearch, setZoneSearch] = useState('');
  const [participants, setParticipants] = useState<string[]>(() => {
    const initial = new Set([sourceTimeZone || 'Europe/Berlin', ...defaultParticipants]);
    if (initial.size < 3) {
      initial.add('Europe/Berlin');
      initial.add('Asia/Tokyo');
      initial.add('Europe/London');
    }
    return Array.from(initial).slice(0, 7);
  });

  const endTime = addMinutesToHHMM(startTime, durationMinutes);
  const isAllDay = eventType === 'all-day';

  // Ensure source time zone is always represented in participant rows
  const displayZones = useMemo(() => {
    const list = [sourceTimeZone, ...participants.filter((z) => z !== sourceTimeZone)];
    return Array.from(new Set(list));
  }, [sourceTimeZone, participants]);

  // Check ambiguous / nonexistent local time in the source zone
  const sourceResolution = useMemo(() => {
    if (isAllDay) return null;
    return resolveLocalDateTime(date, startTime, sourceTimeZone, preferLaterOffset);
  }, [date, startTime, sourceTimeZone, preferLaterOffset, isAllDay]);

  // Equivalent time in each participant zone
  const participantConversions = useMemo(
    () =>
      displayZones.map((tz) => {
        const conv = convertEventTime(date, startTime, endTime, sourceTimeZone, tz, {
          eventType,
          isAllDay,
          preferLater: preferLaterOffset,
          lang,
        });
        const convenience = assessMeetingConvenience(conv, 9, 17);
        return { tz, meta: getTimeZoneLabel(tz), conv, convenience };
      }),
    [displayZones, date, startTime, endTime, sourceTimeZone, eventType, isAllDay, preferLaterOffset, lang]
  );

  // Build 24-hour comparison grid aligned to hours 0..23 of sourceDate in sourceTimeZone
  const hourGrid = useMemo(() => {
    const hours = Array.from({ length: 24 }, (_, h) => h);
    const slotStartHour = Number(startTime.split(':')[0]);
    const slotSpanHours = Math.max(1, Math.ceil(durationMinutes / 60));

    // Anchor instants for each hour in source zone
    const instants = hours.map((h) => {
      const hhmm = `${String(h).padStart(2, '0')}:00`;
      return resolveLocalDateTime(date, hhmm, sourceTimeZone, false).instant;
    });

    // Overlapping working hour check (09:00 <= localStart < 17:00)
    const overlapHours = new Set<number>();
    if (!isAllDay) {
      for (const h of hours) {
        const inst = instants[h];
        const allWork = displayZones.every((tz) => {
          const w = getWallPartsInZone(inst, tz);
          const localFloat = w.hour + w.minute / 60;
          return localFloat >= 9 && localFloat < 17;
        });
        if (allWork) overlapHours.add(h);
      }
    }

    const rows = displayZones.map((tz) => {
      const cells = hours.map((h) => {
        const w = getWallPartsInZone(instants[h], tz);
        const localFloat = w.hour + w.minute / 60;
        const isWork = localFloat >= 9 && localFloat < 17;
        const isSelected =
          !isAllDay &&
          h >= slotStartHour &&
          h < slotStartHour + slotSpanHours;
        const label = w.minute === 0 ? String(w.hour).padStart(2, '0') : `${String(w.hour).padStart(2, '0')}:${String(w.minute).padStart(2, '0')}`;
        return {
          hour: h,
          label,
          isWork,
          isOverlap: overlapHours.has(h),
          isSelected,
          isNight: localFloat < 7 || localFloat >= 22,
        };
      });
      return { tz, meta: getTimeZoneLabel(tz), cells };
    });

    return { hours, overlapHours, rows };
  }, [date, startTime, durationMinutes, sourceTimeZone, displayZones, isAllDay]);

  const inconvenientCount = participantConversions.filter(
    (p) => p.convenience === 'inconvenient'
  ).length;

  // Weekly recurring DST preview (6 occurrences)
  const recurringPreview = useMemo(() => {
    if (!repeatWeekly) return [];
    const targetZones = displayZones.slice(0, 4);
    return Array.from({ length: 6 }, (_, i) => {
      const occDate = i === 0 ? date : addDays(date, i * 7);
      const cols = targetZones.map((tz) => ({
        tz,
        conv: convertEventTime(occDate, startTime, endTime, sourceTimeZone, tz, {
          eventType,
          isAllDay,
          preferLater: preferLaterOffset,
          lang,
        }),
      }));
      return { occDate, cols };
    });
  }, [repeatWeekly, displayZones, date, startTime, endTime, sourceTimeZone, eventType, isAllDay, preferLaterOffset, lang]);

  const searchResults = useMemo(() => {
    if (!zoneSearch.trim()) return [];
    return searchTimeZones(zoneSearch, allZones)
      .filter((z) => !displayZones.includes(z.id))
      .slice(0, 8);
  }, [zoneSearch, allZones, displayZones]);

  const addParticipant = (tzId: string) => {
    if (!participants.includes(tzId)) {
      setParticipants((prev) => [...prev, tzId]);
    }
    setZoneSearch('');
  };

  const removeParticipant = (tzId: string) => {
    if (tzId === sourceTimeZone) return;
    setParticipants((prev) => prev.filter((z) => z !== tzId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !calendarId) return;
    const safeStart =
      !isAllDay && sourceResolution?.status === 'nonexistent'
        ? sourceResolution.resolvedLocalTime ?? startTime
        : startTime;
    const safeEnd = isAllDay ? '23:59' : addMinutesToHHMM(safeStart, durationMinutes);
    onSaveEvent({
      title: title.trim(),
      calendarId,
      date,
      startTime: safeStart,
      endTime: safeEnd,
      location:
        location.trim() || (eventType === 'online' ? 'Online meeting' : 'Fixed location'),
      note: note.trim(),
      privateOwnerOnly: false,
      sourceTimeZone,
      eventType,
      isAllDay,
      participantTimeZones: displayZones,
      recurrenceRule: repeatWeekly ? 'weekly' : 'none',
      repeatWeeklyCount: repeatWeekly ? 6 : 1,
    });
    onClose();
  };

  return (
    <ModalShell
      title={tV3('meetingPlannerTitle', lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      minimizeLabel={tV3('minimize', lang)}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      extraWide
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* Core fields */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <label className="flex flex-col gap-1 md:col-span-2 text-xs font-semibold">
            <span>{tText(UI_COPY.eventTitleLabel, lang)}</span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="min-h-[42px] px-3 rounded-lg border mc-hairline text-sm font-normal"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tText(UI_COPY.eventCalendarLabel, lang)}</span>
            <select
              value={calendarId}
              onChange={(e) => setCalendarId(e.target.value)}
              className="min-h-[42px] px-2.5 rounded-lg border mc-hairline text-sm font-normal"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {(writableCalendars.length > 0 ? writableCalendars : state.calendars).map((c) => (
                <option key={c.id} value={c.id}>
                  {tText(c.name, lang)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Date, Source TZ, Time, Duration */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tText(UI_COPY.eventDateLabel, lang)}</span>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="min-h-[42px] px-2.5 rounded-lg border mc-hairline text-sm font-normal mc-tabular"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tV3('eventTimeZone', lang)}</span>
            <select
              value={sourceTimeZone}
              onChange={(e) => {
                const nextTz = e.target.value;
                setSourceTimeZone(nextTz);
                setParticipants((prev) =>
                  prev.includes(nextTz) ? prev : [nextTz, ...prev]
                );
              }}
              className="min-h-[42px] px-2.5 rounded-lg border mc-hairline text-xs font-normal"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {CORE_TEST_ZONES.map((tz) => (
                <option key={tz} value={tz}>
                  {getTimeZoneLabel(tz).city} ({tz})
                </option>
              ))}
              {allZones
                .filter((z) => !(CORE_TEST_ZONES as readonly string[]).includes(z.id))
                .slice(0, 60)
                .map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.city} ({z.id})
                  </option>
                ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tText(UI_COPY.eventStartLabel, lang)}</span>
            <input
              type="time"
              disabled={isAllDay}
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="min-h-[42px] px-2.5 rounded-lg border mc-hairline text-sm font-normal mc-tabular disabled:opacity-45"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tV3('durationLabel', lang)}</span>
            <select
              disabled={isAllDay}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="min-h-[42px] px-2.5 rounded-lg border mc-hairline text-sm font-normal mc-tabular disabled:opacity-45"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              <option value={30}>30 min</option>
              <option value={60}>60 min</option>
              <option value={90}>90 min</option>
              <option value={120}>120 min</option>
            </select>
          </label>
        </div>

        {/* Quick DST date shortcuts */}
        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          <span style={{ color: 'var(--mc-ink-muted)' }}>DST test dates:</span>
          {DST_SHORTCUT_DATES.map((d) => {
            const active = date === d.date;
            return (
              <button
                key={d.date}
                type="button"
                onClick={() => setDate(d.date)}
                className="mc-interactive min-h-[30px] px-2.5 rounded-lg border mc-hairline text-[11px] font-semibold"
                style={{
                  backgroundColor: active ? 'var(--mc-teal)' : 'var(--mc-surface)',
                  color: active ? '#FFFDF8' : 'var(--mc-ink)',
                }}
              >
                {d.label}
              </button>
            );
          })}
        </div>

        {/* Event schedule type & location */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold">{tV3('eventTypeLabel', lang)}</span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['online', tV3('typeOnline', lang)],
                  ['fixed-location', tV3('typeFixedLocation', lang)],
                  ['all-day', tV3('typeAllDay', lang)],
                ] as const
              ).map(([kind, label]) => {
                const active = eventType === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setEventType(kind)}
                    className="mc-interactive min-h-[36px] px-3 rounded-lg border mc-hairline text-xs font-semibold"
                    style={{
                      backgroundColor: active ? 'var(--mc-ink)' : 'var(--mc-surface)',
                      color: active ? '#FFFDF8' : 'var(--mc-ink)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            {eventType === 'all-day' && (
              <span className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                {tV3('allDayNoShiftHint', lang)}
              </span>
            )}
            {eventType === 'fixed-location' && (
              <span className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                {tV3('fixedLocationHint', lang)}
              </span>
            )}
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>{tText(UI_COPY.eventLocationLabel, lang)}</span>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder={eventType === 'online' ? 'Video link' : 'Venue / street'}
              className="min-h-[40px] px-3 rounded-lg border mc-hairline text-sm font-normal"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
          </label>
        </div>

        {/* Ambiguous / nonexistent local time warning */}
        {!isAllDay && sourceResolution && sourceResolution.status === 'ambiguous' && (
          <div
            className="p-3 rounded-xl border text-xs flex flex-col gap-2"
            style={{
              backgroundColor: 'var(--mc-apricot-soft)',
              borderColor: 'var(--mc-apricot)',
              color: 'var(--mc-apricot-ink)',
            }}
          >
            <div className="flex items-center gap-1.5 font-bold">
              <IconAlert size={15} />
              <span>{tV3('ambiguousTimeTitle', lang)}</span>
            </div>
            <p className="leading-relaxed">
              {date} {startTime} occurs twice in {sourceTimeZone} due to fall-back DST. Choose which offset to anchor:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setPreferLaterOffset(false)}
                className="mc-interactive min-h-[34px] px-3 rounded-lg border mc-hairline font-semibold"
                style={{
                  backgroundColor: !preferLaterOffset ? 'var(--mc-ink)' : 'var(--mc-surface)',
                  color: !preferLaterOffset ? '#FFFDF8' : 'var(--mc-ink)',
                }}
              >
                {tV3('earlierOffset', lang)}
              </button>
              <button
                type="button"
                onClick={() => setPreferLaterOffset(true)}
                className="mc-interactive min-h-[34px] px-3 rounded-lg border mc-hairline font-semibold"
                style={{
                  backgroundColor: preferLaterOffset ? 'var(--mc-ink)' : 'var(--mc-surface)',
                  color: preferLaterOffset ? '#FFFDF8' : 'var(--mc-ink)',
                }}
              >
                {tV3('laterOffset', lang)}
              </button>
            </div>
          </div>
        )}

        {!isAllDay && sourceResolution && sourceResolution.status === 'nonexistent' && (
          <div
            className="p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--mc-danger-soft)',
              borderColor: 'var(--mc-danger)',
              color: 'var(--mc-danger)',
            }}
          >
            <div className="flex items-center gap-1.5 font-bold">
              <IconAlert size={15} />
              <span>
                {tV3('nonexistentTimeTitle', lang)} — {date} {startTime} ({sourceTimeZone}) →{' '}
                {sourceResolution.resolvedLocalTime}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setStartTime(sourceResolution.resolvedLocalTime ?? startTime)}
              className="mc-interactive min-h-[34px] px-3 rounded-lg text-xs font-semibold"
              style={{ backgroundColor: 'var(--mc-danger)', color: '#FFFDF8' }}
            >
              {tV3('shiftForwardLabel', lang)} ({sourceResolution.resolvedLocalTime ?? startTime})
            </button>
          </div>
        )}

        {/* Participant time zones selector */}
        <section className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tV3('participantZones', lang)}
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {CORE_TEST_ZONES.filter((tz) => !displayZones.includes(tz)).map((tz) => (
                <button
                  key={tz}
                  type="button"
                  onClick={() => addParticipant(tz)}
                  className="mc-interactive min-h-[30px] px-2 rounded-lg border mc-hairline text-[11px] font-semibold flex items-center gap-1"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                >
                  <IconPlus size={11} />
                  <span>{getTimeZoneLabel(tz).city}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="relative">
            <input
              type="search"
              value={zoneSearch}
              onChange={(e) => setZoneSearch(e.target.value)}
              placeholder={`${tV3('addZoneLabel', lang)}: ${tV3('searchTimeZones', lang)}`}
              className="min-h-[40px] w-full px-3 rounded-lg border mc-hairline text-xs"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />
            {searchResults.length > 0 && (
              <ul
                className="mt-1 border mc-hairline rounded-xl divide-y mc-hairline overflow-hidden shadow-md"
                style={{ backgroundColor: 'var(--mc-surface)' }}
              >
                {searchResults.map((z) => (
                  <li key={z.id}>
                    <button
                      type="button"
                      onClick={() => addParticipant(z.id)}
                      className="w-full px-3 py-2 text-start text-xs hover:bg-[#EFE9DC] flex items-center justify-between"
                    >
                      <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                        {z.city} · {z.country}
                      </span>
                      <span style={{ color: 'var(--mc-ink-muted)' }}>{z.id}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* Equivalent Times Summary Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {participantConversions.map(({ tz, meta, conv, convenience }) => {
            const isSource = tz === sourceTimeZone;
            const isInconvenient = !isAllDay && convenience === 'inconvenient';
            return (
              <div
                key={tz}
                className="p-3 rounded-xl border flex flex-col gap-1"
                style={{
                  backgroundColor: isInconvenient
                    ? 'var(--mc-apricot-soft)'
                    : isSource
                      ? 'var(--mc-mint-soft)'
                      : 'var(--mc-surface)',
                  borderColor: isInconvenient
                    ? 'var(--mc-apricot)'
                    : isSource
                      ? 'var(--mc-teal)'
                      : 'var(--mc-border)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate" style={{ color: 'var(--mc-ink)' }}>
                      {meta.city}
                      {isSource ? ' · Source' : ''}
                    </div>
                    <div className="text-[11px] mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tz} · {conv.offsetLabel}
                      {conv.isDst ? ' · DST' : ''}
                    </div>
                  </div>
                  {!isSource && (
                    <button
                      type="button"
                      onClick={() => removeParticipant(tz)}
                      aria-label={`${tV3('removeZoneLabel', lang)}: ${meta.city}`}
                      className="min-h-[30px] min-w-[30px] rounded-md flex items-center justify-center hover:bg-black/5"
                      style={{ color: 'var(--mc-ink-muted)' }}
                    >
                      <IconClose size={14} />
                    </button>
                  )}
                </div>
                <div className="flex items-baseline gap-2 pt-0.5 mc-tabular">
                  <span className="text-lg font-bold" style={{ color: 'var(--mc-ink)' }}>
                    {isAllDay ? tV3('typeAllDay', lang) : `${conv.startTime}–${conv.endTime}`}
                  </span>
                  {conv.dayDelta !== 0 && (
                    <span className="text-xs font-bold" style={{ color: 'var(--mc-apricot-ink)' }}>
                      {formatDayDeltaTag(conv.dayDelta, lang)}
                    </span>
                  )}
                </div>
                {isInconvenient && (
                  <div
                    className="flex items-center gap-1 text-[11px] font-semibold"
                    style={{ color: 'var(--mc-apricot-ink)' }}
                  >
                    <IconAlert size={13} />
                    <span>{tV3('inconvenientTimeWarning', lang)}</span>
                  </div>
                )}
              </div>
            );
          })}
        </section>

        {/* Visual 24-hour comparison timeline */}
        <section className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <h3 className="mc-serif text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tV3('comparisonTimeline', lang)}
            </h3>
            <div className="flex items-center gap-3 flex-wrap text-[11px]">
              {!isAllDay && hourGrid.overlapHours.size > 0 ? (
                <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--mc-teal)' }}>
                  <IconCheck size={13} />
                  <span>
                    {tV3('overlappingWorkHours', lang)}: {hourGrid.overlapHours.size}h
                  </span>
                </span>
              ) : (
                !isAllDay && (
                  <span className="flex items-center gap-1 font-semibold" style={{ color: 'var(--mc-apricot-ink)' }}>
                    <IconAlert size={13} />
                    <span>{tV3('noOverlapWarning', lang)}</span>
                  </span>
                )
              )}
              {inconvenientCount > 0 && !isAllDay && (
                <span style={{ color: 'var(--mc-apricot-ink)' }}>
                  · {inconvenientCount}× {tV3('inconvenientTimeWarning', lang)}
                </span>
              )}
            </div>
          </div>

          <div
            className="border mc-hairline rounded-xl overflow-hidden mc-scroll-x"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            <div className="min-w-[820px]">
              {hourGrid.rows.map((row) => (
                <div
                  key={row.tz}
                  className="grid items-center border-b last:border-b-0 mc-hairline"
                  style={{ gridTemplateColumns: '128px repeat(24, minmax(28px, 1fr))' }}
                >
                  <div className="px-2.5 py-2 text-xs font-semibold truncate border-e mc-hairline" style={{ color: 'var(--mc-ink)' }}>
                    {row.meta.city}
                  </div>
                  {row.cells.map((cell) => {
                    const bg = cell.isSelected
                      ? 'var(--mc-teal)'
                      : cell.isOverlap
                        ? 'var(--mc-mint)'
                        : cell.isWork
                          ? '#F1F7F4'
                          : 'transparent';
                    const fg = cell.isSelected
                      ? '#FFFDF8'
                      : cell.isNight
                        ? 'var(--mc-ink-muted)'
                        : 'var(--mc-ink)';
                    return (
                      <button
                        key={cell.hour}
                        type="button"
                        disabled={isAllDay}
                        onClick={() =>
                          setStartTime(`${String(cell.hour).padStart(2, '0')}:00`)
                        }
                        title={`${row.meta.city} ${cell.label}${cell.isOverlap ? ' · Overlap' : ''}${cell.isWork ? ' · Working hour' : ''}`}
                        className={`h-10 text-[10px] mc-tabular font-semibold border-e last:border-e-0 mc-hairline flex items-center justify-center transition-opacity hover:opacity-80 ${
                          !cell.isWork && !cell.isSelected ? 'mc-timeline-offhour' : ''
                        }`}
                        style={{ backgroundColor: bg, color: fg }}
                      >
                        {cell.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
          <p className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
            Teal = selected slot · Mint = overlapping working hours (09:00–17:00) · Hatched = outside working hours. Click any column to move the start hour.
          </p>
        </section>

        {/* Recurring weekly series across DST preview */}
        <section className="flex flex-col gap-2 pt-2 border-t mc-hairline">
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer min-h-[36px]">
            <input
              type="checkbox"
              checked={repeatWeekly}
              onChange={(e) => setRepeatWeekly(e.target.checked)}
              className="w-4 h-4 accent-[#00645C]"
            />
            <span>{tV3('repeatWeeklyDst', lang)} (6×)</span>
          </label>
          {repeatWeekly && recurringPreview.length > 0 && (
            <div className="mc-scroll-x border mc-hairline rounded-xl" style={{ backgroundColor: 'var(--mc-surface)' }}>
              <table className="w-full text-xs mc-tabular border-collapse">
                <thead>
                  <tr className="border-b mc-hairline" style={{ backgroundColor: 'var(--mc-ivory-strong)', color: 'var(--mc-ink-muted)' }}>
                    <th className="p-2 text-start font-semibold">{tV3('recurringDstPreview', lang)}</th>
                    {recurringPreview[0].cols.map((c) => (
                      <th key={c.tz} className="p-2 text-start font-semibold">
                        {getTimeZoneLabel(c.tz).city}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y mc-hairline">
                  {recurringPreview.map((occ) => (
                    <tr key={occ.occDate}>
                      <td className="p-2 font-sans font-semibold whitespace-nowrap" style={{ color: 'var(--mc-ink)' }}>
                        {formatDateShort(occ.occDate, lang)}
                      </td>
                      {occ.cols.map((c) => (
                        <td key={c.tz} className="p-2 whitespace-nowrap">
                          <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                            {isAllDay ? tV3('typeAllDay', lang) : `${c.conv.startTime}–${c.conv.endTime}`}
                          </span>
                          {c.conv.dayDelta !== 0 && (
                            <span className="ms-1 font-bold" style={{ color: 'var(--mc-apricot-ink)' }}>
                              {formatDayDeltaTag(c.conv.dayDelta, lang)}
                            </span>
                          )}
                          <span className="ms-1 text-[10px]" style={{ color: 'var(--mc-ink-muted)' }}>
                            {c.conv.offsetLabel}
                          </span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Note & Actions */}
        <label className="flex flex-col gap-1 text-xs font-semibold">
          <span>{tText(UI_COPY.eventNoteLabel, lang)}</span>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Agenda or participant reminder…"
            className="p-2.5 rounded-lg border mc-hairline text-xs font-normal"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
        </label>

        <div className="flex flex-wrap justify-end gap-2 pt-2 border-t mc-hairline">
          <button
            type="button"
            onClick={onClose}
            className="mc-interactive min-h-[42px] px-4 rounded-lg border mc-hairline text-sm font-semibold"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          >
            {tText(UI_COPY.cancel, lang)}
          </button>
          <button
            type="submit"
            className="mc-interactive min-h-[42px] px-5 rounded-lg text-sm font-semibold"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            {tV3('saveToCalendar', lang)}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};
