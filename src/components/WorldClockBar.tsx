import React, { useEffect, useState } from 'react';
import { tV3 } from '../calendar/i18n';
import { IconAlert, IconCalendarClock, IconClock } from '../calendar/icons';
import {
  computeDayDifference,
  formatDayDeltaTag,
  getTimeZoneLabel,
  getTimeZoneSnapshot,
} from '../calendar/timezoneUtils';
import { Language, TimeZonePreferences } from '../calendar/types';

interface WorldClockBarProps {
  lang: Language;
  prefs: TimeZonePreferences;
  onUpdatePrefs: (patch: Partial<TimeZonePreferences>) => void;
  onOpenTimeZones: () => void;
  onOpenMeetingPlanner: () => void;
}

export const WorldClockBar: React.FC<WorldClockBarProps> = ({
  lang,
  prefs,
  onUpdatePrefs,
  onOpenTimeZones,
  onOpenMeetingPlanner,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const currentSnap = getTimeZoneSnapshot(prefs.currentTimeZone, now, lang);
  const homeSnap = getTimeZoneSnapshot(prefs.homeTimeZone, now, lang);
  const isTravelling = prefs.currentTimeZone !== prefs.homeTimeZone;

  const uniqueZones = Array.from(
    new Set([prefs.currentTimeZone, prefs.homeTimeZone, ...prefs.worldClockTimeZones])
  ).slice(0, 6);

  return (
    <section
      aria-label={tV3('worldClockTitle', lang)}
      className="border-b mc-hairline px-3 sm:px-5 py-2"
      style={{ backgroundColor: 'var(--mc-ivory-strong)' }}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {prefs.showWorldClock ? (
          <div className="flex items-center gap-4 mc-scroll-x min-w-0 flex-1 py-0.5">
            {uniqueZones.map((tz) => {
              const snap = getTimeZoneSnapshot(tz, now, lang);
              const meta = getTimeZoneLabel(tz);
              const delta = computeDayDifference(currentSnap.dateStr, snap.dateStr);
              const isHome = tz === prefs.homeTimeZone;
              const isCurrent = tz === prefs.currentTimeZone;
              return (
                <div
                  key={tz}
                  className="shrink-0 flex items-baseline gap-1.5 text-xs"
                  title={`${tz} · ${snap.offsetLabel} · ${snap.isDst ? tV3('dstActive', lang) : tV3('standardTime', lang)}`}
                >
                  <span
                    className={isCurrent ? 'font-bold' : 'font-semibold'}
                    style={{ color: isCurrent ? 'var(--mc-teal)' : 'var(--mc-ink)' }}
                  >
                    {meta.city}
                  </span>
                  <span className="mc-tabular font-semibold" style={{ color: 'var(--mc-ink)' }}>
                    {snap.timeStr}
                  </span>
                  {delta !== 0 && (
                    <span
                      className="text-[11px] font-bold mc-tabular"
                      style={{ color: 'var(--mc-apricot-ink)' }}
                    >
                      {formatDayDeltaTag(delta, lang)}
                    </span>
                  )}
                  <span className="text-[11px] mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                    {snap.offsetLabel}
                    {isHome ? ' · H' : ''}
                    {snap.isDst ? ' · DST' : ''}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center gap-2 text-xs min-w-0 flex-1" style={{ color: 'var(--mc-ink-muted)' }}>
            <IconClock size={14} className="shrink-0" />
            <span className="truncate font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {getTimeZoneLabel(prefs.currentTimeZone).city}
            </span>
            <span className="mc-tabular">{currentSnap.timeStr}</span>
            <span className="mc-tabular">{currentSnap.offsetLabel}</span>
          </div>
        )}

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => onUpdatePrefs({ showWorldClock: !prefs.showWorldClock })}
            className="mc-interactive min-h-[34px] px-2.5 rounded-lg text-xs font-semibold hover:bg-[#E7E0D0]"
            style={{ color: 'var(--mc-ink-muted)' }}
          >
            {prefs.showWorldClock ? tV3('hideWorldClock', lang) : tV3('showWorldClock', lang)}
          </button>
          <button
            type="button"
            onClick={onOpenTimeZones}
            className="mc-interactive min-h-[34px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold flex items-center gap-1.5 hover:bg-[#EFE9DC]"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          >
            <IconClock size={14} />
            <span className="hidden sm:inline">{tV3('timeZonesBtn', lang)}</span>
          </button>
          <button
            type="button"
            onClick={onOpenMeetingPlanner}
            className="mc-interactive min-h-[34px] px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5"
            style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
          >
            <IconCalendarClock size={14} />
            <span>{tV3('meetingPlannerBtn', lang)}</span>
          </button>
        </div>
      </div>

      {isTravelling && (
        <div
          className="mt-2 pt-2 border-t mc-hairline flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{ color: 'var(--mc-apricot-ink)' }}
        >
          <div className="flex items-center gap-1.5 font-semibold min-w-0">
            <IconAlert size={14} className="shrink-0" />
            <span>
              {tV3('travelBannerTitle', lang)}:{' '}
              {getTimeZoneLabel(prefs.currentTimeZone).city} ({currentSnap.offsetLabel}) ·{' '}
              {tV3('homeTimeZone', lang)}: {getTimeZoneLabel(prefs.homeTimeZone).city} ({homeSnap.offsetLabel})
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() =>
                onUpdatePrefs({
                  currentTimeZone: prefs.homeTimeZone,
                  autoAdjustWhenTravelling: false,
                  travelSimulationZone: null,
                })
              }
              className="mc-interactive min-h-[32px] px-2.5 rounded-lg border mc-hairline text-xs font-semibold"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {tV3('keepHomeZone', lang)}
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
