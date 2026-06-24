import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import Database from 'better-sqlite3'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')
const distDir = join(root, 'dist-data')

mkdirSync(distDir, { recursive: true })

// Load all data
const makes = JSON.parse(readFileSync(join(root, 'data/makes.json'), 'utf-8'))

const modelsDir = join(root, 'data/models')
const modelFiles = readdirSync(modelsDir).filter(f => f.endsWith('.json'))
const allModels = modelFiles.flatMap(f =>
  JSON.parse(readFileSync(join(modelsDir, f), 'utf-8'))
)

// Build SQLite
console.log('Building SQLite database...')
const db = new Database(join(root, 'open-vehicle-db.db'))

db.exec(`
  DROP TABLE IF EXISTS models;
  DROP TABLE IF EXISTS makes;

  CREATE TABLE makes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    founded INTEGER,
    active INTEGER NOT NULL,
    "group" TEXT,
    wikidata TEXT,
    aliases TEXT,
    logo TEXT,
    _sources TEXT
  );

  CREATE TABLE models (
    id TEXT PRIMARY KEY,
    make_id TEXT NOT NULL REFERENCES makes(id),
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    fuel TEXT NOT NULL,
    markets TEXT NOT NULL,
    production_from INTEGER NOT NULL,
    production_to INTEGER,
    wikidata TEXT,
    aliases TEXT,
    _sources TEXT
  );

  CREATE INDEX idx_models_make ON models(make_id);
  CREATE INDEX idx_models_type ON models(type);
  CREATE INDEX idx_makes_country ON makes(country);
`)

const insertMake = db.prepare(`
  INSERT INTO makes (id, name, country, founded, active, "group", wikidata, aliases, logo, _sources)
  VALUES (@id, @name, @country, @founded, @active, @group, @wikidata, @aliases, @logo, @sources)
`)

const insertModel = db.prepare(`
  INSERT INTO models (id, make_id, name, type, fuel, markets, production_from, production_to, wikidata, aliases, _sources)
  VALUES (@id, @make_id, @name, @type, @fuel, @markets, @production_from, @production_to, @wikidata, @aliases, @sources)
`)

db.transaction(() => {
  for (const make of makes) {
    insertMake.run({
      ...make,
      active: make.active ? 1 : 0,
      aliases: JSON.stringify(make.aliases ?? []),
      logo: make.logo ? JSON.stringify(make.logo) : null,
      sources: make._sources ? JSON.stringify(make._sources) : null,
    })
  }
  for (const model of allModels) {
    insertModel.run({
      ...model,
      fuel: JSON.stringify(model.fuel),
      markets: JSON.stringify(model.markets),
      production_from: model.production.from,
      production_to: model.production.to ?? null,
      aliases: JSON.stringify(model.aliases ?? []),
      sources: model._sources ? JSON.stringify(model._sources) : null,
    })
  }
})()

db.close()
console.log(`  SQLite: ${makes.length} makes, ${allModels.length} models`)

// Build JSON bundles
writeFileSync(join(distDir, 'makes.json'), JSON.stringify(makes, null, 2))
writeFileSync(join(distDir, 'models.json'), JSON.stringify(allModels, null, 2))
writeFileSync(join(distDir, 'all.json'), JSON.stringify({ makes, models: allModels }, null, 2))
console.log(`  JSON bundles written to dist-data/`)

console.log('\n✅ Build complete')
