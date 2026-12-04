#!/usr/bin/env python3
"""Validate data/results.yaml and emit site/data/results.json.

Usage:
    python3 scripts/build.py            # validate + write JSON
    python3 scripts/build.py --check    # validate + fail if JSON is stale

The page renders only from the emitted JSON, so this script is the single
place where the brief's rules are enforced:

  * results may only name flows that are live for that category
    (anything else is a structural N.A. cell);
  * every organization has a name, a logs folder and a results block;
  * logo files that are referenced must exist;
  * AuthHub never appears;
  * "All applicable flows" is computed here, never hand-entered;
  * evidence (v2) references known organizations and live cells.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "data" / "results.yaml"
OUTPUT = ROOT / "site" / "data" / "results.json"
LOGOS = ROOT / "site" / "logos"

DRIVE_FOLDER = re.compile(r"^https://drive\.google\.com/drive/folders/[A-Za-z0-9_-]+$")
SLUG = re.compile(r"^[a-z0-9][a-z0-9-]*$")
SCRIPT_TAG = re.compile(r'<script src="data/results\.js(?:\?v=[0-9a-f]+)?"></script>')


class ValidationError(Exception):
    pass


def fail(errors: list[str]) -> None:
    for e in errors:
        print(f"error: {e}", file=sys.stderr)
    raise SystemExit(1)


def load() -> dict:
    with SOURCE.open(encoding="utf-8") as f:
        return yaml.safe_load(f)


def validate(data: dict) -> list[str]:
    errors: list[str] = []

    for key in ("as_of", "as_of_label", "source_matrix", "flows", "categories", "organizations"):
        if key not in data:
            errors.append(f"missing top-level key: {key}")
    if errors:
        return errors

    flow_ids = [f["id"] for f in data["flows"]]
    if len(set(flow_ids)) != len(flow_ids):
        errors.append("duplicate flow ids")
    for f in data["flows"]:
        for key in ("id", "label", "qualifies"):
            if not f.get(key):
                errors.append(f"flow {f.get('id')!r} missing {key}")

    cat_ids = [c["id"] for c in data["categories"]]
    if len(set(cat_ids)) != len(cat_ids):
        errors.append("duplicate category ids")
    live: dict[str, list[str]] = {}
    for c in data["categories"]:
        for key in ("id", "label", "singular", "matrix_column", "flows"):
            if not c.get(key):
                errors.append(f"category {c.get('id')!r} missing {key}")
        bad = [x for x in c.get("flows", []) if x not in flow_ids]
        if bad:
            errors.append(f"category {c['id']}: unknown flows {bad}")
        live[c["id"]] = list(c.get("flows", []))

    org_ids: set[str] = set()
    names: set[str] = set()
    for o in data["organizations"]:
        oid = o.get("id", "<missing id>")
        if not SLUG.match(str(oid)):
            errors.append(f"organization id {oid!r} is not a lowercase slug")
        if oid in org_ids:
            errors.append(f"duplicate organization id {oid}")
        org_ids.add(oid)

        name = o.get("name")
        if not name:
            errors.append(f"{oid}: missing name")
        elif name in names:
            errors.append(f"{oid}: duplicate name {name!r}")
        else:
            names.add(name)

        blob = json.dumps(o).lower()
        if "authhub" in blob:
            errors.append(f"{oid}: AuthHub results are ignored and must not appear")

        folder = o.get("logs_folder", "")
        if not DRIVE_FOLDER.match(str(folder)):
            errors.append(f"{oid}: logs_folder must be a public Google Drive folder URL")

        logo = o.get("logo")
        if logo and not (LOGOS / logo).is_file():
            errors.append(f"{oid}: logo file site/logos/{logo} not found")

        impl = o.get("implementation")
        if impl is not None and not isinstance(impl, (str, dict)):
            errors.append(f"{oid}: implementation must be a string or a map keyed by category")
        if isinstance(impl, dict):
            for k in impl:
                if k not in live:
                    errors.append(f"{oid}: implementation key {k!r} is not a category")

        results = o.get("results")
        if not isinstance(results, dict) or not results:
            errors.append(f"{oid}: results must be a non-empty map")
            continue
        for cat, flows in results.items():
            if cat not in live:
                errors.append(f"{oid}: unknown category {cat!r}")
                continue
            if not isinstance(flows, list) or not flows:
                errors.append(f"{oid}: results.{cat} must be a non-empty list")
                continue
            if len(set(flows)) != len(flows):
                errors.append(f"{oid}: results.{cat} has duplicates")
            for fl in flows:
                if fl not in flow_ids:
                    errors.append(f"{oid}: results.{cat} names unknown flow {fl!r}")
                elif fl not in live[cat]:
                    errors.append(
                        f"{oid}: results.{cat} lists {fl}, but {cat} × {fl} is a structural N.A. cell"
                    )

    # v2 evidence block: optional, but if present it must be coherent.
    for o in data["organizations"]:
        oid = o.get("id")
        for i, ev in enumerate(o.get("evidence") or []):
            where = f"{oid}: evidence[{i}]"
            cell = str(ev.get("cell", ""))
            if "." not in cell:
                errors.append(f"{where}: cell must look like category.flow")
                continue
            cat, fl = cell.split(".", 1)
            if cat not in live or fl not in live.get(cat, []):
                errors.append(f"{where}: {cell} is not a live cell")
            elif fl not in (o.get("results") or {}).get(cat, []):
                errors.append(f"{where}: {cell} is not a ✅ result for this organization")
            cp = ev.get("counterpart")
            if cp not in org_ids:
                errors.append(f"{where}: counterpart {cp!r} is not a known organization id")
            if cp == oid:
                errors.append(f"{where}: counterpart must be a different organization")
            reports = ev.get("reports") or []
            if not reports:
                errors.append(f"{where}: at least one report link is required")
            for r in reports:
                if r.get("by") not in org_ids:
                    errors.append(f"{where}: report.by {r.get('by')!r} is not a known organization id")
                if not str(r.get("url", "")).startswith("https://"):
                    errors.append(f"{where}: report.url must be https")

    return errors


def compute(data: dict) -> dict:
    """Derive the grid the page renders. Alphabetical within each cell. The
    'all applicable flows' list is computed for every row; for a row with a
    single live flow it equals that flow's cell and the page shows the tiles
    there, pointing the flow cell at it."""
    orgs = sorted(data["organizations"], key=lambda o: o["name"].casefold())
    by_id = {o["id"]: o for o in orgs}

    grid = []
    for c in data["categories"]:
        live = c["flows"]
        cells = {}
        for fl in [f["id"] for f in data["flows"]]:
            if fl not in live:
                cells[fl] = None  # structural N.A.
                continue
            cells[fl] = [o["id"] for o in orgs if fl in o["results"].get(c["id"], [])]
        all_flows = [
            o["id"] for o in orgs if all(fl in o["results"].get(c["id"], []) for fl in live)
        ]
        grid.append({
            "category": c["id"],
            "cells": cells,
            "all_flows": all_flows,
            "single_flow": live[0] if len(live) == 1 else None,
        })

    evidence_index: dict[str, list[dict]] = {}
    for o in orgs:
        for ev in o.get("evidence") or []:
            key = f"{o['id']}:{ev['cell']}"
            evidence_index.setdefault(key, []).append(
                {
                    "counterpart": ev["counterpart"],
                    "counterpart_name": by_id[ev["counterpart"]]["name"],
                    "reports": [
                        {"by": r["by"], "by_name": by_id[r["by"]]["name"], "url": r["url"]}
                        for r in ev["reports"]
                    ],
                    "notes": ev.get("notes", ""),
                }
            )

    return {
        "as_of": data["as_of"],
        "as_of_label": data["as_of_label"],
        "source_matrix": data["source_matrix"],
        "flows": data["flows"],
        "categories": data["categories"],
        "organizations": [
            {
                "id": o["id"],
                "name": o["name"],
                "short_name": o.get("short_name") or o["name"],
                "implementation": o.get("implementation") or "",
                "logo": o.get("logo") or "",
                "logs_folder": o["logs_folder"],
                "results": o["results"],
            }
            for o in orgs
        ],
        "grid": grid,
        "evidence": evidence_index,
    }


def summarize(out: dict) -> None:
    cats = {c["id"]: c for c in out["categories"]}
    print(f"{len(out['organizations'])} implementations; {out['as_of_label']}")
    for row in out["grid"]:
        c = cats[row["category"]]
        parts = []
        for fl, ids in row["cells"].items():
            parts.append(f"{fl}={'N.A.' if ids is None else len(ids)}")
        parts.append(f"all={len(row['all_flows'])}")
        print(f"  {c['label']:<26} " + "  ".join(parts))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="fail if results.json is out of date")
    args = ap.parse_args()

    data = load()
    errors = validate(data)
    if errors:
        fail(errors)

    out = compute(data)
    text = json.dumps(out, indent=2, ensure_ascii=False) + "\n"
    # results.js mirrors results.json so the page also works from file:// (booth
    # laptops without a web server) where fetch() of a local JSON file is blocked.
    js_text = "window.INTEROP_RESULTS = " + text.rstrip() + ";\n"
    outputs = {OUTPUT: text, OUTPUT.with_suffix(".js"): js_text}

    # Cache-bust the data script in the HTML pages so a browser never shows a
    # stale results.js after the data changes.
    version = hashlib.sha256(js_text.encode("utf-8")).hexdigest()[:10]
    for page in (ROOT / "site" / "index.html", ROOT / "site" / "cell.html"):
        html = page.read_text(encoding="utf-8")
        new_html = SCRIPT_TAG.sub(f'<script src="data/results.js?v={version}"></script>', html)
        if new_html != html:
            outputs[page] = new_html

    if args.check:
        stale = [
            p.relative_to(ROOT)
            for p, t in outputs.items()
            if not p.exists() or p.read_text(encoding="utf-8") != t
        ]
        if stale:
            fail([f"{p} is stale; run scripts/build.py and commit the result" for p in stale])
        print("ok: data valid and generated files up to date")
    else:
        OUTPUT.parent.mkdir(parents=True, exist_ok=True)
        for p, t in outputs.items():
            p.write_text(t, encoding="utf-8")
            print(f"wrote {p.relative_to(ROOT)}")
    summarize(out)


if __name__ == "__main__":
    main()
