# পেস্টিসাইডনেক্সট — PesticideNext

> **পরের স্প্রে, আর ভুল হবে না।**
> *The next spray, without the mistake.*

A bilingual (Bangla / English) Progressive Web App that helps farmers, dealers, and field officers in Bangladesh choose the right pesticide, dose it correctly, and rotate modes of action to prevent resistance.

**Live:** [agrichem-guide.vercel.app](https://agrichem-guide.vercel.app/) (Vercel) · **Preview:** [agrichem-guide.vercel.app](https://agrichem-guide.vercel.app/)

**Repo map:** [INDEX.md](INDEX.md) · **History:** [CHANGELOG.md](CHANGELOG.md) · **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md) · **License:** [MIT](LICENSE)

---

## ✨ Key Features

- **Pesticide Database** — latest DAE-registered products (9,641 formulations including Public Health; 9,611 after dedupe in the merged in-app catalogue), merged with the 5,485-row AgriChem/MoA PTAC master (trade names and combination actives filled from that base) and refreshed with the live pesticide-search API snapshot (86th & 87th PTAC gazettes + MoA mapping audit). Grouped by category section headers (color-coded by IRAC red / FRAC golden / HRAC green) with live counts of ingredients, brands, and MoA groups per category (`src/components/DatabaseView.tsx`).
- 🛰️ **Official PPW Live Search** — in-app live search proxy to `ppw.krishi.gov.bd/pesticide-search` (the official Plant Protection Wing JSON API). Search by brand, keyword, or registration number; results render natively inside the app, so users can verify any product against the live government database without leaving PesticideNext. The official site sends `X-Frame-Options: SAMEORIGIN`, so we proxy the JSON API through our backend (`server.ts → /api/ppw/search`) instead of iframing it (`src/components/DatabaseView.tsx → PpwLiveSearchPanel`).
- 📥 **Latest Database Downloads** — the app now ships 4 downloadable artifacts in `/public/downloads/` that are served from the same origin and precached by the service worker for offline use:
  - `pesticide_database_latest.xlsx` — multi-sheet XLSX (Latest Database, MoA Audit, MoA Rotation Reference, MoA Mapping Enriched, Summary)
  - `pesticide_database_latest.pdf` — printable alphabetical PDF reference (landscape A4, sectioned by Pesticides / Biopesticides / Public Health)
  - `pesticide_database_latest.csv` — flat CSV (8,935 rows × 20 cols)
  - `moa_rotation_quick_reference.csv` — 72 MoA group rotation reference
  Download buttons are surfaced on the home tab (`src/components/HomeView.tsx`) and linked from the database tab.
