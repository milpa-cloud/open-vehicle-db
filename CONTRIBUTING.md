# Contributing to open-vehicle-db

Thanks for helping improve the database. Contributions are how this stays alive.

## Types of contributions

- **Missing model** — a model that exists but isn't in the DB
- **Wrong data** — incorrect production years, markets, fuel types, etc.
- **Missing make** — a brand not in `makes.json`
- **Logo URL** — a logo URL that's broken or has a better source
- **Wikidata QID** — filling in missing `wikidata` fields

## Rules

### IDs are permanent

Once a `id` is published in a release, it **cannot change**. If a brand is commonly known by another name, add it to `aliases` — do not rename the `id`.

### All PRs must pass validation

Run `npm run validate` before opening a PR. PRs that fail CI won't be merged.

```bash
npm install
npm run validate
```

### Required fields

Every make must have: `id`, `name`, `country`, `founded`, `active`, `group`, `wikidata`, `aliases`, `logo`

Every model must have: `id`, `make_id`, `name`, `type`, `fuel`, `markets`, `production`

Fields can be `null` if unknown — but they must be present.

### Sources

If you're adding or correcting data, add a `_sources` field with where you got it:

```json
{
  "_sources": {
    "production": "wikidata",
    "markets": "wikipedia-en"
  }
}
```

## How to contribute

1. Fork the repo
2. Edit the relevant file in `data/`
3. Run `npm run validate`
4. Open a PR with a short description of what you changed and why

## Opening issues

Use GitHub Issues for:
- **Missing model**: title `[model] Toyota GR Yaris`
- **Wrong data**: title `[wrong] Nissan Tsuru production.to should be 2017`
- **Missing make**: title `[make] Rivian`
