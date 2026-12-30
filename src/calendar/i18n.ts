import { BUILTIN_LANGUAGES, languageRegistry } from './languageRegistry';
import { EXTRA_SAMPLE_TRANSLATIONS, EXTRA_UI_TRANSLATIONS } from './locales/extra';
import { MASTER_V2_EXTRA_PACKS, V3_COPY } from './locales/v3';
import { BilingualText, Language, LanguageMeta } from './types';

export { V3_COPY };

/**
 * Central language registry (all 12 built-in Master V2 languages plus custom languages).
 * Use languageRegistry directly for search, favourites, recents, and administration.
 */
export const LANGUAGE_REGISTRY: LanguageMeta[] = BUILTIN_LANGUAGES;

export function getLanguageMeta(lang: Language): LanguageMeta {
  return (
    languageRegistry.get(lang) ??
    BUILTIN_LANGUAGES.find((l) => l.code === lang) ??
    BUILTIN_LANGUAGES[0]
  );
}

// Fast lookup map from UI_COPY object reference to its string key
const copyKeyMap = new WeakMap<object, string>();

export function tText(text: BilingualText, lang: Language): string {
  if (lang === 'en') return text.en;
  if (lang === 'de') return text.de;

  const inline = text[lang];
  if (inline) return inline;

  const copyKey = copyKeyMap.get(text);
  const customPack = languageRegistry.getCustomPack(lang);
  if (copyKey && customPack?.[copyKey]) return customPack[copyKey];
  if (customPack?.[text.en]) return customPack[text.en];

  if (copyKey) {
    const uiMatch = EXTRA_UI_TRANSLATIONS[lang]?.[copyKey];
    if (uiMatch) return uiMatch;
    const v2Match = MASTER_V2_EXTRA_PACKS[lang]?.[copyKey];
    if (v2Match) return v2Match;
  }

  const sampleMatch = EXTRA_SAMPLE_TRANSLATIONS[lang]?.[text.en];
  if (sampleMatch) return sampleMatch;

  // Fall back to declared fallback language (e.g. sr-Latn -> hr / bs, ckb -> fa)
  const fallbackCode = languageRegistry.get(lang)?.fallback;
  if (fallbackCode && fallbackCode !== lang && fallbackCode !== 'en') {
    const fbInline = text[fallbackCode];
    if (fbInline) return fbInline;
    if (copyKey) {
      const fbUi =
        EXTRA_UI_TRANSLATIONS[fallbackCode]?.[copyKey] ??
        MASTER_V2_EXTRA_PACKS[fallbackCode]?.[copyKey];
      if (fbUi) return fbUi;
    }
  }

  return text.en;
}

export function tV3(key: keyof typeof V3_COPY, lang: Language): string {
  const entry = V3_COPY[key] as Record<string, string>;
  const customPack = languageRegistry.getCustomPack(lang);
  if (customPack?.[key]) return customPack[key];
  if (entry[lang]) return entry[lang];
  const fallbackCode = languageRegistry.get(lang)?.fallback;
  if (fallbackCode && entry[fallbackCode]) return entry[fallbackCode];
  return entry.en;
}

