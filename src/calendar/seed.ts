import { SIMULATED_TODAY, getStartOfWeek } from './dateUtils';
import { createBuiltInScenarios } from './scenarios';
import { CalendarDefinition, CalendarState, EventRecord, NotificationItem, Person } from './types';

function makeInvitePayload(calId: string, memberId: string): { inviteLink: string; qrPayload: string } {
  const token = `${calId}-${memberId}-demo`.replace(/[^a-zA-Z0-9-]/g, '');
  return {
    inviteLink: `local-invite://my-calendar/${token}`,
    qrPayload: `MYCAL:DEMO:${token}`,
  };
}

export const PEOPLE: Record<string, Person> = {
  alex: {
    id: 'alex',
    name: 'Alex Lindner',
    email: 'alex.lindner@demo.example',
    username: '@alex.lindner',
    shortLabel: { en: 'Alex', de: 'Alex' },
    roleSummary: {
      en: 'Member · All 7 private & shared groups',
      de: 'Mitglied · Alle 7 privaten & geteilten Gruppen',
    },
    isDemoRole: true,
    isAssociationMember: true,
    isFamilyMember: true,
  },
  maya: {
    id: 'maya',
    name: 'Maya Lindner',
    email: 'maya.lindner@demo.example',
    username: '@maya.lindner',
    shortLabel: { en: 'Maya', de: 'Maya' },
    roleSummary: {
      en: 'Family & Neighbours with kids',
      de: 'Familie & Nachbarschaft mit Kindern',
    },
    isDemoRole: true,
    isAssociationMember: false,
    isFamilyMember: true,
  },
  nora: {
    id: 'nora',
    name: 'Nora Brenner',
    email: 'nora.brenner@demo.example',
    username: '@nora.brenner',
    shortLabel: { en: 'Nora', de: 'Nora' },
    roleSummary: {
      en: 'Garden coordinator & Friends',
      de: 'Garten-Koordination & Freundeskreis',
    },
    isDemoRole: true,
    isAssociationMember: true,
    isFamilyMember: false,
  },
  visitor: {
    id: 'visitor',
    name: 'Samira Vogt',
    email: 'samira.vogt@demo.example',
    username: '@samira.guest',
    shortLabel: { en: 'Visitor', de: 'Gast' },
    roleSummary: {
      en: 'Public visitor · Read-only public',
      de: 'Öffentlicher Gast · Nur Öffentliches',
    },
    isDemoRole: true,
    isAssociationMember: false,
    isFamilyMember: false,
  },
  tomasz: {
    id: 'tomasz',
    name: 'Tomasz Nowak',
    email: 'tomasz.nowak@demo.example',
    username: '@tomasz.n',
    shortLabel: { en: 'Tomasz', de: 'Tomasz' },
    roleSummary: {
      en: 'Garden Association member',
      de: 'Mitglied Gartenverein',
    },
    isDemoRole: false,
    isAssociationMember: true,
    isFamilyMember: false,
  },
  henrik: {
    id: 'henrik',
    name: 'Henrik Lindner',
    email: 'henrik.lindner@demo.example',
    username: '@henrik.l',
    shortLabel: { en: 'Henrik', de: 'Henrik' },
    roleSummary: {
      en: 'Family member · Lindner household',
      de: 'Familienmitglied · Haushalt Lindner',
    },
    isDemoRole: false,
    isAssociationMember: false,
    isFamilyMember: true,
  },
  berta: {
    id: 'berta',
    name: 'Berta Schuster-Brandstätter',
    email: 'berta.sb@demo.example',
    username: '@berta.sb',
    shortLabel: { en: 'Berta S.-B.', de: 'Berta S.-B.' },
    roleSummary: {
      en: 'Garden Association member',
      de: 'Mitglied Gartenverein',
    },
    isDemoRole: false,
    isAssociationMember: true,
    isFamilyMember: false,
  },
};

export const DEMO_ROLE_IDS = ['alex', 'maya', 'nora', 'visitor'] as const;
export const ALL_MEMBER_IDS = ['alex', 'maya', 'nora', 'tomasz', 'henrik', 'berta'] as const;
export const FAMILY_MEMBER_IDS = ['alex', 'maya', 'henrik'] as const;
export const ASSOCIATION_MEMBER_IDS = ['alex', 'nora', 'tomasz', 'berta'] as const;

