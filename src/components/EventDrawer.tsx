import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { formatDateLong, formatTimeRange } from '../calendar/dateUtils';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import {
  CalendarSymbol,
  IconAlert,
  IconBan,
  IconBasket,
  IconCar,
  IconCheck,
  IconClock,
  IconKey,
  IconLink,
  IconLock,
  IconMapPin,
  IconVideo,
} from '../calendar/icons';
import { ASSOCIATION_MEMBER_IDS, FAMILY_MEMBER_IDS } from '../calendar/seed';
import {
  canEditEvent,
  canSeeFamilyCoordination,
  canSeeVolunteerRoster,
  getOwnerPrivateConflicts,
  getSeatCounts,
  getVisibleCalendars,
  getVisibleLinksForEvent,
  isCoordinatorRole,
  isEventVisibleToRole,
} from '../calendar/selectors';
import {
  convertEventTime,
  formatDayDeltaTag,
  getTimeZoneLabel,
} from '../calendar/timezoneUtils';
import {
  BilingualText,
  CalendarState,
  MemberId,
  RsvpStatus,
  TravelMode,
  VolunteerAssignmentStatus,
  VolunteerRoleKey,
} from '../calendar/types';
import { WindowControlButtons } from './WindowManager';

interface EventDrawerProps {
  state: CalendarState;
  currentTimeZone?: string;
  isMinimized?: boolean;
  onMinimize?: () => void;
  onClose: () => void;
  onSelectEvent: (eventId: string) => void;
  onLinkEventToCalendar: (eventId: string, calendarId: string) => void;
  onUpdateRsvp: (eventId: string, memberId: MemberId, status: RsvpStatus) => void;
  onUpdateTravelMode: (eventId: string, memberId: MemberId, travelMode: TravelMode) => void;
  onToggleSeat: (eventId: string, memberId: MemberId) => void;
  onUpdateMeetingSpot: (eventId: string, spot: string) => void;
  onConfirmDeparture: (eventId: string, memberId: MemberId) => void;
  onShiftDeparture: (eventId: string, time: string) => void;
  onToggleBringItem: (eventId: string, itemId: string, memberId: MemberId) => void;
  onAddBringItem: (eventId: string, label: string, memberId: MemberId) => void;
  onSimulateMoveBreakfast: () => void;
  onRespondVolunteerRole: (
    eventId: string,
    role: VolunteerRoleKey,
    status: 'confirmed' | 'declined'
  ) => void;
  onAssignVolunteerRole: (eventId: string, role: VolunteerRoleKey, memberId: MemberId) => void;
  onToggleCancelEvent: (eventId: string) => void;
  onEditEvent: (eventId: string) => void;
  onDuplicateEvent: (eventId: string) => void;
  onDeleteEvent: (eventId: string) => void;
  onMoveEventToCalendar: (eventId: string, targetCalendarId: string) => void;
  onUpdatePrivateNote: (eventId: string, note: string) => void;
  onAddPrepTask: (eventId: string, label: string, privateOnly: boolean) => void;
  onTogglePrepTask: (eventId: string, taskId: string) => void;
  onDeletePrepTask: (eventId: string, taskId: string) => void;
}

const ROLE_LABELS: Record<VolunteerRoleKey, BilingualText> = {
  keys: UI_COPY.roleKeys,
  kitchen: UI_COPY.roleKitchen,
  collection: UI_COPY.roleCollection,
  backup: UI_COPY.roleBackup,
};

const STATUS_LABELS: Record<VolunteerAssignmentStatus, BilingualText> = {
  confirmed: UI_COPY.statusConfirmed,
  pending: UI_COPY.statusPending,
  declined: UI_COPY.statusDeclined,
  uncovered: UI_COPY.statusUncovered,
};

