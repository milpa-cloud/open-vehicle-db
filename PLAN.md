# open-vehicle-db — Plan del proyecto

Base de datos global de vehículos, open source, gratuita, accesible como JSON/CDN/npm.
El equivalente a Chrome Data pero libre — algo que no existe hoy en el ecosistema open source.

---

## El problema que resuelve

No existe una base de datos de vehículos global, completa, gratuita y mantenida activamente:
- NHTSA/vPIC → solo mercado norteamericano
- CarQuery → cobertura global pero API floja, no open source, posible cierre
- Chrome Data / DataOne → comerciales, desde $300 USD/mes
- Datasets de Kaggle → parciales, desactualizados, solo un mercado
- npm packages existentes → 50 marcas, sin años, solo USA

Este proyecto llena ese vacío.

---

## Nombre y repo

```
github.com/[usuario]/open-vehicle-db
```

Sugerencias de nombre: `open-vehicle-db`, `vehicle-data-global`, `autobase`

Licencia del **contenido**: CC BY 4.0 (atribución, uso libre incluyendo comercial)
Licencia del **código/tooling**: MIT

---

## Alcance de los datos

### Nivel 1 — Marcas (makes)
- ID único (slug)
- Nombre oficial
- País de origen
- Año de fundación
- Activa o discontinuada
- URL logo (Wikipedia Commons, con licencia documentada)
- Grupo corporativo (ej. VW Group → VW, Audi, SEAT, Škoda, Porsche)

### Nivel 2 — Modelos (models)
- ID único
- Marca (FK)
- Nombre del modelo
- Tipo de vehículo: sedan / hatchback / SUV / pickup / furgoneta / camión / moto / otro
- Año inicio de producción
- Año fin de producción (null = sigue activo)
- Mercados donde se vende: global / NA / EU / LatAm / Asia / etc.
- Combustible principal: gasolina / diesel / eléctrico / híbrido / GLP / hidrógeno

### Nivel 3 — Generaciones (generations) — opcional fase 2
- Qué años abarca cada generación visual/mecánica
- Código de generación (ej. E90 para BMW 3 Series 2005-2011)

### Nivel 4 — Trims/variantes (trims) — opcional fase 3
- Nombre del trim (SR5, Sport, Luxury, etc.)
- Motor: cilindrada, cilindros, potencia HP
- Transmisión: manual / automática / CVT / DCT
- Tracción: 4x2 / 4x4 / AWD / FWD / RWD
- País/mercado específico del trim

---

## Schema JSON

```json
{
  "makes": [
    {
      "id": "toyota",
      "name": "Toyota",
      "country": "JP",
      "founded": 1937,
      "active": true,
      "group": "toyota-group",
      "logo": {
        "url": "https://upload.wikimedia.org/wikipedia/commons/9/9d/Toyota_carlogo.svg",
        "source": "wikimedia",
        "license": "public_domain"
      }
    }
  ],
  "models": [
    {
      "id": "toyota-hilux",
      "make_id": "toyota",
      "name": "Hilux",
      "type": "pickup",
      "fuel": ["diesel", "gasoline"],
      "markets": ["global"],
      "production": { "from": 1968, "to": null }
    },
    {
      "id": "nissan-tsuru",
      "make_id": "nissan",
      "name": "Tsuru",
      "type": "sedan",
      "fuel": ["gasoline"],
      "markets": ["latam"],
      "production": { "from": 1987, "to": 2017 }
    }
  ]
}
```

---

## Estructura de archivos del repo

```
open-vehicle-db/
  data/
    makes.json              ← todas las marcas
    models/
      toyota.json           ← modelos por marca (archivo separado = PRs más limpios)
      nissan.json
      volkswagen.json
      hyundai.json
      ...
    logos/
      sources.json          ← mapa de marca → URL logo + licencia
  scripts/
    validate.ts             ← valida el schema de todos los JSONs
    build.ts                ← genera bundle único (all.json)
    sync-nhtsa.ts           ← script para importar datos de NHTSA bulk
    sync-epa.ts             ← script para importar datos EPA (combustible/motor USA)
    sync-wikidata.ts        ← script para enriquecer con Wikidata
  dist/
    all.json                ← bundle completo generado (gitignored, generado en CI)
    makes.json
    models.json
  schema/
    make.schema.json        ← JSON Schema para validación
    model.schema.json
  TRADEMARK_NOTICE.md       ← aviso legal sobre logos y marcas registradas
  CONTRIBUTING.md           ← guía para contribuir
  README.md
  package.json
```

---

## Fuentes de datos

