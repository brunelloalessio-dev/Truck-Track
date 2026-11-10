import { useState } from 'react'
import { Truck } from 'lucide-react'
import { dateShort } from '@/lib/format'
import { Button, EmptyState } from '@/components/ui'
import { CarrierComparisonForm } from './CarrierComparisonForm'
import { CarrierComparisonResult } from './CarrierComparisonResult'
import { CarrierManagementDialog } from './CarrierManagementDialog'
import { useCarrierComparison } from './useCarrierComparison'
import type { Stop, Trip } from '@/entities/types'

export interface CarrierComparisonBodyProps {
  stop: Stop
  trip: Trip
}

const LEG_NOTES = {
  route: 'Chilometri e ore dell’itinerario già calcolato per questa tappa. Modificabili.',
  estimated:
    'Chilometri e ore stimati in linea d’aria dalla sede, andata e ritorno: nessuna chiamata al servizio di percorso. Modificabili.',
  entered: 'Chilometri o ore inseriti a mano.',
  missing: 'Senza una sede né un itinerario non c’è una stima: inserisci chilometri e ore.',
} as const

/**
 * Il corpo del dialogo del confronto. **Si monta solo a dialogo aperto**, così ogni apertura
 * riparte dai valori della tappa invece di portarsi dietro quelli dell'ultima volta.
 */
export function CarrierComparisonBody({ stop, trip }: CarrierComparisonBodyProps) {
  const state = useCarrierComparison(stop, trip)
  const [managing, setManaging] = useState(false)

  return (
    <div className="space-y-4">
      <p className="text-[14px] text-muted">
        {stop.address} · viaggio del {dateShort(trip.date)}
      </p>

      <CarrierComparisonForm
        carriers={state.carriers}
        carrierId={state.carrierId}
        onCarrierChange={state.setCarrierChoice}
        vehicles={state.vehicles}
        vehicleId={state.vehicleId}
        onVehicleChange={state.setVehicleChoice}
        weightText={state.weightText}
        onWeightChange={state.setWeightText}
        cashOnDelivery={state.cashOnDelivery}
        onCashOnDeliveryChange={state.setCashOnDelivery}
        region={state.regionChoice}
        onRegionChange={state.chooseRegion}
        kmValue={state.kmValue}
        onKmChange={state.setKmText}
        hoursValue={state.hoursValue}
        onHoursChange={state.setHoursText}
        tollText={state.tollText}
        onTollChange={state.setTollText}
        legNote={LEG_NOTES[state.legSource]}
      />

      {state.carriers.length === 0 ? (
        <EmptyState
          icon={<Truck size={18} />}
          title="Nessun vettore"
          description="Aggiungi un vettore e il suo listino per confrontarlo col mezzo proprio. Le due righe del mezzo proprio si calcolano comunque."
        />
      ) : null}

      <CarrierComparisonResult
        comparison={state.comparison}
        loading={state.carriers.length > 0 && !state.rateCardsLoaded}
      />

      <div className="flex justify-end">
        <Button onClick={() => setManaging(true)}>Vettori e listino</Button>
      </div>

      <CarrierManagementDialog
        open={managing}
        onClose={() => setManaging(false)}
        companyId={trip.companyId}
      />
    </div>
  )
}
