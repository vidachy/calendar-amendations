export type RoleId = 'alex' | 'maya' | 'nora' | 'visitor';

/** Predefined members plus dynamically added fictional members */
export type MemberId = string;

/** All 12 built-in Master V2 languages plus extensible custom BCP 47 codes */
export type BuiltInLanguage =
  | 'en'
  | 'de'
  | 'fa'
  | 'ckb'
  | 'kmr'
  | 'ar'
  | 'tr'
  | 'uk'
  | 'bs'
  | 'hr'
  | 'sr-Latn'
  | 'sr-Cyrl';

export type Language = BuiltInLanguage | (string & {});

export type TextDirection = 'ltr' | 'rtl';

export type ScriptKind = 'latin' | 'arabic' | 'cyrillic';

export interface LanguageMeta {
  code: Language;
  nativeName: string;
  englishName: string;
  germanName?: string;
  shortCode: string;
  dir: TextDirection;
  script: ScriptKind;
  intlLocale: string;
  aliases?: string[];
  fallback?: Language;
  status?: 'reviewed' | 'draft';
  completeness?: number;
  enabled?: boolean;
  isCustom?: boolean;
}

export interface LanguageSuggestion {
  id: string;
  name: string;
  dialectOrRegion: string;
  speakerCountHint?: string;
  submittedAt: string;
}

export type CalendarViewMode = 'agenda' | 'week' | 'month';

export type CalendarSymbolId = 'home' | 'leaf' | 'lock' | 'people' | 'star' | 'sun';

export type VolunteerRoleKey = 'keys' | 'kitchen' | 'collection' | 'backup';

export type RsvpStatus = 'going' | 'maybe' | 'cannot' | 'none';

export type TravelMode = 'together' | 'separately' | 'undecided';

export type VolunteerAssignmentStatus = 'confirmed' | 'pending' | 'declined' | 'uncovered';

export type CalendarMemberRole =
  | 'owner'
  | 'administrator'
  | 'coordinator'
  | 'editor'
  | 'participant'
  | 'guest';

export type InviteStatus = 'pending' | 'accepted' | 'declined' | 'expired' | 'revoked';

export type EventScheduleType = 'fixed-location' | 'online' | 'all-day';

/**
 * Localized text entry. `en` and `de` are required baselines; additional
 * languages (fa, ckb, kmr, ar, tr, uk, bs, hr, sr-Latn, sr-Cyrl, or custom)
 * can be supplied inline or via external translation packs.
 */
export interface BilingualText {
  en: string;
  de: string;
  [langCode: string]: string | undefined;
}

export interface Person {
  id: MemberId | 'visitor';
  name: string;
  email?: string;
  username?: string;
  shortLabel: BilingualText;
  roleSummary: BilingualText;
  isDemoRole: boolean;
  isAssociationMember: boolean;
  isFamilyMember: boolean;
  isDynamicFictional?: boolean;
}

export interface CalendarInvite {
  memberId: MemberId;
  status: InviteStatus;
  role: CalendarMemberRole;
  invitedBy: MemberId;
  invitedAt: string;
  expiresAt?: string;
  inviteLink?: string;
  qrPayload?: string;
  resentCount?: number;
}

export interface CalendarDefinition {
  id: string;
  name: BilingualText;
  description: BilingualText;
  symbol: CalendarSymbolId;
  color: string;
  softBg: string;
  textColor: string;
  ownerId: MemberId;
  visibility: 'private' | 'shared' | 'public';
  isSensitivePersonal?: boolean;
  isArchived?: boolean;
  memberIds: MemberId[];
  /** Explicit per-member permission roles for flexible access control */
  memberRoles: Record<MemberId, CalendarMemberRole>;
  invites: CalendarInvite[];
  leftMemberIds: MemberId[];
  visibleToVisitor: boolean;
}

export interface CalendarLink {
  calendarId: string;
  note: BilingualText;
  audienceLabel: BilingualText;
  addedBy: MemberId;
}

export interface MemberRsvp {
  memberId: MemberId;
  status: RsvpStatus;
  travelMode: TravelMode;
  needsSeat: boolean;
  updatedAt: string;
}

export interface BringItem {
  id: string;
  label: string;
  claimedBy: MemberId | null;
}

export interface PreparationTask {
  id: string;
  label: string;
  done: boolean;
  ownerId: MemberId;
  privateOnly: boolean;
}

export interface FamilyCoordination {
  calendarId: string;
  meetingSpot: string;
  departureTime: string; // HH:MM
  departureNeedsConfirmation: boolean;
  departureConfirmedBy: MemberId[];
  seatCapacity: number;
  rsvps: Record<string, MemberRsvp>;
  bringItems: BringItem[];
  lastChangeNote?: BilingualText;
}

export interface VolunteerAssignment {
  role: VolunteerRoleKey;
  memberId: MemberId | null;
  status: VolunteerAssignmentStatus;
  updatedAt?: string;
}

export interface VolunteerMeta {
  seriesId: string;
  assignments: VolunteerAssignment[];
  internalNote: BilingualText;
}

