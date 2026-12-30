import React, { useMemo, useState } from 'react';
import { UI_COPY, tText, tV3 } from '../calendar/i18n';
import { IconCrosshair, IconStar, IconStarFilled } from '../calendar/icons';
import {
  CORE_TEST_ZONES,
  computeDayDifference,
  detectDeviceTimeZone,
  estimateTimeZoneFromCoords,
  findNextDstTransition,
  formatDayDeltaTag,
  getAllAvailableTimeZones,
  getTimeZoneLabel,
  getTimeZoneSnapshot,
  runDstVerificationSuite,
  searchTimeZones,
} from '../calendar/timezoneUtils';
import { Language, TimeZonePreferences } from '../calendar/types';
import { ModalShell } from './CreateModals';

interface TimeZoneManagerModalProps {
  lang: Language;
  prefs: TimeZonePreferences;
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onUpdatePrefs: (patch: Partial<TimeZonePreferences>) => void;
  onClose: () => void;
}

export const TimeZoneManagerModal: React.FC<TimeZoneManagerModalProps> = ({
  lang,
  prefs,
  isMinimized,
  onMinimize,
  zIndex,
  onUpdatePrefs,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [showDstTests, setShowDstTests] = useState(false);
  const [geoStatus, setGeoStatus] = useState<string | null>(null);
  const [now] = useState(() => new Date());

  const allZones = useMemo(() => getAllAvailableTimeZones(), []);
  const deviceTz = useMemo(() => detectDeviceTimeZone(), []);
  const currentSnap = useMemo(
    () => getTimeZoneSnapshot(prefs.currentTimeZone, now, lang),
    [prefs.currentTimeZone, now, lang]
  );

  const filteredZones = useMemo(() => {
    const matches = searchTimeZones(query, allZones);
    if (query.trim()) return matches.slice(0, 60);
    // Prioritize favourites, core cities, current & home
    const pinOrder = new Set([
      prefs.currentTimeZone,
      prefs.homeTimeZone,
      ...prefs.favoriteTimeZones,
      ...CORE_TEST_ZONES,
    ]);
    const pinned = matches.filter((z) => pinOrder.has(z.id));
    const rest = matches.filter((z) => !pinOrder.has(z.id));
    return [...pinned, ...rest].slice(0, 45);
  }, [query, allZones, prefs.currentTimeZone, prefs.homeTimeZone, prefs.favoriteTimeZones]);

  const dstRows = useMemo(
    () => (showDstTests ? runDstVerificationSuite() : []),
    [showDstTests]
  );

  const toggleFavorite = (tzId: string) => {
    const next = prefs.favoriteTimeZones.includes(tzId)
      ? prefs.favoriteTimeZones.filter((z) => z !== tzId)
      : [...prefs.favoriteTimeZones, tzId];
    onUpdatePrefs({ favoriteTimeZones: next });
  };

  const toggleWorldClock = (tzId: string) => {
    const next = prefs.worldClockTimeZones.includes(tzId)
      ? prefs.worldClockTimeZones.filter((z) => z !== tzId)
      : [...prefs.worldClockTimeZones, tzId];
    onUpdatePrefs({ worldClockTimeZones: next });
  };

  const handleLocationDetect = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGeoStatus('Location services are unavailable in this browser.');
      return;
    }
    setGeoStatus('Requesting location permission…');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const estimated = estimateTimeZoneFromCoords(pos.coords.latitude, pos.coords.longitude);
        const label = getTimeZoneLabel(estimated);
        onUpdatePrefs({
          currentTimeZone: estimated,
          autoDetectDeviceTz: false,
          travelSimulationZone: null,
          lastLocationGuess: {
            timeZone: estimated,
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            timestamp: new Date().toISOString(),
          },
        });
        setGeoStatus(`Estimated offline: ${label.city} (${estimated}). No coordinates sent externally.`);
      },
      () => {
        setGeoStatus('Permission declined. Existing time zone unchanged.');
      },
      { timeout: 8000, maximumAge: 600000 }
    );
  };

  return (
    <ModalShell
      title={tV3('timeZonesBtn', lang)}
      closeLabel={tText(UI_COPY.close, lang)}
      minimizeLabel={tV3('minimize', lang)}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      wide
      onClose={onClose}
    >
      <div className="flex flex-col gap-5">
        {/* Active Home / Local summary */}
        <div
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border mc-hairline"
          style={{ backgroundColor: 'var(--mc-surface)' }}
        >
          <div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
              {tV3('homeTimeZone', lang)}
            </div>
            <div className="text-sm font-bold" style={{ color: 'var(--mc-ink)' }}>
              {getTimeZoneLabel(prefs.homeTimeZone).city}{' '}
              <span className="font-normal text-xs" style={{ color: 'var(--mc-ink-muted)' }}>
                {prefs.homeTimeZone}
              </span>
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
              {tV3('currentLocalTimeZone', lang)}
            </div>
            <div className="text-sm font-bold" style={{ color: 'var(--mc-teal)' }}>
              {getTimeZoneLabel(prefs.currentTimeZone).city}{' '}
              <span className="mc-tabular">{currentSnap.timeStr}</span>{' '}
              <span className="font-normal text-xs mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                {currentSnap.offsetLabel}
              </span>
            </div>
          </div>
        </div>

        {/* Auto-detection, travel & optional explicit geolocation */}
        <section className="flex flex-col gap-2.5 text-sm">
          <label className="flex items-center justify-between gap-3 min-h-[40px] cursor-pointer">
            <span>
              {tV3('autoDetectDeviceTz', lang)}{' '}
              <span className="text-xs mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                ({deviceTz})
              </span>
            </span>
            <input
              type="checkbox"
              checked={prefs.autoDetectDeviceTz}
              onChange={(e) => {
                const checked = e.target.checked;
                onUpdatePrefs({
                  autoDetectDeviceTz: checked,
                  currentTimeZone: checked ? deviceTz : prefs.currentTimeZone,
                  travelSimulationZone: checked ? null : prefs.travelSimulationZone,
                });
              }}
              className="w-4 h-4 accent-[#00645C] shrink-0"
            />
          </label>

          <label className="flex items-center justify-between gap-3 min-h-[40px] cursor-pointer">
            <span>{tV3('autoAdjustTravel', lang)}</span>
            <input
              type="checkbox"
              checked={prefs.autoAdjustWhenTravelling}
              onChange={(e) => onUpdatePrefs({ autoAdjustWhenTravelling: e.target.checked })}
              className="w-4 h-4 accent-[#00645C] shrink-0"
            />
          </label>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2 pt-1">
            <label className="flex items-center gap-2 text-xs font-semibold flex-1">
              <span className="shrink-0" style={{ color: 'var(--mc-ink-muted)' }}>
                {tV3('simulateTravel', lang)}:
              </span>
              <select
                value={prefs.travelSimulationZone ?? ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val) {
                    onUpdatePrefs({
                      travelSimulationZone: null,
                      currentTimeZone: prefs.homeTimeZone,
                    });
                  } else {
                    onUpdatePrefs({
                      travelSimulationZone: val,
                      currentTimeZone: val,
                      autoDetectDeviceTz: false,
                    });
                  }
                }}
                className="min-h-[40px] flex-1 px-2.5 rounded-lg border mc-hairline text-xs"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              >
                <option value="">— {getTimeZoneLabel(prefs.homeTimeZone).city} ({tV3('homeTimeZone', lang)})</option>
                {CORE_TEST_ZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {getTimeZoneLabel(tz).city} ({tz})
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={handleLocationDetect}
              className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              <IconCrosshair size={15} />
              <span>{tV3('detectByLocation', lang)}</span>
            </button>
          </div>
          <p className="text-[11px] leading-relaxed" style={{ color: 'var(--mc-ink-muted)' }}>
            {tV3('locationPrivacyNote', lang)}
            {geoStatus && <span className="block font-semibold mt-1" style={{ color: 'var(--mc-teal)' }}>{geoStatus}</span>}
          </p>
        </section>

        {/* Searchable IANA Zone List */}
        <section className="flex flex-col gap-2.5">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={tV3('searchTimeZones', lang)}
            aria-label={tV3('searchTimeZones', lang)}
            className="min-h-[44px] w-full px-3 rounded-lg border mc-hairline text-sm"
            style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
          />
          <ul
            className="divide-y mc-hairline border mc-hairline rounded-xl overflow-hidden max-h-80 overflow-y-auto"
            style={{ backgroundColor: 'var(--mc-surface)' }}
          >
            {filteredZones.map((zone) => {
              const snap = getTimeZoneSnapshot(zone.id, now, lang);
              const delta = computeDayDifference(currentSnap.dateStr, snap.dateStr);
              const isFav = prefs.favoriteTimeZones.includes(zone.id);
              const inClock = prefs.worldClockTimeZones.includes(zone.id);
              const isHome = prefs.homeTimeZone === zone.id;
              const isCurrent = prefs.currentTimeZone === zone.id;
              const nextDst = (CORE_TEST_ZONES as readonly string[]).includes(zone.id)
                ? findNextDstTransition(zone.id, now)
                : null;

              return (
                <li
                  key={zone.id}
                  className="px-3 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  style={{
                    backgroundColor: isCurrent ? 'var(--mc-mint-soft)' : 'transparent',
                  }}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                        {zone.city}
                      </span>
                      <span className="text-xs mc-tabular font-bold" style={{ color: 'var(--mc-ink)' }}>
                        {snap.timeStr}
                      </span>
                      {delta !== 0 && (
                        <span className="text-[11px] font-bold mc-tabular" style={{ color: 'var(--mc-apricot-ink)' }}>
                          {formatDayDeltaTag(delta, lang)}
                        </span>
                      )}
                      <span className="text-[11px] mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                        {snap.offsetLabel} · {snap.isDst ? tV3('dstActive', lang) : tV3('standardTime', lang)}
                      </span>
                    </div>
                    <div className="text-[11px]" style={{ color: 'var(--mc-ink-muted)' }}>
                      {zone.country} · {zone.id}
                      {nextDst ? ` · DST: ${nextDst.date} (${nextDst.fromOffset} → ${nextDst.toOffset})` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 flex-wrap">
                    <button
                      type="button"
                      onClick={() => toggleFavorite(zone.id)}
                      aria-label={`Favourite ${zone.city}`}
                      aria-pressed={isFav}
                      className="mc-interactive min-h-[34px] min-w-[34px] rounded-lg flex items-center justify-center hover:bg-[#EFE9DC]"
                      style={{ color: isFav ? 'var(--mc-apricot)' : 'var(--mc-ink-muted)' }}
                    >
                      {isFav ? <IconStarFilled size={15} /> : <IconStar size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWorldClock(zone.id)}
                      className="mc-interactive min-h-[34px] px-2 rounded-lg border mc-hairline text-[11px] font-semibold"
                      style={{
                        backgroundColor: inClock ? 'var(--mc-mint)' : 'var(--mc-ivory)',
                        color: 'var(--mc-ink)',
                      }}
                    >
                      {tV3('showInWorldClock', lang)}
                    </button>
                    <button
                      type="button"
                      disabled={isHome}
                      onClick={() => onUpdatePrefs({ homeTimeZone: zone.id })}
                      className="mc-interactive min-h-[34px] px-2 rounded-lg border mc-hairline text-[11px] font-semibold disabled:opacity-45"
                      style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                    >
                      {tV3('setAsHome', lang)}
                    </button>
                    <button
                      type="button"
                      disabled={isCurrent}
                      onClick={() =>
                        onUpdatePrefs({
                          currentTimeZone: zone.id,
                          autoDetectDeviceTz: false,
                          travelSimulationZone: zone.id === prefs.homeTimeZone ? null : zone.id,
                        })
                      }
                      className="mc-interactive min-h-[34px] px-2 rounded-lg text-[11px] font-semibold disabled:opacity-45"
                      style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                    >
                      {tV3('setAsCurrent', lang)}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* DST Verification Suite */}
        <section className="pt-3 border-t mc-hairline flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <h3 className="mc-serif text-base font-semibold" style={{ color: 'var(--mc-ink)' }}>
              {tV3('dstVerificationTitle', lang)}
            </h3>
            <button
              type="button"
              onClick={() => setShowDstTests((v) => !v)}
              className="mc-interactive min-h-[36px] px-3 rounded-lg border mc-hairline text-xs font-semibold"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            >
              {showDstTests ? tText(UI_COPY.close, lang) : tV3('runDstTests', lang)}
            </button>
          </div>
          {showDstTests && (
            <div className="mc-scroll-x border mc-hairline rounded-xl" style={{ backgroundColor: 'var(--mc-surface)' }}>
              <table className="w-full text-xs mc-tabular border-collapse">
                <thead>
                  <tr className="border-b mc-hairline text-start" style={{ backgroundColor: 'var(--mc-ivory-strong)', color: 'var(--mc-ink-muted)' }}>
                    <th className="p-2 text-start font-semibold">Case</th>
                    <th className="p-2 text-start font-semibold">Berlin</th>
                    <th className="p-2 text-start font-semibold">London</th>
                    <th className="p-2 text-start font-semibold">Vienna</th>
                    <th className="p-2 text-start font-semibold">Tehran</th>
                    <th className="p-2 text-start font-semibold">Tokyo</th>
                    <th className="p-2 text-start font-semibold">New York</th>
                    <th className="p-2 text-start font-semibold">Sydney</th>
                  </tr>
                </thead>
                <tbody className="divide-y mc-hairline">
                  {dstRows.map((row) => (
                    <tr key={row.label}>
                      <td className="p-2 font-sans font-semibold whitespace-nowrap" style={{ color: 'var(--mc-ink)' }}>
                        <div>{row.label}</div>
                        <div className="text-[11px] font-normal" style={{ color: 'var(--mc-ink-muted)' }}>
                          {row.date} {row.sourceTime} · {row.statusNote}
                        </div>
                      </td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.berlin}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.london}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.vienna}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.tehran}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.tokyo}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.newYork}</td>
                      <td className="p-2 whitespace-nowrap font-semibold" style={{ color: 'var(--mc-ink)' }}>{row.sydney}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </ModalShell>
  );
};
