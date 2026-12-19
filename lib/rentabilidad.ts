/**
 * Fórmula de rentabilidad de la calculadora (app/calculadora), sin hipoteca.
 * Todo se calcula en dólares: precios en pesos (ARS) se convierten con DOLAR_PESOS.
 */
export const DOLAR_PESOS = 1625

/** Supuestos por defecto de la calculadora (mismos valores iniciales de sus campos). */
export const SUPUESTOS_POR_DEFECTO = {
  gastosCompraPct: 10,
  ibiAnual: 500,
  comunidadMensual: 50,
  seguroAnual: 250,
  mantenimientoPct: 5,
  vacanciaPct: 5,
}

export function aUsd(monto: number, moneda?: string | null, dolar: number = DOLAR_PESOS): number {
  return moneda === 'ARS' ? (dolar > 0 ? monto / dolar : 0) : monto
}

export type ResultadoRentabilidad = {
  /** (alquiler anual / precio de compra) × 100 */
  bruta: number
  /** beneficio anual neto / (precio + gastos de compra + reforma) × 100 */
  neta: number
}

/** precioCompraUsd y alquilerMensualUsd ya en dólares. */
export function calcularRentabilidad(
  precioCompraUsd: number,
  alquilerMensualUsd: number,
  reformaUsd = 0,
  s = SUPUESTOS_POR_DEFECTO
): ResultadoRentabilidad | null {
  if (!(precioCompraUsd > 0) || !(alquilerMensualUsd > 0)) return null
  const ingresoAnualBruto = alquilerMensualUsd * 12
  const gastosAnuales =
    s.ibiAnual +
    s.comunidadMensual * 12 +
    s.seguroAnual +
    ingresoAnualBruto * (s.mantenimientoPct / 100) +
    ingresoAnualBruto * (s.vacanciaPct / 100)
  const neto = ingresoAnualBruto - gastosAnuales
  const costeTotal = precioCompraUsd + precioCompraUsd * (s.gastosCompraPct / 100) + reformaUsd
  return {
    bruta: (ingresoAnualBruto / precioCompraUsd) * 100,
    neta: costeTotal > 0 ? (neto / costeTotal) * 100 : 0,
  }
}