export interface EventRecord {
  id: string;
  seriesId?: string;
  title: BilingualText;
  date: string; // YYYY-MM-DD in sourceTimeZone (default Europe/Vienna)
  startTime: string; // HH:MM 24h in sourceTimeZone
  endTime: string; // HH:MM 24h in sourceTimeZone
  /** Original IANA time zone (defaults to Europe/Vienna for V2 baseline events) */
  sourceTimeZone?: string;
  /** Distinguish fixed-location, online meetings, and all-day events */
  eventType?: EventScheduleType;
  isAllDay?: boolean;
  /** Optional participant IANA time zones attached from the Meeting Planner */
  participantTimeZones?: string[];
  /** Explicit recurring rule label */
  recurrenceRule?: 'none' | 'weekly';
  location: BilingualText;
  description: BilingualText;
  kind: 'standard' | 'breakfast' | 'volunteer-lunch' | 'private-personal';
  organiserId: MemberId;
  isPublic: boolean;
  isCancelled: boolean;
  cancellationReason?: BilingualText;
  changeHistory: BilingualText[];
  movedFromTime?: string; // e.g. "10:00–12:00"
  // Single source of truth: an event can be linked into multiple calendars
  calendarLinks: CalendarLink[];
  // Family coordination (only visible to members of the linked family calendar)
  familyCoordination?: FamilyCoordination;
  // Volunteer roster (NEVER visible to visitor)
  volunteerMeta?: VolunteerMeta;
  // Per-member private notes (strictly visible only to the author)
  privateNotes?: Record<string, string>;
  // Preparation tasks (supports shared event tasks and private author-only tasks)
  preparationTasks?: PreparationTask[];
  // Private owner-only sensitivity marker (e.g. personal aid interest / appointment)
  privateOwnerOnly?: boolean;
  sensitiveTag?: BilingualText;
  bookingOutsideScope?: boolean;
  // Optional direct event-level invites for private events
  eventInvites?: CalendarInvite[];
  demoTag?: 'breakfast' | 'volunteer' | 'conflict';
}

export interface NotificationItem {
  id: string;
  recipientIds: Array<RoleId | MemberId>;
  category: 'urgent-change' | 'cancellation' | 'roster' | 'invite' | 'rsvp' | 'reminder';
  isUrgent: boolean;
  createdAt: string;
  eventId?: string;
  calendarId?: string;
  genericTitle: BilingualText;
  genericBody: BilingualText;
  detailTitle: BilingualText;
  detailBody: BilingualText;
  readBy: Record<string, boolean>;
  dedupeKey?: string;
}

export interface ReminderSettings {
  oneDayBefore: boolean;
  oneHourBefore: boolean;
  twentyMinBeforeDeparture: boolean;
  quietHoursEnabled: boolean;
  quietStart: string; // HH:MM
  quietEnd: string; // HH:MM
  genericPreviewsOnly: boolean;
}

export interface TimeZonePreferences {
  homeTimeZone: string;
  currentTimeZone: string;
  autoDetectDeviceTz: boolean;
  autoAdjustWhenTravelling: boolean;
  favoriteTimeZones: string[];
  worldClockTimeZones: string[];
  showWorldClock: boolean;
  workingHoursStart: number; // 0-23, default 9
  workingHoursEnd: number; // 1-24, default 17
  /** Tracks whether a simulated travel shift is currently active */
  travelSimulationZone: string | null;
  /** Last explicit-permission geolocation approximation (offline only) */
  lastLocationGuess: {
    timeZone: string;
    lat: number;
    lon: number;
    timestamp: string;
  } | null;
}

/**
 * Separate data model for demonstration scenarios — intentionally distinct
 * from actual personal calendars so users never confuse demos with real plans.
 */
export interface ScenarioSnapshotData {
  calendars: CalendarDefinition[];
  events: EventRecord[];
  activeCalendarFilterIds: Record<string, boolean>;
  people: Record<string, Person>;
  breakfastMoved: boolean;
}

export interface DemoScenario {
  id: string;
  name: BilingualText;
  description: BilingualText;
  kind: 'built-in' | 'custom';
  targetRole?: RoleId;
  targetEventId?: string;
  targetDate?: string;
  createdAt: string;
  /** Optional saved calendar arrangement restored when launching this scenario */
  snapshot?: ScenarioSnapshotData;
}

export interface CalendarState {
  currentRole: RoleId;
  language: Language;
  rtlTest: boolean;
  activeView: CalendarViewMode;
  selectedDate: string; // YYYY-MM-DD
  weekStartDate: string; // Monday YYYY-MM-DD
  monthAnchor: string; // YYYY-MM-01
  selectedEventId: string | null;
  activeCalendarFilterIds: Record<string, boolean>;
  showArchivedCalendars: boolean;
  people: Record<string, Person>;
  calendars: CalendarDefinition[];
  events: EventRecord[];
  notifications: NotificationItem[];
  scenarios: DemoScenario[];
  activeScenarioId: string | null;
  reminderSettings: ReminderSettings;
  simulatedNowTime: string; // HH:MM for demonstrating quiet hours
  breakfastMoved: boolean;
  uiFeedback: {
    text: BilingualText;
    tone: 'info' | 'warning' | 'success';
  } | null;
}
