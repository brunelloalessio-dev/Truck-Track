import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import type { MaintenanceSubjectKind, MaintenanceTypeId } from '@/entities/maintenance'

/**
 * I filtri della zona manutenzione, **scritti nell'indirizzo**.
 *
 * È la casella dello Step 17 che chiede che una vista utile si possa salvare fra i preferiti e
 * mandare a qualcuno. Tenerli in `useState` li renderebbe invisibili: «le scadenze delle persone
 * già passate» è una domanda che si pone spesso, e un collegamento che la porta con sé vale più di
 * quattro clic ripetuti ogni volta.
 *
 * **Un parametro assente è il valore predefinito, e non se ne scrive un secondo modo**: la stessa
 * regola di `Stop.priority`. Un `?stato=tutti` esplicito e nessun parametro direbbero la stessa
 * cosa in due indirizzi diversi, e il primo lettore che ne tratta uno solo non se ne accorge.
 */

/**
 * Gli stati fra cui filtrare.
 *
 * **`all` non vuol dire «tutte», vuol dire «tutte quelle vive»**, e per questo l'etichetta non dice
 * «Tutti gli stati»: le scadenze una-volta-sola già chiuse sono storia, e mescolarle a quelle
 * aperte farebbe sembrare da fare qualcosa che è stato fatto. Chi le vuole vedere ha `any`, che è
 * l'unica opzione che davvero non nasconde niente — un'etichetta che promette tutto e mostra una
 * parte è il modo peggiore di filtrare, perché il vuoto non lascia traccia.
 */
export type MaintenanceStatusFilter = 'all' | 'due' | 'expired' | 'done' | 'any'
export type MaintenanceTab = 'schedules' | 'records'

export interface MaintenanceFilters {
  tab: MaintenanceTab
  query: string
  subjectKind: MaintenanceSubjectKind | 'all'
  subjectId: string | 'all'
  typeId: MaintenanceTypeId | 'all'
  status: MaintenanceStatusFilter
  from: string
  to: string
}

const DEFAULTS: MaintenanceFilters = {
  tab: 'schedules',
  query: '',
  subjectKind: 'all',
  subjectId: 'all',
  typeId: 'all',
  status: 'all',
  from: '',
  to: '',
}

const KEYS = {
  tab: 'vista',
  query: 'q',
  subjectKind: 'specie',
  subjectId: 'chi',
  typeId: 'tipo',
  status: 'stato',
  from: 'dal',
  to: 'al',
} as const satisfies Record<keyof MaintenanceFilters, string>

export function useMaintenanceFilters() {
  const [params, setParams] = useSearchParams()

  const filters = useMemo<MaintenanceFilters>(() => {
    const read = <K extends keyof MaintenanceFilters>(key: K): MaintenanceFilters[K] =>
      (params.get(KEYS[key]) as MaintenanceFilters[K] | null) ?? DEFAULTS[key]
    return {
      tab: read('tab') === 'records' ? 'records' : 'schedules',
      query: read('query'),
      subjectKind: read('subjectKind'),
      subjectId: read('subjectId'),
      typeId: read('typeId'),
      status: read('status'),
      from: read('from'),
      to: read('to'),
    }
  }, [params])

  const update = useCallback(
    (patch: Partial<MaintenanceFilters>) => {
      setParams(
        (current) => {
          const next = new URLSearchParams(current)
          for (const [key, value] of Object.entries(patch)) {
            const param = KEYS[key as keyof MaintenanceFilters]
            // Il valore predefinito **esce** dall'indirizzo invece di scriversi: così due viste
            // uguali hanno lo stesso indirizzo, e l'indirizzo resta leggibile.
            if (value === DEFAULTS[key as keyof MaintenanceFilters]) next.delete(param)
            else next.set(param, String(value))
          }
          // Cambiando specie, «quale» non vale più: un identificativo di mezzo rimasto in un filtro
          // per persone non troverebbe niente, e sembrerebbe un elenco vuoto invece di un filtro
          // incoerente.
          if (patch.subjectKind !== undefined && patch.subjectId === undefined) {
            next.delete(KEYS.subjectId)
          }
          return next
        },
        // I filtri non sono passi di navigazione: senza `replace`, tornare indietro dopo averne
        // cambiati cinque significherebbe premere il tasto indietro cinque volte.
        { replace: true },
      )
    },
    [setParams],
  )

  const reset = useCallback(() => setParams(new URLSearchParams(), { replace: true }), [setParams])

  const active =
    filters.query !== '' ||
    filters.subjectKind !== 'all' ||
    filters.subjectId !== 'all' ||
    filters.typeId !== 'all' ||
    filters.status !== 'all' ||
    filters.from !== '' ||
    filters.to !== ''

  return { filters, update, reset, active }
}
