# Carrocha 2.0, Phase 0: audit and plan

Status: proposal for approval. No code was changed in Phase 0.
Date: 5 December 2026. Repository: EVELHO/carrocha, `main` at 245d708.

---

## 1. Current architecture

| Layer | What exists |
|---|---|
| App | Expo SDK 58, Expo Router 58 (file routes in `src/app`), React Native 0.88, React 19.3, TypeScript strict. One codebase for web, iOS and Android. |
| Web hosting | Vercel, static single-page export (`expo export -p web`), SPA rewrite, security headers. `scripts/check-live.js` runs before every build and stops it if a secret key is set. |
| Native | Configured (`pt.quecarro.app`), never built or tested on a device. No EAS project. |
| Backend | Supabase only: Auth (email + password), Postgres with row-level security (RLS), one RPC. No server code: no Edge Functions, no API routes, no background jobs. |
| Database | `supabase/schema.sql`, applied by hand. Tables: `saved_cars`, `service_requests`, `loan_requests`; function `delete_my_account()`. No migrations tooling, one environment (production). |
| Car data | Static TypeScript in `src/data/cars.ts`: 21 new models, 32 used generations, 9 priority scores each, one engine per entry. Prices are our estimates. |
| State | `PrefsProvider` (priorities, filters; device only) and `AccountProvider` (Supabase session, saved cars). No data-fetching library. |
| Design | `src/constants/theme.ts`: road yellow `#ffcc00`, asphalt `#1b1d22`, light and dark tokens, Archivo / Archivo Black. Shared UI in `src/components/ui.tsx` (Txt, Chip, Button, Check, ScoreBars, Note) plus Gate, LegalLinks, PriorityStrip. `@expo/ui` is installed but unused. |
| Navigation | 4 tabs: Escolher, Usados, Guia, Ver carro (native tabs on iOS/Android, custom tab bar on web). Sheets: car detail, district, account, credit request. Pages: privacy, terms, diagnosis, new password, 404. |
| Payments | None. |
| Analytics | None. |
| Tests | None. No test runner, no lint config (`expo lint` cannot set itself up from this environment). |
| Email | Supabase Auth emails only. Nobody is notified when a request arrives. |

Note on the brief: the visual identity is mostly white screens with yellow bands and asphalt cards, plus a dark mode that follows the phone. The brief describes "dark background". I will keep the identity as it actually is unless you say otherwise.

## 2. Skills used and why

| Skill | Used for |
|---|---|
| frontend-design (the "frontenddesigner" skill; mandatory) | Information hierarchy, navigation, layouts, empty/loading/error states, copy rules. Its main rules for this project: one memorable element per screen, plain copy written from the user's side, no template chrome. |
| superpowers:writing-plans | Format of the per-phase implementation plans (file map, interfaces, tests first). Each phase gets its own detailed plan after you approve this one. |
| expo:expo-overview, expo-router, expo-ui, expo-design-system, expo-data-fetching | Tab and stack structure, sheets, native form controls (`@expo/ui`: pickers, date picker, switches, grouped forms), extending the existing theme rather than adding a second one, data fetching patterns. |
| superpowers:test-driven-development, superpowers:verification-before-completion | Test-first for state machines, RLS and money logic; proof before reporting a phase as done. |
| claude-security:claude-security | Security scan of the diff in Phase 5 (and before each phase ships). |

Not available: no dedicated backend, database, API-design or UX-research skill. For those I will rely on standard engineering practice (Postgres constraints, RLS tests, state machines in the database).

## 3. What can be reused

- **Accounts.** Supabase Auth, `AccountProvider`, the account screen, password reset, and account deletion (to be extended to cover garage data and files).
- **Data access pattern.** RLS on every table, writes allowed only through checked inserts. `delete_my_account()` is the model for other privileged operations.
- **Request pattern.** `service_requests` (Ver carro) is already a booking request with a status column and consent. Maintenance bookings and insurance referrals extend this pattern with partners, histories and status transitions.
- **UI.** Theme tokens, Txt/Button/Chip/Check, `Gate` (for sections that need an account), `LegalLinks`, the district list `DIST`, the service picker pattern in `ver.tsx`, form fields and validation in `conta.tsx` and `credito.tsx`, the error screen and the 404 page.
- **Catalogue.** `cars.ts` models as a starting point for "choose your car", once IDs are stable (see risks).
- **Build safety.** `check-live.js` (go-live checklist, secret-key guard) and the `/diagnostico` page.