export const VOLUNTEER_LUNCH_DATES = [
  '2027-01-13',
  '2027-01-20',
  '2027-01-27',
  '2027-02-03',
  '2027-02-10',
];

function createVolunteerEvent(date: string, index: number): EventRecord {
  const isFirst = index === 0;
  const isSecond = index === 1;
  return {
    id: `evt-lunch-${date}`,
    seriesId: 'series-volunteer-lunch',
    title: {
      en: 'Community Wednesday Lunch',
      de: 'Gemeinschafts-Mittagessen (Mittwoch)',
    },
    date,
    startTime: '12:00',
    endTime: '13:30',
    location: {
      en: 'Lindenhof Common Hall, Riverside Path 14',
      de: 'Gemeinschaftsraum Lindenhof, Uferweg 14',
    },
    description: {
      en: 'Weekly shared warm lunch hosted by Lindenhof Garden Association. Open to neighbours and members.',
      de: 'Wöchentliches warmes Mittagessen des Gartenvereins Lindenhof. Offen für Nachbarschaft und Mitglieder.',
    },
    kind: 'volunteer-lunch',
    organiserId: 'nora',
    isPublic: true,
    isCancelled: false,
    changeHistory: [],
    calendarLinks: [
      {
        calendarId: 'cal-garden',
        note: {
          en: 'Public lunch doors open at 11:55. Vegetarian soup every Wednesday.',
          de: 'Einlass ab 11:55. Jeden Mittwoch gibt es vegetarische Suppe.',
        },
        audienceLabel: {
          en: 'Public & association members',
          de: 'Öffentlich & Vereinsmitglieder',
        },
        addedBy: 'nora',
      },
    ],
    volunteerMeta: {
      seriesId: 'series-volunteer-lunch',
      internalNote: {
        en: isFirst
          ? 'Spare key is in the green tin at the north shed. Backup role still needs coverage before Tuesday evening.'
          : 'Confirm bread pick-up from Mill Bakery by 10:30.',
        de: isFirst
          ? 'Ersatzschlüssel liegt in der grünen Dose im Nordschuppen. Ersatz-Dienst muss bis Dienstagabend besetzt werden.'
          : 'Brotabholung bei der Mühlenbäckerei bis 10:30 bestätigen.',
      },
      assignments: isFirst
        ? [
            { role: 'keys', memberId: 'alex', status: 'confirmed' },
            { role: 'kitchen', memberId: 'nora', status: 'confirmed' },
            { role: 'collection', memberId: 'tomasz', status: 'pending' },
            { role: 'backup', memberId: null, status: 'uncovered' },
          ]
        : isSecond
          ? [
              { role: 'keys', memberId: 'nora', status: 'confirmed' },
              { role: 'kitchen', memberId: 'berta', status: 'confirmed' },
              { role: 'collection', memberId: 'alex', status: 'pending' },
              { role: 'backup', memberId: 'tomasz', status: 'confirmed' },
            ]
          : [
              { role: 'keys', memberId: 'tomasz', status: 'pending' },
              { role: 'kitchen', memberId: 'alex', status: 'pending' },
              { role: 'collection', memberId: 'berta', status: 'pending' },
              { role: 'backup', memberId: null, status: 'uncovered' },
            ],
    },
    demoTag: 'volunteer',
  };
}

