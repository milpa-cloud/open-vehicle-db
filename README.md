# open-vehicle-db

> Open source global vehicle database — makes, models, specs. The free alternative to Chrome Data.

No sign-up. No API key. No rate limits. CC BY 4.0 data, MIT tooling.

---

## What's in it

- **~120 makes** — Japan, USA, Germany, Korea, France, Italy, China, India, and more
- **400+ models** — production years, body types, fuel types, markets
- **Logo URLs** — Wikipedia Commons references with license info
- **Wikidata QIDs** — for linked data interoperability

## Use it

### Via CDN (no install)

```js
// All makes
const makes = await fetch(
  'https://cdn.jsdelivr.net/gh/open-vehicle-db/open-vehicle-db@main/data/makes.json'
).then(r => r.json())

// Models for a specific brand
const models = await fetch(
  'https://cdn.jsdelivr.net/gh/open-vehicle-db/open-vehicle-db@main/data/models/toyota.json'
).then(r => r.json())
```

### Via npm

```bash
npm install open-vehicle-db
```

```ts
import { getMakes, getModels, filterModels } from 'open-vehicle-db'

// All makes
const makes = getMakes()

// Toyota models
const toyotaModels = getModels('toyota')

// All active electric SUVs in Europe
const evs = filterModels({ type: 'suv', fuel: 'electric', market: 'eu', activeOnly: true })
```

### Via Datasette (API + browser)

Coming soon at `https://open-vehicle-db.hf.space` — full SQL queries via Hugging Face Spaces.

---

## Data schema

### Make

```ts
{
  id: string           // kebab-case slug, permanent
  name: string
  country: string      // ISO 3166-1 alpha-2
  founded: number | null
  active: boolean
  group: string | null // corporate group id
  wikidata: string | null  // Wikidata QID (e.g. "Q53268")
  aliases: string[]
  logo: {
    url: string
    source: "wikimedia" | "carlogos" | "official" | "other"
    license: "public_domain" | "cc0" | "cc-by" | "cc-by-sa" | "trademark_fair_use"
  } | null
}
```

### Model

```ts
{
  id: string           // kebab-case slug, permanent
  make_id: string      // references a make id
  name: string
  type: "sedan" | "hatchback" | "suv" | "crossover" | "pickup" |
        "minivan" | "van" | "coupe" | "convertible" | "wagon" | "other"
  fuel: Array<"gasoline" | "diesel" | "electric" | "hybrid" |
              "phev" | "lpg" | "hydrogen" | "ethanol">
  markets: Array<"global" | "na" | "eu" | "latam" | "asia" |
                 "oceania" | "africa" | "me">
  production: { from: number, to: number | null }
  wikidata: string | null
  aliases: string[]
}
```

---

## File structure

```
data/
  makes.json           ← all makes
  models/
    toyota.json        ← models per brand (one file = cleaner PRs)
    honda.json
    ...
  logos/
    sources.json       ← logo URL + license per make
schema/
  make.schema.ts       ← Zod schemas
  model.schema.ts
scripts/
  validate.ts          ← validates all JSON against schema
  build.ts             ← generates SQLite + dist bundles
  sync-wikidata.ts     ← enriches data from Wikidata SPARQL
src/                   ← npm package source
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

Quick rules:
- IDs are **permanent** — never change a slug once published
- Run `npm run validate` before opening a PR
- All PRs must pass CI (GitHub Actions runs validate automatically)

---

## License

- **Data** (`data/`): [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) — free to use including commercially, attribution required
- **Code** (`src/`, `scripts/`): MIT
- **Logos**: see [TRADEMARK_NOTICE.md](TRADEMARK_NOTICE.md)