## 4. Navigation and UX

### Problem

The brief asks for five sections (Escolher, Encontrar, Manutenção, Seguros, A minha garagem). The current tabs Usados, Guia and Ver carro must also go somewhere, and the account needs an entry point.

### Recommendation (option B): four tabs, ordered by when you need them

```
Escolher | Encontrar | Garagem | Manutenção
```

- **Escolher** = today's quiz and ranking, plus the used-cars-by-year timeline ("which model, from which year") and the guide as a section at the end.
- **Encontrar** = help to find and check a specific car: today's Ver carro service, plus links to search sites pre-filled from your choices. There are no listings of our own (see challenges).
- **Garagem** = A minha garagem: your cars, history, expenses, reminders. Insurance lives here, as a "Seguro" card on each car's profile with "Pedir proposta". For guests, this tab explains what it does and how to create a free account.
- **Manutenção** = service catalogue, workshops and bookings. Kept as a tab because people search for it ("mudar óleo Porto"), it brings new users in, and it is the main source of revenue.
- **Seguros** keeps its own page (`/seguros`), reachable from the car profile, from Garagem alerts ("o seguro renova em 30 dias") and from the home screen. It does not get a tab.
- **Account:** a "Conta" button at the top of each tab, replacing today's "A minha conta" button in the yellow band.

Why insurance gets no tab: people deal with insurance about once a year, for one specific car. At launch it may have no partner yet, and an empty tab costs a permanent slot.

**Option A**, five tabs (Escolher | Encontrar | Garagem | Manutenção | Seguros), fits within the iOS limit. "Manutenção" is tight on 360 px Android screens, and a Seguros tab would sit empty until a partner exists. It works, but it's weaker.

### Patterns for the new screens

- **Vehicle profile:** a large header with the car's name and plate in the road-sign style, then sections (Resumo, Manutenção, Despesas, Próximos), using a segmented control from `@expo/ui`.
- **Booking:** the same one-question-per-screen pattern as the guest quiz, with the road centre line as progress. Steps: vehicle → service → place → workshop → when → review.
- **Prices:** four price labels shown the same way everywhere: "Preço fixo", "Desde", "Estimativa", "Sob orçamento". Only verified partner prices carry a number.
- **States:** every list gets an empty state that says what to do. Errors use the existing `ptError` style (what happened and what to do). Loading uses skeleton rows, not spinners, on lists.

## 5. Database changes

All changes are versioned migrations (Supabase CLI, `supabase/migrations/`), tested against a local Postgres with RLS tests, and run first on a staging project. Amounts are stored as integer cents. Times are `timestamptz`.

### Foundations (Phase 1)

- **Stable catalogue IDs.** Today the IDs are positions in the list (`n0`, `u5`). Reordering the list silently swaps users' saved cars. Change to fixed slugs (`toyota-yaris-hybrid-2013`) and migrate `saved_cars` with a mapping. Catalogue data stays in code; the database stores only the ID.
- **`staff_roles`** (user_id, role: admin/ops) and **`partner_members`** (partner_id, user_id, role), with helper functions `is_admin()` and `is_partner_member(partner_id)` used by RLS.
- **`audit_log`** (who, what, which row, before/after, when). Written by triggers on commercially relevant tables only; no one can update or delete it.

### Garage (Phase 1)

- **`vehicles`**: id, user_id, catalogue_id (optional), make, model, version, first_registration (year or year-month), fuel, engine, power_hp, mileage_km, mileage_at, plate (optional), photo_path, is_primary, nickname.
  - A partial unique index guarantees one primary vehicle per user.
  - The plate is visible only to the owner, and to a partner only for a booking where the owner chose to share it.
