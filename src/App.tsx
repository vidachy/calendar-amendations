import React, { useEffect, useReducer, useState } from 'react';
import {
  formatMonthYear,
  formatWeekRangeLabel,
} from './calendar/dateUtils';
import { UI_COPY, getLanguageMeta, tText, tV3 } from './calendar/i18n';
import {
  CalendarSymbol,
  IconChevronEnd,
  IconChevronStart,
  IconClose,
  IconPlus,
  IconShield,
} from './calendar/icons';
import { calendarReducer } from './calendar/reducer';
import {
  getEventAttentionSummary,
  getUnreadCountForRole,
  getVisibleCalendars,
  getVisibleEvents,
} from './calendar/selectors';
import { createInitialState } from './calendar/seed';
import {
  loadTimeZonePrefs,
  saveTimeZonePrefs,
} from './calendar/timezoneUtils';
import { CalendarViewMode, EventRecord, TimeZonePreferences } from './calendar/types';
import { AgendaView } from './components/AgendaView';
import { CalendarManagerModal } from './components/CalendarManagerModal';
import { ConfirmDialog } from './components/ConfirmDialog';
import {
  CreateCalendarModal,
  NotificationsModal,
} from './components/CreateModals';
import { EventDrawer } from './components/EventDrawer';
import { EventEditorModal } from './components/EventEditorModal';
import { InvitationsModal } from './components/InvitationsModal';
import { LanguageModal } from './components/LanguageSelector';
import { MeetingPlannerModal } from './components/MeetingPlannerModal';
import { MonthView } from './components/MonthView';
import { ScenarioManagerModal } from './components/ScenarioManagerModal';
import { Sidebar } from './components/Sidebar';
import { TimeZoneManagerModal } from './components/TimeZoneManagerModal';
import { TopBar } from './components/TopBar';
import { WeekView } from './components/WeekView';
import {
  MinimizedFloatingBar,
  MinimizedWindowEntry,
  WindowId,
} from './components/WindowManager';
import { WorldClockBar } from './components/WorldClockBar';

function initCalendarState() {
  const base = createInitialState();
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024;
  return {
    ...base,
    activeView: (isMobile ? 'agenda' : 'week') as CalendarViewMode,
  };
}

