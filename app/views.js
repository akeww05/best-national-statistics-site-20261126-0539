// Views — hash routing and one renderer per page.
// All pages are rendered from NUSA (data.js) and Charts (charts.js).
// Controls that exist on a page always work: sort, search, filters,
// year toggles. Nothing on a page is a placeholder.

const fmt = {
  millions: (v) => v.toFixed(1),
  pct: (v) => v.toFixed(2) + '%',
  pct1: (v) => v.toFixed(1) + '%',
  int: (v) => Math.round(v).toLocaleString('en-US'),
};

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Page-local state, kept while the visitor browses.
const state = {
  indicatorQuery: '',
  gdpRange: 'all',      // 'all' (2015–2024) or 'recent' (2020–2024)
  cpiRange: 'all',
  regionQuery: '',
  regionIsland: 'All islands',
  regionSortKey: 'pop',
  regionSortDir: -1,
};

function srcLine(source, year) {
  return `<span class="src">Source: ${esc(source)} · ${esc(year)}</span>`;
}

function indicatorCard(ind) {
  return `<article class="card" data-label="${esc(ind.label.toLowerCase())}">
    <div class="label">${esc(ind.label)}</div>
    <div class="value">${esc(ind.value)} <small>${esc(ind.unit)}</small></div>
    <div class="meta">${esc(ind.note)}</div>
    <div class="delta">${esc(ind.change)}</div>
    ${srcLine(ind.source, ind.year)}
  </article>`;
}

function islandTotals() {
  const sums = {};
  NUSA.provinces.forEach((p) => { sums[p.island] = (sums[p.island] || 0) + p.pop; });
  return Object.keys(sums).map((k) => ({ label: k, value: Math.round(sums[k] * 10) / 10 }))
    .sort((a, b) => b.value - a.value);
}

