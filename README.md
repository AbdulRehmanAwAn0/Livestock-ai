# NutriHerd 🌿

**Har janwar ka sahi khana, ek photo se.**
*The right feed for every animal, from a single photo.*

NutriHerd is an AI-powered dairy-nutrition web application for Pakistani
farmers. A farmer takes or uploads **one photo of a cow or buffalo**; the
system identifies the species and breed, asks for a few animal details
(gender, age, weight, daily milk, pregnancy status, goal), and generates an
exact **daily diet plan in kg/day** — wanda (concentrate), green fodder,
bhusa (wheat straw) and mineral mixture — using its own nutrition rule
engine. No photo? Manual entry produces the same plan.

| | |
|---|---|
| **Live app** | https://livestock-ai-iota.vercel.app/ |
| **GitHub repository** | https://github.com/AbdulRehmanAwAn0/Livestock-ai |
| **Author** | Abdul Rehman — BS Robotics & AI (solo project) |
| **Scope** | Cows and buffaloes only (Pakistani dairy breeds) |

---

## Problem

Most small dairy farmers in Pakistan feed animals by guesswork. Over-feeding
wanda wastes money; under-feeding green fodder and minerals reduces milk
yield, weight gain and fertility. Existing apps are usually in English,
assume foreign breeds/feeds, or give generic advice with no exact quantities.
NutriHerd targets this gap: local breeds, local feeds (wanda, bhusa, green
fodder), Urdu + English interface, and exact kg/day quantities computed from
the animal's own weight, milk yield and goal.

## Features

- **AI photo identification** — Google Gemini vision returns species, breed
  and a confidence score as structured JSON, validated with Zod. If
  confidence is below 60% or the photo is unclear, the app asks for manual
  entry instead of guessing.
- **Take a Photo** — opens the phone's rear camera directly
  (`capture="environment"`); **Choose File** uploads from the gallery;
  **Manual Entry** needs no photo and works even if the AI service is down.
