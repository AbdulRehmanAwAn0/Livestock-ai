# NutriHerd 🌿

**Har janwar ka sahi khana, ek photo se.**
*The right feed for every animal, from a single photo.*

NutriHerd is an AI dairy-nutrition web app for Pakistani farmers. Take one photo of a cow or buffalo, NutriHerd identifies the species and breed, then builds an exact daily diet plan — wanda, green fodder, bhusa and mineral mixture in kg/day — based on weight, milk yield, pregnancy status and goal (more milk, weight gain, or breeding). No photo? Manual entry gives the same plan.

## Features

- **AI photo identification** — Gemini vision detects species/breed with a confidence score; below 60% confidence the app asks for manual entry instead of guessing.
- **Manual entry** — full diet plan without a photo; works even if the AI service is down.
- **Diet rule engine** — feed quantities come from NutriHerd's own nutrition formulas (dry-matter based), never from LLM guessing.
- **Pakistani breeds** — Sahiwal, Cholistani, Dhani, Friesian & crosses, Brahman, Kankrej, Tharparkar, Nili-Ravi, Kundi, Murrah, Surti.
- **Farm records** — animal profiles, scan history and a dashboard with goal charts, private per user.
- **Urdu + English** — full bilingual interface with RTL Urdu.
- **Animated farm landing** — lightweight CSS/SVG scene, fast on low-end phones; no heavy 3D.

## How it works

```
Photo upload → validate → Gemini vision (species, breed, confidence)
→ farmer details (gender, age, weight, milk, pregnancy, goal)
→ diet rule engine (dry matter → wanda → green fodder / bhusa → minerals)
→ plan saved to history + dashboard
```

Example: a 400 kg cow giving 10 L/day on a milk goal gets dry matter 12.0 kg, wanda 5.5 kg, green fodder 21.2 kg, bhusa 3.1 kg, mineral mixture 75 g per day.

## Tech stack

- **Next.js** (App Router, JavaScript) + **Tailwind CSS**
- **MongoDB Atlas** via Mongoose
- **Gemini vision API** (`gemini-2.5-flash`) with structured JSON + Zod validation
- Cookie-session auth with bcryptjs-hashed passwords, per-user data isolation
- Deployed on **Vercel**

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in your own values
npm run dev
```

### Environment variables

| Variable | What it is |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string |
| `AUTH_SECRET` | Long random string for signing session cookies |
| `GEMINI_API_KEY` | API key from Google AI Studio |
| `AI_MODEL` | `gemini-2.5-flash` |
| `ADMIN_EMAILS` | Comma-separated admin emails allowed to open `/admin` |
| `PAYMENT_WHATSAPP` | WhatsApp number (digits with country code, e.g. `923001234567`) shown on `/pricing` for payment screenshots |
| `PAYMENT_ACCOUNT` | JazzCash/EasyPaisa account text shown on `/pricing` |
| `RESEND_API_KEY` | Resend API key for email OTP verification codes |
| `EMAIL_FROM` | OTP sender, e.g. `NutriHerd <noreply@yourdomain.com>` (default `onboarding@resend.dev`, test only) |

Admin dashboard: set `ADMIN_EMAILS` to your own email in Vercel → Settings → Environment Variables, redeploy, then login with that email and open `/admin` (an **Admin** link appears in the navbar). Non-admin users get a 403 page.

Pricing: new users get a 3-day free trial, then Basic Rs 5,000/month, Farmer Rs 9,000/month (advanced stage-aware feed formula), Farm Rs 16,000/month (everything + calcium & vitamin recommendations). Payment is manual for now: user pays via JazzCash/EasyPaisa, sends the screenshot, and the admin activates/extends the plan (+30 days) from the `/admin` users table. The pricing page shows JazzCash 03090192096 by default; set `PAYMENT_WHATSAPP` (and optionally `PAYMENT_ACCOUNT` to override) in Vercel and redeploy. Expired users can still log in and view saved animals/history, but scans and new diet plans are blocked until they upgrade.

Email OTP verification: registration sends a 6-digit code (10-minute expiry, 5 attempts, 60-second resend cooldown, max 5 codes/hour) via Resend; the account activates after entering the code on `/verify-email`. Setup: create a free account at resend.com, create an API key, set `RESEND_API_KEY` in Vercel → Settings → Environment Variables, and redeploy. Until a domain is verified in Resend, the default `onboarding@resend.dev` sender only delivers to your own Resend account email — verify your domain and set `EMAIL_FROM` for real users. If `RESEND_API_KEY` is missing, accounts are still created but no code is sent; the verify page tells the user to contact the admin, who can manually verify them from the `/admin` users table. Users registered before OTP are grandfathered as verified.

Never commit `.env.local` or real keys to GitHub. `.env.example` contains names only.

## Tests

```bash
node scripts/test-diet.mjs   # diet engine test cases
npm run lint
npm run build
```

## Roadmap

- Feed-cost calculator (rupees/day per animal)
- Milk & weight tracking with trends
- Breeding / pregnancy reminders
- Goat & sheep support
- Farmer and Farm paid plans (coming soon)
- Urdu voice guidance

## Disclaimer

NutriHerd provides general feeding guidance for cows and buffaloes. It does not diagnose or treat illness — always consult a veterinary doctor for sick animals.

---

Built by Abdul — solo project.
