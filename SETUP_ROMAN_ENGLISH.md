# NutriHerd Setup — Roman English Guide

Ye tumhari apni solo product hai: apna GitHub repo, apna Vercel, apni nayi API key, apna database. Friend wali live site ko haath nahi lagana. Passwords aur keys chat mein kisi ko mat bhejna — sign-in hamesha khud secure tareeqe se karna.

## Step 1 — Apna GitHub repo

1. github.com par **apne** account se sign in karo.
2. New repository banao, naam: `nutriherd` (public ya private, tumhari marzi). README/gitignore add mat karo, bilkul empty rakho.
3. Apne computer par is folder mein:
   ```bash
   git init
   git add .
   git commit -m "NutriHerd first version"
   git branch -M main
   git remote add origin https://github.com/TUMHARA-USERNAME/nutriherd.git
   git push -u origin main
   ```
4. Push se pehle confirm karo: `.env.local` folder mein ho bhi to `.gitignore` usay rokta hai — GitHub par koi key nahi jani chahiye.

## Step 2 — MongoDB Atlas (free database)

1. mongodb.com/atlas par free account banao, **M0 free cluster** create karo.
2. Database Access mein ek user banao (username + strong password), Network Access mein `0.0.0.0/0` allow karo (Vercel ke liye).
3. Connect → Drivers se connection string copy karo. Ye tumhari `MONGODB_URI` hai. Password wali jagah apna asal password likhna.

## Step 3 — Nayi Gemini API key

1. aistudio.google.com par apne Google account se sign in karo.
2. "Get API key" → **Create API key** — bilkul nayi key banao (purani exposed wali istemal mat karo, usay delete/rotate kar do).
3. Ye tumhari `GEMINI_API_KEY` hai. Model: `AI_MODEL=gemini-2.5-flash`.

## Step 4 — AUTH_SECRET banao

Koi bhi lambi random string, masalan terminal mein:
```bash
openssl rand -base64 32
```
Ye `AUTH_SECRET` hai.

## Step 5 — Vercel par deploy

1. vercel.com par **apne GitHub account** se sign in karo.
2. Add New → Project → `nutriherd` repo import karo.
3. Deploy se pehle **Environment Variables** mein ye chaar dalo:
   - `MONGODB_URI` = Atlas wali string
   - `AUTH_SECRET` = Step 4 wali string
   - `GEMINI_API_KEY` = Step 3 wali nayi key
   - `AI_MODEL` = `gemini-2.5-flash`
   - `ADMIN_EMAILS` = tumhara apna email (admin dashboard `/admin` ke liye; zyada admins hon to comma se alag karo)
   - `PAYMENT_WHATSAPP` = tumhara WhatsApp number country code ke sath, sirf digits (masalan `923001234567`) — pricing page par payment screenshot ke liye
   - `PAYMENT_ACCOUNT` = JazzCash/EasyPaisa account ka text (masalan `JazzCash 0300-1234567`)
   - `RESEND_API_KEY` = email OTP code bhejne ke liye. resend.com par free account banao → API Keys → Create API Key → key copy karke yahan dalo. Key na ho to naye user ko code nahi jayega; admin `/admin` se manually Verify kar sakta hai
   - `EMAIL_FROM` = code bhejne wala address. Shuru mein khaali chhoro (default `onboarding@resend.dev`, sirf tumhare apne Resend email par test hoga). Real users ke liye Resend mein apna domain verify karke masalan `NutriHerd <noreply@yourdomain.com>` dalo
4. Deploy dabao. Tumhara apna live link banega, masalan `nutriherd-xxxx.vercel.app`.
5. Env variable kabhi change karo to Vercel mein **Redeploy** lazmi karna, warna purani value chalti rahegi.

## Step 6 — Live test checklist

- [ ] Landing page: NutriHerd hero, farm animation, breeds par click, manual room
- [ ] Register → login → logout theek chale
- [ ] Urdu toggle: landing + login/register Urdu/RTL mein
- [ ] Manual entry: 400 kg cow, 10 litre, milk goal → wanda 5.5, green 21.2, bhusa 3.1 kg, mineral 75 g
- [ ] Photo scan: asli cow/buffalo photo se breed + confidence aaye
- [ ] History aur dashboard mein scan save nazar aaye
- [ ] Apne phone par mobile data se bhi kholo (sirf Wi-Fi nahi)

## Yaad rakho

- Keys sirf `.env.local` aur Vercel env mein — code, GitHub, chat, kahin nahi.
- Diet plan formulas se banta hai, AI sirf photo pehchanta hai — viva mein yehi samjhana hai.
- Bimar janwar ke liye app doctor ka badal nahi hai.
