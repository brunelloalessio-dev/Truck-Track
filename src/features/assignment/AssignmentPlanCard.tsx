import { AlertTriangle } from 'lucide-react'
import { Badge, Card, CardBody, CardHeader } from '@/components/ui'
import { duration, euro, km, num } from '@/lib/format'
import { vehicleType } from '@/entities/vehicleTypes'
import { AssignmentStopRow } from './AssignmentStopRow'
import { LoadBar } from './LoadBar'
import type { VehiclePlan } from '@/services/assignment'
import type { VehicleLoadCheck } from '@/services/assignmentCheck'
import type { Stop, Vehicle } from '@/entities/types'

export interface AssignmentPlanCardProps {
  vehicle: Vehicle
  plan: VehiclePlan
  load: VehicleLoadCheck
  /** Il problema del mezzo in una riga, da `loadProblem`. `null` quando i conti tornano. */
  problem: string | null
  /** Le sue tappe, nell'ordine del piano. */
  stops: Stop[]
  /** I mezzi fra cui si può spostare una tappa. */
  vehicles: Vehicle[]
  lockedIds: Set<string>
  onMove: (stopId: string, vehicleId: string) => void
}

/**
 * Che cosa farebbe un mezzo, se la ripartizione venisse accettata.
 *
 * I chilometri e il costo sono **stimati sulla linea d'aria maggiorata**, non su un itinerario
 * vero: calcolarne uno per ogni mezzo a ogni ricalcolo consumerebbe la quota del servizio esterno
 * per una proposta che l'utente può scartare. Il numero definitivo arriva dopo, con «Calcola
 * itinerario» — e la parola «stimati» sta scritta dove si legge il totale, non solo qui.
 */
export function AssignmentPlanCard({
  vehicle,
  plan,
  load,
  problem,
  stops,
  vehicles,
  lockedIds,
  onMove,
}: AssignmentPlanCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader
        title={vehicle.name}
        subtitle={`${vehicleType(vehicle.typeId).short} · ${stops.length} tappe`}
        action={
          <Badge tone={problem ? 'danger' : 'neutral'}>
            <span className="tnum">{euro(plan.cost.total)}</span>
          </Badge>
        }
      />

      <CardBody className="flex-1 space-y-3">
        {problem && (
          <p className="flex items-start gap-1.5 text-[13px] text-danger">
            <AlertTriangle size={13} className="shrink-0 mt-0.5" />
            {problem}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3">
          {/*
            **Il peso si legge in chilogrammi, non arrotondato in tonnellate.** `weight()` mostra
            1.350 kg come «1,4 t» esattamente come 1.400: dentro una barra di capacità le due cose
            sono opposte — una lascia cinquanta chili di margine, l'altra è il limite — e chi guarda
            qui sta proprio controllando quel margine.
          */}
          <LoadBar
            label="Peso"
            value={`${num(load.loadKg)} / ${num(vehicle.capacityKg)} kg`}
            ratio={load.loadKg / Math.max(vehicle.capacityKg, 1)}
            over={load.overKg}
          />
          <LoadBar
            label="Volume"
            value={`${num(load.loadM3, 1)} / ${num(vehicle.capacityM3, 1)} m³`}
            ratio={load.loadM3 / Math.max(vehicle.capacityM3, 1)}
            over={load.overM3}
          />
          {/* I bancali compaiono solo se il mezzo dichiara quanti ne porta: senza il secondo
              termine non c'è nessun rapporto da disegnare, e una barra vuota direbbe «pieno zero
              su zero» invece di «non lo so». */}
          {vehicle.capacityPallets !== undefined && (
            <LoadBar
              label="Posti a pavimento"
              value={`${num(load.loadPallets)} / ${num(vehicle.capacityPallets)}`}
              ratio={load.loadPallets / Math.max(vehicle.capacityPallets, 1)}
              over={load.overPallets}
            />
          )}
        </div>

        <p className="text-[13px] text-muted tnum">
          {km(plan.distanceM, 0)} · {duration(plan.durationS)} stimati
        </p>

        <div className="space-y-1.5">
          {stops.map((stop, index) => (
            <AssignmentStopRow
              key={stop.id}
              stop={stop}
              position={index + 1}
              vehicleId={vehicle.id}
              vehicles={vehicles}
              locked={lockedIds.has(stop.id)}
              onMove={(vehicleId) => onMove(stop.id, vehicleId)}
            />
          ))}
          {stops.length === 0 && (
            <p className="text-[13px] text-subtle">
              Nessuna tappa: con questa ripartizione il mezzo resta in sede, e non costa niente.
            </p>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