- 🧮 **Knapsack Sprayer Tank Calculator** — computes the correct amount of product and water per tank from label doses (g/ha, g/L, ml/L etc.) ([`src/utils/calculator.ts`](src/utils/calculator.ts), [`DosageCalculatorModal.tsx`](src/components/DosageCalculatorModal.tsx)).
- 🔄 **MoA Rotation Planner** — IRAC / FRAC / HRAC mode-of-action classification with a multi-step rotation sequence builder that flags back-to-back same-group applications as conflicts ([`src/data/moaData.ts`](src/data/moaData.ts), [`RotationPlanner.tsx`](src/components/RotationPlanner.tsx), [`NextSprayGuide.tsx`](src/components/NextSprayGuide.tsx)).
- 🛡️ **Safety & PPE Checklists** — interactive 10-point pre-spray / during-spray / post-spray checklist with progress bar, WHO toxicity band cards (red / yellow / blue / green), and emergency first-aid protocols including specific antidotes ([`SafetyView.tsx`](src/components/SafetyView.tsx)).
- 📖 **Field Guidebook** — 5 chapters: crop schedules (PDF export), sprayer calibration, resistance science, W.A.L.E.S. tank-mix simulator, and PHI / food-safety compliance ([`Guidebook.tsx`](src/components/Guidebook.tsx)).
- 📄 **PDF Export** — generate crop guides and single-product safety sheets as PDF via jsPDF ([`src/utils/pdfExport.ts`](src/utils/pdfExport.ts)).
- 🔔 **Regulatory & Seasonal Alerts** — push-notification center for bans, restrictions, and pest-outbreak warnings from the Department of Agricultural Extension, with a custom-alert composer ([`NotificationCenter.tsx`](src/components/NotificationCenter.tsx), [`src/data/regulatoryAlertsData.ts`](src/data/regulatoryAlertsData.ts), [`src/utils/notifications.ts`](src/utils/notifications.ts)).
- 📱 **PWA & Offline Support** — installable, service-worker cached (Workbox with `cacheId: 'pn-v5'`), with an offline indicator, dynamic apple-touch icons per tab, and a one-shot cache-cleanup hook that purges stale precaches from previous builds ([`vite.config.ts`](vite.config.ts), [`src/utils/cleanupCaches.ts`](src/utils/cleanupCaches.ts)).
- 🌐 **Bangla / English i18n** — full language switching via context; Bengali numerals, crop/pest/dosage translations, and a Hind Siliguri + IBM Plex Mono typography stack ([`src/context/LanguageContext.tsx`](src/context/LanguageContext.tsx), [`src/utils/i18n.ts`](src/utils/i18n.ts)).
- 👥 **Live Visitor Counter** — total / unique / active-user tracking backed by the Express server.
- 🔗 **Social Sharing with correct OG previews** — the server rewrites an `OG_IMAGE_ORIGIN` placeholder per request so WhatsApp / Facebook / Telegram / X / LinkedIn crawlers always see absolute image URLs matching the deployed domain.
- 🛡️ **Specialist Search** — regulator/agronomist query tool over the 5,485-row enriched AgriChem/MoA PTAC master database. Filter by Policy Risk Tier (GREEN/AMBER/RED), WHO/FAO HHP status, EU regulatory status, Bangladesh policy action, MoA scheme, formulation code, and full-text search across common name / trade name / registration no / active ingredient. One-click CSV export of the filtered result set ([`SpecialistSearchView.tsx`](src/components/SpecialistSearchView.tsx), [`policyEnrichmentData.ts`](src/data/policyEnrichmentData.ts)).

## 🎨 Design language

The app uses a "pain-point editorial" design language across all tabs:

- **Bangladesh official palette:** bottle green `#006a4e`, flag red `#f42a41`, golden accent `#e3b341`, paper background `#f5f8f5` with a subtle SVG grain texture.
- **Typography:** Hind Siliguri display headlines (Bengali + Latin), IBM Plex Mono micro-labels, Inter / system-ui fallback.
- **Card family:** white cards with 3px scheme-toned top borders (red for IRAC-leaning insecticides, golden for FRAC-leaning fungicides, green for HRAC-leaning herbicides), hover-lift, dark-green panels with golden offset shadow for the "logic" sections.
- **Mobile-first:** every tab uses a `.pn-head` collapse pattern (eyebrow + headline stay, lede + trust bullets hide behind a toggle on small screens, expand automatically on md+). Desktop gets an additional sticker card with live counts.
- Shared design tokens live in [`src/components/pn-tokens.css`](src/components/pn-tokens.css) so every tab speaks the same visual dialect.

## 🛠 Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 19, TypeScript, Vite 6, Tailwind CSS 4, Framer Motion (`motion`), lucide-react icons |
| Backend    | Express (dev: Vite middleware mode; prod: static `dist/` + SPA fallback), `tsx` runner |
| PWA        | `vite-plugin-pwa` (Workbox service worker, `cacheId: 'pn-v5'`, auto-update + cleanup) |
| PDF        | `jspdf` + `jspdf-autotable` |
| Analytics  | `@vercel/analytics` |
| Data prep  | Python 3 (CSV → TypeScript codegen), Bun/TypeScript audit script |

## 📁 Project Structure

