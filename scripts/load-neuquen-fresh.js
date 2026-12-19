#!/usr/bin/env node
/**
 * Vacía listings + neighborhoods + user_listing_states y carga data/<archivo>.json (Neuquén).
 * No toca usuarios. Hace backup JSON antes de borrar.
 *
 * Uso (DATABASE_URL de Neon, pegada solo en tu terminal):
 *   DATABASE_URL='postgresql://...' CONFIRM=VACIAR node scripts/load-neuquen-fresh.js data/neuquen-venta.json
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')

const file = process.argv[2] || 'data/neuquen-venta.json'
const url = process.env.DATABASE_URL || ''
if (!/^postgres(ql)?:\/\//.test(url)) { console.error('❌ Definí DATABASE_URL (postgresql://...)'); process.exit(1) }
const host = url.match(/@([^/?]+)/)?.[1]
console.log('Base:', host)
if (process.env.CONFIRM !== 'VACIAR') { console.error('❌ Falta CONFIRM=VACIAR (borra todas las propiedades)'); process.exit(1) }

const prisma = new PrismaClient()
;(async () => {
  const rows = [...new Map(JSON.parse(fs.readFileSync(file, 'utf8')).map(({ pg, ...r }) => [r.link, r])).values()]
  const before = { listings: await prisma.listing.count(), neighborhoods: await prisma.neighborhood.count(), states: await prisma.userListingState.count(), users: await prisma.user.count() }
  console.log('Antes:', before)
  const bk = path.join('data', `backup-antes-${Date.now()}.json`)
  fs.writeFileSync(bk, JSON.stringify({ listings: await prisma.listing.findMany(), neighborhoods: await prisma.neighborhood.findMany(), states: await prisma.userListingState.findMany() }))
  console.log('Backup:', bk)
  await prisma.$transaction(async (tx) => {
    await tx.userListingState.deleteMany(); await tx.listing.deleteMany(); await tx.neighborhood.deleteMany()
    await tx.listing.createMany({ data: rows })
    const nbs = [...new Set(rows.map((r) => r.neighborhood).filter(Boolean))]
    if (nbs.length) await tx.neighborhood.createMany({ data: nbs.map((name) => ({ name, province: 'Neuquén' })) })
  }, { timeout: 60000 })
  console.log('Después:', { listings: await prisma.listing.count(), neighborhoods: await prisma.neighborhood.count(), users: await prisma.user.count() })
  await prisma.$disconnect()
})().catch((e) => { console.error('❌', e.message); process.exit(1) })
