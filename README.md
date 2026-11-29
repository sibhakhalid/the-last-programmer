# THE LAST PROGRAMMER

> **One World. One Survivor. One Last Chance.**

A Year 2095 post-apocalyptic 3D survival and interactive Python coding game built with **React 19**, **Vite 8**, **TypeScript**, **Three.js / React Three Fiber**, **CodeMirror 6**, **Pyodide WebAssembly**, and **Workbox PWA**.

---

## Core Architecture & Features (Steps 1–10)

### 1. Visual Brand Identity & UI (`src/components/brand/`, `src/components/landing/`, `src/components/menu/`)

- Charcoal-black (`#07080A`, `#0B0D12`), burnt-orange (`#D95D24`, `#EA7338`), and muted metallic-silver (`#DCE2EC`, `#9CA5B4`) design system.
- Editable SVG vector logos (`/public/logo-primary.svg`, `/public/logo-transparent.svg`, `/public/app-icon.svg`, `/public/favicon.svg`) and rasterized PNG PWA icons (`192x192`, `512x512`, `512x512 maskable`, `180x180 apple-touch-icon`).
- Multi-language UI architecture (`EN` / `ES` in `src/i18n/translations.ts`) with procedural Web Audio music and SFX (`src/audio/soundEngine.ts`).

### 2. 3D World & Survivor Simulation (`src/components/world/`, `src/components/player/`)

- **Sector 01**: Destroyed avenues, sidewalks, damaged high-rises, collapsed overpass, substation, communications tower, abandoned vehicles, dynamic sky shader, drifting ash particles, and 3 atmosphere presets (`Amber Dusk`, `Ash Storm`, `Night Blackout`).
- **Articulated 3D Survivor (`SurvivorCharacter.tsx` + `ThirdPersonController.tsx`)**: Smoothly damped **Idle**, **Walk**, **Run**, **Turn**, **Jump**, and **Interact** animations with camera-relative movement, ground elevation, and AABB/circle obstacle collision resolution (`worldColliders.ts`).
- **Quality Scaling**: Low / Medium / High graphics tiers dynamically adjust procedural canvas texture resolution, anisotropy, grass instance counts, vegetation animation frequency, shadow maps, and secondary point lights.

### 3. Cross-Device Input (`src/hooks/useCrossDeviceInput.ts`, `src/components/controls/TouchControlsOverlay.tsx`)

- Single shared controller driven simultaneously by **Desktop** (`WASD`/Arrows, `Shift` sprint, `Space` jump, `E` interact, mouse drag orbit + scroll zoom, `I`/`Tab` inventory, `Esc` pause) and **Mobile/Tablet** (virtual left joystick, right Action/Jump/Use cluster, 1-finger touch look, 2-finger pinch zoom, orientation change lock safety).

### 4. Browser-Isolated Real Python Engine (`src/workers/pyodideWorker.ts`, `src/python/pyodideService.ts`, `src/components/python/`)

- Executes real **CPython via Pyodide WebAssembly** inside an isolated Web Worker with a 4.5-second execution watchdog and no backend `eval`.
- Powered by **CodeMirror 6** (`PythonCodeEditor.tsx`) with syntax highlighting, hints, explanations, and a **10-level curriculum** (`src/config/pythonCurriculum.ts`) covering `print()`, variables, data types, operators, conditionals, loops, functions, lists, dictionaries, and problem solving.

### 5. Year 2095 Storyline, Progression & Integrity (`src/config/storyChapters.ts`, `src/config/progressionConfig.ts`, `src/storage/saveAdapter.ts`)

- **6 Interconnected Chapters**: _The Awakening_, _Restore the Power_, _The Security Gate_, _The Lost Robots_, _The Underground Lab_, and _The Central Core_.
- Interactive NPCs (`DialogueModal.tsx`), collectible archive clues, Reserve Energy Cells, physically gated Northern Security Gate (`z = -14.5`), XP rank curve, 8 achievements (`ProfileModal.tsx`), and FNV-1a checksummed `localStorage` persistence with corruption recovery.

### 6. Cross-Platform PWA & Native Android Readiness (`vite.config.ts`, `capacitor.config.json`, `vercel.json`)

- Installable Web App Manifest (`standalone`), Workbox service worker, automatic in-app install button + iOS Add-to-Home-Screen guide (`PWAInstallControls.tsx`), and live offline indicator banner.
- Serves local Pyodide runtime files from `/pyodide/` and caches app shell + Python WASM runtime locally (no remote CDN required once cached).
- Pre-configured `capacitor.config.json` targeting `dist/` so the built game can be wrapped into a native Android APK/AAB without rewriting application code.

---

## Local Development & Testing

```bash
npm install
npm run dev          # Starts Vite dev server + PWA dev middleware on http://localhost:3000
npm run lint         # TypeScript check (tsc --noEmit) + ESLint
npm run format:check # Prettier formatting check
npm run build        # Builds dist/ + copies /pyodide/ runtime + generates sw.js & manifest.webmanifest
npm run preview      # Previews production dist/ build locally
```

---

## Deployment (GitHub + Vercel)

1. Push the repository to GitHub (`.gitignore` excludes `node_modules/` and `dist/`).
2. Import the repository in **Vercel** (`vercel.json` is pre-configured with Vite build settings, SPA rewrites excluding `/pyodide/` & `/assets/`, `no-cache` for `/sw.js`, and immutable caching for `/pyodide/*` and `/assets/*`).
3. Deploy — HTTPS is provisioned automatically by Vercel, enabling full Service Worker and PWA installation across desktop, Android, and iOS.

---

## Future Native Android Packaging (Capacitor)

```bash
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```

---

## Backup Archive (ZIP)

```bash
zip -r the-last-programmer-backup.zip . -x "node_modules/*" "dist/*" ".git/*"
```
