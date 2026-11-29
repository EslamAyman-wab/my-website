# Engineering Documentation — `gvara.site` Student Registration Portal

> **Scope:** Complete, file-by-file technical reference for the clean multi-file rebuild of the **Mr. Islam ICT Academy (`أكاديمية مستر إسلام - ICT`)** student registration portal (`gvara.site`).

---

## 1. Executive Summary & Architecture Overview

### 1.1 Rebuild Purpose & Design Principles

The `gvara.site` portal was rebuilt from an empty repository into a modular, zero-dependency, accessible Arabic (RTL) Progressive Web App (PWA) tailored for Egyptian primary (Grades 4–6) and preparatory (Grades 1–2) ICT students and their parents.

Core architectural principles:

- **Zero External Runtime Dependencies:** Built strictly with semantic HTML5, modular CSS3 Custom Properties, and native ES2022+ modules (`const`/`let` only, zero `var`, zero `console.log`, zero third-party JS frameworks or bundlers).
- **RTL-First & WCAG 2.1 AA Accessibility:** Uses CSS Logical Properties (`inline-size`, `block-size`, `margin-inline`, `padding-block`), high-contrast EdTech color pairings (all text contrast ratios ≥ 4.5:1), explicit `<label>` and `<fieldset>`/`<legend>` semantics, `aria-describedby`, `aria-live`, `aria-invalid`, a skip-to-content link, `:focus-visible` outlines, programmatic focus management on screen transitions, and `@media (prefers-reduced-motion: reduce)`.
- **Strict Separation of Concerns:**
  - Styling is layered into four focused stylesheets (`tokens` -> `base` -> `layout` -> `components`).
  - Application logic is partitioned into six single-responsibility ES modules (`config`, `state`, `validators`, `api`, `ui`, `main`).
  - Pure business logic (`validators.js`, `state.js`) has zero DOM dependencies, enabling deterministic unit testing in Node.js.
- **Offline & Mobile Resilience:** Loads the `Cairo` Arabic font with `display=swap` and clean system fallbacks, embeds an inline SVG data-URI favicon (zero 404s), registers a Cache-First Service Worker safely over `http:`/`https:`, and validates connectivity before network submission.
- **Zero-Bundler Environment Injection:** `scripts/build.mjs` uses Node.js built-ins (`node:fs`, `node:path`) to produce a static `dist/` directory and inject Vercel/CI environment variables as `window.ENV` prior to `js/main.js` execution.

### 1.2 Directory Structure

```text
/
├── index.html                      # Semantic Arabic RTL HTML5 entry point
├── css/
│   ├── tokens.css                  # Design tokens (colors, spacing, typography, radii, shadows)
│   ├── base.css                    # Reset, RTL typography, accessibility utilities, reduced-motion
│   ├── layout.css                  # Mobile-first layout, header, stepper, view panels, grids, footer
│   └── components.css              # Stage cards, form controls, custom radios, buttons, spinner, toast
├── js/
│   ├── config.js                   # Default window.ENV configuration & grade/stage metadata
│   ├── state.js                    # Finite state machine (STAGE_SELECT -> FORM_INPUT -> SUBMITTING -> SUCCESS)
│   ├── validators.js               # Pure Arabic name & Egyptian phone normalization/validation
│   ├── api.js                      # Network layer (URLSearchParams, offline guard, 15s AbortController)
│   ├── ui.js                       # DOM controller, view rendering, focus transitions, Toast notifications
│   └── main.js                     # Application entry point, smart validation wiring, safe SW registration
├── scripts/
│   └── build.mjs                   # Zero-dependency Node.js build & Vercel ENV injection script
├── manifest.json                   # Arabic RTL PWA Web App Manifest
├── sw.js                           # Production Cache-First Service Worker (bypasses POST & external APIs)
├── vercel.json                     # Vercel build config, CSP/security headers, cache-control rules
├── package.json                    # Zero heavy dependencies; dev server & build scripts
├── .github/
│   └── workflows/
│       └── deploy.yml              # GitHub Actions CI/CD validation & Vercel production deployment
├── .gitignore                      # Standard ignores (node_modules, dist, .env, .DS_Store, .vercel)
├── README.md                       # Concise English quick-start & deployment guide
└── DOCUMENTATION.md                # Exhaustive file-by-file engineering documentation (this file)
```

### 1.3 Runtime Data Flow

```text
+-------------------+      click / blur / input / submit      +-------------------+
|    User Input     | --------------------------------------> |    js/main.js     |
| (DOM Controls)    |                                         | (Orchestrator)    |
+-------------------+                                         +---------+---------+
                                                                        |
                     +--------------------------------------------------+
                     |                                                  |
                     v                                                  v
          +---------------------+                            +---------------------+
          |  js/validators.js   |                            |     js/state.js     |
          | (Pure Normalization |                            | (Finite State Store)|
          |  & Field Rules)     |                            |  STAGE_SELECT       |
          +----------+----------+                            |  -> FORM_INPUT      |
                     |                                       |  -> SUBMITTING      |
                     | { isValid, errors }                   |  -> SUCCESS         |
                     v                                       +----------+----------+
          +---------------------+                                       |
          |     js/api.js       |  <-- on valid submit                  | subscribe()
          | (URLSearchParams +  |                                       |
          |  fetch + 15s Abort) |                                       v
          +----------+----------+                            +---------------------+
                     |                                       |      js/ui.js       |
                     | resolved / SubmissionError ---------> | (DOM Views, Stepper,|
                     +-------------------------------------> |  Focus, Errors,     |
                                                             |  Toast Feedback)    |
                                                             +---------------------+
```

