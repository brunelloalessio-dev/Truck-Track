import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * I filtri globali del cruscotto report, **scritti nell'indirizzo** — stesso pattern di
 * `useMaintenanceFilters.ts`: una vista utile si salva fra i preferiti e si manda a qualcuno.
 *
 * **Un parametro assente è il valore predefinito**, e non se ne scrive un secondo modo: due
 * indirizzi che dicono la stessa cosa divergerebbero al primo lettore che ne tratta uno solo.
 *
 * **Non c'è un filtro per azienda** — vedi [D38](../../../docs/work-plan/00-decisioni-tecniche.md):
 * senza il contrassegno di specie di [D23], che nasce nel blocco 9, non esiste un secondo titolare
 * da poter scegliere.
 */
export interface ReportFiltersValue {
  /** Primo giorno incluso, `YYYY-MM-DD`. Stringa vuota = nessun limite inferiore. */
  from: string
  /** Ultimo giorno incluso, `YYYY-MM-DD`. Stringa vuota = nessun limite superiore. */
  to: string
  /** Mezzi selezionati. Vuoto = tutti. */
  vehicleIds: string[]
}

const DEFAULTS: ReportFiltersValue = { from: '', to: '', vehicleIds: [] }

const KEYS = { from: 'dal', to: 'al', vehicleIds: 'mezzi' } as const

export function useReportFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<ReportFiltersValue>(() => {
    const vehicleIdsRaw = params.get(KEYS.vehicleIds)
    return {
      from: params.get(KEYS.from) ?? DEFAULTS.from,
      to: params.get(KEYS.to) ?? DEFAULTS.to,
      vehicleIds: vehicleIdsRaw ? vehicleIdsRaw.split(',') : DEFAULTS.vehicleIds,
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<ReportFiltersValue>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          if (patch.from !== undefined) {
            if (patch.from === DEFAULTS.from) next.delete(KEYS.from)
            else next.set(KEYS.from, patch.from)
          }
          if (patch.to !== undefined) {
            if (patch.to === DEFAULTS.to) next.delete(KEYS.to)
            else next.set(KEYS.to, patch.to)
          }
          if (patch.vehicleIds !== undefined) {
            if (patch.vehicleIds.length === 0) next.delete(KEYS.vehicleIds)
            else next.set(KEYS.vehicleIds, patch.vehicleIds.join(','))
          }
          return next
        },
        // I filtri non sono passi di navigazione: senza `replace`, tornare indietro dopo averne
        // cambiati tre significherebbe premere il tasto indietro tre volte — stessa regola di
        // `useMaintenanceFilters`.
        { replace: true },
      )
    },
    [setParams],
  )

  const toggleVehicle = useCallback(
    (vehicleId: string) => {
      const current = filters.vehicleIds
      const next = current.includes(vehicleId)
        ? current.filter((id) => id !== vehicleId)
        : [...current, vehicleId]
      update({ vehicleIds: next })
    },
    [filters.vehicleIds, update],
  )

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams])

  const active = filters.from !== '' || filters.to !== '' || filters.vehicleIds.length > 0

  return { filters, update, toggleVehicle, reset, active }
}
