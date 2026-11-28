# Shop CRM — Project Guide for AI Agents

## 1. Product

Shop CRM is an **offline-first Android app** for a freelance web developer who builds websites for local shops. It stores shops, owners, dated conversations, follow-ups, photos, voice notes and reminders. All business data stays on the device. No login, no cloud, no backend, no paid APIs.

## 2. Hard rules

1. **Offline only.** Never add network calls, analytics, crash reporting, cloud sync, Firebase, Supabase or a remote database in v1.
2. **SQLite is the single source of truth.** Zustand stores only temporary UI state (filters, form drafts, toasts).
3. **Every SQL statement is parameterized.** Never concatenate user input into SQL.
4. **Dates are ISO 8601 strings (UTC).** Display local time with `date-fns`.
5. **`PRAGMA foreign_keys = ON` on every connection.** Use transactions for multi-step writes.
6. **Validate all external input with Zod:** forms, route params, imports, settings.
7. **Media lives in the app documents directory, never in cache.** SQLite stores relative paths only.
8. **Never log PII:** owner names, phone numbers, addresses, note text, file paths or backup contents.
9. **Never claim a test or device feature passed unless it was actually run.** Device-only features need a real device/build.
10. **Do not add v1-excluded features** without user approval.
11. **Explain technical decisions in simple English.** Do not hide errors or pretend something works.
12. **One agent writes a file at a time.** No parallel edits to the same files.

## 3. v1 scope

Included:

- Shops: list, search, status/city filters, add, edit, delete, detail, call/WhatsApp actions.
- Interactions: CRUD, date grouping, voice notes, photos.
- Reminders: create/edit/delete, local notifications, done, snooze, notification tap navigation.
- Dashboard: today/overdue/upcoming reminders, recent activity, counts by status.
- Search: shop name, owner, phone, note text.
- Settings: export backup, restore backup, weekly backup reminder, app/privacy info.

Excluded from v1: online payments, advance/balance tracking, domain/hosting renewals, PDF quotes/invoices, cloud sync, Supabase, web dashboard, speech-to-text, automatic WhatsApp messaging.

## 4. Stack

- Expo SDK 58, React Native 0.88, React 19.3, TypeScript strict
- Expo Router (routes in `src/app` — SDK 58 default template layout)
- NativeWind 4.2.7 + Tailwind CSS 3.4.17
- Zustand 5 (UI state only)
- `expo-sqlite` (source of truth), `expo-crypto` (safe IDs)
- `expo-notifications`, `expo-audio`, `expo-image-picker`, `expo-file-system`, `expo-sharing`, `expo-document-picker`
- `date-fns`, `zod`, `fflate` (ZIP backup)
- Jest + `jest-expo` + React Native Testing Library, ESLint

## 5. Commands

```sh
npm start                              # Expo dev server
npm run android                        # open on Android
npx tsc --noEmit                       # type check
npx expo install --check               # dependency compatibility
npx expo-doctor                        # project health
npm test                               # Jest
npm run lint                           # ESLint
npx expo export --platform android     # verify the Android bundle builds
npx eas build -p android --profile preview   # requires Expo login; ask the user first
```

## 6. Project structure

```text
src/app/          Expo Router routes
src/components/   reusable UI
src/db/           schema.ts, migrations.ts, database.ts, queries/
src/hooks/        UI hooks
src/lib/          backup.ts, notifications.ts, files.ts, validation.ts
src/stores/       Zustand UI stores
src/types/        shared domain types
src/constants/    statuses, categories, design tokens
src/theme/        theme provider and tokens
tests/            Jest tests
assets/           icons, splash, fonts
```

**Documented deviation:** SDK 58's default template places routes in `src/app` instead of root `app/`. We keep `src/app` because the template's `@/*` path alias maps to `./src/*`.

## 7. Subagent ownership

| Agent | May write | Must not write |
|---|---|---|
| `frontend` | `src/app/**`, `src/components/**`, `src/hooks/**` (UI), `src/theme/**`, `src/stores/**` (UI state) | `src/db/**`, `src/lib/backup.ts`, `src/lib/notifications.ts`, `src/lib/files.ts`, `src/lib/validation.ts` |
| `backend` | `src/db/**`, `src/lib/**`, `src/types/**`, `src/constants/**` (domain) | `src/app/**`, `src/components/**`, `src/theme/**` |
| `security` | Nothing — read-only reviewer | Everything |

Coordination rules:

- The main agent assigns one file set at a time and never runs two writers on overlapping files.
- The main agent reviews every subagent diff before accepting it.
- Security review runs after each phase. Any unresolved **CRITICAL** or **HIGH** finding blocks the phase.

## 8. Workflow

1. Inspect the existing code and state.
2. Plan the smallest safe change.
3. Delegate to exactly one writer subagent with an explicit file list.
4. Review the diff and integrate.
5. Run `npx tsc --noEmit`, lint and relevant tests.
6. Update README/AGENTS phase status.
7. Report to the user and **wait for approval before the next phase**.

## 9. Phase status

- [ ] Phase 1 — Foundation
- [ ] Phase 2 — Shop management
- [ ] Phase 3 — Interaction timeline + media
- [ ] Phase 4 — Reminders + dashboard
- [ ] Phase 5 — Search + backup
- [ ] Phase 6 — Testing + APK

## 10. Data model

- `shops`: id, shop_name, owner_name, phone, whatsapp, address, city, category, status, photo_path, created_at, updated_at
- `interactions`: id, shop_id, type, content, occurred_at, created_at
- `attachments`: id, shop_id, interaction_id, kind (`photo` | `audio`), file_path, duration_ms
- `reminders`: id, shop_id, title, due_at, done, notification_id
- `settings`: key, value

Rules: foreign keys on, `ON DELETE CASCADE` from shops to interactions/attachments/reminders, indexes on search/filter columns, ISO 8601 timestamps.

## 11. Testing policy

- Jest covers pure logic: Zod schemas, date grouping, status helpers, backup manifest validation, filename/path safety.
- Database and native features (SQLite, notifications, audio, camera, permissions, file system) are **device-tested manually** and recorded in the README checklist.
- Mock `expo-sqlite`, `expo-notifications`, `expo-audio`, `expo-image-picker` and `expo-file-system` in unit tests.
- Never report a phase complete without `npx tsc --noEmit` passing.

## 12. Security baseline

- Parameterized SQL only; foreign keys enabled; transactions for multi-step writes.
- Zod validation at every boundary; length limits on text fields; phone/date/ID validation.
- Media filenames generated by the app (UUID + validated extension); reject path separators and traversal.
- ZIP restore: reject absolute paths and `..`, limit entry count and total size, extract only inside the app documents directory.
- Request only camera, photo, microphone and notification permissions when the feature is used; handle denial gracefully.
- No PII in logs, notifications or crash reports. Notification text must not include conversation content by default.
- Device storage is not encrypted by default; document this threat model. Do not claim encryption unless it is implemented and tested.

## 13. Git

- Commit in small, meaningful steps.
- Never commit secrets, real customer data, photos, voice recordings, backups, `.env` files or keystores.
- Do not delete existing work or run destructive commands without explicit approval.
