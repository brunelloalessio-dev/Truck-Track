import { Link } from 'react-router-dom'
import { ChevronRight, MapPin } from 'lucide-react'
import { Badge } from '@/components/ui'
import { VehicleTypeIcon } from '@/components/VehicleTypeIcon'
import { TRIP_STATUS_LABELS } from '@/entities/vehicleTypes'
import { cn } from '@/lib/cn'
import { dateShort, duration, euro, km } from '@/lib/format'
import { TRIP_COLUMNS, TRIP_ROW_CLASS } from './tripColumns'
import { TRIP_STATUS_TONE } from './tripStatus'
import type { TripSummary } from '@/features/reports/analytics'

export function TripRow({ summary }: { summary: TripSummary }) {
  const { trip, vehicles, cost, stopCount } = summary

  return (
    <Link
      to={`/trips/${trip.id}`}
      className={cn(
        TRIP_ROW_CLASS,
        'px-4 py-3 border-b border-border last:border-0 hover:bg-surface-2 transition-colors group',
      )}
    >
      <div className={TRIP_COLUMNS.name}>
        <div className="flex items-center gap-2">
          <span className="text-[15px] font-medium truncate">{trip.name}</span>
          <Badge tone={TRIP_STATUS_TONE[trip.status]}>{TRIP_STATUS_LABELS[trip.status]}</Badge>
        </div>
        <div className="flex items-center gap-3 mt-0.5 text-[13px] text-subtle">
          <span className="flex items-center gap-1">
            <MapPin size={11} /> {stopCount} tappe
          </span>
          {vehicles.map((vehicle) => (
            <span key={vehicle.id} className="flex items-center gap-1 truncate">
              <VehicleTypeIcon typeId={vehicle.typeId} size={13} />
              {vehicle.name}
            </span>
          ))}
        </div>
      </div>

      <div className={cn(TRIP_COLUMNS.date, 'text-[14px] text-muted tnum')}>
        {dateShort(trip.date)}
      </div>

      <div className={cn(TRIP_COLUMNS.distance, 'text-[14px] tnum text-muted')}>
        {km(summary.distanceM, 0)}
      </div>
      <div className={cn(TRIP_COLUMNS.duration, 'text-[14px] tnum text-muted')}>
        {duration(summary.durationS)}
      </div>
      <div className={cn(TRIP_COLUMNS.cost, 'text-[15px] tnum font-medium')}>
        {euro(cost.total, true)}
      </div>

      <ChevronRight
        size={16}
        className={cn(TRIP_COLUMNS.chevron, 'text-subtle group-hover:text-fg transition-colors')}
      />
    </Link>
  )
}
