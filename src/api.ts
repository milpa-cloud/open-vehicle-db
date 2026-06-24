import type { Make, Model, VehicleType, FuelType, Market } from './types.js'

// eslint-disable-next-line @typescript-eslint/no-require-imports
const makesData: Make[] = require('../data/makes.json')

function loadModels(): Model[] {
  const { readdirSync, readFileSync } = require('fs')
  const { join } = require('path')
  const dir = join(__dirname, '../data/models')
  return readdirSync(dir)
    .filter((f: string) => f.endsWith('.json'))
    .flatMap((f: string) => JSON.parse(readFileSync(join(dir, f), 'utf-8')) as Model[])
}

let _models: Model[] | null = null
function getModelsData(): Model[] {
  if (!_models) _models = loadModels()
  return _models
}

export function getMakes(): Make[] {
  return makesData
}

export function getMake(id: string): Make | undefined {
  return makesData.find(m => m.id === id)
}

export function getModels(makeId?: string): Model[] {
  const models = getModelsData()
  return makeId ? models.filter(m => m.make_id === makeId) : models
}

export function getModel(id: string): Model | undefined {
  return getModelsData().find(m => m.id === id)
}

export function searchMakes(query: string): Make[] {
  const q = query.toLowerCase()
  return makesData.filter(
    m =>
      m.name.toLowerCase().includes(q) ||
      m.id.includes(q) ||
      m.aliases.some(a => a.toLowerCase().includes(q))
  )
}

export function searchModels(query: string): Model[] {
  const q = query.toLowerCase()
  return getModelsData().filter(
    m =>
      m.name.toLowerCase().includes(q) ||
      m.id.includes(q) ||
      m.aliases.some(a => a.toLowerCase().includes(q))
  )
}

export function filterModels(filters: {
  makeId?: string
  type?: VehicleType
  fuel?: FuelType
  market?: Market
  activeOnly?: boolean
}): Model[] {
  return getModelsData().filter(m => {
    if (filters.makeId && m.make_id !== filters.makeId) return false
    if (filters.type && m.type !== filters.type) return false
    if (filters.fuel && !m.fuel.includes(filters.fuel)) return false
    if (filters.market && !m.markets.includes(filters.market) && !m.markets.includes('global')) return false
    if (filters.activeOnly && m.production.to !== null) return false
    return true
  })
}
