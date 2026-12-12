# Cow & Buffalo Dataset Collection — Source Audit
Date: 2026-12-12
Scope confirmed by Abdul: cows and buffaloes only for the first dataset.

## Priority sources to download / verify

### 1. Pakistan cow breeds — Kaggle (highest priority for local cows)
- Dataset: Cow Breed Classification Dataset
- URL: https://www.kaggle.com/datasets/zaidworks0508/cow-breed-classification-dataset
- Reported: 2,180 images / 2,181 files, about 662 MB, 12 folders
- Classes: Brahman, Brahman Cross, Cholistani, Cholistani Cross, Dhani, Friesian, Friesian Cross, Kankrej, Sahiwal, Sahiwal Cross, Sibbi, Unidentified (mixed)
- Value: Directly relevant to Pakistan. Crossbred classes are especially useful because many farm animals are not purebred.
- Caution: Verify licence on Kaggle before commercial use; manually audit labels and duplicates.

### 2. GitHub indigenous cattle & buffalo classifier
- Repository: https://github.com/ajitsingh98/cattle-breed-classifier-webapp
- Reported: 26 classes — cow breeds plus buffalo breeds including Nili Ravi, Banni, Jaffrabadi, Mehsana, Nagpuri, Surti; Sahiwal and Tharparkar are included.
- Repository size checked via GitHub API: about 125 MB; repository licence: MIT.
- Caution: MIT covers repository code/content as stated by the repo, but individual scraped images may still have separate rights. Keep source attribution and audit before commercial use.
- Status: Clone was attempted on 2026-12-12 but did not complete; approval timed out and the connection terminated. No dataset files were collected from it yet.

### 3. Indian Bovine Breeds — Kaggle (large supplementary set)
- URL: https://www.kaggle.com/datasets/lukex9442/indian-bovine-breeds/data
- Reported: 5,950 files, about 3.05 GB, cow and buffalo breeds.
- Value: Broad breed coverage, likely includes Sahiwal, Holstein Friesian, Jersey, Murrah, Nili Ravi and other regional breeds.
- Caution: Creator says it was collected from Google Images and is uncurated / not expert-labelled. Treat as noisy supplementary data, never as ground truth without cleaning.

### 4. Indian Buffalo Dataset — Kaggle (buffalo supplement, verify carefully)
- URL: https://www.kaggle.com/datasets/atharvadarpude/indian-buffalo-dataset/data
- Reported: 17 buffalo breeds including Murrah, Nili-Ravi, Jaffarabadi, Surti, Mehsana, Nagpuri, Banni and Kundi.
- Caution: Description contains template-like / placeholder wording about image count, so actual file count, duplicates and label quality must be verified after download. Stated for research/educational use.

### 5. Pakistan buffalo research dataset — Mendeley (record confirmed 2026-12-12)
- Exact record: "Buffalo-Pak: Buffalo Breed Dataset from Pakistan for Visual Features Based Classification", Mendeley Data, version 2, published 6 April 2021, DOI 10.17632/vdgnxsm692.2 — https://data.mendeley.com/datasets/vdgnxsm692/2
- Correction: the record itself states **325 images** — Neli Ravi 112, Mix 138, Khundi 75 — not the 450 (150/154/146) reported in the paper summary that used it. Plan around 325; Khundi is the weak class at 75.
- Value: Local buffalo data, especially Nili-Ravi.
- Licence was not visible in the page text retrieved on 2026-12-12; confirm it on the record page at download time before any commercial use.

### 6. Roboflow Universe leads (object detection / classification)
- Breed detection by Iqra University: reported 1,060 images; classes Cholistani, Dajal, Dhanni, Friesian, Jersey, Red Sindhi, Sahiwal, Sibbi. Very relevant to Pakistan.
- Cow Breed Classification by ComputacionGrafica: reported about 2,150 images with the same Pakistan cow classes as the Kaggle set; likely a mirror/derivative, so deduplication is essential.
- Cattle breed detection (Gookuuus): reported 4,095 annotated images, CC BY 4.0.
- Indian bovine breed (cows): reported 4,537 annotated images, CC BY 4.0.
- Cattle-buffalo-breed (Yuktha): reported 10,200 images, cattle vs buffalo classes.
- Caution: Roboflow downloads may require an account/API key. Check each project's licence and whether images overlap with Kaggle sets.

