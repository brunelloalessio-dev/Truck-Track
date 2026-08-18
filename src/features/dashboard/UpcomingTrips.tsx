import { Link } from 'react-router-dom'
import { CalendarClock, ChevronRight } from 'lucide-react'
import { Badge, EmptyState } from '@/components/ui'
import { TRIP_STATUS_LABELS } from '@/entities/vehicleTypes'
import { TRIP_STATUS_TONE } from '@/features/trips/tripStatus'
import { dateShort, euro, km } from '@/lib/format'
import type { TripSummary } from '@/features/reports/analytics'

export function UpcomingTrips({ summaries }: { summaries: TripSummary[] }) {
  const upcoming = summaries
    .filter((summary) => summary.trip.status === 'planned' || summary.trip.status === 'draft')
    .sort((a, b) => a.trip.date.localeCompare(b.trip.date))
    .slice(0, 6)

  if (upcoming.length === 0) {
    return (
      <EmptyState
        icon={<CalendarClock size={18} />}
        title="Nessun viaggio in programma"
        description="I viaggi in stato bozza o pianificato compaiono qui."
      />
    )
  }

  return (
    <div className="space-y-1">
      {upcoming.map((summary) => (
        <Link
          key={summary.trip.id}
          to={`/trips/${summary.trip.id}`}
          className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-2 transition-colors group"
        >
          <span className="text-[13px] text-subtle tnum w-16 shrink-0">
            {dateShort(summary.trip.date)}
          </span>
          <span className="text-[15px] truncate flex-1">{summary.trip.name}</span>
          <Badge tone={TRIP_STATUS_TONE[summary.trip.status]}>
            {TRIP_STATUS_LABELS[summary.trip.status]}
          </Badge>
          <span className="text-[13px] text-muted tnum hidden tablet:block w-16 text-right">
            {km(summary.distanceM, 0)}
          </span>
          <span className="text-[14px] tnum font-medium w-16 text-right">
            {euro(summary.cost.total, true)}
          </span>
          <ChevronRight size={14} className="text-subtle group-hover:text-fg transition-colors" />
        </Link>
      ))}
    </div>
  )
}
