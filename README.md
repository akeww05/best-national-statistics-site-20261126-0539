# best-national-statistics-site-20261126-0539

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/akeww05/best-national-statistics-site-20261126-0539/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/akeww05/best-national-statistics-site-20261126-0539/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

**NusaStat — Indonesia in Numbers.** An original national statistics site for Indonesia that runs offline from static files: population, economy, prices, employment, poverty and all 38 provinces, with the source and year on every figure. Headline figures: 281.6 million people in 2024 (BPS), GDP US$1,396 billion growing 5.03% (BPS, 2024), CPI inflation 1.57% in December 2024 (BPS), open unemployment 4.85% in August 2025 (BPS Sakernas), poverty 8.25% in September 2025 (BPS).

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## What it does

- Eight pages on hash routes — Overview, Population, Economy, Prices & Inflation, Employment, Poverty & Welfare, Regions, Sources — every one reached from the top navigation.
- Working controls: an indicator search on the Overview, year-range toggles (2015–2024 / 2020–2024) on the GDP growth and CPI charts, and a province table with click-to-sort columns, text search and an island-group filter.
- Hand-drawn SVG charts (no libraries, no network): bar, line, grouped-bar, horizontal-bar and donut charts, all built from the figures in `app/data.js`.
- Responsive layout that works at phone width; system fonts only; nothing fetched from another origin.

## Files

- `app/index.html` — page shell and navigation
- `app/style.css` — the site's own teal/amber identity
- `app/data.js` — every figure with its source and year
- `app/charts.js` — SVG chart builders
- `app/views.js` — hash routing and page renderers
- `app/main.js` — boot
- `main.ts` — hands the site in (copies `app/` and `screenshots/`, writes `dossier.json`)
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged

## Check it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# run it twice into out2 and compare — both runs must write identical bytes
mkdir -p out2 && MAKEFUN_OUTPUT_DIR=out2 node main.ts && diff -r out out2
```

## Sources

BPS — Statistics Indonesia (population, GDP, CPI, Sakernas labour survey, poverty, HDI), IMF World Economic Outlook (GDP per person, 2025 growth estimate), World Bank World Development Indicators (density, life expectancy), Bank Indonesia (exchange rate, inflation target). Full list and method on the site's Sources page.

---

<sub>Entered on [make.fun](https://make.fun/?ref=npqdtzjs&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