- **Diet rule engine** — feed quantities come from NutriHerd's own
  dry-matter nutrition formulas, never from LLM guessing (see
  [Diet formula](#diet-formula-summary)).
- **Pakistani breeds** — Cow: Sahiwal, Cholistani, Dhani, Friesian, Friesian
  Cross, Sahiwal Cross, Cholistani Cross, Brahman, Kankrej, Sibbi,
  Tharparkar. Buffalo: Nili-Ravi, Kundi, Murrah, Surti. Otherwise
  Mixed/Unknown.
- **Animal profiles** — add/edit/delete animals; each animal page shows its
  Daily Diet Plan. "Increase Milk" goal is automatically removed for male
  animals.
- **Dashboard** — herd overview, goal charts and a Daily Diet Plans section
  showing feed names and kg/day for every animal.
- **History** — every scan/diet plan is saved per user and can be reopened.
- **Authentication + email OTP** — registration with strict official-email
  validation (fake/disposable emails blocked, typo suggestion), then a
  6-digit OTP code by email (10-minute expiry, 5 attempts, 60-second resend
  cooldown). Passwords are bcrypt-hashed; data is isolated per user.
  Password fields have a show/hide eye toggle.
- **Paid plans with free trial** — 3-day free trial, then Basic
  Rs 5,000/month (standard formula), Farmer Rs 9,000/month (advanced
  stage-aware feed formula), Farm Rs 16,000/month (everything + calcium,
  vitamin and salt recommendations). Payment is manual via JazzCash;
  the admin activates 30 days after receiving the payment screenshot.
- **Admin dashboard** (`/admin`) — protected, admin-email only. Totals
  (users, animals, diet plans, scans today, new users), species/goal/breed
  charts, searchable users table with plan + verification status, recent
  scans/animals, plan activation, manual email verification and deletes.
- **Urdu + English** — full bilingual interface with RTL Urdu layout.
- **Mobile-first landing page** — auto-swiping real breed photos
  (Sahiwal, Friesian, Nili-Ravi, Kundi) in a seamless continuous loop,
  pricing, FAQ; lightweight, no heavy 3D, fast on low-end phones.

## How it works

```
Take photo / upload / manual entry
        │
        ▼
Validate image (type, size, compress to JPEG in browser)
        │
        ▼
Gemini vision ──► structured JSON { species, breed, confidence, visibleFeatures }
        │                     │ confidence < 60% or unclear
        │                     ▼
        │               Manual entry form
        ▼
Farmer details: gender, age, weight, daily milk, pregnancy, goal
        (increase milk / breeding / weight gain)
        │
        ▼
Diet rule engine (dry matter → wanda → green fodder + bhusa → minerals)
        │
        ▼
Diet plan saved ──► result page + animal profile + dashboard + history
```

## Diet formula summary

All quantities are deterministic and explainable:

1. **Dry matter (DM):** 3.0% of body weight/day for a lactating female,
   2.5% otherwise.
2. **Wanda (concentrate):** 1.5 kg maintenance + 1 kg per 2.5 L of milk;
   +1 kg if the goal is weight gain. Wanda is ~90% DM.
3. **Remaining DM** (total DM − wanda DM) is split 60:40 between green
   fodder (~20% DM) and bhusa (~90% DM), then converted back to fresh
   (as-fed) kg.
4. **Mineral mixture:** 75 g/day.

Plan tiers adjust the same engine: **Farmer/Farm** add lactation-stage
awareness (DM 3.2%/3.0%/2.8% by milk level, small wanda adjustments,
pregnancy support, safety cap of wanda at 60% of DM). **Farm** additionally
computes calcium (DCP) `50 + 5×milk L` g/day (cap 150 g), vitamin premix
(A/D/E) `25 + milk L` g/day (cap 50 g) and salt 30–50 g/day.

**Worked example** — 400 kg cow, 10 L/day milk, goal = increase milk:

| Item | Amount/day |
|---|---|
| Dry matter | 12.0 kg |
| Wanda | 5.5 kg |
| Green fodder | 21.2 kg |
| Bhusa | 3.1 kg |
| Mineral mixture | 75 g |

## Tech stack

| Layer | Technology |
|---|---|
| Frontend + backend | Next.js (App Router, JavaScript), React, Tailwind CSS |
| Database | MongoDB Atlas via Mongoose (User, Animal, Scan models) |
| AI vision | Google Gemini API (`gemini-2.5-flash`), structured JSON + Zod validation |
| Auth | Cookie sessions, bcryptjs password hashing, email OTP via Resend |
| Charts | Chart.js / react-chartjs-2 |
| Deployment | Vercel (auto-deploy from GitHub `main`) |

## Project structure

```
app/          Pages and API routes (scan, animals, dashboard, history,
              pricing, admin, login/register/verify-email)
components/   Navbar, BreedCarousel, ScanClient, AnimalForm, ResultCard,
              AdminDashboardClient, PasswordField, ...
lib/          diet.js (rule engine), ai.js (Gemini), auth.js, otp.js,
              plans.js, admin.js, validators.js, i18n.js, stats.js
models/       User.js, Animal.js, Scan.js (Mongoose schemas)
scripts/      test-diet.mjs, test-plans.mjs, test-otp.mjs
docs/         Evaluation and testing notes
```

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your own values (names only in example)
npm run dev                  # http://localhost:3000
```

### Environment variables (names only — never commit real values)

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | Long random string for signing session cookies |
| `GEMINI_API_KEY` | API key from Google AI Studio |
| `AI_MODEL` | `gemini-2.5-flash` |
| `ADMIN_EMAILS` | Comma-separated emails allowed to open `/admin` |
| `RESEND_API_KEY` | Resend API key for email OTP codes |
| `EMAIL_FROM` | OTP sender, e.g. `NutriHerd <noreply@yourdomain.com>` |
| `PAYMENT_ACCOUNT` | JazzCash/EasyPaisa text shown on `/pricing` |
| `PAYMENT_WHATSAPP` | WhatsApp number for payment screenshots (optional) |

On Vercel, add the same variables under **Settings → Environment Variables**
and redeploy. The admin account is simply a normal registered account whose
email is listed in `ADMIN_EMAILS`; an **Admin** link then appears in the
navbar. Note: OTP emails to other users require a verified domain in Resend
and `EMAIL_FROM` set to that domain; until then the admin can manually verify
users from `/admin`.

## Tests

```bash
node scripts/test-diet.mjs    # 10 diet cases (5 basic + 5 tier cases)
node scripts/test-plans.mjs   # 10 trial/plan access cases
node scripts/test-otp.mjs     # 10 OTP rule cases
npm run lint
npm run build
```

All 30 unit checks pass. Breed-identification accuracy has **not** been
measured yet; a 30-photo held-out evaluation set (2 photos per breed) has
been prepared and will be run against the live app, with errors reported
honestly (see `docs/EVALUATION.md`).

## Test accounts (for instructor)

> Fill in before submission. Passwords are shared with the instructor
> separately (e.g. in the submission form) — **never commit passwords here.**

| Role | Email | Notes |
|---|---|---|
| Demo user | `demo@…` *(to be filled)* | Has sample animals + diet plans |
| Admin | `admin@…` *(to be filled)* | Email listed in `ADMIN_EMAILS`; opens `/admin` |

## Screenshots

> To be added before submission: landing page, scan (Take a Photo / Choose
> File / Manual), diet-plan result, dashboard, animal profile, pricing,
> admin dashboard. Save images under `docs/screenshots/` and link them here,
> e.g. `![Landing](docs/screenshots/landing.png)`.

## AI tool declaration

This project was built with the help of AI coding assistants (including
Muse), used for code generation, debugging and documentation. The design
decisions, scope, pricing and feature direction are the author's; the author
can explain and modify the code. The application's own AI feature is the
Gemini vision breed-identification pipeline described above; all diet
quantities are computed by the project's own rule engine, not by an LLM.

## Limitations

- Cows and buffaloes only; no goat/sheep, marketplace or mobile app yet.
- A photo alone cannot determine exact age, weight or health; farmer-entered
  weight/milk data drives the diet calculation.
- Breed accuracy is not yet measured on a labelled evaluation set.
- Green fodder is modelled at a fixed 20% dry matter; real values vary by
  fodder type and season.
- Payments are manual (JazzCash screenshot + admin activation); no payment
  gateway yet.
- OTP delivery to arbitrary inboxes needs a verified sending domain.

## Future work

- Run the 30-photo breed evaluation and publish accuracy; user testing with
  farmers.
- Feed-cost calculator (Rs/day per animal), milk & weight tracking trends,
  breeding/pregnancy reminders.
- Forgot-password via the same OTP system; automatic JazzCash/EasyPaisa
  payment gateway.
- Goat and sheep support; Urdu voice guidance.

## Disclaimer

NutriHerd provides general feeding guidance for cows and buffaloes. It does
not diagnose or treat illness — always consult a qualified veterinary doctor
for sick animals or before starting supplements for pregnant animals.

---

Built by Abdul Rehman — solo project, BS Robotics & AI.
