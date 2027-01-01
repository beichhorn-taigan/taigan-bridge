# Changelog

All notable changes to Taigan Bridge will be documented in this file.

## [1.2.0] — 2027-01-01 — Full review: printing, phone layout, accessibility

Your own data is not changed.

### Fixed

- **FBAR printing works.** "Print" on the yearly summary and on Form 114a always
  answered "Pop-up blocked", whatever your browser settings. Both now open.
- **Exchange rates for less common currencies** (Norwegian and Swedish krone,
  Mexican peso and others) are filled in again. They now come from the US Treasury's
  own list. The service used before had started to need a key, so they silently had
  no rate.
- **FBAR year-end rates:** when Treasury corrected a rate in January or February, the
  app used the corrected one. It now uses the December 31 rate. This affects
  currencies that moved sharply, such as the Turkish lira and Russian ruble for 2021
  and the Argentine peso for 2022. Yen, euro, pound, won and Philippine peso were
  right. Guinea's franc could also get the rate of the CFA franc.
  Balances you haven't set by hand update the next time rates are refreshed.
- **AI permission window:** pressing Enter on Cancel sent the request. It now
  cancels. The window's keyboard shortcuts also stayed active after it was closed
  with the mouse, and could close the next window you opened.
- **Escape** after reading License, What's new or Tips could close a later form and
  lose what you had typed in it.
- **Search:** pressing Tab moved you to the page behind, and Escape then did nothing.
- **Tokyo medical phone line** in Contacts: the name and number were wrong. It is
  now the Tokyo government's Himawari line, 03-5285-8181, with its hours and languages.
- **VA Manila:** the note called its number toll-free from Japan. It is an
  international call.
- **13 links to pages that had moved** (VA Manila, milConnect, the Ministries of
  Justice and Health, reserve retirement, and five banks). SBI Sumishin Net Bank is
  now listed under its new name, docomo SMTB Net Bank.
- **Phones:** four FBAR tabs and Lab Results no longer make the whole page slide
  sideways. Wide tables slide inside their own box.
- **The page no longer jumps** while it loads.
- The sample household's FBAR accounts showed a code name instead of "Bank".

### Improved

- **Easier to read and use:** stronger text contrast in the light and dark themes,
  bigger checkboxes and sliders, underlined links, and a clear outline on
  whatever the keyboard is on. Pop-up windows are announced to screen readers,
  and keep the Tab key inside. Escape closes the glossary and the pages behind the footer links; a
  window that could hold your work stays open.
- **One less outside contact:** the font is now inside the file, so opening the app
  no longer contacts Google.
- **Credit** for the exchange-rate sources and the font on the About page, and for
  the author in the page's data and share preview.
- The hosted demo's page counter was blocked by the app's own security policy. It is
  now allowed there, and only there. The file you download still has no analytics.

## [1.1.3] — 2026-12-31 — Leaving-Japan pension refund

### Fixed

- **Pension refund (脱退一時金):** the app said you could claim it when leaving
  Japan "within 5 years". The deadline is two years after you give up your address
  in Japan. Five years is only the most it pays for. The note now also says who can
  claim, and that you can't if your US credits bring you to 10 years. English and
  Japanese. Your own data is not changed.

## [1.1.2] — 2026-12-30 — Permanent resident card renewal

### Fixed

- **Sample data:** the note on the demo couple's permanent resident card said the
  card renews every 7 years. That is still right for a card issued before June 14,
  2026, like theirs. One issued to an adult since then lasts until the 10th
  birthday after that. Only the demo is affected; your own data is not changed.

## [1.1.1] — 2026-12-27 — Health, property and insurance facts checked

### Fixed

- **Preventive screenings** now follow the official US ages and intervals:
  mammograms every 2 years at 40-74 (was yearly with no upper age), PSA as a
  personal choice at 55-69 (was yearly from 50), and lung CT only for heavy
  smokers (was everyone from 50). Each row says who it is for. The app no longer
  suggests scheduling a test that isn't advised for you, or one past its upper age,
  and a test with no date is no longer called overdue.
