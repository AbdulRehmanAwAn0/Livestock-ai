#!/usr/bin/env python3
"""Audit a raw cow/buffalo image dataset before training.

Usage:
    python3 audit_dataset.py [dataset_raw_dir] [output_csv]

Expects images organised as dataset_raw/<source>/<breed_label>/*.jpg
(the breed label is taken from the parent folder name; source from the
folder above it). Writes a metadata CSV with one row per image:
path, source, breed_label, width, height, sha256, status
where status is ok / corrupt / duplicate_of:<first path with same hash>.
Prints per-label counts of usable (ok, non-duplicate) images.
Never modifies the raw images.
"""
import csv
import hashlib
import sys
from collections import Counter
from pathlib import Path

from PIL import Image

EXTS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}


def main() -> int:
    root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("dataset_raw")
    out = Path(sys.argv[2]) if len(sys.argv) > 2 else Path("metadata.csv")
    if not root.is_dir():
        print(f"No such directory: {root}")
        return 1

    rows, seen_hashes = [], {}
    for path in sorted(p for p in root.rglob("*") if p.suffix.lower() in EXTS):
        rel = path.relative_to(root)
        source = rel.parts[0] if len(rel.parts) > 2 else ""
        label = rel.parts[-2] if len(rel.parts) > 1 else ""
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        try:
            with Image.open(path) as img:
                img.verify()
            with Image.open(path) as img:
                width, height = img.size
            status = "ok"
        except Exception:
            width = height = ""
            status = "corrupt"
        if status == "ok" and digest in seen_hashes:
            status = f"duplicate_of:{seen_hashes[digest]}"
        elif status == "ok":
            seen_hashes[digest] = str(rel)
        rows.append({
            "path": str(rel), "source": source, "breed_label": label,
            "width": width, "height": height, "sha256": digest,
            "status": status,
            # Fill these in during manual audit / local collection:
            "species": "", "sex": "", "age": "", "weight_kg": "",
            "licence": "", "consent": "", "notes": "",
        })

    fields = ["path", "source", "breed_label", "species", "sex", "age",
              "weight_kg", "width", "height", "sha256", "status",
              "licence", "consent", "notes"]
    with out.open("w", newline="") as fh:
        writer = csv.DictWriter(fh, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)

    usable = Counter(r["breed_label"] for r in rows if r["status"] == "ok")
    bad = Counter(r["status"].split(":")[0] for r in rows if r["status"] != "ok")
    print(f"Scanned {len(rows)} images -> {out}")
    for label, n in sorted(usable.items()):
        print(f"  {label or '(no label)'}: {n} usable")
    for status, n in sorted(bad.items()):
        print(f"  {status}: {n}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