```
├── server.ts               # Express server: visitor API, Vite dev middleware, prod static + OG rewriting
├── index.html              # App shell with SEO/OG/Twitter meta tags (canonical = agrichem-guide.vercel.app)
├── vite.config.ts          # Vite + PWA config (cacheId: 'pn-v5', skipWaiting, cleanupOutdatedCaches)
├── metadata.json           # AI Studio app metadata (name = tagline)
├── data_raw/               # Source CSVs (DAE pesticide registers, product lists, policy enrichment sidecar)
│   ├── all_pesticides.csv                       # 9,353-row DAE register (13 cols) — updated with 86th/87th PTAC live DB
│   └── pesticide_policy_enrichment.csv          # 9,459-row policy/HHP/MoA sidecar (16 cols) — updated with MoA audit
├── public/downloads/      # Latest downloadable artifacts (served from same origin, precached by SW)
│   ├── pesticide_database_latest.xlsx           # 5-sheet XLSX (Latest DB + MoA Audit + MoA Rotation + MoA Enriched + Summary)
│   ├── pesticide_database_latest.pdf            # Printable alphabetical PDF reference (landscape A4)
│   ├── pesticide_database_latest.csv            # Flat CSV (9,641 rows × 22 cols)
│   └── moa_rotation_quick_reference.csv          # 72 MoA group rotation reference
├── scripts/
│   ├── regenerate_all_pesticides.py             # data_raw/all_pesticides.csv → src/data/all_pesticides.ts
│   ├── generate_policy_enrichment.py            # data_raw/pesticide_policy_enrichment.csv → src/data/policyEnrichmentData.ts
│   └── audit_data.ts                            # Verifies merged catalogue counts (run with bun)
├── public/                 # Single OG image (og-image.png — 1200×630 PNG), favicon set, PWA manifest, partner logos
│   └── icons/              # PWA icons (192/512), apple-touch-default — only files referenced by vite.config.ts
└── src/
    ├── App.tsx             # Root component, hash routing, visitor pings, footer with tagline
    ├── main.tsx            # Boot: storage migration + PWA cache cleanup, then React mount
    ├── components/          # Views & UI — DatabaseView, RotationPlanner, SafetyView, Guidebook, NotificationCenter
    │   └── pn-tokens.css   # Shared design tokens (Bangladesh palette, paper grain, card/chip/button families)
    ├── context/            # LanguageContext (bn/en)
    ├── data/               # Generated & curated pesticide datasets, MoA data, alerts
    ├── hooks/               # useOnlineStatus, usePWAInstall
    ├── types/              # Shared TypeScript types
    └── utils/
        ├── i18n.ts              # Bangla/English UI translations (app_tagline = "পরের স্প্রে, আর ভুল হবে না।")
        ├── migrateStorage.ts   # One-time localStorage migration: agrichem_* → pesticidenext_*
        ├── cleanupCaches.ts    # One-shot PWA cache purge for stale precaches
        ├── calculator.ts       # Knapsack tank-mix math
        ├── pdfExport.ts        # Crop guides + single-product safety sheets as PDF
        ├── notifications.ts   # Browser push notification helpers
        └── bnAgri.ts           # Bengali transliteration tables for crops / pests / toxicity / dosage / notes
```

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ (Bun also works)
- Python 3 (only needed to regenerate data files)

### Install & run (development)

```bash
npm install          # or: bun install
cp .env.example .env # fill in values if you use them locally
npm run dev          # starts Express + Vite on http://localhost:3000
```

In development, `server.ts` runs Vite in middleware mode, so hot reload works while the `/api/visitors/*` endpoints are available from the same origin.

### Build & run (production)

```bash
npm run build   # Vite bundle → dist/ + esbuild server → dist/server.cjs
npm start       # node dist/server.cjs (serves dist/ with SPA fallback & OG rewriting)
```

Set `NODE_ENV=production` before `npm start`. The server listens on port **3000** at `0.0.0.0`.

### Other scripts

```bash
npm run lint     # tsc --noEmit type check
npm run preview  # vite preview
npm run clean    # remove dist/ and server.js
```

## ⚙️ Environment Variables

**None required.** This is a fully offline PWA — no API keys, no server-side AI,
no external secrets. The optional Express server (`server.ts`) only provides a
lightweight visitor counter at `/api/visitors/*` and is not required for the
app to function. On static hosts the counter simply stays at zero.

