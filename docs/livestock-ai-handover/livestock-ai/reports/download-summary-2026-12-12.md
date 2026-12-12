# Cow & Buffalo Dataset — Download Summary
Date: 2026-12-12

## Downloaded and extracted

### 1. Kaggle Pakistan cow breeds
- Source: https://www.kaggle.com/datasets/zaidworks0508/cow-breed-classification-dataset
- Local: `dataset_raw/kaggle_pakistan_cow/`
- Zip: 627 MB
- Images found: 2,167
- Corrupt images: 0
- Classes: Brahman 191, Brahman Cross 98, Cholistani 220, Cholistani Cross 500, Dhani 96, Friesian 69, Friesian Cross 176, Kankrej 79, Sahiwal 178, Sahiwal Cross 226, Sibbi 138, Unidentified/mixed 196

### 2. GitHub indigenous cow & buffalo breeds
- Source: https://github.com/ajitsingh98/cattle-breed-classifier-webapp
- Local: `dataset_raw/github_ajitsingh98/`
- Zip: 111 MB
- Total images in repo: 3,073 (17 are website/figure assets, excluded from animal manifest)
- Animal images: 3,056
- Corrupt images: 0
- Buffalo classes: Banni 36, Jaffrabadi 102, Mehsana 96, Nagpuri 220, Nili Ravi 92, Surti 60
- Cow classes include Sahiwal 240, Tharparkar 221, Gir 250, Kankrej 178 and 16 other indigenous breeds.

### Combined trusted-ish first pool (Pakistan cow + GitHub)
- Manifest rows: 5,223 animal images
- Exact duplicates by SHA-256: 118
- Unique images: 5,105
- Unique cows: 4,536
- Unique buffaloes: 569
- Manifest: `reports/manifest-first-downloads-2026-12-12.csv`
- Note: "Unique" means not byte-identical. Near-duplicates (same photo resized/cropped) still need perceptual-hash cleaning, and labels still need visual audit.

### 3. Kaggle Indian buffalo breeds — QUARANTINED supplement
- Source: https://www.kaggle.com/datasets/atharvadarpude/indian-buffalo-dataset
- Local: `dataset_raw/kaggle_indian_buffalo/`
- Zip: 39 MB
- Images found: 2,785 across 17 buffalo folders, including Nili-Ravi 189 and Murrah 326
- Corrupt images: 0
- Internal exact duplicates: 416
- Unique internally: 2,369
- Small images (min side <100px): 59
- Warning: Filenames show obvious label noise (for example African/Cape buffalo and wild buffalo images inside a domestic breed folder). Do not train on this set until it is visually cleaned. Keep it as a quarantined supplement to fix the buffalo shortage.

## Not downloaded yet
- Mendeley Buffalo-Pak (Pakistan): exact record confirmed as DOI 10.17632/vdgnxsm692.2. The labelled file is `Data.zip` (269 MB) and the record describes 325 images: Nili Ravi 112, Mix 138, Khundi 75. Direct download returned 403/empty reply from Mendeley's file server on 2026-12-12, so no images were collected from it yet. Metadata saved in `dataset_raw/mendeley_buffalo_pak/metadata.json`.
- Kaggle Indian Bovine Breeds (about 3.05 GB): not downloaded yet; noisy Google-Images supplement, lower priority than cleaning what we have.
- Roboflow sets: not downloaded yet; may need account/API key.

## Current position
- Raw animal images downloaded: 8,008 (5,223 first pool + 2,785 quarantined buffalo)
- Best immediate training pool after exact deduplication: 5,105 unique images, but buffalo is under-represented (569 vs 4,536 cows).
- Next step: near-duplicate removal, visual label audit, remove multi-animal/watermark/text-heavy images, then build train/validation/test splits. In parallel, clean the quarantined buffalo set and collect verified local Nili-Ravi/Kundi photos to balance buffalo classes.

## Buffalo top-up completed later on 2026-12-12
- Mendeley Buffalo-Pak downloaded via browser (CC BY 4.0): 324 images extracted (Neli Ravi 112, Khundi 75, Mix 137); 321 new unique vs existing sets; 0 corrupt. Stored in `dataset_raw/mendeley_buffalo_pak/`.
- Kaggle Indian Bovine Breeds zip downloaded (2.9 GB, 5,950 entries). Only buffalo folders extracted to `dataset_raw/kaggle_indian_bovine/extracted_buffalo/`: 1,015 images (Banni 108, Bhadawari 86, Jaffrabadi 101, Mehsana 94, Murrah 173, Nagpuri 182, Nili_Ravi 88, Surti 59, Toda 124). Exact duplicates vs existing/internal: 85; new unique: 930; corrupt: 0. This source is uncurated Google-Images data, so labels still need visual audit.
- Buffalo position before cleaning: 569 unique from first pool + 321 Buffalo-Pak + 930 Indian bovine buffalo = 1,820 unique buffalo images, plus 2,369 unique quarantined Indian buffalo images awaiting visual cleaning.