---

## 2. Action Log (What Was Done)

The rebuild was executed in six sequential phases:

1. **Phase 1 — Clean Slate Repository Wipe:** Removed all pre-existing tracked and untracked files and folders from the workspace root while strictly preserving the `.git` directory, then verified an empty workspace.
2. **Phase 2 — HTML5 Entry Point & Modular CSS Architecture:** Created `index.html` with full Arabic RTL semantics, SEO/social metadata, inline SVG favicon, and four layered stylesheets under `css/` (`tokens.css`, `base.css`, `layout.css`, `components.css`).
3. **Phase 3 — Modular ES2022+ JavaScript Architecture:** Implemented six cleanly separated ES modules under `js/` (`config.js`, `state.js`, `validators.js`, `api.js`, `ui.js`, `main.js`) with a guarded finite state machine, pure validators, resilient networking, and accessible DOM rendering.
4. **Phase 4 — PWA, Build Pipeline & Deployment Configuration:** Authored `manifest.json`, `sw.js`, `vercel.json`, `package.json`, `scripts/build.mjs`, `.github/workflows/deploy.yml`, `.gitignore`, and `README.md`.
5. **Phase 5 — Engineering Documentation:** Produced this complete English file-by-file technical reference (`DOCUMENTATION.md`).
6. **Phase 6 — Automated Verification:** Verified directory completeness, HTML/CSS/JS/JSON/YAML syntax, zero `var`/`console.log` compliance in frontend JS, total HTML+CSS+JS payload size (`< 80 KB`), validator & state machine unit tests, and end-to-end execution of `node scripts/build.mjs` (cleaning up temporary `dist/` afterward).

---

## 3. Exhaustive File-by-File Documentation

### 3.1 `index.html`

- **File Path & Role:** `/index.html` — The semantic Arabic RTL HTML5 entry point for the application, defining document metadata, stylesheets, landmark structure, the three registration views, the accessible toast region, and the ES module bootstrap script.
- **Key Contents / Exports / Selectors:**
  - Root attributes: `<html lang="ar" dir="rtl">`, `<meta charset="UTF-8">`, responsive viewport, `<link rel="canonical" href="https://gvara.site/">`, `theme-color` (`#0f4c81`), Open Graph (`og:locale="ar_EG"`), and Twitter Card tags.
  - Embedded SVG favicon (`data:image/svg+xml,...`) and `<link rel="manifest" href="./manifest.json">`.
  - Google Fonts preconnect + `Cairo` stylesheet (`wght@500;600;700;800&display=swap`).
  - Landmarks & Views:
    - `.skip-link` -> `#main-content`
    - `<header class="site-header">` (`#site-name-heading`)
    - `<nav class="stepper" aria-label="خطوات التسجيل">` (`#step-1`, `#step-2`, `#step-3`)
    - Screen 1: `#view-stage-select` (`#heading-stage-select`, `#stage-cards-container`)
    - Screen 2: `#view-form-input` (`#btn-back-stage`, `#selected-stage-chip`, `#registration-form`, `#input-name`, `#select-grade`, `#group-edu-type`, `#input-student-phone`, `#input-parent-phone`, `#select-school`, `#group-other-school`, `#input-other-school`, `#btn-submit`, `#submit-spinner`, `#submit-label`)
    - Screen 3: `#view-success` (`#summary-student-name`, `#summary-student-grade`, `#link-whatsapp`, `#btn-register-another`)
    - Toast region: `.toast-region` (`#toast-box`, `#toast-message`, `#toast-close`)
    - `<footer class="site-footer">` (`#footer-year`, `#footer-site-name`)
- **Interactions & Dependencies:** Loads `./css/tokens.css`, `./css/base.css`, `./css/layout.css`, `./css/components.css`, `./manifest.json`, and `<script type="module" src="./js/main.js">`. Transformed at build time by `scripts/build.mjs` to inject `window.ENV`.
- **Edge Cases & Safeguards Handled:** Inline SVG data-URI favicon prevents 404 console errors locally and offline; `novalidate` on `<form>` prevents inconsistent browser-native tooltips in favor of accessible Arabic inline errors; `tabindex="-1"` on each screen's `<h2>` enables programmatic screen-reader focus on screen transitions; `target="_blank" rel="noopener noreferrer"` secures the external WhatsApp CTA.

---

### 3.2 `css/tokens.css`

- **File Path & Role:** `/css/tokens.css` — Centralized design token layer defining all visual primitives as CSS Custom Properties on `:root`.
- **Key Contents / Exports / Selectors:**
  - **Brand & Stage Palette:** `--color-primary` (`#0f4c81`, ~8.9:1 on white), `--color-primary-hover`, `--color-primary-soft`, `--color-primary-ring`, `--color-prep` (`#0f766e`, ~5.4:1 on white), `--color-prep-soft`.
  - **Neutral Surfaces & Text:** `--color-bg`, `--color-surface`, `--color-surface-subtle`, `--color-text` (`#0f172a`), `--color-text-muted` (`#475569`, ~7.5:1 on white), `--color-border`, `--color-border-hover`.
  - **Semantic Status & WhatsApp:** `--color-error` (`#b91c1c`, ~6.4:1), `--color-success` (`#15803d`, ~5.1:1), `--color-whatsapp` (`#157347`, ~5.6:1 on white, intentionally darkened from `#25D366` to satisfy WCAG AA contrast).
  - **Typography, Spacing, Radii, Elevation & Motion:** `--font-sans` (Cairo + system fallbacks), `--space-1` through `--space-8`, `--radius-sm/md/lg/pill`, `--shadow-sm/md/card-hover/toast`, `--transition-fast/normal`, `--container-max` (`760px`).