- **The check-up reminder** no longer says a US panel recommends yearly
  physicals from 30. It doesn't.
- **Lab notes** on LDL, PSA, kidney function, vitamin D, blood pressure, BMI and
  after-meal glucose corrected, with Japanese cutoffs where they differ.
- **National Health Insurance:** the yearly cap is for the household, not each
  person: ¥1.13M in FY2026. Clinic shares by age and the new yearly limit on
  medical costs added.
- **Property taxes:** Japanese property tax on your own home is not deductible in
  the US. For US property, Japan credits the US tax, not the other way round. A
  US citizen's home in Japan does count for US estate tax.
- **Who pays Japanese tax on US rent** depends on nationality and years lived in
  Japan, not on a permanent-resident visa.
- **The home-loan credit** now uses the year you moved in, includes used homes, and
  runs 10 or 13 years as the rules say.
- TRICARE Young Adult prices for 2027, the VA Foreign Medical Program rules, and
  long-term care insurance shares and premiums.
- Real Estate reminders are now in Japanese too. Yen conversions without a live
  rate use the same rate everywhere.

### Added

- A reminder to register property inherited before April 2024. The deadline is
  March 31, 2027.

## [1.1.0] — 2026-12-27 — Ready for 2027, and easier on a phone

### Fixed

- **The FBAR reminder** now looks at your own accounts and dates: it says to
  start, or to finish, and stays quiet once the year is filed. A second alert
  that said "not yet filed" no matter what is gone.
- **Your age moves forward each new year** in Projections and Health, including
  saved plans. Before, it stayed at the number first typed.
- The 3.8% investment-income tax now uses the right limit for each filing status.
- Backups made from Settings now count, so the backup reminder stops when it should.
- Two reminders about required withdrawals, and two about a net-worth snapshot,
  no longer show at the same time.
- A piece of code text showed in Settings under the AI credit line.

### Changed

- **Phone layout:** one header row with a Menu button, tabs that slide, larger
  buttons and inputs, and figures side by side instead of one long column.
- **Every page** has a "← Dashboard" button. Long ones have "Jump to a section".
- The phone's Back button goes to the last page instead of leaving the app, and
  the dashboard returns to where you were.
- Page introductions and dashboard cards are in plain words, in English and Japanese.
- Dark theme buttons are easier to read. Form fields without a visible label
  now have one for screen readers.

### AI (your own key)

- Uses Claude Opus 5.6, Sonnet 5.6 (default) and Haiku 5.5. A saved older choice
  moves to the current one.
- Requests no longer send a setting that newer models refuse.
- Plain messages for a wrong key, no credit left, too many requests, and a
  declined or cut-off answer.

### Accuracy

- 2027 figures: 401(k)/TSP $25,500, catch-up $8,500 (ages 60–63: $11,750),
  the Roth catch-up wage limit $155,000, HSA $4,500/$9,000.
- Current VA disability and survivor rates, TRICARE Reserve Select premiums,
  military food allowance and exit-tax limits, replacing 2024 and 2025 ones.
- The stored exchange rates are the Treasury's for September 30, 2026.

### Tests

- New `tools/test-new-year.js`: yearly limits, the FBAR reminder on several
  dates, ages, and that nothing is sent when AI is off or declined.

## [1.0.6] — 2026-12-27 — Inheritance tax: who is taxed, and how much

### Fixed

- **Japan's inheritance tax used the wrong rule.** The app said worldwide assets
  came in from "year 6", which is an income-tax rule. It depends on your visa and
  on who inherits. A permanent resident, spouse or long-term resident is in from
  the first day. On a work visa your years here don't matter; each heir's
  position does.
- **The family's tax came out too low when there was a spouse.** ¥248 million left to a
  spouse and two children showed ¥16 million; the law gives ¥19.5 million.
- **Gifts before death:** the app added back seven years. For a death through
  2026 it is three, then everything since January 1, 2024, and seven from 2031.
