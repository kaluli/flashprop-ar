#!/usr/bin/env node
/**
 * SUMA listings desde un JSON (no borra nada; omite links que ya existen).
 *   DATABASE_URL='postgresql://...' node scripts/add-listings.js data/neuquen-alquiler.json
 */
const fs = require('fs')
const { PrismaClient } = require('@prisma/client')
const url = process.env.DATABASE_URL || ''
if (!/^postgres(ql)?:\/\//.test(url)) { console.error('❌ Definí DATABASE_URL'); process.exit(1) }
const file = process.argv[2]
if (!file) { console.error('❌ Pasá el archivo JSON'); process.exit(1) }
console.log('Base:', url.match(/@([^/?]+)/)?.[1])
const prisma = new PrismaClient()
;(async () => {
  const rows = [...new Map(JSON.parse(fs.readFileSync(file, 'utf8')).map(({ pg, ...r }) => [r.link, r])).values()]
  const before = await prisma.listing.count()
  // link no es único en el schema: filtramos a mano los que ya están
  const existing = new Set((await prisma.listing.findMany({ select: { link: true } })).map((x) => x.link))
  const fresh = rows.filter((x) => !existing.has(x.link))
  console.log('Ya existentes (se omiten):', rows.length - fresh.length)
  const r = await prisma.listing.createMany({ data: fresh })
  const nbs = [...new Set(rows.map((x) => x.neighborhood).filter(Boolean))]
  const n = nbs.length ? await prisma.neighborhood.createMany({ data: nbs.map((name) => ({ name, province: 'Neuquén' })), skipDuplicates: true }) : { count: 0 }
  console.log({ enArchivo: rows.length, antes: before, insertadas: r.count, barriosNuevos: n.count, despues: await prisma.listing.count() })
  const types = await prisma.listing.groupBy({ by: ['type', 'currency'], _count: true })
  console.log(types)
  await prisma.$disconnect()
})().catch((e) => { console.error('❌', e.message); process.exit(1) })