- **Interactions & Dependencies:** Loaded first in `index.html`; consumed by `base.css`, `layout.css`, and `components.css`.
- **Edge Cases & Safeguards Handled:** Every foreground/background text combination meets or exceeds the 4.5:1 WCAG 2.1 AA contrast threshold; system font fallbacks guarantee clean Arabic rendering when Google Fonts is unreachable offline.

---

### 3.3 `css/base.css`

- **File Path & Role:** `/css/base.css` — Global box-sizing reset, base RTL typography, `[hidden]` enforcement, keyboard focus styling, screen-reader utilities, and reduced-motion overrides.
- **Key Contents / Exports / Selectors:**
  - `*, *::before, *::after`, `html`, `body` (flex column full-viewport `100dvh` layout with subtle radial EdTech backdrop gradients).
  - `[hidden] { display: none !important; }` to prevent flex/grid rules from accidentally revealing hidden sections or controls.
  - `:focus-visible` high-contrast 3px outline.
  - `.skip-link` (off-screen until `:focus`, uses logical `inset-inline-start`).
  - `.sr-only` utility class.
  - `@media (prefers-reduced-motion: reduce)` rule disabling smooth scrolling and compressing animations/transitions to `0.01ms`.
- **Interactions & Dependencies:** Depends on `css/tokens.css`; loaded second in `index.html`.
- **Edge Cases & Safeguards Handled:** Guarantees `[hidden]` always hides panels/spinners/toasts regardless of display mode; protects vestibular-sensitive users via `prefers-reduced-motion`.

---

### 3.4 `css/layout.css`

- **File Path & Role:** `/css/layout.css` — Mobile-first structural layout covering the hero header, main container, 3-step progress stepper, view panels, responsive form/stage grids, and footer.
- **Key Contents / Exports / Selectors:**
  - `.site-header`, `.header-inner`, `.brand-badge`, `.site-title`, `.site-subtitle`.
  - `.main-container`, `.stepper`, `.stepper-list`, `.stepper-item` (`.is-active`, `.is-completed`), `.stepper-num`.
  - `.panel`, `@keyframes panelFadeUp`, `.panel-heading`, `.panel-desc`.
  - `.stage-grid`, `.form-grid`, `.form-row-two`, `.form-topbar`, `.site-footer`.
  - `@media (min-width: 640px)` breakpoint transitioning `.stage-grid` and `.form-row-two` to 2 columns and centering the 5th odd stage card (`.stage-card:last-child:nth-child(odd)`).
- **Interactions & Dependencies:** Depends on `css/tokens.css` and `css/base.css`; styled classes are toggled dynamically by `js/ui.js`.
- **Edge Cases & Safeguards Handled:** Uses logical padding/margin properties for proper RTL symmetry; balances the 5-card grid gracefully across both single-column mobile and 2-column tablet/desktop viewports without leaving an awkward uncentered orphan card.

---

### 3.5 `css/components.css`

- **File Path & Role:** `/css/components.css` — Interactive UI component styles including stage selection cards, back button, active grade chip, form controls, custom radio group, buttons, CSS loading spinner, confirmation summary card, and floating toast notifications.
- **Key Contents / Exports / Selectors:**
  - Stage cards: `.stage-card`, `[data-stage-type="prep"]`, `.stage-emblem`, `.stage-pill`, `.stage-title`, `.stage-short`, `.stage-arrow` (RTL-aware leftward hover nudge `translateX(-4px)`).
  - Form controls: `.btn-back`, `.selected-chip`, `.field-group`, `.field-label`, `.required-mark`, `.field-hint`, `.field-control`, `.field-control[aria-invalid="true"]`, `.field-control[dir="ltr"]` (left-aligned tabular numerals for phone numbers), `.field-error`.
  - Custom radio group: `.radio-fieldset`, `.radio-legend`, `.radio-group`, `.radio-card`, `.radio-dot`, using `:has(input:checked)`, `:has(input:focus-visible)`, and `:has(input:disabled)`.
  - Actions & feedback: `.btn`, `.btn-primary`, `.btn-whatsapp`, `.btn-secondary`, `.spinner` (`@keyframes spin`), `.success-panel`, `.success-icon`, `.summary-card`, `.summary-row`, `.toast-region`, `.toast` (`[data-type="success"]`, `[data-type="error"]`), `.toast-close`.
- **Interactions & Dependencies:** Depends on `css/tokens.css`; reflects `aria-invalid`, `disabled`, and `data-type` states set by `js/ui.js`.
- **Edge Cases & Safeguards Handled:** Phone inputs use `dir="ltr"` with `text-align: left` and `font-variant-numeric: tabular-nums` so Egyptian mobile numbers read cleanly inside an RTL layout; disabled submit buttons retain crisp white-on-slate contrast; toast container uses `pointer-events: none` on the wrapper and `pointer-events: auto` on the toast card so underlying UI remains clickable.

---

### 3.6 `js/config.js`

