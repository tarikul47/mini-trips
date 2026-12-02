# Mini Trips: Mobile Progress

Branch: `mobile`

## Phase A: Environment
- [x] macOS 27.0.1 (arm64), Node v25.7.0 (nvm), npm 11.19.0, git 2.54.0, Xcode 27.1
- [ ] Android Studio + SDK + adb (to install)
- [ ] Java 21 via Android Studio JBR (`JAVA_HOME`)

## Phase B: Web app runs locally
- [x] `npm install` (0 vulnerabilities)
- [x] `npm run build` OK (SSR output in `.output/`, no `index.html` in `.output/public` → Phase E needs a separate SPA build)
- [x] `npm test`: 2 files, 6 tests passed
- [x] `npm run dev` → http://localhost:8080/

## Phase C: Web feature test
- [x] Supabase "Confirm email" OFF
- [x] Test list 1–9: all PASS

## Phase D: Public web link
- [x] Lovable Publish link: https://seat-and-sunset-trips.lovable.app
- [x] Link added to Supabase Site URL / Redirect URLs

## Phase E: Android
- [x] `build:mobile` static build (Option 1: separate `vite.config.mobile.ts`)
  - `npm run build:mobile` → `dist-mobile/client/` (`index.html`, `assets/`, `favicon.ico`, ~856 KB)
  - Config: `nitro: false` + TanStack Start `spa` mode (shell prerendered as `index.html`)
  - `dist-mobile` is in `.gitignore`; Capacitor `webDir` will be `dist-mobile/client`
  - Default `npm run build` unchanged and still OK (`.output/`), `npm test` 6/6 pass
  - Static test (local server with index.html fallback, like the WebView): logged-out `/`, `/auth`, `/trips`,
    `/trips/<id>`, `/publish`, `/my-bookings`, `/profile` → all redirect to `/auth`; deep reload OK; unknown path → 404 page
  - [ ] Logged-in route check: pending, will test in-app (Android/iOS); browser-pane login test skipped
- [x] Capacitor 9.0.0 installed (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`, dev `@capacitor/cli`)
- [x] `npx cap init "Mini Trips" com.tarikul.minitrips` → `capacitor.config.ts` (`webDir: dist-mobile/client`, `server.androidScheme: https`)
- [x] `npx cap add android` → `android/`, `npx cap add ios` → `ios/` (Swift Package Manager, no CocoaPods)
- [x] `npm run build:mobile` + `npx cap sync` → web files copied to `android/app/src/main/assets/public` and `ios/App/App/public`
- [ ] Open Android Studio / Xcode and run (next)
- [ ] Test list in app
- [ ] Debug APK, release APK/AAB

## Phase F: iPhone
- [x] iOS platform added (`ios/`), synced
- [ ] Xcode signing (Personal Team) + run on own device

## Learned
- Lovable build is TanStack Start SSR (Cloudflare/nitro). Capacitor needs a static `index.html` folder.
- SPA mode works here because all routes are `ssr: false` and there are no `createServerFn` server functions; Supabase is called from the browser.
- `spa.maskPath` must be a real route (`/`); a non-existent path makes the shell prerender fail (404).
- Hydration warning #418 on first load of the static build is harmless: the SPA shell lacks the auth loading screen (`_authenticated` pendingComponent), so React re-renders on the client. App works; not fixed to avoid touching shared app code.
- Keep `tanstackStart.server` in `vite.config.mobile.ts` in sync if Lovable changes `vite.config.ts`.
- Capacitor is now version 9 (guide said 8). `npx cap sync` must be run after every `npm run build:mobile`.
- Copied web files inside `android/` and `ios/` are gitignored; only native project files are committed. `*.jks` / `*.keystore` are gitignored too.
- `bun.lock` was not updated for the Capacitor packages (installed with npm); `package-lock.json` is kept uncommitted on purpose.
