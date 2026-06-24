import { z } from 'zod'

export const VehicleTypeSchema = z.enum([
  'sedan',
  'hatchback',
  'suv',
  'crossover',
  'pickup',
  'minivan',
  'van',
  'coupe',
  'convertible',
  'wagon',
  'other',
])

export const FuelTypeSchema = z.enum([
  'gasoline',
  'diesel',
  'electric',
  'hybrid',
  'phev',
  'lpg',
  'hydrogen',
  'ethanol',
])

export const MarketSchema = z.enum([
  'global',
  'na',
  'eu',
  'latam',
  'asia',
  'oceania',
  'africa',
  'me',
])

export const ModelSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'ID must be lowercase kebab-case'),
  make_id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  type: VehicleTypeSchema,
  fuel: z.array(FuelTypeSchema).min(1),
  markets: z.array(MarketSchema).min(1),
  production: z.object({
    from: z.number().int().min(1886).max(2030),
    to: z.number().int().min(1886).max(2030).nullable(),
  }),
  wikidata: z.string().regex(/^Q\d+$/).nullable(),
  aliases: z.array(z.string()).default([]),
  _sources: z.record(z.string()).optional(),
})

export type Model = z.infer<typeof ModelSchema>
export type VehicleType = z.infer<typeof VehicleTypeSchema>
export type FuelType = z.infer<typeof FuelTypeSchema>
export type Market = z.infer<typeof MarketSchema>
