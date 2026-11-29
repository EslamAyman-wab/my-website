# gvara.site — Student Registration Portal (أكاديمية مستر إسلام - ICT)

A fast, zero-dependency, accessible Arabic (RTL) Progressive Web App (PWA) built with semantic HTML5, modular CSS3, and native ES2022+ modules for Egyptian primary and preparatory ICT students.

## Project Structure

```text
/
├── index.html                  # Semantic Arabic RTL entry point
├── css/
│   ├── tokens.css              # Design tokens (colors, spacing, typography, shadows)
│   ├── base.css                # Reset, RTL rules, accessibility utilities, reduced-motion
│   ├── layout.css              # Mobile-first layout, header, stepper, panels, footer
│   └── components.css          # Stage cards, form fields, radio group, spinner, toast, success card
├── js/
│   ├── config.js               # Default window.ENV configuration & grade metadata
│   ├── state.js                # Finite state machine (STAGE_SELECT -> FORM_INPUT -> SUBMITTING -> SUCCESS)
│   ├── validators.js           # Pure normalization & validation rules (Arabic name, Egyptian phone)
│   ├── api.js                  # URLSearchParams submission with offline check & 15s AbortController timeout
│   ├── ui.js                   # DOM renderer, focus management, stepper, inline errors, Toast notifications
│   └── main.js                 # Entry point, smart validation wiring, safe Service Worker registration
├── scripts/
│   └── build.mjs               # Zero-dependency Node.js build & Vercel ENV injection script
├── manifest.json               # Arabic RTL PWA manifest
├── sw.js                       # Cache-First Service Worker (bypasses POST & external API requests)
├── vercel.json                 # Vercel headers (CSP, security, cache-control) & build config
├── package.json                # Dev server & build scripts (zero heavy dependencies)
├── .github/workflows/deploy.yml# GitHub Actions CI/CD validation & Vercel production deployment
├── .gitignore                  # Ignored build/runtime artifacts
└── DOCUMENTATION.md            # Exhaustive file-by-file engineering documentation
```

## Local Development

Requires Node.js `>= 18.0.0`.

```bash
# Start local static server on http://localhost:3000
npm run dev

# Build production output into dist/
npm run build
```

## Environment Variables (Vercel / CI)

Set these variables in **Vercel Project Settings -> Environment Variables** (or GitHub Repository Secrets for CI/CD):

| Variable | Description |
| --- | --- |
| `FORM_ENDPOINT` | Google Apps Script Web App `/exec` URL or Google Forms `/formResponse` URL |
| `FORM_FIELDS_MAP` | JSON object mapping internal keys (`stage`, `name`, `grade`, `eduType`, `studentPhone`, `parentPhone`, `school`) to endpoint field IDs |
| `SITE_NAME` | Academy title rendered in header, footer, and `<title>` |
| `WHATSAPP_COMMUNITY_URL` | WhatsApp channel/community invite URL shown on the confirmation screen |
| `SCHOOLS` | JSON array (e.g. `["مدرسة السلام","أخرى"]`) or comma-separated list of schools |

For automated GitHub Actions deployment, also configure `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID`.

## Full Engineering Documentation

See [DOCUMENTATION.md](./DOCUMENTATION.md) for the complete file-by-file architecture reference, validation specification, Google Apps Script / Google Forms setup guide, and QA verification checklist.
