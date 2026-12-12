#!/usr/bin/env python3
"""Build a cleaned v1 manifest from dataset_raw without modifying raw files.

- Trusted-ish sources only; the quarantined Kaggle Indian buffalo set
  (kaggle_indian_buffalo, known label noise) is excluded entirely.
- Harmonises breed spellings across sources (Fresian->Friesian,
  Kankarej->Kankrej, Neli Ravi->Nili-Ravi, Shurti->Surti, Khundi->Kundi).
- Exact duplicates removed by SHA-256; near-duplicates (same photo
  resized/cropped/recompressed) clustered by 64-bit dHash, Hamming <= 5.
  Within one breed the highest-resolution copy is kept. A near-duplicate
  cluster spanning two different breed labels is quarantined as a likely
  mislabel instead of being trusted.
- Mix / unidentified folders are kept for species (cow vs buffalo)
  training only, excluded from breed training.
- Deterministic stratified 70/15/15 train/val/test split per breed
  (seed 42), assigned after dedup so near-duplicates cannot leak
  across splits.
Outputs reports/dataset_clean_v1_manifest.csv and
reports/cleaning-v1-2026-12-12.md. Raw images are never touched.
"""
import csv
import hashlib
import random
from collections import Counter, defaultdict
from pathlib import Path

from PIL import Image

ROOT = Path.home() / "workspace/livestock-ai"
RAW = ROOT / "dataset_raw"
EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}
DHASH_MAX_DIST = 5
MIN_SIDE = 100  # flag (do not drop) images whose smaller side is below this

# source folder -> (tier, note). Quarantined source omitted on purpose.
SOURCES = {
    "kaggle_pakistan_cow": "A",
    "github_ajitsingh98": "A",
    "mendeley_buffalo_pak": "A",
    "kaggle_indian_bovine": "B",  # uncurated Google-Images buffalo folders
}

BUFFALO_BREEDS = {
    "banni", "bhadawari", "bhadwari", "jaffrabadi", "jaffarabadi", "kundi",
    "khundi", "mehsana", "murrah", "nagpuri", "nili-ravi", "surti",
    "shurti", "toda",
}

CANON = {
    "fresian": "Friesian", "fresian cross": "Friesian Cross",
    "kankarej": "Kankrej", "neli ravi": "Nili-Ravi",
    "nili ravi": "Nili-Ravi", "nili_ravi": "Nili-Ravi",
    "nili-ravi": "Nili-Ravi", "shurti": "Surti", "khundi": "Kundi",
    "unidentified (mixed)": "Mixed/Unidentified", "mix": "Mixed/Unidentified",
}


def canon_label(raw: str):
    """Return (species, canonical breed) from a raw folder name."""
    label = raw.strip()
    low = label.lower()
    species = None
    for suffix, sp in ((" buffalo", "buffalo"), (" cow", "cow")):
        if low.endswith(suffix):
            species = sp
            label = label[: -len(suffix)].strip()
            low = label.lower()
            break
    breed = CANON.get(low, label.title().replace("_", "-"))
    if species is None:
        species = ("buffalo" if breed.lower() in BUFFALO_BREEDS
                   or low.replace("_", "-") in BUFFALO_BREEDS
                   or low in ("mix",) else "cow")
    return species, breed


def dhash(img: Image.Image) -> int:
    g = img.convert("L").resize((9, 8))
    px = list(g.getdata())
    bits = 0
    for row in range(8):
        for col in range(8):
            bits = (bits << 1) | (1 if px[row * 9 + col] > px[row * 9 + col + 1] else 0)
    return bits


