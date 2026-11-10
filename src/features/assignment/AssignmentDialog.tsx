import { useState } from 'react'
import { Info, Sparkles } from 'lucide-react'
import { Button, Dialog, Spinner } from '@/components/ui'
import { loadProblem } from '@/services/assignmentCheck'
import { reportFailure } from '@/app/errors'
import { AssignmentComparison } from './AssignmentComparison'
import { AssignmentPlanCard } from './AssignmentPlanCard'
import { AssignmentVehiclePicker } from './AssignmentVehiclePicker'
import { UnassignedStopList } from './UnassignedStopList'
import { useAssignmentDraft } from './useAssignmentDraft'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { Depot, Stop, Trip, Vehicle } from '@/entities/types'

export interface AssignmentDialogProps {
  open: boolean
  onClose: () => void
  trip: Trip
  stops: Stop[]
  vehicles: Vehicle[]
  depot: Depot | undefined
  rates: CompanySettings
  fuelPrices: FuelPrice[]
}

const APPLY_FAILED = 'Non è stato possibile applicare la ripartizione.'

/**
 * **La schermata da cui la ripartizione si lancia**, e l'unica: si parte dal pianificatore, che è
 * il posto in cui le tappe di un viaggio esistono.
 *
 * L'ordine in cui le cose stanno sullo schermo è l'ordine in cui si decidono: prima con quali mezzi,
 * poi che cosa ne verrebbe fuori, poi quanto costerebbe rispetto a adesso, e solo alla fine il
 * pulsante che scrive. Fino a quel pulsante **l'archivio non viene toccato**.
 */
export function AssignmentDialog({
  open,
  onClose,
  trip,
  stops,
  vehicles,
  depot,
  rates,
  fuelPrices,
}: AssignmentDialogProps) {
  const draft = useAssignmentDraft({ open, trip, stops, vehicles, depot, rates, fuelPrices })
  const [applying, setApplying] = useState(false)

  const apply = async () => {
    setApplying(true)
    try {
      await draft.apply()
      onClose()
    } finally {
      setApplying(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title="Ripartisci le tappe fra i mezzi"
      description="Niente viene salvato finché non applichi la ripartizione."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button
            variant="primary"
            onClick={() => void apply().catch(reportFailure(APPLY_FAILED))}
            disabled={
              applying || !draft.changed || draft.includedIds.length === 0 || !draft.hasDepot
            }
          >
            {applying && <Spinner size={15} />}
            Applica la ripartizione
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <AssignmentVehiclePicker
          vehicles={vehicles}
          includedIds={draft.includedIds}
          costPerKmOf={draft.costPerKmOf}
          onToggle={draft.toggleVehicle}
        />

        {/*
          I vincoli si dichiarano **prima** del calcolo, non dopo: chi legge un risultato senza
          sapere che cosa è stato rispettato non ha modo di capire se è sbagliato. E si dichiara
          anche ciò che non è ancora un vincolo, perché il silenzio su una finestra oraria si
          leggerebbe come «rispettata».
        */}
        <p className="flex items-start gap-2 text-[14px] text-muted">
          <Info size={14} className="shrink-0 mt-0.5" />
          <span>
            Obiettivo: il costo totale in euro dei giri — carburante, usura, pedaggio, ore
            dell&apos;autista e costo fisso di ogni mezzo che parte — non i chilometri né i tempi di
            consegna. Vincoli applicati: peso, volume, tipologia richiesta dalla tappa, e i posti a
            pavimento dove sia la tappa sia il mezzo li dichiarano.{' '}
            <span className="text-subtle">
              Non ancora considerati: finestre orarie e durata massima del turno.
            </span>
          </span>
        </p>

        {/* Senza sede non c'è un punto da cui far partire nessuno, e una stima costruita su un
            deposito inventato sarebbe un numero plausibile e falso: si dice, e non si calcola. */}
        {!draft.hasDepot && (
          <p role="alert" className="text-[14px] text-danger">
            Questo viaggio non ha una sede di partenza: senza, non si può stimare nessun giro.
          </p>
        )}

        <Button
          variant="primary"
          className="w-full"
          onClick={draft.compute}
          disabled={draft.includedIds.length === 0 || stops.length === 0 || !draft.hasDepot}
        >
          <Sparkles size={15} />
          {draft.computed ? 'Ricalcola la ripartizione' : 'Calcola la ripartizione'}
        </Button>

        {/* Niente confronto senza sede: due colonne di zeri non dicono «non lo so», dicono zero. */}
        {draft.hasDepot && <AssignmentComparison before={draft.before} after={draft.after} />}

        {draft.unverified.length > 0 && (
          <div className="rounded-lg border border-warn/25 bg-warn/12 p-2.5">
            <p className="text-[14px] text-warn font-medium">Assegnate senza poter verificare</p>
            <ul className="mt-1 space-y-0.5">
              {draft.unverified.map((item) => (
                <li key={`${item.stopId}-${item.vehicleId}`} className="text-[13px] text-warn">
                  {item.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          {draft.includedVehicles.map((vehicle, index) => {
            const load = draft.check.loads[index]
            const plan = draft.plans[index]
            if (!load || !plan) return null
            return (
              <AssignmentPlanCard
                key={vehicle.id}
                vehicle={vehicle}
                plan={plan}
                load={load}
                problem={loadProblem(load, vehicle)}
                stops={draft.stopsOf(vehicle.id)}
                vehicles={draft.includedVehicles}
                lockedIds={draft.lockedIds}
                onMove={draft.move}
              />
            )
          })}
        </div>

        <UnassignedStopList
          items={draft.unassigned}
          vehicles={draft.includedVehicles}
          lockedIds={draft.lockedIds}
          onMove={draft.move}
        />
      </div>
    </Dialog>
  )
}
