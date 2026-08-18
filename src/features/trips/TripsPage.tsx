import { useMemo, useState } from 'react'
import { Plus, Route } from 'lucide-react'
import { Button, Card, EmptyState, PageHeader, Select } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { TRIP_STATUS_LABELS } from '@/entities/vehicleTypes'
import { euro, km } from '@/lib/format'
import { TripFormDialog } from './TripFormDialog'
import { TripRow } from './TripRow'
import { useTripSummaries } from './useTripSummaries'

export function TripsPage() {
  const { summaries, companyId } = useTripSummaries()
  const [status, setStatus] = useState('')
  const [creating, setCreating] = useState(false)

  const filtered = useMemo(
    () => (status ? summaries.filter((summary) => summary.trip.status === status) : summaries),
    [summaries, status],
  )

  const totals = useMemo(
    () =>
      filtered.reduce(
        (acc, summary) => ({
          distanceM: acc.distanceM + summary.distanceM,
          cost: acc.cost + summary.cost.total,
        }),
        { distanceM: 0, cost: 0 },
      ),
    [filtered],
  )

  return (
    <PageContainer>
      <PageHeader
        title="Viaggi"
        subtitle={
          filtered.length > 0
            ? `${filtered.length} viaggi · ${km(totals.distanceM, 0)} · ${euro(totals.cost, true)} di costo complessivo`
            : 'Nessun viaggio da mostrare'
        }
        actions={
          <>
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              aria-label="Filtra per stato"
              className="w-40"
            >
              <option value="">Tutti gli stati</option>
              {Object.entries(TRIP_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Button variant="primary" onClick={() => setCreating(true)} disabled={!companyId}>
              <Plus size={16} /> Nuovo viaggio
            </Button>
          </>
        }
      />

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Route size={20} />}
            title="Nessun viaggio"
            description="Crea un viaggio, aggiungi le tappe sulla mappa e ottieni itinerario e costi."
            action={
              <Button variant="primary" onClick={() => setCreating(true)} disabled={!companyId}>
                <Plus size={16} /> Nuovo viaggio
              </Button>
            }
          />
        </div>
      ) : (
        <Card className="flex-1 overflow-hidden">
          <div className="flex items-center gap-4 px-4 py-2 border-b border-border text-[13px] uppercase tracking-wide text-subtle font-medium">
            <span className="w-20">Data</span>
            <span className="flex-1">Viaggio</span>
            <span className="hidden sm:block w-24 text-right">Distanza</span>
            <span className="hidden md:block w-24 text-right">Durata</span>
            <span className="w-24 text-right">Costo</span>
            <span className="w-4" />
          </div>
          {filtered.map((summary) => (
            <TripRow key={summary.trip.id} summary={summary} />
          ))}
        </Card>
      )}

      {companyId && (
        <TripFormDialog open={creating} onClose={() => setCreating(false)} companyId={companyId} />
      )}
    </PageContainer>
  )
}