export const UI_COPY = {
  appName: { en: 'My calendar', de: 'Mein Kalender' },
  skipToMain: { en: 'Skip to calendar', de: 'Zum Kalender springen' },
  demoSimulationLabel: { en: 'Viewing as', de: 'Ansicht als' },
  demoSimulationNote: { en: 'UI simulation only', de: 'Nur Oberflächen-Simulation' },
  timezoneTag: { en: 'Europe/Vienna · 24h', de: 'Europe/Vienna · 24 Std.' },
  simulatedTodayLabel: { en: 'Today', de: 'Heute' },
  previous: { en: 'Previous', de: 'Zurück' },
  next: { en: 'Next', de: 'Weiter' },
  agenda: { en: 'Agenda', de: 'Agenda' },
  week: { en: 'Week', de: 'Woche' },
  month: { en: 'Month', de: 'Monat' },
  addEvent: { en: 'Add', de: 'Neu' },
  addEventLong: { en: 'New event', de: 'Neuer Termin' },
  createPrivateCalendar: { en: 'New private calendar', de: 'Neuer privater Kalender' },
  manageAccess: { en: 'Sharing & access', de: 'Freigaben & Zugriff' },
  notifications: { en: 'Notices', de: 'Mitteilungen' },
  resetDemo: { en: 'Reset demo', de: 'Demo zurücksetzen' },
  rtlToggle: { en: 'RTL', de: 'RTL' },
  ltrToggle: { en: 'LTR', de: 'LTR' },
  calendarsHeading: { en: 'Calendars', de: 'Kalender' },
  quickDemosHeading: { en: 'Guided checks', de: 'Demo-Abläufe' },
  openBreakfastDemo: { en: 'Open Family Breakfast (Sun 17)', de: 'Familienfrühstück öffnen (So 17.)' },
  openVolunteerDemo: { en: 'Open Volunteer Lunch (Wed 13)', de: 'Helfer-Mittagessen öffnen (Mi 13.)' },
  moveBreakfastNow: { en: 'Move breakfast to 11:00–13:00', de: 'Frühstück auf 11:00–13:00 schieben' },
  breakfastAlreadyMoved: { en: 'Breakfast moved to 11:00–13:00', de: 'Frühstück auf 11:00–13:00 verschoben' },
  emptyDay: { en: 'No visible events on this day.', de: 'Keine sichtbaren Termine an diesem Tag.' },
  emptyAgenda: {
    en: 'No events match your current calendars and role.',
    de: 'Keine Termine für die gewählten Kalender und diese Rolle.',
  },
  emptyCalendarsFilter: {
    en: 'Select at least one calendar to see scheduled events.',
    de: 'Wähle mindestens einen Kalender, um Termine zu sehen.',
  },
  allCalendarsShown: { en: 'Show all', de: 'Alle zeigen' },
  visibilityPrivate: { en: 'Private', de: 'Privat' },
  visibilityShared: { en: 'Shared', de: 'Geteilt' },
  visibilityPublic: { en: 'Public', de: 'Öffentlich' },
  cancelledLabel: { en: 'Cancelled', de: 'Abgesagt' },
  movedLabel: { en: 'Time changed', de: 'Zeit geändert' },
  needsAttention: { en: 'Needs attention', de: 'Prüfung nötig' },
  uncoveredRole: { en: 'Uncovered', de: 'Unbesetzt' },
  conflictPrivateOnly: { en: 'Private conflict', de: 'Privater Konflikt' },
  linkedInCalendars: { en: 'Single event in {n} calendars', de: 'Ein Termin in {n} Kalendern' },
  close: { en: 'Close', de: 'Schließen' },
  save: { en: 'Save', de: 'Speichern' },
  cancel: { en: 'Cancel', de: 'Abbrechen' },
  confirm: { en: 'Confirm', de: 'Bestätigen' },
  decline: { en: 'Decline', de: 'Ablehnen' },
  remove: { en: 'Remove', de: 'Entfernen' },
  invite: { en: 'Invite', de: 'Einladen' },
  accept: { en: 'Accept', de: 'Annehmen' },
  revoke: { en: 'Revoke', de: 'Entziehen' },
  leave: { en: 'Leave calendar', de: 'Kalender verlassen' },
  simulateLeave: { en: 'Simulate member leaving', de: 'Austritt simulieren' },
  // Restricted view
  restrictedTitle: {
    en: 'This item is not visible to the current role',
    de: 'Dieser Eintrag ist für die aktuelle Rolle nicht sichtbar',
  },
  restrictedBody: {
    en: 'You switched roles while a private or restricted event was open. Private calendars, notes, personal conflicts, and volunteer rosters stay hidden.',
    de: 'Du hast die Rolle gewechselt, während ein privater oder eingeschränkter Termin geöffnet war. Private Kalender, Notizen, Konflikte und Helfenden-Listen bleiben verborgen.',
  },
  // Event drawer sections
  detailsHeading: { en: 'Event details', de: 'Termindetails' },
  whenLabel: { en: 'When', de: 'Wann' },
  whereLabel: { en: 'Where', de: 'Wo' },
  organiserLabel: { en: 'Organiser', de: 'Veranstaltung' },
  audienceNotesHeading: { en: 'Linked calendars & separate notes', de: 'Verknüpfte Kalender & getrennte Notizen' },
  audienceNotesIntro: {
    en: 'One occurrence kept in sync across calendars. Each calendar keeps its own note and audience.',
    de: 'Ein einziger Termin über alle Kalender synchron gehalten. Jeder Kalender behält seine eigene Notiz und Zielgruppe.',
  },
  addToFamilyBtn: { en: 'Add to Family calendar', de: 'Zum Familienkalender hinzufügen' },
  addToPersonalBtn: { en: 'Keep a private note in Personal', de: 'Private Notiz in Persönlich führen' },
  alreadyInFamily: { en: 'Linked to Family', de: 'Mit Familie verknüpft' },
  alreadyInPersonal: { en: 'Linked to Personal', de: 'Mit Persönlich verknüpft' },
  // Family breakfast coordination
  familyCoordHeading: { en: 'Family coordination', de: 'Familien-Absprache' },
  familyPrivateNotice: {
    en: 'Private to Family members. Never auto-shared with the association or visitors.',
    de: 'Nur für Familienmitglieder sichtbar. Wird niemals automatisch mit dem Verein oder Gästen geteilt.',
  },
  bookingOutsideScope: {
    en: 'Actual venue booking or table reservation is outside the scope of this prototype.',
    de: 'Eine echte Platz- oder Tischreservierung liegt außerhalb dieses Prototyps.',
  },
  rsvpGoing: { en: 'Going', de: 'Dabei' },
  rsvpMaybe: { en: 'Maybe', de: 'Vielleicht' },
  rsvpCannot: { en: 'Cannot go', de: 'Kann nicht' },
  rsvpNone: { en: 'No reply', de: 'Keine Antwort' },
  yourResponseLabel: { en: 'Your reply', de: 'Deine Antwort' },
  switchMemberLabel: { en: 'Quick switch family member', de: 'Familienmitglied schnell wechseln' },
  travelChoiceLabel: { en: 'Travel choice (independent of RSVP)', de: 'Anreise (unabhängig von Zusage)' },
  travelTogether: { en: 'Going together', de: 'Gemeinsam' },
  travelSeparately: { en: 'Going separately', de: 'Getrennt' },
  travelUndecided: { en: 'Not decided', de: 'Noch offen' },
  meetingHeading: { en: 'Private meeting point & departure', de: 'Privater Treffpunkt & Abfahrt' },
  meetingSpotLabel: { en: 'Meeting spot', de: 'Treffpunkt' },
  departureTimeLabel: { en: 'Departure', de: 'Abfahrt' },
  departureNeedsConfirm: {
    en: 'Needs confirmation: event time changed, departure is still {time}.',
    de: 'Bestätigung nötig: Terminzeit geändert, Abfahrt ist weiterhin {time}.',
  },
  confirmKeepDeparture: { en: 'Confirm departure time', de: 'Abfahrtszeit bestätigen' },
  updateDepartureBtn: { en: 'Shift departure to 10:20', de: 'Abfahrt auf 10:20 legen' },
  departureConfirmedStatus: { en: 'Confirmed by', de: 'Bestätigt von' },
  seatsHeading: { en: 'Shared ride seats', de: 'Plätze in der Mitfahrt' },
  seatsAvailableText: {
    en: '{free} of {total} seats available',
    de: '{free} von {total} Plätzen frei',
  },
  claimSeatBtn: { en: 'Reserve a seat', de: 'Platz sichern' },
  releaseSeatBtn: { en: 'Release my seat', de: 'Platz freigeben' },
  seatFullWarning: {
    en: 'All {total} seats are taken. Overbooking is blocked.',
    de: 'Alle {total} Plätze sind belegt. Überbuchen ist gesperrt.',
  },
  bringHeading: { en: 'Bring items', de: 'Mitbringen' },
  bringClaim: { en: 'I will bring this', de: 'Übernehme ich' },
  bringRelease: { en: 'Release item', de: 'Freigeben' },
  bringUnclaimed: { en: 'Open', de: 'Offen' },
  bringPlaceholder: { en: 'Add item (e.g. apple juice)', de: 'Etwas ergänzen (z. B. Apfelsaft)' },
  bringAdd: { en: 'Add', de: 'Hinzufügen' },
  organiserSimHeading: { en: 'Organiser update simulation', de: 'Veranstaltungs-Änderung simulieren' },
  organiserSimBody: {
    en: 'Move this single event to 11:00–13:00. Linked calendars update once, departure stays 09:20 for confirmation, and each affected member gets one notice.',
    de: 'Verschiebt diesen einzelnen Termin auf 11:00–13:00. Verknüpfte Kalender aktualisieren sich einmal, die Abfahrt bleibt zur Prüfung bei 09:20 und jede betroffene Person erhält eine Mitteilung.',
  },
  simulateMoveBtn: { en: 'Simulate move to 11:00–13:00', de: 'Verschiebung auf 11:00–13:00 simulieren' },
  movedDoneNotice: {
    en: 'Updated once across all linked calendars (previously {old}). One notice sent per affected member.',
    de: 'Einmal über alle verknüpften Kalender aktualisiert (zuvor {old}). Eine Mitteilung pro betroffener Person gesendet.',
  },
  // Private conflict
  privateConflictTitle: { en: 'Private conflict (only you see this)', de: 'Privater Konflikt (nur für dich sichtbar)' },
  privateConflictBody: {
    en: 'This time overlaps with your personal appointment "{title}" ({time}). It is never shared with family, the association, or visitors.',
    de: 'Diese Zeit überschneidet sich mit deinem persönlichen Termin „{title}“ ({time}). Er wird niemals mit Familie, Verein oder Gästen geteilt.',
  },
  // Volunteer lunch
  volunteerHeading: { en: 'Volunteer roster (members & coordinator)', de: 'Helfer-Plan (Mitglieder & Koordination)' },
  visitorHiddenRoster: {
    en: 'Open community lunch at Lindenhof. Volunteer names, assignments, and internal notes are private to association members.',
    de: 'Offenes Gemeinschaftsessen im Lindenhof. Namen, Aufgaben und interne Notizen sind nur für Vereinsmitglieder sichtbar.',
  },
  roleKeys: { en: 'Keys', de: 'Schlüssel' },
  roleKitchen: { en: 'Kitchen', de: 'Küche' },
  roleCollection: { en: 'Collection', de: 'Abholung' },
  roleBackup: { en: 'Backup', de: 'Ersatz' },
  statusConfirmed: { en: 'Confirmed', de: 'Bestätigt' },
  statusPending: { en: 'Pending reply', de: 'Antwort offen' },
  statusDeclined: { en: 'Declined', de: 'Abgelehnt' },
  statusUncovered: { en: 'Uncovered', de: 'Unbesetzt' },
  assignMemberPlaceholder: { en: 'Assign member…', de: 'Mitglied einteilen…' },
  assignBtn: { en: 'Assign', de: 'Einteilen' },
  coordinatorTip: {
    en: 'Coordinator view: fill uncovered roles below. Members can confirm or decline their own assignment.',
    de: 'Koordination: offene Aufgaben unten besetzen. Mitglieder können ihre eigene Aufgabe bestätigen oder ablehnen.',
  },
  cancelThisDate: { en: 'Cancel this Wednesday only', de: 'Nur diesen Mittwoch absagen' },
  restoreThisDate: { en: 'Restore this Wednesday', de: 'Diesen Mittwoch wiederherstellen' },
  seriesNextSafe: {
    en: 'Other Wednesday lunches in this series remain active.',
    de: 'Alle weiteren Mittwochs-Essen dieser Reihe bleiben bestehen.',
  },
  internalNotesLabel: { en: 'Internal association note', de: 'Interne Vereinsnotiz' },
  // Change history
  changesHeading: { en: 'Recent changes', de: 'Letzte Änderungen' },
  // Notifications & settings
  notificationsTitle: { en: 'Notices & reminders', de: 'Mitteilungen & Erinnerungen' },
  markAllRead: { en: 'Mark all read', de: 'Alle gelesen' },
  markRead: { en: 'Mark read', de: 'Gelesen' },
  unreadLabel: { en: 'Unread', de: 'Ungelesen' },
  readLabel: { en: 'Read', de: 'Gelesen' },
  urgentLabel: { en: 'Urgent', de: 'Dringend' },
  noNotifications: { en: 'No notices for this role right now.', de: 'Derzeit keine Mitteilungen für diese Rolle.' },
  reminderSettingsHeading: { en: 'Reminder settings', de: 'Erinnerungen' },
  rem1Day: { en: '1 day before', de: '1 Tag vorher' },
  rem1Hour: { en: '1 hour before', de: '1 Stunde vorher' },
  rem20MinDep: { en: '20 minutes before departure', de: '20 Minuten vor Abfahrt' },
  quietHoursHeading: { en: 'Quiet hours', de: 'Ruhezeiten' },
  quietHoursEnable: { en: 'Enable quiet hours', de: 'Ruhezeiten aktivieren' },
  quietHoursNote: {
    en: 'Urgent changes (cancellations, moved times, uncovered roles) stay visible during quiet hours. Routine reminders wait until quiet hours end.',
    de: 'Dringende Änderungen (Absagen, Zeitänderungen, offene Dienste) bleiben während der Ruhezeit sichtbar. Normale Erinnerungen warten bis danach.',
  },
  simulatedClockLabel: { en: 'Demo clock', de: 'Demo-Uhrzeit' },
  quietActiveNow: { en: 'Quiet hours active now', de: 'Ruhezeit derzeit aktiv' },
  quietInactiveNow: { en: 'Outside quiet hours', de: 'Außerhalb der Ruhezeit' },
  heldDuringQuiet: { en: 'Held for quiet hours', de: 'Zurückgestellt (Ruhezeit)' },
  genericPreviewsLabel: {
    en: 'Use generic notification previews (protects privacy on lock screens)',
    de: 'Neutrale Vorschauen verwenden (schützt Privatsphäre am Sperrbildschirm)',
  },
  genericPreviewsActiveHint: {
    en: 'Titles, personal notes, and aid interests are hidden in previews.',
    de: 'Titel, private Notizen und Hilfethemen bleiben in der Vorschau verborgen.',
  },
  essentialFreeNote: {
    en: 'Essential invitations, replies, and cancellations remain available to everyone. Optional professional scheduling is a future idea with no paywall here.',
    de: 'Wichtige Einladungen, Antworten und Absagen bleiben für alle zugänglich. Optionale Profi-Planung ist eine Zukunftsidee ohne Bezahlschranke.',
  },
  noRealPushNote: {
    en: 'No real push messages, emails, or external requests are sent in this prototype.',
    de: 'Dieser Prototyp versendet keine echten Push-Nachrichten, E-Mails oder Netzwerk-Anfragen.',
  },
  // Create modals
  createEventTitle: { en: 'Create event', de: 'Termin erstellen' },
  eventTitleLabel: { en: 'Title', de: 'Titel' },
  eventCalendarLabel: { en: 'Calendar', de: 'Kalender' },
  eventDateLabel: { en: 'Date', de: 'Datum' },
  eventStartLabel: { en: 'Start (24h)', de: 'Beginn (24 Std.)' },
  eventEndLabel: { en: 'End (24h)', de: 'Ende (24 Std.)' },
  eventLocationLabel: { en: 'Location', de: 'Ort' },
  eventNoteLabel: { en: 'Private / calendar note', de: 'Private / Kalender-Notiz' },
  eventSensitiveCheck: {
    en: 'Mark as private owner-only (never auto-shared)',
    de: 'Als streng privat markieren (nie automatisch teilen)',
  },
  createCalendarTitle: { en: 'Create private calendar', de: 'Privaten Kalender anlegen' },
  calendarNameLabel: { en: 'Calendar name', de: 'Kalendername' },
  calendarSymbolLabel: { en: 'Symbol', de: 'Symbol' },
  calendarColorLabel: { en: 'Colour', de: 'Farbe' },
  calendarSensitiveLabel: {
    en: 'Sensitive personal notes or aid interests (extra privacy label)',
    de: 'Sensible persönliche Notizen oder Hilfethemen (zusätzlicher Schutzhinweis)',
  },
  accessModalTitle: { en: 'Private calendar access & invites', de: 'Zugriff & Einladungen' },
  accessModalIntro: {
    en: 'Invite a fictional adult, accept pending invites (switch to that role or simulate), revoke access, or simulate a member leaving.',
    de: 'Lade eine fiktive Person ein, nimm offene Einladungen an, entziehe den Zugriff oder simuliere einen Austritt.',
  },
  inviteMemberLabel: { en: 'Invite member', de: 'Mitglied einladen' },
  membersLabel: { en: 'Current members', de: 'Aktuelle Mitglieder' },
  pendingInvitesLabel: { en: 'Invitations', de: 'Einladungen' },
  leftMembersLabel: { en: 'Former members (left)', de: 'Ehemalige Mitglieder (ausgetreten)' },
  noInvitesYet: { en: 'No invitations yet.', de: 'Noch keine Einladungen.' },
  noSharedCalendarsManage: {
    en: 'Switch to Alex or Nora to manage private or association calendar access.',
    de: 'Wechsle zu Alex oder Nora, um Zugriffe auf private oder Vereins-Kalender zu verwalten.',
  },
  privacyOwnerLabel: { en: 'Owner', de: 'Eigentum' },
  // Weekdays & misc
  allDayNoTime: { en: 'Time rail (24h)', de: 'Zeitleiste (24 Std.)' },
  privateNoteLabel: { en: 'Private note', de: 'Private Notiz' },
  audienceLabel: { en: 'Audience', de: 'Sichtbar für' },
  demoRoleHint: {
    en: 'Visitor cannot see volunteer rosters, private calendars, notes, or conflicts.',
    de: 'Gäste sehen keine Helfenden-Listen, privaten Kalender, Notizen oder Konflikte.',
  },
  showFullDetailsInInbox: { en: 'Show details in inbox', de: 'Details im Postfach zeigen' },
  hideDetailsInInbox: { en: 'Hide details (generic only)', de: 'Details ausblenden (nur neutral)' },
  openEvent: { en: 'Open event', de: 'Termin öffnen' },
  dismiss: { en: 'Dismiss', de: 'Ausblenden' },
  seatCountOne: { en: 'seat', de: 'Platz' },
  takenBy: { en: 'Seat reserved', de: 'Platz belegt' },
  volunteerSeriesTitle: { en: 'Weekly series', de: 'Wöchentliche Reihe' },
  volunteerOtherDates: { en: 'Other Wednesdays', de: 'Weitere Mittwoche' },
  yourRoleBadge: { en: 'Your assignment', de: 'Deine Aufgabe' },
  leftNoticeBadge: { en: 'Left', de: 'Ausgetreten' },
  longNameSample: { en: 'Long name test', de: 'Langer Name' },
  // Status summaries
  summaryChanged: { en: '1 changed', de: '1 geändert' },
  summaryAttention: { en: 'needs attention', de: 'braucht Prüfung' },
  summaryGoing: { en: 'going', de: 'dabei' },
  summaryUnread: { en: 'unread', de: 'ungelesen' },
  noEventsInMonth: { en: 'No events', de: 'Keine Termine' },
  filterLabel: { en: 'Filter', de: 'Filter' },
  dayStripLabel: { en: 'Choose day', de: 'Tag wählen' },
  viewLabel: { en: 'View', de: 'Ansicht' },
  languageLabel: { en: 'Language', de: 'Sprache' },
  // ─── Complete Calendar Management ───────────────────────────────────────────
  manageCalendars: { en: 'Manage calendars', de: 'Kalender verwalten' },
  editCalendar: { en: 'Edit calendar', de: 'Kalender bearbeiten' },
  duplicateLabel: { en: 'Duplicate', de: 'Duplizieren' },
  archiveLabel: { en: 'Archive', de: 'Archivieren' },
  restoreLabel: { en: 'Restore', de: 'Wiederherstellen' },
  deleteLabel: { en: 'Delete', de: 'Löschen' },
  archivedLabel: { en: 'Archived', de: 'Archiviert' },
  showArchivedLabel: { en: 'Show archived', de: 'Archivierte zeigen' },
  transferOwnership: { en: 'Transfer ownership', de: 'Eigentum übertragen' },
  calendarDescriptionLabel: { en: 'Description', de: 'Beschreibung' },
  calendarVisibilityLabel: { en: 'Visibility', de: 'Sichtbarkeit' },
  confirmDeleteCalendarTitle: { en: 'Delete this calendar?', de: 'Diesen Kalender löschen?' },
  confirmDeleteCalendarBody: {
    en: 'This removes the calendar from this demo and detaches its links. Events only inside this calendar will also be removed.',
    de: 'Dieser Kalender wird aus dieser Demo entfernt. Termine, die nur in diesem Kalender liegen, werden ebenfalls gelöscht.',
  },
  // ─── Complete Event Management ──────────────────────────────────────────────
  editEvent: { en: 'Edit event', de: 'Termin bearbeiten' },
  moveToCalendar: { en: 'Move to calendar', de: 'In Kalender verschieben' },
  applyToSingleOnly: { en: 'This occurrence only', de: 'Nur dieser Termin' },
  applyToEntireSeries: { en: 'Entire recurring series', de: 'Gesamte Terminreihe' },
  recurringScopePrompt: { en: 'Apply change to', de: 'Änderung anwenden auf' },
  confirmDeleteEventTitle: { en: 'Delete this event?', de: 'Diesen Termin löschen?' },
  confirmDeleteEventBody: {
    en: 'This cannot be undone inside the current session (use Reset demo to restore sample data).',
    de: 'Dies kann in der aktuellen Sitzung nicht rückgängig gemacht werden (Demo zurücksetzen stellt Beispieldaten wieder her).',
  },
  myPrivateNoteHeading: { en: 'My private note', de: 'Meine private Notiz' },
  myPrivateNoteHint: {
    en: 'Only visible to your current role. Never shared with other members or visitors.',
    de: 'Nur für deine aktuelle Rolle sichtbar. Nie mit anderen Mitgliedern oder Gästen geteilt.',
  },
  myPrivateNotePlaceholder: { en: 'Add a note only you can see…', de: 'Notiz nur für dich hinzufügen…' },
  prepTasksHeading: { en: 'Preparation tasks', de: 'Vorbereitungsaufgaben' },
  prepTaskPlaceholder: { en: 'Add task (e.g. bring spare chair)', de: 'Aufgabe ergänzen…' },
  prepTaskPrivateOption: { en: 'Private task (only me)', de: 'Private Aufgabe (nur ich)' },
  // ─── Flexible Invitations & Roles ───────────────────────────────────────────
  addFictionalMemberHeading: { en: 'Add new fictional member', de: 'Neues fiktives Mitglied anlegen' },
  memberNamePlaceholder: { en: 'Full name', de: 'Vollständiger Name' },
  memberEmailPlaceholder: { en: 'name@demo.example', de: 'name@demo.example' },
  memberUsernamePlaceholder: { en: '@username', de: '@benutzername' },
  addMemberBtn: { en: 'Add member', de: 'Mitglied anlegen' },
  searchMembersPlaceholder: { en: 'Search by name, email or @username…', de: 'Nach Name, E-Mail oder @Name suchen…' },
  selectMultipleHint: { en: 'Select one or more people to invite:', de: 'Eine oder mehrere Personen auswählen:' },
  sendSimulatedInvitesBtn: { en: 'Send simulated invites', de: 'Simulierte Einladungen erstellen' },
  simulatedInviteDisclaimer: {
    en: 'No actual messages, emails, or external requests are sent.',
    de: 'Es werden keine echten Nachrichten, E-Mails oder Netzwerk-Anfragen gesendet.',
  },
  inviteLinkLabel: { en: 'Simulated link', de: 'Simulierter Link' },
  qrCodeLabel: { en: 'Simulated QR code', de: 'Simulierter QR-Code' },
  copyLinkLabel: { en: 'Copy link', de: 'Link kopieren' },
  copiedLabel: { en: 'Copied', de: 'Kopiert' },
  resendLabel: { en: 'Resend', de: 'Erneut senden' },
  markExpiredLabel: { en: 'Expire', de: 'Ablaufen' },
  roleLabel: { en: 'Role', de: 'Rolle' },
  roleOwner: { en: 'Owner', de: 'Eigentümer/in' },
  roleAdministrator: { en: 'Administrator', de: 'Administrator/in' },
  roleCoordinator: { en: 'Coordinator', de: 'Koordination' },
  roleEditor: { en: 'Editor', de: 'Bearbeitung' },
  roleParticipant: { en: 'Participant', de: 'Teilnahme' },
  roleGuest: { en: 'Read-only guest', de: 'Nur Lesen (Gast)' },
  invitePending: { en: 'Pending', de: 'Offen' },
  inviteAccepted: { en: 'Accepted', de: 'Angenommen' },
  inviteDeclined: { en: 'Declined', de: 'Abgelehnt' },
  inviteExpired: { en: 'Expired', de: 'Abgelaufen' },
  inviteRevoked: { en: 'Revoked', de: 'Entzogen' },
  // ─── Scenario Management ────────────────────────────────────────────────────
  tryScenarioHeading: { en: 'Try a scenario', de: 'Szenario ausprobieren' },
  manageScenariosBtn: { en: 'Manage scenarios', de: 'Szenarien verwalten' },
  scenarioDistinctBanner: {
    en: 'Demo scenarios are saved sandbox guides — separate from your personal calendars.',
    de: 'Demo-Szenarien sind getrennte Beispiel-Zustände — unabhängig von deinen persönlichen Kalendern.',
  },
  createScenarioTitle: { en: 'New scenario', de: 'Neues Szenario' },
  saveCurrentAsScenario: { en: 'Save current arrangement as scenario', de: 'Aktuelle Anordnung als Szenario speichern' },
  restoreOriginalScenarios: { en: 'Restore original scenarios', de: 'Original-Szenarien wiederherstellen' },
  builtInScenarioTag: { en: 'Built-in guide', de: 'Standard-Demo' },
  customScenarioTag: { en: 'Saved snapshot / custom', de: 'Eigener Stand / Szenario' },
  openScenarioBtn: { en: 'Launch', de: 'Starten' },
  confirmDeleteScenarioTitle: { en: 'Delete this scenario?', de: 'Dieses Szenario löschen?' },
  confirmDeleteScenarioBody: {
    en: 'Your actual calendars and events are unaffected. Built-in scenarios can be restored anytime.',
    de: 'Deine Kalender und Termine bleiben unverändert. Standard-Szenarien können jederzeit wiederhergestellt werden.',
  },
  scenarioNameLabel: { en: 'Scenario name', de: 'Szenarioname' },
  scenarioDescriptionLabel: { en: 'Short note / steps', de: 'Kurze Beschreibung' },
  searchLabel: { en: 'Search', de: 'Suchen' },
  editLabel: { en: 'Edit', de: 'Bearbeiten' },
  noPermissionHint: {
    en: 'Read-only view for your current role in this calendar.',
    de: 'Nur-Lesen-Ansicht für deine aktuelle Rolle in diesem Kalender.',
  },
} as const;

// Index UI_COPY entries so tText() resolves external locale packs automatically
for (const [key, entry] of Object.entries(UI_COPY)) {
  copyKeyMap.set(entry, key);
}
