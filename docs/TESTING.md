# Functional & Security Test Cases

Run these test cases on **both** `http://localhost:3000` and your **live Vercel URL**, then fill in the **Actual** and **Status** (`Pass` / `Fail`) columns.

| ID | Test Case | Steps | Expected | Actual | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Register new user | Open `/register`, enter Name, new Email, Password (min 6 chars), submit. | Account created, redirected to `/dashboard`, Navbar shows `Dashboard`, `Scan`, `History`, `Animals`, `Logout`. | | Pending |
| **TC-02** | Duplicate email | Logout, open `/register`, enter an already registered email, submit. | HTTP `409` error; red alert shows `"An account with this email already exists."` | | Pending |
| **TC-03** | Wrong password | Open `/login`, enter valid email and wrong password, submit. | HTTP `401` error; red alert shows `"Invalid email or password."` | | Pending |
| **TC-04** | Scan without login | Logout, open `/scan` in browser (or send `POST /api/scans` without cookie). | Browser redirects to `/login`; API returns `401 Unauthorized`. | | Pending |
| **TC-05** | PDF upload | Login, open `/scan`, select a `.pdf` file. | Error `"Only JPG and PNG images are allowed."` shown; Gemini AI is NOT called. | | Pending |
| **TC-06** | Large file (> 5 MB) | Login, open `/scan`, select a JPG/PNG larger than 5 MB. | Error `"Image is too large. Maximum allowed size is 5 MB."` shown; AI is NOT called. | | Pending |
| **TC-07** | Clear cow photo | Login, open `/scan`, upload a clear Sahiwal/Friesian cow photo, click **Analyze Photo**, fill form, click **Generate Diet Plan**. | AI detects `cow` + breed (`>= 60%` confidence), `lib/diet.js` calculates kg/day plan, saved to MongoDB, ResultCard + Yes/No feedback works. | | Pending |
| **TC-08** | Blurry / unclear photo | Login, open `/scan`, upload a very blurry photo or non-animal photo (e.g. chair/wall), click **Analyze Photo**. | Confidence `< 60%` or `species: "unknown"` triggers **Manual Entry Required** form without guessing breed. | | Pending |
| **TC-09** | Access another user's animal/scan | Login as User A, create an animal & scan, copy `/animals/[id]` and `/history/[id]` URLs. Login as User B and open those URLs. | User B sees `"Animal Not Found"` / `"Scan Not Found"`; User A's data is never shown. | | Pending |
| **TC-10** | Daily scan limit (20/day) | Perform 20 scans on one account in a day, then attempt the 21st scan. | Server returns HTTP `429` with `"Daily scan limit reached (20 scans/day). Please try again tomorrow."` | | Pending |
| **TC-11** | Dashboard after logout | Click **Logout** in Navbar, then navigate to `/dashboard` directly. | Redirects to `/login`; protected dashboard does not render. | | Pending |
| **TC-12** | Mobile 360px layout | Open DevTools (`F12`), set viewport width to `360px`, visit `/`, `/dashboard`, `/scan`, `/history`, `/animals`. | All cards stack cleanly, hamburger menu works, no horizontal overflow. | | Pending |
