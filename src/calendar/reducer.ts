import { SIMULATED_TODAY, addDays, addMonths, getStartOfWeek } from './dateUtils';
import { getLanguageMeta } from './i18n';
import { createBuiltInScenarios } from './scenarios';
import { createInitialState } from './seed';
import {
  CalendarDefinition,
  CalendarMemberRole,
  CalendarState,
  CalendarSymbolId,
  CalendarViewMode,
  DemoScenario,
  EventRecord,
  EventScheduleType,
  Language,
  MemberId,
  NotificationItem,
  ReminderSettings,
  RoleId,
  RsvpStatus,
  TravelMode,
  VolunteerRoleKey,
} from './types';

export type CalendarAction =
  | { type: 'SET_ROLE'; role: RoleId }
  | { type: 'SET_LANGUAGE'; language: Language }
  | { type: 'TOGGLE_RTL' }
  | { type: 'SET_VIEW'; view: CalendarViewMode }
  | { type: 'SELECT_DATE'; date: string }
  | { type: 'NAVIGATE_PERIOD'; direction: -1 | 1 }
  | { type: 'GO_TODAY' }
  | { type: 'SELECT_EVENT'; eventId: string | null }
  | { type: 'TOGGLE_CALENDAR_FILTER'; calendarId: string }
  | { type: 'SHOW_ALL_CALENDARS' }
  | { type: 'TOGGLE_SHOW_ARCHIVED' }
  | { type: 'RESET_DEMO' }
  | { type: 'CLEAR_FEEDBACK' }
  // Family Breakfast & linking
  | { type: 'LINK_EVENT_TO_CALENDAR'; eventId: string; calendarId: string }
  | { type: 'UPDATE_RSVP'; eventId: string; memberId: MemberId; status: RsvpStatus }
  | { type: 'UPDATE_TRAVEL_MODE'; eventId: string; memberId: MemberId; travelMode: TravelMode }
  | { type: 'TOGGLE_SEAT'; eventId: string; memberId: MemberId }
  | { type: 'UPDATE_MEETING_SPOT'; eventId: string; spot: string }
  | { type: 'CONFIRM_DEPARTURE'; eventId: string; memberId: MemberId }
  | { type: 'SHIFT_DEPARTURE'; eventId: string; time: string }
  | { type: 'TOGGLE_BRING_ITEM'; eventId: string; itemId: string; memberId: MemberId }
  | { type: 'ADD_BRING_ITEM'; eventId: string; label: string; memberId: MemberId }
  | { type: 'SIMULATE_MOVE_BREAKFAST' }
  // Volunteer Lunch
  | { type: 'RESPOND_VOLUNTEER_ROLE'; eventId: string; role: VolunteerRoleKey; status: 'confirmed' | 'declined' }
  | { type: 'ASSIGN_VOLUNTEER_ROLE'; eventId: string; role: VolunteerRoleKey; memberId: MemberId }
  | { type: 'TOGGLE_CANCEL_EVENT'; eventId: string }
  // Complete Calendar Management
  | {
      type: 'CREATE_CALENDAR';
      name: string;
      description?: string;
      symbol: CalendarSymbolId;
      color: string;
      softBg: string;
      textColor: string;
      visibility?: 'private' | 'shared' | 'public';
      isSensitive: boolean;
    }
  | {
      type: 'UPDATE_CALENDAR';
      calendarId: string;
      name: string;
      description: string;
      symbol: CalendarSymbolId;
      color: string;
      softBg: string;
      textColor: string;
      visibility: 'private' | 'shared' | 'public';
      isSensitive: boolean;
    }
  | { type: 'DUPLICATE_CALENDAR'; calendarId: string }
  | { type: 'ARCHIVE_CALENDAR'; calendarId: string }
  | { type: 'RESTORE_CALENDAR'; calendarId: string }
  | { type: 'DELETE_CALENDAR'; calendarId: string }
  | { type: 'TRANSFER_CALENDAR_OWNERSHIP'; calendarId: string; newOwnerId: MemberId }
  // Complete Event Management
  | {
      type: 'CREATE_EVENT';
      title: string;
      calendarId: string;
      date: string;
      startTime: string;
      endTime: string;
      location: string;
      note: string;
      privateOwnerOnly: boolean;
      sourceTimeZone?: string;
      eventType?: EventScheduleType;
      isAllDay?: boolean;
      participantTimeZones?: string[];
      recurrenceRule?: 'none' | 'weekly';
      repeatWeeklyCount?: number;
    }
  | {
      type: 'UPDATE_EVENT';
      eventId: string;
      title: string;
      date: string;
      startTime: string;
      endTime: string;
      location: string;
      description: string;
      privateOwnerOnly: boolean;
      scope: 'single' | 'series';
      sourceTimeZone?: string;
      eventType?: EventScheduleType;
      isAllDay?: boolean;
      participantTimeZones?: string[];
    }
  | { type: 'DUPLICATE_EVENT'; eventId: string }
  | { type: 'DELETE_EVENT'; eventId: string; scope: 'single' | 'series' }
  | { type: 'MOVE_EVENT_TO_CALENDAR'; eventId: string; targetCalendarId: string }
  | { type: 'UPDATE_EVENT_PRIVATE_NOTE'; eventId: string; note: string }
  | { type: 'ADD_PREP_TASK'; eventId: string; label: string; privateOnly: boolean }
  | { type: 'TOGGLE_PREP_TASK'; eventId: string; taskId: string }
  | { type: 'DELETE_PREP_TASK'; eventId: string; taskId: string }
  // Flexible Invitations & Dynamic Fictional Members
  | { type: 'ADD_FICTIONAL_MEMBER'; name: string; email: string; username: string }
  | { type: 'INVITE_MEMBER'; calendarId: string; memberId: MemberId; role?: CalendarMemberRole }
  | { type: 'INVITE_MEMBERS'; calendarId: string; memberIds: MemberId[]; role: CalendarMemberRole }
  | { type: 'ACCEPT_INVITE'; calendarId: string; memberId: MemberId }
  | { type: 'DECLINE_INVITE'; calendarId: string; memberId: MemberId }
  | { type: 'EXPIRE_INVITE'; calendarId: string; memberId: MemberId }
  | { type: 'REVOKE_INVITE'; calendarId: string; memberId: MemberId }
  | { type: 'RESEND_INVITE'; calendarId: string; memberId: MemberId }
  | { type: 'CHANGE_MEMBER_ROLE'; calendarId: string; memberId: MemberId; role: CalendarMemberRole }
  | { type: 'REMOVE_MEMBER'; calendarId: string; memberId: MemberId }
  | { type: 'MEMBER_LEAVE_CALENDAR'; calendarId: string; memberId: MemberId }
  // Scenarios Management
  | { type: 'CREATE_SCENARIO'; name: string; description: string; targetRole?: RoleId }
  | { type: 'SAVE_CURRENT_AS_SCENARIO'; name: string; description: string }
  | { type: 'UPDATE_SCENARIO'; scenarioId: string; name: string; description: string }
  | { type: 'DUPLICATE_SCENARIO'; scenarioId: string }
  | { type: 'DELETE_SCENARIO'; scenarioId: string }
  | { type: 'RESTORE_BUILTIN_SCENARIOS' }
  | { type: 'APPLY_SCENARIO'; scenarioId: string }
  // Notifications & Settings
  | { type: 'MARK_NOTIFICATION_READ'; notificationId: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'UPDATE_REMINDER_SETTINGS'; patch: Partial<ReminderSettings> }
  | { type: 'SET_SIMULATED_CLOCK'; hhmm: string };

let idCounter = 500;
const nextId = (prefix: string) => `${prefix}-${++idCounter}`;

function pushNotificationDeduped(
  notifications: NotificationItem[],
  item: NotificationItem
): NotificationItem[] {
  if (item.dedupeKey && notifications.some((n) => n.dedupeKey === item.dedupeKey)) {
    return notifications;
  }
  return [item, ...notifications];
}

