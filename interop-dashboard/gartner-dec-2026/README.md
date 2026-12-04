# MCP Security Interop — public results page (December 2026)

Static page showing which implementations demonstrated interoperability in the
OpenID Foundation AI Identity Management Community Group's MCP security interop,
by product category and by flow. Shown at the Gartner IAM Summit, Dec 7–9, 2026.

**Live:** https://openid.github.io/cg-ai-identity-management/gartner-dec-2026/

## Layout

```
data/results.yaml      ← the only thing you edit. One entry per implementation.
scripts/build.py       ← validates results.yaml, emits site/data/results.{json,js}
site/                  ← what gets published, as-is
  index.html, app.js   ← the logo grid
  cell.html, cell.js   ← per-cell evidence page (tile click-through)
  style.css
  logos/               ← SVG (PNG fallback) per organization, referenced from results.yaml
  data/results.json    ← generated; committed so the page has no build step
  data/results.js      ← same data as a script, so the page also works from file://
```

CI (`.github/workflows/interop-dashboard.yml` at the repo root) runs the
validator on every PR that touches `interop-dashboard/**` and deploys to GitHub
Pages on merge to `main`. Nothing outside this folder is published.

## Editing results

1. Edit `data/results.yaml`.
2. Run `python3 scripts/build.py` (needs `pyyaml`) and commit the regenerated files under `site/data/`.
3. Open a PR. CI fails if the generated files are stale or the data breaks a rule.

Rules enforced by the validator:

- A result may only name a flow that is **live** for its category. Live flows per
  category are declared under `categories:`; everything else is a structural
  N.A. cell and is rendered hatched.
- Only plain ✅ cells of the Results Matrix are listed. `N.A.✅` never counts.
- Every organization needs a unique `id`, a `name`, a public Drive `logs_folder`
  and a non-empty `results` block. A `logo`, if given, must exist in `site/logos/`.
- AuthHub must not appear anywhere.
- "All applicable flows" is computed by the build, never hand-entered.

## Adding a logo

Drop `site/logos/<id>.svg` (or `.png`) and set `logo: <id>.svg` on the
organization. Tiles are a fixed size; the logo is scaled to fit and the name
becomes screen-reader-only. Optionally set `implementation:` to show a product
name under the logo (a string, or a map keyed by category id if products differ).

## Adding per-cell evidence (v2)

Add an `evidence:` list to the organization. Each item is one qualifying run:

```yaml
    evidence:
      - cell: gateway.ema
        counterpart: curity
        reports:
          - { by: lumoin, url: https://drive.google.com/file/d/... }
          - { by: curity, url: https://drive.google.com/file/d/... }
        notes: ""   # optional
```

The validator checks that the cell is a ✅ result for that organization, that
`counterpart` and every `by` are known organization ids, and that links are
https. The evidence page (`cell.html?org=lumoin&cell=gateway.ema`) then shows
the runs and "interoperated with N independent implementations". Cells without
evidence still work; they link the organization's folder.

## Local preview

Open `site/index.html` directly in a browser, or serve the folder:

```sh
python3 -m http.server -d site 8000
```

Views: **Booth view** (toggle in the header, or `#booth` in the URL) enlarges
tiles for a kiosk screen; **Print / poster** uses an A3-landscape print
stylesheet.

## Decisions of record

- Identity provider × CIMD is N.A.: the matrix's ✅ rests on the AS result and
  no separate OIDC sign-in was tested (ruling of 2026-12-04).
- Individuals (Will Adams, James Siyuan He) get plain name tiles like everyone else.
- Okta and Okta (Auth0) are separate implementations with separate tiles.
- Cutoff: tests filed by 2026-12-01 23:59:59 PST.
