#!/usr/bin/env node
/**
 * Borra listings con precio en pesos (currency=ARS) o precio placeholder (< 10000 USD).
 * Sin CONFIRM=BORRAR solo muestra qué borraría.
 *   DATABASE_URL='postgresql://...' CONFIRM=BORRAR node scripts/clean-bad-prices.js
 */
const { PrismaClient } = require('@prisma/client')
const url = process.env.DATABASE_URL || ''
if (!/^postgres(ql)?:\/\//.test(url)) { console.error('❌ Definí DATABASE_URL'); process.exit(1) }
const prisma = new PrismaClient()
;(async () => {
  const where = { OR: [{ currency: 'ARS' }, { price: { lt: 10000 } }] }
  const rows = await prisma.listing.findMany({ where, select: { id: true, price: true, currency: true, link: true } })
  rows.forEach((r) => console.log(r.id, r.currency, r.price, r.link.split('/').pop()))
  console.log('A borrar:', rows.length, '| total ahora:', await prisma.listing.count())
  if (process.env.CONFIRM === 'BORRAR') {
    const r = await prisma.listing.deleteMany({ where })
    console.log('Borradas:', r.count, '| total ahora:', await prisma.listing.count())
  } else console.log('(simulación; agregá CONFIRM=BORRAR para borrar)')
  await prisma.$disconnect()
})().catch((e) => { console.error('❌', e.message); process.exit(1) })
