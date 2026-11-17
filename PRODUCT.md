# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: the ordinary citizen of Pernambuco, with no accounting background, who wants to know how much EMPETUR paid, to which artist, for which event and in which municipality. They arrive from the state transparency portal, a news link or a search, often on a phone.

Secondary: external control and evaluators (TCE-PE, PNTP "Selo Diamante" assessors), journalists and researchers who cross-check payments against the Diário Oficial and download the open data.

Internal: the AECI (internal control) team, who update the data through `/admin`. Not an audience for the public home page.

## Product Purpose

A public transparency panel for EMPETUR's payments to artistic presentations and events that promote tourism in Pernambuco. It turns raw accounting exports from e-Fisco into plain-language answers: where it happened, what it was, when, and how much was paid (liquidated value). Success means a citizen finds a specific payment in seconds and trusts the number.

## Positioning

The only official, cleaned view of these payments: it shows liquidated values only, counts each commitment note (empenho) once across bases, unifies artist and municipality names, and keeps the original empenho number visible so any row can be traced to the official record.

## Operating Context

- Data comes from published spreadsheets (e-Fisco exports) listed in `src/config/dataSources.js`, processed in the browser on every visit.
- Bases are updated monthly by the AECI team; the page shows the update date and source.
- If any base fails to load, the panel shows a notice instead of partial numbers.
- Routes: `/` public home (quick lookup table + institutional sections), `/dashboard` analytical panel (map, charts, KPIs, exports), `/admin` internal update area.
- Bilingual: Portuguese (default) and English, all copy in `src/i18n/locales/`.

## Capabilities and Constraints

- Home page: live headline figures (presentations, municipalities, artists), quick filters (year, cycle, municipality, artist, value, etc.), records table with "show more", link to the advanced panel, internal-control explanation, about/data-source explanation with governance modal, glossary with data dictionary download, contact channels.
- Redesign scope (Nov 2026): the public home `/` only. `/dashboard` and `/admin` stay as they are for now.
- Must keep working: high-contrast mode (`body.contraste-negativo` and the `hc-*` class hooks), VLibras, PT/EN switcher, LGPD cookie consent, maintenance mode, error/empty/loading states.

## Brand Commitments

- EMPETUR name and logos (`public/images/empeturlogo.png`, `empeturlogobranca.png`) and the AECI internal-control logo.
- EMPETUR colours: deep navy `#0B2341` and cyan `#00AEEF` as the brand pair.
- All existing copy and its facts (titles, descriptions, legal references) are kept; wording changes need approval.
- Voice: institutional, plain, citizen-first; no marketing hype.

## Evidence on Hand

- Real festival photographs of Pernambuco in `public/images/` (Olinda carnival, maracatus of Nazaré da Mata, papangus of Bezerros, Nova Jerusalém, Alto do Moura, Petrolina, etc.), each with the photographer and source in the filename; credits must stay.
- Real figures computed from the live data (thousands of presentations, ~180 municipalities, ~1,300 artists).
- Legal basis: Resolução TC nº 319/2026, Decreto Estadual nº 47.087/2019, Lei nº 13.303/2016, LAI, LGPD.
- Development and control team names shown in the footer.
- No testimonials, ratings or third-party endorsements exist; none may be invented.

## Product Principles

1. Find the payment first: the lookup is the product; everything else supports trust in it.
2. Every number is traceable: source, update date and empenho number are always within reach.
3. Plain language over jargon; explain accounting terms where they appear.
4. Never show partial or invented data; failure is stated openly.
5. Accessible to every citizen, not as an add-on.

## Accessibility & Inclusion

Must meet the PNTP/TCE transparency criteria and keep: VLibras (Libras translation), high-contrast mode, keyboard access, visible focus, PT/EN, readable text contrast (WCAG AA). Many visitors use phones.
