import React from 'react';
import { LANGUAGE_REGISTRY, UI_COPY, tText } from '../calendar/i18n';
import {
  IconBell,
  IconBrandMark,
  IconGlobe,
  IconReset,
} from '../calendar/icons';
import { DEMO_ROLE_IDS, PEOPLE } from '../calendar/seed';
import { CalendarState, Language, RoleId } from '../calendar/types';

interface TopBarProps {
  state: CalendarState;
  unreadCount: number;
  onSetRole: (role: RoleId) => void;
  onSetLanguage: (lang: Language) => void;
  onToggleRtl: () => void;
  onOpenNotifications: () => void;
  onResetDemo: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  state,
  unreadCount,
  onSetRole,
  onSetLanguage,
  onToggleRtl,
  onOpenNotifications,
  onResetDemo,
}) => {
  const lang = state.language;

  return (
    <header
      className="border-b mc-hairline sticky top-0 z-30"
      style={{ backgroundColor: 'rgba(251, 248, 241, 0.96)', backdropFilter: 'blur(8px)' }}
    >
      {/* Main row: Brand + utility controls (compact single row on mobile & desktop) */}
      <div className="px-4 lg:px-6 min-h-[56px] flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className="flex items-center justify-center shrink-0"
            style={{ color: 'var(--mc-teal)' }}
            aria-hidden="true"
          >
            <IconBrandMark size={22} />
          </span>
          <h1
            className="mc-serif text-xl sm:text-2xl font-semibold tracking-tight whitespace-nowrap shrink-0"
            style={{ color: 'var(--mc-ink)' }}
          >
            {tText(UI_COPY.appName, lang)}
          </h1>
          <span
            className="hidden xl:inline text-xs ms-2 whitespace-nowrap shrink-0 mc-tabular"
            style={{ color: 'var(--mc-ink-muted)' }}
          >
            {tText(UI_COPY.timezoneTag, lang)}
          </span>
        </div>

        {/* Right utility actions */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          <label
            className="mc-interactive min-h-[44px] px-2 rounded-lg text-xs font-semibold flex items-center gap-1 hover:bg-[#EFE9DC] shrink-0"
            style={{ color: 'var(--mc-ink)' }}
          >
            <IconGlobe size={15} />
            <span className="sr-only">{tText(UI_COPY.languageLabel, lang)}</span>
            <select
              aria-label={tText(UI_COPY.languageLabel, lang)}
              value={lang}
              onChange={(e) => onSetLanguage(e.target.value as Language)}
              className="bg-transparent text-xs font-semibold outline-none cursor-pointer max-w-[104px] sm:max-w-none min-h-[36px]"
              style={{ color: 'var(--mc-ink)' }}
            >
              {LANGUAGE_REGISTRY.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {entry.nativeName}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={onToggleRtl}
            aria-pressed={state.rtlTest}
            className="mc-interactive min-h-[44px] min-w-[44px] px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
            style={{
              color: state.rtlTest ? '#FFFDF8' : 'var(--mc-ink)',
              backgroundColor: state.rtlTest ? 'var(--mc-teal)' : 'transparent',
            }}
            title="Test right-to-left layout"
          >
            {state.rtlTest ? tText(UI_COPY.rtlToggle, lang) : tText(UI_COPY.ltrToggle, lang)}
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            className="mc-interactive min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
            style={{ color: 'var(--mc-ink)' }}
            aria-label={`${tText(UI_COPY.notifications, lang)} (${unreadCount})`}
          >
            <IconBell size={18} />
            <span className="hidden sm:inline">{tText(UI_COPY.notifications, lang)}</span>
            {unreadCount > 0 && (
              <span
                className="mc-tabular text-xs font-bold px-1.5 py-0.5 rounded"
                style={{
                  backgroundColor: 'var(--mc-apricot-soft)',
                  color: 'var(--mc-apricot-ink)',
                }}
              >
                {unreadCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onResetDemo}
            className="mc-interactive min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-[#EFE9DC] whitespace-nowrap shrink-0"
            style={{ color: 'var(--mc-ink-muted)' }}
            title={tText(UI_COPY.resetDemo, lang)}
            aria-label={tText(UI_COPY.resetDemo, lang)}
          >
            <IconReset size={16} />
            <span className="hidden md:inline">{tText(UI_COPY.resetDemo, lang)}</span>
          </button>
        </div>
      </div>

      {/* Conspicuous Demo Role Switch Bar — UI simulation only */}
      <div
        className="px-4 lg:px-6 border-t mc-hairline flex items-center justify-between gap-2 mc-scroll-x"
        style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
        role="region"
        aria-label={tText(UI_COPY.demoSimulationLabel, lang)}
      >
        <div className="flex items-center gap-2 py-1.5 shrink-0">
          <span
            className="text-xs font-semibold whitespace-nowrap shrink-0"
            style={{ color: 'var(--mc-ink-muted)' }}
          >
            {tText(UI_COPY.demoSimulationLabel, lang)}:
          </span>

          <div className="flex items-center gap-1" role="tablist" aria-label="Demo roles">
            {DEMO_ROLE_IDS.map((roleId) => {
              const person = PEOPLE[roleId];
              const active = state.currentRole === roleId;
              return (
                <button
                  key={roleId}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSetRole(roleId)}
                  className="mc-interactive min-h-[44px] sm:min-h-[36px] px-3 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-1.5"
                  style={{
                    backgroundColor: active ? 'var(--mc-teal)' : 'transparent',
                    color: active ? '#FFFDF8' : 'var(--mc-ink)',
                  }}
                >
                  <span>{tText(person.shortLabel, lang)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <span
          className="hidden md:inline text-xs whitespace-nowrap shrink-0 py-1.5"
          style={{ color: 'var(--mc-ink-muted)' }}
        >
          {tText(UI_COPY.demoSimulationNote, lang)}
          {' · '}
          {tText(PEOPLE[state.currentRole].roleSummary, lang)}
        </span>
      </div>
    </header>
  );
};
