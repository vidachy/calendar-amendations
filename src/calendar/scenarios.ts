import { SIMULATED_TODAY } from './dateUtils';
import { DemoScenario } from './types';

export function createBuiltInScenarios(): DemoScenario[] {
  return [
    {
      id: 'scenario-breakfast',
      name: {
        en: 'Family Breakfast & private conflict',
        de: 'Familienfrühstück & privater Konflikt',
        fa: 'صبحانه خانوادگی و تداخل خصوصی',
        ckb: 'نانی بەیانی خێزان و تێکگیرانی تایبەت',
        kmr: 'Taştêya malbatê û nakokiya taybet',
        ar: 'إفطار العائلة والتعارض الخاص',
      },
      description: {
        en: 'Link Sun 17 breakfast to Family, test RSVPs/seats/items, then simulate moving to 11:00–13:00.',
        de: 'Sonntagsfrühstück mit Familie verknüpfen, Antworten/Plätze testen und auf 11:00–13:00 schieben.',
      },
      kind: 'built-in',
      targetRole: 'alex',
      targetEventId: 'evt-family-breakfast',
      targetDate: '2027-01-17',
      createdAt: SIMULATED_TODAY,
    },
    {
      id: 'scenario-volunteer',
      name: {
        en: 'Volunteer Lunch roster & cancel one date',
        de: 'Helfer-Mittagessen & Einzeltermin absagen',
        fa: 'فهرست ناهار داوطلبانه و لغو یک تاریخ',
        ckb: 'لیستی نانی نیوەڕۆی خۆبەخشان',
        kmr: 'Lîsteya firavîna xwebexşan',
        ar: 'جدول غداء المتطوعين وإلغاء يوم واحد',
      },
      description: {
        en: 'Confirm or decline Keys, fill Backup as coordinator, cancel Wed 13 only, and check Visitor privacy.',
        de: 'Schlüssel bestätigen/ablehnen, Ersatz besetzen, nur Mi 13. absagen und Gast-Ansicht prüfen.',
      },
      kind: 'built-in',
      targetRole: 'nora',
      targetEventId: 'evt-lunch-2027-01-13',
      targetDate: '2027-01-13',
      createdAt: SIMULATED_TODAY,
    },
    {
      id: 'scenario-circles',
      name: {
        en: 'Isolated circles: Neighbours, Colleagues, Friends',
        de: 'Getrennte Gruppen: Nachbarn, Kollegium, Freunde',
        fa: 'حلقه‌های جدا: همسایه‌ها، همکاران، دوستان',
        ckb: 'گروپە جیاوازەکان: دراوسێ، هاوکاران، هاوڕێیان',
        kmr: 'Komên cuda: Cîran, Hevkar, Heval',
        ar: 'دوائر منفصلة: الجيران، الزملاء، الأصدقاء',
      },
      description: {
        en: 'Compare how Alex, Maya, Nora, and Visitor each see only the group calendars they were granted access to.',
        de: 'Vergleiche, wie Alex, Maya, Nora und Gast jeweils nur freigegebene Gruppenkalender sehen.',
      },
      kind: 'built-in',
      targetRole: 'maya',
      targetEventId: 'evt-neighbours-playdate',
      targetDate: '2027-01-16',
      createdAt: SIMULATED_TODAY,
    },
  ];
}