- Brothers and sisters pay 20% more. This was missing.
- **The 10-year countdown** is about what you *receive* from abroad on a work or
  student visa. It no longer warns permanent residents or people on SOFA status.
- **The Furusato Nozei limit was about double** for anyone who typed in a
  salary, and used last year's income. It now uses the taiganjp.com calculator and this
  year's salary, and says when the US side cancels the benefit.
- **¥1.1M a year of gifts is per person receiving**, not per pair. Two parents
  giving to one child share it.

### Accuracy

- Every stored Treasury rate for 2019–2024 is now the official one. All but the
  yen were market rates.
- 2027 figures: Medicare Part B ($209.40) and income surcharges, income exclusion
  ($137,300), covered-expatriate tests, US estate tax ($15,480,000).
- The education lump-sum gift is shown as closed since March 31, 2026.

## [1.0.5] — 2026-12-24 — One deadline: the day SOFA status ends

### Fixed

- **The Roth conversion deadline is the day SOFA status ends, everywhere.** The
  SOFA Roth tab was corrected in September. Projections, the conversion ladder,
  the Action Center, the glossary and the AI instructions still used the 住民票
  (address registration) date, which is usually weeks later. They now share one
  rule in `src/scripts/tax-rules.js`.
- **Japanese tax was missing from two kinds of projection:** someone who had
  entered only the date their SOFA status ends, and anyone already living here
  as a resident. Both showed $0 of Japanese tax for life.
- **The year status ends counts** when there is time to finish a conversion, and
  each row shows a finish-by date. The planner used to drop that year.
- **Registration status from setup was never read** (a misspelled key), and
  neither was the visa type on the Long-Term Resident tab.
- **Required withdrawals start at 75 if you were born in 1960 or later.** The app
  said 73 for everyone.
- **The conversion ladder uses the 2027 IRS brackets and standard deduction**
  (Rev. Proc. 2026-35) in place of 2025 figures.

### Accuracy

- The TSP allows Roth conversions inside the plan since January 2026. The app
  said it didn't, and suggested rolling to an IRA, which may give up the TSP's
  tax-treaty treatment.
- Schwab's international account is no longer suggested. Outside reviewers found
  it closed to Japan residents in late 2026.
- SOFA pay is exempt under Article XIII or XIV, not "Article 14 ¶7" for everyone.
- Roth and 401(k) text now separates what is official from what Japanese tax
  firms say, and says what the projection doesn't model.
- New risks: whether SOFA is the only reason you're in Japan, and what the US
  income exclusion may do to a contractor's Japanese exemption.
- Residence-status application fees from October 1, 2026 (they were only in the
  TaiganJP copy).
- Foreign earned income exclusion: $132,900 for 2026.

### Phones

- The menu no longer overlaps the page, pop-ups open above the demo banners,
  conversion rows fit the screen, and five screens stopped scrolling sideways.

### Notes

- `tools/test-tax-rules.js` runs the real engine and fails if any screen treats
  address registration as the tax deadline.
- `tools/inject-demo-analytics.js` now carries the privacy filter that had been
  added to the TaiganJP copy by hand.

## [1.0.4] — 2026-08-24 — Two figures caught by a TaiganJP tool audit

### Accuracy

- **高額療養費 monthly out-of-pocket cap — ~¥80K → ~¥86K** (EN + JA strings,
  `health.nhi.point.high_cost_subsidy`). Stage 1 of the reform landed
  **2026-08-01**; the general-earner cap is now `85,800 + (cost − 286,000) × 1%`.
  The old copy hedged ("under active government revision for 2026-27") — that
  revision has now partly landed, so the hedge was stale as well as low. Caps
  bind by **month of treatment** (暦月). Stage 2 (2027-08-01) subdivides the
  under-70 brackets into 12 bands and will need another pull.
  Tracks TaiganJP watched fact `kougaku-ryouyouhi-cap` (tier A, MHLW).
