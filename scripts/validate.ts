import { readFileSync, readdirSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { MakeSchema } from '../schema/make.schema.ts'
import { ModelSchema } from '../schema/model.schema.ts'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = join(__dirname, '..')

let errors = 0

function validate<T>(label: string, data: unknown, schema: { safeParse: (d: unknown) => { success: boolean; error?: { issues: { path: (string | number)[]; message: string }[] } } }): boolean {
  const result = schema.safeParse(data)
  if (!result.success) {
    console.error(`\n❌ ${label}`)
    result.error!.issues.forEach(issue => {
      console.error(`   ${issue.path.join('.')} → ${issue.message}`)
    })
    errors++
    return false
  }
  return true
}

// Validate makes.json
console.log('Validating makes...')
const makesRaw = JSON.parse(readFileSync(join(root, 'data/makes.json'), 'utf-8')) as unknown[]
const makeIds = new Set<string>()

for (const make of makesRaw) {
  const m = make as { id?: string }
  if (validate(`makes → ${m.id ?? '?'}`, make, MakeSchema)) {
    makeIds.add(m.id!)
  }
}
console.log(`  ${makesRaw.length} makes checked`)

// Validate model files
console.log('\nValidating models...')
const modelsDir = join(root, 'data/models')
const modelFiles = readdirSync(modelsDir).filter(f => f.endsWith('.json'))

let totalModels = 0
for (const file of modelFiles) {
  const models = JSON.parse(readFileSync(join(modelsDir, file), 'utf-8')) as unknown[]
  for (const model of models) {
    const m = model as { id?: string; make_id?: string }
    if (!makeIds.has(m.make_id ?? '')) {
      console.error(`❌ models/${file} → ${m.id}: make_id "${m.make_id}" not found in makes.json`)
      errors++
    } else {
      validate(`models/${file} → ${m.id ?? '?'}`, model, ModelSchema)
    }
    totalModels++
  }
}
console.log(`  ${totalModels} models checked across ${modelFiles.length} files`)

// Result
console.log()
if (errors === 0) {
  console.log('✅ All valid')
  process.exit(0)
} else {
  console.error(`❌ ${errors} error(s) found`)
  process.exit(1)
}
