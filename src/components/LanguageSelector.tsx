import React, { useEffect, useMemo, useState } from 'react';
import { UI_COPY, getLanguageMeta, tText, tV3 } from '../calendar/i18n';
import { IconCheck, IconPlus, IconStar, IconStarFilled } from '../calendar/icons';
import {
  foldSearchText,
  languageRegistry,
  validateTranslationPackJson,
} from '../calendar/languageRegistry';
import { Language, LanguageMeta, ScriptKind, TextDirection } from '../calendar/types';
import { ModalShell } from './CreateModals';

/**
 * Clean language trigger button: displays ONLY the active language name.
 * No circle/globe icon and no dropdown chevron symbol.
 */
export const LanguageTriggerButton: React.FC<{
  language: Language;
  onClick: () => void;
  ariaLabel?: string;
}> = ({ language, onClick, ariaLabel }) => {
  const meta = getLanguageMeta(language);
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel ?? `${tText(UI_COPY.languageLabel, language)}: ${meta.nativeName}`}
      aria-haspopup="dialog"
      className="mc-interactive min-h-[40px] px-3 rounded-lg border mc-hairline text-xs sm:text-sm font-semibold hover:bg-[#EFE9DC] shrink-0 whitespace-nowrap"
      style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
    >
      <bdi dir={meta.dir}>{meta.nativeName}</bdi>
    </button>
  );
};

interface LanguageModalProps {
  currentLanguage: Language;
  isMinimized?: boolean;
  onMinimize?: () => void;
  zIndex?: number;
  onSelectLanguage: (lang: Language) => void;
  onClose: () => void;
}

type LangTab = 'all' | 'favorites' | 'recent' | 'suggest' | 'admin';

