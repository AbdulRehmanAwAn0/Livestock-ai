# START HERE — Roman English Guide (Antigravity + AI Full Stack PDF ke mutabiq)

Assalam-o-Alaikum. Tum Abdul ke dost ho, apne laptop se bilkul zero se start kar rahe ho.
Ye guide tumhare `AI_Full_Stack_Project_Guide.pdf` ke mutabiq hai. PDF ki main shartein ye hain:

1. **Full-stack Node.js app** honi chahiye (sirf Python/FastAPI nahi chalega).
2. **Live Vercel link** (.vercel.app) par sab features kaam karne chahiye.
3. **Login/signup (auth)**, **database**, **history/dashboard** lazmi hai.
4. **AI core hona chahiye** — AI hata do to app bekaar ho jaye. Sirf ek chatbot wrapper nahi chalega.
5. **GitHub repo** with regular commits, README, koi secret key commit nahi.
6. Akhir mein report, demo video aur viva — har line explain karni aani chahiye.

Is liye hum **heavy model training nahi karenge**. Halka aur guide-approved tareeqa ye hai:

> Photo -> Vision AI API (Gemini free tier) structured JSON mein cow/buffalo + breed + confidence deta hai
> -> hamara apna Node.js diet-rule engine goal ke hisab se kg/day khurak calculate karta hai
> -> result database mein save hota hai, history aur dashboard mein dikhta hai.
> Confidence kam ho to manual-entry form khulta hai (ye hamari khaas feature hai).

Ye PDF ke hisab se **Level 3 AI** hai: vision model + apna rule engine + history-aware.
Dataset hum sirf **testing/evaluation** ke liye istemal karenge (20-50 photos), training ke liye nahi.

---

## STEP 0 — Peeche wali cheezon mein se kya download karna hai?

Sirf ye 2 cheezein download karo:

1. **nutriherd-handover.zip** (843 KB) — is mein project summary, reports, manifest CSV, scripts hain.
2. **PROJECT_SUMMARY_FOR_ANTIGRAVITY.md** — project ki mukammal summary (handover zip ke andar bhi hai).

**5 dataset parts (1.22 GB images) ABHI download mat karo.** Wo sirf tab chahiye honge jab
kabhi apna model train karna ho. Semester project ke liye zaroorat nahi, laptop heavy hoga.
Testing ke liye internet se 20-30 cow/buffalo photos khud save kar lena, bas.

PDF guide apne paas rakho — proposal aur report mein kaam aayegi.

---

## STEP 1 — Accounts banao (sab free)

1. **GitHub** — github.com par apna account (code yahan jayega).
2. **Vercel** — vercel.com, "Continue with GitHub" se login.
3. **MongoDB Atlas** — mongodb.com/atlas, free M0 cluster banao.
4. **Google AI Studio** — aistudio.google.com, wahan se **Gemini API key** banao (free tier).
5. **Cloudinary** (optional) — cloudinary.com, photo storage ke liye free tier.
   (Ya Vercel Blob use kar sakte ho — ek hi choose karo.)

API keys kisi ko mat bhejna, GitHub par kabhi upload nahi karni.

## STEP 2 — Laptop par software install karo

1. **Node.js LTS** — nodejs.org se download, install. Phir terminal mein check: `node -v` aur `npm -v`
2. **Git** — git-scm.com se install. Check: `git --version`
3. **Antigravity IDE** — tumhare paas pehle se hai.
4. Python, TensorFlow, PyTorch — **kuch install nahi karna**. Heavy kaam zero hai.

## STEP 3 — Folder banao

Apne laptop par ek folder banao, masalan `D:\Projects\` ke andar.
Antigravity mein **Open Folder** karke ye folder kholo. Phir Antigravity ke terminal mein:

```
npx create-next-app@latest nutriherd
```

Sawaloon ke jawab: TypeScript = No (JavaScript asaan hai), ESLint = Yes, Tailwind CSS = Yes,
src/ directory = No, App Router = Yes, import alias = default.

Phir:
```
cd nutriherd
npm install mongoose zod bcryptjs
npm run dev
```
Browser mein http://localhost:3000 khule to setup theek hai.

Handover zip ko extract karke us ka `PROJECT_SUMMARY_FOR_ANTIGRAVITY.md` aur ye guide
project ke `docs/` folder mein rakh do. **Images project folder mein mat rakho.**

## STEP 4 — Final folder structure (PDF Section 11.2 ke mutabiq)

```
nutriherd/
  app/
    page.jsx                  (landing page)
    login/page.jsx
    register/page.jsx
    dashboard/page.jsx        (protected)
    scan/page.jsx             (photo upload — main AI screen)
    animals/page.jsx          (mere janwar — CRUD)
    history/page.jsx          (purane results)
    api/
      auth/register/route.js
      auth/login/route.js
      scans/route.js          (AI pipeline yahan)
      animals/route.js
      stats/route.js
  components/                 (Navbar, ResultCard, DietTable...)
  lib/
    db.js                     (MongoDB connection)
    ai.js                     (SARA Gemini code sirf yahan)
    diet.js                   (khurak ke formulas — apna rule engine)
    auth.js
    validators.js             (Zod schemas)
  models/                     (User, Animal, Scan)
  docs/                       (proposal, design, summary, test report)
  .env.local                  (secrets — GitHub par NAHI jayega)
  .env.example                (sirf variable names — ye commit hoga)
  README.md