export default function App() {
  const [state, dispatch] = useReducer(calendarReducer, undefined, initCalendarState);
  const [openWindows, setOpenWindows] = useState<WindowId[]>([]);
  const [minimizedIds, setMinimizedIds] = useState<WindowId[]>([]);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [deleteEventTarget, setDeleteEventTarget] = useState<EventRecord | null>(null);
  const [tzPrefs, setTzPrefs] = useState<TimeZonePreferences>(() => loadTimeZonePrefs());

  const lang = state.language;
  const langMeta = getLanguageMeta(lang);
  const dir = state.rtlTest ? 'rtl' : 'ltr';

  // Persist time zone preferences locally (offline-safe)
  const updateTzPrefs = (patch: Partial<TimeZonePreferences>) => {
    setTzPrefs((prev) => {
      const next = { ...prev, ...patch };
      saveTimeZonePrefs(next);
      return next;
    });
  };

  // Window manager helpers (distinct close vs minimise; preserves mounted state)
  const openWindow = (id: WindowId) => {
    setMinimizedIds((prev) => prev.filter((x) => x !== id));
    setOpenWindows((prev) => [...prev.filter((x) => x !== id), id]);
  };

  const minimizeWindow = (id: WindowId) => {
    if (id === 'event-drawer') {
      if (!state.selectedEventId) return;
    } else if (!openWindows.includes(id)) {
      return;
    }
    setMinimizedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const restoreWindow = (id: WindowId) => {
    setMinimizedIds((prev) => prev.filter((x) => x !== id));
    if (id !== 'event-drawer') {
      setOpenWindows((prev) => [...prev.filter((x) => x !== id), id]);
    }
  };

  const closeWindow = (id: WindowId) => {
    setMinimizedIds((prev) => prev.filter((x) => x !== id));
    if (id === 'event-drawer') {
      dispatch({ type: 'SELECT_EVENT', eventId: null });
      return;
    }
    setOpenWindows((prev) => prev.filter((x) => x !== id));
    if (id === 'edit-event') setEditingEventId(null);
  };

  const isWindowOpen = (id: WindowId) => openWindows.includes(id);
  const isWindowMinimized = (id: WindowId) => minimizedIds.includes(id);
  const windowZIndex = (id: WindowId) => {
    const idx = openWindows.indexOf(id);
    return idx >= 0 ? 50 + idx : 50;
  };

  // Keep <html lang>, <html dir>, and font script in sync without losing state
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
    document.documentElement.dataset.script = langMeta.script;
  }, [lang, dir, langMeta.script]);

  // Keyboard Escape closes topmost visible dialog/drawer while leaving minimised windows intact
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (deleteEventTarget) {
        setDeleteEventTarget(null);
        return;
      }
      const visibleStack = openWindows.filter((id) => !minimizedIds.includes(id));
      if (visibleStack.length > 0) {
        closeWindow(visibleStack[visibleStack.length - 1]);
        return;
      }
      if (state.selectedEventId && !minimizedIds.includes('event-drawer')) {
        dispatch({ type: 'SELECT_EVENT', eventId: null });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const unreadCount = getUnreadCountForRole(state);
  const visibleCalendars = getVisibleCalendars(state);
  const visibleEvents = getVisibleEvents(state, false);

  const attentionCount = visibleEvents.filter((evt) => {
    const s = getEventAttentionSummary(evt, state);
    return s.needsConfirmation || s.hasUncoveredRole || s.hasPrivateConflict;
  }).length;

  const changedCount = visibleEvents.filter((evt) => {
    const s = getEventAttentionSummary(evt, state);
    return s.isMoved || s.isCancelled;
  }).length;

  const periodTitle =
    state.activeView === 'month'
      ? formatMonthYear(state.monthAnchor, lang)
      : formatWeekRangeLabel(state.weekStartDate, lang);

  const canCreate = state.currentRole !== 'visitor';

  const openBreakfastDemo = () => {
    dispatch({ type: 'SELECT_DATE', date: '2027-01-17' });
    dispatch({ type: 'SELECT_EVENT', eventId: 'evt-family-breakfast' });
    setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
  };

  const editingEvent = editingEventId
    ? state.events.find((e) => e.id === editingEventId) ?? null
    : null;

  const selectedEvent = state.selectedEventId
    ? state.events.find((e) => e.id === state.selectedEventId) ?? null
    : null;

  const getWindowTitle = (id: WindowId): string => {
    switch (id) {
      case 'create-event':
        return tText(UI_COPY.createEventTitle, lang);
      case 'edit-event':
        return editingEvent
          ? `${tText(UI_COPY.editEvent, lang)}: ${tText(editingEvent.title, lang)}`
          : tText(UI_COPY.editEvent, lang);
      case 'create-calendar':
        return tText(UI_COPY.createCalendarTitle, lang);
      case 'manage-calendars':
        return tText(UI_COPY.manageCalendars, lang);
      case 'manage-scenarios':
        return tText(UI_COPY.manageScenariosBtn, lang);
      case 'access':
        return tText(UI_COPY.accessModalTitle, lang);
      case 'notifications':
        return tText(UI_COPY.notificationsTitle, lang);
      case 'language':
        return tText(UI_COPY.languageLabel, lang);
      case 'timezones':
        return tV3('timeZonesBtn', lang);
      case 'meeting-planner':
        return tV3('meetingPlannerTitle', lang);
      case 'event-drawer':
        return selectedEvent
          ? tText(selectedEvent.title, lang)
          : tText(UI_COPY.detailsHeading, lang);
    }
  };

  const minimizedEntries: MinimizedWindowEntry[] = minimizedIds
    .filter((id) => (id === 'event-drawer' ? Boolean(state.selectedEventId) : openWindows.includes(id)))
    .map((id) => ({ id, title: getWindowTitle(id) }));

  return (
    <div
      dir={dir}
      className={`min-h-screen flex flex-col ${minimizedEntries.length > 0 ? 'mc-has-minbar' : ''}`}
      style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
    >
      <a href="#main-calendar" className="mc-skip-link">
        {tText(UI_COPY.skipToMain, lang)}
      </a>

      <TopBar
        state={state}
        unreadCount={unreadCount}
        currentTimeZone={tzPrefs.currentTimeZone}
        onSetRole={(role) => dispatch({ type: 'SET_ROLE', role })}
        onOpenLanguageModal={() => openWindow('language')}
        onToggleRtl={() => dispatch({ type: 'TOGGLE_RTL' })}
        onOpenNotifications={() => openWindow('notifications')}
        onResetDemo={() => {
          setOpenWindows([]);
          setMinimizedIds([]);
          setEditingEventId(null);
          setDeleteEventTarget(null);
          dispatch({ type: 'RESET_DEMO' });
        }}
      />

      {/* Compact World Clock & Time Zone / Meeting Planner bar */}
      <WorldClockBar
        lang={lang}
        prefs={tzPrefs}
        onUpdatePrefs={updateTzPrefs}
        onOpenTimeZones={() => openWindow('timezones')}
        onOpenMeetingPlanner={() => openWindow('meeting-planner')}
      />

      {/* Quiet transient status message (never uses window.alert) */}
      {state.uiFeedback && (
        <div
          role="status"
          aria-live="polite"
          className="px-4 lg:px-6 py-2 border-b mc-hairline flex items-center justify-between gap-3 text-xs font-medium mc-animate-fade"
          style={{
            backgroundColor:
              state.uiFeedback.tone === 'warning'
                ? 'var(--mc-apricot-soft)'
                : state.uiFeedback.tone === 'success'
                  ? 'var(--mc-mint-soft)'
                  : 'var(--mc-surface)',
            color:
              state.uiFeedback.tone === 'warning'
                ? 'var(--mc-apricot-ink)'
                : 'var(--mc-ink)',
          }}
        >
          <span>{tText(state.uiFeedback.text, lang)}</span>
          <button
            type="button"
            onClick={() => dispatch({ type: 'CLEAR_FEEDBACK' })}
            className="mc-interactive min-h-[36px] min-w-[36px] rounded flex items-center justify-center shrink-0 hover:opacity-75"
            aria-label={tText(UI_COPY.dismiss, lang)}
          >
            <IconClose size={15} />
          </button>
        </div>
      )}

      {/* Main 3-column desktop shell: Sidebar | Calendar Workspace | Event Drawer */}
      <div className="flex-1 flex min-h-0">
        <Sidebar
          state={state}
          onToggleCalendar={(calendarId) =>
            dispatch({ type: 'TOGGLE_CALENDAR_FILTER', calendarId })
          }
          onShowAllCalendars={() => dispatch({ type: 'SHOW_ALL_CALENDARS' })}
          onToggleShowArchived={() => dispatch({ type: 'TOGGLE_SHOW_ARCHIVED' })}
          onOpenCreateEvent={() => openWindow('create-event')}
          onOpenCreateCalendar={() => openWindow('create-calendar')}
          onOpenManageCalendars={() => openWindow('manage-calendars')}
          onOpenAccessModal={() => openWindow('access')}
          onOpenManageScenarios={() => openWindow('manage-scenarios')}
          onLaunchScenario={(scenarioId) =>
            dispatch({ type: 'APPLY_SCENARIO', scenarioId })
          }
          onMoveBreakfast={() => {
            dispatch({ type: 'SIMULATE_MOVE_BREAKFAST' });
            openBreakfastDemo();
          }}
        />

        <main id="main-calendar" className="flex-1 min-w-0 flex flex-col min-h-0">
          {/* Calendar Toolbar */}
          <div
            className="px-4 lg:px-6 py-3 border-b mc-hairline flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            <div className="flex items-center justify-between sm:justify-start gap-2 min-w-0">
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'NAVIGATE_PERIOD', direction: -1 })}
                  className="mc-interactive min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center border mc-hairline hover:bg-[#EFE9DC]"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory)' }}
                  aria-label={tText(UI_COPY.previous, lang)}
                >
                  <IconChevronStart size={18} />
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'GO_TODAY' })}
                  className="mc-interactive min-h-[44px] px-3 rounded-lg text-xs font-semibold border mc-hairline hover:bg-[#EFE9DC] whitespace-nowrap"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory)' }}
                >
                  {tText(UI_COPY.simulatedTodayLabel, lang)}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'NAVIGATE_PERIOD', direction: 1 })}
                  className="mc-interactive min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center border mc-hairline hover:bg-[#EFE9DC]"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory)' }}
                  aria-label={tText(UI_COPY.next, lang)}
                >
                  <IconChevronEnd size={18} />
                </button>
              </div>

              <h2
                className="mc-serif text-lg sm:text-xl font-semibold truncate ms-1 mc-tabular"
                style={{ color: 'var(--mc-ink)' }}
              >
                {periodTitle}
              </h2>
            </div>

            {/* Segmented view switch: Agenda / Week / Month */}
            <div
              className="flex items-center gap-1 p-1 rounded-lg self-start sm:self-auto shrink-0"
              style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
              role="group"
              aria-label={tText(UI_COPY.viewLabel, lang)}
            >
              {(['agenda', 'week', 'month'] as const).map((viewKey) => {
                const active = state.activeView === viewKey;
                return (
                  <button
                    key={viewKey}
                    type="button"
                    aria-pressed={active}
                    onClick={() => dispatch({ type: 'SET_VIEW', view: viewKey })}
                    className="mc-interactive min-h-[40px] sm:min-h-[36px] px-3 rounded-md text-xs font-semibold whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--mc-surface)' : 'transparent',
                      color: active ? 'var(--mc-teal)' : 'var(--mc-ink-muted)',
                      boxShadow: active ? '0 1px 2px rgba(21,63,61,0.08)' : 'none',
                    }}
                  >
                    {tText(UI_COPY[viewKey], lang)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 10-second calm scan line */}
          {(attentionCount > 0 || changedCount > 0 || unreadCount > 0) && (
            <div
              className="px-4 lg:px-6 py-2 border-b mc-hairline flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
              style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink-muted)' }}
            >
              {changedCount > 0 && (
                <span className="font-semibold" style={{ color: 'var(--mc-apricot-ink)' }}>
                  <span className="mc-tabular">{changedCount}</span>{' '}
                  {lang === 'de' ? 'geändert/abgesagt' : 'changed or cancelled'}
                </span>
              )}
              {attentionCount > 0 && (
                <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                  <span className="mc-tabular">{attentionCount}</span>{' '}
                  {tText(UI_COPY.summaryAttention, lang)}
                </span>
              )}
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => openWindow('notifications')}
                  className="font-semibold underline underline-offset-4 hover:opacity-80"
                  style={{ color: 'var(--mc-teal)' }}
                >
                  <span className="mc-tabular">{unreadCount}</span>{' '}
                  {tText(UI_COPY.summaryUnread, lang)}
                </button>
              )}
            </div>
          )}

          {/* Mobile compact calendar filter strip + quick management shortcuts */}
          <div
            className="lg:hidden px-3 py-2 border-b mc-hairline mc-scroll-x flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--mc-ivory)' }}
            aria-label={tText(UI_COPY.calendarsHeading, lang)}
          >
            {visibleCalendars.map((cal) => {
              const checked = state.activeCalendarFilterIds[cal.id] !== false;
              return (
                <button
                  key={cal.id}
                  type="button"
                  aria-pressed={checked}
                  onClick={() =>
                    dispatch({ type: 'TOGGLE_CALENDAR_FILTER', calendarId: cal.id })
                  }
                  className="mc-interactive min-h-[40px] px-2.5 rounded-lg border text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: checked ? cal.softBg : 'transparent',
                    color: checked ? cal.textColor : 'var(--mc-ink-muted)',
                    borderColor: checked ? 'rgba(21,63,61,0.22)' : 'var(--mc-border)',
                    opacity: checked ? 1 : 0.72,
                  }}
                >
                  <CalendarSymbol symbol={cal.symbol} size={13} />
                  <span>{tText(cal.name, lang)}</span>
                </button>
              );
            })}

            {canCreate && (
              <>
                <button
                  type="button"
                  onClick={() => openWindow('manage-calendars')}
                  className="mc-interactive min-h-[40px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                  style={{ color: 'var(--mc-teal)', backgroundColor: 'var(--mc-surface)' }}
                >
                  <CalendarSymbol symbol="people" size={14} />
                  <span>{tText(UI_COPY.manageCalendars, lang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openWindow('access')}
                  className="mc-interactive min-h-[40px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
                  style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-surface)' }}
                >
                  <IconShield size={14} />
                  <span>{tText(UI_COPY.manageAccess, lang)}</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => openWindow('manage-scenarios')}
              className="mc-interactive min-h-[40px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0"
              style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory-strong)' }}
            >
              <span>{tText(UI_COPY.tryScenarioHeading, lang)}</span>
            </button>
          </div>

          {/* Active Calendar View */}
          {state.activeView === 'agenda' && (
            <AgendaView
              state={state}
              currentTimeZone={tzPrefs.currentTimeZone}
              onSelectDate={(date) => dispatch({ type: 'SELECT_DATE', date })}
              onSelectEvent={(eventId) => {
                setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
                dispatch({ type: 'SELECT_EVENT', eventId });
              }}
              onShowAllCalendars={() => dispatch({ type: 'SHOW_ALL_CALENDARS' })}
            />
          )}
          {state.activeView === 'week' && (
            <WeekView
              state={state}
              currentTimeZone={tzPrefs.currentTimeZone}
              onSelectDate={(date) => dispatch({ type: 'SELECT_DATE', date })}
              onSelectEvent={(eventId) => {
                setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
                dispatch({ type: 'SELECT_EVENT', eventId });
              }}
            />
          )}
          {state.activeView === 'month' && (
            <MonthView
              state={state}
              currentTimeZone={tzPrefs.currentTimeZone}
              onSelectDate={(date) => dispatch({ type: 'SELECT_DATE', date })}
              onSelectEvent={(eventId) => {
                setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
                dispatch({ type: 'SELECT_EVENT', eventId });
              }}
            />
          )}
        </main>

        {/* Event Details Drawer */}
        <EventDrawer
          state={state}
          currentTimeZone={tzPrefs.currentTimeZone}
          isMinimized={isWindowMinimized('event-drawer')}
          onMinimize={() => minimizeWindow('event-drawer')}
          onClose={() => closeWindow('event-drawer')}
          onSelectEvent={(eventId) => {
            setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
            dispatch({ type: 'SELECT_EVENT', eventId });
          }}
          onLinkEventToCalendar={(eventId, calendarId) =>
            dispatch({ type: 'LINK_EVENT_TO_CALENDAR', eventId, calendarId })
          }
          onUpdateRsvp={(eventId, memberId, status) =>
            dispatch({ type: 'UPDATE_RSVP', eventId, memberId, status })
          }
          onUpdateTravelMode={(eventId, memberId, travelMode) =>
            dispatch({ type: 'UPDATE_TRAVEL_MODE', eventId, memberId, travelMode })
          }
          onToggleSeat={(eventId, memberId) =>
            dispatch({ type: 'TOGGLE_SEAT', eventId, memberId })
          }
          onUpdateMeetingSpot={(eventId, spot) =>
            dispatch({ type: 'UPDATE_MEETING_SPOT', eventId, spot })
          }
          onConfirmDeparture={(eventId, memberId) =>
            dispatch({ type: 'CONFIRM_DEPARTURE', eventId, memberId })
          }
          onShiftDeparture={(eventId, time) =>
            dispatch({ type: 'SHIFT_DEPARTURE', eventId, time })
          }
          onToggleBringItem={(eventId, itemId, memberId) =>
            dispatch({ type: 'TOGGLE_BRING_ITEM', eventId, itemId, memberId })
          }
          onAddBringItem={(eventId, label, memberId) =>
            dispatch({ type: 'ADD_BRING_ITEM', eventId, label, memberId })
          }
          onSimulateMoveBreakfast={() => dispatch({ type: 'SIMULATE_MOVE_BREAKFAST' })}
          onRespondVolunteerRole={(eventId, role, status) =>
            dispatch({ type: 'RESPOND_VOLUNTEER_ROLE', eventId, role, status })
          }
          onAssignVolunteerRole={(eventId, role, memberId) =>
            dispatch({ type: 'ASSIGN_VOLUNTEER_ROLE', eventId, role, memberId })
          }
          onToggleCancelEvent={(eventId) =>
            dispatch({ type: 'TOGGLE_CANCEL_EVENT', eventId })
          }
          onEditEvent={(eventId) => {
            setEditingEventId(eventId);
            openWindow('edit-event');
          }}
          onDuplicateEvent={(eventId) =>
            dispatch({ type: 'DUPLICATE_EVENT', eventId })
          }
          onDeleteEvent={(eventId) => {
            const evt = state.events.find((e) => e.id === eventId) ?? null;
            setDeleteEventTarget(evt);
          }}
          onMoveEventToCalendar={(eventId, targetCalendarId) =>
            dispatch({ type: 'MOVE_EVENT_TO_CALENDAR', eventId, targetCalendarId })
          }
          onUpdatePrivateNote={(eventId, note) =>
            dispatch({ type: 'UPDATE_EVENT_PRIVATE_NOTE', eventId, note })
          }
          onAddPrepTask={(eventId, label, privateOnly) =>
            dispatch({ type: 'ADD_PREP_TASK', eventId, label, privateOnly })
          }
          onTogglePrepTask={(eventId, taskId) =>
            dispatch({ type: 'TOGGLE_PREP_TASK', eventId, taskId })
          }
          onDeletePrepTask={(eventId, taskId) =>
            dispatch({ type: 'DELETE_PREP_TASK', eventId, taskId })
          }
        />
      </div>

      {/* Mobile Sticky Add Button */}
      {canCreate && (!state.selectedEventId || isWindowMinimized('event-drawer')) && (
        <button
          type="button"
          onClick={() => openWindow('create-event')}
          className={`lg:hidden mc-interactive fixed end-4 z-30 min-h-[48px] px-5 rounded-full text-sm font-semibold flex items-center gap-2 ${
            minimizedEntries.length > 0 ? 'bottom-16' : 'bottom-4'
          }`}
          style={{
            backgroundColor: 'var(--mc-teal)',
            color: '#FFFDF8',
            boxShadow: '0 6px 20px rgba(0, 100, 92, 0.28)',
          }}
        >
          <IconPlus size={18} />
          <span>{tText(UI_COPY.addEvent, lang)}</span>
        </button>
      )}

      {/* Multi-window dialogs — kept mounted while minimised so unsaved state & scroll persist */}
      {isWindowOpen('create-event') && (
        <EventEditorModal
          state={state}
          defaultTimeZone={tzPrefs.currentTimeZone}
          isMinimized={isWindowMinimized('create-event')}
          onMinimize={() => minimizeWindow('create-event')}
          zIndex={windowZIndex('create-event')}
          onClose={() => closeWindow('create-event')}
          onCreate={(payload) => dispatch({ type: 'CREATE_EVENT', ...payload })}
          onUpdate={(payload) => dispatch({ type: 'UPDATE_EVENT', ...payload })}
        />
      )}

      {isWindowOpen('edit-event') && editingEvent && (
        <EventEditorModal
          key={editingEvent.id}
          state={state}
          editingEvent={editingEvent}
          defaultTimeZone={tzPrefs.currentTimeZone}
          isMinimized={isWindowMinimized('edit-event')}
          onMinimize={() => minimizeWindow('edit-event')}
          zIndex={windowZIndex('edit-event')}
          onClose={() => closeWindow('edit-event')}
          onCreate={(payload) => dispatch({ type: 'CREATE_EVENT', ...payload })}
          onUpdate={(payload) => dispatch({ type: 'UPDATE_EVENT', ...payload })}
        />
      )}

      {isWindowOpen('create-calendar') && (
        <CreateCalendarModal
          state={state}
          minimizeLabel={tV3('minimize', lang)}
          isMinimized={isWindowMinimized('create-calendar')}
          onMinimize={() => minimizeWindow('create-calendar')}
          zIndex={windowZIndex('create-calendar')}
          onClose={() => closeWindow('create-calendar')}
          onSubmit={(payload) => dispatch({ type: 'CREATE_CALENDAR', ...payload })}
        />
      )}

      {isWindowOpen('manage-calendars') && (
        <CalendarManagerModal
          state={state}
          isMinimized={isWindowMinimized('manage-calendars')}
          onMinimize={() => minimizeWindow('manage-calendars')}
          zIndex={windowZIndex('manage-calendars')}
          onClose={() => closeWindow('manage-calendars')}
          onCreate={(payload) => dispatch({ type: 'CREATE_CALENDAR', ...payload })}
          onUpdate={(payload) => dispatch({ type: 'UPDATE_CALENDAR', ...payload })}
          onDuplicate={(calendarId) => dispatch({ type: 'DUPLICATE_CALENDAR', calendarId })}
          onArchive={(calendarId) => dispatch({ type: 'ARCHIVE_CALENDAR', calendarId })}
          onRestore={(calendarId) => dispatch({ type: 'RESTORE_CALENDAR', calendarId })}
          onToggleShowArchived={() => dispatch({ type: 'TOGGLE_SHOW_ARCHIVED' })}
          onDelete={(calendarId) => dispatch({ type: 'DELETE_CALENDAR', calendarId })}
          onTransferOwnership={(calendarId, newOwnerId) =>
            dispatch({ type: 'TRANSFER_CALENDAR_OWNERSHIP', calendarId, newOwnerId })
          }
          onLeave={(calendarId, memberId) =>
            dispatch({ type: 'MEMBER_LEAVE_CALENDAR', calendarId, memberId })
          }
        />
      )}

      {isWindowOpen('manage-scenarios') && (
        <ScenarioManagerModal
          state={state}
          isMinimized={isWindowMinimized('manage-scenarios')}
          onMinimize={() => minimizeWindow('manage-scenarios')}
          zIndex={windowZIndex('manage-scenarios')}
          onClose={() => closeWindow('manage-scenarios')}
          onCreate={(name, description, targetRole) =>
            dispatch({ type: 'CREATE_SCENARIO', name, description, targetRole })
          }
          onSaveCurrent={(name, description) =>
            dispatch({ type: 'SAVE_CURRENT_AS_SCENARIO', name, description })
          }
          onUpdate={(scenarioId, name, description) =>
            dispatch({ type: 'UPDATE_SCENARIO', scenarioId, name, description })
          }
          onDuplicate={(scenarioId) => dispatch({ type: 'DUPLICATE_SCENARIO', scenarioId })}
          onDelete={(scenarioId) => dispatch({ type: 'DELETE_SCENARIO', scenarioId })}
          onRestoreBuiltIns={() => dispatch({ type: 'RESTORE_BUILTIN_SCENARIOS' })}
          onLaunch={(scenarioId) => dispatch({ type: 'APPLY_SCENARIO', scenarioId })}
        />
      )}

      {isWindowOpen('access') && (
        <InvitationsModal
          state={state}
          isMinimized={isWindowMinimized('access')}
          onMinimize={() => minimizeWindow('access')}
          zIndex={windowZIndex('access')}
          onClose={() => closeWindow('access')}
          onAddFictionalMember={(name, email, username) =>
            dispatch({ type: 'ADD_FICTIONAL_MEMBER', name, email, username })
          }
          onInviteMembers={(calendarId, memberIds, role) =>
            dispatch({ type: 'INVITE_MEMBERS', calendarId, memberIds, role })
          }
          onAccept={(calendarId, memberId) =>
            dispatch({ type: 'ACCEPT_INVITE', calendarId, memberId })
          }
          onDecline={(calendarId, memberId) =>
            dispatch({ type: 'DECLINE_INVITE', calendarId, memberId })
          }
          onExpire={(calendarId, memberId) =>
            dispatch({ type: 'EXPIRE_INVITE', calendarId, memberId })
          }
          onRevoke={(calendarId, memberId) =>
            dispatch({ type: 'REVOKE_INVITE', calendarId, memberId })
          }
          onResend={(calendarId, memberId) =>
            dispatch({ type: 'RESEND_INVITE', calendarId, memberId })
          }
          onChangeMemberRole={(calendarId, memberId, role) =>
            dispatch({ type: 'CHANGE_MEMBER_ROLE', calendarId, memberId, role })
          }
          onRemoveMember={(calendarId, memberId) =>
            dispatch({ type: 'REMOVE_MEMBER', calendarId, memberId })
          }
          onLeave={(calendarId, memberId) =>
            dispatch({ type: 'MEMBER_LEAVE_CALENDAR', calendarId, memberId })
          }
        />
      )}

      {isWindowOpen('notifications') && (
        <NotificationsModal
          state={state}
          minimizeLabel={tV3('minimize', lang)}
          isMinimized={isWindowMinimized('notifications')}
          onMinimize={() => minimizeWindow('notifications')}
          zIndex={windowZIndex('notifications')}
          onClose={() => closeWindow('notifications')}
          onMarkRead={(notificationId) =>
            dispatch({ type: 'MARK_NOTIFICATION_READ', notificationId })
          }
          onMarkAllRead={() => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })}
          onOpenEvent={(eventId) => {
            setMinimizedIds((prev) => prev.filter((x) => x !== 'event-drawer'));
            dispatch({ type: 'SELECT_EVENT', eventId });
          }}
          onUpdateSettings={(patch) => dispatch({ type: 'UPDATE_REMINDER_SETTINGS', patch })}
          onSetClock={(hhmm) => dispatch({ type: 'SET_SIMULATED_CLOCK', hhmm })}
        />
      )}

      {isWindowOpen('language') && (
        <LanguageModal
          currentLanguage={lang}
          isMinimized={isWindowMinimized('language')}
          onMinimize={() => minimizeWindow('language')}
          zIndex={windowZIndex('language')}
          onSelectLanguage={(language) => dispatch({ type: 'SET_LANGUAGE', language })}
          onClose={() => closeWindow('language')}
        />
      )}

      {isWindowOpen('timezones') && (
        <TimeZoneManagerModal
          lang={lang}
          prefs={tzPrefs}
          isMinimized={isWindowMinimized('timezones')}
          onMinimize={() => minimizeWindow('timezones')}
          zIndex={windowZIndex('timezones')}
          onUpdatePrefs={updateTzPrefs}
          onClose={() => closeWindow('timezones')}
        />
      )}

      {isWindowOpen('meeting-planner') && (
        <MeetingPlannerModal
          state={state}
          defaultSourceZone={tzPrefs.currentTimeZone}
          defaultParticipants={['Europe/Berlin', 'Asia/Tokyo', 'Europe/London']}
          isMinimized={isWindowMinimized('meeting-planner')}
          onMinimize={() => minimizeWindow('meeting-planner')}
          zIndex={windowZIndex('meeting-planner')}
          onClose={() => closeWindow('meeting-planner')}
          onSaveEvent={(payload) => dispatch({ type: 'CREATE_EVENT', ...payload })}
        />
      )}

      {/* Compact Floating Bar for Minimised Windows */}
      <MinimizedFloatingBar
        windows={minimizedEntries}
        barLabel={tV3('minimizedBarLabel', lang)}
        restoreLabel={tV3('restoreWindow', lang)}
        closeLabel={tText(UI_COPY.close, lang)}
        unsavedHint={tV3('unsavedKept', lang)}
        onRestore={restoreWindow}
        onClose={closeWindow}
      />

      {deleteEventTarget && (
        <ConfirmDialog
          title={tText(UI_COPY.confirmDeleteEventTitle, lang)}
          body={`${tText(deleteEventTarget.title, lang)}: ${tText(UI_COPY.confirmDeleteEventBody, lang)}`}
          confirmLabel={
            deleteEventTarget.seriesId
              ? tText(UI_COPY.applyToEntireSeries, lang)
              : tText(UI_COPY.deleteLabel, lang)
          }
          secondaryActionLabel={
            deleteEventTarget.seriesId
              ? tText(UI_COPY.applyToSingleOnly, lang)
              : undefined
          }
          onSecondaryAction={
            deleteEventTarget.seriesId
              ? () => {
                  dispatch({
                    type: 'DELETE_EVENT',
                    eventId: deleteEventTarget.id,
                    scope: 'single',
                  });
                  setDeleteEventTarget(null);
                }
              : undefined
          }
          cancelLabel={tText(UI_COPY.cancel, lang)}
          onConfirm={() => {
            dispatch({
              type: 'DELETE_EVENT',
              eventId: deleteEventTarget.id,
              scope: deleteEventTarget.seriesId ? 'series' : 'single',
            });
            setDeleteEventTarget(null);
          }}
          onCancel={() => setDeleteEventTarget(null)}
        />
      )}
    </div>
  );
}
