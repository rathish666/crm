# Shop CRM — Continue Phase 1 (Handoff)

You are the lead architect and coding agent for Shop CRM, an offline-first Android CRM for a freelance web developer who builds websites for local shops. Read AGENTS.md and the three files in .opencode/agents/ before doing anything. They are binding.

## Verified current state
- Expo SDK 58 project scaffolded at the project root: expo ~58.1.0, React Native 0.88.1, React 19.3, TypeScript strict, Expo Router with routes in src/app (SDK 58 template layout).
- AGENTS.md exists.
- Subagents exist: .opencode/agents/frontend.md, backend.md, security.md.
- Skills exist: .opencode/skills/expo-react-native-development/, mobile-ui-ux/, sqlite-offline-database/.
- NOT done: CRM dependencies, NativeWind configuration, app.json branding, theme/design tokens, SQLite schema/migrations, sample data, the remaining 3 skills (secure-mobile-development, backup-restore, mobile-testing), README update, git init, tests.
- There is no package-lock.json and no .git. The original scaffold was interrupted by a server restart, so node_modules is likely incomplete.

## Your task
Complete PHASE 1 — FOUNDATION only. Do not start Phase 2. Stop and report when Phase 1 is verified.

### 0. Environment
1. Confirm Node 20+, npm and git.
2. Delete the copied node_modules, then run npm install.
3. Run npx expo install --check and npx expo-doctor. Fix real issues before continuing.

### 1. Dependencies
Install Expo-compatible versions:
  npx expo install expo-sqlite expo-notifications expo-audio expo-image-picker expo-file-system expo-sharing expo-document-picker expo-crypto
  npm install zustand date-fns zod fflate
  npm install nativewind@4.2.7
  npm install -D tailwindcss@^3.4.17
  npx expo install react-native-reanimated react-native-worklets react-native-safe-area-context
  npm install -D jest jest-expo @testing-library/react-native @types/jest
Run npx expo lint once to set up ESLint if it is not configured.

### 2. NativeWind (v4 Expo setup)
- tailwind.config.js: content ["./src/**/*.{js,jsx,ts,tsx}"], presets [require("nativewind/preset")].
- global.css: @tailwind base; @tailwind components; @tailwind utilities;. The template's src/global.css currently holds unrelated CSS variables, so replace it or add a dedicated file and import it in src/app/_layout.tsx.
- babel.config.js: babel-preset-expo with jsxImportSource "nativewind" plus nativewind/babel.
- metro.config.js: withNativeWind(config, { input: './global.css' }).
- nativewind-env.d.ts: /// <reference types="nativewind/types" />.
- Verify with npx expo export --platform android.

### 3. App config (app.json)
- name "Shop CRM", slug "shop-crm", scheme "shopcrm", version 1.0.0.
- Ask the user for the final Android package id; suggest com.rathish.shopcrm.
- Plugins: expo-router, expo-splash-screen, expo-notifications, expo-audio (microphone permission), expo-image-picker (camera/photos), expo-file-system.
- Do not add permissions the app does not use.

### 4. Foundation code
- Create src/db/{schema.ts,migrations.ts,database.ts,queries/}, src/lib/{backup.ts,notifications.ts,files.ts,validation.ts}, src/types/, src/constants/, src/theme/, src/stores/, tests/.
- Add light/dark theme tokens and base components: Screen, Card, Badge, Button, TextField, EmptyState.
- Implement the SQLite schema, versioned migrations, PRAGMA foreign_keys=ON and journal_mode=WAL, and dev-only sample seed data.
- Create the remaining 3 skills: secure-mobile-development, backup-restore, mobile-testing.
- Update README.md with setup, commands, backup format, security notes and a device-test checklist.
- Initialize git. Ensure .gitignore excludes node_modules, .expo, android, ios, backups, media, keystores and .env.

### 5. Verification (actually run these)
  npx tsc --noEmit
  npx expo install --check
  npx expo-doctor
  npx expo export --platform android
  npm test
  npm run lint

If NativeWind 4.2.7 fails on SDK 58, stop and report the exact error. The fallback is Expo SDK 57 + NativeWind 4.2.7; do not silently downgrade.

### 6. Security review
After the build passes, ask the security subagent to review the Phase 1 architecture read-only. Fix any CRITICAL or HIGH findings before reporting.

## Rules
- Offline only. No backend, cloud, analytics or paid APIs.
- SQLite is the single source of truth. Zustand only for temporary UI state.
- Parameterized SQL only. ISO 8601 dates. Zod validation at every boundary.
- Never claim tests or device features passed unless actually run.
- Explain technical decisions in simple English.
- Do not expand v1 scope.
- Stop after Phase 1 and wait for my approval before Phase 2.

## Report format
1. What was completed.
2. Files created or modified.
3. Dependencies installed.
4. Commands run and actual results.
5. Security review summary.
6. Known limitations and device tests still needed.
7. What Phase 2 will cover.