| Fuente | Qué aporta | Cómo usarla |
|--------|-----------|-------------|
| **NHTSA vPIC bulk** | Makes + models NA completo, specs técnicas | Descarga CSV en vpic.nhtsa.dot.gov/api |
| **EPA fueleconomy.gov** | Motor, cilindros, consumo, emisiones USA 1984-2026 | Descarga CSV en fueleconomy.gov/feg/download.shtml |
| **Wikidata SPARQL** | Años de producción, mercados, grupos corporativos, global | Query API gratuita |
| **Wikipedia Commons** | Logos con licencias documentadas | URLs directas |
| **Claude AI** | Completar datos faltantes, generar entradas iniciales | Generación en bulk |
| **Comunidad (PRs)** | Correcciones, modelos faltantes, mercados locales | GitHub |

---

## Hosting y distribución

### CDN gratuito vía jsDelivr
Cualquier archivo del repo es accesible como CDN automáticamente:
```
https://cdn.jsdelivr.net/gh/[usuario]/open-vehicle-db@main/data/makes.json
https://cdn.jsdelivr.net/gh/[usuario]/open-vehicle-db@main/data/models/toyota.json
```

### npm package
```bash
npm install open-vehicle-db
```
```ts
import { makes, getModels } from 'open-vehicle-db'
const toyotaModels = getModels('toyota')
```

### API REST (fase 2, opcional)
Desplegable gratis en Vercel/Cloudflare Workers:
```
GET /api/makes
GET /api/makes/toyota/models
GET /api/models/toyota-hilux
```

---

## Logos — estrategia legal

Los logos son **marcas registradas (trademarks)**, no copyright. El uso nominativo
(usarlos para identificar al titular) está permitido bajo doctrina legal establecida.

Para minimizar riesgo legal el proyecto **no bundlea archivos de logos** — solo 
referencia URLs externas con la licencia documentada:

```json
{
  "toyota": {
    "url": "https://upload.wikimedia.org/wikipedia/commons/9/9d/Toyota_carlogo.svg",
    "source": "wikimedia",
    "license": "public_domain",
    "verified": "2026-06"
  }
}
```

Fuentes prioritarias:
1. **Wikipedia Commons con licencia PD o CC** → máxima seguridad legal
2. **carlogos.org** → buena cobertura, uso referenciado
3. **Sitio oficial de la marca** → último recurso, documenta la URL

El `TRADEMARK_NOTICE.md` incluye: "All brand logos are trademarks of their respective 
owners. This database references logos for identification purposes only under nominative 
fair use."

---

## Tareas para la primera sesión de Claude

1. **Crear repo en GitHub** con la estructura de archivos descrita
2. **Generar `makes.json`** con ~150 marcas globales (incluyendo chinas, europeas,
   LatAm, comerciales, motos)
3. **Generar modelos** para las 30 marcas más importantes con:
   - Nombre, tipo, años de producción, mercados, combustible
4. **Generar `logos/sources.json`** con URLs de Wikipedia Commons verificadas para cada marca
5. **Escribir `schema/make.schema.json`** y `schema/model.schema.json`
6. **Script `validate.ts`** que valide todos los JSONs contra el schema
7. **Escribir `README.md`** y `CONTRIBUTING.md`
8. **Publicar en npm** como `open-vehicle-db` (o nombre disponible)

---

## Integración con vehiculos-milpa (la app de vehículos)

Reemplazar `src/lib/carModels.ts` con:

```ts
// Opción A — npm (bundle con la app, sin red)
import { getModels } from 'open-vehicle-db'

// Opción B — CDN (siempre actualizado, requiere red)
const models = await fetch(
  `https://cdn.jsdelivr.net/gh/[user]/open-vehicle-db@main/data/models/${make}.json`
).then(r => r.json())
```

---

## Roadmap

| Fase | Contenido | Tiempo estimado |
|------|-----------|-----------------|
| **v0.1** | 150 marcas + modelos principales, logos | 1 sesión Claude |
| **v0.2** | Años de producción por modelo, mercados | 1-2 sesiones |
| **v0.3** | Generaciones por modelo | 2 sesiones |
| **v0.4** | Trims/variantes desde NHTSA+EPA | Semanas + automation |
| **v1.0** | API REST, npm estable, docs completos | 1 mes |

---

## Notas para la sesión de Claude

- El repo va en `/Users/pablospada/Programming Projects/dev-studio/open-vehicle-db/`
- Empezar por `makes.json` y luego los modelos más importantes
- Usar Claude para generar datos en bulk — es eficiente para esto
- Verificar URLs de logos con `curl -sI {url}` antes de agregarlas
- Validar schema desde el principio para que contribuciones sean consistentes
