import { LanguageMeta, LanguageSuggestion } from './types';

/**
 * Authoritative Master V2 + V3 language registry (12 built-in languages/scripts)
 * with favourites, recents, enable/disable admin, custom BCP 47 packs, and suggestions.
 */
export const BUILTIN_LANGUAGES: LanguageMeta[] = [
  {
    code: 'en',
    nativeName: 'English',
    englishName: 'English',
    germanName: 'Englisch',
    shortCode: 'EN',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'en-GB',
    aliases: ['en-US', 'British', 'American', 'Englisch'],
    fallback: 'en',
    status: 'reviewed',
    completeness: 100,
    enabled: true,
  },
  {
    code: 'de',
    nativeName: 'Deutsch',
    englishName: 'German',
    germanName: 'Deutsch',
    shortCode: 'DE',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'de-AT',
    aliases: ['de-AT', 'de-CH', 'Austrian German', 'Österreichisches Deutsch'],
    fallback: 'en',
    status: 'reviewed',
    completeness: 100,
    enabled: true,
  },
  {
    code: 'fa',
    nativeName: 'فارسی',
    englishName: 'Persian',
    germanName: 'Persisch',
    shortCode: 'FA',
    dir: 'rtl',
    script: 'arabic',
    intlLocale: 'fa-IR',
    aliases: ['Farsi', 'Parsi', 'پارسی', 'ایران'],
    fallback: 'en',
    status: 'reviewed',
    completeness: 98,
    enabled: true,
  },
  {
    code: 'ckb',
    nativeName: 'کوردی سۆرانی',
    englishName: 'Kurdish (Sorani)',
    germanName: 'Kurdisch (Sorani)',
    shortCode: 'CKB',
    dir: 'rtl',
    script: 'arabic',
    intlLocale: 'ckb-IQ',
    aliases: ['Central Kurdish', 'سۆرانی', 'Soranî', 'کوردی', 'کوردیی ناوەندی'],
    fallback: 'fa',
    status: 'reviewed',
    completeness: 95,
    enabled: true,
  },
  {
    code: 'kmr',
    nativeName: 'Kurdî (Kurmancî)',
    englishName: 'Kurdish (Kurmanji)',
    germanName: 'Kurdisch (Kurmandschi)',
    shortCode: 'KMR',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'ku-TR',
    aliases: ['Northern Kurdish', 'Kurmanci', 'Kurmanji'],
    fallback: 'en',
    status: 'reviewed',
    completeness: 95,
    enabled: true,
  },
  {
    code: 'ar',
    nativeName: 'العربية',
    englishName: 'Arabic',
    germanName: 'Arabisch',
    shortCode: 'AR',
    dir: 'rtl',
    script: 'arabic',
    intlLocale: 'ar-EG',
    aliases: ['عربي', 'Modern Standard Arabic', 'العربيه'],
    fallback: 'en',
    status: 'reviewed',
    completeness: 98,
    enabled: true,
  },
  {
    code: 'tr',
    nativeName: 'Türkçe',
    englishName: 'Turkish',
    germanName: 'Türkisch',
    shortCode: 'TR',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'tr-TR',
    aliases: ['Turkce', 'Turk'],
    fallback: 'de',
    status: 'draft',
    completeness: 92,
    enabled: true,
  },
  {
    code: 'uk',
    nativeName: 'Українська',
    englishName: 'Ukrainian',
    germanName: 'Ukrainisch',
    shortCode: 'UK',
    dir: 'ltr',
    script: 'cyrillic',
    intlLocale: 'uk-UA',
    aliases: ['Ukrayinska', 'Ukrainisch', 'Ukraina'],
    fallback: 'de',
    status: 'draft',
    completeness: 90,
    enabled: true,
  },
  {
    code: 'bs',
    nativeName: 'Bosanski',
    englishName: 'Bosnian',
    germanName: 'Bosnisch',
    shortCode: 'BS',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'bs-BA',
    aliases: ['BHS', 'Bošnjaci'],
    fallback: 'de',
    status: 'draft',
    completeness: 90,
    enabled: true,
  },
  {
    code: 'hr',
    nativeName: 'Hrvatski',
    englishName: 'Croatian',
    germanName: 'Kroatisch',
    shortCode: 'HR',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'hr-HR',
    aliases: ['Hrvatska', 'Croat'],
    fallback: 'de',
    status: 'draft',
    completeness: 90,
    enabled: true,
  },
  {
    code: 'sr-Latn',
    nativeName: 'Srpski (latinica)',
    englishName: 'Serbian (Latin)',
    germanName: 'Serbisch (Lateinisch)',
    shortCode: 'SR-L',
    dir: 'ltr',
    script: 'latin',
    intlLocale: 'sr-Latn-RS',
    aliases: ['Serbocroatian', 'Srpski latinica'],
    fallback: 'de',
    status: 'draft',
    completeness: 90,
    enabled: true,
  },
  {
    code: 'sr-Cyrl',
    nativeName: 'Српски (ћирилица)',
    englishName: 'Serbian (Cyrillic)',
    germanName: 'Serbisch (Kyrillisch)',
    shortCode: 'SR-C',
    dir: 'ltr',
    script: 'cyrillic',
    intlLocale: 'sr-Cyrl-RS',
    aliases: ['Србија', 'Srpski cirilica'],
    fallback: 'sr-Latn',
    status: 'draft',
    completeness: 90,
    enabled: true,
  },
];

const STORAGE_KEY = 'mycal-v3-lang-prefs';

export interface PersistedLangPrefs {
  favorites: string[];
  recents: string[];
  suggestions: LanguageSuggestion[];
  customLanguages: LanguageMeta[];
  disabledCodes: string[];
  customPacks: Record<string, Record<string, string>>;
}

