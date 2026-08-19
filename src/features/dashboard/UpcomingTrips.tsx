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
          className="flex flex-wrap tablet:flex-nowrap items-center gap-x-3 gap-y-1 rounded-lg px-2 py-2 hover:bg-surface-2 transition-colors group"
        >
          {/* Stesse regole della riga dell'elenco viaggi ([D20](../../../docs/work-plan/00-decisioni-tecniche.md)):
              **una struttura sola che va a capo**, con `order` a rimettere le celle in fila quando
              lo spazio c'è. A 375 px il nome era tagliato di **87 px** — restavano una quarantina
              di pixel su cui si leggeva «Line…» — perché era l'unica cella elastica fra quattro
              a larghezza fissa. Ora prende una riga tutta sua e sotto stanno data, stato e costo. */}
          <span className="order-1 tablet:order-2 basis-full tablet:basis-auto tablet:flex-1 min-w-0 truncate text-[15px]">
            {summary.trip.name}
          </span>
          <span className="order-2 tablet:order-1 flex-1 tablet:flex-none tablet:w-16 text-[13px] text-subtle tnum">
            {dateShort(summary.trip.date)}
          </span>
          <Badge tone={TRIP_STATUS_TONE[summary.trip.status]} className="order-3">
            {TRIP_STATUS_LABELS[summary.trip.status]}
          </Badge>
          {/* I chilometri entrano da `desktop:`, non da `tablet:`. A 768 px la riga è larga
              esattamente quanto le sue colonne — misurata: 456 px di riga, 456 px di contenuto — e
              questa colonna toglieva 76 px al nome del viaggio. Il nome viene prima di un numero che
              a quella larghezza nessuno sta cercando. */}
          <span className="order-4 text-[13px] text-muted tnum hidden desktop:block w-16 text-right">
            {km(summary.distanceM, 0)}
          </span>
          <span className="order-5 text-[14px] tnum font-medium w-16 text-right">
            {euro(summary.cost.total, true)}
          </span>
          <ChevronRight
            size={14}
            className="order-6 shrink-0 text-subtle group-hover:text-fg transition-colors"
          />
        </Link>
      ))}
    </div>
  )
}
