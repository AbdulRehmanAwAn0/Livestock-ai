# AI Livestock Assistant

**Live App (Vercel):** `https://your-livestock-ai.vercel.app` *(update with your deployed Vercel URL)*

A mobile-friendly full-stack web app for Pakistani dairy farmers to identify cow and buffalo breeds from a photo and calculate a practical daily ration plan.

---

## Features

- **Photo Identification (Gemini Vision AI):** Detects species (`cow` / `buffalo` / `unknown`), Pakistan-focused breed (`Sahiwal`, `Cholistani`, `Nili-Ravi`, `Kundi`, `Friesian`, etc.), confidence score, and visual features.
- **Manual-Entry Fallback:** Automatically opens a manual form when a photo is unclear or confidence is below 60% — never guesses.
- **Rule-Based Diet Engine:** Calculates daily `kg/day` quantities for Wanda, Green Fodder, Bhusa, and Mineral Mixture (`75 g/day`) from deterministic nutrition formulas (`lib/diet.js`).
- **User Accounts & Isolation:** Register, login, and logout with `bcryptjs` password hashing and `httpOnly` signed session cookies. Every user only sees their own animals and scans.
- **Animal Profiles (CRUD):** Add, view, edit, and delete cow/buffalo records.
- **Scan History & Dashboard:** Paginated history with species/goal filters, detail view, accuracy feedback (`Yes`/`No`), Chart.js goal breakdown, and weekly scan stats.
- **Bilingual Toggle:** Switch between English (`EN`) and Urdu (`اردو`), saved to user preferences.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, JavaScript)
- **Styling:** Tailwind CSS
- **Database:** MongoDB Atlas with Mongoose
- **AI Vision:** Google Gemini API (`gemini-3.5-flash-lite`) with Zod schema validation
- **Charts:** Chart.js (`chart.js` + `react-chartjs-2`)
- **Auth:** `bcryptjs` + HMAC-SHA256 `httpOnly` cookie sessions
- **Deployment:** Vercel

---

## 7-Step AI Pipeline (`POST /api/scans` & `lib/ai.js`)

1. **Auth Check:** Verifies the logged-in user via `getCurrentUser()` (`401` if unauthenticated).
2. **Input & File Validation:** Validates JPG/PNG type and max `5 MB` file size using Zod before any AI call (`400` on invalid files).
3. **Daily Rate Limit:** Enforces a limit of `20 scans/day` per user (`429` when exceeded).
4. **Image Preparation:** Browser resizes/compresses the image to max `1280px` and generates a `240px` thumbnail.
5. **Vision Model Call:** `identifyAnimal()` in `lib/ai.js` sends the image to Gemini with `responseMimeType: "application/json"` and strict breed constraints.
6. **Verify & Fallback:** Validates AI JSON against `aiPredictionSchema` (1 automatic retry on format mismatch). If `confidence < 0.6` or `species === "unknown"`, triggers manual entry.
7. **Rule Engine, Store & Present:** Computes ration in `lib/diet.js`, saves the scan in MongoDB (`models/Scan.js`), and renders the diet table with feedback buttons.

---

## Local Setup

1. Clone the repository and install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your secrets:
   ```env
   MONGODB_URI=your_mongodb_atlas_connection_string
   AUTH_SECRET=your_long_random_secret_string
   GEMINI_API_KEY=your_google_ai_studio_key
   AI_MODEL=gemini-3.5-flash-lite
   ```
3. Run diet engine unit tests:
   ```bash
   node scripts/test-diet.mjs
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000`.

---

## Test Account (For Demo / Evaluation)

- **Register a new account** at `/register` or use your seeded demo account:
  - Email: `demo@livestock.pk` *(create on live app before submission)*
  - Password: `DemoPassword123` *(update with your actual demo credentials)*
