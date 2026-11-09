/**
 * I nomi dei file esportati e il loro tipo.
 *
 * Il nome sta in un modulo puro e non nell'helper di download, perché è lì che si sbaglia: un nome
 * di viaggio come «Consegne Nord/Est: urgente?» contiene tre caratteri che Windows non ammette in un
 * nome di file, e nel programma desktop la finestra di salvataggio parte proprio da questo nome
 * (`electron/downloads.ts` lo legge da `<a download>`).
 */

export type ExportFormat = 'gpx' | 'kml' | 'kmz' | 'geojson' | 'csv' | 'json'

export interface ExportFormatInfo {
  extension: string
  /** Il tipo del file. Per i testi dichiara anche la codifica: i nostri sono tutti UTF-8. */
  mimeType: string
}

export const EXPORT_FORMATS: Record<ExportFormat, ExportFormatInfo> = {
  gpx: { extension: 'gpx', mimeType: 'application/gpx+xml' },
  kml: { extension: 'kml', mimeType: 'application/vnd.google-earth.kml+xml' },
  kmz: { extension: 'kmz', mimeType: 'application/vnd.google-earth.kmz' },
  geojson: { extension: 'geojson', mimeType: 'application/geo+json' },
  // Il BOM sta nel contenuto: la codifica dichiarata qui è la stessa, e Excel guarda il BOM.
  csv: { extension: 'csv', mimeType: 'text/csv;charset=utf-8' },
  json: { extension: 'json', mimeType: 'application/json' },
}

/** I nomi che Windows riserva ai dispositivi: `con.gpx` non si può creare nemmeno con l'estensione. */
const RESERVED_NAMES = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/

const MAX_PART_LENGTH = 60

/**
 * Un testo come parte di un nome di file: minuscolo, senza accenti, con i trattini al posto di ogni
 * carattere che non sia una lettera o una cifra. **Gli accenti si tolgono, non si rimpiazzano con
 * un trattino**: «Perché» diventa `perche`, non `perch-`.
 */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_PART_LENGTH)
    .replace(/-+$/g, '')
}

export interface ExportFileNameParts {
  /** Di solito il nome del viaggio. */
  base: string
  /** Il giorno, `YYYY-MM-DD`: lo stesso viaggio esportato in giorni diversi non si sovrascrive. */
  day?: string
  /** Che cosa contiene, se il viaggio ha più file: «tappe», «rendiconto», il nome di un mezzo. */
  suffix?: string
  format: ExportFormat
}

/** Il nome del file, **sempre** valido su Windows, macOS e Linux e mai vuoto. */
export function exportFileName({ base, day, suffix, format }: ExportFileNameParts): string {
  const parts = [base, day ?? '', suffix ?? ''].map(slugify).filter((part) => part !== '')
  const stem = parts.length > 0 ? parts.join('-') : 'viaggio'
  const safe = RESERVED_NAMES.test(stem) ? `viaggio-${stem}` : stem
  return `${safe}.${EXPORT_FORMATS[format].extension}`
}