One **optional** build-time variable is supported:

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_FB_MESSENGER_APP_ID` | `291494419162` | Meta app id used by the Share modal's Messenger button. The `/dialog/send` endpoint only accepts app ids whose registered website domain matches the deployment host — set this in `.env.local` when deploying to a new domain. |


## 🧪 Data Pipeline

The pesticide catalogue is generated from raw CSV registers in [`data_raw/`](data_raw):

```bash
python3 scripts/regenerate_all_pesticides.py   # regenerates src/data/all_pesticides.ts
python3 scripts/generate_policy_enrichment.py  # regenerates src/data/policyEnrichmentData.ts (5,485-row policy/HHP sidecar)
bun run scripts/audit_data.ts                  # audits merged catalogue counts by type/source
```

To rebuild the entire latest database + downloadable artifacts (XLSX/PDF/CSV) from the live PPW API + 86th/87th PTAC gazettes + MoA mapping audit:

```bash
python3 scripts/build_latest_database.py     # builds data_raw CSVs + public/downloads/ artifacts
python3 scripts/integrate_canonical_registry.py  # folds the canonical MoA layer into the register
python3 scripts/regenerate_data_modules.py   # regenerates src/data/all_pesticides.ts + policyEnrichmentData.ts
python3 scripts/generate_runtime_json.py     # regenerates public/downloads/pesticide_database.json
```

Both scripts are idempotent and safe to re-run on every PTAC update.

### Canonical MoA layer

`data_raw/moa_overlay.csv` is the single source of truth for how a product's
mode-of-action code was arrived at. It carries the canonical code, **every**
code for a mixture product, a confidence tier and the provenance:

| Provenance | Meaning |
|---|---|
| `recorded` | the register names the active ingredient — high confidence |
| `inferred` | recovered from the brand's declared formulation strength (e.g. `Sundari 72WP` → 64 % + 8 %) — medium confidence |
| `corrected` | the stored code contradicted the authoritative classification (e.g. fipronil filed under IRAC 3A) |

`scripts/integrate_canonical_registry.py` applies the overlay to
`data_raw/all_pesticides.csv` and writes `data_raw/moa_overlay_audit.csv` —
every row that changed and why. It also folds the four notations the register
used into one:

* compound codes packed into a single cell (`IRAC 1A / IRAC 6`) → split into
  separate bridge links
* HRAC in the modern numeric namespace (`HRAC 15`) → legacy letter (`HRAC K3`)
* FRAC multi-site groups zero-padded (`FRAC M03`) → `FRAC M3`
* registrations the register did not have yet → appended

Without this, the rotation engine groups by exact code string and misses
products that plainly belong to the group the user asked for. `src/utils/moaUtils.ts`
is the TypeScript counterpart — one place that knows how MoA codes are written,
used by both the search engine and the UI.

Run `npm run integrate:registry:check` to preview the changes without writing.

`src/data/loadDatabase.ts` merges the generated dataset with curated data at load time; all views read through it so displayed counts stay consistent.

## 🌐 Deployment & Domains

| Role | Domain | Notes |
|------|--------|-------|
| **Primary (canonical)** | `agrichem-guide.vercel.app` | Served by Vercel (`vercel.json` alias). Point DNS CNAME to `cname.vercel-dns.com`. |
| **Preview fallback** | `agrichem-guide.vercel.app` | Vercel preview deploy. |
| **GitHub Pages** | `moniruzjaman.github.io/AgriChem-Guide-Pest-Control-Database` | Built by `.github/workflows/deploy.yml`. Custom-domain CNAME is stripped so Pages does not claim `agrichem-guide.vercel.app`. |
| **Local dev** | `localhost:3000` | `tsx server.ts` — Vite middleware mode. |

### Managed/runtime integration notes

- `public/manus-routes.json` declares every hash-routed product surface for crawlers and managed previews.
- `app.config.ts` points project metadata at the live PesticideNext icon so the managed project and the public app use the same brand asset.
- The weather intelligence view is lazy-loaded and the Express server honors `PORT`, keeping the initial shell lighter and making the existing server portable across hosts without adding a new runtime service or polling loop.

### How OG URL rewriting works

`index.html` is built with `https://agrichem-guide.vercel.app` as the placeholder origin in every OG / Twitter / canonical tag. At runtime in production mode, `server.ts` reads `X-Forwarded-Proto` and `X-Forwarded-Host` (or falls back to `req.protocol` + `req.headers.host`) to compute the actual origin the request was served from, then string-replaces `https://agrichem-guide.vercel.app` with that origin before responding.