- **File Path & Role:** `/js/config.js` — Defines default runtime configuration (`DEFAULT_ENV`), grade/stage metadata (`GRADES`), and runtime environment resolution (`getEnv()`).
- **Key Contents / Exports / Selectors:**
  - `DEFAULT_ENV`: Frozen default configuration containing `FORM_ENDPOINT`, `FORM_FIELDS_MAP` (`stage`, `name`, `grade`, `eduType`, `studentPhone`, `parentPhone`, `school`), `SITE_NAME`, `WHATSAPP_COMMUNITY_URL`, and `SCHOOLS`.
  - Constants: `OTHER_SCHOOL_OPTION` (`"أخرى"`), `REQUEST_TIMEOUT_MS` (`15000`), `TOAST_AUTO_DISMISS_MS` (`6000`).
  - `GRADES`: Frozen array of the 5 supported primary/preparatory grades with `id`, `stage`, `grade`, `shortLabel`, `badge`, and `stageType`.
  - `getEnv()`: Deep-merges `FORM_FIELDS_MAP`, safely validates `SCHOOLS`, merges pre-injected `window.ENV` overrides onto `DEFAULT_ENV`, and stores the resolved object back on `window.ENV`.
  - `findGradeByName(gradeName)`: Lookup helper returning the matching grade metadata record or `null`.
- **Interactions & Dependencies:** Zero external dependencies; imported by `validators.js`, `api.js`, `ui.js`, and `main.js`.
- **Edge Cases & Safeguards Handled:** Guards against `typeof window === "undefined"` (enabling Node.js testing), handles partial `FORM_FIELDS_MAP` overrides without wiping default keys, and falls back to `DEFAULT_ENV.SCHOOLS` if an injected `SCHOOLS` array is empty or malformed.

---

### 3.7 `js/state.js`

- **File Path & Role:** `/js/state.js` — Implements the predictable finite state machine managing all screen transitions and UI workflow state.
- **Key Contents / Exports / Selectors:**
  - `APP_STATES`: Frozen enum (`STAGE_SELECT`, `FORM_INPUT`, `SUBMITTING`, `SUCCESS`).
  - `ALLOWED_TRANSITIONS`: Explicit transition table (`STAGE_SELECT -> [FORM_INPUT]`, `FORM_INPUT -> [STAGE_SELECT, SUBMITTING]`, `SUBMITTING -> [FORM_INPUT, SUCCESS]`, `SUCCESS -> [STAGE_SELECT]`).
  - `createAppStore()`: Factory returning `{ getState, subscribe, transition, setStageAndGrade, setFieldErrorStatus, hasFieldError, setLastSubmission, reset }`.
- **Interactions & Dependencies:** Zero external dependencies; imported by `ui.js` (`APP_STATES`) and `main.js` (`createAppStore`, `APP_STATES`).
- **Edge Cases & Safeguards Handled:** Rejects illegal transitions (e.g., jumping directly from `STAGE_SELECT` to `SUCCESS` or navigating backward while `SUBMITTING`), creates immutable state snapshots per update, and passes both `(nextState, previousState)` to subscribers so UI focus management knows which transition occurred.

---

### 3.8 `js/validators.js`

- **File Path & Role:** `/js/validators.js` — Pure normalization and validation engine with zero DOM dependencies.
- **Key Contents / Exports / Selectors:**
  - `ARABIC_NAME_REGEX`: `/^[\u0621-\u063A\u0641-\u064A]+(?:\s+[\u0621-\u063A\u0641-\u064A]+)*$/` (supports all Arabic letters, hamzas `ء آ أ ؤ إ ئ`, ta marbuta `ة`, and alif maqsura `ى`, excluding digits, Latin letters, punctuation, and tatweel).
  - `EGYPTIAN_PHONE_REGEX`: `/^01[0125]\d{8}$/`.
  - `normalizeWhitespace(value)`: Trims and collapses repeated whitespace.
  - `normalizePhoneNumber(value)`: Converts Arabic-Indic (`٠-٩`) and Extended Arabic-Indic/Persian (`۰-۹`) numerals to ASCII `0-9` and strips spaces and dashes (`[\s-]+`).
  - Field validators: `validateFullName`, `validateGrade`, `validateEduType`, `validateEgyptianPhone`, `validateSchool`, `validateOtherSchool`.
  - Aggregators: `validateSingleField`, `getActiveFieldNames`, `validateFormData`.
- **Interactions & Dependencies:** Imports `OTHER_SCHOOL_OPTION` and `findGradeByName` from `js/config.js`; imported by `js/api.js` and `js/main.js`.
- **Edge Cases & Safeguards Handled:**
  - Handles Arabic-Indic and Persian keyboard numerals seamlessly (`٠١٠١٢٣٤٥٦٧٨` -> `01012345678`) as well as formatted pasted numbers containing spaces or hyphens (`010-1234-5678`).
  - Explicitly allows `studentPhone === parentPhone` because primary-school students often share their parent's mobile phone.
  - Enforces minimum 3 words and ≥ 2 characters per word for Arabic names after whitespace normalization.
  - Dynamically includes/excludes `otherSchool` validation based on whether `school === "أخرى"`.

---

### 3.9 `js/api.js`

- **File Path & Role:** `/js/api.js` — Network submission layer responsible for payload mapping, offline detection, timeout enforcement, and Google Apps Script / Google Forms compatibility.
- **Key Contents / Exports / Selectors:**
  - `SubmissionError`: Structured error class with `code` (`OFFLINE`, `MISSING_ENDPOINT`, `TIMEOUT`, `NETWORK_ERROR`, `HTTP_ERROR`) and localized Arabic `userMessage`.
  - `isGoogleFormsEndpoint(url)`: Regex check for `docs.google.com/forms/.../formResponse`.
  - `buildFormPayload(rawFormData, fieldsMap)`: Produces normalized values (resolving `stage` from `grade` and replacing `"أخرى"` with the custom school name) and packs them into `URLSearchParams` keyed by `FORM_FIELDS_MAP`.
  - `submitRegistration(rawFormData, env)`: Async submission function using `fetch`, `URLSearchParams`, and a 15-second `AbortController` timeout.
