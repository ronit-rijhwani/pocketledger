# MoneyLens — Option A (Crisp iOS Native) Redesign

## Intent
Replace the initial AI-styled chrome with a restrained, native iOS aesthetic (Apple Wallet feel), add a memorable notes-into-wallet launch splash screen, eliminate the confusing `299%` ratio caused by refunds acting as income without a budget, and remove sample data options.

## Decisions
- **Direction:** Option A — Crisp iOS Native (true-black `#000000` / `#1C1C1E` dark mode, `#F2F2F7` / `#FFFFFF` light mode, zero radial glow blobs or gradient hero cards).
- **Splash screen:** Animated inline SVG of 3 currency notes (`₹100`, `₹200`, `₹500` — localized for active currency) arcing and tucking into a stitched leather wallet with soft bounce & clasp pop (~1.8s, tap anywhere to skip, respects `prefers-reduced-motion`). Paired with static iOS `apple-touch-startup-image` assets for dark/light cold launch.
- **299% / Refund fix:** Refunds (`category === 'refund'`) offset gross monthly spending instead of counting toward income (`Net spent = Gross spent − Refunds`). Without a budget set, Home shows a calm **Set a monthly budget** button — never a percentage alarm.
- **Navigation:** 5-slot bottom tab bar (`Home`, `Activity`, **`+`**, `Split`, `More`). Floating FAB removed so amounts are never obscured. **Budgets** opens from Home's budget strip/CTA (with back link and `#budgets` hash support).
- **Spending breakdown:** Slim horizontal stacked proportion bar with crisp legend rows instead of the bulky rainbow donut chart.
- **Sample data:** Removed from Home empty state, More settings, and `app.js`.
- **Service Worker:** Cache bumped to `moneylens-v2` so installed iPhones update cleanly.

## Verification
- JS syntax checks + local HTTP 200 smoke test across assets and splash images.
- Push to `main` on `ronit-rijhwani/pocketledger` (auto-deploys to `https://moneylens-woad.vercel.app/`).
- Browser verification on live Vercel URL across desktop and `390×844` mobile viewports, confirming splash dismiss, zero console errors, no sample data buttons, clean refund netting, and tab bar navigation.
