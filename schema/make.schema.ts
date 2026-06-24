import { z } from 'zod'

export const LogoSchema = z.object({
  url: z.string().url(),
  source: z.enum(['wikimedia', 'carlogos', 'official', 'other']),
  license: z.enum(['public_domain', 'cc0', 'cc-by', 'cc-by-sa', 'trademark_fair_use']),
  verified: z.string().regex(/^\d{4}-\d{2}$/).optional(),
})

export const MakeSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'ID must be lowercase kebab-case'),
  name: z.string().min(1),
  country: z.string().length(2, 'Must be ISO 3166-1 alpha-2'),
  founded: z.number().int().min(1800).max(2030).nullable(),
  active: z.boolean(),
  group: z.string().nullable(),
  wikidata: z.string().regex(/^Q\d+$/).nullable(),
  aliases: z.array(z.string()).default([]),
  logo: LogoSchema.nullable(),
  _sources: z.record(z.string()).optional(),
})

export type Make = z.infer<typeof MakeSchema>
export type Logo = z.infer<typeof LogoSchema>
