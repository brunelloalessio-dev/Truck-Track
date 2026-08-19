import { Link } from 'react-router-dom'
import { ArrowLeft, Archive, Copy, Pencil, RotateCcw, User } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { PowertrainBadge } from './PowertrainBadge'
import { VEHICLE_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { dateShort } from '@/lib/format'
import type { Vehicle } from '@/entities/types'

const STATUS_TONE = { active: 'success', maintenance: 'warn', inactive: 'neutral' } as const

export interface VehicleDetailHeaderProps {
  vehicle: Vehicle
  /** Il nome di chi guida, risolto dalla rubrica: vedi `VehicleCard`. */
  driverName?: string
  onEdit: () => void
  onDuplicate: () => void
  /** Archivia oppure cancella, secondo quanti lo citano: la scelta la fa chi chiama. */
  onDelete: () => void
  onUnarchive: () => void
}

export function VehicleDetailHeader({
  vehicle,
  driverName,
  onEdit,
  onDuplicate,
  onDelete,
  onUnarchive,
}: VehicleDetailHeaderProps) {
  const type = vehicleType(vehicle.typeId)

  return (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
      <div className="flex items-start gap-3.5 min-w-0">
        <Link to="/fleet" className="mt-1">
          <Button variant="ghost" size="icon-sm" aria-label="Torna alla flotta">
            <ArrowLeft size={16} />
          </Button>
        </Link>
        <div className="h-14 w-14 rounded-2xl bg-primary-soft text-primary grid place-items-center shrink-0">
          <VehicleTypeIcon typeId={vehicle.typeId} size={30} />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-[24px] font-semibold tracking-tight leading-tight">
              {vehicle.name}
            </h1>
            <Badge tone={STATUS_TONE[vehicle.status]}>
              {VEHICLE_STATUS_LABELS[vehicle.status]}
            </Badge>
            <Badge>{type.short}</Badge>
            <PowertrainBadge powertrain={vehicle.powertrain} />
            {vehicle.archivedAt !== null && (
              <Badge>Archiviato il {dateShort(vehicle.archivedAt)}</Badge>
            )}
          </div>
          <p className="text-[15px] text-muted mt-1">
            {[vehicle.brand, vehicle.model, vehicle.year].filter(Boolean).join(' · ')}
            {vehicle.plate && (
              <span className="font-mono tracking-wider ml-2">{vehicle.plate}</span>
            )}
          </p>
          {driverName && (
            <p className="text-[14px] text-muted mt-1 inline-flex items-center gap-1.5">
              <User size={12} className="text-subtle" /> {driverName}
            </p>
          )}
        </div>
      </div>

      {/* Le tre azioni vanno a capo fra loro, non solo rispetto al titolo: a 375 px chiedono 350 px
          dentro una colonna da 333 e, da quando `Button` non si stringe più sotto la propria
          etichetta, quei 17 px finivano dipinti fuori dalla pagina invece che dentro un pulsante
          schiacciato. È lo stesso rimedio dell'intestazione del pianificatore: una struttura sola
          che va a capo. */}
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={onDuplicate}>
          <Copy size={15} /> Duplica
        </Button>
        {/* Il gesto è **archiviare**, non eliminare, e l'etichetta lo dice: chi chiama sceglie la
            cancellazione vera solo quando nessuno cita il mezzo, e in quel caso lo dice la conferma.
            Un cestino qui prometteva una cosa che il codice non faceva. */}
        {vehicle.archivedAt === null ? (
          <Button variant="danger" onClick={onDelete}>
            <Archive size={15} /> Archivia
          </Button>
        ) : (
          <Button onClick={onUnarchive}>
            <RotateCcw size={15} /> Ripristina
          </Button>
        )}
        <Button variant="primary" onClick={onEdit}>
          <Pencil size={15} /> Modifica
        </Button>
      </div>
    </div>
  )
}
