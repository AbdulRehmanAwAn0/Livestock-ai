# AI Livestock Assistant — Project Summary for Antigravity

## 1. What we are building

A mobile-friendly web app (PWA first; Android app later) for Pakistani dairy/livestock farmers.

A farmer takes or uploads a photo of an animal. The system:
1. Detects whether the photo contains a cow or a buffalo (Version 1 scope — goat/sheep come later).
2. Predicts the breed, with a confidence score.
3. Asks for a few missing facts a photo cannot tell: sex, age, weight or chest-girth measurement, pregnancy/lactation status, daily milk yield, health condition, and the farmer's goal.
4. Produces a practical diet plan — what to feed and how much per day — for one of three goals:
   - breeding / reproduction,
   - increasing milk production,
   - faster meat / weight gain.
5. Saves the animal in a farm record so the farmer can track milk, weight, feed cost, breeding dates, and sale value over the animal's lifecycle.

**Manual fallback (important feature):** if the photo is unclear or model confidence is low, the app must not guess. It asks the farmer to enter the data manually (name, species/breed if known, age, gender, condition, goal) and then generates the diet plan from that.

## 2. Honest technical limits (do not over-promise)

- A photo alone cannot reliably give exact age or exact diet. Age from a photo is an estimate at best; ask the farmer, or estimate a range.
- Diet must come from nutrition rules/formulas (dry-matter intake as % of body weight, protein/energy needs by milk yield, pregnancy stage, growth target) using local feeds — wanda/concentrate, silage, green fodder, bhusa/straw, mineral mixture — and local prices. Do not let an LLM invent quantities.
- Breed prediction will sometimes be wrong, especially crossbred animals. Always show confidence and allow correction.

## 3. How it works (architecture)

```
Farmer phone (PWA, Urdu + English)
        |  photo + form data
        v
Frontend: Next.js / React (mobile-first)
        |
        v
Backend API: Python FastAPI
   |-- Vision service: image model (cow vs buffalo, then breed)
   |-- Diet engine: rule/formula-based ration calculator + least-cost feed mix
   |-- Records: PostgreSQL / Supabase (animals, milk, weight, feed, breeding, sales)
        |
        v
Result screen: species, breed + confidence, diet plan (kg/day per feed),
daily feed cost, expected outcome, save-to-farm button
```

Suggested ML approach:
- Stage 1 model: cow vs buffalo vs unclear/not-an-animal.
- Stage 2 model: breed classification (transfer learning, e.g. EfficientNet / ConvNeXt / ResNet50, PyTorch or TensorFlow/Keras).
- If confidence < threshold (e.g. 0.60), trigger manual-entry fallback.

## 4. Dataset status (already done — do not re-download)

Location on the owner's machine: `livestock-ai/dataset_raw/` with reports in `livestock-ai/reports/`.
Key file: `reports/dataset_clean_v1_manifest.csv` — one row per image with
`path, source, tier, raw_label, species, breed, breed_training, width, height, small_image, sha256, status, split`.
Training code should read this manifest and use only `status = ok` rows.

Cleaned Version 1 (2026-12-12):
- Scanned 6,562 images from 4 sources (Kaggle Pakistan cow breeds, GitHub cow/buffalo breeds, Mendeley Buffalo-Pak CC BY 4.0, Kaggle Indian Bovine buffalo folders).
- Removed 181 exact duplicates, 661 near-duplicates; quarantined 284 images in 98 clusters with conflicting breed labels.
- A separate 2,785-image Indian buffalo set is quarantined (known label noise) — do not train on it yet.
- Kept 5,436 images: 5,154 breed-labelled (cow 4,171 / buffalo 983) + 282 species-only.
- Split (after dedup, stratified): train 3,612 / validation 771 / test 771, plus 282 species-only in train.

Classes: 29 cow breeds (largest: Cholistani Cross 486, Sahiwal 403, Gir 228, Sahiwal Cross 222, Cholistani 214, Kankrej 211, Tharparkar 210) and 10 buffalo breeds (Nili-Ravi 176, Nagpuri 170, Murrah 139, Banni 95, Jaffrabadi 93, Toda 88, Mehsana 78, Bhadawari 56, Kundi 49, Surti 39).

Known weaknesses:
- Buffalo data is ~4:1 behind cow data; Kundi (49) and Surti (39) are weak.
- Some labels may still be wrong; visual audit pending, especially Indian-source buffalo folders.
- Verified local Pakistani farm photos (Nili-Ravi, Kundi) are the highest-value future addition.

## 5. MVP build order

1. **Baseline models** — train cow-vs-buffalo, then breed classifier from the manifest; report per-class accuracy/confusion on the test split. Use errors to target further cleaning.
2. **Prediction API** — FastAPI endpoint: upload photo -> species, top-3 breeds, confidence, fallback flag.
3. **Diet engine v1** — inputs: species, breed, sex, age, weight (or girth), milk litres/day, pregnancy stage, goal, available feeds + prices. Output: kg/day of each feed, dry matter, estimated daily cost. Start with published dairy ration rules for Sahiwal/Nili-Ravi type animals; keep formulas in one auditable module with unit tests.
4. **Web app v1** — upload photo -> result -> short form -> diet plan -> save animal. Urdu/English toggle. Works on a low-end Android phone browser.
5. **Farm records** — animal profile, milk/weight logs, breeding/pregnancy reminders, feed-cost tracking, simple sale report.
6. **Later** — goat/sheep support, age estimation research, body-condition scoring, offline mode, Android app, marketplace/sales features.

## 6. First prompt to paste into Antigravity

> I am building an AI livestock assistant for Pakistani farmers. Read the project summary I pasted. The dataset is already downloaded and cleaned; training images are listed in `reports/dataset_clean_v1_manifest.csv` (use only rows with status=ok; splits are in the `split` column). First task: create the project structure and a Python training script that (1) loads the manifest, (2) trains a cow-vs-buffalo classifier with transfer learning, (3) evaluates on the test split and prints a confusion matrix and per-class accuracy, and (4) saves the model and a short results report. Do not download any dataset. Ask me before installing heavy packages. Explain each step briefly as you go, I am a 5th-semester Robotics & AI student.

## 7. Owner context

Owner: Abdul, Robotics & AI student (5th semester), Lahore, Pakistan. Goal: a practical tool that improves farm/dairy animal lifecycle management and sales. Keep explanations direct and practical; prefer low-cost, testable steps.