- **Interactions & Dependencies:** Imports `config.js` and `validators.js`; called by `js/main.js`.
- **Edge Cases & Safeguards Handled:**
  - Pre-flight `navigator.onLine === false` check immediately surfaces a clear offline message without waiting for a network timeout.
  - Uses `URLSearchParams` as `body` (`application/x-www-form-urlencoded`), which is a CORS-simple request and avoids preflight `OPTIONS` requests that Google Apps Script rejects.
  - Automatically applies `mode: "no-cors"` for Google Forms `formResponse` endpoints and accepts `response.type === "opaque"` as a successful delivery.
  - Always clears the `AbortController` timeout handle inside `finally` to prevent dangling timers.

---

### 3.10 `js/ui.js`

- **File Path & Role:** `/js/ui.js` — Encapsulated DOM controller managing initial hydration, screen visibility, 3-step stepper updates, focus/scroll transitions, inline error rendering, conditional school field visibility, and accessible Toast notifications.
- **Key Contents / Exports / Selectors:**
  - `createUIController(env)` returning `{ elements, initialize, getFormData, renderState, setFieldError, focusField, toggleOtherSchoolField, setSubmitEnabled, showToast, hideToast, resetFormUI }`.
  - `initialize(onStageCardSelect)`: Hydrates `document.title`, header/footer site name, dynamic copyright year, 5 semantic `<button class="stage-card">` cards, grade `<select>`, and school `<select>`.
  - `renderState(state, prevState)`: Synchronizes views, stepper `aria-current="step"`, form lock/spinner during `SUBMITTING`, and Screen 3 summary/WhatsApp CTA.
  - `showToast(message, variant)` / `hideToast()`: Sets `role="alert"` + `aria-live="assertive"` for errors and `role="status"` + `aria-live="polite"` for success messages, with 6-second auto-dismiss and manual close button.
- **Interactions & Dependencies:** Imports `GRADES`, `OTHER_SCHOOL_OPTION`, `TOAST_AUTO_DISMISS_MS`, `findGradeByName` from `js/config.js` and `APP_STATES` from `js/state.js`; instantiated and invoked by `js/main.js`.
- **Edge Cases & Safeguards Handled:**
  - Respects `prefers-reduced-motion` during `window.scrollTo`.
  - Defers heading `.focus({ preventScroll: true })` via `requestAnimationFrame` after un-hiding a panel so screen readers announce the new screen reliably.
  - Clearing `"أخرى"` hides `#group-other-school`, removes `required` and `aria-invalid`, and clears stale input text.
  - `focusField("eduType")` focuses the first radio input instead of the non-focusable `<div>` group container.

---

### 3.11 `js/main.js`

- **File Path & Role:** `/js/main.js` — Application orchestrator that initializes configuration, state, and UI, wires smart validation and submission events, and safely registers the PWA Service Worker.
- **Key Contents / Exports / Selectors:**
  - `syncSubmitButton()`: Silently validates active fields and keeps `#btn-submit` disabled until 100% valid.
  - `runFieldValidation(fieldName)` & `bindSmartTextField(control, fieldName, options)`: Implements the blur-first smart validation pattern (validates on `blur`; once errored, switches to real-time `input` validation so errors clear immediately upon correction).
  - `handleStageCardSelect(gradeItem)`: Syncs selected grade & stage and transitions to `FORM_INPUT`.
  - `handleFormSubmit(event)`: Performs full-form validation, focuses the first invalid field on failure, transitions through `SUBMITTING` -> `SUCCESS` on success, or returns to `FORM_INPUT` preserving all user input on network/timeout failure.
  - `registerServiceWorkerSafely()`: Registers `./sw.js` only when `window.location.protocol` is `http:` or `https:`, with silent error suppression.
  - `bootstrap()`: Wires all DOM listeners and triggers initial render.
- **Interactions & Dependencies:** Imports from all five sibling modules (`config.js`, `state.js`, `validators.js`, `api.js`, `ui.js`); loaded by `index.html` as `<script type="module">`.
- **Edge Cases & Safeguards Handled:** Guards against double submissions while `screen === APP_STATES.SUBMITTING`; normalizes phone input text on `blur` while validating normalized digits live on `input`; keeps user-entered values intact after a failed submission so retries are frictionless; prevents Service Worker console errors on `file://` or unsupported browsers.

---

### 3.12 `manifest.json`

- **File Path & Role:** `/manifest.json` — Progressive Web App manifest enabling home-screen installation and standalone mobile app appearance in Arabic RTL.
- **Key Contents / Exports / Selectors:** `name`, `short_name`, `description`, `lang: "ar"`, `dir: "rtl"`, `start_url: "./"`, `scope: "./"`, `display: "standalone"`, `orientation: "portrait-primary"`, `background_color: "#f4f7fb"`, `theme_color: "#0f4c81"`, `categories: ["education"]`, and an inline SVG data-URI maskable icon (`sizes: "any"`).
- **Interactions & Dependencies:** Linked from `index.html`, pre-cached by `sw.js`, copied to `dist/` by `scripts/build.mjs`, and served with `application/manifest+json` headers by `vercel.json`.
- **Edge Cases & Safeguards Handled:** Embedded SVG icon eliminates broken icon 404s without requiring external binary PNG assets.