- **US federal estate-tax exclusion** — confirmed at **$15,000,000 for 2026**
  (OBBBA made it permanent, then inflation-indexed; the TCJA sunset to ~$7M did
  not happen). The estate module already carried this; this release is what
  finally ships it, replacing a hardcoded `>$13.99M` string in the deceased-
  checklist generator with a value computed from `US_ESTATE_EXEMPTION_2026`.
  Tracks TaiganJP watched fact `us-estate-exemption` (tier A, IRS).

### Notes

Both figures had been hand-patched into the hosted TaiganJP demo copy without
going upstream, so the downloadable release still carried the old values. Fixed
at source instead; see the ship procedure in the TaiganJP README.

## [1.0.3] — 2026-06-08 — Site-consistency pass (drift audit vs TaiganJP)

### Accuracy

Audited the tool against the TaiganJP guide site to eliminate factual drift.
The two were already ~95% consistent; the corrections below close the gaps —
most in modules the earlier fact-check passes hadn't touched.

- **Treaty articles (Veteran module) corrected.** Government / military
  pensions fall under **Article 18** of the 2003 US-Japan treaty, not Article
  17 (which covers private pensions + Social Security). And VA disability's
  Japan tax treatment is reframed from a false "exempt under Article 19" to
  the correct **unsettled** position — matching the site's VA-disability guide.
- **US estate-tax exemption — 2026 = $15M.** OBBBA made the higher exemption
  permanent; removed the stale "~$7M 2026 sunset" note.
- **Medicare Part B — $202.90 everywhere.** Six prose/help strings still read
  "$195+/mo"; now consistent with the rest of the app (EN + JP).
- **FEIE 2026 = $132,900** added; **Social Security wage base** updated to
  **$184,500 (2026)**; **高額療養費** now notes its caps are under active
  revision for 2026-27; the WEP/GPO label corrected to "signed Jan 2025."
- **国籍留保 added.** New coverage of the 3-month overseas-birth nationality-
  reservation deadline — which, unlike the age-20 choice, is actually enforced
  — closing a gap the site covered and the tool didn't. EN + JP + glossary.
- **Offline FX + minor figures.** The 2025 Treasury FX fallback is now the full
  official rate set (all currencies; matches the FBAR calculator). IRMAA
  thresholds updated to 2026 ($109K / $218K); the §877A covered-expatriate
  average-tax figure aligned to $206K (2025).

## [1.0.2] — 2026-06-08 — Nationality-choice framing + calendar fix

### Accuracy

- **国籍選択 (nationality choice) reframed to match the law's real teeth.**
  Article 14 is a non-penalized "duty of effort" (努力義務): missing the
  date carries no fine and no automatic loss of Japanese nationality —
  that can happen only after a Ministry of Justice written demand (催告)
  goes unanswered for a month, and that demand has never been issued to
  anyone. The Action Center no longer shows a red "OVERDUE" alarm once the
  date passes; it shows a calm, dismissible informational note (no action
  forced) that explains this and how to confirm status via the 戸籍.
- **Added the Article 11 vs Article 14 distinction.** Article 11 (automatic
  loss of Japanese nationality on VOLUNTARILY acquiring a foreign one) is
  the provision with teeth — and it does NOT apply to someone who was dual
  from birth. Now stated explicitly so the two aren't conflated.
- **Clarified that filing 国籍選択届 selecting Japanese does not renounce
  US citizenship** (separate consular act; Article 16 only asks you to
  "endeavor"). EN + JP.
- **Bug fix:** the exported calendar (.ics) event for the choice date was
  still computed at birth + 22 years even after the v1.0.1 deadline fix —
  corrected to age 20 (dual-from-birth), matching the in-app deadline.

## [1.0.1] — 2026-06-08 — Fact-check corrections + demo hardening

### Accuracy (independent fact-check)

An independent source-verification audit (issuing-authority sources only,
plus an adversarial second pass) confirmed the underlying legal/tax
reasoning is sound — 20 of 22 external claims verified exactly. The fixes
below are time-decaying values that had drifted, plus one stale statute.