### 7. Hugging Face leads
- Priya012005/CowBuffaloBreed: 1,610 rows, 10 classes. API check found 1,611 files including metadata. No dataset card/licence found in search result.
- SynthAIzer/indian-cattle-buffalo-breeds: 3,172 images, 67 classes, but built by augmenting only 1–2 source photos per breed. Do NOT use as primary training data; it will overfit. Useful only for pipeline testing.
- ujjwal75/indian-bovine-breeds-model: pretrained model for 40 breeds including Nili_Ravi, Murrah, Sahiwal, Holstein_Friesian and Jersey; useful as a baseline/comparison, not a dataset.

## Facebook / Instagram / local channels
Do not bulk-scrape Facebook or Instagram photos into the training set:
- Photos are usually copyrighted by farmers/pages and platform terms restrict scraping.
- Captions often do not reliably state breed, age, sex, weight or health.
- Sale posts may reuse old or copied photos, creating duplicates and wrong labels.

Use social/local channels differently:
1. Identify Pakistani dairy, cattle-market and buffalo-breeding pages/channels.
2. Ask page owners/farmers for permission to use photos, or invite them to submit photos with breed, age, sex, weight and location.
3. Use public posts only as leads for contacting farms and collecting verified local data.
4. Record consent, source, date and animal metadata for every locally collected image.

## Target taxonomy for Version 1 (Pakistan-focused)
Cows:
- Sahiwal, Sahiwal Cross
- Cholistani, Cholistani Cross
- Holstein Friesian, Friesian Cross
- Jersey / Jersey Cross (if enough verified images)
- Red Sindhi
- Dhanni, Dajal, Sibbi/Bhagnari-type local cattle where labels are reliable
- Brahman / Brahman Cross (meat)
- Unknown / mixed

Buffaloes:
- Nili-Ravi
- Kundi
- Murrah / Murrah Cross
- Ravi / Nili type variations only if labels are expert-verified
- Unknown / mixed buffalo

Also train a first-stage classifier: cow vs buffalo vs not-animal / unclear image. Low-confidence results go to the manual-entry form Abdul proposed.

## Cleaning pipeline before training
1. Keep raw downloads unchanged in dataset_raw/<source>/.
2. Build metadata.csv: file path, source, source URL, licence, species, breed label, sex/age/weight if known, consent status.
3. Remove corrupt files, exact duplicates (hash) and near-duplicates (perceptual hash).
4. Remove images with multiple animals, heavy text/watermarks, cartoons, or animals too small/occluded — or move them to a detection set.
5. Manually audit a sample from every class; fix obvious label errors.
6. Split train/validation/test by source/animal where possible so near-identical photos do not leak across splits.
7. Balance classes by collecting more local images for weak classes rather than only augmenting.
8. Keep a held-out test set of real Pakistani farm photos that never enters training.

## Recommended download order
1. Pakistan cow Kaggle set (662 MB)
2. GitHub ajitsingh98 repository (about 125 MB)
3. Mendeley Buffalo-Pak set (325 images, DOI 10.17632/vdgnxsm692.2; confirm licence on the record page when downloading)
4. Iqra University Roboflow Pakistan cow set (about 1,060 images) if download access permits
5. Indian Bovine Kaggle set (3.05 GB) as noisy supplement
6. Indian Buffalo Kaggle set after verifying real contents
7. Roboflow CC BY detection sets for cow/buffalo detection

Expected raw pool before cleaning: roughly 10,000–15,000 images, with substantial duplicates/noise. A clean, trusted Version 1 set of 4,000–7,000 images is more valuable than a larger dirty set.
