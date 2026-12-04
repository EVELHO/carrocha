# Que carro?

Web app (and iOS/Android app) that helps people in Portugal choose a car by what matters to them, then pay for a specialist to go and see it with them. Built with Expo (SDK 58), Expo Router and Supabase; the web version is hosted on Vercel.

- **Guests** answer three questions and see their top three cars.
- **Free account** unlocks the full ranking, car details, used cars year by year, the guide, saved cars and the loan simulator.
- **Revenue:** paid inspection services (Ver carro) and loan referrals to a partner lender.

## Go live: one-time setup (about 30 minutes)

Run `npm run check-live` at any time to see what is still missing. Vercel prints the same list at the top of every build log.

### 1. Supabase (accounts and requests)

1. Create a free project at [supabase.com](https://supabase.com). Choose an **EU region** (for example Frankfurt): the Privacy Policy says data stays in the EU.
2. **SQL Editor** → paste all of `supabase/schema.sql` → Run.
3. **Authentication → URL Configuration**
   - Site URL: your address, for example `https://carrocha.vercel.app`
   - Redirect URLs: add `https://carrocha.vercel.app/**` (and your own domain later)
4. **Authentication → Emails**
   - Paste `supabase/emails/confirmar.html` into *Confirm signup* (subject: `Confirme a sua conta Que carro?`).
   - Paste `supabase/emails/recuperar.html` into *Reset password* (subject: `Nova palavra-passe Que carro?`).
   - **SMTP settings:** turn on a custom SMTP sender (for example Resend or Brevo, both have free plans). Supabase's built-in sender only sends a few emails per hour and is meant for testing.
5. **Project Settings → API**: copy the *Project URL* and the *anon public* key.

### 2. Vercel

1. Project → **Settings → Environment Variables**, for Production and Preview:
   - `EXPO_PUBLIC_SUPABASE_URL` = the Project URL
   - `EXPO_PUBLIC_SUPABASE_ANON_KEY` = the anon public key (safe to expose: the database rules protect the data)
   - `EXPO_PUBLIC_SITE_URL` = your address, for example `https://carrocha.vercel.app` (used in link previews)
2. **Deployments → Redeploy**.
3. Optional: **Settings → Domains** to add your own domain (e.g. quecarro.pt). Then update the Supabase Site URL and Redirect URLs, and `EXPO_PUBLIC_SITE_URL`.

### 3. Business details (legal pages)

Fill in `src/constants/business.ts`: company name, NIF, address and contact email. They appear in the Privacy Policy and the Terms. The texts in `src/app/privacidade.tsx` and `src/app/termos.tsx` are a solid starting point, but have a lawyer read them before launch.

- **Loan requests** stay hidden until you add the Banco de Portugal registration number of a credit intermediary (yours, or a partner's you work under) in `intermediarioCredito`. The monthly-payment simulator shows either way.
- **Livro de Reclamações:** register the business at [livroreclamacoes.pt](https://www.livroreclamacoes.pt). The app already links to it.

### 4. Handling requests

New requests land in Supabase → **Table Editor**: `service_requests` (paid help) and `loan_requests` (credit). Use the `estado` column to track each one.

To get an email for each new request: Supabase → **Database → Webhooks** → on insert into `service_requests` → send to an email or automation service (Zapier, Make, n8n).

## Run it locally

```bash
npm install
cp .env.example .env   # then put your Supabase URL and anon key in .env
npx expo start         # press w for the browser, or scan the QR code with Expo Go
```

Checks before committing:

```bash
npx tsc --noEmit
```

## Where things live

- `src/data/cars.ts`: every car, score, price, "Bom saber" warning and guide tip. Edit this file to change the content.
- `src/data/money.ts`: service names and prices, loan reference rate and terms.
- `src/constants/business.ts`: company details for the legal pages.
- `src/components/guest-flow.tsx`: the three-question flow for guests. `src/components/gate.tsx`: the "create a free account" card.
- `src/app/(tabs)/`: Escolher, Usados, Guia, Ver carro. `src/app/conta.tsx`: sign up, sign in, saved cars, delete account.
- `src/state/account.tsx`: accounts and saved cars (Supabase). `src/state/prefs.tsx`: priorities and filters, kept on the device.
- `supabase/schema.sql`: database tables and access rules.

## Still to decide

- Car prices and scores are estimates and should be checked against real sources.
- Service prices (29 / 89 / 199 €) are placeholders to test with real customers.
- App Store and Google Play need Apple and Google developer accounts and an EAS build (`npx eas-cli@latest build`).
