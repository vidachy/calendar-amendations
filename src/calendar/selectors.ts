import { isTimeInQuietHours, timesOverlap } from './dateUtils';
import {
  CalendarDefinition,
  CalendarMemberRole,
  CalendarState,
  EventRecord,
  MemberId,
  NotificationItem,
  Person,
  RoleId,
} from './types';

export function getPerson(state: Pick<CalendarState, 'people'>, id: MemberId | 'visitor'): Person | undefined {
  return state.people[id];
}

export function getMemberCalendarRole(
  cal: CalendarDefinition,
  role: RoleId
): CalendarMemberRole | null {
  if (role === 'visitor') {
    return cal.visibleToVisitor && cal.visibility === 'public' ? 'guest' : null;
  }
  const memberId = role as MemberId;
  if (cal.ownerId === memberId) return 'owner';
  if (cal.memberRoles?.[memberId]) return cal.memberRoles[memberId];
  if (cal.memberIds.includes(memberId)) return 'participant';
  return null;
}

export function canEditCalendar(cal: CalendarDefinition, role: RoleId): boolean {
  const r = getMemberCalendarRole(cal, role);
  return r === 'owner' || r === 'administrator';
}

export function canDeleteOrTransferCalendar(cal: CalendarDefinition, role: RoleId): boolean {
  return getMemberCalendarRole(cal, role) === 'owner';
}

export function canManageMembers(cal: CalendarDefinition, role: RoleId): boolean {
  const r = getMemberCalendarRole(cal, role);
  return r === 'owner' || r === 'administrator' || r === 'coordinator';
}

export function canEditEventsInCalendar(cal: CalendarDefinition, role: RoleId): boolean {
  const r = getMemberCalendarRole(cal, role);
  return r === 'owner' || r === 'administrator' || r === 'coordinator' || r === 'editor';
}

export function canLeaveCalendar(cal: CalendarDefinition, role: RoleId): boolean {
  if (role === 'visitor') return false;
  return cal.ownerId !== role && cal.memberIds.includes(role);
}

export function canEditEvent(
  event: EventRecord,
  role: RoleId,
  calendars: CalendarDefinition[]
): boolean {
  if (role === 'visitor') return false;
  if (event.organiserId === role) return true;
  return event.calendarLinks.some((link) => {
    const cal = calendars.find((c) => c.id === link.calendarId);
    return cal ? canEditEventsInCalendar(cal, role) : false;
  });
}

export function isCalendarVisibleToRole(
  cal: CalendarDefinition,
  role: RoleId,
  includeArchived = false
): boolean {
  if (cal.isArchived && !includeArchived) return false;
  if (role === 'visitor') {
    return cal.visibleToVisitor && cal.visibility === 'public';
  }
  const memberId = role as MemberId;
  if (cal.visibility === 'public') return true;
  if (cal.ownerId === memberId) return true;
  return cal.memberIds.includes(memberId);
}

export function getVisibleCalendars(
  state: CalendarState,
  includeArchived = false
): CalendarDefinition[] {
  return state.calendars.filter((cal) =>
    isCalendarVisibleToRole(cal, state.currentRole, includeArchived || state.showArchivedCalendars)
  );
}

export function isEventVisibleToRole(
  event: EventRecord,
  role: RoleId,
  calendars: CalendarDefinition[]
): boolean {
  if (role === 'visitor') {
    return event.isPublic && !event.privateOwnerOnly;
  }
  const memberId = role as MemberId;
  if (event.privateOwnerOnly && event.organiserId !== memberId) {
    return false;
  }
  if (event.isPublic) return true;
  // Visible if any linked non-archived (or owned archived) calendar is visible to the current role
  return event.calendarLinks.some((link) => {
    const cal = calendars.find((c) => c.id === link.calendarId);
    if (!cal) return false;
    return isCalendarVisibleToRole(cal, role, true);
  });
}

export function getVisibleEvents(
  state: CalendarState,
  respectFilter = true
): EventRecord[] {
  const visibleCalIds = new Set(
    getVisibleCalendars(state)
      .filter((cal) => !respectFilter || state.activeCalendarFilterIds[cal.id] !== false)
      .map((cal) => cal.id)
  );

  return state.events
    .filter((evt) => isEventVisibleToRole(evt, state.currentRole, state.calendars))
    .filter((evt) => {
      if (!respectFilter) return true;
      return evt.calendarLinks.some((link) => visibleCalIds.has(link.calendarId));
    })
    .sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.startTime.localeCompare(b.startTime);
    });
}