- **`maintenance_records`**: vehicle_id, done_on, mileage_km, provider_name, partner_id/booking_id (optional), work_items (array of service IDs plus free text), cost_cents, notes.
- **`vehicle_documents`**: vehicle_id, record_id (optional), kind (invoice, inspection, insurance, other), storage path, mime type, size. Files go in a private storage bucket with one folder per user.
- **`expenses`**: vehicle_id, category (manutenção, seguro, combustível, IUC, inspeção, portagens, estacionamento, outro), spent_on, amount_cents, record_id (optional, links to a maintenance record so it isn't counted twice).
- **`reminders`**: vehicle_id, kind, due_on and/or due_km, origin, source_ref, done_at.
  - Origins: `lei` (legal rule), `fabricante` (manufacturer), `oficina` (workshop), `utilizador` (you).

### Maintenance (Phase 2)

- **`services`**: slug, name, group (básica / adicional), description, what_to_confirm. Seeded with the 12 services from the brief. Descriptions only, never prices.
- **`partners`**:
  - Identity and contact: name, legal_name, NIF, category (oficina, mecânico, inspeção, mediador_seguros, stand), email, phone, address, district.
  - Coverage: coverage_districts.
  - Status and authorisation: status (proposto, ativo, suspenso, inativo), authorization_ref, required for insurance partners. Other qualifications go in a separate table.
- **`partner_agreements`** (admin only): model (comissão %, margem, taxa fixa), rate, fixed fee, valid_from/to.
- **`partner_services`**: partner, service, price_type (fixo, desde, estimativa, sob_orçamento), price_cents, includes, duration_min, verified_by, verified_at, valid_until.
  - A price is shown only when price_type is not sob_orçamento, it is verified, and it hasn't expired. The database enforces this.
- **`bookings`**:
  - What and for whom: user, vehicle, service, partner (optional while pending assignment), district.
  - When: preferred slots, scheduled_at.
  - Price: a snapshot of the price shown and its type, the price confirmed by the workshop, and the final price.
  - Status: rascunho, pendente, aceite, recusada, agendada, em_curso, concluída, cancelada.
  - Sharing: share_plate, consent_id.
- **`booking_events`**: every status change, with actor and note. Status changes only through a database function that enforces the allowed transitions and who may make each one (user, partner, ops).
- **`commissions`**: one row per completed booking, calculated in the database from the agreement in force (prevista, faturada, paga). Never visible to users. Partners see only their own.
- **`reviews`**: later. Only from completed bookings, as required for verified reviews.

### Insurance (Phase 3)

- **`insurance_requests`**:
  - What: user, vehicle, partner (required, chosen explicitly), coverage (terceiros, terceiros com coberturas extra, danos próprios), preferences.
  - Driver details: only the fields that partner declares it needs.
  - Tracking: status (pendente_envio, enviado, contactado, proposta_recebida, fechado, sem_seguimento, cancelado), partner_ref, consent_id.
- **`referral_events`**: sending and partner responses.
- **`partner_integrations`**: per partner, how requests are delivered (email, API, link) and which fields it needs. Secrets live in Edge Function settings, never in the table.

### Consent (Phase 1, used by everything)

- **`consents`**: user_id, purpose, partner_id (when data goes to a named partner), the exact text version shown, granted_at, withdrawn_at, source. Purposes: contacto_pedido, partilha_oficina, partilha_seguros, comunicacoes_comerciais.
  - A booking or referral cannot be created without a matching consent row for that partner. One general checkbox never covers future sharing.

## 6. Backend and API changes

Supabase stays the backend: PostgREST plus RLS for reads and writes, database functions for anything with rules, Edge Functions (Deno, server-side) for things that need secrets or outside calls.

- **Database functions (RPC):**
  - `create_booking`, `set_booking_status`, `assign_booking` (ops): validate, check consent, write history, calculate commission on completion.
  - `create_insurance_referral`, `set_referral_status`.
  - `delete_my_account`: extended to remove garage rows. Files are removed by the Edge Function below.
- **Edge Functions:**
  - `notify`: email to partner and user on new and changed requests. Needs an email provider (Resend or similar).
  - `dispatch-insurance`: adapter per partner, email first, API later.
  - `delete-account-files`: removes storage files on account deletion.
  - `retention`: a daily job (pg_cron) that deletes old requests, as the Privacy Policy promises (12 months).
- **Rate limiting:** a database trigger limits requests per user per hour. Maintenance bookings and insurance referrals require an account.
  - Today's anonymous Ver carro form has no protection. Add Cloudflare Turnstile (Supabase supports it), or require an account.
- **Validation:** CHECK constraints and length limits in the database (as today), plus the same checks in the forms.
- **Partner area:** the same app, routes `/parceiro/*`, visible only to partner members. Admin: routes `/admin/*` for staff roles. Web first. Until Phase 4, admin work can be done in Supabase Studio.
- **Data fetching:** add TanStack Query only if the garage screens need caching and refetching. Decide in Phase 1, don't add it upfront.
- **New packages (Expo modules only):**
  - `expo-image-picker` and `expo-image-manipulator`: car photo, re-encoded on the phone to strip GPS location from the photo metadata.
  - `expo-document-picker`: invoices.
  - `jest-expo` and Testing Library: unit tests.
  - Supabase CLI (dev only): migrations and local database.

## 7. Security and regulation

**Access control**
- RLS on every new table.
- Users see their own rows. Partner members see only bookings and referrals assigned to their partner, through restricted views that hide fields the partner doesn't need.
- Staff see everything.
- Automated RLS tests cover each role (anonymous, user A, user B, partner X, partner Y, admin) against a local Postgres.

**Files**
- Private buckets, signed URLs that expire, PDF/JPEG/PNG/HEIC only, 10 MB limit, photo location data removed.
- No virus scanning is available in Supabase, so files are never opened server-side and never shared with partners automatically.

**Data minimisation**
- The plate is optional, masked in lists, never sent to analytics, and shared with a workshop only when you choose to.
- Insurance asks only for the fields the chosen partner needs.

**GDPR**
- Separate consent per purpose and per partner, stored with the exact text shown and withdrawable.
- Data-sharing agreements with each partner. Workshops and insurance intermediaries are most likely independent controllers; a lawyer should confirm.
- A data protection impact assessment (DPIA) is advisable: vehicle, location, insurance and financial data together.
- The retention job enforces what the Privacy Policy says.
- Account deletion covers garage data and files.
- Privacy Policy and Terms need updating per phase.

**Insurance (Lei 7/2019, which transposes the EU Insurance Distribution Directive; regulator: ASF)**
- **The brief asks users to "compare insurance proposals". Comparing insurance products on a website counts as insurance distribution under that law, so Carrocha must not do it without being registered.**
- What Carrocha can do without registration is limited to passing a person's details, with their consent, to one named registered intermediary, without advising or helping to close the contract. The intermediary compares and proposes.
- I recommend designing it exactly that way: we show the partner's name and ASF registration, they contact the client. Any payment per referral, and the exact wording, need legal review before launch.

**Credit (existing feature, found in the audit)**
- The simulator shows a monthly payment from a reference interest rate (TAN) but no TAEG (annual cost including all charges) with a representative example.
- Portuguese consumer-credit advertising rules (DL 133/2009) require that example whenever a rate or cost is shown. Fix it, or hide the rate until a credit partner supplies a compliant example.

**Workshops and consumers**
- Prices must include VAT.
- Platform transparency rules for business partners (EU P2B Regulation 2019/1150) and Portugal's Omnibus law (DL 109-G/2021, consumer side) mean we must explain how workshops are ordered in results and say whether reviews are verified.
- Distance-contract rules apply if anything is paid online.
- Do not issue invoices from the app. Portugal requires AT-certified invoicing software, so use an external certified service.

**Commercial messages**
- Maintenance and renewal reminders about your own car are service messages. Promotions need a separate opt-in (Lei 41/2004).

## 8. Implementation plan

Each phase gets its own detailed plan (writing-plans format), runs on staging, ships behind a feature switch, and is reported back to you before the next one starts.

**Phase 1a: Foundations (needed by everything, small)**
- Staging Supabase project and environments; migrations via Supabase CLI; turn `schema.sql` into migration 0001 without changing production.
- Test setup: unit tests (jest-expo), database tests (local Postgres with RLS cases), end-to-end tests (Playwright on the web build, the approach used for the screenshots so far).
- Stable catalogue IDs plus `saved_cars` migration.
- Roles, consents table, audit log.
- Navigation restructure (option B or A, your choice) with all existing screens kept working.

**Phase 1b: A minha garagem**
- Add/edit/remove cars (from the catalogue or by make/model), primary car, photo, profile with Resumo, Manutenção, Despesas and Próximos.
- Maintenance history with documents; expenses with period totals (this month, 12 months, all time).
- Reminders only from reliable sources:
  - Legal rules: the periodic inspection (IPO) at 4 years, then every 2 years until 8, then yearly; IUC (annual road tax) due in the registration month. Both to be double-checked.
  - Dates you or a workshop enter.
  - No generic intervals.
- Account deletion extended.

**Phase 2: Manutenção**
- Catalogue of the 12 services, workshops filtered by district and service, the four price labels, booking flow (vehicle → service → place → workshop → when → review), status tracking, history.
- Minimal partner inbox (accept, decline, schedule, in progress, done). Acceptance criterion 6 needs it in this phase, not in Phase 4.
- Notification emails. Commission calculated on completion. Completed bookings write to the garage history.
- Every service is "Sob orçamento" until a workshop confirms what fits your car (see risks).

**Phase 3: Seguros**
- Referral journey from a garage car, partner configuration (required fields, delivery method), named-partner consent, status tracking, partner responses.
- Test partner on staging only. Production stays off until a real ASF-registered partner and legal review are in place.

**Phase 4: Partner management**
- Admin area: partners, agreements, service prices with verification, request inbox and assignment, booking and referral boards, commissions (accrued, invoiced, paid), simple reports (acceptance rate, response time, inactive partners).

**Phase 5: Quality**
- End-to-end tests on the main journeys, security scan, accessibility pass (screen readers, contrast, focus), performance, mobile polish, analytics checks, first native build on a real phone.

**Analytics (decide in 1a, applied in each phase)**
- Business figures come straight from the database, with no third party: cars added, bookings, acceptance rate, completed bookings, revenue and commission per booking, referrals, conversion, repeat bookings, retention from sign-in dates.
- Screen and funnel events (for example `servico_visto`, `marcacao_iniciada`) go through a small first-party events table: no user ID, no plate, no stored device identifier, so no consent banner is needed. Or use a cookieless tool (Vercel Analytics). Both options are cheap.

## 9. Risks and dependencies

1. **No vehicle technical data.** Oil specifications, filters, wiper sizes, batteries and manufacturer intervals need a licensed source (TecAlliance/TecDoc for parts, HaynesPro or Autodata for intervals), at a cost of a few hundred to a few thousand euros per year. Without it, "compatible oil/filters" and "manufacturer interval" cannot honestly be shown. Plan: the workshop confirms each booking. Plug a data provider in later through one adapter.
2. **The catalogue is a recommendation list, not a car database.** 53 entries, one engine each. Most people's cars won't be in it. The garage must accept any make, model and engine, and link to the catalogue when it matches. A full make/model/version list needs a data source (decision 3).
3. **No partners yet.** Without real workshops, Manutenção has nothing true to show, and fake providers can't go to production. The software is not the bottleneck; partner sign-up is. Suggest a concierge start: 3–5 workshops in one city, bookings confirmed by phone by your team through the partner inbox.
4. **Insurance and credit are regulated.** Both need a registered partner and legal review before going live; the code can be ready earlier.
5. **One production environment.** Sandbox data needs a staging Supabase project (free tier is enough) and a Vercel preview pointing to it.
6. **Email.** Partner and user notifications need a provider account (Resend, Brevo) and a verified sending domain.
7. **Native apps untested.** The web version has had all the testing so far; the first device build will surface issues (photo picker, file upload, push reminders later).
8. **Name.** The app, store IDs, emails and legal pages say "Que carro?"; the repo and your brief say "Carrocha". Pick one before Phase 1, because store identifiers are hard to change later.
9. **No tests today.** Phase 1a adds them first, so later phases don't break the quiz, saved cars or Ver carro.

## Decisions

Answered on 5 December 2026:
- Name: **Carrocha** (applied: app name, store IDs `pt.carrocha.app`, page title, share image, emails, legal pages).
- Navigation: option B (4 tabs, Seguros inside Garagem), my recommendation.
- Garage car list: catalogue plus free make/model entry.
- Ver carro prices: shown as starting prices ("a partir de"); a person confirms the final price before booking (applied).

Still open:

1. Name: Carrocha or Que carro?
2. Navigation: option B (4 tabs, Seguros inside Garagem) or option A (5 tabs).
3. Garage car list: catalogue plus free entry of make/model (free, recommended to start), or a licensed make/model/version database.
4. Technical data provider (TecDoc / HaynesPro): now, later, or never.
5. Can you create a staging Supabase project and an email-sending account (Resend)?
6. Launch city and first workshops; who on your side confirms bookings.
7. Encontrar scope: Ver carro plus pre-filled links to search sites (recommended), or dealer listings (needs dealer partnerships and feeds).
8. Analytics: database figures plus first-party events (recommended), or a third-party tool.
9. Credit simulator: add a TAEG example now, or hide the rate until a credit partner exists.