This means:
- Crawlers fetching `agrichem-guide.vercel.app/...` see `agrichem-guide.vercel.app` URLs (correct).
- Crawlers fetching `agrichem-guide.vercel.app/...` see `agrichem-guide.vercel.app` URLs (correct for that preview).
- Crawlers fetching `localhost:3000` see `http://localhost:3000` URLs (correct for local debugging).

### PWA cache invalidation

Returning users get the new build automatically because:
1. The service worker is registered with `registerType: 'autoUpdate'` + `skipWaiting: true` + `clientsClaim: true` — the new SW takes over immediately on the next navigation.
2. The Workbox `cacheId` is `'pn-v5'`. When bumped on a breaking release, the new SW populates a fresh `pn-v5-precache-v2` cache while the old cache becomes orphaned.
3. `src/utils/cleanupCaches.ts` runs on every boot and deletes any cache whose name doesn't start with `pn-v5`, reclaiming disk space.
4. `cleanupOutdatedCaches: true` in the Workbox config also cleans up caches with the Workbox-recognized outdated format.

To force a fresh cache on the next breaking release, bump the `cacheId` string in `vite.config.ts` (e.g. `pn-v5` → `pn-v6`).

## 🤝 Partners

Data curated with reference to the Plant Protection Act (PTAC) registers and the Plant Detective programme (logos in [`public/`](public)).

## ⚠️ Disclaimer

PesticideNext is an informational aid. Always follow the product label and Department of Agricultural Extension (DAE) regulations; consult a licensed agronomist or your local Sub-Assistant Agriculture Officer before applying any chemical. Every tab in the app ends with an official-source + verify-with-local-DAE-officer disclaimer banner.

## 📝 License

Code and documentation are released under the **MIT License** — see [LICENSE](LICENSE). The DAE/PTAC registers and the IRAC / FRAC / HRAC classifications that the app repackages belong to their respective publishers and are not relicensed by the MIT grant (see the data attribution notice in [LICENSE](LICENSE)).

PesticideNext is an informational aid, not a substitute for the label: always follow the product label and Department of Agricultural Extension (DAE) regulations, and consult a licensed agronomist or your local Sub-Assistant Agriculture Officer before applying any chemical.

## 🧭 Repository map & contributing

- [INDEX.md](INDEX.md) — a complete map of every directory and file, and where to make common changes.
- [CHANGELOG.md](CHANGELOG.md) — release history.
- [CONTRIBUTING.md](CONTRIBUTING.md) — ground rules (especially for data corrections), dev setup and the pre-PR checklist.
- [SECURITY.md](SECURITY.md) — how to report safety-critical data errors or vulnerabilities.
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) — community standards.

## 🗂️ Table of Contents

1. [Key Features](#-key-features)
2. [Design language](#-design-language)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Getting Started](#-getting-started)
6. [Environment Variables](#%EF%B8%8F-environment-variables)
7. [Data Pipeline](#-data-pipeline)
8. [Canonical MoA layer](#canonical-moa-layer)
9. [Deployment & Domains](#-deployment--domains)
10. [How OG URL rewriting works](#how-og-url-rewriting-works)
11. [PWA cache invalidation](#pwa-cache-invalidation)
12. [Partners](#-partners)
13. [Disclaimer](#%EF%B8%8F-disclaimer)
14. [License](#%EF%B8%8F-license)
15. [Repository map & contributing](#%EF%B8%8F-repository-map--contributing)