```

## STEP 5 — .env.local banao

Project root mein `.env.local` file banao:
```
MONGODB_URI=...
AUTH_SECRET=koi-lambi-random-string
GEMINI_API_KEY=...
AI_MODEL=gemini-2.5-flash
```
Check karo `.gitignore` mein `.env*` likha ho. `NEXT_PUBLIC_` se shuru hone wale
variable mein kabhi API key mat dalna — wo browser ko chala jata hai.

MongoDB Atlas mein: Database Access mein user banao, Network Access mein `0.0.0.0/0`
allow karo (Vercel ke liye zaroori hai), phir connection string copy karke MONGODB_URI mein dalo.

## STEP 6 — GitHub + Vercel pehle din hi connect karo (PDF ki sab se bari nasihat)

1. github.com par empty repo banao: `nutriherd`
2. Terminal mein:
```
git init
git add .
git commit -m "Initial Next.js setup"
git branch -M main
git remote add origin https://github.com/TUMHARA-USERNAME/nutriherd.git
git push -u origin main
```
3. Vercel par **Add New -> Project**, repo import karo.
4. Vercel **Environment Variables** mein .env.local wali saari values dalo.
5. **Deploy** dabao. Tumhara live link ban jayega: `nutriherd-xxxx.vercel.app`

Ab har `git push` par live site khud update hogi. Akhir mein deploy karne ki ghalti mat karna.

## STEP 7 — Scope fix karo (MoSCoW — PDF Section 7)

**Must have:** register/login/logout, photo upload, cow/buffalo + breed + confidence result,
diet plan (goal: doodh / nasal-kashi / wazan), manual-entry fallback jab confidence < 60%,
result save + history, dashboard (total scans, janwar count), mobile par theek chale.

**Should have:** animal profiles (CRUD), Urdu/English toggle, "result sahi tha?" feedback button,
roz ka limit (masalan 20 scans/day/user).

**Could have:** PDF report export, feed cost calculator, breeding reminders.

**Won't have (abhi nahi):** goat/sheep, apna trained model, mobile app, marketplace, age detection ka dawa.

Sirf cow aur buffalo. Breed list Pakistan-focused rakho: Sahiwal, Cholistani, Dhani, Friesian,
Friesian Cross, Sahiwal Cross, Cholistani Cross, Brahman, Kankrej, Sibbi, Tharparkar (cow);
Nili-Ravi, Kundi, Murrah, Surti (buffalo); warna "Mixed/Unknown".

## STEP 8 — Antigravity mein kaam kaise karna hai

Ek hi bar mein pura project mat mango — Antigravity bhi confuse hoga, tum bhi.
**Ek waqt mein ek chhota task**, phir khud test karo, phir commit karo. Har task ke baad
Antigravity se kaho: "Explain karo tum ne kya banaya, Roman English mein, short."

Pehla prompt (copy-paste):
> Main ek AI livestock web app bana raha hoon Pakistani farmers ke liye, apne semester
> project guide (AI Full Stack PDF) ke mutabiq: Next.js full-stack, MongoDB, Vercel deploy,
> auth, database, history, dashboard lazmi hai. Main ne create-next-app se project bana liya
> hai aur docs/ folder mein PROJECT_SUMMARY_FOR_ANTIGRAVITY.md rakhi hai, wo parho.
> Pehla task sirf ye hai: folder structure banao (app, components, lib, models, docs),
> .env.example banao, aur lib/db.js mein cached MongoDB connection likho.
> Koi heavy package install mat karo. Har step Roman English mein short explain karo.

Us ke baad is order mein chhote tasks do:
1. Landing page + Navbar (Tailwind, mobile-first)
2. Register/login/logout (bcryptjs se password hash, session cookie) + protected dashboard
3. Models: User, Animal, Scan (Mongoose) + animals CRUD pages
4. `lib/ai.js`: Gemini ko photo bhejo, jawab sirf JSON mein lo:
   `{species, breed, confidence, visibleFeatures[], warning}` — Zod se validate karo
5. `lib/diet.js`: diet formulas (neeche diye hain) + chhote unit tests
6. Scan page + `/api/scans`: login check -> file type/size check (JPG/PNG, max 5MB) ->
   daily limit check -> AI call -> confidence < 0.6 ho to manual form -> diet calculate ->
   database mein save -> result card dikhao
7. History page (pagination) + dashboard stats + feedback button
8. Urdu/English toggle, loading/empty/error states har page par
9. README, test cases table, phir final deploy check

Har task ke baad:
```
git add .
git commit -m "Add login and register pages"
git push
```
Commit messages saaf likho. Ek hi din mein sara code push karna viva mein shak paida karta hai.

## STEP 9 — Diet engine ke basic formulas (lib/diet.js)

Photo se exact umar/diet nahi nikalti — ye baat app mein saaf likho, instructor ko ye honesty pasand aayegi.
Form mein ye poochho: species, breed, gender, umar (saal), wazan kg (ya chest girth),
roz ka doodh litre, pregnant hai ya nahi, goal (doodh / breeding / wazan).

Simple rule-of-thumb (v1 ke liye kaafi hai, report mein source likhna):
- Dry matter (DM) zaroorat ≈ wazan ka 2.5–3% roz (doodh dene wali ke liye zyada).
- Wanda/concentrate ≈ har 2.5 litre doodh par 1 kg + maintenance ke liye 1–1.5 kg.
- Baqi DM green fodder (barsem/jowar) aur bhusa se pura karo, ratio masalan 60:40.
- Mineral mixture 50–100 g roz, saaf pani har waqt.
- Goal "wazan" ho to concentrate aur energy barhao; "breeding" ho to body condition
  darmiyani rakho, zyada motapa bhi nuqsan hai.
- Har plan ke neeche disclaimer: "Ye general guidance hai, bimar janwar ke liye veterinary
  doctor se mashwara karein."

Formulas ko ek hi file mein rakho taake viva mein explain kar sako. LLM se kg invent mat karwana.

## STEP 10 — Testing (PDF Section 14 — marks yahan hain)

1. 20–30 cow/buffalo photos ikatthi karo jin ki breed tumhein maloom ho (evaluation set).
2. Har photo app par test karo, table banao: Photo | Expected breed | App ne kya kaha | Sahi/Ghalat.
3. Accuracy % report mein likho — ghaltiyan chhupana nahi, wajah likhna hai.
4. Test cases: ghalat file upload (PDF), baghair login scan, doosre user ka data kholna,
   daily limit, mobile par layout.
5. 5 asli users (farmer, dairy wala, ya ghar walay) se live link test karwao, notes likho.

## STEP 11 — Submission checklist (PDF Appendix B)

- Live Vercel link phone aur laptop dono par chale, naye account se register ho.
- GitHub repo mein koi API key nahi, README mein live link sab se upar, test account ki details.
- Report PDF, demo video 3–5 minute (live link par recording), slides.
- AI tools declaration: Antigravity/Muse istemal kiya, kis kaam ke liye — saaf likho.
- Viva ke liye har file ka kaam apne alfaaz mein samjho: auth kaise hota hai, AI pipeline
  ke 7 steps (input, validate, prepare, model, verify, store, present), diet formula kahan hai.

## Aam ghaltiyan jo nahi karni

- API key code mein likhna ya GitHub par push karna.
- Sirf localhost par test karke khush hona — asal test live Vercel link hai.
- Ek prompt mein pura project mangna aur bina samjhe submit karna.
- Dataset ki 1.22 GB images download karke laptop bharna — abhi zaroorat nahi.
- Photo se exact age ya ilaaj ka dawa karna.
- Scope barhana: pehle cow/buffalo mukammal, goat/sheep baad mein.

## Tumhara pehla din (aaj ka kaam, sirf itna)

1. Handover zip download + extract karo.
2. GitHub, Vercel, MongoDB Atlas, Google AI Studio accounts banao.
3. Node.js aur Git install karo, versions check karo.
4. Antigravity mein folder kholo, create-next-app chalao, localhost par site dekho.
5. GitHub push + Vercel deploy — live link haath mein ho.
6. Phir mujhe batao live link ban gaya, agla task auth ka hoga.

Good luck. Chhote steps, roz commit, aur har cheez khud test karna — yahi is guide ka asal formula hai.
