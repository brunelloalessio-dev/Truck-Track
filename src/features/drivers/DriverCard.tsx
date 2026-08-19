import { Link } from 'react-router-dom'
import { AlertTriangle, Mail, Phone, Truck, User } from 'lucide-react'
import { Badge, Card } from '@/components/ui'
import type { ExpiryStatus } from '@/lib/expiry'
import type { Driver } from '@/entities/maintenance'

export interface DriverCardProps {
  driver: Driver
  /** Quanti mezzi guida: è il numero che dice se archiviarla avrà conseguenze. */
  vehicleCount: number
  /** La scadenza peggiore fra le sue. Arriva da fuori — vedi `VehicleCard`, stesso motivo. */
  expiry?: ExpiryStatus | null
}

export function DriverCard({ driver, vehicleCount, expiry }: DriverCardProps) {
  return (
    <Link to={`/drivers/${driver.id}`} className="block group">
      <Card className="p-4 h-full transition-all duration-150 group-hover:border-border-strong group-hover:shadow-[var(--shadow-md)]">
        <div className="flex items-start gap-3">
          <div className="h-11 w-11 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0">
            <User size={20} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] font-semibold truncate">{driver.name}</h3>
            <p className="text-[13px] text-subtle mt-0.5">
              {driver.licenceNumber ? `Patente ${driver.licenceNumber}` : 'Patente non inserita'}
            </p>
          </div>
        </div>

        <div className="mt-3.5 pt-3 border-t border-border space-y-1 text-[13px]">
          <p className="flex items-center gap-1.5 text-muted truncate">
            <Phone size={11} className="shrink-0 text-subtle" />
            {driver.phone || '—'}
          </p>
          <p className="flex items-center gap-1.5 text-muted truncate">
            <Mail size={11} className="shrink-0 text-subtle" />
            {driver.email || '—'}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2 flex-wrap">
          <Badge>
            <Truck size={10} /> {vehicleCount} {vehicleCount === 1 ? 'mezzo' : 'mezzi'}
          </Badge>
          {driver.archivedAt !== null && <Badge>Archiviata</Badge>}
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