---

### 3.13 `sw.js`

- **File Path & Role:** `/sw.js` — Production Cache-First Service Worker delivering offline resilience for static application assets.
- **Key Contents / Exports / Selectors:**
  - `CACHE_VERSION` (`"gvara-ict-v1.0.0"`), `STATIC_ASSETS` (all HTML, CSS, JS, and `manifest.json` files), and `BYPASS_HOSTS` (`script.google.com`, `script.googleusercontent.com`, `docs.google.com`).
  - `install`: Pre-caches `STATIC_ASSETS` and invokes `self.skipWaiting()`.
  - `activate`: Deletes all cache buckets whose name differs from `CACHE_VERSION` and calls `self.clients.claim()`.
  - `fetch`: Cache-First handler for same-origin static assets and Google Fonts, with navigation fallback to `./index.html` when offline.
- **Interactions & Dependencies:** Registered conditionally by `js/main.js`, copied to `dist/sw.js` by `scripts/build.mjs`, and configured with `Cache-Control: public, max-age=0, must-revalidate` and `Service-Worker-Allowed: /` in `vercel.json`.
- **Edge Cases & Safeguards Handled:** Strictly bypasses all non-`GET` requests (`POST`, etc.), non-HTTP(S) schemes (e.g., `chrome-extension:`), and Google submission domains so form submissions are never intercepted or cached; wraps `new URL()` in `try/catch`; returns a clean `503 Offline` response for uncached subresources when offline.

---

### 3.14 `vercel.json`