// ---------- Overview ----------
function viewOverview() {
  const q = state.indicatorQuery.trim().toLowerCase();
  const cards = NUSA.indicators.filter((i) => !q || (i.label + ' ' + i.note).toLowerCase().includes(q));
  const growth = NUSA.gdpGrowth.map((d) => ({ label: String(d.year), value: d.value }));
  const pop = NUSA.populationSeries.map((d) => ({ label: String(d.year), value: d.value }));
  return `
  <section class="pagehead">
    <p class="kicker">BPS · IMF · World Bank — figures to 28 November 2025</p>
    <h1>Indonesia in Numbers</h1>
    <p class="lede">One country, 281.6 million people, 38 provinces, 17,000 islands.
    This site gathers Indonesia's headline statistics — population, the economy,
    prices, jobs, poverty and the regions — with the source and year on every figure,
    so you can check anything you read here.</p>
  </section>
  <div class="controls">
    <label for="ind-search">Find an indicator</label>
    <input type="search" id="ind-search" placeholder="Try “unemployment”, “GDP”, “poverty”…"
      value="${esc(state.indicatorQuery)}" autocomplete="off">
    <span class="hint" id="ind-count">${cards.length} of ${NUSA.indicators.length} indicators</span>
  </div>
  <div class="cards" id="ind-cards">
    ${cards.length ? cards.map(indicatorCard).join('') : '<p class="noresults">No indicator matches that search. Try “GDP” or “poverty”.</p>'}
  </div>
  <div class="grid2">
    <section class="panel">
      <h3>Real GDP growth, % a year</h3>
      <div class="chart-wrap">${barChart(growth, { format: (v) => v.toFixed(2) + '%', yLabel: 'GDP growth, %' })}</div>
      <p class="figcap"><b>2024: 5.03%.</b> The 2020 dip (−2.07%) is the pandemic year.
      Growth has run at about 5% every year since 2022. ${srcLine('BPS', '2015–2024')}</p>
      <p><a href="#/economy">See the full economy page →</a></p>
    </section>
    <section class="panel">
      <h3>Population, millions</h3>
      <div class="chart-wrap">${lineChart(pop, { format: (v) => v.toFixed(0), yLabel: 'Population, millions' })}</div>
      <p class="figcap"><b>281.6 million in 2024</b>, up from 269.9 million at the 2020 census.
      ${srcLine('BPS Census 2010 & 2020; BPS estimates', '2010–2024')}</p>
      <p><a href="#/population">See the full population page →</a></p>
    </section>
  </div>
  <section class="panel">
    <h3>Where Indonesians live — by island group</h3>
    <div class="chart-wrap">${hbarChart(islandTotals(), { format: (v) => v.toFixed(1) + 'm' })}</div>
    <p class="figcap">More than half the country — 156.9 million people — lives on Java, an island
    smaller than the UK. Shares are computed from the provincial figures on the
    <a href="#/regions">Regions</a> page. ${srcLine('BPS provincial estimates', '2024')}</p>
  </section>
  <section class="panel">
    <h3>At a glance</h3>
    <dl class="facts">
      ${NUSA.facts.slice(0, 8).map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}<br><span class="src">Source: ${esc(f.source)}</span></dd></div>`).join('')}
    </dl>
    <p><a href="#/sources">All sources and method →</a></p>
  </section>`;
}

function bindOverview() {
  const input = document.getElementById('ind-search');
  if (!input) return;
  input.addEventListener('input', () => {
    state.indicatorQuery = input.value;
    const q = input.value.trim().toLowerCase();
    const cards = NUSA.indicators.filter((i) => !q || (i.label + ' ' + i.note).toLowerCase().includes(q));
    document.getElementById('ind-count').textContent = `${cards.length} of ${NUSA.indicators.length} indicators`;
    document.getElementById('ind-cards').innerHTML = cards.length
      ? cards.map(indicatorCard).join('')
      : '<p class="noresults">No indicator matches that search. Try “GDP” or “poverty”.</p>';
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.preventDefault(); });
}

// ---------- Population ----------
function viewPopulation() {
  const pop = NUSA.populationSeries.map((d) => ({ label: String(d.year), value: d.value }));
  const ageColors = [CHART.teal, CHART.amber, CHART.tealLight];
  const age = NUSA.ageGroups.map((a, i) => ({ label: a.group, value: a.share, color: ageColors[i] }));
  return `
  <section class="pagehead">
    <p class="kicker">People</p>
    <h1>Population</h1>
    <p class="lede">281.6 million people in 2024 — the world's fourth-largest population —
    spread across 38 provinces and more than 17,000 islands, and still growing
    by about 0.8% a year.</p>
  </section>
  <div class="cards">
    ${indicatorCard(NUSA.indicators[0])}
    <article class="card"><div class="label">Growth, 2023–2024</div>
      <div class="value">+0.8 <small>%</small></div>
      <div class="meta">About 3.0 million more people in a year.</div>
      ${srcLine('BPS', '2024')}</article>
    <article class="card"><div class="label">Density</div>
      <div class="value">149 <small>per km²</small></div>
      <div class="meta">National average; Java is far denser than Papua.</div>
      ${srcLine('World Bank', '2024')}</article>
    <article class="card"><div class="label">Median age</div>
      <div class="value">30.1 <small>years</small></div>
      <div class="meta">A young country: most Indonesians are of working age.</div>
      ${srcLine('BPS / UN WPP', '2024')}</article>
  </div>
  <div class="grid2">
    <section class="panel">
      <h3>Population, 2010–2024</h3>
      <div class="chart-wrap">${lineChart(pop, { format: (v) => v.toFixed(0) + 'm', yLabel: 'Population, millions' })}</div>
      <p class="figcap">Censuses in 2010 and 2020, estimates between and after.
      ${srcLine('BPS Census 2010 & 2020; BPS estimates', '2010–2024')}</p>
    </section>
    <section class="panel">
      <h3>Age structure, 2024</h3>
      <div class="chart-wrap">${donutChart(age, { format: (v) => v.toFixed(0) + '%' })}</div>
      <p class="legend">
        ${age.map((a) => `<span><span class="swatch" style="background:${a.color}"></span>${esc(a.label)} — ${a.value.toFixed(0)}%</span>`).join('')}
      </p>
      <p class="figcap">69% of Indonesians are of working age (15–64). Shares rounded.
      ${srcLine('BPS', '2024')}</p>
    </section>
  </div>
  <section class="panel">
    <h3>Where people live</h3>
    <div class="chart-wrap">${hbarChart(islandTotals(), { format: (v) => v.toFixed(1) + 'm' })}</div>
    <p class="figcap">Java holds 55.7% of the population on about 7% of the land.
    Papua's four provinces together hold under 2%.
    ${srcLine('BPS provincial estimates', '2024')}</p>
    <p><a href="#/regions">Full province table →</a></p>
  </section>
  <div class="callout"><p><b>Reading the numbers:</b> BPS runs a census every ten years and
  publishes projections in between; the civil registry (Dukcapil) counts registered
  residents and gives a higher total (about 290 million in mid-2026) because it
  measures registrations, not residents. This site uses BPS figures throughout.</p></div>`;
}

// ---------- Economy ----------
function gdpSlice() {
  const all = NUSA.gdpGrowth;
  const rows = state.gdpRange === 'recent' ? all.filter((d) => d.year >= 2020) : all;
  return rows.map((d) => ({ label: String(d.year), value: d.value }));
}

function viewEconomy() {
  const nom = NUSA.gdpNominal.map((d) => ({ label: String(d.year), value: d.value }));
  const sec = NUSA.sectors.map((s) => ({ label: s.name, value: s.share }));
  const trade = NUSA.tradeSeries.map((d) => ({ label: String(d.year), a: d.exports, b: d.imports }));
  return `
  <section class="pagehead">
    <p class="kicker">Output &amp; trade</p>
    <h1>Economy</h1>
    <p class="lede">Southeast Asia's largest economy: US$1,396 billion of output in 2024,
    growing 5.03% in real terms, with manufacturing the biggest single industry
    and a US$31 billion trade surplus.</p>
  </section>
  <div class="cards">
    ${indicatorCard(NUSA.indicators[1])}
    ${indicatorCard(NUSA.indicators[2])}
    ${indicatorCard(NUSA.indicators[7])}
    <article class="card"><div class="label">Trade balance 2024</div>
      <div class="value">+US$31.0 <small>bn</small></div>
      <div class="meta">Exports US$264.7bn minus imports US$233.7bn.</div>
      ${srcLine('BPS', '2024')}</article>
  </div>
  <section class="panel">
    <h3>Real GDP growth, % a year</h3>
    <div class="controls">
      <div class="seg" role="group" aria-label="Year range">
        <button type="button" data-gdp-range="all" aria-pressed="${state.gdpRange === 'all'}">2015–2024</button>
        <button type="button" data-gdp-range="recent" aria-pressed="${state.gdpRange === 'recent'}">2020–2024</button>
      </div>
      <span class="hint">Switch the range — the chart redraws.</span>
    </div>
    <div class="chart-wrap" id="gdp-chart">${barChart(gdpSlice(), { format: (v) => v.toFixed(2) + '%', yLabel: 'GDP growth, %' })}</div>
    <p class="figcap">2024 growth of 5.03% matches 2023 (5.05%) and 2022 (5.31%).
    ${srcLine('BPS', '2015–2024')}</p>
  </section>
  <div class="grid2">
    <section class="panel">
      <h3>GDP, nominal, US$ billion</h3>
      <div class="chart-wrap">${lineChart(nom, { format: (v) => '$' + v.toFixed(0) + 'bn', yLabel: 'GDP, US$ bn' })}</div>
      <p class="figcap">Output has grown from US$861bn in 2015 to US$1,396bn in 2024.
      ${srcLine('World Bank / BPS', '2015–2024')}</p>
    </section>
    <section class="panel">
      <h3>Exports vs imports, US$ billion</h3>
      <div class="chart-wrap">${groupedBarChart(trade, { format: (v) => '$' + v.toFixed(0) + 'bn', labelA: 'Exports', labelB: 'Imports' })}</div>
      <p class="legend"><span><span class="swatch" style="background:${CHART.teal}"></span>Exports</span>
      <span><span class="swatch" style="background:${CHART.amber}"></span>Imports</span></p>
      <p class="figcap">Exports have exceeded imports every year since 2020.
      ${srcLine('BPS', '2019–2024')}</p>
    </section>
  </div>
  <section class="panel">
    <h3>What the economy makes — share of GDP, 2024</h3>
    <div class="chart-wrap">${hbarChart(sec, { format: (v) => v.toFixed(1) + '%' })}</div>
    <p class="figcap">Manufacturing (18.7%), trade (12.8%) and agriculture (12.5%) are the
    three largest industries. Shares rounded; they sum to 100%.
    ${srcLine('BPS', '2024')}</p>
  </section>`;
}

function bindEconomy() {
  document.querySelectorAll('[data-gdp-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.gdpRange = btn.getAttribute('data-gdp-range');
      document.querySelectorAll('[data-gdp-range]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.getAttribute('data-gdp-range') === state.gdpRange)));
      document.getElementById('gdp-chart').innerHTML =
        barChart(gdpSlice(), { format: (v) => v.toFixed(2) + '%', yLabel: 'GDP growth, %' });
    });
  });
}

// ---------- Prices ----------
function cpiSlice() {
  const rows = state.cpiRange === 'recent'
    ? NUSA.inflationSeries.filter((d) => d.year >= 2020)
    : NUSA.inflationSeries;
  return rows.map((d) => ({ label: String(d.year), value: d.value }));
}

function viewPrices() {
  return `
  <section class="pagehead">
    <p class="kicker">Cost of living</p>
    <h1>Prices &amp; Inflation</h1>
    <p class="lede">Consumer prices rose 1.57% in the year to December 2024 — the slowest
    December reading in a decade — after the 5.51% spike of 2022. Bank Indonesia
    targets inflation of 1.5% to 3.5%.</p>
  </section>
  <div class="cards">
    ${indicatorCard(NUSA.indicators[3])}
    <article class="card"><div class="label">Annual average CPI, 2024</div>
      <div class="value">2.3 <small>%</small></div>
      <div class="meta">Average over the whole year, vs 3.7% in 2023.</div>
      ${srcLine('IMF', '2024')}</article>
    <article class="card"><div class="label">Inflation target</div>
      <div class="value">1.5–3.5 <small>%</small></div>
      <div class="meta">Bank Indonesia's target band for CPI inflation.</div>
      ${srcLine('Bank Indonesia', '2024')}</article>
    <article class="card"><div class="label">Rupiah, 2024 average</div>
      <div class="value">Rp15,865 <small>per US$</small></div>
      <div class="meta">Weaker than Rp15,237 in 2023.</div>
      ${srcLine('Bank Indonesia', '2024')}</article>
  </div>
  <section class="panel">
    <h3>CPI inflation, December year on year, %</h3>
    <div class="controls">
      <div class="seg" role="group" aria-label="Year range">
        <button type="button" data-cpi-range="all" aria-pressed="${state.cpiRange === 'all'}">2015–2024</button>
        <button type="button" data-cpi-range="recent" aria-pressed="${state.cpiRange === 'recent'}">2020–2024</button>
      </div>
      <span class="hint">Switch the range — the chart redraws.</span>
    </div>
    <div class="chart-wrap" id="cpi-chart">${barChart(cpiSlice(), { format: (v) => v.toFixed(2) + '%', yLabel: 'CPI inflation, %' })}</div>
    <p class="figcap">The 2022 spike (5.51%) followed the fuel-price adjustment of September 2022;
    by December 2024 inflation was back to 1.57%. ${srcLine('BPS', '2015–2024')}</p>
  </section>
  <section class="panel">
    <h3>Two ways to read one number</h3>
    <p><b>December year-on-year (1.57%, BPS, 2024)</b> compares prices in December 2024
    with December 2023 — the headline most people quote.</p>
    <p><b>Annual average (2.3%, IMF, 2024)</b> averages all twelve months against the
    previous year. It is higher here because prices were higher in the first half
    of 2024 than in the second.</p>
    <p>Both are correct; they answer different questions. This site labels which one
    it shows, every time.</p>
  </section>
  <div class="callout"><p><b>What drove prices in 2024:</b> food prices eased after the 2022–2023
  surge, transport costs stayed low as administered fuel prices held, and the
  rupiah's slide (Rp15,865 per US$ on average) pushed up the cost of imported goods.
  Figures: BPS CPI release and Bank Indonesia, 2024.</p></div>`;
}

function bindPrices() {
  document.querySelectorAll('[data-cpi-range]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.cpiRange = btn.getAttribute('data-cpi-range');
      document.querySelectorAll('[data-cpi-range]').forEach((b) =>
        b.setAttribute('aria-pressed', String(b.getAttribute('data-cpi-range') === state.cpiRange)));
      document.getElementById('cpi-chart').innerHTML =
        barChart(cpiSlice(), { format: (v) => v.toFixed(2) + '%', yLabel: 'CPI inflation, %' });
    });
  });
}

// ---------- Employment ----------
function viewEmployment() {
  const tpt = NUSA.unemploymentSeries.map((d) => ({ label: String(d.year), value: d.value }));
  const sec = NUSA.employmentSectors.map((s) => ({ label: s.name, value: s.share }));
  return `
  <section class="pagehead">
    <p class="kicker">Work</p>
    <h1>Employment</h1>
    <p class="lede">154.0 million Indonesians were in the labour force in August 2025 and
    146.5 million were working. Open unemployment was 4.85% — but most jobs are
    informal, and youth unemployment runs far higher than the headline rate.</p>
  </section>
  <div class="cards">
    ${indicatorCard(NUSA.indicators[4])}
    <article class="card"><div class="label">Labour force participation</div>
      <div class="value">70.59 <small>%</small></div>
      <div class="meta">Share of the working-age population in work or looking.</div>
      ${srcLine('BPS Sakernas', 'Aug 2025')}</article>
    <article class="card"><div class="label">Youth unemployment (15–24)</div>
      <div class="value">16.9 <small>%</small></div>
      <div class="meta">More than three times the national rate.</div>
      ${srcLine('BPS Sakernas', 'Aug 2025')}</article>
    <article class="card"><div class="label">Average employee wage</div>
      <div class="value">Rp3.33 <small>m / month</small></div>
      <div class="meta">Mean net wage of employees, August 2025.</div>
      ${srcLine('BPS Sakernas', 'Aug 2025')}</article>
  </div>
  <div class="grid2">
    <section class="panel">
      <h3>Open unemployment, August, %</h3>
      <div class="chart-wrap">${lineChart(tpt, { format: (v) => v.toFixed(2) + '%', yLabel: 'Unemployment, %' })}</div>
      <p class="figcap">The pandemic peak was 7.07% in August 2020; the rate has fallen
      every year since, to 4.85% in August 2025. ${srcLine('BPS Sakernas', '2019–2025')}</p>
    </section>
    <section class="panel">
      <h3>Where people work — share of the employed</h3>
      <div class="chart-wrap">${hbarChart(sec, { format: (v) => v.toFixed(1) + '%' })}</div>
      <p class="figcap">Agriculture still employs the most people (28.5%), ahead of trade
      (18.9%) and manufacturing (13.9%). Shares rounded.
      ${srcLine('BPS Sakernas', 'Aug 2024')}</p>
    </section>
  </div>
  <div class="callout"><p><b>The headline hides the quality of work.</b> In August 2025 only 42.2%
  of the employed were in formal work; 57.8% were informal. 24.77% worked part-time
  and 7.91% — 11.6 million people — were underemployed, working under 35 hours a
  week and wanting more. Figures: BPS Sakernas, August 2025.</p></div>`;
}

// ---------- Poverty & Welfare ----------
function viewPoverty() {
  const pov = NUSA.povertySeries.map((d) => ({ label: String(d.year), value: d.value }));
  const hdi = NUSA.hdiSeries.map((d) => ({ label: String(d.year), value: d.value }));
  return `
  <section class="pagehead">
    <p class="kicker">Living standards</p>
    <h1>Poverty &amp; Welfare</h1>
    <p class="lede">8.25% of Indonesians — 23.36 million people — lived below the national
    poverty line in September 2025, the lowest rate on record. Human development
    keeps climbing, but the poverty line itself is low: Rp609,160 a month.</p>
  </section>
  <div class="cards">
    ${indicatorCard(NUSA.indicators[5])}
    ${indicatorCard(NUSA.indicators[6])}
    <article class="card"><div class="label">Poverty line</div>
      <div class="value">Rp609,160 <small>/ person / month</small></div>
      <div class="meta">About Rp20,300 a day, March 2025.</div>
      ${srcLine('BPS', 'Mar 2025')}</article>
    <article class="card"><div class="label">Gini ratio</div>
      <div class="value">0.375</div>
      <div class="meta">Income inequality, 0 = perfect equality, 1 = total.</div>
      ${srcLine('BPS', 'Mar 2025')}</article>
  </div>
  <div class="grid2">
    <section class="panel">
      <h3>Poverty rate, March, %</h3>
      <div class="chart-wrap">${lineChart(pov, { format: (v) => v.toFixed(2) + '%', yLabel: 'Poverty, %' })}</div>
      <p class="figcap">The pandemic pushed poverty to 10.14% in March 2021; it has fallen
      every year since, to 8.47% in March 2025 (and 8.25% by September 2025).
      ${srcLine('BPS', '2019–2025')}</p>
    </section>
    <section class="panel">
      <h3>Human Development Index, 0–100</h3>
      <div class="chart-wrap">${lineChart(hdi, { format: (v) => v.toFixed(2), yLabel: 'HDI' })}</div>
      <p class="figcap">HDI combines health, education and income. It rose from 71.94 in
      2020 to 75.02 in 2024. ${srcLine('BPS', '2020–2024')}</p>
    </section>
  </div>
  <div class="callout"><p><b>Read the poverty line with care.</b> BPS counts as poor anyone spending
  below Rp609,160 a month (March 2025). By the World Bank's line for upper-middle-income
  countries, about 65% of Indonesians live on less than US$8.30 a day (2025) — a
  reminder that “not poor” by the national line still often means a tight budget.
  Sources: BPS, March 2025; World Bank, 2025.</p></div>`;
}

// ---------- Regions ----------
function regionRows() {
  const total = NUSA.provinces.reduce((a, p) => a + p.pop, 0);
  let rows = NUSA.provinces.map((p) => ({
    name: p.name, capital: p.capital, island: p.island, pop: p.pop,
    share: (p.pop / total) * 100,
  }));
  if (state.regionIsland !== 'All islands') rows = rows.filter((r) => r.island === state.regionIsland);
  const q = state.regionQuery.trim().toLowerCase();
  if (q) rows = rows.filter((r) => (r.name + ' ' + r.capital + ' ' + r.island).toLowerCase().includes(q));
  const key = state.regionSortKey, dir = state.regionSortDir;
  rows.sort((a, b) => {
    const av = a[key], bv = b[key];
    if (typeof av === 'string') return dir * av.localeCompare(bv);
    return dir * (av - bv);
  });
  return rows;
}

function regionTableHTML() {
  const rows = regionRows();
  const maxPop = Math.max(...NUSA.provinces.map((p) => p.pop));
  const arrow = (key) => state.regionSortKey === key ? (state.regionSortDir === 1 ? ' ▲' : ' ▼') : '';
  if (!rows.length) return '<p class="noresults">No province matches that search or island filter.</p>';
  return `<table>
    <thead><tr>
      <th><button type="button" data-sort="name">Province${arrow('name')}</button></th>
      <th><button type="button" data-sort="capital">Capital${arrow('capital')}</button></th>
      <th><button type="button" data-sort="island">Island group${arrow('island')}</button></th>
      <th class="num"><button type="button" data-sort="pop">Population, m${arrow('pop')}</button></th>
      <th class="num"><button type="button" data-sort="share">Share${arrow('share')}</button></th>
      <th>Share of country</th>
    </tr></thead>
    <tbody>
    ${rows.map((r) => `<tr>
      <td><strong>${esc(r.name)}</strong></td>
      <td>${esc(r.capital)}</td>
      <td>${esc(r.island)}</td>
      <td class="num">${r.pop.toFixed(2)}</td>
      <td class="num">${r.share.toFixed(1)}%</td>
      <td class="bar-cell"><div class="bar-track"><div class="bar-fill" style="width:${(r.pop / maxPop * 100).toFixed(1)}%"></div></div></td>
    </tr>`).join('')}
    </tbody></table>`;
}

function viewRegions() {
  const islands = ['All islands', ...new Set(NUSA.provinces.map((p) => p.island))];
  const top10 = [...NUSA.provinces].sort((a, b) => b.pop - a.pop).slice(0, 10)
    .map((p) => ({ label: p.name, value: p.pop }));
  return `
  <section class="pagehead">
    <p class="kicker">38 provinces</p>
    <h1>Regions</h1>
    <p class="lede">West Java alone holds 50.35 million people — more than Spain. South Papua
    holds 0.55 million. Search the table, filter by island group, or click any
    column heading to sort.</p>
  </section>
  <section class="panel">
    <h3>Ten largest provinces, millions, 2024</h3>
    <div class="chart-wrap">${hbarChart(top10, { format: (v) => v.toFixed(2) + 'm' })}</div>
    <p class="figcap">Five of the ten largest provinces are on Java.
    ${srcLine('BPS provincial estimates', '2024')}</p>
  </section>
  <section class="panel">
    <h3>All 38 provinces</h3>
    <div class="controls">
      <label for="region-search">Search</label>
      <input type="search" id="region-search" placeholder="Province, capital or island…"
        value="${esc(state.regionQuery)}" autocomplete="off">
      <label for="region-island">Island group</label>
      <select id="region-island">
        ${islands.map((i) => `<option${i === state.regionIsland ? ' selected' : ''}>${esc(i)}</option>`).join('')}
      </select>
      <span class="hint" id="region-count"></span>
    </div>
    <div id="region-table">${regionTableHTML()}</div>
    <p class="figcap">Populations are BPS 2024 mid-year estimates, millions, rounded to
    two decimals; shares are computed from them and sum to 100%.</p>
  </section>`;
}

function bindRegions() {
  const search = document.getElementById('region-search');
  const island = document.getElementById('region-island');
  const table = document.getElementById('region-table');
  const count = document.getElementById('region-count');
  const refresh = () => {
    table.innerHTML = regionTableHTML();
    const n = regionRows().length;
    count.textContent = `${n} of 38 provinces`;
    table.querySelectorAll('[data-sort]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-sort');
        if (state.regionSortKey === key) state.regionSortDir *= -1;
        else { state.regionSortKey = key; state.regionSortDir = key === 'name' || key === 'capital' || key === 'island' ? 1 : -1; }
        refresh();
      });
    });
  };
  search.addEventListener('input', () => { state.regionQuery = search.value; refresh(); });
  island.addEventListener('change', () => { state.regionIsland = island.value; refresh(); });
  refresh();
}

// ---------- Sources ----------
function viewSources() {
  return `
  <section class="pagehead">
    <p class="kicker">Method</p>
    <h1>Sources &amp; Method</h1>
    <p class="lede">Every figure on NusaStat names its source and year on the page where it
    appears. This page lists the publishers, what each supplied, and how the
    figures were handled.</p>
  </section>
  <section class="panel">
    <h3>Publishers</h3>
    ${NUSA.sources.map((s) => `<p><b>${esc(s.name)}</b> — ${esc(s.detail)}<br>
      <span class="src">Years used: ${esc(s.years)}</span></p>`).join('')}
  </section>
  <section class="panel">
    <h3>How figures were handled</h3>
    <p><b>Rounding.</b> Provincial populations are rounded to two decimals (millions);
    sector and age shares are rounded to one decimal or whole percent. Shares shown
    are computed from the rounded figures and may sum to 99.9% or 100.1%.</p>
    <p><b>Two inflation readings.</b> BPS's headline is December year-on-year (1.57% in
    2024); the IMF's annual average is 2.3%. The Prices page labels which one it shows.</p>
    <p><b>Two population counts.</b> BPS (census and projections, 281.6 million in 2024)
    and Dukcapil (civil registrations, higher) measure different things. This site
    uses BPS throughout and says so where it matters.</p>
    <p><b>No estimates of our own.</b> Nothing on this site is modelled or projected by
    us. Where a figure is an estimate, the label says whose estimate it is.</p>
  </section>
  <section class="panel">
    <h3>How to cite this site</h3>
    <p>“NusaStat — Indonesia in Numbers, figures as published by BPS — Statistics
    Indonesia (and IMF / World Bank where named), accessed 28 November 2025.”
    Check the source named on each figure before quoting it elsewhere.</p>
  </section>`;
}

// ---------- Router ----------
const PAGES = {
  overview: { title: 'Overview', render: viewOverview, bind: bindOverview },
  population: { title: 'Population', render: viewPopulation, bind: null },
  economy: { title: 'Economy', render: viewEconomy, bind: bindEconomy },
  prices: { title: 'Prices & Inflation', render: viewPrices, bind: bindPrices },
  employment: { title: 'Employment', render: viewEmployment, bind: null },
  poverty: { title: 'Poverty & Welfare', render: viewPoverty, bind: null },
  regions: { title: 'Regions', render: viewRegions, bind: bindRegions },
  sources: { title: 'Sources & Method', render: viewSources, bind: null },
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, '').split('/')[0];
  if (PAGES[hash]) return hash;
  // An unknown hash is not a page: send the visitor to the overview
  // instead of leaving them on a blank screen.
  if (window.location.hash) window.history.replaceState(null, '', '#/');
  return 'overview';
}

function renderPage() {
  const route = currentRoute();
  const page = PAGES[route];
  document.getElementById('app').innerHTML = page.render();
  document.querySelectorAll('.mainnav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('data-nav') === route);
  });
  document.title = `NusaStat — ${page.title} · Indonesia in Numbers`;
  if (page.bind) page.bind();
  window.scrollTo(0, 0);
}
