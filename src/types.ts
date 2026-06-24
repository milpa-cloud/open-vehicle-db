export type VehicleType =
  | 'sedan' | 'hatchback' | 'suv' | 'crossover'
  | 'pickup' | 'minivan' | 'van' | 'coupe'
  | 'convertible' | 'wagon' | 'other'

export type FuelType =
  | 'gasoline' | 'diesel' | 'electric' | 'hybrid'
  | 'phev' | 'lpg' | 'hydrogen' | 'ethanol'

export type Market = 'global' | 'na' | 'eu' | 'latam' | 'asia' | 'oceania' | 'africa' | 'me'

export interface Logo {
  url: string
  source: 'wikimedia' | 'carlogos' | 'official' | 'other'
  license: 'public_domain' | 'cc0' | 'cc-by' | 'cc-by-sa' | 'trademark_fair_use'
  verified?: string
}

export interface Make {
  id: string
  name: string
  country: string
  founded: number | null
  active: boolean
  group: string | null
  wikidata: string | null
  aliases: string[]
  logo: Logo | null
  _sources?: Record<string, string>
}

export interface Model {
  id: string
  make_id: string
  name: string
  type: VehicleType
  fuel: FuelType[]
  markets: Market[]
  production: {
    from: number
    to: number | null
  }
  wikidata: string | null
  aliases: string[]
  _sources?: Record<string, string>
}
