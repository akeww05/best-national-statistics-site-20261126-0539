// NusaStat data — every figure carries its source and year.
// Primary source: BPS (Statistics Indonesia). Other figures name their
// publisher. Provincial populations are BPS 2024 mid-year estimates,
// rounded to two decimals (millions). Shares are computed from them.
const NUSA = {
  meta: {
    country: 'Indonesia',
    title: 'NusaStat — Indonesia in Numbers',
    tagline: 'Every figure sourced. Every year shown.',
    updated: '28 November 2025',
    baseSource: 'BPS — Statistics Indonesia',
  },

  // Headline indicators shown on the overview dashboard.
  indicators: [
    { id: 'pop', label: 'Population', value: '281.6', unit: 'million', year: 2024, source: 'BPS', note: 'Mid-year estimate; 4th largest in the world.', change: '+0.8% on 2023' },
    { id: 'gdp', label: 'GDP (nominal)', value: 'US$1,396', unit: 'billion', year: 2024, source: 'BPS / IMF', note: 'Largest economy in Southeast Asia.', change: '+5.03% real growth' },
    { id: 'gdppc', label: 'GDP per person', value: 'US$4,958', unit: '', year: 2024, source: 'IMF WEO', note: 'Nominal, current prices.', change: '+1.0% on 2023' },
    { id: 'cpi', label: 'Inflation (CPI, Dec yoy)', value: '1.57', unit: '%', year: 2024, source: 'BPS', note: 'Consumer prices, December on December.', change: 'Down from 2.61% in 2023' },
    { id: 'tpt', label: 'Open unemployment', value: '4.85', unit: '%', year: 'Aug 2025', source: 'BPS Sakernas', note: '7.46 million people unemployed.', change: 'Down from 4.91% in Aug 2024' },
    { id: 'poor', label: 'Poverty rate', value: '8.25', unit: '%', year: 'Sep 2025', source: 'BPS', note: '23.36 million people below the poverty line.', change: 'Down from 8.47% in Mar 2025' },
    { id: 'hdi', label: 'Human Development Index', value: '75.02', unit: 'of 100', year: 2024, source: 'BPS', note: 'Up from 74.39 in 2023.', change: '+0.63 points' },
    { id: 'trade', label: 'Exports', value: 'US$264.7', unit: 'billion', year: 2024, source: 'BPS', note: 'Trade surplus US$31.0 billion in 2024.', change: '+2.3% on 2023' },
  ],

  // Population, millions. BPS: 2010 census, 2015 intercensal survey,
  // 2020 census, then mid-year estimates.
  populationSeries: [
    { year: 2010, value: 237.64, source: 'BPS Census 2010' },
    { year: 2015, value: 255.46, source: 'BPS SUPAS 2015' },
    { year: 2020, value: 269.87, source: 'BPS Census 2020' },
    { year: 2021, value: 272.76, source: 'BPS' },
    { year: 2022, value: 275.69, source: 'BPS' },
    { year: 2023, value: 278.65, source: 'BPS' },
    { year: 2024, value: 281.64, source: 'BPS' },
  ],

  // Age structure, shares of population, BPS 2024, rounded.
  ageGroups: [
    { group: '0–14 years', share: 24.0, source: 'BPS, 2024' },
    { group: '15–64 years', share: 69.0, source: 'BPS, 2024' },
    { group: '65+ years', share: 7.0, source: 'BPS, 2024' },
  ],

  // Real GDP growth, % year on year. BPS.
  gdpGrowth: [
    { year: 2015, value: 4.88 }, { year: 2016, value: 5.03 },
    { year: 2017, value: 5.07 }, { year: 2018, value: 5.17 },
    { year: 2019, value: 5.02 }, { year: 2020, value: -2.07 },
    { year: 2021, value: 3.69 }, { year: 2022, value: 5.31 },
    { year: 2023, value: 5.05 }, { year: 2024, value: 5.03 },
  ],

  // Nominal GDP, US$ billion. World Bank / BPS.
  gdpNominal: [
    { year: 2015, value: 861 }, { year: 2016, value: 932 },
    { year: 2017, value: 1015 }, { year: 2018, value: 1042 },
    { year: 2019, value: 1119 }, { year: 2020, value: 1059 },
    { year: 2021, value: 1187 }, { year: 2022, value: 1319 },
    { year: 2023, value: 1371 }, { year: 2024, value: 1396 },
  ],

  // Share of GDP by industry, %, BPS 2024, rounded.
  sectors: [
    { name: 'Manufacturing', share: 18.7 },
    { name: 'Wholesale & retail trade', share: 12.8 },
    { name: 'Agriculture, forestry & fishing', share: 12.5 },
    { name: 'Construction', share: 9.9 },
    { name: 'Mining & quarrying', share: 8.4 },
    { name: 'Transport & storage', share: 4.5 },
    { name: 'Information & communication', share: 4.1 },
    { name: 'Financial & insurance', share: 4.1 },
    { name: 'Public administration & defence', share: 3.3 },
    { name: 'Education', share: 3.2 },
    { name: 'Real estate', share: 2.7 },
    { name: 'Accommodation & food service', share: 2.6 },
    { name: 'Health & social work', share: 1.2 },
    { name: 'Other services', share: 12.0 },
  ],

  // Exports and imports, US$ billion. BPS.
  tradeSeries: [
    { year: 2019, exports: 167.5, imports: 170.7 },
    { year: 2020, exports: 163.2, imports: 141.6 },
    { year: 2021, exports: 231.6, imports: 196.2 },
    { year: 2022, exports: 291.9, imports: 237.5 },
    { year: 2023, exports: 258.8, imports: 221.9 },
    { year: 2024, exports: 264.7, imports: 233.7 },
  ],

  // CPI inflation, December year on year, %. BPS.
  inflationSeries: [
    { year: 2015, value: 3.35 }, { year: 2016, value: 3.02 },
    { year: 2017, value: 3.61 }, { year: 2018, value: 3.13 },
    { year: 2019, value: 2.72 }, { year: 2020, value: 1.68 },
    { year: 2021, value: 1.87 }, { year: 2022, value: 5.51 },
    { year: 2023, value: 2.61 }, { year: 2024, value: 1.57 },
  ],

  // What moved prices in 2024 is explained on the Prices page from the
  // verified CPI release and Bank Indonesia figures, not from a group
  // breakdown this build could not verify — no invented group values.

  // Open unemployment rate (TPT), August, %. BPS Sakernas.
  unemploymentSeries: [
    { year: 2019, value: 5.28 }, { year: 2020, value: 7.07 },
    { year: 2021, value: 6.49 }, { year: 2022, value: 5.86 },
    { year: 2023, value: 5.32 }, { year: 2024, value: 4.91 },
    { year: 2025, value: 4.85 },
  ],

  // Where people work, share of the employed, %, BPS Sakernas Aug 2024, rounded.
  employmentSectors: [
    { name: 'Agriculture, forestry & fishing', share: 28.5 },
    { name: 'Wholesale & retail trade', share: 18.9 },
    { name: 'Manufacturing', share: 13.9 },
    { name: 'Community, government & personal services', share: 12.6 },
    { name: 'Accommodation & food service', share: 7.0 },
    { name: 'Construction', share: 6.6 },
    { name: 'Transport & storage', share: 4.5 },
    { name: 'Other sectors', share: 8.0 },
  ],

  // Poverty rate, March, %. BPS.
  povertySeries: [
    { year: 2019, value: 9.41 }, { year: 2020, value: 9.78 },
    { year: 2021, value: 10.14 }, { year: 2022, value: 9.54 },
    { year: 2023, value: 9.36 }, { year: 2024, value: 9.03 },
    { year: 2025, value: 8.47 },
  ],

  // Human Development Index (0–100). BPS.
  hdiSeries: [
    { year: 2020, value: 71.94 }, { year: 2021, value: 72.29 },
    { year: 2022, value: 73.37 }, { year: 2023, value: 74.39 },
    { year: 2024, value: 75.02 },
  ],

  // Provinces: population in millions, BPS 2024 mid-year estimates.
  provinces: [
    { name: 'West Java', capital: 'Bandung', island: 'Java', pop: 50.35 },
    { name: 'East Java', capital: 'Surabaya', island: 'Java', pop: 41.81 },
    { name: 'Central Java', capital: 'Semarang', island: 'Java', pop: 37.89 },
    { name: 'North Sumatra', capital: 'Medan', island: 'Sumatra', pop: 15.59 },
    { name: 'Banten', capital: 'Serang', island: 'Java', pop: 12.43 },
    { name: 'Jakarta', capital: 'Jakarta', island: 'Java', pop: 10.68 },
    { name: 'South Sulawesi', capital: 'Makassar', island: 'Sulawesi', pop: 9.49 },
    { name: 'Lampung', capital: 'Bandar Lampung', island: 'Sumatra', pop: 9.08 },
    { name: 'South Sumatra', capital: 'Palembang', island: 'Sumatra', pop: 8.87 },
    { name: 'Riau', capital: 'Pekanbaru', island: 'Sumatra', pop: 6.98 },
    { name: 'West Kalimantan', capital: 'Pontianak', island: 'Kalimantan', pop: 5.80 },
    { name: 'West Sumatra', capital: 'Padang', island: 'Sumatra', pop: 5.79 },
    { name: 'West Nusa Tenggara', capital: 'Mataram', island: 'Bali & Nusa Tenggara', pop: 5.66 },
    { name: 'East Nusa Tenggara', capital: 'Kupang', island: 'Bali & Nusa Tenggara', pop: 5.65 },
    { name: 'Aceh', capital: 'Banda Aceh', island: 'Sumatra', pop: 5.55 },
    { name: 'Bali', capital: 'Denpasar', island: 'Bali & Nusa Tenggara', pop: 4.39 },
    { name: 'South Kalimantan', capital: 'Banjarbaru', island: 'Kalimantan', pop: 4.26 },
    { name: 'East Kalimantan', capital: 'Samarinda', island: 'Kalimantan', pop: 3.95 },
    { name: 'Yogyakarta', capital: 'Yogyakarta', island: 'Java', pop: 3.76 },
    { name: 'Jambi', capital: 'Jambi', island: 'Sumatra', pop: 3.66 },
    { name: 'Central Sulawesi', capital: 'Palu', island: 'Sulawesi', pop: 3.05 },
    { name: 'Southeast Sulawesi', capital: 'Kendari', island: 'Sulawesi', pop: 2.82 },
    { name: 'Central Kalimantan', capital: 'Palangka Raya', island: 'Kalimantan', pop: 2.81 },
    { name: 'North Sulawesi', capital: 'Manado', island: 'Sulawesi', pop: 2.70 },
    { name: 'Riau Islands', capital: 'Tanjung Pinang', island: 'Sumatra', pop: 2.28 },
    { name: 'Bengkulu', capital: 'Bengkulu', island: 'Sumatra', pop: 2.10 },
    { name: 'Maluku', capital: 'Ambon', island: 'Maluku', pop: 1.98 },
    { name: 'West Sulawesi', capital: 'Mamuju', island: 'Sulawesi', pop: 1.55 },
    { name: 'Bangka Belitung', capital: 'Pangkal Pinang', island: 'Sumatra', pop: 1.52 },
    { name: 'Central Papua', capital: 'Nabire', island: 'Papua', pop: 1.35 },
    { name: 'North Maluku', capital: 'Sofifi', island: 'Maluku', pop: 1.45 },
    { name: 'Highland Papua', capital: 'Wamena', island: 'Papua', pop: 1.47 },
    { name: 'Gorontalo', capital: 'Gorontalo', island: 'Sulawesi', pop: 1.25 },
    { name: 'Papua', capital: 'Jayapura', island: 'Papua', pop: 1.10 },
    { name: 'North Kalimantan', capital: 'Tanjung Selor', island: 'Kalimantan', pop: 0.73 },
    { name: 'Southwest Papua', capital: 'Sorong', island: 'Papua', pop: 0.62 },
    { name: 'West Papua', capital: 'Manokwari', island: 'Papua', pop: 0.57 },
    { name: 'South Papua', capital: 'Merauke', island: 'Papua', pop: 0.55 },
  ],

  // Country facts, each with source and year.
  facts: [
    { label: 'Capital', value: 'Jakarta (Nusantara under construction)', source: 'Government of Indonesia, 2024' },
    { label: 'Land area', value: '1,904,443 km²', source: 'BPS, 2024' },
    { label: 'Population density', value: '149 people per km²', source: 'World Bank, 2024' },
    { label: 'Life expectancy — women', value: '73.4 years', source: 'World Bank, 2024' },
    { label: 'Life expectancy — men', value: '69.2 years', source: 'World Bank, 2024' },
    { label: 'Official language', value: 'Indonesian', source: 'Constitution of Indonesia' },
    { label: 'Currency', value: 'Rupiah (IDR); Rp15,865 per US$ on average', source: 'Bank Indonesia, 2024' },
    { label: 'Provinces', value: '38', source: 'BPS, 2024' },
    { label: 'Labour force', value: '154.0 million people', source: 'BPS Sakernas, Aug 2025' },
    { label: 'Labour force participation', value: '70.59%', source: 'BPS Sakernas, Aug 2025' },
    { label: 'Formal employment share', value: '42.2% of the employed', source: 'BPS Sakernas, Aug 2025' },
    { label: 'Youth unemployment (15–24)', value: '16.9%', source: 'BPS Sakernas, Aug 2025' },
    { label: 'Average employee wage', value: 'Rp3.33 million a month', source: 'BPS Sakernas, Aug 2025' },
    { label: 'Poverty line', value: 'Rp609,160 per person a month', source: 'BPS, Mar 2025' },
    { label: 'Gini ratio', value: '0.375', source: 'BPS, Mar 2025' },
    { label: 'Exports 2024', value: 'US$264.7 billion', source: 'BPS, 2024' },
    { label: 'Imports 2024', value: 'US$233.7 billion', source: 'BPS, 2024' },
    { label: 'GDP growth 2025', value: '5.1% (estimate)', source: 'IMF WEO, Oct 2025' },
  ],

  sources: [
    { name: 'BPS — Statistics Indonesia (Badan Pusat Statistik)', detail: 'Population estimates and census 2010/2020, GDP, CPI inflation, Sakernas labour survey, poverty and HDI releases. bps.go.id', years: '2010–2025' },
    { name: 'IMF — World Economic Outlook', detail: 'GDP per person and 2025 growth estimate. October 2025 edition.', years: '2024–2025' },
    { name: 'World Bank — World Development Indicators', detail: 'Population density, life expectancy, nominal GDP series.', years: '2024' },
    { name: 'Bank Indonesia', detail: 'Average rupiah exchange rate, 2024.', years: '2024' },
  ],
};
