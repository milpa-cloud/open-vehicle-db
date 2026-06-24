/**
 * Enriches makes.json with Wikidata QIDs and additional metadata.
 * Queries the Wikidata SPARQL endpoint (free, no API key required).
 *
 * Usage: npm run sync:wikidata
 */

import { readFileSync, writeFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const WIKIDATA_ENDPOINT = 'https://query.wikidata.org/sparql'

const QUERY = `
SELECT ?make ?makeLabel ?country ?countryLabel ?founded ?dissolved WHERE {
  ?make wdt:P31 wd:Q786820.        # instance of: automobile manufacturer
  OPTIONAL { ?make wdt:P17 ?country. }
  OPTIONAL { ?make wdt:P571 ?founded. }
  OPTIONAL { ?make wdt:P576 ?dissolved. }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}
ORDER BY ?makeLabel
`

async function fetchWikidata() {
  const url = `${WIKIDATA_ENDPOINT}?query=${encodeURIComponent(QUERY)}&format=json`
  const res = await fetch(url, {
    headers: { 'User-Agent': 'open-vehicle-db/0.1 (https://github.com/open-vehicle-db)' },
  })
  if (!res.ok) throw new Error(`Wikidata error: ${res.status}`)
  return res.json() as Promise<{
    results: {
      bindings: Array<{
        make: { value: string }
        makeLabel: { value: string }
        country?: { value: string }
        countryLabel?: { value: string }
        founded?: { value: string }
        dissolved?: { value: string }
      }>
    }
  }>
}

async function main() {
  console.log('Fetching automobile manufacturers from Wikidata...')
  const data = await fetchWikidata()
  const bindings = data.results.bindings

  console.log(`  Got ${bindings.length} results`)

  // Build a lookup map: label → QID
  const wikidataMap = new Map<string, string>()
  for (const b of bindings) {
    const qid = b.make.value.split('/').pop()!
    const label = b.makeLabel.value.toLowerCase().replace(/\s+/g, '-')
    wikidataMap.set(label, qid)
    // Also store the raw label
    wikidataMap.set(b.makeLabel.value.toLowerCase(), qid)
  }

  // Load existing makes and enrich
  const makes = JSON.parse(readFileSync(join(root, 'data/makes.json'), 'utf-8')) as Array<{
    id: string
    name: string
    wikidata: string | null
    _sources?: Record<string, string>
  }>

  let enriched = 0
  for (const make of makes) {
    if (make.wikidata) continue

    const qid =
      wikidataMap.get(make.id) ??
      wikidataMap.get(make.name.toLowerCase()) ??
      wikidataMap.get(make.name.toLowerCase().replace(/\s+/g, '-'))

    if (qid) {
      make.wikidata = qid
      make._sources = { ...make._sources, wikidata: 'wikidata-sparql' }
      enriched++
    }
  }

  writeFileSync(join(root, 'data/makes.json'), JSON.stringify(makes, null, 2))
  console.log(`  Enriched ${enriched}/${makes.length} makes with Wikidata QIDs`)
  console.log('✅ Done. Run npm run validate to check.')
}

main().catch(console.error)
