import type { TripExportFile } from './tripExportSchema'

/**
 * La coerenza **interna** di un file di viaggio: che le sue parti parlino dello stesso viaggio e si
 * citino fra loro senza buchi. Lo schema dice com'è fatta ogni riga; questo dice se le righe
 * stanno insieme — e una riga valida in un viaggio che non è il suo, scritta in un archivio, è
 * un'orfana che nessuno va a cercare.
 *
 * **Ciò che si pretende e ciò che no, ed è il punto.** Si pretende ciò che il file **stesso**
 * contiene: gli identificativi non si ripetono, tutto appartiene allo stesso titolare e allo stesso
 * viaggio, ogni percorso appartiene a un mezzo del file e cita tappe del file. **Non si pretende**
 * che ogni riferimento in uscita punti a una riga presente: `Stop.placeId` cita la rubrica,
 * `Vehicle.depotId` una sede, `Vehicle.driverId` un autista, e una tappa rimasta su un mezzo uscito
 * dal viaggio porta ancora il suo `assignedVehicleId`. Nessuna di quelle righe sta nel file, e un
 * lettore che le pretendesse rifiuterebbe **un'esportazione sua**. Chi reimporta scarta o
 * riannoda quei riferimenti: è lavoro dell'importazione, che scrive a repository con
 * identificativi nuovi.
 *
 * Restituisce il **primo** problema, in italiano, o `null`. Uno basta a dire «non si importa», e un
 * elenco di venti righe non aiuta chi ha in mano un file solo.
 */

function duplicate(ids: readonly string[]): string | undefined {
  const seen = new Set<string>()
  return ids.find((id) => {
    if (seen.has(id)) return true
    seen.add(id)
    return false
  })
}

export function tripExportIntegrityProblem(file: TripExportFile): string | null {
  const { trip, company } = file

  const tables: [string, readonly string[]][] = [
    ['tappe', file.stops.map((stop) => stop.id)],
    ['mezzi', file.vehicles.map((vehicle) => vehicle.id)],
    ['autisti', file.drivers.map((driver) => driver.id)],
    ['percorsi', file.routes.map((route) => route.id)],
  ]
  for (const [name, ids] of tables) {
    const repeated = duplicate(ids)
    if (repeated !== undefined) return `Due ${name} hanno lo stesso identificativo («${repeated}»).`
  }

  if (trip.companyId !== company.id)
    return 'Il viaggio appartiene a un titolare diverso da quello del file.'
  if (file.depot !== null && file.depot.id !== trip.depotId) {
    return 'La sede del file non è quella del viaggio.'
  }

  const foreign = [
    ...(file.depot ? [file.depot.companyId] : []),
    ...file.stops.map((stop) => stop.companyId),
    ...file.vehicles.map((vehicle) => vehicle.companyId),
    ...file.routes.map((route) => route.companyId),
  ].some((id) => id !== company.id)
  if (foreign) return 'Il file mescola righe di titolari diversi.'

  if (file.stops.some((stop) => stop.tripId !== trip.id)) {
    return 'Una tappa del file appartiene a un altro viaggio.'
  }
  if (file.routes.some((route) => route.tripId !== trip.id)) {
    return 'Un percorso del file appartiene a un altro viaggio.'
  }

  const vehicleIds = new Set(file.vehicles.map((vehicle) => vehicle.id))
  const stopIds = new Set(file.stops.map((stop) => stop.id))
  for (const route of file.routes) {
    if (!vehicleIds.has(route.vehicleId)) {
      return 'Un percorso del file appartiene a un mezzo che nel file non c’è.'
    }
    if (route.stopIds.some((id) => !stopIds.has(id))) {
      return 'Un percorso del file cita una tappa che nel file non c’è.'
    }
  }
  return null
}