export function getVisibleLinksForEvent(
  event: EventRecord,
  role: RoleId,
  calendars: CalendarDefinition[]
) {
  return event.calendarLinks
    .map((link) => ({
      link,
      calendar: calendars.find((c) => c.id === link.calendarId),
    }))
    .filter(
      (entry): entry is { link: EventRecord['calendarLinks'][number]; calendar: CalendarDefinition } =>
        Boolean(entry.calendar && isCalendarVisibleToRole(entry.calendar, role, true))
    );
}

export function canSeeFamilyCoordination(
  event: EventRecord,
  role: RoleId,
  calendars: CalendarDefinition[]
): boolean {
  if (role === 'visitor' || !event.familyCoordination) return false;
  const familyCalId = event.familyCoordination.calendarId;
  const isLinkedToFamily = event.calendarLinks.some((l) => l.calendarId === familyCalId);
  if (!isLinkedToFamily) return false;
  const familyCal = calendars.find((c) => c.id === familyCalId);
  if (!familyCal) return false;
  return familyCal.memberIds.includes(role as MemberId);
}

export function canSeeVolunteerRoster(event: EventRecord, role: RoleId): boolean {
  if (role === 'visitor') return false;
  if (!event.volunteerMeta) return false;
  return role === 'alex' || role === 'nora';
}

export function isCoordinatorRole(role: RoleId): boolean {
  return role === 'nora';
}

export function getOwnerPrivateConflicts(
  event: EventRecord,
  state: CalendarState
): EventRecord[] {
  if (state.currentRole === 'visitor') return [];
  const memberId = state.currentRole as MemberId;
  if (event.isCancelled) return [];

  return state.events.filter((other) => {
    if (other.id === event.id) return false;
    if (other.isCancelled) return false;
    if (!other.privateOwnerOnly || other.organiserId !== memberId) return false;
    if (other.date !== event.date) return false;
    return timesOverlap(event.startTime, event.endTime, other.startTime, other.endTime);
  });
}

export function getSeatCounts(event: EventRecord): { taken: number; free: number; total: number } {
  const fc = event.familyCoordination;
  if (!fc) return { taken: 0, free: 0, total: 0 };
  const taken = Object.values(fc.rsvps).filter((r) => r.needsSeat && r.status !== 'cannot').length;
  const total = fc.seatCapacity;
  return { taken, free: Math.max(0, total - taken), total };
}

export function getNotificationsForRole(state: CalendarState): NotificationItem[] {
  const role = state.currentRole;
  return state.notifications.filter((n) => {
    if (!n.recipientIds.includes(role)) return false;
    if (role === 'visitor') return false;
    if (n.eventId) {
      const evt = state.events.find((e) => e.id === n.eventId);
      if (evt && !isEventVisibleToRole(evt, role, state.calendars)) return false;
    }
    return true;
  });
}

export function getUnreadCountForRole(state: CalendarState): number {
  const items = getNotificationsForRole(state);
  const quietActive =
    state.reminderSettings.quietHoursEnabled &&
    isTimeInQuietHours(
      state.simulatedNowTime,
      state.reminderSettings.quietStart,
      state.reminderSettings.quietEnd
    );
  return items.filter((n) => {
    if (n.readBy[state.currentRole]) return false;
    if (quietActive && !n.isUrgent) return false;
    return true;
  }).length;
}

export function isQuietHoursCurrentlyActive(state: CalendarState): boolean {
  if (!state.reminderSettings.quietHoursEnabled) return false;
  return isTimeInQuietHours(
    state.simulatedNowTime,
    state.reminderSettings.quietStart,
    state.reminderSettings.quietEnd
  );
}

export function getEventAttentionSummary(
  event: EventRecord,
  state: CalendarState
): {
  needsConfirmation: boolean;
  hasUncoveredRole: boolean;
  hasPrivateConflict: boolean;
  isMoved: boolean;
  isCancelled: boolean;
} {
  const showFamily = canSeeFamilyCoordination(event, state.currentRole, state.calendars);
  const showRoster = canSeeVolunteerRoster(event, state.currentRole);
  const conflicts = getOwnerPrivateConflicts(event, state);

  return {
    needsConfirmation: Boolean(showFamily && event.familyCoordination?.departureNeedsConfirmation),
    hasUncoveredRole: Boolean(
      showRoster &&
        !event.isCancelled &&
        event.volunteerMeta?.assignments.some((a) => a.status === 'uncovered' || a.status === 'declined')
    ),
    hasPrivateConflict: conflicts.length > 0,
    isMoved: Boolean(event.movedFromTime),
    isCancelled: event.isCancelled,
  };
}
