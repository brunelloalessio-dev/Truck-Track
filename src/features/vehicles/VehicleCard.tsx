import { Link } from 'react-router-dom'
import { AlertTriangle, Fuel, Package, User } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { PowertrainBadge } from './PowertrainBadge'
import { VEHICLE_STATUS_LABELS, vehicleType } from '@/entities/vehicleTypes'
import { num, weight } from '@/lib/format'
import type { ExpiryStatus } from '@/lib/expiry'
import type { Vehicle } from '@/entities/types'

const STATUS_TONE = { active: 'success', maintenance: 'warn', inactive: 'neutral' } as const

export interface VehicleCardProps {
  vehicle: Vehicle
  /** Il nome di chi guida, risolto dalla rubrica: la scheda non sa interrogare l'archivio. */
  driverName?: string
  /**
   * La scadenza peggiore fra quelle del mezzo.
   *
   * **Arriva da fuori e non si calcola qui**, ed è il cambiamento che [D23] porta con sé: prima le
   * due date stavano sulla riga del mezzo e la scheda se le leggeva da sola; ora sono righe di una
   * tabella, e una scheda che le andasse a cercare farebbe una query per ogni mezzo della griglia.
   */
  expiry?: ExpiryStatus | null
}

export function VehicleCard({ vehicle, driverName, expiry }: VehicleCardProps) {
  const type = vehicleType(vehicle.typeId)

  return (
    <Link to={`/fleet/${vehicle.id}`} className="block group">
      <Card className="p-4 h-full transition-all duration-150 group-hover:border-border-strong group-hover:shadow-[var(--shadow-md)]">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0">
            <VehicleTypeIcon typeId={vehicle.typeId} size={24} />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <h3 className="text-[16px] font-semibold truncate">{vehicle.name}</h3>
              <Badge tone={STATUS_TONE[vehicle.status]}>
                {VEHICLE_STATUS_LABELS[vehicle.status]}
              </Badge>
            </div>
            <p className="text-[14px] text-muted truncate mt-0.5">
              {vehicle.brand} {vehicle.model}
            </p>
            <p className="text-[13px] font-mono text-subtle tracking-wider mt-1">
              {vehicle.plate || 'targa non inserita'}
            </p>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-border grid grid-cols-3 gap-2 text-[13px]">
          <div>
            <span className="flex items-center gap-1 text-subtle">
              <Package size={11} /> Portata
            </span>
            <span className="block mt-0.5 text-fg font-medium tnum">
              {weight(vehicle.capacityKg)}
            </span>
          </div>
          <div>
            <span className="flex items-center gap-1 text-subtle">
              <Fuel size={11} /> Consumo
            </span>
            {/* Su un elettrico i km/l non esistono: si mostra il consumo che quel mezzo ha
                davvero, o la tessera direbbe un numero vero nell'unità sbagliata. */}
            <span className="block mt-0.5 text-fg font-medium tnum">
              {vehicle.powertrain === 'electric'
                ? `${num(vehicle.consumptionKwhPer100Km ?? 0, 1)} kWh/100 km`
                : `${num(vehicle.consumptionKmPerL, 1)} km/l`}
            </span>
          </div>
          <div className="min-w-0">
            <span className="flex items-center gap-1 text-subtle">
              <User size={11} /> Autista
            </span>
            <span className="block mt-0.5 text-fg font-medium truncate">{driverName || '—'}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Badge>{type.short}</Badge>
          <PowertrainBadge powertrain={vehicle.powertrain} />
          {/* Archiviato è uno stato, quindi il colore è ammesso — ma è uno stato *neutro*: il mezzo
              non è in allarme, è uscito di flotta. La pastiglia grigia lo dice senza gridarlo. */}
          {vehicle.archivedAt !== null && <Badge>Archiviato</Badge>}
          {expiry && expiry.level !== 'ok' && (
            <Badge tone={expiry.level === 'expired' ? 'danger' : 'warn'}>
              <AlertTriangle size={10} /> Scadenza {expiry.label}
            </Badge>
          )}
        </div>
      </Card>
    </Link>
  )
}