- **国籍選択 (nationality choice) deadline — corrected to current law.**
  Japan's Nationality Act Article 14, amended 2022-04-01: dual nationality
  acquired before age 18 must be chosen by age **20** (not 22); acquired at
  or after 18, within 2 years. Updated the deadline math, the onboarding
  age bands, the glossary, and every EN/JP string. (Deadline tracking is
  the Family module's core purpose, so this was the top-priority fix.)
- **FBAR penalties — current figures, per *Bittner*.** Non-willful up to
  **$16,536 per report** (per report, not per account, after *Bittner*
  2023); willful the greater of **$165,353** or 50% of the balance.
- **Treasury year-end FX rates — corrected and now auto-fetched.** Fixed
  2025 JPY (150.27 → **156.61**) and set every year's JPY to the exact
  official rate. The FBAR module now auto-fetches official rates from the
  Treasury Fiscal Data API when opened (not at app boot); the corrected
  hardcoded table is the offline fallback.
- **Medicare Part B premium — $202.90 (2026)** (was an inconsistent
  $175 / $185 across strings).
- **結婚・子育て資金一括贈与** flipped back on — extended to 2027-03-31 by
  the FY2025 reform (had been marked expired).
- **教育資金一括贈与** rendered as closed to new contributions after
  2026-03-31 (the FY2026 reform did not extend it; funds contributed by the
  deadline remain covered).
- **FEIE** now shows $130,000 (2025) alongside $126,500 (2024).
- **民法 statutory-heir citation** corrected to §887, §889, §890 (§888 was
  deleted in 1962).
- **Single source of truth.** The time-decaying values now live in
  `src/scripts/constants.js`, each stamped with its issuing-authority
  source and verified date, and tracked in `docs/CLAIM-LEDGER.md`. Annual
  recheck batch: mid-January.

### Hosted demo hardening

- **Locked down the live demo.** On the hosted preview only (never on a
  downloaded copy), the Settings API-key field is disabled, AI calls are
  blocked at the client, and backup restore is turned off — so a visitor
  can't paste a real API key or load real data into a copy they don't
  own.
- **Privacy-friendly demo analytics.** The public demo loads GoatCounter
  (cookieless, no personal data; aggregate page views plus a count of
  download-link clicks) so the author can gauge interest. The snippet is
  injected only into the GitHub
  Pages copy at deploy time; the downloaded / release build contains no
  analytics code whatsoever, and any ad-blocker blocks it. See Privacy.

## [1.0.0] — 2026-06-01 — Initial release

The first public release of Taigan Bridge — a single-file financial,
tax, estate, and health planning organizer for U.S. persons living in
Japan. Everything below ships in this build.

### Core architecture

- **Single-file HTML** distribution. Runs from `file://`, no install,
  no signup, no server. Open the file, the app loads.
- **Local-only state.** Every record lives in your browser's
  `localStorage`. The author has no analytics, no telemetry, no
  tracking. One-click JSON export and one-click full delete.
- **Bilingual EN / JP.** Every UI string, every prompt, every
  notification. Furigana annotation on inline JP terms. JP rendering
  reviewed for naturalness with a native speaker.
- **Track-based onboarding.** A short branching wizard determines
  which modules apply to your situation (SOFA contractor, JP
  spouse, retiree, dual-citizen children, JP property owner, etc.)
  so the dashboard surfaces only what's relevant.
- **BYO Claude API key.** AI-assisted features (document extraction,
  enrichment, Ask Taigan) connect directly from your browser to
  Anthropic using a key you provide. Per-feature consent + a daily
  spend cap.

### Modules

- **Net Worth + Assets** — multi-currency account tracking, year-end
  snapshots with side-by-side YoY review, beneficiary review,
  tax-loss harvesting scanner (Q4), PFIC scan. AI-assisted
  statement extraction from images / PDFs with optional chained
  institution-info enrichment.
- **FBAR (FinCEN 114)** — full year-by-year filing tracker with
  Treasury year-end rates, multi-filer households, vision import
  for passbooks + bank statements, 14-card Filing tab including
  Form 114a generator, late-filing explanation generator, and an
  AI FBAR Advisor Q&A backed by your sanitized FBAR context.
- **Tax Coordinator** — bilingual deadline calendar, forms
  applicability assessment (1040, 2555, 1116, 8938, 8621,
  確定申告), document checklist with Document Vault sync,
  JP-side filing-responsibility split for SOFA + JP-spouse
  households, FEIE-vs-FTC decision support, PFIC alerts, and a
  CPA briefing markdown generator. Vision import for W-2 and
  源泉徴収票.
- **Projections** — long-horizon scenario modeling with NIIT,
  IRMAA, state tax, Roth conversion ladder, QBI, Section 603
  catch-up transitions, scenario compare, monthly view.
  Treaty-aware tax handling and approach-based optimizers.
- **Decumulation** — Social Security claiming strategy with
  WEP/GPO repeal handling, JP pension vesting paths (国民年金 /
  厚生年金 / 追納 / 任意加入 / 合算 / カラ期間), RMD timing,
  healthcare bridge planning. Vision import for 年金定期便
  and SSA statement.
- **SOFA Roth Sequencing Planner** — five-tab planner (Overview,
  Profile, Accounts, Sequence, Risks) for the high-stakes window
  between SOFA status and 住民票 registration. Cost-of-mistake
  warnings before each critical action.
- **Estate** — JP statutory shares (民法 §887, §889, §890) auto-derived
  from family composition, inheritance tax estimation with
  小規模宅地等の特例, will tracker cross-referenced with Document
  Vault, 戸籍 handling for foreign decedents, Letter of Instruction
  generator, and a renunciation / exit-tax (§877A) section.
- **Property** — JP + U.S. real estate with 固定資産税 tracking,
  §121 / §469 / §1250 cross-border treatment, U.S. rental income
  with FEIE / FTC routing, 古民家 / 農地 inheritance scenarios.
  Vision import for 固定資産税通知書.
- **Family** — passport renewal tracking with vision import
  (令和 → ISO conversion handled), 国籍選択 (Japanese Nationality
  Law Article 14) deadline tracking for dual-citizen children,
  education savings (529 vs 教育資金一括贈与), gift pre-positioning
  vehicles (暦年贈与 / 教育資金一括贈与 / 結婚・子育て /
  相続時精算課税), renunciation tracking.
- **Veteran** — VA benefits, FMP for service-connected care
  abroad, TRICARE Overseas, Post-9/11 GI Bill timing,
  survivor benefits (DIC / SBP), VGLI 485-day deadline. All
  status-aware (active / reserve / retired / separated).
- **Healthcare** — Medicare Part B / IRMAA tracking with
  IEP / SEP guidance, FEHB / TRICARE / FMP coverage routing,
  Japan NHI / SHI premium estimation, long-term-care
  (介護保険) timing.
- **Health Tracker** — exam history, lab results with bilingual
  reference ranges and AI-generated explanations, dental
  periodontal tracking with per-tooth findings + trend
  sparklines, medication list with interaction warnings,
  insurance card capture, invoice import, care episodes,
  and a printable Year-in-Review.
- **Document Vault** — inventory of where every important
  document lives (passport, will, deed, insurance, tax returns)
  with AI document classification, expiry alerts, bulk import.
- **Contacts** — unified address book that auto-pulls from
  every other module (medical providers, insurance plans,
  family, professionals) plus built-in Japan emergency numbers
  and onboarding-driven contacts (US Embassy Tokyo, AMINET, VA).
- **Consultations** — track CPAs, 税理士, lawyers, immigration
  attorneys you've engaged. Per-meeting log + follow-up
  reminders. Surfaces "have you consulted on X?" prompts based
  on your data.
- **Resident** — non-SOFA Japan-resident specific: 確定申告 prep,
  permanent residency timing, 10-year worldwide-asset clock,
  ふるさと納税, 住宅ローン控除, 国民健康保険.
- **FX & Cross-Border Banking** — live mid-market USD/JPY
  reference (Frankfurter / Cloudflare / open.er-api fallback
  cascade), Treasury rate (used for FBAR + all calculations),
  bidirectional transfer-cost calculator (USD→JPY and JPY→USD)
  across major remittance platforms (Wise, Revolut, SBI Sumishin,
  Sony Bank, Schwab International, etc.) with FBAR threshold
  callouts.
- **Action Center** — the "what should I do today?" surface that
  aggregates time-sensitive items from every module: FBAR
  deadlines, document expiries, RMD windows, passport renewals,
  backup overdue. Dashboard widget rows are clickable for direct
  navigation.
- **Sharing & Backup** — Spouse Handoff HTML (bilingual when a
  JP spouse is detected), Survivor Guide formatted for printing
  and storing with the will, Advisor JSON, full-state backup
  with optional auto-prompt schedule.
- **Ask Taigan** — opt-in AI assistant with read-only access to
  your Taigan Bridge state for situation-specific questions in
  either language.

### AI integration architecture

- **Per-feature consent gates** — each AI feature is opt-in via
  Settings, with four global modes: Full, Per-call confirm,
  Vision only, Off.
- **Chained workflows** — when an AI step has a logical successor
  (e.g., dental invoice extraction → provider info enrichment),
  the chain runs automatically with a visible opt-out checkbox.
  Documented in the chain-by-default architectural rule.
- **Image / PDF vision** wired into every module that ingests
  structured records: Assets, FBAR, Document Vault, Health
  Tracker (exams, dental, invoices, insurance cards), Family
  (passports), Property (固定資産税通知書), Tax (W-2 /
  源泉徴収票), Decumulation (年金定期便, SSA statement).
- **和暦 → ISO date conversion** (令和 / 平成 / 昭和) handled
  in every prompt that touches Japanese documents.
- **Daily spend cap** (default $5 / day, configurable) prevents
  runaway costs from stuck loops.

### Distribution & updates

- **GitHub Releases as the official channel.** Each release attaches
  a single `taigan-bridge-vX.Y.Z.html` you download and open from
  your own disk.
- **Hosted demo, clearly fenced.** A static preview is published to
  GitHub Pages for try-before-you-download. When the app detects it's
  running from a non-`file://` origin it pins a red "LIVE DEMO"
  banner, auto-loads a fictional sample household, and re-seeds it on
  refresh — so the shared preview can't be mistaken for your private
  copy, and nobody accidentally enters real data into it. The demo
  behavior is a complete no-op when you open your downloaded file.
- **Opt-in update notifications.** A downloaded copy can check once
  per day whether a newer release has shipped and surface a
  dismissable banner with a download link. Off until you say yes via
  a one-time consent prompt; togglable anytime under Settings →
  Updates; never auto-updates anything — you always download and
  replace the file yourself. See the Privacy note for exactly what
  the check sends.
- **Support the project (optional).** A footer "Tips" link and an
  About-page chooser point to Ko-fi and Buy Me a Coffee. No tip is
  ever expected or required; every feature works the same regardless.

### Privacy

- No analytics. No telemetry. No tracking pixels. No fonts loaded
  from a CDN. No outbound network requests at boot on a fresh install.
- Optional outbound calls only on explicit user action or opt-in:
  Treasury / live FX rate fetches (no PII), Claude API calls (your
  key, your prompts), and — only if you enable it — the daily update
  check.
- **Update-check disclosure.** If you opt into update checks
  (Settings → Updates, off by default), the app fetches a small static
  `version.js` via the jsDelivr CDN at most once per day. The request
  sends nothing about you — no account, no usage data, no identifying
  query parameters. Because jsDelivr publishes aggregate, anonymous
  hit counts for public files, the author can see a coarse tally of
  how many installs check for updates. That is the only usage signal
  that exists anywhere in the app; it is opt-in and carries no
  identifying information. Turn the toggle off and even that stops.
- Forensic build identifiers and canary markers embedded in the
  distribution for the purpose of identifying unauthorized copies.

### License

Free for personal, non-commercial use. Redistribution and
modification require written permission. See `LICENSE.md`.