export function createInitialState(): CalendarState {
  const calendars: CalendarDefinition[] = [
    {
      id: 'cal-personal',
      name: { en: 'Personal', de: 'Persönlich' },
      description: {
        en: 'Private appointments, notes, and sensitive interests visible only to Alex.',
        de: 'Private Termine, Notizen und sensible Themen — nur für Alex sichtbar.',
      },
      symbol: 'lock',
      color: '#153F3D',
      softBg: '#E6ECEB',
      textColor: '#153F3D',
      ownerId: 'alex',
      visibility: 'private',
      isSensitivePersonal: true,
      isArchived: false,
      memberIds: ['alex'],
      memberRoles: { alex: 'owner' },
      invites: [],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
    {
      id: 'cal-family',
      name: { en: 'Family', de: 'Familie' },
      description: {
        en: 'Shared household plans for Alex, Maya, and Henrik Lindner.',
        de: 'Gemeinsame Pläne für Alex, Maya und Henrik Lindner.',
      },
      symbol: 'home',
      color: '#9C4A1A',
      softBg: '#FBE9DC',
      textColor: '#7C3710',
      ownerId: 'alex',
      visibility: 'shared',
      isArchived: false,
      memberIds: ['alex', 'maya', 'henrik'],
      memberRoles: { alex: 'owner', maya: 'editor', henrik: 'participant' },
      invites: [
        {
          memberId: 'maya',
          status: 'accepted',
          role: 'editor',
          invitedBy: 'alex',
          invitedAt: '2027-01-04',
          expiresAt: '2027-01-25',
          ...makeInvitePayload('cal-family', 'maya'),
        },
        {
          memberId: 'henrik',
          status: 'accepted',
          role: 'participant',
          invitedBy: 'alex',
          invitedAt: '2027-01-04',
          expiresAt: '2027-01-25',
          ...makeInvitePayload('cal-family', 'henrik'),
        },
      ],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
    {
      id: 'cal-garden',
      name: { en: 'Garden Association', de: 'Gartenverein Lindenhof' },
      description: {
        en: 'Lindenhof community events. Public times shown to visitors; rosters restricted to members.',
        de: 'Termine des Gartenvereins Lindenhof. Öffentliche Zeiten für Gäste; Dienste nur für Mitglieder.',
      },
      symbol: 'leaf',
      color: '#00645C',
      softBg: '#D7EEE3',
      textColor: '#004E48',
      ownerId: 'nora',
      visibility: 'public',
      isArchived: false,
      memberIds: ['nora', 'alex', 'tomasz', 'berta'],
      memberRoles: { nora: 'owner', alex: 'editor', tomasz: 'participant', berta: 'participant' },
      invites: [],
      leftMemberIds: [],
      visibleToVisitor: true,
    },
    {
      id: 'cal-quiet-circle',
      name: { en: 'Quiet Reading Circle', de: 'Stiller Lesekreis' },
      description: {
        en: 'A small private group calendar for Thursday evening reading swaps.',
        de: 'Kleiner privater Gruppenkalender für den Lesekreis am Donnerstag.',
      },
      symbol: 'star',
      color: '#5C4D7D',
      softBg: '#EFEBF7',
      textColor: '#433561',
      ownerId: 'alex',
      visibility: 'private',
      isArchived: false,
      memberIds: ['alex'],
      memberRoles: { alex: 'owner' },
      invites: [
        {
          memberId: 'maya',
          status: 'pending',
          role: 'participant',
          invitedBy: 'alex',
          invitedAt: '2027-01-10',
          expiresAt: '2027-01-24',
          ...makeInvitePayload('cal-quiet-circle', 'maya'),
        },
      ],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
    {
      id: 'cal-neighbours',
      name: { en: 'Neighbours with kids', de: 'Nachbarschaft mit Kindern' },
      description: {
        en: 'Shared park outings and family-friendly neighbourhood plans. Hidden from colleagues, organisations, and visitors.',
        de: 'Gemeinsame Spielplatz- und Nachbarschaftspläne. Verborgen vor Kollegium, Vereinen und Gästen.',
      },
      symbol: 'people',
      color: '#2F6F62',
      softBg: '#E1F0EB',
      textColor: '#1D4B42',
      ownerId: 'alex',
      visibility: 'shared',
      isArchived: false,
      memberIds: ['alex', 'maya', 'henrik', 'berta'],
      memberRoles: { alex: 'owner', maya: 'coordinator', henrik: 'participant', berta: 'editor' },
      invites: [
        {
          memberId: 'maya',
          status: 'accepted',
          role: 'coordinator',
          invitedBy: 'alex',
          invitedAt: '2027-01-05',
          ...makeInvitePayload('cal-neighbours', 'maya'),
        },
        {
          memberId: 'henrik',
          status: 'accepted',
          role: 'participant',
          invitedBy: 'alex',
          invitedAt: '2027-01-05',
          ...makeInvitePayload('cal-neighbours', 'henrik'),
        },
        {
          memberId: 'berta',
          status: 'accepted',
          role: 'editor',
          invitedBy: 'alex',
          invitedAt: '2027-01-06',
          ...makeInvitePayload('cal-neighbours', 'berta'),
        },
        {
          memberId: 'tomasz',
          status: 'pending',
          role: 'guest',
          invitedBy: 'alex',
          invitedAt: '2027-01-09',
          expiresAt: '2027-01-23',
          ...makeInvitePayload('cal-neighbours', 'tomasz'),
        },
      ],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
    {
      id: 'cal-colleagues',
      name: { en: 'Colleagues', de: 'Kollegium' },
      description: {
        en: 'Work team lunches and check-ins. Strictly separate from Family, Friends, and Garden Association.',
        de: 'Team-Mittagessen und Abstimmungen. Strikt getrennt von Familie, Freundeskreis und Verein.',
      },
      symbol: 'sun',
      color: '#2D536B',
      softBg: '#E5EEF4',
      textColor: '#1F3B4D',
      ownerId: 'alex',
      visibility: 'shared',
      isArchived: false,
      memberIds: ['alex', 'tomasz'],
      memberRoles: { alex: 'owner', tomasz: 'editor' },
      invites: [
        {
          memberId: 'tomasz',
          status: 'accepted',
          role: 'editor',
          invitedBy: 'alex',
          invitedAt: '2027-01-03',
          ...makeInvitePayload('cal-colleagues', 'tomasz'),
        },
        {
          memberId: 'berta',
          status: 'pending',
          role: 'participant',
          invitedBy: 'alex',
          invitedAt: '2027-01-08',
          expiresAt: '2027-01-22',
          ...makeInvitePayload('cal-colleagues', 'berta'),
        },
      ],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
    {
      id: 'cal-friends',
      name: { en: 'Friends', de: 'Freundeskreis' },
      description: {
        en: 'Private evening catch-ups and board games. Invite-only — not shared with organisations or colleagues.',
        de: 'Private Treffen und Spieleabende. Nur auf Einladung — nicht mit Verein oder Kollegium geteilt.',
      },
      symbol: 'star',
      color: '#7D3E52',
      softBg: '#F5E8EC',
      textColor: '#5E2B3B',
      ownerId: 'alex',
      visibility: 'shared',
      isArchived: false,
      memberIds: ['alex', 'nora'],
      memberRoles: { alex: 'owner', nora: 'administrator' },
      invites: [
        {
          memberId: 'nora',
          status: 'accepted',
          role: 'administrator',
          invitedBy: 'alex',
          invitedAt: '2027-01-04',
          ...makeInvitePayload('cal-friends', 'nora'),
        },
        {
          memberId: 'maya',
          status: 'pending',
          role: 'participant',
          invitedBy: 'alex',
          invitedAt: '2027-01-10',
          expiresAt: '2027-01-24',
          ...makeInvitePayload('cal-friends', 'maya'),
        },
      ],
      leftMemberIds: [],
      visibleToVisitor: false,
    },
  ];

  const events: EventRecord[] = [
    // Private weekday appointment for Alex
    {
      id: 'evt-alex-dentist',
      title: {
        en: 'Physio check-in (West Park Practice)',
        de: 'Physiotherapie-Kontrolle (Praxis Westpark)',
      },
      date: '2027-01-12',
      startTime: '14:00',
      endTime: '14:45',
      location: {
        en: 'West Park Practice, Maple Lane 8',
        de: 'Praxis Westpark, Ahorngasse 8',
      },
      description: {
        en: 'Personal follow-up appointment. Never shared with family or association.',
        de: 'Persönlicher Kontrolltermin. Wird nicht mit Familie oder Verein geteilt.',
      },
      kind: 'private-personal',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      privateOwnerOnly: true,
      sensitiveTag: {
        en: 'Personal health note — owner only',
        de: 'Persönlicher Gesundheitshinweis — nur privat',
      },
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-personal',
          note: {
            en: 'Bring stretch band and previous exercise sheet.',
            de: 'Theraband und Übungsplan mitbringen.',
          },
          audienceLabel: {
            en: 'Only Alex',
            de: 'Nur Alex',
          },
          addedBy: 'alex',
        },
      ],
    },
    // Demo 2: Weekly Wednesday Volunteer Lunch series starting 13 Jan
    ...VOLUNTEER_LUNCH_DATES.map((date, idx) => createVolunteerEvent(date, idx)),
    // Family evening dinner
    {
      id: 'evt-family-soup',
      title: {
        en: 'Friday household planning supper',
        de: 'Familien-Abendessen & Wochenplan',
      },
      date: '2027-01-15',
      startTime: '18:30',
      endTime: '20:00',
      location: {
        en: 'Lindner kitchen, Elm Street 22',
        de: 'Küche Lindner, Ulmenstraße 22',
      },
      description: {
        en: 'Quick meal together and plan next week’s errands.',
        de: 'Gemeinsames Abendessen und kurze Planung für die nächste Woche.',
      },
      kind: 'standard',
      organiserId: 'maya',
      isPublic: false,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-family',
          note: {
            en: 'Henrik joins around 18:45. Potato soup is ready.',
            de: 'Henrik kommt gegen 18:45. Kartoffelsuppe ist vorbereitet.',
          },
          audienceLabel: {
            en: 'Family members only',
            de: 'Nur Familienmitglieder',
          },
          addedBy: 'maya',
        },
      ],
    },
    // Private Quiet Reading Circle event
    {
      id: 'evt-reading-circle',
      title: {
        en: 'Winter essays swap',
        de: 'Winter-Essays tauschen',
      },
      date: '2027-01-14',
      startTime: '19:00',
      endTime: '20:30',
      location: {
        en: 'Corner Tea Room, Birch Square 3',
        de: 'Teestube am Eck, Birkenplatz 3',
      },
      description: {
        en: 'Bring one short book or essay you enjoyed this winter.',
        de: 'Ein kurzes Buch oder einen Essay aus diesem Winter mitbringen.',
      },
      kind: 'standard',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-quiet-circle',
          note: {
            en: 'Quiet corner table near the window. Private group only.',
            de: 'Ruhiger Ecktisch am Fenster. Nur für die private Gruppe.',
          },
          audienceLabel: {
            en: 'Quiet Reading Circle members',
            de: 'Mitglieder Stiller Lesekreis',
          },
          addedBy: 'alex',
        },
      ],
    },
    // Garden Association tool sharpening
    {
      id: 'evt-garden-tools',
      title: {
        en: 'Winter seed & tool care morning',
        de: 'Saatgut- & Werkzeug-Vormittag',
      },
      date: '2027-01-16',
      startTime: '10:00',
      endTime: '12:00',
      location: {
        en: 'Lindenhof North Shed, Riverside Path 14',
        de: 'Nordschuppen Lindenhof, Uferweg 14',
      },
      description: {
        en: 'Sort seed envelopes and oil wooden tool handles ahead of spring.',
        de: 'Saatgut sortieren und Holzgriffe vor dem Frühling ölen.',
      },
      kind: 'standard',
      organiserId: 'nora',
      isPublic: true,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-garden',
          note: {
            en: 'Warm tea provided. Bring work gloves if you have a pair.',
            de: 'Warmer Tee steht bereit. Arbeitshandschuhe gerne mitbringen.',
          },
          audienceLabel: {
            en: 'Public & association members',
            de: 'Öffentlich & Vereinsmitglieder',
          },
          addedBy: 'nora',
        },
      ],
    },
    // Friends separate group event
    {
      id: 'evt-friends-games',
      title: {
        en: 'Board games & herbal tea',
        de: 'Spieleabend & Kräutertee',
      },
      date: '2027-01-12',
      startTime: '18:30',
      endTime: '20:30',
      location: {
        en: 'Nora’s flat, Maple Court 5',
        de: 'Wohnung Nora, Ahornhof 5',
      },
      description: {
        en: 'Casual mid-week board game evening with invited friends only.',
        de: 'Lockerer Spieleabend unter eingeladenen Freundinnen und Freunden.',
      },
      kind: 'standard',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-friends',
          note: {
            en: 'Ring buzzer 2B. Separate from Garden Association and Family calendars.',
            de: 'Bei 2B klingeln. Getrennt von Gartenverein und Familie.',
          },
          audienceLabel: {
            en: 'Friends group only',
            de: 'Nur Freundeskreis',
          },
          addedBy: 'alex',
        },
      ],
    },
    // Colleagues separate group event
    {
      id: 'evt-colleagues-walk',
      title: {
        en: 'Team sync & lunch walk',
        de: 'Team-Runde & Mittagsspaziergang',
      },
      date: '2027-01-14',
      startTime: '12:30',
      endTime: '13:30',
      location: {
        en: 'Canal Studio, Mill Road 9',
        de: 'Kanal-Studio, Mühlenstraße 9',
      },
      description: {
        en: 'Short work catch-up walk along the canal with colleagues.',
        de: 'Kurze Arbeitsabstimmung beim Spaziergang am Kanal mit dem Kollegium.',
      },
      kind: 'standard',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-colleagues',
          note: {
            en: 'Meet by the canal gate at 12:30. Work group only — never visible to Family or Friends.',
            de: 'Treffpunkt Kanaltor um 12:30. Nur Arbeitsgruppe — unsichtbar für Familie und Freundeskreis.',
          },
          audienceLabel: {
            en: 'Colleagues only',
            de: 'Nur Kollegium',
          },
          addedBy: 'alex',
        },
      ],
    },
    // Neighbours with kids separate group event
    {
      id: 'evt-neighbours-playdate',
      title: {
        en: 'Park playdate & warm cocoa',
        de: 'Spielplatz-Treff & warmer Kakao',
      },
      date: '2027-01-16',
      startTime: '14:30',
      endTime: '16:30',
      location: {
        en: 'Oak Pond Playground, Cedar Avenue 4',
        de: 'Spielplatz Eichenteich, Zedernallee 4',
      },
      description: {
        en: 'Afternoon outdoor meet-up for neighbourhood households with children.',
        de: 'Nachmittagstreffen für Haushalte mit Kindern aus der Nachbarschaft.',
      },
      kind: 'standard',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-neighbours',
          note: {
            en: 'Berta brings extra mittens and cocoa cups. Visible only to accepted neighbours.',
            de: 'Berta bringt Ersatzfäustlinge und Becher mit. Nur für bestätigte Nachbarschaft sichtbar.',
          },
          audienceLabel: {
            en: 'Neighbours with kids only',
            de: 'Nur Nachbarschaft mit Kindern',
          },
          addedBy: 'alex',
        },
      ],
    },
    // Private Owner-Only Conflict Event on Sunday 17 Jan 11:30–12:30
    // Overlaps Family Breakfast ONLY when breakfast moves to 11:00–13:00!
    {
      id: 'evt-alex-aid-conflict',
      title: {
        en: 'Local aid advice chat',
        de: 'Beratungsgespräch Stadtteilhilfe',
      },
      date: '2027-01-17',
      startTime: '11:30',
      endTime: '12:30',
      location: {
        en: 'Neighbourhood Desk, Linden Street 19',
        de: 'Anlaufstelle Lindenstraße 19',
      },
      description: {
        en: 'Confidential advice appointment regarding heating cost support. Never auto-shared.',
        de: 'Vertraulicher Beratungstermin zur Heizkostenhilfe. Wird niemals automatisch geteilt.',
      },
      kind: 'private-personal',
      organiserId: 'alex',
      isPublic: false,
      isCancelled: false,
      privateOwnerOnly: true,
      sensitiveTag: {
        en: 'Aid interest — strictly private to Alex',
        de: 'Hilfethema — streng privat für Alex',
      },
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-personal',
          note: {
            en: 'Bring winter utility invoice copy. Keep out of Family and Garden calendars.',
            de: 'Kopie der Heizkostenrechnung mitbringen. Nicht in Familie oder Verein teilen.',
          },
          audienceLabel: {
            en: 'Only Alex',
            de: 'Nur Alex',
          },
          addedBy: 'alex',
        },
      ],
      demoTag: 'conflict',
    },
    // Demo 1: Public Family Breakfast on Sunday 17 Jan 10:00–12:00
    // Initially linked ONLY to Garden Association so Alex can click "Add to Family calendar".
    {
      id: 'evt-family-breakfast',
      title: {
        en: 'Lindenhof Winter Breakfast',
        de: 'Winterfrühstück im Lindenhof',
      },
      date: '2027-01-17',
      startTime: '10:00',
      endTime: '12:00',
      location: {
        en: 'Lindenhof Pavilion, Riverside Path 14',
        de: 'Pavillon Lindenhof, Uferweg 14',
      },
      description: {
        en: 'Open community winter breakfast with warm herbal tea, bread rolls, and shared table space. No tickets needed.',
        de: 'Offenes Winterfrühstück mit Kräutertee, Gebäck und gemeinsamem Tisch. Ohne Ticket.',
      },
      kind: 'breakfast',
      organiserId: 'nora',
      isPublic: true,
      isCancelled: false,
      bookingOutsideScope: true,
      changeHistory: [],
      calendarLinks: [
        {
          calendarId: 'cal-garden',
          note: {
            en: 'Public event hosted by Lindenhof Garden Association. Doors open at 09:50.',
            de: 'Öffentliche Veranstaltung des Gartenvereins Lindenhof. Einlass ab 09:50.',
          },
          audienceLabel: {
            en: 'Public & association members',
            de: 'Öffentlich & Vereinsmitglieder',
          },
          addedBy: 'nora',
        },
      ],
      familyCoordination: {
        calendarId: 'cal-family',
        meetingSpot: 'South Gate bicycle racks, beside the cedar bench',
        departureTime: '09:20',
        departureNeedsConfirmation: false,
        departureConfirmedBy: ['alex'],
        seatCapacity: 2,
        rsvps: {
          alex: {
            memberId: 'alex',
            status: 'going',
            travelMode: 'together',
            needsSeat: false,
            updatedAt: '2027-01-10',
          },
          maya: {
            memberId: 'maya',
            status: 'maybe',
            travelMode: 'undecided',
            needsSeat: true,
            updatedAt: '2027-01-10',
          },
          henrik: {
            memberId: 'henrik',
            status: 'none',
            travelMode: 'undecided',
            needsSeat: false,
            updatedAt: '2027-01-10',
          },
        },
        bringItems: [
          {
            id: 'bring-bread',
            label: 'Sourdough loaf (sliced)',
            claimedBy: 'alex',
          },
          {
            id: 'bring-tea',
            label: 'Thermos of oat & fennel tea',
            claimedBy: null,
          },
          {
            id: 'bring-jam',
            label: 'Homemade berry jam',
            claimedBy: null,
          },
        ],
      },
      preparationTasks: [
        {
          id: 'task-bf-1',
          label: 'Charge thermos & check winter gloves',
          done: false,
          ownerId: 'alex',
          privateOnly: false,
        },
        {
          id: 'task-bf-2',
          label: 'Personal note: confirm bus connection if needed',
          done: false,
          ownerId: 'alex',
          privateOnly: true,
        },
      ],
      privateNotes: {
        alex: 'Remember quiet corner seating if Pavilion is busy.',
      },
      demoTag: 'breakfast',
    },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'notif-uncovered-lunch',
      recipientIds: ['nora', 'alex'],
      category: 'roster',
      isUrgent: true,
      createdAt: '2027-01-11 08:15',
      eventId: 'evt-lunch-2027-01-13',
      calendarId: 'cal-garden',
      genericTitle: {
        en: 'Urgent calendar update',
        de: 'Dringende Kalender-Aktualisierung',
      },
      genericBody: {
        en: 'One community duty needs attention before Wednesday.',
        de: 'Eine Vereinsaufgabe braucht vor Mittwoch Aufmerksamkeit.',
      },
      detailTitle: {
        en: 'Backup role uncovered · Wed 13 Jan',
        de: 'Ersatz-Dienst unbesetzt · Mi 13. Jan.',
      },
      detailBody: {
        en: 'Community Wednesday Lunch still needs a backup volunteer. Coordinator can assign a member.',
        de: 'Für das Gemeinschafts-Mittagessen fehlt noch eine Ersatzperson.',
      },
      readBy: {},
    },
    {
      id: 'notif-quiet-invite',
      recipientIds: ['maya'],
      category: 'invite',
      isUrgent: false,
      createdAt: '2027-01-10 19:40',
      calendarId: 'cal-quiet-circle',
      genericTitle: {
        en: 'New calendar invitation',
        de: 'Neue Kalendereinladung',
      },
      genericBody: {
        en: 'You have 1 pending private invitation to review.',
        de: 'Du hast 1 offene private Einladung.',
      },
      detailTitle: {
        en: 'Alex invited you to Quiet Reading Circle',
        de: 'Alex hat dich zu „Stiller Lesekreis“ eingeladen',
      },
      detailBody: {
        en: 'Open Sharing & access to accept or decline this private calendar invite.',
        de: 'Öffne Freigaben & Zugriff, um diese private Einladung anzunehmen oder abzulehnen.',
      },
      readBy: {},
    },
    {
      id: 'notif-friends-invite',
      recipientIds: ['maya'],
      category: 'invite',
      isUrgent: false,
      createdAt: '2027-01-10 18:10',
      calendarId: 'cal-friends',
      genericTitle: {
        en: 'New calendar invitation',
        de: 'Neue Kalendereinladung',
      },
      genericBody: {
        en: 'You have a pending group calendar invitation.',
        de: 'Du hast eine offene Einladung für einen Gruppenkalender.',
      },
      detailTitle: {
        en: 'Alex invited you to Friends',
        de: 'Alex hat dich zu „Freundeskreis“ eingeladen',
      },
      detailBody: {
        en: 'Accept in Sharing & access to see Friends plans alongside Family and Neighbours.',
        de: 'Nimm die Einladung in Freigaben & Zugriff an, um Pläne im Freundeskreis zu sehen.',
      },
      readBy: {},
    },
    {
      id: 'notif-breakfast-reminder',
      recipientIds: ['alex', 'maya'],
      category: 'reminder',
      isUrgent: false,
      createdAt: '2027-01-11 07:30',
      eventId: 'evt-family-breakfast',
      calendarId: 'cal-garden',
      genericTitle: {
        en: 'Upcoming calendar reminder',
        de: 'Bevorstehende Erinnerung',
      },
      genericBody: {
        en: 'You have a saved weekend event coming up.',
        de: 'Du hast einen gespeicherten Termin am Wochenende.',
      },
      detailTitle: {
        en: 'Lindenhof Winter Breakfast · Sun 17 Jan, 10:00',
        de: 'Winterfrühstück im Lindenhof · So 17. Jan., 10:00',
      },
      detailBody: {
        en: 'Add it to your Family calendar to coordinate meeting spot, seats, and items.',
        de: 'Zum Familienkalender hinzufügen, um Treffpunkt, Plätze und Mitbringliste zu planen.',
      },
      readBy: {},
    },
  ];

  const activeCalendarFilterIds: Record<string, boolean> = {};
  for (const cal of calendars) {
    activeCalendarFilterIds[cal.id] = true;
  }

  return {
    currentRole: 'alex',
    language: 'en',
    rtlTest: false,
    activeView: 'week',
    selectedDate: SIMULATED_TODAY,
    weekStartDate: getStartOfWeek(SIMULATED_TODAY),
    monthAnchor: '2027-01-01',
    selectedEventId: null,
    activeCalendarFilterIds,
    showArchivedCalendars: false,
    people: { ...PEOPLE },
    calendars,
    events,
    notifications,
    scenarios: createBuiltInScenarios(),
    activeScenarioId: null,
    reminderSettings: {
      oneDayBefore: true,
      oneHourBefore: true,
      twentyMinBeforeDeparture: true,
      quietHoursEnabled: true,
      quietStart: '22:00',
      quietEnd: '07:00',
      genericPreviewsOnly: true,
    },
    simulatedNowTime: '09:15',
    breakfastMoved: false,
    uiFeedback: null,
  };
}
