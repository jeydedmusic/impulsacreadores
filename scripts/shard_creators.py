#!/usr/bin/env python3
"""
Generador de fragmentos estáticos (Sharding) para escalar a 100,000 - 1,000,000+ fichas
sin saturar el navegador ni el servidor.

Uso:
  py scripts/shard_creators.py --input creators.json --out data --page-size 12

Genera:
  data/manifest.json
  data/all/page-1.json, page-2.json, ...
  data/cat-<slug>/page-1.json, ...
Luego coloca "manifestUrl": "data/manifest.json" en creators.json.
"""
import argparse
import json
import math
import re
from collections import defaultdict
from pathlib import Path


def slugify(text: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")
    return slug or "otros"


def priority_score(c: dict) -> float:
    if c.get("isFounder"):
        return 1e12
    supports = float(c.get("supportsReceived") or 0)
    quota = float(c.get("boostQuota") or 0)
    remaining_quota = max(0.0, quota - supports)
    active_quota_bonus = (400.0 + remaining_quota * 15.0) if remaining_quota > 0 else 0.0
    points_power = (
        float(c.get("effortPoints") or 0) * 30.0
        + float(c.get("boostPoints") or 0) * 25.0
        + float(c.get("karma") or 0) * 5.0
        + float(c.get("referrals") or 0) * 20.0
    )
    completion_penalty = 0.65 if (quota > 0 and remaining_quota == 0) else 1.0
    return ((active_quota_bonus + points_power) * completion_penalty) / (1.0 + supports * 0.2)


def write_chunks(items: list, out_dir: Path, page_size: int) -> int:
    out_dir.mkdir(parents=True, exist_ok=True)
    total_pages = max(1, math.ceil(len(items) / page_size))
    for page_idx in range(total_pages):
        chunk = items[page_idx * page_size : (page_idx + 1) * page_size]
        chunk_file = out_dir / f"page-{page_idx + 1}.json"
        chunk_file.write_text(json.dumps({"creators": chunk}, ensure_ascii=False), encoding="utf-8")
    return total_pages


def main() -> None:
    parser = argparse.ArgumentParser(description="Fragmenta creators.json en páginas pequeñas para CDN")
    parser.add_argument("--input", default="creators.json")
    parser.add_argument("--out", default="data")
    parser.add_argument("--page-size", type=int, default=12)
    args = parser.parse_args()

    src = json.loads(Path(args.input).read_text(encoding="utf-8"))
    creators = sorted(src.get("creators", []), key=priority_score, reverse=True)

    out_root = Path(args.out)
    out_root.mkdir(parents=True, exist_ok=True)

    manifest = {
        "totalCreators": len(creators),
        "pageSize": args.page_size,
        "categories": {},
    }

    all_pages = write_chunks(creators, out_root / "all", args.page_size)
    manifest["categories"]["Todos"] = {"prefix": f"{args.out}/all/page-", "pages": all_pages}

    by_cat = defaultdict(list)
    for c in creators:
        by_cat[c.get("category") or "Otros"].append(c)

    for cat, items in sorted(by_cat.items()):
        slug = slugify(cat)
        pages = write_chunks(items, out_root / f"cat-{slug}", args.page_size)
        manifest["categories"][cat] = {"prefix": f"{args.out}/cat-{slug}/page-", "pages": pages}

    (out_root / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK: {len(creators)} fichas fragmentadas en '{out_root}/manifest.json' ({len(manifest['categories'])} categorias).")


if __name__ == "__main__":
    main()