def main() -> int:
    rows = []
    for source, tier in SOURCES.items():
        base = RAW / source
        for path in sorted(p for p in base.rglob("*") if p.suffix.lower() in EXTS):
            # skip non-animal website/figure assets in the GitHub repo
            if "Cattle_Resized" not in path.parts and source == "github_ajitsingh98":
                continue
            species, breed = canon_label(path.parent.name)
            data = path.read_bytes()
            sha = hashlib.sha256(data).hexdigest()
            try:
                with Image.open(path) as img:
                    img.load()
                    w, h = img.size
                    dh = dhash(img)
                status = "ok"
            except Exception:
                w = h = 0
                dh = None
                status = "corrupt"
            rows.append({
                "path": str(path.relative_to(ROOT)), "source": source,
                "tier": tier, "raw_label": path.parent.name,
                "species": species, "breed": breed, "width": w, "height": h,
                "sha256": sha, "dhash": dh, "status": status, "split": "",
                "breed_training": "yes" if breed != "Mixed/Unidentified" else "no",
                "small_image": "yes" if status == "ok" and min(w, h) < MIN_SIDE else "no",
            })

    # Exact duplicates: keep first (sources iterated A-tier first).
    seen = {}
    for r in rows:
        if r["status"] != "ok":
            continue
        if r["sha256"] in seen:
            r["status"] = "exact_duplicate"
        else:
            seen[r["sha256"]] = r

    # Near-duplicate clustering via dHash buckets (split hash into 6 blocks;
    # Hamming <=5 guarantees at least one block matches exactly).
    ok = [r for r in rows if r["status"] == "ok"]
    parent = {id(r): id(r) for r in ok}
    by_id = {id(r): r for r in ok}

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(a, b):
        ra, rb = find(a), find(b)
        if ra != rb:
            parent[rb] = ra

    blocks = defaultdict(list)
    bounds = [(0, 11), (11, 22), (22, 33), (33, 44), (44, 54), (54, 64)]
    for r in ok:
        for i, (a, b) in enumerate(bounds):
            key = (i, (r["dhash"] >> (64 - b)) & ((1 << (b - a)) - 1))
            for other in blocks[key]:
                if bin(r["dhash"] ^ other["dhash"]).count("1") <= DHASH_MAX_DIST:
                    union(id(r), id(other))
            blocks[key].append(r)

    clusters = defaultdict(list)
    for r in ok:
        clusters[find(id(r))].append(r)

    conflict_clusters = 0
    for members in clusters.values():
        if len(members) == 1:
            continue
        labels = {(m["species"], m["breed"]) for m in members}
        # Mixed/Unidentified makes no breed claim, so it never conflicts
        # with a specific breed label on the same photo.
        specific = {lab for lab in labels if lab[1] != "Mixed/Unidentified"}
        if len(specific) > 1:
            conflict_clusters += 1
            for m in members:
                m["status"] = "label_conflict_quarantine"
        elif len(specific) == 1 and len(labels) > 1:
            keep = [m for m in members if m["breed"] != "Mixed/Unidentified"]
            keep.sort(key=lambda m: (-(m["width"] * m["height"]), m["path"]))
            for m in members:
                if m is not keep[0]:
                    m["status"] = "near_duplicate"
        else:
            members.sort(key=lambda m: (-(m["width"] * m["height"]), m["path"]))
            for m in members[1:]:
                m["status"] = "near_duplicate"

    # Stratified split among surviving breed-training images.
    rng = random.Random(42)
    by_breed = defaultdict(list)
    for r in rows:
        if r["status"] == "ok" and r["breed_training"] == "yes":
            by_breed[(r["species"], r["breed"])].append(r)
    for members in by_breed.values():
        members.sort(key=lambda m: m["path"])
        rng.shuffle(members)
        n = len(members)
        n_test = max(1, round(n * 0.15)) if n >= 10 else 0
        n_val = max(1, round(n * 0.15)) if n >= 10 else 0
        for i, m in enumerate(members):
            m["split"] = "test" if i < n_test else "val" if i < n_test + n_val else "train"
    for r in rows:  # species-only (mixed) survivors: train only, never test
        if r["status"] == "ok" and r["breed_training"] == "no":
            r["split"] = "train_species_only"

    out_csv = ROOT / "reports/dataset_clean_v1_manifest.csv"
    fields = ["path", "source", "tier", "raw_label", "species", "breed",
              "breed_training", "width", "height", "small_image", "sha256",
              "status", "split"]
    with out_csv.open("w", newline="") as fh:
        wtr = csv.DictWriter(fh, fieldnames=fields, extrasaction="ignore")
        wtr.writeheader()
        wtr.writerows(rows)

    status_counts = Counter(r["status"] for r in rows)
    kept = [r for r in rows if r["status"] == "ok"]
    breed_counts = Counter((r["species"], r["breed"]) for r in kept
                           if r["breed_training"] == "yes")
    split_counts = Counter(r["split"] for r in kept)
    species_counts = Counter(r["species"] for r in kept
                             if r["breed_training"] == "yes")

    lines = [
        "# Cow & Buffalo Dataset — Cleaning v1",
        "Date: 2026-12-12",
        "",
        "Raw files untouched. Quarantined Kaggle Indian buffalo set "
        "(2,785 images, known label noise) excluded. Manifest: "
        "`reports/dataset_clean_v1_manifest.csv` (one row per scanned image, "
        "with status and split). Script: `scripts/clean_dataset_v1.py`.",
        "",
        "## What was removed",
        f"- Scanned (trusted-ish sources): {len(rows)}",
    ]
    for s, n in sorted(status_counts.items()):
        lines.append(f"- {s}: {n}")
    lines += [
        f"- Near-duplicate clusters spanning 2+ breed labels "
        f"(quarantined as likely mislabels): {conflict_clusters}",
        f"- Kept: {len(kept)} "
        f"({sum(1 for r in kept if r['breed_training']=='yes')} breed-labelled, "
        f"{sum(1 for r in kept if r['breed_training']=='no')} mixed/species-only)",
        f"- Small images kept but flagged (min side <{MIN_SIDE}px): "
        f"{sum(1 for r in kept if r['small_image']=='yes')}",
        "",
        "## Kept breed-labelled images by species",
        f"- Cow: {species_counts.get('cow',0)}",
        f"- Buffalo: {species_counts.get('buffalo',0)}",
        "",
        "## Split (stratified per breed, after dedup)",
    ]
    for s in ("train", "val", "test", "train_species_only"):
        lines.append(f"- {s}: {split_counts.get(s,0)}")
    lines += ["", "## Kept images per breed (breed-labelled only)"]
    for (sp, breed), n in sorted(breed_counts.items(), key=lambda kv: (kv[0][0], -kv[1])):
        lines.append(f"- {sp} / {breed}: {n}")
    weak = [f"{sp}/{b} ({n})" for (sp, b), n in sorted(breed_counts.items()) if n < 60]
    lines += [
        "",
        "## Weak classes (<60 kept images)",
        "- " + (", ".join(weak) if weak else "none"),
        "",
        "## Honest limits",
        "- dHash catches resized/cropped copies of the same photo, not "
        "different photos of the same animal, and not wrong labels on "
        "unique photos. Visual label audit is still needed, especially "
        "for tier-B Indian bovine buffalo folders.",
        "- Cross-source label conflicts were quarantined, not resolved; "
        "reviewing those clusters may recover some images.",
        "- Mixed/Unidentified images are species-training only and are "
        "never placed in val/test.",
    ]
    (ROOT / "reports/cleaning-v1-2026-12-12.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