export function foldSearchText(value: unknown): string {
  return String(value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replaceAll('ي', 'ی')
    .replaceAll('ك', 'ک')
    .replaceAll('ı', 'i')
    .replaceAll('ß', 'ss');
}

function loadPrefs(): PersistedLangPrefs {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedLangPrefs>;
      return {
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : ['de', 'en'],
        recents: Array.isArray(parsed.recents) ? parsed.recents : ['en', 'de'],
        suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
        customLanguages: Array.isArray(parsed.customLanguages) ? parsed.customLanguages : [],
        disabledCodes: Array.isArray(parsed.disabledCodes) ? parsed.disabledCodes : [],
        customPacks:
          parsed.customPacks && typeof parsed.customPacks === 'object' ? parsed.customPacks : {},
      };
    }
  } catch {
    // Ignore storage failures inside restricted offline iframes
  }
  return {
    favorites: ['de', 'en'],
    recents: ['en', 'de'],
    suggestions: [],
    customLanguages: [],
    disabledCodes: [],
    customPacks: {},
  };
}

class LanguageRegistryManager {
  private languages: LanguageMeta[];
  private suggestions: LanguageSuggestion[];
  private favorites: string[];
  private recents: string[];
  private customPacks: Record<string, Record<string, string>>;
  private listeners: Set<() => void> = new Set();

  constructor() {
    const prefs = loadPrefs();
    const disabledSet = new Set(prefs.disabledCodes);
    this.languages = BUILTIN_LANGUAGES.map((l) => ({
      ...l,
      enabled: l.code === 'en' || l.code === 'de' ? true : !disabledSet.has(l.code),
    }));
    for (const custom of prefs.customLanguages) {
      const existingIdx = this.languages.findIndex((l) => l.code === custom.code);
      if (existingIdx >= 0) {
        this.languages[existingIdx] = { ...this.languages[existingIdx], ...custom };
      } else {
        this.languages.push({ ...custom, isCustom: true });
      }
    }
    this.favorites = prefs.favorites;
    this.recents = prefs.recents;
    this.suggestions = prefs.suggestions;
    this.customPacks = prefs.customPacks;
  }

  private persist() {
    try {
      if (typeof localStorage === 'undefined') return;
      const customLanguages = this.languages.filter((l) => l.isCustom);
      const disabledCodes = this.languages.filter((l) => l.enabled === false).map((l) => l.code);
      const data: PersistedLangPrefs = {
        favorites: this.favorites,
        recents: this.recents,
        suggestions: this.suggestions,
        customLanguages,
        disabledCodes,
        customPacks: this.customPacks,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
    for (const fn of this.listeners) fn();
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  getAll(includeDisabled = false): LanguageMeta[] {
    return includeDisabled ? [...this.languages] : this.languages.filter((l) => l.enabled !== false);
  }

  get(code: string): LanguageMeta | undefined {
    return this.languages.find((l) => l.code === code);
  }

  addOrUpdate(meta: LanguageMeta, customPack?: Record<string, string>) {
    const idx = this.languages.findIndex((l) => l.code === meta.code);
    if (idx >= 0) {
      this.languages[idx] = { ...this.languages[idx], ...meta };
    } else {
      this.languages.push({ ...meta, isCustom: true });
    }
    if (customPack) {
      this.customPacks[meta.code] = customPack;
    }
    this.persist();
  }

  getCustomPack(code: string): Record<string, string> | undefined {
    return this.customPacks[code];
  }

  toggleEnabled(code: string) {
    if (code === 'en' || code === 'de') return;
    const lang = this.get(code);
    if (lang) {
      lang.enabled = lang.enabled === false ? true : false;
      this.persist();
    }
  }

  addSuggestion(name: string, dialectOrRegion: string, speakerCountHint = '') {
    this.suggestions.push({
      id: `sug-${Date.now()}`,
      name: name.trim(),
      dialectOrRegion: dialectOrRegion.trim(),
      speakerCountHint: speakerCountHint.trim(),
      submittedAt: new Date().toISOString().slice(0, 10),
    });
    this.persist();
  }

  getSuggestions(): LanguageSuggestion[] {
    return [...this.suggestions];
  }

  getFavorites(): string[] {
    return [...this.favorites];
  }

  toggleFavorite(code: string) {
    if (this.favorites.includes(code)) {
      this.favorites = this.favorites.filter((c) => c !== code);
    } else {
      this.favorites = [...this.favorites, code];
    }
    this.persist();
  }

  getRecents(): string[] {
    return [...this.recents];
  }

  recordUsage(code: string) {
    this.recents = [code, ...this.recents.filter((c) => c !== code)].slice(0, 6);
    this.persist();
  }
}

export const languageRegistry = new LanguageRegistryManager();

/**
 * Validates imported JSON translation overrides strictly (plain string key/value pairs, no HTML).
 */
export function validateTranslationPackJson(raw: string): Record<string, string> {
  const parsed = JSON.parse(raw) as unknown;
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
    throw new Error('Use a JSON object of plain text key/value pairs.');
  }
  const entries = Object.entries(parsed as Record<string, unknown>);
  if (entries.length > 1500) {
    throw new Error('Too many translation entries (max 1500).');
  }
  const clean: Record<string, string> = {};
  for (const [k, v] of entries) {
    if (!k || k.length > 250 || k in Object.prototype) {
      throw new Error(`Invalid key: ${k}`);
    }
    if (typeof v !== 'string' || v.length > 1500 || /[<>]/.test(v)) {
      throw new Error(`Invalid text value for key "${k}". Plain text only (no HTML).`);
    }
    clean[k] = v;
  }
  return clean;
}
