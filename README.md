# MoneyLens

A fast, private, mobile-first money observer & expense tracker designed for iPhone. Install it straight to your Home Screen from Safari for full-screen, offline-ready daily tracking.

## Features

- **Overview** — monthly spending hero card, budget ring, net balance, daily safe-to-spend allowance, interactive SVG spending donut chart, and recent entries
- **Quick Add & Activity** — slide-up entry sheet with currency-scaled quick-add chips, custom icons, payment methods (`UPI`, `Card`, `Cash`, `Bank`), live search, date grouping, and delete with Undo
- **Monthly Budgets** — overall spending cap plus per-category limits with pacing status
- **Split Bills** — equal or custom split with tax/tip %, simplified settlement summary, one-tap copy for chat, *Log my share as expense*, and saved split history
- **Private & Local-First** — all data stays on the device (`localStorage`), with CSV export, JSON backup/restore, and `₹ INR` default (switchable to USD, EUR, GBP, AED, SGD, AUD, JPY)
- **Light & Dark Mode** — automatic system matching or manual override

## Install on iPhone

1. Open your deployed HTTPS URL in **Safari**.
2. Tap **Share** → **Add to Home Screen**.
3. Tap **Add**.

## Deploy

### Vercel
Import this repository in Vercel. [vercel.json](vercel.json) configures `outputDirectory: "public"`, PWA service-worker headers, and SPA routing automatically.

### Netlify
Import this repository in Netlify. [netlify.toml](netlify.toml) sets `publish = "public"`, cache headers, and SPA redirects automatically.

### Local preview
```bash
npm start
```
Runs at `http://localhost:8080` with zero external dependencies.
