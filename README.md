# My calendar

Interactive browser-only prototype for an inclusive community shared calendar. Built with portable TypeScript calendar logic (`src/calendar/`), local SVG icons, system serif/sans fonts, and warm ivory/teal/mint/apricot visual tokens. No backend, cloud database, authentication, analytics, AI calls, external calendars, or network requests are used.

Simulated starting date: **Monday 11 January 2027** (`Europe/Vienna`, 24-hour time, Monday week start).

## Demo roles (UI simulation only)

Use the role switcher bar below the header at any time:
- **Alex Lindner** — member of Personal, Family, Garden Association, Quiet Reading Circle, Neighbours with kids, Colleagues, and Friends
- **Maya Lindner** — family member (Lindner household)
- **Nora Brenner** — coordinator of Lindenhof Garden Association
- **Samira Vogt (Visitor)** — public read-only view; never sees volunteer rosters, private calendars, personal conflicts, or internal notes

## Features

### 1. Complete Calendar Management (`Manage calendars`)
- Create unlimited demonstration calendars with custom name, description, visibility (`Private`, `Shared`, `Public`), symbol, colour preset, and sensitive marker.
- Rename, edit, duplicate, archive/restore (with **Show archived** toggle), delete (in-page confirmation modal), transfer ownership, and leave shared calendars according to member permissions.

### 2. Complete Event Management (`Event details` & `Edit event`)
- Create, edit, duplicate, cancel/restore individual dates, move events between calendars, and delete events with confirmation.
- Edit or delete recurring events either **This occurrence only** or **Entire recurring series**.
- Add role-private **My private note** entries and shared or private **Preparation tasks** checklists alongside the existing change history.

### 3. Flexible Invitations (`Sharing & access`)
- Add new fictional members dynamically with **Name**, **Email** (`.demo.example`), and **@username**.
- Search existing members and select multiple people at once to send simulated invitations.
- Assign permission roles: **Owner**, **Administrator**, **Coordinator**, **Editor**, **Participant**, and **Read-only guest**.
- Track all invitation statuses: **Pending**, **Accepted**, **Declined**, **Expired**, and **Revoked** — with resend, remove member, role change, leave, and revocation controls.
- Inspect simulated **invite links** (copyable) and deterministic offline inline SVG **QR codes**. No actual messages, emails, or external requests are sent.

### 4. Scenario Management (`Try a scenario` & `Manage scenarios`)
- Clearly separated from personal calendars with a dedicated banner and data model (`DemoScenario`).
- Create new scenarios, edit/rename, duplicate, delete with confirmation, restore original built-in scenarios, and **save the current calendar arrangement as a scenario snapshot**.

### 5. Preserved Demos & Multilingual RTL
- **Family breakfast** (`Sun 17 Jan`, single linked occurrence across calendars, Going/Maybe/Cannot/No reply, Together/Separately, 09:20 departure, 2 ride seats w/ overbooking block, bring items, simulate move to `11:00–13:00` w/ owner-only private conflict).
- **Volunteer lunch** (`Wed 13 Jan` weekly series, Keys/Kitchen/Collection/Backup, coordinator fill, single-date cancel, hidden from Visitor).
- **6 languages** with automatic RTL/LTR switching and manual RTL/LTR toggle: **English** (`en`), **Deutsch** (`de`), **فارسی** (`fa`, RTL), **کوردی سۆرانی** (`ckb`, RTL), **Kurdî Kurmancî** (`kmr`), and **العربية** (`ar`, RTL).

## Changed files in this update

- Data models & logic: `src/calendar/types.ts`, `src/calendar/qr.tsx`, `src/calendar/scenarios.ts`, `src/calendar/selectors.ts`, `src/calendar/seed.ts`, `src/calendar/reducer.ts`, `src/calendar/i18n.ts`, `src/calendar/locales/extra.ts`
- Components: `src/components/ConfirmDialog.tsx`, `src/components/CalendarManagerModal.tsx`, `src/components/EventEditorModal.tsx`, `src/components/InvitationsModal.tsx`, `src/components/ScenarioManagerModal.tsx`, `src/components/CreateModals.tsx`, `src/components/Sidebar.tsx`, `src/components/EventDrawer.tsx`, `src/App.tsx`
- Documentation: `README.md`

## Known limitations

- All data lives in browser memory and resets when the page reloads or **Reset demo** is clicked.
- Role switching, invitations, invite links, and inline SVG QR codes are **local UI simulations only** — no real emails, push notifications, authentication, or scannable live invite servers exist.
- Newly entered user-typed titles/descriptions (for custom calendars, events, or scenarios) are stored verbatim rather than machine-translated across the 6 languages.
- Downloading a binary `.zip` directly inside chat is not supported here; use the **GitHub** export action in AI Studio (**Code → Download ZIP**) to download the full source archive.
- Interactive visual testing in a live headless browser viewport (`360px` / `1280px`) is outside the available command set here, so please visually spot-check mobile, desktop, and RTL layouts in the preview pane.

## Checks performed

- Verified TypeScript type checking (`npm run lint` / `tsc --noEmit`) and production Vite build (`npm run build`).
- Confirmed zero external URLs, remote fonts, image CDNs, `window.alert`/`window.confirm`/`window.open`, `fetch()`, or `localStorage` calls exist in app source files.