export const LanguageModal: React.FC<LanguageModalProps> = ({
  currentLanguage,
  isMinimized,
  onMinimize,
  zIndex,
  onSelectLanguage,
  onClose,
}) => {
  const [registryTick, setRegistryTick] = useState(0);
  const [tab, setTab] = useState<LangTab>('all');
  const [query, setQuery] = useState('');

  // Suggest language form
  const [sugName, setSugName] = useState('');
  const [sugRegion, setSugRegion] = useState('');
  const [sugHint, setSugHint] = useState('');
  const [sugSaved, setSugSaved] = useState(false);

  // Admin custom language form
  const [admCode, setAdmCode] = useState('');
  const [admNative, setAdmNative] = useState('');
  const [admEnglish, setAdmEnglish] = useState('');
  const [admDir, setAdmDir] = useState<TextDirection>('ltr');
  const [admScript, setAdmScript] = useState<ScriptKind>('latin');
  const [admFallback, setAdmFallback] = useState('en');
  const [admJson, setAdmJson] = useState('');
  const [admMessage, setAdmMessage] = useState<{ text: string; tone: 'ok' | 'err' } | null>(null);

  useEffect(() => languageRegistry.subscribe(() => setRegistryTick((n) => n + 1)), []);

  const allLanguages = useMemo(
    () => languageRegistry.getAll(tab === 'admin'),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [registryTick, tab]
  );
  const favorites = useMemo(
    () => languageRegistry.getFavorites(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [registryTick]
  );
  const recents = useMemo(
    () => languageRegistry.getRecents(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [registryTick]
  );
  const suggestions = useMemo(
    () => languageRegistry.getSuggestions(),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [registryTick]
  );

  const filteredLanguages = useMemo(() => {
    let base = allLanguages;
    if (tab === 'favorites') {
      base = base.filter((l) => favorites.includes(l.code));
    } else if (tab === 'recent') {
      base = recents
        .map((code) => base.find((l) => l.code === code))
        .filter((x): x is LanguageMeta => Boolean(x));
    }
    const q = foldSearchText(query).trim();
    if (!q) return base;
    return base.filter((l) => {
      const hay = foldSearchText(
        [l.code, l.nativeName, l.englishName, l.germanName ?? '', ...(l.aliases ?? [])].join(' ')
      );
      return hay.includes(q);
    });
  }, [allLanguages, favorites, recents, query, tab]);

  const handleChoose = (code: Language) => {
    languageRegistry.recordUsage(code);
    onSelectLanguage(code);
    onClose();
  };

  const handleAddCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const code = admCode.trim();
    if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/.test(code)) {
      setAdmMessage({ text: 'Use a valid BCP 47 code (e.g. "fr", "pt-BR", "fa-AF").', tone: 'err' });
      return;
    }
    if (!admNative.trim() || !admEnglish.trim()) {
      setAdmMessage({ text: 'Native name and English name are required.', tone: 'err' });
      return;
    }
    let parsedPack: Record<string, string> | undefined;
    if (admJson.trim()) {
      try {
        parsedPack = validateTranslationPackJson(admJson);
      } catch (err) {
        setAdmMessage({
          text: err instanceof Error ? err.message : 'Invalid JSON pack.',
          tone: 'err',
        });
        return;
      }
    }
    languageRegistry.addOrUpdate(
      {
        code,
        nativeName: admNative.trim(),
        englishName: admEnglish.trim(),
        germanName: admEnglish.trim(),
        shortCode: code.slice(0, 3).toUpperCase(),
        dir: admDir,
        script: admScript,
        intlLocale: code,
        fallback: admFallback,
        status: 'draft',
        enabled: true,
        isCustom: true,
      },
      parsedPack
    );
    setAdmCode('');
    setAdmNative('');
    setAdmEnglish('');
    setAdmJson('');
    setAdmMessage({ text: `Saved "${code}" locally.`, tone: 'ok' });
  };

  const handleExportPack = (code: string) => {
    const pack = languageRegistry.getCustomPack(code) ?? {};
    const payload = JSON.stringify(pack, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-calendar-pack-${code}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const tabs: { id: LangTab; label: string }[] = [
    { id: 'all', label: tV3('allLanguages', currentLanguage) },
    { id: 'favorites', label: tV3('favoriteLanguages', currentLanguage) },
    { id: 'recent', label: tV3('recentLanguages', currentLanguage) },
    { id: 'suggest', label: tV3('suggestLanguage', currentLanguage) },
    { id: 'admin', label: tV3('languageAdmin', currentLanguage) },
  ];

  return (
    <ModalShell
      title={tText(UI_COPY.languageLabel, currentLanguage)}
      closeLabel={tText(UI_COPY.close, currentLanguage)}
      minimizeLabel={tV3('minimize', currentLanguage)}
      isMinimized={isMinimized}
      onMinimize={onMinimize}
      zIndex={zIndex}
      wide
      onClose={onClose}
    >
      <div className="flex flex-col gap-4">
        {/* Tabs */}
        <div
          role="tablist"
          className="flex items-center gap-1 border-b mc-hairline pb-2 mc-scroll-x"
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(t.id)}
                className="mc-interactive min-h-[38px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0"
                style={{
                  backgroundColor: active ? 'var(--mc-teal)' : 'transparent',
                  color: active ? '#FFFDF8' : 'var(--mc-ink-muted)',
                }}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        {(tab === 'all' || tab === 'favorites' || tab === 'recent') && (
          <>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={tV3('searchLanguagesPlaceholder', currentLanguage)}
              aria-label={tV3('searchLanguagesPlaceholder', currentLanguage)}
              className="min-h-[44px] w-full px-3 rounded-lg border mc-hairline text-sm"
              style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
            />

            {filteredLanguages.length === 0 ? (
              <p className="text-sm py-6 text-center" style={{ color: 'var(--mc-ink-muted)' }}>
                {tV3('noResults', currentLanguage)}
              </p>
            ) : (
              <ul className="divide-y mc-hairline border mc-hairline rounded-xl overflow-hidden" style={{ backgroundColor: 'var(--mc-surface)' }}>
                {filteredLanguages.map((lang) => {
                  const selected = lang.code === currentLanguage;
                  const isFav = favorites.includes(lang.code);
                  return (
                    <li
                      key={lang.code}
                      className="flex items-center justify-between gap-2 px-3 py-2"
                      style={{
                        backgroundColor: selected ? 'var(--mc-mint-soft)' : 'transparent',
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleChoose(lang.code)}
                        className="flex-1 min-h-[44px] flex items-center justify-between gap-3 text-start"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--mc-ink)' }}>
                            <bdi dir={lang.dir}>{lang.nativeName}</bdi>
                            {selected && <IconCheck size={15} className="shrink-0 text-[#00645C]" />}
                          </div>
                          <div className="text-xs truncate" style={{ color: 'var(--mc-ink-muted)' }}>
                            {lang.englishName}
                            {lang.germanName && lang.germanName !== lang.englishName ? ` · ${lang.germanName}` : ''}
                            {' · '}
                            {lang.dir.toUpperCase()}
                            {lang.status === 'draft' && ` · ${tV3('draftTag', currentLanguage)}`}
                            {lang.status === 'reviewed' && ` · ${tV3('reviewedTag', currentLanguage)}`}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold mc-tabular shrink-0" style={{ color: 'var(--mc-ink-muted)' }}>
                          {lang.shortCode}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => languageRegistry.toggleFavorite(lang.code)}
                        aria-label={
                          isFav
                            ? `Remove ${lang.englishName} from favourites`
                            : `Add ${lang.englishName} to favourites`
                        }
                        aria-pressed={isFav}
                        className="mc-interactive min-h-[40px] min-w-[40px] rounded-lg flex items-center justify-center hover:bg-[#EFE9DC]"
                        style={{ color: isFav ? 'var(--mc-apricot)' : 'var(--mc-ink-muted)' }}
                      >
                        {isFav ? <IconStarFilled size={16} /> : <IconStar size={16} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}

        {tab === 'suggest' && (
          <div className="flex flex-col gap-4">
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!sugName.trim()) return;
                languageRegistry.addSuggestion(sugName, sugRegion, sugHint);
                setSugName('');
                setSugRegion('');
                setSugHint('');
                setSugSaved(true);
              }}
            >
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>Language name</span>
                <input
                  type="text"
                  required
                  value={sugName}
                  onChange={(e) => {
                    setSugName(e.target.value);
                    setSugSaved(false);
                  }}
                  placeholder="e.g. Tigrinya / Español / Polski"
                  className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm font-normal"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>Region or dialect</span>
                  <input
                    type="text"
                    value={sugRegion}
                    onChange={(e) => setSugRegion(e.target.value)}
                    placeholder="e.g. Vienna community"
                    className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm font-normal"
                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>Community size (optional)</span>
                  <input
                    type="text"
                    value={sugHint}
                    onChange={(e) => setSugHint(e.target.value)}
                    placeholder="e.g. ~20 families"
                    className="min-h-[44px] px-3 rounded-lg border mc-hairline text-sm font-normal"
                    style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                  />
                </label>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="mc-interactive min-h-[42px] px-4 rounded-lg text-sm font-semibold"
                  style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
                >
                  {tText(UI_COPY.save, currentLanguage)}
                </button>
                {sugSaved && (
                  <span className="text-xs font-semibold" style={{ color: 'var(--mc-teal)' }}>
                    Saved locally.
                  </span>
                )}
              </div>
            </form>

            {suggestions.length > 0 && (
              <div className="pt-3 border-t mc-hairline">
                <ul className="divide-y mc-hairline text-xs">
                  {suggestions.map((s) => (
                    <li key={s.id} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                        {s.name}
                        {s.dialectOrRegion ? ` · ${s.dialectOrRegion}` : ''}
                      </span>
                      <span className="mc-tabular" style={{ color: 'var(--mc-ink-muted)' }}>
                        {s.submittedAt}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {tab === 'admin' && (
          <div className="flex flex-col gap-5">
            <section className="flex flex-col gap-2">
              <div className="text-xs font-semibold" style={{ color: 'var(--mc-ink-muted)' }}>
                {tV3('languageAdmin', currentLanguage)}
              </div>
              <ul
                className="divide-y mc-hairline border mc-hairline rounded-xl overflow-hidden"
                style={{ backgroundColor: 'var(--mc-surface)' }}
              >
                {allLanguages.map((l) => {
                  const locked = l.code === 'en' || l.code === 'de';
                  const enabled = l.enabled !== false;
                  return (
                    <li key={l.code} className="px-3 py-2 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-semibold" style={{ color: 'var(--mc-ink)' }}>
                          <bdi dir={l.dir}>{l.nativeName}</bdi>{' '}
                          <span style={{ color: 'var(--mc-ink-muted)' }}>({l.code})</span>
                        </div>
                        <div style={{ color: 'var(--mc-ink-muted)' }}>
                          {l.englishName} · {l.dir.toUpperCase()} · {enabled ? 'Active' : tV3('disabledTag', currentLanguage)}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleExportPack(l.code)}
                          className="mc-interactive min-h-[34px] px-2.5 rounded-lg border mc-hairline text-[11px] font-semibold"
                          style={{ backgroundColor: 'var(--mc-ivory)', color: 'var(--mc-ink)' }}
                        >
                          JSON
                        </button>
                        <button
                          type="button"
                          disabled={locked}
                          onClick={() => languageRegistry.toggleEnabled(l.code)}
                          className="mc-interactive min-h-[34px] px-2.5 rounded-lg border mc-hairline text-[11px] font-semibold disabled:opacity-40"
                          style={{
                            backgroundColor: enabled ? 'var(--mc-mint-soft)' : 'var(--mc-ivory-strong)',
                            color: 'var(--mc-ink)',
                          }}
                        >
                          {enabled ? 'Disable' : 'Enable'}
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <form
              onSubmit={handleAddCustom}
              className="pt-4 border-t mc-hairline flex flex-col gap-3"
            >
              <div className="text-sm font-semibold mc-serif flex items-center gap-1.5" style={{ color: 'var(--mc-ink)' }}>
                <IconPlus size={15} />
                <span>{tV3('addCustomLanguage', currentLanguage)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={admCode}
                  onChange={(e) => setAdmCode(e.target.value)}
                  placeholder="Code (e.g. fr, es)"
                  className="min-h-[40px] px-3 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
                <input
                  type="text"
                  value={admNative}
                  onChange={(e) => setAdmNative(e.target.value)}
                  placeholder="Native name"
                  className="min-h-[40px] px-3 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
                <input
                  type="text"
                  value={admEnglish}
                  onChange={(e) => setAdmEnglish(e.target.value)}
                  placeholder="English name"
                  className="min-h-[40px] px-3 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <select
                  value={admDir}
                  onChange={(e) => setAdmDir(e.target.value as TextDirection)}
                  className="min-h-[40px] px-2 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                >
                  <option value="ltr">LTR</option>
                  <option value="rtl">RTL</option>
                </select>
                <select
                  value={admScript}
                  onChange={(e) => setAdmScript(e.target.value as ScriptKind)}
                  className="min-h-[40px] px-2 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                >
                  <option value="latin">Latin</option>
                  <option value="arabic">Arabic</option>
                  <option value="cyrillic">Cyrillic</option>
                </select>
                <select
                  value={admFallback}
                  onChange={(e) => setAdmFallback(e.target.value)}
                  className="min-h-[40px] px-2 rounded-lg border mc-hairline text-xs"
                  style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
                >
                  <option value="en">Fallback: EN</option>
                  <option value="de">Fallback: DE</option>
                  <option value="fa">Fallback: FA</option>
                  <option value="hr">Fallback: HR</option>
                </select>
              </div>
              <textarea
                rows={3}
                value={admJson}
                onChange={(e) => setAdmJson(e.target.value)}
                placeholder='Optional JSON pack: {"appName": "Mon calendrier", "week": "Semaine"}'
                className="p-2.5 rounded-lg border mc-hairline text-xs font-mono"
                style={{ backgroundColor: 'var(--mc-surface)', color: 'var(--mc-ink)' }}
              />
              {admMessage && (
                <p
                  className="text-xs font-semibold"
                  style={{ color: admMessage.tone === 'ok' ? 'var(--mc-teal)' : 'var(--mc-danger)' }}
                >
                  {admMessage.text}
                </p>
              )}
              <button
                type="submit"
                className="mc-interactive self-start min-h-[40px] px-4 rounded-lg text-xs font-semibold"
                style={{ backgroundColor: 'var(--mc-teal)', color: '#FFFDF8' }}
              >
                {tText(UI_COPY.save, currentLanguage)}
              </button>
            </form>
          </div>
        )}
      </div>
    </ModalShell>
  );
};
