import React from 'react';
import { UI_COPY, tText } from '../calendar/i18n';
import { CalendarSymbol, IconPlus, IconShield } from '../calendar/icons';
import { getVisibleCalendars } from '../calendar/selectors';
import { CalendarState } from '../calendar/types';

interface SidebarProps {
  state: CalendarState;
  onToggleCalendar: (calendarId: string) => void;
  onShowAllCalendars: () => void;
  onToggleShowArchived: () => void;
  onOpenCreateEvent: () => void;
  onOpenCreateCalendar: () => void;
  onOpenManageCalendars: () => void;
  onOpenAccessModal: () => void;
  onOpenManageScenarios: () => void;
  onLaunchScenario: (scenarioId: string) => void;
  onMoveBreakfast: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  state,
  onToggleCalendar,
  onShowAllCalendars,
  onToggleShowArchived,
  onOpenCreateEvent,
  onOpenCreateCalendar,
  onOpenManageCalendars,
  onOpenAccessModal,
  onOpenManageScenarios,
  onLaunchScenario,
  onMoveBreakfast,
}) => {
  const lang = state.language;
  const visibleCalendars = getVisibleCalendars(state);
  const allRoleCalendars = getVisibleCalendars(state, true);
  const archivedCount = allRoleCalendars.filter((c) => c.isArchived).length;
  const allChecked = visibleCalendars.every(
    (c) => state.activeCalendarFilterIds[c.id] !== false
  );
  const canCreate = state.currentRole !== 'visitor';

  return (
    <aside
      className="hidden lg:flex lg:flex-col w-[264px] shrink-0 border-e mc-hairline px-5 py-6 gap-7 overflow-y-auto"
      style={{ backgroundColor: 'var(--mc-ivory)' }}
      aria-label={tText(UI_COPY.calendarsHeading, lang)}
    >
      {/* Primary Create Button */}
      {canCreate ? (
        <button
          type="button"
          onClick={onOpenCreateEvent}
          className="mc-interactive w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
          style={{
            backgroundColor: 'var(--mc-teal)',
            color: '#FFFDF8',
          }}
        >
          <IconPlus size={18} />
          <span>{tText(UI_COPY.addEventLong, lang)}</span>
        </button>
      ) : (
        <div
          className="p-3.5 rounded-lg border mc-hairline text-xs leading-relaxed"
          style={{ backgroundColor: 'var(--mc-ivory-strong)', color: 'var(--mc-ink-muted)' }}
        >
          {tText(UI_COPY.demoRoleHint, lang)}
        </div>
      )}

      {/* Calendar filters */}
      <section className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 pb-1.5 border-b mc-hairline">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.calendarsHeading, lang)}
          </h2>
          {!allChecked && (
            <button
              type="button"
              onClick={onShowAllCalendars}
              className="text-xs font-semibold underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
              style={{ color: 'var(--mc-teal)' }}
            >
              {tText(UI_COPY.allCalendarsShown, lang)}
            </button>
          )}
        </div>

        <ul className="flex flex-col gap-1">
          {visibleCalendars.map((cal) => {
            const checked = state.activeCalendarFilterIds[cal.id] !== false;
            const visLabel =
              cal.visibility === 'private'
                ? tText(UI_COPY.visibilityPrivate, lang)
                : cal.visibility === 'shared'
                  ? tText(UI_COPY.visibilityShared, lang)
                  : tText(UI_COPY.visibilityPublic, lang);

            return (
              <li key={cal.id}>
                <label className="mc-interactive flex items-center gap-3 px-2 py-2 rounded-lg cursor-pointer min-h-[44px] hover:bg-[#EFE9DC]">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleCalendar(cal.id)}
                    className="w-4 h-4 rounded shrink-0 accent-[#00645C]"
                  />
                  <span
                    className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
                    style={{ backgroundColor: cal.softBg, color: cal.textColor }}
                    aria-hidden="true"
                  >
                    <CalendarSymbol symbol={cal.symbol} size={15} />
                  </span>
                  <span className="flex flex-col min-w-0 flex-1">
                    <span
                      className="text-sm font-medium truncate"
                      style={{ color: 'var(--mc-ink)' }}
                      title={tText(cal.name, lang)}
                    >
                      {tText(cal.name, lang)}
                    </span>
                    <span className="text-xs truncate" style={{ color: 'var(--mc-ink-muted)' }}>
                      {visLabel}
                      {cal.isArchived ? ` · ${tText(UI_COPY.archivedLabel, lang)}` : ''}
                      {cal.isSensitivePersonal ? ` · ${lang === 'de' ? 'Sensibel' : 'Sensitive'}` : ''}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>

        {archivedCount > 0 && (
          <label
            className="flex items-center gap-2 min-h-[36px] px-2 text-xs cursor-pointer"
            style={{ color: 'var(--mc-ink-muted)' }}
          >
            <input
              type="checkbox"
              checked={state.showArchivedCalendars}
              onChange={onToggleShowArchived}
              className="w-3.5 h-3.5 accent-[#00645C]"
            />
            <span>
              {tText(UI_COPY.showArchivedLabel, lang)} ({archivedCount})
            </span>
          </label>
        )}

        {canCreate && (
          <div className="pt-2 flex flex-col gap-1">
            <button
              type="button"
              onClick={onOpenCreateCalendar}
              className="mc-interactive min-h-[44px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 hover:bg-[#EFE9DC] text-start"
              style={{ color: 'var(--mc-teal)' }}
            >
              <IconPlus size={16} />
              <span>{tText(UI_COPY.createPrivateCalendar, lang)}</span>
            </button>
            <button
              type="button"
              onClick={onOpenManageCalendars}
              className="mc-interactive min-h-[44px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 hover:bg-[#EFE9DC] text-start"
              style={{ color: 'var(--mc-ink)' }}
            >
              <CalendarSymbol symbol="people" size={16} />
              <span>{tText(UI_COPY.manageCalendars, lang)}</span>
            </button>
            <button
              type="button"
              onClick={onOpenAccessModal}
              className="mc-interactive min-h-[44px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 hover:bg-[#EFE9DC] text-start"
              style={{ color: 'var(--mc-ink)' }}
            >
              <IconShield size={16} />
              <span>{tText(UI_COPY.manageAccess, lang)}</span>
            </button>
          </div>
        )}
      </section>

      {/* Try a scenario (clearly separate from personal calendars) */}
      <section className="flex flex-col gap-2 pt-3 border-t mc-hairline">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
            {tText(UI_COPY.tryScenarioHeading, lang)}
          </h2>
          <button
            type="button"
            onClick={onOpenManageScenarios}
            className="text-xs font-semibold underline underline-offset-4 hover:opacity-80 whitespace-nowrap"
            style={{ color: 'var(--mc-teal)' }}
          >
            {tText(UI_COPY.editLabel, lang)}
          </button>
        </div>

        <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
          {tText(UI_COPY.scenarioDistinctBanner, lang)}
        </p>

        <div className="flex flex-col gap-1.5">
          {state.scenarios.slice(0, 4).map((sc) => {
            const active = state.activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => onLaunchScenario(sc.id)}
                className="mc-interactive min-h-[44px] px-3 py-2 rounded-lg text-xs font-medium text-start border hover:bg-[#EFE9DC]"
                style={{
                  color: 'var(--mc-ink)',
                  backgroundColor: active ? 'var(--mc-mint-soft)' : 'var(--mc-surface)',
                  borderColor: active ? 'var(--mc-teal)' : 'var(--mc-border)',
                }}
              >
                <div className="font-semibold truncate">{tText(sc.name, lang)}</div>
                <div className="text-[11px] truncate" style={{ color: 'var(--mc-ink-muted)' }}>
                  {sc.kind === 'built-in'
                    ? tText(UI_COPY.builtInScenarioTag, lang)
                    : tText(UI_COPY.customScenarioTag, lang)}
                </div>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenManageScenarios}
          className="mc-interactive min-h-[40px] px-3 rounded-lg text-xs font-semibold text-start border mc-hairline hover:bg-[#EFE9DC]"
          style={{ color: 'var(--mc-ink)', backgroundColor: 'var(--mc-ivory-strong)' }}
        >
          {tText(UI_COPY.manageScenariosBtn, lang)}
        </button>

        {state.currentRole !== 'visitor' && (
          <button
            type="button"
            onClick={onMoveBreakfast}
            disabled={state.breakfastMoved}
            className="mc-interactive min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-start disabled:opacity-60 disabled:cursor-default"
            style={{
              backgroundColor: state.breakfastMoved
                ? 'var(--mc-mint-soft)'
                : 'var(--mc-apricot-soft)',
              color: state.breakfastMoved ? 'var(--mc-teal)' : 'var(--mc-apricot-ink)',
            }}
          >
            {state.breakfastMoved
              ? tText(UI_COPY.breakfastAlreadyMoved, lang)
              : tText(UI_COPY.moveBreakfastNow, lang)}
          </button>
        )}
      </section>
    </aside>
  );
};