function buildInviteToken(calId: string, memberId: string, count = 0): {
  inviteLink: string;
  qrPayload: string;
} {
  const token = `${calId}-${memberId}-v${count + 1}`.replace(/[^a-zA-Z0-9-]/g, '');
  return {
    inviteLink: `local-invite://my-calendar/${token}`,
    qrPayload: `MYCAL:DEMO:${token}`,
  };
}

function cloneForSnapshot<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function calendarReducer(state: CalendarState, action: CalendarAction): CalendarState {
  const personName = (id: string) => state.people[id]?.name ?? id;

  switch (action.type) {
    case 'SET_ROLE':
      return {
        ...state,
        currentRole: action.role,
        uiFeedback: {
          text: {
            en: `Viewing as ${personName(action.role)}`,
            de: `Ansicht als ${personName(action.role)}`,
          },
          tone: 'info',
        },
      };

    case 'SET_LANGUAGE': {
      const meta = getLanguageMeta(action.language);
      return { ...state, language: action.language, rtlTest: meta.dir === 'rtl' };
    }

    case 'TOGGLE_RTL':
      return { ...state, rtlTest: !state.rtlTest };

    case 'SET_VIEW':
      return { ...state, activeView: action.view };

    case 'SELECT_DATE':
      return {
        ...state,
        selectedDate: action.date,
        weekStartDate: getStartOfWeek(action.date),
        monthAnchor: `${action.date.slice(0, 7)}-01`,
      };

    case 'NAVIGATE_PERIOD': {
      if (state.activeView === 'month') {
        const nextMonth = addMonths(state.monthAnchor, action.direction);
        return {
          ...state,
          monthAnchor: nextMonth,
          selectedDate: nextMonth,
          weekStartDate: getStartOfWeek(nextMonth),
        };
      }
      const deltaDays = 7 * action.direction;
      const nextWeekStart = addDays(state.weekStartDate, deltaDays);
      const nextSelected = addDays(state.selectedDate, deltaDays);
      return {
        ...state,
        weekStartDate: nextWeekStart,
        selectedDate: nextSelected,
        monthAnchor: `${nextSelected.slice(0, 7)}-01`,
      };
    }

    case 'GO_TODAY':
      return {
        ...state,
        selectedDate: SIMULATED_TODAY,
        weekStartDate: getStartOfWeek(SIMULATED_TODAY),
        monthAnchor: '2027-01-01',
      };

    case 'SELECT_EVENT':
      return { ...state, selectedEventId: action.eventId };

    case 'TOGGLE_CALENDAR_FILTER':
      return {
        ...state,
        activeCalendarFilterIds: {
          ...state.activeCalendarFilterIds,
          [action.calendarId]: state.activeCalendarFilterIds[action.calendarId] === false ? true : false,
        },
      };

    case 'SHOW_ALL_CALENDARS': {
      const next: Record<string, boolean> = {};
      for (const c of state.calendars) next[c.id] = true;
      return { ...state, activeCalendarFilterIds: next };
    }

    case 'TOGGLE_SHOW_ARCHIVED':
      return { ...state, showArchivedCalendars: !state.showArchivedCalendars };

    case 'RESET_DEMO': {
      const fresh = createInitialState();
      return {
        ...fresh,
        language: state.language,
        rtlTest: state.rtlTest,
        activeView: state.activeView,
        uiFeedback: {
          text: {
            en: 'Sample data reset to Monday 11 January 2027.',
            de: 'Beispieldaten auf Montag, 11. Januar 2027 zurückgesetzt.',
          },
          tone: 'success',
        },
      };
    }

    case 'CLEAR_FEEDBACK':
      return { ...state, uiFeedback: null };

    // ─── Event Linking & Family Breakfast ─────────────────────────────────────
    case 'LINK_EVENT_TO_CALENDAR': {
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        if (evt.calendarLinks.some((l) => l.calendarId === action.calendarId)) return evt;
        const cal = state.calendars.find((c) => c.id === action.calendarId);
        if (!cal) return evt;

        const isFamily = action.calendarId === 'cal-family';
        const isPersonal = action.calendarId === 'cal-personal';
        return {
          ...evt,
          changeHistory: [
            {
              en: `Linked to ${cal.name.en} by ${personName(actor)}.`,
              de: `Mit ${cal.name.de} verknüpft (${personName(actor)}).`,
            },
            ...evt.changeHistory,
          ],
          calendarLinks: [
            ...evt.calendarLinks,
            {
              calendarId: action.calendarId,
              note: isFamily
                ? {
                    en: 'Private family plan: meet at South Gate bike racks (09:20 departure, 2 seats in car).',
                    de: 'Privater Familienplan: Treffpunkt Südtor-Fahrradständer (Abfahrt 09:20, 2 Plätze frei).',
                  }
                : isPersonal
                  ? {
                      en: 'My private reminder note — never shared with Family or Garden Association.',
                      de: 'Meine private Erinnerungsnotiz — nie mit Familie oder Verein geteilt.',
                    }
                  : {
                      en: 'Added as a linked occurrence.',
                      de: 'Als verknüpfter Termin hinzugefügt.',
                    },
              audienceLabel: isFamily
                ? { en: 'Family members only', de: 'Nur Familienmitglieder' }
                : isPersonal
                  ? { en: 'Only you (private)', de: 'Nur du (privat)' }
                  : { en: cal.name.en, de: cal.name.de },
              addedBy: actor,
            },
          ],
        };
      });

      const targetCal = state.calendars.find((c) => c.id === action.calendarId);
      return {
        ...state,
        events,
        activeCalendarFilterIds: {
          ...state.activeCalendarFilterIds,
          [action.calendarId]: true,
        },
        uiFeedback: {
          text: {
            en: `Linked as one single occurrence in ${targetCal?.name.en ?? 'calendar'}. Separate notes preserved.`,
            de: `Als ein einziger Termin in ${targetCal?.name.de ?? 'Kalender'} verknüpft. Getrennte Notizen bleiben erhalten.`,
          },
          tone: 'success',
        },
      };
    }

    case 'UPDATE_RSVP': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        const fc = evt.familyCoordination;
        const existing = fc.rsvps[action.memberId] ?? {
          memberId: action.memberId,
          status: 'none' as RsvpStatus,
          travelMode: 'undecided' as TravelMode,
          needsSeat: false,
          updatedAt: SIMULATED_TODAY,
        };
        const releaseSeatIfCannot = action.status === 'cannot' ? false : existing.needsSeat;
        return {
          ...evt,
          familyCoordination: {
            ...fc,
            rsvps: {
              ...fc.rsvps,
              [action.memberId]: {
                ...existing,
                status: action.status,
                needsSeat: releaseSeatIfCannot,
                updatedAt: SIMULATED_TODAY,
              },
            },
          },
        };
      });
      return { ...state, events };
    }

    case 'UPDATE_TRAVEL_MODE': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        const fc = evt.familyCoordination;
        const existing = fc.rsvps[action.memberId] ?? {
          memberId: action.memberId,
          status: 'none' as RsvpStatus,
          travelMode: 'undecided' as TravelMode,
          needsSeat: false,
          updatedAt: SIMULATED_TODAY,
        };
        return {
          ...evt,
          familyCoordination: {
            ...fc,
            rsvps: {
              ...fc.rsvps,
              [action.memberId]: {
                ...existing,
                travelMode: action.travelMode,
                updatedAt: SIMULATED_TODAY,
              },
            },
          },
        };
      });
      return { ...state, events };
    }

    case 'TOGGLE_SEAT': {
      let blocked = false;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        const fc = evt.familyCoordination;
        const existing = fc.rsvps[action.memberId] ?? {
          memberId: action.memberId,
          status: 'going' as RsvpStatus,
          travelMode: 'together' as TravelMode,
          needsSeat: false,
          updatedAt: SIMULATED_TODAY,
        };

        if (existing.needsSeat) {
          return {
            ...evt,
            familyCoordination: {
              ...fc,
              rsvps: {
                ...fc.rsvps,
                [action.memberId]: { ...existing, needsSeat: false, updatedAt: SIMULATED_TODAY },
              },
            },
          };
        }

        const currentTaken = Object.values(fc.rsvps).filter(
          (r) => r.needsSeat && r.status !== 'cannot'
        ).length;

        if (currentTaken >= fc.seatCapacity) {
          blocked = true;
          return evt;
        }

        return {
          ...evt,
          familyCoordination: {
            ...fc,
            rsvps: {
              ...fc.rsvps,
              [action.memberId]: {
                ...existing,
                status: existing.status === 'cannot' ? 'going' : existing.status,
                needsSeat: true,
                updatedAt: SIMULATED_TODAY,
              },
            },
          },
        };
      });

      return {
        ...state,
        events,
        uiFeedback: blocked
          ? {
              text: {
                en: 'All available seats are taken. Overbooking is blocked.',
                de: 'Alle verfügbaren Plätze sind belegt. Überbuchen ist gesperrt.',
              },
              tone: 'warning',
            }
          : state.uiFeedback,
      };
    }

    case 'UPDATE_MEETING_SPOT': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        return {
          ...evt,
          familyCoordination: {
            ...evt.familyCoordination,
            meetingSpot: action.spot,
          },
        };
      });
      return { ...state, events };
    }

    case 'CONFIRM_DEPARTURE': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        const fc = evt.familyCoordination;
        const set = new Set([...fc.departureConfirmedBy, action.memberId]);
        return {
          ...evt,
          familyCoordination: {
            ...fc,
            departureNeedsConfirmation: false,
            departureConfirmedBy: Array.from(set),
          },
        };
      });
      return {
        ...state,
        events,
        uiFeedback: {
          text: { en: 'Departure time confirmed.', de: 'Abfahrtszeit bestätigt.' },
          tone: 'success',
        },
      };
    }

    case 'SHIFT_DEPARTURE': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        const fc = evt.familyCoordination;
        return {
          ...evt,
          familyCoordination: {
            ...fc,
            departureTime: action.time,
            departureNeedsConfirmation: false,
            departureConfirmedBy: [state.currentRole === 'visitor' ? 'alex' : state.currentRole],
          },
          changeHistory: [
            {
              en: `Family departure updated to ${action.time} (private).`,
              de: `Familien-Abfahrt auf ${action.time} geändert (privat).`,
            },
            ...evt.changeHistory,
          ],
        };
      });
      return { ...state, events };
    }

    case 'TOGGLE_BRING_ITEM': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        return {
          ...evt,
          familyCoordination: {
            ...evt.familyCoordination,
            bringItems: evt.familyCoordination.bringItems.map((item) => {
              if (item.id !== action.itemId) return item;
              if (item.claimedBy === action.memberId) return { ...item, claimedBy: null };
              if (item.claimedBy === null) return { ...item, claimedBy: action.memberId };
              return item;
            }),
          },
        };
      });
      return { ...state, events };
    }

    case 'ADD_BRING_ITEM': {
      const clean = action.label.trim();
      if (!clean) return state;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.familyCoordination) return evt;
        return {
          ...evt,
          familyCoordination: {
            ...evt.familyCoordination,
            bringItems: [
              ...evt.familyCoordination.bringItems,
              { id: nextId('bring'), label: clean, claimedBy: action.memberId },
            ],
          },
        };
      });
      return { ...state, events };
    }

    case 'SIMULATE_MOVE_BREAKFAST': {
      if (state.breakfastMoved) return state;
      let movedEvt: EventRecord | undefined;

      const events = state.events.map((evt) => {
        if (evt.id !== 'evt-family-breakfast') return evt;
        const oldRange = `${evt.startTime}–${evt.endTime}`;
        const updated: EventRecord = {
          ...evt,
          startTime: '11:00',
          endTime: '13:00',
          movedFromTime: oldRange,
          changeHistory: [
            {
              en: `Organiser moved event from ${oldRange} to 11:00–13:00. Updated once across all linked calendars.`,
              de: `Veranstaltung von ${oldRange} auf 11:00–13:00 verschoben. Einmal über alle verknüpften Kalender aktualisiert.`,
            },
            ...evt.changeHistory,
          ],
          familyCoordination: evt.familyCoordination
            ? {
                ...evt.familyCoordination,
                departureNeedsConfirmation: true,
                departureConfirmedBy: [],
              }
            : undefined,
        };
        movedEvt = updated;
        return updated;
      });

      let notifications = state.notifications;
      if (movedEvt) {
        const affectedMembers: RoleId[] = ['alex', 'maya', 'nora'];
        for (const memberId of affectedMembers) {
          notifications = pushNotificationDeduped(notifications, {
            id: nextId('notif'),
            recipientIds: [memberId],
            category: 'urgent-change',
            isUrgent: true,
            createdAt: '2027-01-11 09:15',
            eventId: 'evt-family-breakfast',
            calendarId: 'cal-garden',
            dedupeKey: `breakfast-moved-1100-${memberId}`,
            genericTitle: { en: 'Urgent time change', de: 'Dringende Zeitänderung' },
            genericBody: {
              en: 'An event in your calendar moved to a new time.',
              de: 'Ein Termin in deinem Kalender wurde verschoben.',
            },
            detailTitle: {
              en: 'Winter Breakfast moved to 11:00–13:00',
              de: 'Winterfrühstück auf 11:00–13:00 verschoben',
            },
            detailBody:
              memberId === 'alex'
                ? {
                    en: 'Updated once across linked calendars. Family departure is still 09:20 (needs confirmation). Check your calendar for a private conflict.',
                    de: 'Einmal über verknüpfte Kalender aktualisiert. Familien-Abfahrt bleibt bei 09:20 (Bestätigung nötig). Prüfe deinen Kalender auf einen privaten Konflikt.',
                  }
                : {
                    en: 'Updated once across linked calendars. Family departure is still 09:20 and needs confirmation.',
                    de: 'Einmal über verknüpfte Kalender aktualisiert. Familien-Abfahrt bleibt bei 09:20 und braucht Bestätigung.',
                  },
            readBy: {},
          });
        }
      }

      return {
        ...state,
        events,
        notifications,
        breakfastMoved: true,
        uiFeedback: {
          text: {
            en: 'Breakfast moved to 11:00–13:00 once. Departure stays 09:20 for confirmation; 1 notice sent per affected member.',
            de: 'Frühstück einmal auf 11:00–13:00 verschoben. Abfahrt bleibt zur Bestätigung bei 09:20; 1 Mitteilung je Person.',
          },
          tone: 'warning',
        },
      };
    }

    // ─── Volunteer Lunch ──────────────────────────────────────────────────────
    case 'RESPOND_VOLUNTEER_ROLE': {
      const actor = state.currentRole === 'visitor' ? null : state.currentRole;
      if (!actor) return state;

      let declinedRoleName = '';
      let targetDate = '';

      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.volunteerMeta) return evt;
        targetDate = evt.date;
        return {
          ...evt,
          changeHistory: [
            {
              en: `${personName(actor)} ${action.status} ${action.role}.`,
              de: `${personName(actor)} hat ${action.role} ${action.status === 'confirmed' ? 'bestätigt' : 'abgelehnt'}.`,
            },
            ...evt.changeHistory,
          ],
          volunteerMeta: {
            ...evt.volunteerMeta,
            assignments: evt.volunteerMeta.assignments.map((a) => {
              if (a.role !== action.role || a.memberId !== actor) return a;
              if (action.status === 'declined') {
                declinedRoleName = a.role;
                return { ...a, memberId: null, status: 'uncovered' as const, updatedAt: SIMULATED_TODAY };
              }
              return { ...a, status: 'confirmed' as const, updatedAt: SIMULATED_TODAY };
            }),
          },
        };
      });

      let notifications = state.notifications;
      if (declinedRoleName) {
        notifications = pushNotificationDeduped(notifications, {
          id: nextId('notif'),
          recipientIds: ['nora'],
          category: 'roster',
          isUrgent: true,
          createdAt: '2027-01-11 09:20',
          eventId: action.eventId,
          calendarId: 'cal-garden',
          genericTitle: { en: 'Urgent roster update', de: 'Dringende Änderung im Helfer-Plan' },
          genericBody: { en: 'One volunteer role is now uncovered.', de: 'Eine Aufgabe ist nun unbesetzt.' },
          detailTitle: {
            en: `${personName(actor)} declined ${declinedRoleName} · ${targetDate}`,
            de: `${personName(actor)} hat ${declinedRoleName} abgelehnt · ${targetDate}`,
          },
          detailBody: {
            en: 'Open the Wednesday lunch occurrence to assign a replacement.',
            de: 'Öffne den Mittwoch-Termin, um eine Vertretung einzuteilen.',
          },
          readBy: {},
        });
      }

      return {
        ...state,
        events,
        notifications,
        uiFeedback: {
          text:
            action.status === 'confirmed'
              ? { en: 'Assignment confirmed.', de: 'Aufgabe bestätigt.' }
              : {
                  en: 'Assignment declined — role marked uncovered and coordinator notified.',
                  de: 'Aufgabe abgelehnt — als unbesetzt markiert und Koordination benachrichtigt.',
                },
          tone: action.status === 'confirmed' ? 'success' : 'warning',
        },
      };
    }

    case 'ASSIGN_VOLUNTEER_ROLE': {
      let targetDate = '';
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId || !evt.volunteerMeta) return evt;
        targetDate = evt.date;
        return {
          ...evt,
          volunteerMeta: {
            ...evt.volunteerMeta,
            assignments: evt.volunteerMeta.assignments.map((a) =>
              a.role === action.role
                ? { ...a, memberId: action.memberId, status: 'pending' as const, updatedAt: SIMULATED_TODAY }
                : a
            ),
          },
          changeHistory: [
            {
              en: `Coordinator assigned ${personName(action.memberId)} to ${action.role}.`,
              de: `Koordination hat ${personName(action.memberId)} für ${action.role} eingeteilt.`,
            },
            ...evt.changeHistory,
          ],
        };
      });

      const notifications = pushNotificationDeduped(state.notifications, {
        id: nextId('notif'),
        recipientIds: [action.memberId],
        category: 'roster',
        isUrgent: false,
        createdAt: '2027-01-11 09:22',
        eventId: action.eventId,
        calendarId: 'cal-garden',
        genericTitle: { en: 'Volunteer roster update', de: 'Aktualisierung im Helfer-Plan' },
        genericBody: { en: 'You have a role request to confirm.', de: 'Du hast eine neue Aufgaben-Anfrage.' },
        detailTitle: {
          en: `Assigned to ${action.role} · ${targetDate}`,
          de: `Eingeteilt für ${action.role} · ${targetDate}`,
        },
        detailBody: {
          en: 'Open Community Wednesday Lunch to confirm or decline.',
          de: 'Öffne das Gemeinschafts-Mittagessen zum Bestätigen oder Ablehnen.',
        },
        readBy: {},
      });

      return {
        ...state,
        events,
        notifications,
        uiFeedback: {
          text: {
            en: `${personName(action.memberId)} assigned (pending confirmation).`,
            de: `${personName(action.memberId)} eingeteilt (Antwort offen).`,
          },
          tone: 'success',
        },
      };
    }

    case 'TOGGLE_CANCEL_EVENT': {
      let nowCancelled = false;
      let eventDate = '';
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        nowCancelled = !evt.isCancelled;
        eventDate = evt.date;
        return {
          ...evt,
          isCancelled: nowCancelled,
          cancellationReason: nowCancelled
            ? {
                en: 'Single date cancelled due to kitchen maintenance. Following dates remain active.',
                de: 'Einzeltermin wegen Wartung abgesagt. Folgetermine bleiben bestehen.',
              }
            : undefined,
          changeHistory: [
            nowCancelled
              ? { en: `Date ${evt.date} cancelled. Next occurrence remains active.`, de: `Termin am ${evt.date} abgesagt.` }
              : { en: `Date ${evt.date} restored.`, de: `Termin am ${evt.date} wiederhergestellt.` },
            ...evt.changeHistory,
          ],
        };
      });

      const notifications = pushNotificationDeduped(state.notifications, {
        id: nextId('notif'),
        recipientIds: ['alex', 'nora'],
        category: 'cancellation',
        isUrgent: true,
        createdAt: '2027-01-11 09:30',
        eventId: action.eventId,
        calendarId: 'cal-garden',
        genericTitle: {
          en: nowCancelled ? 'Urgent cancellation' : 'Event restored',
          de: nowCancelled ? 'Dringende Absage' : 'Termin wiederhergestellt',
        },
        genericBody: {
          en: nowCancelled ? 'One scheduled date was cancelled.' : 'One cancelled date was restored.',
          de: nowCancelled ? 'Ein geplanter Termin wurde abgesagt.' : 'Ein abgesagter Termin findet wieder statt.',
        },
        detailTitle: {
          en: nowCancelled ? `Cancelled: ${eventDate}` : `Restored: ${eventDate}`,
          de: nowCancelled ? `Abgesagt: ${eventDate}` : `Wiederhergestellt: ${eventDate}`,
        },
        detailBody: {
          en: 'Only this single occurrence changed.',
          de: 'Nur dieser Einzeltermin wurde geändert.',
        },
        readBy: {},
      });

      return {
        ...state,
        events,
        notifications,
        uiFeedback: {
          text: nowCancelled
            ? {
                en: `Cancelled ${eventDate} only. The next occurrence remains active.`,
                de: `Nur ${eventDate} abgesagt. Der nächste Termin bleibt bestehen.`,
              }
            : { en: `Restored ${eventDate}.`, de: `${eventDate} wiederhergestellt.` },
          tone: nowCancelled ? 'warning' : 'success',
        },
      };
    }

    // ─── Complete Calendar Management ─────────────────────────────────────────
    case 'CREATE_CALENDAR': {
      const owner = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const id = nextId('cal-custom');
      const vis = action.visibility ?? 'private';
      const newCal: CalendarDefinition = {
        id,
        name: { en: action.name.trim(), de: action.name.trim() },
        description: {
          en:
            action.description?.trim() ||
            (action.isSensitive
              ? 'Private calendar with sensitive notes or aid interests. Never auto-shared.'
              : 'Demonstration calendar created by owner.'),
          de:
            action.description?.trim() ||
            (action.isSensitive
              ? 'Privater Kalender mit sensiblen Notizen oder Hilfethemen.'
              : 'Demo-Kalender erstellt.'),
        },
        symbol: action.symbol,
        color: action.color,
        softBg: action.softBg,
        textColor: action.textColor,
        ownerId: owner,
        visibility: vis,
        isSensitivePersonal: action.isSensitive,
        isArchived: false,
        memberIds: [owner],
        memberRoles: { [owner]: 'owner' },
        invites: [],
        leftMemberIds: [],
        visibleToVisitor: vis === 'public',
      };
      return {
        ...state,
        calendars: [...state.calendars, newCal],
        activeCalendarFilterIds: { ...state.activeCalendarFilterIds, [id]: true },
        uiFeedback: {
          text: {
            en: `Calendar "${newCal.name.en}" created.`,
            de: `Kalender „${newCal.name.de}“ erstellt.`,
          },
          tone: 'success',
        },
      };
    }

    case 'UPDATE_CALENDAR': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        const cleanName = action.name.trim() || cal.name.en;
        const cleanDesc = action.description.trim();
        return {
          ...cal,
          name: { en: cleanName, de: cleanName },
          description: cleanDesc ? { en: cleanDesc, de: cleanDesc } : cal.description,
          symbol: action.symbol,
          color: action.color,
          softBg: action.softBg,
          textColor: action.textColor,
          visibility: action.visibility,
          visibleToVisitor: action.visibility === 'public',
          isSensitivePersonal: action.isSensitive,
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: { en: 'Calendar updated.', de: 'Kalender aktualisiert.' },
          tone: 'success',
        },
      };
    }

    case 'DUPLICATE_CALENDAR': {
      const orig = state.calendars.find((c) => c.id === action.calendarId);
      if (!orig) return state;
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const newId = nextId('cal-copy');
      const copy: CalendarDefinition = {
        ...cloneForSnapshot(orig),
        id: newId,
        name: { en: `${orig.name.en} (copy)`, de: `${orig.name.de} (Kopie)` },
        ownerId: actor,
        visibility: orig.visibility === 'public' ? 'shared' : orig.visibility,
        visibleToVisitor: false,
        isArchived: false,
        memberIds: [actor],
        memberRoles: { [actor]: 'owner' },
        invites: [],
        leftMemberIds: [],
      };
      return {
        ...state,
        calendars: [...state.calendars, copy],
        activeCalendarFilterIds: { ...state.activeCalendarFilterIds, [newId]: true },
        uiFeedback: {
          text: {
            en: `Duplicated as "${copy.name.en}".`,
            de: `Als „${copy.name.de}“ dupliziert.`,
          },
          tone: 'success',
        },
      };
    }

    case 'ARCHIVE_CALENDAR': {
      const calendars = state.calendars.map((c) =>
        c.id === action.calendarId ? { ...c, isArchived: true } : c
      );
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: { en: 'Calendar archived. You can restore it anytime.', de: 'Kalender archiviert.' },
          tone: 'info',
        },
      };
    }

    case 'RESTORE_CALENDAR': {
      const calendars = state.calendars.map((c) =>
        c.id === action.calendarId ? { ...c, isArchived: false } : c
      );
      return {
        ...state,
        calendars,
        activeCalendarFilterIds: { ...state.activeCalendarFilterIds, [action.calendarId]: true },
        uiFeedback: {
          text: { en: 'Calendar restored.', de: 'Kalender wiederhergestellt.' },
          tone: 'success',
        },
      };
    }

    case 'DELETE_CALENDAR': {
      const calendars = state.calendars.filter((c) => c.id !== action.calendarId);
      // Remove links to deleted calendar; drop events that have no remaining calendars
      const events = state.events
        .map((evt) => ({
          ...evt,
          calendarLinks: evt.calendarLinks.filter((l) => l.calendarId !== action.calendarId),
        }))
        .filter((evt) => evt.calendarLinks.length > 0);
      const selectedEventId =
        state.selectedEventId && events.some((e) => e.id === state.selectedEventId)
          ? state.selectedEventId
          : null;
      return {
        ...state,
        calendars,
        events,
        selectedEventId,
        uiFeedback: {
          text: { en: 'Calendar deleted.', de: 'Kalender gelöscht.' },
          tone: 'warning',
        },
      };
    }

    case 'TRANSFER_CALENDAR_OWNERSHIP': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        const memberSet = new Set([...cal.memberIds, action.newOwnerId]);
        const nextRoles: Record<string, CalendarMemberRole> = { ...cal.memberRoles };
        nextRoles[cal.ownerId] = 'administrator';
        nextRoles[action.newOwnerId] = 'owner';
        return {
          ...cal,
          ownerId: action.newOwnerId,
          memberIds: Array.from(memberSet),
          memberRoles: nextRoles,
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `Ownership transferred to ${personName(action.newOwnerId)}.`,
            de: `Eigentum an ${personName(action.newOwnerId)} übertragen.`,
          },
          tone: 'success',
        },
      };
    }

    // ─── Complete Event Management ────────────────────────────────────────────
    case 'CREATE_EVENT': {
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const cal = state.calendars.find((c) => c.id === action.calendarId);
      if (!cal) return state;

      const isWeekly = action.recurrenceRule === 'weekly' && (action.repeatWeeklyCount ?? 1) > 1;
      const count = isWeekly ? Math.min(Math.max(action.repeatWeeklyCount ?? 1, 2), 12) : 1;
      const seriesId = isWeekly ? nextId('series') : undefined;
      const isAllDay = Boolean(action.isAllDay || action.eventType === 'all-day');
      const eventType: EventScheduleType = action.eventType ?? (isAllDay ? 'all-day' : 'fixed-location');
      const sourceTimeZone = action.sourceTimeZone ?? 'Europe/Vienna';

      const createdEvents: EventRecord[] = [];
      for (let i = 0; i < count; i++) {
        const occDate = i === 0 ? action.date : addDays(action.date, i * 7);
        const occId = nextId('evt-custom');
        createdEvents.push({
          id: occId,
          seriesId,
          title: { en: action.title.trim(), de: action.title.trim() },
          date: occDate,
          startTime: isAllDay ? '00:00' : action.startTime,
          endTime: isAllDay ? '23:59' : action.endTime,
          location: {
            en:
              action.location.trim() ||
              (eventType === 'online' ? 'Online meeting' : 'Not specified'),
            de:
              action.location.trim() ||
              (eventType === 'online' ? 'Online-Termin' : 'Nicht angegeben'),
          },
          description: {
            en: action.note.trim() || 'Created in this local prototype.',
            de: action.note.trim() || 'In diesem lokalen Prototyp erstellt.',
          },
          kind: action.privateOwnerOnly ? 'private-personal' : 'standard',
          organiserId: actor,
          isPublic: cal.visibility === 'public' && !action.privateOwnerOnly,
          isCancelled: false,
          privateOwnerOnly: action.privateOwnerOnly,
          sourceTimeZone,
          eventType,
          isAllDay,
          participantTimeZones: action.participantTimeZones,
          recurrenceRule: isWeekly ? 'weekly' : 'none',
          sensitiveTag: action.privateOwnerOnly
            ? { en: 'Private owner-only', de: 'Streng privat' }
            : undefined,
          changeHistory: [
            {
              en: `Created by ${personName(actor)} (${occDate}, ${isAllDay ? 'All day' : `${action.startTime}–${action.endTime}`} · ${sourceTimeZone}).`,
              de: `Erstellt von ${personName(actor)} (${occDate}, ${isAllDay ? 'Ganztägig' : `${action.startTime}–${action.endTime}`} · ${sourceTimeZone}).`,
            },
          ],
          preparationTasks: [],
          privateNotes: {},
          calendarLinks: [
            {
              calendarId: action.calendarId,
              note: {
                en: action.note.trim() || 'No note added yet.',
                de: action.note.trim() || 'Noch keine Notiz.',
              },
              audienceLabel: action.privateOwnerOnly
                ? { en: 'Only you (owner)', de: 'Nur du (Eigentum)' }
                : cal.visibility === 'public'
                  ? { en: 'Public & members', de: 'Öffentlich & Mitglieder' }
                  : { en: `${cal.name.en} members`, de: `Mitglieder ${cal.name.de}` },
              addedBy: actor,
            },
          ],
        });
      }

      const firstEvent = createdEvents[0];
      return {
        ...state,
        events: [...state.events, ...createdEvents],
        selectedDate: action.date,
        weekStartDate: getStartOfWeek(action.date),
        monthAnchor: `${action.date.slice(0, 7)}-01`,
        selectedEventId: firstEvent.id,
        activeCalendarFilterIds: {
          ...state.activeCalendarFilterIds,
          [action.calendarId]: true,
        },
        uiFeedback: {
          text: isWeekly
            ? {
                en: `Created ${count} weekly occurrences of "${firstEvent.title.en}" (${sourceTimeZone}).`,
                de: `${count} wöchentliche Termine für „${firstEvent.title.de}“ erstellt (${sourceTimeZone}).`,
              }
            : {
                en: `Event "${firstEvent.title.en}" saved to ${cal.name.en}.`,
                de: `Termin „${firstEvent.title.de}“ in ${cal.name.de} gespeichert.`,
              },
          tone: 'success',
        },
      };
    }

    case 'UPDATE_EVENT': {
      const target = state.events.find((e) => e.id === action.eventId);
      if (!target) return state;
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const applyToSeries = action.scope === 'series' && Boolean(target.seriesId);
      const cleanTitle = action.title.trim() || target.title.en;
      const cleanLoc = action.location.trim() || target.location.en;
      const cleanDesc = action.description.trim();
      const nextIsAllDay = action.isAllDay ?? action.eventType === 'all-day';
      const nextStart = nextIsAllDay ? '00:00' : action.startTime;
      const nextEnd = nextIsAllDay ? '23:59' : action.endTime;

      const events = state.events.map((evt) => {
        const match = applyToSeries
          ? evt.seriesId === target.seriesId
          : evt.id === action.eventId;
        if (!match) return evt;

        const oldRange = `${evt.startTime}–${evt.endTime}`;
        const newRange = nextIsAllDay ? 'All day' : `${nextStart}–${nextEnd}`;
        const timeChanged = oldRange !== `${nextStart}–${nextEnd}`;
        return {
          ...evt,
          title: { en: cleanTitle, de: cleanTitle },
          date: applyToSeries ? evt.date : action.date,
          startTime: nextStart,
          endTime: nextEnd,
          movedFromTime: timeChanged ? oldRange : evt.movedFromTime,
          location: { en: cleanLoc, de: cleanLoc },
          description: cleanDesc ? { en: cleanDesc, de: cleanDesc } : evt.description,
          privateOwnerOnly: action.privateOwnerOnly,
          isPublic: action.privateOwnerOnly ? false : evt.isPublic,
          sourceTimeZone: action.sourceTimeZone ?? evt.sourceTimeZone,
          eventType: action.eventType ?? evt.eventType,
          isAllDay: action.isAllDay ?? (action.eventType ? action.eventType === 'all-day' : evt.isAllDay),
          participantTimeZones: action.participantTimeZones ?? evt.participantTimeZones,
          changeHistory: [
            {
              en: `${applyToSeries ? 'Series updated' : 'Event updated'} by ${personName(actor)} (${timeChanged ? `${oldRange} → ${newRange}` : newRange}).`,
              de: `${applyToSeries ? 'Reihe aktualisiert' : 'Termin aktualisiert'} von ${personName(actor)} (${newRange}).`,
            },
            ...evt.changeHistory,
          ],
        };
      });

      return {
        ...state,
        events,
        selectedDate: applyToSeries ? state.selectedDate : action.date,
        uiFeedback: {
          text: {
            en: applyToSeries
              ? 'Recurring series updated.'
              : 'Event updated.',
            de: applyToSeries
              ? 'Terminreihe aktualisiert.'
              : 'Termin aktualisiert.',
          },
          tone: 'success',
        },
      };
    }

    case 'DUPLICATE_EVENT': {
      const orig = state.events.find((e) => e.id === action.eventId);
      if (!orig) return state;
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const newId = nextId('evt-copy');
      const copy: EventRecord = {
        ...cloneForSnapshot(orig),
        id: newId,
        seriesId: undefined,
        title: { en: `${orig.title.en} (copy)`, de: `${orig.title.de} (Kopie)` },
        isCancelled: false,
        cancellationReason: undefined,
        movedFromTime: undefined,
        changeHistory: [
          {
            en: `Duplicated from "${orig.title.en}" by ${personName(actor)}.`,
            de: `Dupliziert von „${orig.title.de}“ (${personName(actor)}).`,
          },
        ],
      };
      return {
        ...state,
        events: [...state.events, copy],
        selectedEventId: newId,
        uiFeedback: {
          text: { en: 'Event duplicated.', de: 'Termin dupliziert.' },
          tone: 'success',
        },
      };
    }

    case 'DELETE_EVENT': {
      const target = state.events.find((e) => e.id === action.eventId);
      if (!target) return state;
      const dropSeries = action.scope === 'series' && Boolean(target.seriesId);
      const events = state.events.filter((e) =>
        dropSeries ? e.seriesId !== target.seriesId : e.id !== action.eventId
      );
      return {
        ...state,
        events,
        selectedEventId: null,
        uiFeedback: {
          text: {
            en: dropSeries ? 'Recurring series deleted.' : 'Event deleted.',
            de: dropSeries ? 'Terminreihe gelöscht.' : 'Termin gelöscht.',
          },
          tone: 'warning',
        },
      };
    }

    case 'MOVE_EVENT_TO_CALENDAR': {
      const targetCal = state.calendars.find((c) => c.id === action.targetCalendarId);
      if (!targetCal) return state;
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        const primaryNote = evt.calendarLinks[0]?.note ?? { en: 'Moved event.', de: 'Verschobener Termin.' };
        return {
          ...evt,
          isPublic: targetCal.visibility === 'public' && !evt.privateOwnerOnly,
          calendarLinks: [
            {
              calendarId: targetCal.id,
              note: primaryNote,
              audienceLabel:
                targetCal.visibility === 'public'
                  ? { en: 'Public & members', de: 'Öffentlich & Mitglieder' }
                  : { en: `${targetCal.name.en} members`, de: `Mitglieder ${targetCal.name.de}` },
              addedBy: actor,
            },
          ],
          changeHistory: [
            {
              en: `Moved to ${targetCal.name.en} by ${personName(actor)}.`,
              de: `Nach ${targetCal.name.de} verschoben (${personName(actor)}).`,
            },
            ...evt.changeHistory,
          ],
        };
      });
      return {
        ...state,
        events,
        activeCalendarFilterIds: {
          ...state.activeCalendarFilterIds,
          [targetCal.id]: true,
        },
        uiFeedback: {
          text: {
            en: `Event moved to ${targetCal.name.en}.`,
            de: `Termin nach ${targetCal.name.de} verschoben.`,
          },
          tone: 'success',
        },
      };
    }

    case 'UPDATE_EVENT_PRIVATE_NOTE': {
      if (state.currentRole === 'visitor') return state;
      const actor = state.currentRole;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        return {
          ...evt,
          privateNotes: {
            ...(evt.privateNotes ?? {}),
            [actor]: action.note,
          },
        };
      });
      return { ...state, events };
    }

    case 'ADD_PREP_TASK': {
      const clean = action.label.trim();
      if (!clean || state.currentRole === 'visitor') return state;
      const actor = state.currentRole;
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        return {
          ...evt,
          preparationTasks: [
            ...(evt.preparationTasks ?? []),
            {
              id: nextId('task'),
              label: clean,
              done: false,
              ownerId: actor,
              privateOnly: action.privateOnly,
            },
          ],
        };
      });
      return { ...state, events };
    }

    case 'TOGGLE_PREP_TASK': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        return {
          ...evt,
          preparationTasks: (evt.preparationTasks ?? []).map((t) =>
            t.id === action.taskId ? { ...t, done: !t.done } : t
          ),
        };
      });
      return { ...state, events };
    }

    case 'DELETE_PREP_TASK': {
      const events = state.events.map((evt) => {
        if (evt.id !== action.eventId) return evt;
        return {
          ...evt,
          preparationTasks: (evt.preparationTasks ?? []).filter((t) => t.id !== action.taskId),
        };
      });
      return { ...state, events };
    }

    // ─── Flexible Invitations & Dynamic Fictional Members ─────────────────────
    case 'ADD_FICTIONAL_MEMBER': {
      const cleanName = action.name.trim();
      if (!cleanName) return state;
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 16) || 'member';
      const newId = nextId(`mem-${slug}`);
      const cleanUsername = action.username.trim() || `@${slug}`;
      const cleanEmail = action.email.trim() || `${slug}@demo.example`;
      const short = cleanName.split(' ')[0] || cleanName;
      return {
        ...state,
        people: {
          ...state.people,
          [newId]: {
            id: newId,
            name: cleanName,
            email: cleanEmail,
            username: cleanUsername.startsWith('@') ? cleanUsername : `@${cleanUsername}`,
            shortLabel: { en: short, de: short },
            roleSummary: {
              en: 'Fictional member (added locally)',
              de: 'Fiktives Mitglied (lokal ergänzt)',
            },
            isDemoRole: false,
            isAssociationMember: false,
            isFamilyMember: false,
            isDynamicFictional: true,
          },
        },
        uiFeedback: {
          text: {
            en: `Added fictional member "${cleanName}" (${cleanEmail}).`,
            de: `Fiktives Mitglied „${cleanName}“ hinzugefügt.`,
          },
          tone: 'success',
        },
      };
    }

    case 'INVITE_MEMBER': {
      const role: CalendarMemberRole = action.role ?? 'participant';
      return calendarReducer(state, {
        type: 'INVITE_MEMBERS',
        calendarId: action.calendarId,
        memberIds: [action.memberId],
        role,
      });
    }

    case 'INVITE_MEMBERS': {
      const actor = state.currentRole === 'visitor' ? 'alex' : state.currentRole;
      const ids = Array.from(new Set(action.memberIds));
      if (ids.length === 0) return state;

      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        const nextInvites = [...cal.invites];
        for (const memberId of ids) {
          if (cal.memberIds.includes(memberId)) continue;
          const existingIdx = nextInvites.findIndex((i) => i.memberId === memberId);
          const payload = buildInviteToken(cal.id, memberId, existingIdx >= 0 ? (nextInvites[existingIdx].resentCount ?? 0) : 0);
          const inviteObj = {
            memberId,
            status: 'pending' as const,
            role: action.role,
            invitedBy: actor,
            invitedAt: SIMULATED_TODAY,
            expiresAt: addDays(SIMULATED_TODAY, 14),
            inviteLink: payload.inviteLink,
            qrPayload: payload.qrPayload,
            resentCount: existingIdx >= 0 ? (nextInvites[existingIdx].resentCount ?? 0) + 1 : 0,
          };
          if (existingIdx >= 0) nextInvites[existingIdx] = inviteObj;
          else nextInvites.push(inviteObj);
        }
        return {
          ...cal,
          invites: nextInvites,
          leftMemberIds: cal.leftMemberIds.filter((id) => !ids.includes(id)),
        };
      });

      const cal = state.calendars.find((c) => c.id === action.calendarId);
      let notifications = state.notifications;
      for (const mId of ids) {
        notifications = pushNotificationDeduped(notifications, {
          id: nextId('notif'),
          recipientIds: [mId],
          category: 'invite',
          isUrgent: false,
          createdAt: '2027-01-11 09:35',
          calendarId: action.calendarId,
          genericTitle: { en: 'New calendar invitation', de: 'Neue Kalendereinladung' },
          genericBody: { en: 'You received a calendar sharing invitation.', de: 'Du hast eine Kalendereinladung erhalten.' },
          detailTitle: {
            en: `Invited to ${cal?.name.en ?? 'calendar'} (${action.role})`,
            de: `Eingeladen zu ${cal?.name.de ?? 'Kalender'} (${action.role})`,
          },
          detailBody: {
            en: 'Simulated invite created with link and local QR code. No email was sent.',
            de: 'Simulierte Einladung mit Link und lokalem QR-Code erstellt. Keine E-Mail gesendet.',
          },
          readBy: {},
        });
      }

      return {
        ...state,
        calendars,
        notifications,
        uiFeedback: {
          text: {
            en: `Simulated ${ids.length} invitation(s) as ${action.role}. No real email sent.`,
            de: `${ids.length} Einladung(en) als ${action.role} simuliert. Keine echte E-Mail gesendet.`,
          },
          tone: 'success',
        },
      };
    }

    case 'ACCEPT_INVITE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        const inv = cal.invites.find((i) => i.memberId === action.memberId);
        const memberSet = new Set([...cal.memberIds, action.memberId]);
        return {
          ...cal,
          memberIds: Array.from(memberSet),
          memberRoles: {
            ...cal.memberRoles,
            [action.memberId]: inv?.role ?? 'participant',
          },
          invites: cal.invites.map((i) =>
            i.memberId === action.memberId ? { ...i, status: 'accepted' as const } : i
          ),
          leftMemberIds: cal.leftMemberIds.filter((id) => id !== action.memberId),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `${personName(action.memberId)} accepted access.`,
            de: `${personName(action.memberId)} hat den Zugriff angenommen.`,
          },
          tone: 'success',
        },
      };
    }

    case 'DECLINE_INVITE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        return {
          ...cal,
          invites: cal.invites.map((i) =>
            i.memberId === action.memberId ? { ...i, status: 'declined' as const } : i
          ),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `Invitation declined by ${personName(action.memberId)}.`,
            de: `Einladung von ${personName(action.memberId)} abgelehnt.`,
          },
          tone: 'info',
        },
      };
    }

    case 'EXPIRE_INVITE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        return {
          ...cal,
          invites: cal.invites.map((i) =>
            i.memberId === action.memberId
              ? { ...i, status: 'expired' as const, expiresAt: '2027-01-10' }
              : i
          ),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: { en: 'Invitation marked expired.', de: 'Einladung als abgelaufen markiert.' },
          tone: 'warning',
        },
      };
    }

    case 'REVOKE_INVITE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        const nextRoles = { ...cal.memberRoles };
        if (action.memberId !== cal.ownerId) delete nextRoles[action.memberId];
        return {
          ...cal,
          memberIds: cal.memberIds.filter((id) => id !== action.memberId || id === cal.ownerId),
          memberRoles: nextRoles,
          invites: cal.invites.map((i) =>
            i.memberId === action.memberId ? { ...i, status: 'revoked' as const } : i
          ),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `Access revoked for ${personName(action.memberId)}.`,
            de: `Zugriff für ${personName(action.memberId)} entzogen.`,
          },
          tone: 'warning',
        },
      };
    }

    case 'RESEND_INVITE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        return {
          ...cal,
          invites: cal.invites.map((i) => {
            if (i.memberId !== action.memberId) return i;
            const nextCount = (i.resentCount ?? 0) + 1;
            const payload = buildInviteToken(cal.id, i.memberId, nextCount);
            return {
              ...i,
              status: 'pending' as const,
              invitedAt: SIMULATED_TODAY,
              expiresAt: addDays(SIMULATED_TODAY, 14),
              resentCount: nextCount,
              inviteLink: payload.inviteLink,
              qrPayload: payload.qrPayload,
            };
          }),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `Simulated resend to ${personName(action.memberId)}. No real email sent.`,
            de: `Erneuter Versand an ${personName(action.memberId)} simuliert.`,
          },
          tone: 'info',
        },
      };
    }

    case 'CHANGE_MEMBER_ROLE': {
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        if (action.memberId === cal.ownerId) return cal;
        return {
          ...cal,
          memberRoles: { ...cal.memberRoles, [action.memberId]: action.role },
          invites: cal.invites.map((i) =>
            i.memberId === action.memberId ? { ...i, role: action.role } : i
          ),
        };
      });
      return {
        ...state,
        calendars,
        uiFeedback: {
          text: {
            en: `${personName(action.memberId)} role updated to ${action.role}.`,
            de: `Rolle von ${personName(action.memberId)} auf ${action.role} geändert.`,
          },
          tone: 'success',
        },
      };
    }

    case 'REMOVE_MEMBER':
    case 'MEMBER_LEAVE_CALENDAR': {
      const isLeave = action.type === 'MEMBER_LEAVE_CALENDAR';
      const calendars = state.calendars.map((cal) => {
        if (cal.id !== action.calendarId) return cal;
        if (cal.ownerId === action.memberId) return cal;
        const nextRoles = { ...cal.memberRoles };
        delete nextRoles[action.memberId];
        return {
          ...cal,
          memberIds: cal.memberIds.filter((id) => id !== action.memberId),
          memberRoles: nextRoles,
          invites: cal.invites.filter((i) => i.memberId !== action.memberId),
          leftMemberIds: Array.from(new Set([...cal.leftMemberIds, action.memberId])),
        };
      });

      const events =
        action.calendarId === 'cal-garden'
          ? state.events.map((evt) => {
              if (!evt.volunteerMeta) return evt;
              return {
                ...evt,
                volunteerMeta: {
                  ...evt.volunteerMeta,
                  assignments: evt.volunteerMeta.assignments.map((a) =>
                    a.memberId === action.memberId
                      ? { ...a, memberId: null, status: 'uncovered' as const }
                      : a
                  ),
                },
              };
            })
          : state.events;

      return {
        ...state,
        calendars,
        events,
        uiFeedback: {
          text: {
            en: isLeave
              ? `${personName(action.memberId)} left the calendar. Private access removed.`
              : `${personName(action.memberId)} removed from calendar.`,
            de: isLeave
              ? `${personName(action.memberId)} hat den Kalender verlassen.`
              : `${personName(action.memberId)} aus dem Kalender entfernt.`,
          },
          tone: 'warning',
        },
      };
    }

    // ─── Scenario Management (Separate from Personal Calendars) ───────────────
    case 'CREATE_SCENARIO': {
      const cleanName = action.name.trim();
      if (!cleanName) return state;
      const newScenario: DemoScenario = {
        id: nextId('scenario'),
        name: { en: cleanName, de: cleanName },
        description: {
          en: action.description.trim() || 'Custom demonstration scenario.',
          de: action.description.trim() || 'Eigenes Demo-Szenario.',
        },
        kind: 'custom',
        targetRole: action.targetRole,
        targetDate: state.selectedDate,
        createdAt: SIMULATED_TODAY,
      };
      return {
        ...state,
        scenarios: [...state.scenarios, newScenario],
        uiFeedback: {
          text: {
            en: `Scenario "${cleanName}" created (separate from your calendars).`,
            de: `Szenario „${cleanName}“ erstellt.`,
          },
          tone: 'success',
        },
      };
    }

    case 'SAVE_CURRENT_AS_SCENARIO': {
      const cleanName = action.name.trim();
      if (!cleanName) return state;
      const newScenario: DemoScenario = {
        id: nextId('scenario-snap'),
        name: { en: cleanName, de: cleanName },
        description: {
          en:
            action.description.trim() ||
            `Saved snapshot (${state.calendars.length} calendars, ${state.events.length} events).`,
          de:
            action.description.trim() ||
            `Gespeicherter Stand (${state.calendars.length} Kalender, ${state.events.length} Termine).`,
        },
        kind: 'custom',
        targetRole: state.currentRole,
        targetDate: state.selectedDate,
        targetEventId: state.selectedEventId ?? undefined,
        createdAt: SIMULATED_TODAY,
        snapshot: {
          calendars: cloneForSnapshot(state.calendars),
          events: cloneForSnapshot(state.events),
          activeCalendarFilterIds: { ...state.activeCalendarFilterIds },
          people: cloneForSnapshot(state.people),
          breakfastMoved: state.breakfastMoved,
        },
      };
      return {
        ...state,
        scenarios: [...state.scenarios, newScenario],
        activeScenarioId: newScenario.id,
        uiFeedback: {
          text: {
            en: `Current arrangement saved as scenario "${cleanName}".`,
            de: `Aktuelle Anordnung als Szenario „${cleanName}“ gespeichert.`,
          },
          tone: 'success',
        },
      };
    }

    case 'UPDATE_SCENARIO': {
      const scenarios = state.scenarios.map((sc) => {
        if (sc.id !== action.scenarioId) return sc;
        const cleanName = action.name.trim() || sc.name.en;
        const cleanDesc = action.description.trim();
        return {
          ...sc,
          name: { en: cleanName, de: cleanName },
          description: cleanDesc ? { en: cleanDesc, de: cleanDesc } : sc.description,
        };
      });
      return {
        ...state,
        scenarios,
        uiFeedback: {
          text: { en: 'Scenario updated.', de: 'Szenario aktualisiert.' },
          tone: 'success',
        },
      };
    }

    case 'DUPLICATE_SCENARIO': {
      const orig = state.scenarios.find((s) => s.id === action.scenarioId);
      if (!orig) return state;
      const copy: DemoScenario = {
        ...cloneForSnapshot(orig),
        id: nextId('scenario-copy'),
        name: { en: `${orig.name.en} (copy)`, de: `${orig.name.de} (Kopie)` },
        kind: 'custom',
        createdAt: SIMULATED_TODAY,
      };
      return {
        ...state,
        scenarios: [...state.scenarios, copy],
        uiFeedback: {
          text: { en: 'Scenario duplicated.', de: 'Szenario dupliziert.' },
          tone: 'success',
        },
      };
    }

    case 'DELETE_SCENARIO': {
      return {
        ...state,
        scenarios: state.scenarios.filter((s) => s.id !== action.scenarioId),
        activeScenarioId:
          state.activeScenarioId === action.scenarioId ? null : state.activeScenarioId,
        uiFeedback: {
          text: { en: 'Scenario deleted.', de: 'Szenario gelöscht.' },
          tone: 'warning',
        },
      };
    }

    case 'RESTORE_BUILTIN_SCENARIOS': {
      const builtIns = createBuiltInScenarios();
      const customOnly = state.scenarios.filter((s) => s.kind === 'custom');
      return {
        ...state,
        scenarios: [...builtIns, ...customOnly],
        uiFeedback: {
          text: {
            en: 'Original demonstration scenarios restored.',
            de: 'Ursprüngliche Demo-Szenarien wiederhergestellt.',
          },
          tone: 'success',
        },
      };
    }

    case 'APPLY_SCENARIO': {
      const sc = state.scenarios.find((s) => s.id === action.scenarioId);
      if (!sc) return state;
      if (sc.snapshot) {
        return {
          ...state,
          calendars: cloneForSnapshot(sc.snapshot.calendars),
          events: cloneForSnapshot(sc.snapshot.events),
          activeCalendarFilterIds: { ...sc.snapshot.activeCalendarFilterIds },
          people: cloneForSnapshot(sc.snapshot.people),
          breakfastMoved: sc.snapshot.breakfastMoved,
          currentRole: sc.targetRole ?? state.currentRole,
          selectedDate: sc.targetDate ?? state.selectedDate,
          weekStartDate: getStartOfWeek(sc.targetDate ?? state.selectedDate),
          monthAnchor: `${(sc.targetDate ?? state.selectedDate).slice(0, 7)}-01`,
          selectedEventId: sc.targetEventId ?? null,
          activeScenarioId: sc.id,
          uiFeedback: {
            text: {
              en: `Loaded saved scenario "${sc.name.en}".`,
              de: `Gespeichertes Szenario „${sc.name.de}“ geladen.`,
            },
            tone: 'info',
          },
        };
      }
      const nextDate = sc.targetDate ?? state.selectedDate;
      return {
        ...state,
        currentRole: sc.targetRole ?? state.currentRole,
        selectedDate: nextDate,
        weekStartDate: getStartOfWeek(nextDate),
        monthAnchor: `${nextDate.slice(0, 7)}-01`,
        selectedEventId: sc.targetEventId ?? null,
        activeScenarioId: sc.id,
        uiFeedback: {
          text: {
            en: `Opened demo scenario "${sc.name.en}".`,
            de: `Demo-Szenario „${sc.name.de}“ geöffnet.`,
          },
          tone: 'info',
        },
      };
    }

    // ─── Notifications & Settings ─────────────────────────────────────────────
    case 'MARK_NOTIFICATION_READ': {
      const notifications = state.notifications.map((n) =>
        n.id === action.notificationId
          ? { ...n, readBy: { ...n.readBy, [state.currentRole]: true } }
          : n
      );
      return { ...state, notifications };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      const notifications = state.notifications.map((n) =>
        n.recipientIds.includes(state.currentRole)
          ? { ...n, readBy: { ...n.readBy, [state.currentRole]: true } }
          : n
      );
      return { ...state, notifications };
    }

    case 'UPDATE_REMINDER_SETTINGS':
      return {
        ...state,
        reminderSettings: { ...state.reminderSettings, ...action.patch },
      };

    case 'SET_SIMULATED_CLOCK':
      return { ...state, simulatedNowTime: action.hhmm };

    default:
      return state;
  }
}
