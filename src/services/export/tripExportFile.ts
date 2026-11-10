import { exportWarnings } from './exportWarnings'
import { utcInstant } from './machineFormat'
import { currentRoute } from './schedule'
import { tripExportIntegrityProblem } from './tripExportIntegrity'
import {
  PERSONAL_DATA_NOTICE,
  TRIP_EXPORT_FORMAT_VERSION,
  tripExportFileSchema,
  type TripExportFile,
} from './tripExportSchema'
import type { TripExportInput } from './types'
import type { Stop } from '@/entities/types'

/**
 * Il JSON di un viaggio: lo scrive `serializeTripExport`, lo legge `parseTripExport`.
 *
 * **Reimportabile vuol dire due cose, e questo modulo ne fa una.** Dice che il file si legge e si
 * valida — formato, versione, schema, coerenza interna — restituendo un oggetto tipato di cui ci si
 * può fidare. **Non scrive niente in archivio**: la scrittura passa dai repository, con
 * identificativi nuovi e la scelta di che cosa fare dei riferimenti che il file non contiene, e
 * sta in `src/db/`, che non è di chi ha scritto questo modulo. Finché quel pezzo non esiste, la
 * casella dello Step 10 è «a metà».
 */

/** L'errore di un file che non si può leggere: il messaggio è per chi ha in mano il file. */
export class TripExportError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'TripExportError'
  }
}

function bySeq(a: Stop, b: Stop): number {
  return a.seq - b.seq
}

/**
 * La tappa **senza la nota**: le note delle tappe sono per l'autista e stanno nel foglio stampato,
 * non nei file che escono dal programma — D49. `notes` è opzionale nello schema, quindi un file
 * senza si legge come ogni altro.
 */
function withoutNotes(stop: Stop): Stop {
  const { notes: _notes, ...rest } = stop
  return rest
}

/** Il file come oggetto, prima di diventare testo. Separato per poterlo confrontare nei test. */
export function buildTripExportFile(input: TripExportInput): TripExportFile {
  const stops = new Map<string, Stop>()
  for (const part of input.parts)
    for (const stop of part.stops) stops.set(stop.id, withoutNotes(stop))
  for (const stop of input.unassignedStops) stops.set(stop.id, withoutNotes(stop))

  return {
    app: 'truck-track',
    kind: 'trip',
    formatVersion: TRIP_EXPORT_FORMAT_VERSION,
    exportedAt: utcInstant(input.generatedAt),
    containsPersonalData: true,
    personalDataNotice: PERSONAL_DATA_NOTICE,
    warnings: exportWarnings(input),
    // Costruito **campo per campo**, come i drivers: `ExportCompany` è un `Pick`, e TypeScript
    // accetta anche una `Company` intera — partita IVA, telefono, posta e logo (un data URL, anche
    // grande) finirebbero nel file senza che l'avviso sui dati personali li dichiari.
    company: { id: input.company.id, name: input.company.name, kind: input.company.kind },
    // La sede che il pianificatore mostrava può non essere quella del viaggio (ripiego sulla
    // prima): in quel caso nel file non diventa «la sede del viaggio», o il lettore la
    // rifiuterebbe — e `exportWarnings` lo dice negli avvisi, che viaggiano nel file.
    depot: input.depot && input.depot.id === input.trip.depotId ? input.depot : null,
    trip: input.trip,
    stops: [...stops.values()].sort(bySeq),
    vehicles: input.parts.map((part) => part.vehicle),
    // Sempre vuoto: il nome dell'autista non esce dal programma in un file — D49. Il campo resta
    // perché è nella forma della versione 1, e i file scritti prima si leggono lo stesso.
    drivers: [],
    // Solo i percorsi che descrivono ancora le tappe, come ogni altro formato. Un percorso vecchio
    // può citare una tappa cancellata dopo il calcolo — la cancellazione non tocca i percorsi — e
    // un file con quel riferimento non lo rileggerebbe nemmeno il suo lettore.
    routes: input.parts.flatMap((part) => {
      const route = currentRoute(part)
      return route === undefined ? [] : [route]
    }),
  }
}

export function serializeTripExport(input: TripExportInput): string {
  return JSON.stringify(buildTripExportFile(input), null, 2)
}

const BOM = '﻿'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Che cosa dire di una `formatVersion` che questo codice non sa leggere. */
function versionProblem(version: unknown): string | null {
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return 'Nel file manca la versione del formato, o non è valida.'
  }
  if (version > TRIP_EXPORT_FORMAT_VERSION) {
    return `Il file è stato creato da una versione più recente di Truck Track (formato ${version}, questa legge fino al ${TRIP_EXPORT_FORMAT_VERSION}): aggiorna il programma per aprirlo.`
  }
  if (version < TRIP_EXPORT_FORMAT_VERSION) {
    return `Il formato ${version} di questo file non è più leggibile.`
  }
  return null
}

/**
 * Da testo a viaggio validato, o un `TripExportError` che dice che cosa non va.
 *
 * L'ordine dei controlli è quello in cui ciascuno rende **utile** il messaggio del successivo: un
 * backup si riconosce **prima** dello schema, perché è l'errore che chi ha due file con lo stesso
 * `.json` fa davvero, e merita una frase sua invece di «manca il campo `kind`». La versione si
 * giudica prima dello schema per la ragione di `readValidatedBackup`: un file di un'altra versione
 * fallirebbe lo schema con un messaggio sulla forma, non sulla causa.
 */
export function parseTripExport(text: string): TripExportFile {
  let parsed: unknown
  try {
    // Alcuni programmi salvano il JSON con il BOM; `JSON.parse` non lo accetta.
    parsed = JSON.parse(text.startsWith(BOM) ? text.slice(BOM.length) : text)
  } catch {
    throw new TripExportError('Il file non è leggibile come JSON.')
  }

  if (!isRecord(parsed) || parsed.app !== 'truck-track') {
    throw new TripExportError("Il file non è un'esportazione di Truck Track.")
  }
  if (parsed.kind !== 'trip') {
    throw new TripExportError(
      'schemaVersion' in parsed
        ? "Questo è un file di backup completo, non l'esportazione di un viaggio: si importa dalle Impostazioni."
        : "Il file non è l'esportazione di un viaggio.",
    )
  }

  const problem = versionProblem(parsed.formatVersion)
  if (problem !== null) throw new TripExportError(problem)

  const validation = tripExportFileSchema.safeParse(parsed)
  if (!validation.success) {
    const where = validation.error.issues[0]?.path.join(' → ')
    throw new TripExportError(
      `Il file non è un viaggio valido.${where ? ` Primo problema: ${where}.` : ''}`,
    )
  }

  const integrity = tripExportIntegrityProblem(validation.data)
  if (integrity !== null) throw new TripExportError(`Il file non è coerente: ${integrity}`)
  return validation.data
}
