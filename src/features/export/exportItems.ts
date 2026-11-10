import { currentRoute } from '@/services/export/schedule'
import { partPath } from '@/services/export/shareLinks'
import type { ExportBase } from '@/services/export/buildExportInput'

/**
 * Le voci del menu «Esporta» e **perché una voce non è disponibile**.
 *
 * Sta fuori dal componente perché è la parte che si sbaglia: una voce spenta senza un motivo
 * visibile sembra un menu rotto, e una voce accesa su un viaggio senza dati produce un file vuoto
 * che nessuno nota finché non lo apre il destinatario.
 */
export type ExportItemId =
  | 'gpx'
  | 'kml'
  | 'kmz'
  | 'geojson'
  | 'stopsCsv'
  | 'costCsv'
  | 'tripJson'
  | 'googleMaps'
  | 'waze'
  | 'addresses'
  | 'tripSheet'
  | 'costSummary'

export const NO_STOPS = 'Il viaggio non ha tappe.'
export const NO_ROUTE = 'Nessun percorso calcolato: calcolalo dal pianificatore.'
export const NO_LINK_PATH = 'Servono una sede e almeno una tappa, o due tappe.'

/** Quante tappe ha il viaggio, **comprese** quelle senza un mezzo valido. */
export function totalStops(base: ExportBase): number {
  return base.parts.reduce((sum, part) => sum + part.stops.length, 0) + base.unassignedStops.length
}

/**
 * Almeno un mezzo con un percorso **ancora valido** (calcolato sulle tappe di adesso) e una
 * traccia da disegnare. Un percorso invecchiato non conta: il costo che porta è quello di un giro
 * che non c'è più, e il rendiconto direbbe una cifra che nessuna schermata mostra.
 */
export function hasCurrentRoute(base: ExportBase): boolean {
  return base.parts.some((part) => {
    const route = currentRoute(part)
    return route !== undefined && route.geometry.length >= 2
  })
}

/**
 * Per ogni voce `null` se si può usare, altrimenti la frase che dice perché no.
 *
 * Le voci geografiche e tabellari **non chiedono il percorso**: i generatori esportano le tappe
 * senza traccia e lo dichiarano nelle avvertenze (`exportWarnings`), che il menu mostra dopo il
 * salvataggio. Chiedono il percorso solo le voci che **senza** non hanno senso: il rendiconto
 * (costi a zero direbbero «non è costato niente») e il riepilogo costi.
 */
export function exportAvailability(base: ExportBase): Record<ExportItemId, string | null> {
  const stops = totalStops(base)
  const withStops = stops === 0 ? NO_STOPS : null
  const withLink = base.parts.some((part) => partPath(base, part).length >= 2)
  return {
    gpx: withStops,
    kml: withStops,
    kmz: withStops,
    geojson: withStops,
    stopsCsv: withStops,
    costCsv: stops === 0 ? NO_STOPS : hasCurrentRoute(base) ? null : NO_ROUTE,
    tripJson: withStops,
    googleMaps: stops === 0 ? NO_STOPS : withLink ? null : NO_LINK_PATH,
    waze: withStops,
    addresses: withStops,
    tripSheet: withStops,
    costSummary: stops === 0 ? NO_STOPS : hasCurrentRoute(base) ? null : NO_ROUTE,
  }
}