- **File Path & Role:** `/vercel.json` — Vercel platform configuration controlling clean URLs, build/output directories, security headers, and static asset caching.
- **Key Contents / Exports / Selectors:**
  - `framework: null` (explicitly overrides any saved Next.js dashboard preset), `installCommand: "true"` (skips unnecessary `npm install`), `buildCommand: "npm run build"`, `outputDirectory: "dist"`, `cleanUrls: true`, `trailingSlash: false`.
  - Global security headers (`/(.*)`): `Content-Security-Policy` (whitelisting `'self'`, Google Fonts, and Google Apps Script / Forms submission endpoints, plus `'unsafe-inline'` for the injected `window.ENV` script), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy`.
  - Asset cache rules for `/sw.js` (`max-age=0, must-revalidate`), `/manifest.json`, and `/(css|js)/(.*)`.
- **Interactions & Dependencies:** Read by Vercel during deployment and validated by `.github/workflows/deploy.yml`; invokes `npm run build` (`scripts/build.mjs`).
- **Edge Cases & Safeguards Handled:** Keeps `sw.js` uncached by HTTP intermediates so cache-version upgrades roll out immediately; permits `script.googleusercontent.com` in `connect-src` because Google Apps Script Web Apps redirect `POST` responses there.

---

### 3.15 `package.json`

- **File Path & Role:** `/package.json` — Minimal ES-module project manifest exposing local dev and production build commands with zero runtime or dev dependencies.
- **Key Contents / Exports / Selectors:**
  - `"type": "module"`, `"private": true` (omits `engines.node` so Vercel uses its active LTS Node.js runtime without auto-upgrade warnings).
  - `"scripts"`: `"dev": "npx serve . -l 3000"` and `"build": "node scripts/build.mjs"`.
- **Interactions & Dependencies:** Invoked by developers locally, by Vercel (`vercel.json`), and by GitHub Actions (`.github/workflows/deploy.yml`).
- **Edge Cases & Safeguards Handled:** Zero `dependencies`/`devDependencies` prevents supply-chain bloat and eliminates slow `npm install` steps in CI/CD.

---

### 3.16 `scripts/build.mjs`

- **File Path & Role:** `/scripts/build.mjs` — Zero-dependency Node.js static build script that packages the project into `dist/` and injects Vercel/CI environment variables into `dist/index.html`.
- **Key Contents / Exports / Selectors:**
  - Built-in imports only: `node:fs`, `node:path`.
  - `copyDirectory(srcDir, destDir)`: Recursive directory copier for `css/` and `js/`.
  - `collectRuntimeEnv()`: Reads `FORM_ENDPOINT`, `SITE_NAME`, `WHATSAPP_COMMUNITY_URL`, `FORM_FIELDS_MAP` (JSON object), and `SCHOOLS` (JSON array or comma-separated string fallback).
  - `serializeForInlineScript(data)`: Escapes `<` as `\u003c` to prevent inline `</script>` injection breakouts.
  - `build()`: Recreates `dist/`, copies `css/`, `js/`, `manifest.json`, `sw.js`, injects `<script>window.ENV=...;</script>` directly before `<script type="module" src="./js/main.js"></script>` when env vars are set, and writes `dist/index.html`.
- **Interactions & Dependencies:** Executed via `npm run build`; reads `index.html`, `css/`, `js/`, `manifest.json`, `sw.js`; outputs `dist/` consumed by Vercel.
- **Edge Cases & Safeguards Handled:** Fails loudly if the expected module script marker is missing in `index.html`; gracefully warns and falls back to defaults if `FORM_FIELDS_MAP` contains malformed JSON; supports both JSON arrays and CSV strings for `SCHOOLS`; cleans stale `dist/` artifacts before every build.

---

### 3.17 `.github/workflows/deploy.yml`

- **File Path & Role:** `/.github/workflows/deploy.yml` — GitHub Actions CI/CD pipeline that validates syntax, coding standards, and payload budget before building and deploying to Vercel Production.
- **Key Contents / Exports / Selectors:**
  - Triggers: manual `workflow_dispatch` only (automatic `push` trigger disabled because Vercel native GitHub integration handles production deployments on `main`).
  - Job `validate-and-deploy` on `ubuntu-latest` with Node 20:
    1. Parses `package.json`, `vercel.json`, and `manifest.json`.
    2. Runs Node syntax checks (`--check`) across all `js/*.js`, `sw.js`, and `scripts/build.mjs`.
    3. Verifies zero `var` declarations and zero `console.log` calls in frontend JS (`js/*` and `sw.js`).
    4. Verifies total uncompressed `index.html + css/* + js/*` payload is strictly `< 80 KB` (`81,920` bytes).
    5. Executes `npm run build` with repository secrets.
    6. Deploys prebuilt output via `npx vercel pull`, `npx vercel build --prod`, and `npx vercel deploy --prebuilt --prod`.
- **Interactions & Dependencies:** Uses `package.json`, `scripts/build.mjs`, `vercel.json`, and GitHub Repository Secrets.
- **Edge Cases & Safeguards Handled:** Blocks broken JSON, syntax errors, `var`/`console.log` regressions, or bundle bloat from ever reaching production.

---

### 3.18 `.gitignore`

- **File Path & Role:** `/.gitignore` — Excludes generated build artifacts, environment files, OS metadata, and tool caches from Git version control.
- **Key Contents / Exports / Selectors:** Ignores `node_modules/`, `dist/`, `.env`, `.env.*`, `.DS_Store`, `.vercel/`, and `*.log`.
- **Interactions & Dependencies:** Used by Git; prevents `scripts/build.mjs` output (`dist/`) and local Vercel CLI state (`.vercel/`) from polluting commits.
- **Edge Cases & Safeguards Handled:** Covers both `.env` and variant env files (`.env.local`, `.env.production`) to protect secrets.

---

### 3.19 `README.md`

- **File Path & Role:** `/README.md` — Concise English repository landing page providing a quick project tree overview, local dev/build commands, environment variable summary, and link to `DOCUMENTATION.md`.
- **Key Contents / Exports / Selectors:** Project structure tree, `npm run dev` / `npm run build` instructions, Vercel environment variables table, and documentation pointer.
- **Interactions & Dependencies:** References `DOCUMENTATION.md`, `package.json`, and `scripts/build.mjs`.
- **Edge Cases & Safeguards Handled:** Keeps onboarding fast while delegating exhaustive architectural details to `DOCUMENTATION.md`.

---

## 4. Configuration & Environment Variables Guide

All runtime configuration defaults live in `js/config.js` (`DEFAULT_ENV`) and can be overridden at build time via `scripts/build.mjs` without modifying source code.

| Environment Variable | Type | Default Value | Build-Time Handling (`scripts/build.mjs`) |
| --- | --- | --- | --- |
| `FORM_ENDPOINT` | `string` (URL) | `"https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec"` | Trimmed and injected directly into `window.ENV.FORM_ENDPOINT`. |
| `FORM_FIELDS_MAP` | JSON Object (`Record<string, string>`) | `{"stage":"entry.111","name":"entry.222","grade":"entry.333","eduType":"entry.444","studentPhone":"entry.555","parentPhone":"entry.666","school":"entry.777"}` | Parsed via `JSON.parse()`; validated as a plain object; shallow-merged with `DEFAULT_ENV.FORM_FIELDS_MAP` at runtime by `getEnv()`. |
| `SITE_NAME` | `string` | `"أكاديمية مستر إسلام - ICT"` | Trimmed and injected into `window.ENV.SITE_NAME`; updates `<title>`, header `<h1>`, and footer. |
| `WHATSAPP_COMMUNITY_URL` | `string` (URL) | `"https://whatsapp.com/channel/YOUR_CHANNEL_ID"` | Trimmed and injected into `window.ENV.WHATSAPP_COMMUNITY_URL`; bound to the Screen 3 primary CTA. |
| `SCHOOLS` | JSON Array (`string[]`) or CSV `string` | `["مدرسة السلام الابتدائية","مدرسة النصر الإعدادية","مدرسة الأمل لغات","مدرسة المستقبل الرسمية","أخرى"]` | Parsed as JSON array first; if not JSON, split by commas and trimmed. Always include `"أخرى"` if custom school input is desired. |

### Injection Mechanism in Vercel Deployment

1. Vercel executes `npm run build` (`node scripts/build.mjs`) as defined in `vercel.json`.
2. `scripts/build.mjs` inspects `process.env` for the five variables above.
3. If at least one variable is defined, `scripts/build.mjs` injects:
   ```html
   <script>window.ENV={"FORM_ENDPOINT":"...","SITE_NAME":"..."};</script>
   <script type="module" src="./js/main.js"></script>
   ```
   into `dist/index.html` with `<` escaped as `\u003c`.
4. When `js/main.js` executes, `getEnv()` merges `window.ENV` over `DEFAULT_ENV` before initializing the UI and API layers.

---

## 5. Google Forms / Google Apps Script Integration Guide

### Option A — Google Apps Script Web App (Recommended)

Google Apps Script writes directly into a Google Sheet and returns standard HTTP `200 OK` responses without requiring opaque `no-cors` workarounds.

1. Create a **Google Sheet** and add the header row in Row 1:
   `Timestamp | Stage | Full Name | Grade | Education Type | Student Phone | Parent Phone | School`
2. Open **Extensions -> Apps Script** and paste:
   ```javascript
   function doPost(e) {
     const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
     const p = e.parameter || {};
     sheet.appendRow([
       new Date(),
       p["entry.111"] || "",
       p["entry.222"] || "",
       p["entry.333"] || "",
       p["entry.444"] || "",
       "'" + (p["entry.555"] || ""),
       "'" + (p["entry.666"] || ""),
       p["entry.777"] || ""
     ]);
     return ContentService
       .createTextOutput(JSON.stringify({ status: "ok" }))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```
   *(Prefixing phone numbers with `'` preserves the leading `0` in Google Sheets.)*
3. Click **Deploy -> New deployment -> Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Copy the resulting `https://script.google.com/macros/s/.../exec` URL and set it as `FORM_ENDPOINT` in Vercel (or `js/config.js` for local testing).

### Option B — Google Forms (`formResponse`)

1. Create a Google Form with short-answer/choice fields corresponding to: `stage`, `name`, `grade`, `eduType`, `studentPhone`, `parentPhone`, and `school`.
2. Open the three-dot menu -> **Get pre-filled link**, fill placeholder values, and click **Get link**.
3. Extract the `entry.XXXXXXXXX` query parameter keys from the generated URL.
4. Set `FORM_FIELDS_MAP` to match those extracted keys, and set `FORM_ENDPOINT` to the form's submission URL ending in `/formResponse` (replacing `/viewform`).
5. `js/api.js` automatically detects `/formResponse` via `isGoogleFormsEndpoint()` and dispatches the `URLSearchParams` POST with `mode: "no-cors"`.

---

## 6. Local Development, Build & Verification Checklist

### 6.1 Commands

```bash
# Run local development server (required for ES Modules & Service Worker testing)
npm run dev
# -> Opens at http://localhost:3000

# Build static production bundle into dist/
npm run build

# Test build with custom environment variables
FORM_ENDPOINT="https://script.google.com/macros/s/DEMO/exec" \
SITE_NAME="أكاديمية مستر إسلام - ICT" \
SCHOOLS='["مدرسة السلام الابتدائية","أخرى"]' \
node scripts/build.mjs
```

### 6.2 Manual QA Test Scenarios

| Scenario | Expected Result |
| --- | --- |
| **Screen 1 Stage Selection** | Clicking any of the 5 grade cards selects that grade in `<select>`, updates the active chip, transitions to Screen 2, scrolls to top, and focuses the Screen 2 `<h2>`. |
| **Back Navigation** | Clicking `تغيير المرحلة` returns to Screen 1, updates Stepper to Step 1, and focuses the Screen 1 `<h2>`. |
| **Arabic Name Validation** | Rejects Latin letters (`Ahmed Ali Hassan`), digits, < 3 words (`أحمد محمد`), or 1-letter words (`أحمد م علي`). Accepts `أحمد محمد علي` and `مريم علاء الدين حمزة` after trimming extra spaces. |
| **Arabic-Indic Phone Normalization** | Typing `٠١٠ ١٢٣٤-٥٦٧٨` normalizes to `01012345678` on blur and passes `/^01[0125]\d{8}$/`. Rejects `01312345678` or 10-digit numbers. |
| **Identical Student & Parent Phone** | Entering the same valid Egyptian mobile number for both student and parent passes validation. |
| **Conditional "أخرى" School Field** | Selecting `أخرى` reveals `#group-other-school` as `required` (minimum 3 chars) and disables submit until filled. Switching to another school hides it, clears its value/error, and restores validity. |
| **Smart Validation Timing** | Untouched fields show no error until `blur`. Once errored, fixing characters clears the error immediately on `input`. Submit button remains `disabled` until all active fields pass. |
| **Offline Submission Guard** | With browser DevTools set to **Offline**, submitting shows an Arabic error Toast immediately without losing entered form data. |
| **Keyboard-Only Navigation** | Tab reaches `.skip-link`, all 5 stage buttons, all form fields, radio options (arrow keys), and action buttons with clear `:focus-visible` rings. |
| **Success & Reset Flow** | Successful submit moves to Screen 3 displaying student name + grade + WhatsApp CTA (`target="_blank"`). Clicking `تسجيل طالب آخر` resets all state/inputs and returns to Screen 1. |

### 6.3 Automated Verification Status

- [x] Repository wiped cleanly (preserving `.git`) and rebuilt with the exact 20-file modular structure.
- [x] Zero syntax errors across HTML, CSS, ES Modules (`js/*.js`), `sw.js`, `scripts/build.mjs`, JSON (`manifest.json`, `vercel.json`, `package.json`), and YAML (`.github/workflows/deploy.yml`).
- [x] Zero `var` keywords and zero `console.log` statements across all frontend JS files (`js/*.js` and `sw.js`).
- [x] Total uncompressed frontend app payload (`index.html` + `css/*.css` + `js/*.js`) verified strictly under `80 KB`.
- [x] Pure unit tests verified for `validators.js` (Arabic names, Arabic-Indic/Persian numerals, dashes/spaces, matching phones, conditional `"أخرى"` school) and `state.js` (allowed and disallowed finite state machine transitions).
- [x] `node scripts/build.mjs` executed and verified with injected Vercel environment variables, confirming `dist/` structure and inline `window.ENV` script generation; temporary `dist/` cleaned up afterward (and covered by `.gitignore`).