export const EventDrawer: React.FC<EventDrawerProps> = ({
  state,
  currentTimeZone = 'Europe/Vienna',
  isMinimized = false,
  onMinimize,
  onClose,
  onSelectEvent,
  onLinkEventToCalendar,
  onUpdateRsvp,
  onUpdateTravelMode,
  onToggleSeat,
  onUpdateMeetingSpot,
  onConfirmDeparture,
  onShiftDeparture,
  onToggleBringItem,
  onAddBringItem,
  onSimulateMoveBreakfast,
  onRespondVolunteerRole,
  onAssignVolunteerRole,
  onToggleCancelEvent,
  onEditEvent,
  onDuplicateEvent,
  onDeleteEvent,
  onMoveEventToCalendar,
  onUpdatePrivateNote,
  onAddPrepTask,
  onTogglePrepTask,
  onDeletePrepTask,
}) => {
  const lang = state.language;
  const event = state.events.find((e) => e.id === state.selectedEventId) ?? null;

  const personName = (id: MemberId) => state.people[id]?.name ?? id;
  const personShort = (id: MemberId) =>
    state.people[id] ? tText(state.people[id].shortLabel, lang) : id;

  // Quick member switcher strictly inside Family Breakfast coordination
  const defaultFamilyMember: MemberId =
    state.currentRole === 'maya' ? 'maya' : 'alex';
  const [actingFamilyMember, setActingFamilyMember] = useState<MemberId>(defaultFamilyMember);
  const [newBringItem, setNewBringItem] = useState('');
  const [newTaskLabel, setNewTaskLabel] = useState('');
  const [newTaskPrivate, setNewTaskPrivate] = useState(false);
  const [assignPick, setAssignPick] = useState<Record<string, MemberId>>({});
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const savedScrollRef = useRef(0);

  useLayoutEffect(() => {
    if (!isMinimized && scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = savedScrollRef.current;
    }
  }, [isMinimized]);

  useEffect(() => {
    if (state.currentRole === 'maya') setActingFamilyMember('maya');
    else if (state.currentRole === 'alex') setActingFamilyMember('alex');
  }, [state.currentRole]);

  if (!event) return null;

  const isVisible = isEventVisibleToRole(event, state.currentRole, state.calendars);

  // Content rendered inside both desktop drawer and mobile bottom sheet
  const renderBody = () => {
    if (!isVisible) {
      return (
        <div className="p-5 flex flex-col gap-3">
          <div
            className="p-4 rounded-xl border mc-hairline flex flex-col gap-2"
            style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
          >
            <div className="flex items-center gap-2 font-semibold text-sm" style={{ color: 'var(--mc-ink)' }}>
              <IconLock size={17} />
              <span>{tText(UI_COPY.restrictedTitle, lang)}</span>
            </div>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
              {tText(UI_COPY.restrictedBody, lang)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="mc-interactive self-start min-h-[44px] px-4 rounded-lg text-sm font-semibold"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            {tText(UI_COPY.close, lang)}
          </button>
        </div>
      );
    }

    const visibleLinks = getVisibleLinksForEvent(event, state.currentRole, state.calendars);
    const showFamily = canSeeFamilyCoordination(event, state.currentRole, state.calendars);
    const showRoster = canSeeVolunteerRoster(event, state.currentRole);
    const isCoordinator = isCoordinatorRole(state.currentRole);
    const ownerConflicts = getOwnerPrivateConflicts(event, state);
    const canLinkFamily =
      event.kind === 'breakfast' &&
      (state.currentRole === 'alex' || state.currentRole === 'maya') &&
      !event.calendarLinks.some((l) => l.calendarId === 'cal-family');
    const alreadyInFamily = event.calendarLinks.some((l) => l.calendarId === 'cal-family');
    const canLinkPersonal =
      event.kind === 'breakfast' &&
      state.currentRole === 'alex' &&
      !event.calendarLinks.some((l) => l.calendarId === 'cal-personal');
    const alreadyInPersonal = event.calendarLinks.some((l) => l.calendarId === 'cal-personal');

    const fc = event.familyCoordination;
    const activeMemberRsvp = fc?.rsvps[actingFamilyMember] ?? {
      memberId: actingFamilyMember,
      status: 'none' as RsvpStatus,
      travelMode: 'undecided' as TravelMode,
      needsSeat: false,
      updatedAt: '',
    };
    const seatCounts = getSeatCounts(event);

    const seriesSiblings = event.seriesId
      ? state.events
          .filter((e) => e.seriesId === event.seriesId)
          .sort((a, b) => a.date.localeCompare(b.date))
      : [];

    // Group family RSVPs cleanly into 4 separate buckets
    const rsvpGroups: Record<RsvpStatus, MemberId[]> = {
      going: [],
      maybe: [],
      cannot: [],
      none: [],
    };
    if (fc) {
      for (const memberId of FAMILY_MEMBER_IDS) {
        const st = fc.rsvps[memberId]?.status ?? 'none';
        rsvpGroups[st].push(memberId);
      }
    }

    return (
      <div className="p-5 flex flex-col gap-6 pb-10">
        {/* Status callouts */}
        {event.isCancelled && (
          <div
            className="p-3.5 rounded-xl border text-sm flex items-start gap-2.5 mc-cancelled-pattern"
            style={{
              backgroundColor: 'var(--mc-danger-soft)',
              borderColor: 'rgba(155, 44, 44, 0.3)',
              color: 'var(--mc-danger)',
            }}
          >
            <IconBan size={18} className="shrink-0 mt-0.5" />
            <div>
              <div className="font-semibold">{tText(UI_COPY.cancelledLabel, lang)}</div>
              {event.cancellationReason && (
                <p className="text-xs mt-1 leading-relaxed">
                  {tText(event.cancellationReason, lang)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Private conflict — STRICTLY owner only */}
        {ownerConflicts.map((conflict) => (
          <div
            key={conflict.id}
            className="p-3.5 rounded-xl border text-sm flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--mc-danger-soft)',
              borderColor: 'rgba(155, 44, 44, 0.35)',
              color: 'var(--mc-danger)',
            }}
          >
            <IconLock size={17} className="shrink-0 mt-0.5" />
            <div className="min-w-0">
              <div className="font-semibold text-xs">
                {tText(UI_COPY.privateConflictTitle, lang)}
              </div>
              <p className="text-xs mt-1 leading-relaxed">
                {tText(UI_COPY.privateConflictBody, lang)
                  .replace('{title}', tText(conflict.title, lang))
                  .replace('{time}', formatTimeRange(conflict.startTime, conflict.endTime))}
              </p>
            </div>
          </div>
        ))}

        {/* Event core metadata */}
        <section className="flex flex-col gap-2.5">
          {(() => {
            const sourceTz = event.sourceTimeZone ?? 'Europe/Vienna';
            const isAllDay = Boolean(event.isAllDay || event.eventType === 'all-day');
            const differsFromLocal = !isAllDay && sourceTz !== currentTimeZone;
            const localConv = differsFromLocal
              ? convertEventTime(event.date, event.startTime, event.endTime, sourceTz, currentTimeZone, { lang })
              : null;
            return (
              <div className="flex items-start gap-2 text-sm" style={{ color: 'var(--mc-ink)' }}>
                <IconClock size={16} className="shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold mc-tabular">
                    {formatDateLong(event.date, lang)}
                  </div>
                  <div className="mc-tabular text-sm" style={{ color: 'var(--mc-ink-muted)' }}>
                    {isAllDay ? tV3('typeAllDay', lang) : formatTimeRange(event.startTime, event.endTime)}
                    {' · '}
                    {sourceTz}
                    {event.movedFromTime && (
                      <span
                        className="ms-2 font-semibold"
                        style={{ color: 'var(--mc-apricot-ink)' }}
                      >
                        ({tText(UI_COPY.movedLabel, lang)}: {event.movedFromTime})
                      </span>
                    )}
                  </div>
                  {isAllDay && (
                    <div className="text-xs mt-0.5" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tV3('allDayNoShiftHint', lang)}
                    </div>
                  )}
                  {localConv && (
                    <div className="text-xs mt-1 font-semibold mc-tabular" style={{ color: 'var(--mc-teal)' }}>
                      {tV3('localEquivalentLabel', lang)} ({getTimeZoneLabel(currentTimeZone).city}):{' '}
                      {localConv.startTime}–{localConv.endTime}
                      {localConv.dayDelta !== 0 ? ` ${formatDayDeltaTag(localConv.dayDelta, lang)}` : ''}
                      {' · '}
                      {localConv.offsetLabel}
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          <div className="flex items-start gap-2 text-sm" style={{ color: 'var(--mc-ink)' }}>
            {event.eventType === 'online' ? (
              <IconVideo size={16} className="shrink-0 mt-0.5" />
            ) : (
              <IconMapPin size={16} className="shrink-0 mt-0.5" />
            )}
            <span>
              {tText(event.location, lang)}
              {event.eventType === 'online' && (
                <span className="text-xs ms-1.5 font-semibold" style={{ color: 'var(--mc-teal)' }}>
                  · {tV3('typeOnline', lang)}
                </span>
              )}
              {event.eventType === 'fixed-location' && (
                <span className="text-xs ms-1.5" style={{ color: 'var(--mc-ink-muted)' }}>
                  · {tV3('typeFixedLocation', lang)}
                </span>
              )}
            </span>
          </div>

          <p className="text-sm leading-relaxed pt-1" style={{ color: 'var(--mc-ink-muted)' }}>
            {tText(event.description, lang)}
          </p>

          {event.sensitiveTag && (
            <div
              className="flex items-center gap-1.5 text-xs font-semibold pt-1"
              style={{ color: 'var(--mc-ink)' }}
            >
              <IconLock size={14} />
              <span>{tText(event.sensitiveTag, lang)}</span>
            </div>
          )}

          {event.bookingOutsideScope && (
            <p
              className="text-xs leading-relaxed pt-1 border-t mc-hairline"
              style={{ color: 'var(--mc-ink-muted)' }}
            >
              {tText(UI_COPY.bookingOutsideScope, lang)}
            </p>
          )}

          {/* Event Management Actions (Edit, Duplicate, Move, Delete) */}
          {(() => {
            const editable = canEditEvent(event, state.currentRole, state.calendars);
            const moveTargets = getVisibleCalendars(state).filter(
              (c) => !event.calendarLinks.some((l) => l.calendarId === c.id)
            );
            if (!editable) {
              return (
                <p className="text-xs pt-2 border-t mc-hairline" style={{ color: 'var(--mc-ink-muted)' }}>
                  {tText(UI_COPY.noPermissionHint, lang)}
                </p>
              );
            }
            return (
              <div className="flex flex-col gap-2 pt-3 border-t mc-hairline">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEditEvent(event.id)}
                    className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                  >
                    {tText(UI_COPY.editLabel, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDuplicateEvent(event.id)}
                    className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                  >
                    {tText(UI_COPY.duplicateLabel, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleCancelEvent(event.id)}
                    className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold hover:bg-[#EFE9DC]"
                    style={{
                      backgroundColor: 'var(--mc-surface)',
                      color: event.isCancelled ? 'var(--mc-teal)' : 'var(--mc-apricot-ink)',
                    }}
                  >
                    {event.isCancelled
                      ? tText(UI_COPY.restoreLabel, lang)
                      : tText(UI_COPY.cancel, lang)}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEvent(event.id)}
                    className="mc-interactive min-h-[40px] px-3 rounded-lg border text-xs font-semibold hover:bg-[#FDECEC]"
                    style={{
                      backgroundColor: 'var(--mc-surface)',
                      color: 'var(--mc-danger)',
                      borderColor: 'rgba(155, 44, 44, 0.35)',
                    }}
                  >
                    {tText(UI_COPY.deleteLabel, lang)}
                  </button>
                </div>

                {moveTargets.length > 0 && (
                  <label className="flex items-center gap-2 text-xs">
                    <span className="shrink-0 font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.moveToCalendar, lang)}:
                    </span>
                    <select
                      defaultValue=""
                      onChange={(e) => {
                        if (!e.target.value) return;
                        onMoveEventToCalendar(event.id, e.target.value);
                        e.target.value = '';
                      }}
                      className="flex-1 min-w-0 min-h-[40px] px-2.5 rounded-lg border mc-hairline text-xs"
                      style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                    >
                      <option value="">—</option>
                      {moveTargets.map((c) => (
                        <option key={c.id} value={c.id}>
                          {tText(c.name, lang)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>
            );
          })()}
        </section>

        {/* Per-role Private Note & Preparation Tasks */}
        {state.currentRole !== 'visitor' && (
          <section className="flex flex-col gap-4 pt-4 border-t mc-hairline">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold flex items-center gap-1.5" style={{ color: 'var(--mc-ink)' }}>
                <IconLock size={13} />
                <span>{tText(UI_COPY.myPrivateNoteHeading, lang)}</span>
              </span>
              <span className="text-[11px] leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                {tText(UI_COPY.myPrivateNoteHint, lang)}
              </span>
              <textarea
                rows={2}
                value={event.privateNotes?.[state.currentRole] ?? ''}
                onChange={(e) => onUpdatePrivateNote(event.id, e.target.value)}
                placeholder={tText(UI_COPY.myPrivateNotePlaceholder, lang)}
                className="p-2.5 rounded-lg border mc-hairline text-xs leading-relaxed"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              />
            </label>

            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {tText(UI_COPY.prepTasksHeading, lang)}
              </h4>
              {(() => {
                const visibleTasks = (event.preparationTasks ?? []).filter(
                  (t) => !t.privateOnly || t.ownerId === state.currentRole
                );
                return visibleTasks.length > 0 ? (
                  <ul className="divide-y mc-hairline border-y mc-hairline">
                    {visibleTasks.map((task) => (
                      <li key={task.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                        <label className="flex items-start gap-2 cursor-pointer min-w-0 flex-1">
                          <input
                            type="checkbox"
                            checked={task.done}
                            onChange={() => onTogglePrepTask(event.id, task.id)}
                            className="mt-0.5 w-4 h-4 accent-[#00645C] shrink-0"
                          />
                          <span className="min-w-0">
                            <span
                              className={task.done ? 'line-through opacity-60' : ''}
                              style={{ color: 'var(--mc-ink)' }}
                            >
                              {task.label}
                            </span>
                            {task.privateOnly && (
                              <span className="ms-1.5 text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                                · {tText(UI_COPY.visibilityPrivate, lang)}
                              </span>
                            )}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => onDeletePrepTask(event.id, task.id)}
                          className="mc-interactive min-h-[34px] px-2 rounded text-[11px] font-semibold hover:bg-[#FDECEC]"
                          style={{ color: 'var(--mc-danger)' }}
                          aria-label={tText(UI_COPY.deleteLabel, lang)}
                        >
                          {tText(UI_COPY.remove, lang)}
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null;
              })()}

              <form
                className="flex flex-col gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newTaskLabel.trim()) return;
                  onAddPrepTask(event.id, newTaskLabel.trim(), newTaskPrivate);
                  setNewTaskLabel('');
                  setNewTaskPrivate(false);
                }}
              >
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newTaskLabel}
                    onChange={(e) => setNewTaskLabel(e.target.value)}
                    placeholder={tText(UI_COPY.prepTaskPlaceholder, lang)}
                    className="flex-1 min-w-0 min-h-[40px] px-3 rounded-lg border mc-hairline text-xs"
                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                  />
                  <button
                    type="submit"
                    className="mc-interactive min-h-[40px] px-3.5 rounded-lg text-xs font-semibold shrink-0"
                    style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                  >
                    {tText(UI_COPY.bringAdd, lang)}
                  </button>
                </div>
                <label className="flex items-center gap-2 text-[11px] cursor-pointer" style={{ color: 'var(--mc-ink-muted)' }}>
                  <input
                    type="checkbox"
                    checked={newTaskPrivate}
                    onChange={(e) => setNewTaskPrivate(e.target.checked)}
                    className="w-3.5 h-3.5 accent-[#00645C]"
                  />
                  <span>{tText(UI_COPY.prepTaskPrivateOption, lang)}</span>
                </label>
              </form>
            </div>
          </section>
        )}

        {/* Single Source of Truth: Linked calendars & separate notes */}
        <section className="flex flex-col gap-3 pt-4 border-t mc-hairline">
          <div>
            <h3
              className="mc-serif text-base font-semibold flex items-center gap-2"
              style={{ color: 'var(--mc-ink)' }}
            >
              <IconLink size={16} />
              <span>{tText(UI_COPY.audienceNotesHeading, lang)}</span>
            </h3>
            <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
              {tText(UI_COPY.audienceNotesIntro, lang)}
            </p>
          </div>

          <div className="flex flex-col gap-2">
            {visibleLinks.map(({ link, calendar }) => (
              <div
                key={calendar.id}
                className="p-3 rounded-lg border mc-hairline"
                style={{ backgroundColor: 'var(--mc-surface)' }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="flex items-center gap-2 text-xs font-semibold min-w-0"
                    style={{ color: calendar.textColor }}
                  >
                    <CalendarSymbol symbol={calendar.symbol} size={14} />
                    <span className="truncate">{tText(calendar.name, lang)}</span>
                  </span>
                  <span
                    className="text-[11px] shrink-0"
                    style={{ color: 'var(--mc-ink-muted)' }}
                  >
                    {tText(link.audienceLabel, lang)}
                  </span>
                </div>
                <p
                  className="text-xs mt-1.5 leading-relaxed"
                  style={{ color: 'var(--mc-ink)' }}
                >
                  {tText(link.note, lang)}
                </p>
              </div>
            ))}
          </div>

          {/* Link breakfast to Family and/or Personal */}
          {event.kind === 'breakfast' && state.currentRole !== 'visitor' && (
            <div className="flex flex-wrap gap-2">
              {canLinkFamily && (
                <button
                  type="button"
                  onClick={() => onLinkEventToCalendar(event.id, 'cal-family')}
                  className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold"
                  style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                >
                  {tText(UI_COPY.addToFamilyBtn, lang)}
                </button>
              )}
              {alreadyInFamily && showFamily && (
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold py-2"
                  style={{ color: 'var(--mc-teal)' }}
                >
                  <IconCheck size={14} />
                  <span>{tText(UI_COPY.alreadyInFamily, lang)}</span>
                </span>
              )}
              {canLinkPersonal && (
                <button
                  type="button"
                  onClick={() => onLinkEventToCalendar(event.id, 'cal-personal')}
                  className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border mc-hairline hover:bg-[#EFE9DC]"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-surface)' }}
                >
                  {tText(UI_COPY.addToPersonalBtn, lang)}
                </button>
              )}
              {alreadyInPersonal && state.currentRole === 'alex' && (
                <span
                  className="inline-flex items-center gap-1.5 text-xs font-semibold py-2"
                  style={{ color: 'var(--mc-ink-muted)' }}
                >
                  <IconCheck size={14} />
                  <span>{tText(UI_COPY.alreadyInPersonal, lang)}</span>
                </span>
              )}
            </div>
          )}
        </section>

        {/* DEMO 1: Family Breakfast Coordination */}
        {showFamily && fc && (
          <section className="flex flex-col gap-5 pt-4 border-t mc-hairline">
            <div>
              <h3 className="mc-serif text-lg font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {tText(UI_COPY.familyCoordHeading, lang)}
              </h3>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                {tText(UI_COPY.familyPrivateNotice, lang)}
              </p>
            </div>

            {/* 4 separate RSVP buckets */}
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  ['going', UI_COPY.rsvpGoing, 'var(--mc-mint-soft)', 'var(--mc-teal)'],
                  ['maybe', UI_COPY.rsvpMaybe, 'var(--mc-apricot-soft)', 'var(--mc-apricot-ink)'],
                  ['cannot', UI_COPY.rsvpCannot, 'var(--mc-danger-soft)', 'var(--mc-danger)'],
                  ['none', UI_COPY.rsvpNone, 'var(--mc-ivory-strong)', 'var(--mc-ink-muted)'],
                ] as const
              ).map(([statusKey, labelObj, bg, ink]) => {
                const members = rsvpGroups[statusKey];
                return (
                  <div
                    key={statusKey}
                    className="p-2.5 rounded-lg border mc-hairline"
                    style={{ backgroundColor: bg }}
                  >
                    <div className="flex items-center justify-between text-xs font-semibold" style={{ color: ink }}>
                      <span>{tText(labelObj, lang)}</span>
                      <span className="mc-tabular">{members.length}</span>
                    </div>
                    <div className="mt-1 text-xs leading-snug" style={{ color: 'var(--mc-ink)' }}>
                      {members.length > 0
                        ? members.map((id) => personShort(id)).join(', ')
                        : '—'}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick member switch for demoing replies/seats/items */}
            <div className="flex flex-col gap-3 p-3.5 rounded-xl border mc-hairline" style={{ backgroundColor: 'var(--mc-surface)' }}>
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
                  {tText(UI_COPY.switchMemberLabel, lang)}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FAMILY_MEMBER_IDS.map((mId) => {
                    const active = actingFamilyMember === mId;
                    return (
                      <button
                        key={mId}
                        type="button"
                        onClick={() => setActingFamilyMember(mId)}
                        className="mc-interactive min-h-[40px] px-3 rounded-lg text-xs font-semibold border"
                        style={{
                          backgroundColor: active ? 'var(--mc-ink)' : 'transparent',
                          color: active ? '#FFFDF8' : 'var(--mc-ink)',
                          borderColor: active ? 'var(--mc-ink)' : 'var(--mc-border)',
                        }}
                      >
                        {personName(mId)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* RSVP choice */}
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.yourResponseLabel, lang)} ({personShort(actingFamilyMember)})
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['going', UI_COPY.rsvpGoing],
                      ['maybe', UI_COPY.rsvpMaybe],
                      ['cannot', UI_COPY.rsvpCannot],
                    ] as const
                  ).map(([statusKey, labelObj]) => {
                    const active = activeMemberRsvp.status === statusKey;
                    return (
                      <button
                        key={statusKey}
                        type="button"
                        onClick={() => onUpdateRsvp(event.id, actingFamilyMember, statusKey)}
                        className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold border"
                        style={{
                          backgroundColor: active ? 'var(--mc-teal)' : 'transparent',
                          color: active ? '#FFFDF8' : 'var(--mc-ink)',
                          borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                        }}
                      >
                        {tText(labelObj, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Independent Together / Separately choice */}
              <div className="flex flex-col gap-1.5 pt-2 border-t mc-hairline">
                <span className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  {tText(UI_COPY.travelChoiceLabel, lang)}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['together', UI_COPY.travelTogether],
                      ['separately', UI_COPY.travelSeparately],
                      ['undecided', UI_COPY.travelUndecided],
                    ] as const
                  ).map(([modeKey, labelObj]) => {
                    const active = activeMemberRsvp.travelMode === modeKey;
                    return (
                      <button
                        key={modeKey}
                        type="button"
                        onClick={() => onUpdateTravelMode(event.id, actingFamilyMember, modeKey)}
                        className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold border"
                        style={{
                          backgroundColor: active ? 'var(--mc-mint)' : 'transparent',
                          color: active ? 'var(--mc-ink)' : 'var(--mc-ink-muted)',
                          borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                        }}
                      >
                        {tText(labelObj, lang)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Private meeting spot & 09:20 departure */}
            <div className="flex flex-col gap-3">
              <h4 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                {tText(UI_COPY.meetingHeading, lang)}
              </h4>

              {fc.departureNeedsConfirmation && (
                <div
                  className="p-3.5 rounded-xl border text-xs flex flex-col gap-2.5"
                  style={{
                    backgroundColor: 'var(--mc-apricot-soft)',
                    borderColor: 'rgba(229, 140, 82, 0.55)',
                    color: 'var(--mc-apricot-ink)',
                  }}
                >
                  <div className="flex items-start gap-2 font-semibold">
                    <IconAlert size={16} className="shrink-0 mt-0.5" />
                    <span>
                      {tText(UI_COPY.departureNeedsConfirm, lang).replace('{time}', fc.departureTime)}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => onConfirmDeparture(event.id, actingFamilyMember)}
                      className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold"
                      style={{ backgroundColor: 'var(--mc-apricot-ink)', color: '#FFFDF8' }}
                    >
                      {tText(UI_COPY.confirmKeepDeparture, lang)} ({fc.departureTime})
                    </button>
                    <button
                      type="button"
                      onClick={() => onShiftDeparture(event.id, '10:20')}
                      className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold border"
                      style={{
                        backgroundColor: 'var(--mc-surface)',
                        color: 'var(--mc-ink)',
                        borderColor: 'var(--mc-border-strong)',
                      }}
                    >
                      {tText(UI_COPY.updateDepartureBtn, lang)}
                    </button>
                  </div>
                </div>
              )}

              <label className="flex flex-col gap-1">
                <span className="text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
                  {tText(UI_COPY.meetingSpotLabel, lang)}
                </span>
                <input
                  type="text"
                  value={fc.meetingSpot}
                  onChange={(e) => onUpdateMeetingSpot(event.id, e.target.value)}
                  className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
              </label>

              <div className="flex items-center justify-between text-sm">
                <span style={{ color: 'var(--mc-ink-muted)' }}>
                  {tText(UI_COPY.departureTimeLabel, lang)}
                </span>
                <span className="font-semibold mc-tabular" style={{ color: 'var(--mc-ink)' }}>
                  {fc.departureTime}
                </span>
              </div>
              {!fc.departureNeedsConfirmation && fc.departureConfirmedBy.length > 0 && (
                <div className="text-xs" style={{ color: 'var(--mc-teal)' }}>
                  {tText(UI_COPY.departureConfirmedStatus, lang)}:{' '}
                  {fc.departureConfirmedBy.map((id) => personShort(id)).join(', ')}
                </div>
              )}
            </div>

            {/* 2 available seats (overbooking blocked) */}
            <div className="flex flex-col gap-2.5 pt-3 border-t mc-hairline">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--mc-ink)' }}>
                  <IconCar size={16} />
                  <span>{tText(UI_COPY.seatsHeading, lang)}</span>
                </h4>
                <span className="text-xs font-semibold mc-tabular" style={{ color: seatCounts.free === 0 ? 'var(--mc-danger)' : 'var(--mc-teal)' }}>
                  {tText(UI_COPY.seatsAvailableText, lang)
                    .replace('{free}', String(seatCounts.free))
                    .replace('{total}', String(seatCounts.total))}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                  {tText(UI_COPY.takenBy, lang)}:{' '}
                  {Object.values(fc.rsvps)
                    .filter((r) => r.needsSeat && r.status !== 'cannot')
                    .map((r) => personShort(r.memberId))
                    .join(', ') || '—'}
                </div>

                <button
                  type="button"
                  onClick={() => onToggleSeat(event.id, actingFamilyMember)}
                  disabled={!activeMemberRsvp.needsSeat && seatCounts.free === 0}
                  className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    backgroundColor: activeMemberRsvp.needsSeat
                      ? 'var(--mc-ivory-strong)'
                      : 'var(--mc-teal)',
                    color: activeMemberRsvp.needsSeat ? 'var(--mc-ink)' : '#FFFDF8',
                    borderColor: activeMemberRsvp.needsSeat
                      ? 'var(--mc-border-strong)'
                      : 'var(--mc-teal)',
                  }}
                >
                  {activeMemberRsvp.needsSeat
                    ? `${tText(UI_COPY.releaseSeatBtn, lang)} (${personShort(actingFamilyMember)})`
                    : `${tText(UI_COPY.claimSeatBtn, lang)} (${personShort(actingFamilyMember)})`}
                </button>
              </div>

              {seatCounts.free === 0 && !activeMemberRsvp.needsSeat && (
                <p className="text-xs font-semibold" style={{ color: 'var(--mc-danger)' }}>
                  {tText(UI_COPY.seatFullWarning, lang).replace('{total}', String(seatCounts.total))}
                </p>
              )}
            </div>

            {/* Bring items */}
            <div className="flex flex-col gap-2.5 pt-3 border-t mc-hairline">
              <h4 className="text-sm font-semibold flex items-center gap-2" style={{ color: 'var(--mc-ink)' }}>
                <IconBasket size={16} />
                <span>{tText(UI_COPY.bringHeading, lang)}</span>
              </h4>

              <ul className="divide-y mc-hairline">
                {fc.bringItems.map((item) => {
                  const claimedByMe = item.claimedBy === actingFamilyMember;
                  return (
                    <li
                      key={item.id}
                      className="py-2 flex items-center justify-between gap-2 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-medium break-words" style={{ color: 'var(--mc-ink)' }}>
                          {item.label}
                        </div>
                        <div className="text-xs" style={{ color: item.claimedBy ? 'var(--mc-teal)' : 'var(--mc-ink-muted)' }}>
                          {item.claimedBy
                            ? personName(item.claimedBy)
                            : tText(UI_COPY.bringUnclaimed, lang)}
                        </div>
                      </div>
                      {(claimedByMe || item.claimedBy === null) && (
                        <button
                          type="button"
                          onClick={() => onToggleBringItem(event.id, item.id, actingFamilyMember)}
                          className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold border mc-hairline shrink-0 hover:bg-[#EFE9DC]"
                          style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-surface)' }}
                        >
                          {claimedByMe
                            ? tText(UI_COPY.bringRelease, lang)
                            : tText(UI_COPY.bringClaim, lang)}
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>

              <form
                className="flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newBringItem.trim()) return;
                  onAddBringItem(event.id, newBringItem, actingFamilyMember);
                  setNewBringItem('');
                }}
              >
                <input
                  type="text"
                  value={newBringItem}
                  onChange={(e) => setNewBringItem(e.target.value)}
                  placeholder={tText(UI_COPY.bringPlaceholder, lang)}
                  className="flex-1 min-w-0 min-h-[44px] px-3 rounded-lg border mc-hairline text-sm"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
                <button
                  type="submit"
                  className="mc-interactive min-h-[44px] px-4 rounded-lg text-xs font-semibold shrink-0"
                  style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                >
                  {tText(UI_COPY.bringAdd, lang)}
                </button>
              </form>
            </div>
          </section>
        )}

        {/* Organiser time move simulation for Breakfast */}
        {event.kind === 'breakfast' && state.currentRole !== 'visitor' && (
          <section
            className="p-4 rounded-xl border mc-hairline flex flex-col gap-2.5"
            style={{ backgroundColor: state.breakfastMoved ? 'var(--mc-mint-soft)' : 'var(--mc-ivory-strong)' }}
          >
            <h4 className="text-xs font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tText(UI_COPY.organiserSimHeading, lang)}
            </h4>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
              {state.breakfastMoved
                ? tText(UI_COPY.movedDoneNotice, lang).replace(
                    '{old}',
                    event.movedFromTime ?? '10:00–12:00'
                  )
                : tText(UI_COPY.organiserSimBody, lang)}
            </p>
            {!state.breakfastMoved && (
              <button
                type="button"
                onClick={onSimulateMoveBreakfast}
                className="mc-interactive self-start min-h-[44px] px-4 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: 'var(--mc-apricot-ink)', color: '#FFFDF8' }}
              >
                {tText(UI_COPY.simulateMoveBtn, lang)}
              </button>
            )}
          </section>
        )}

        {/* DEMO 2: Volunteer Lunch Roster */}
        {event.kind === 'volunteer-lunch' && (
          <section className="flex flex-col gap-4 pt-4 border-t mc-hairline">
            {!showRoster ? (
              <div
                className="p-4 rounded-xl border mc-hairline text-sm leading-relaxed flex items-start gap-2.5"
                style={{ backgroundColor: 'var(--mc-ivory-strong)', color: 'var(--mc-ink-muted)' }}
              >
                <IconLock size={16} className="shrink-0 mt-0.5" />
                <span>{tText(UI_COPY.visitorHiddenRoster, lang)}</span>
              </div>
            ) : event.volunteerMeta ? (
              <>
                <div>
                  <h3 className="mc-serif text-lg font-semibold flex items-center gap-2" style={{ color: 'var(--mc-ink)' }}>
                    <IconKey size={17} />
                    <span>{tText(UI_COPY.volunteerHeading, lang)}</span>
                  </h3>
                  {isCoordinator && (
                    <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.coordinatorTip, lang)}
                    </p>
                  )}
                </div>

                {/* 4 assignments */}
                <ul className="divide-y mc-hairline border-y mc-hairline">
                  {event.volunteerMeta.assignments.map((assignment) => {
                    const isMine = assignment.memberId === state.currentRole;
                    const memberName = assignment.memberId
                      ? personName(assignment.memberId)
                      : tText(UI_COPY.statusUncovered, lang);
                    const statusColor =
                      assignment.status === 'confirmed'
                        ? 'var(--mc-teal)'
                        : assignment.status === 'uncovered' || assignment.status === 'declined'
                          ? 'var(--mc-danger)'
                          : 'var(--mc-apricot-ink)';

                    return (
                      <li key={assignment.role} className="py-3 flex flex-col gap-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                              {tText(ROLE_LABELS[assignment.role], lang)}
                              {isMine && (
                                <span className="ms-2 text-xs font-medium" style={{ color: 'var(--mc-teal)' }}>
                                  · {tText(UI_COPY.yourRoleBadge, lang)}
                                </span>
                              )}
                            </div>
                            <div className="text-sm break-words" style={{ color: assignment.memberId ? 'var(--mc-ink)' : 'var(--mc-danger)' }}>
                              {memberName}
                            </div>
                          </div>
                          <span
                            className="text-xs font-semibold shrink-0 pt-0.5"
                            style={{ color: statusColor }}
                          >
                            {tText(STATUS_LABELS[assignment.status], lang)}
                          </span>
                        </div>

                        {/* Own assignment confirm/decline */}
                        {isMine && !event.isCancelled && (
                          <div className="flex flex-wrap gap-2">
                            {assignment.status !== 'confirmed' && (
                              <button
                                type="button"
                                onClick={() =>
                                  onRespondVolunteerRole(event.id, assignment.role, 'confirmed')
                                }
                                className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold"
                                style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                              >
                                {tText(UI_COPY.confirm, lang)}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onRespondVolunteerRole(event.id, assignment.role, 'declined')
                              }
                              className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold border mc-hairline hover:bg-[#FDECEC]"
                              style={{ color: 'var(--mc-danger)', backgroundColor: 'var(--mc-surface)' }}
                            >
                              {tText(UI_COPY.decline, lang)}
                            </button>
                          </div>
                        )}

                        {/* Coordinator fill uncovered role */}
                        {isCoordinator && !event.isCancelled && (assignment.status === 'uncovered' || assignment.status === 'declined') && (
                          <div className="flex flex-wrap gap-2 items-center">
                            <select
                              aria-label={`${tText(UI_COPY.assignBtn, lang)} ${tText(ROLE_LABELS[assignment.role], lang)}`}
                              value={assignPick[assignment.role] ?? 'berta'}
                              onChange={(e) =>
                                setAssignPick((prev) => ({
                                  ...prev,
                                  [assignment.role]: e.target.value as MemberId,
                                }))
                              }
                              className="min-h-[44px] px-3 rounded-lg border mc-hairline text-xs flex-1 min-w-[160px]"
                              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                            >
                              {Array.from(
                                new Set([
                                  ...ASSOCIATION_MEMBER_IDS,
                                  ...Object.keys(state.people).filter(
                                    (id) => id !== 'visitor' && state.people[id]?.isDynamicFictional
                                  ),
                                ])
                              ).map((mId) => (
                                <option key={mId} value={mId}>
                                  {personName(mId)}
                                </option>
                              ))}
                            </select>
                            <button
                              type="button"
                              onClick={() =>
                                onAssignVolunteerRole(
                                  event.id,
                                  assignment.role,
                                  assignPick[assignment.role] ?? 'berta'
                                )
                              }
                              className="mc-interactive min-h-[44px] px-3.5 rounded-lg text-xs font-semibold shrink-0"
                              style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                            >
                              {tText(UI_COPY.assignBtn, lang)}
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* Internal note */}
                <div className="p-3 rounded-lg border mc-hairline text-xs leading-relaxed" style={{ backgroundColor: 'var(--mc-ivory-strong)' }}>
                  <div className="font-semibold mb-1" style={{ color: 'var(--mc-ink)' }}>
                    {tText(UI_COPY.internalNotesLabel, lang)}
                  </div>
                  <p style={{ color: 'var(--mc-ink-muted)' }}>
                    {tText(event.volunteerMeta.internalNote, lang)}
                  </p>
                </div>

                {/* Cancel single Wednesday only */}
                {isCoordinator && (
                  <div className="flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCancelEvent(event.id)}
                      className="mc-interactive self-start min-h-[44px] px-4 rounded-lg text-xs font-semibold border"
                      style={{
                        backgroundColor: event.isCancelled ? 'var(--mc-teal)' : 'var(--mc-danger-soft)',
                        color: event.isCancelled ? '#FFFDF8' : 'var(--mc-danger)',
                        borderColor: event.isCancelled ? 'var(--mc-teal)' : 'rgba(155, 44, 44, 0.35)',
                      }}
                    >
                      {event.isCancelled
                        ? tText(UI_COPY.restoreThisDate, lang)
                        : tText(UI_COPY.cancelThisDate, lang)}
                    </button>
                    <p className="text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.seriesNextSafe, lang)}
                    </p>
                  </div>
                )}

                {/* Other dates in the weekly series */}
                {seriesSiblings.length > 1 && (
                  <div className="flex flex-col gap-2 pt-2">
                    <h4 className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
                      {tText(UI_COPY.volunteerOtherDates, lang)}
                    </h4>
                    <div className="flex flex-col gap-1">
                      {seriesSiblings.slice(0, 4).map((sib) => {
                        const isCurrent = sib.id === event.id;
                        return (
                          <button
                            key={sib.id}
                            type="button"
                            onClick={() => onSelectEvent(sib.id)}
                            className="mc-interactive min-h-[44px] px-3 rounded-lg flex items-center justify-between text-xs border"
                            style={{
                              backgroundColor: isCurrent ? 'var(--mc-mint-soft)' : 'var(--mc-surface)',
                              borderColor: isCurrent ? 'var(--mc-teal)' : 'var(--mc-border)',
                              color: sib.isCancelled ? 'var(--mc-danger)' : 'var(--mc-ink)',
                            }}
                          >
                            <span className={`font-medium mc-tabular ${sib.isCancelled ? 'line-through' : ''}`}>
                              {formatDateLong(sib.date, lang)} · {sib.startTime}
                            </span>
                            <span className="font-semibold">
                              {sib.isCancelled
                                ? tText(UI_COPY.cancelledLabel, lang)
                                : lang === 'de'
                                  ? 'Aktiv'
                                  : 'Active'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            ) : null}
          </section>
        )}

        {/* Change history */}
        {event.changeHistory.length > 0 && (
          <section className="flex flex-col gap-2 pt-4 border-t mc-hairline">
            <h4 className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
              {tText(UI_COPY.changesHeading, lang)}
            </h4>
            <ul className="flex flex-col gap-1.5 text-xs leading-relaxed" style={{ color: 'var(--mc-ink)' }}>
              {event.changeHistory.map((item, idx) => (
                <li key={idx} className="py-1 border-b last:border-b-0 mc-hairline">
                  {tText(item, lang)}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    );
  };

  return (
    <div hidden={isMinimized} aria-hidden={isMinimized || undefined} className={isMinimized ? 'hidden' : 'contents'}>
      {/* Mobile backdrop */}
      <div
        className="lg:hidden fixed inset-0 z-40 mc-animate-fade"
        style={{ backgroundColor: 'rgba(21, 63, 61, 0.35)' }}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Desktop docked drawer / Mobile bottom sheet */}
      <aside
        role="dialog"
        aria-modal="false"
        aria-label={isVisible ? tText(event.title, lang) : tText(UI_COPY.restrictedTitle, lang)}
        className="fixed inset-x-0 bottom-0 max-h-[88vh] rounded-t-2xl z-50 flex flex-col border-t mc-hairline mc-animate-sheet lg:static lg:max-h-none lg:rounded-none lg:w-[410px] lg:shrink-0 lg:border-t-0 lg:border-s lg:animate-none"
        style={{ backgroundColor: 'var(--mc-ivory)' }}
      >
        {/* Mobile drag affordance */}
        <div className="lg:hidden flex justify-center pt-2.5 pb-1 shrink-0" aria-hidden="true">
          <div className="w-10 h-1 rounded-full" style={{ backgroundColor: 'var(--mc-border-strong)' }} />
        </div>

        {/* Drawer header — window controls pinned upper-right in both LTR and RTL */}
        <div
          dir="ltr"
          className="px-4 sm:px-5 py-3.5 border-b mc-hairline flex items-start justify-between gap-3 shrink-0"
        >
          <div dir="auto" className="min-w-0 flex-1 text-start">
            <div className="text-xs font-medium" style={{ color: 'var(--mc-ink-muted)' }}>
              {tText(UI_COPY.detailsHeading, lang)}
            </div>
            <h2
              className="mc-serif text-xl font-semibold leading-snug break-words mt-0.5"
              style={{ color: 'var(--mc-ink)' }}
            >
              {isVisible ? tText(event.title, lang) : tText(UI_COPY.visibilityPrivate, lang)}
            </h2>
          </div>

          <WindowControlButtons
            onMinimize={
              onMinimize
                ? () => {
                    if (scrollBodyRef.current) {
                      savedScrollRef.current = scrollBodyRef.current.scrollTop;
                    }
                    onMinimize();
                  }
                : undefined
            }
            onClose={onClose}
            minimizeLabel={tV3('minimize', lang)}
            closeLabel={tText(UI_COPY.close, lang)}
          />
        </div>

        {/* Scrollable body */}
        <div
          ref={scrollBodyRef}
          onScroll={(e) => {
            if (!isMinimized) savedScrollRef.current = e.currentTarget.scrollTop;
          }}
          className="flex-1 overflow-y-auto"
        >
          {renderBody()}
        </div>
      </aside>
    </div>
  );
};
