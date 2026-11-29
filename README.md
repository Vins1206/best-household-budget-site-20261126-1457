# Dompet Keluarga — Household Budget Site

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/Vins1206/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/Vins1206/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

**Dompet Keluarga** is a household budget site for an Indonesian family (Keluarga Prasetyo, Jakarta), built for the make.fun bounty [Make the best household budget site](https://make.fun/bounty/best-household-budget-site-20261126-1457). It runs entirely from static files — no build step, no network request, no account. All figures are realistic rupiah amounts, pre-filled for November 2026, and every control works.

## What it does

- **Dasbor** — monthly income vs spending (Rp 12.500.000 in, Rp 7.135.000 out, Rp 5.365.000 left), a financial-health score (0–100, from savings rate, budget discipline and the needs ratio), an over-budget alert strip, a donut chart of spending per category, budget progress bars, recent transactions, and the nearest savings goal.
- **Transaksi** — full transaction list for the month, with add / edit / delete, a live search box, a category filter, and a one-click CSV download of the month. Income and expenses, per category, saved in the browser (localStorage).
- **Anggaran** — a monthly spending limit per category with progress bars and over-budget warnings (every limit editable), plus the recurring-bills tracker: six monthly bills with due days (SPP, listrik, internet, PDAM, les, pulsa) that the family ticks off as paid.
- **Tabungan** — savings goals (Dana Darurat, Liburan Keluarga, DP Motor) with progress, add-to-savings contributions, a projected completion month per goal at Rp 500 rb/month, and a form to create a new goal.
- **Laporan** — a 6-month income-vs-spending bar chart (pure SVG), a per-category breakdown table, a 50/30/20 needs/wants/savings check against the classic budgeting rule, a per-family-member spending breakdown (Ayah / Ibu / Anak / Bersama, summed from the member field on every transaction), three practical notes for the family, and a print button for the report.
- **Kalkulator** — three live calculators with realistic pre-filled examples: an installment (cicilan) calculator with effective-interest math, an emergency-fund calculator (target = 3–12× monthly essentials, pre-filled from the family's real needs spending and current Dana Darurat), and a savings-goal calculator (target + timeframe → monthly deposit needed).
- A **dark mode** toggle in the header (persisted), a month picker (October/November 2026), and full add / edit / delete on every transaction — including which family member it belongs to.
- **Bulan picker** — switch between October and November 2026; figures update everywhere.

## How to run

Serve `app/` with any static server, or:

```sh
node serve.ts
# open http://localhost:8080
```

Then open `app/index.html` in desktop Chrome or on a phone. Data is stored only in the browser; the "Kembalikan data contoh" button restores the seed data.

## Layout

- `main.ts` — the entry program (Node 22, stdlib only): copies `app/` and `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-frontend.ts`.
- `app/` — the site: `index.html`, `style.css`, `main.js` (routing + views + controls), `data.js` (seed data + storage), `format.js` (rupiah/date helpers), `charts.js` (pure-SVG donut + bar charts).
- `screenshots/` — real renders of the site taken in headless Chrome in this session.
- `vendor/makefun-frontend.ts` — the kit's copy, unchanged.

## License

MIT — see [LICENSE](LICENSE).
