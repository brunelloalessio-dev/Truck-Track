import { useId, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, Route } from 'lucide-react'
import { Button, Card, EmptyState, PageHeader, Select } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { TRIP_STATUS_LABELS } from '@/entities/vehicleTypes'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { cn } from '@/lib/cn'
import { euro, km } from '@/lib/format'
import { NEW_TRIP_PARAM } from './newTripLink'
import { TripFormDialog } from './TripFormDialog'
import { TRIP_COLUMNS, TRIP_ROW_CLASS } from './tripColumns'
import { TripRow } from './TripRow'
import { useTripSummaries } from './useTripSummaries'

export function TripsPage() {
  const { summaries, companyId } = useTripSummaries()
  const noteId = useId()
  const [params, setParams] = useSearchParams()
  const [status, setStatus] = useState('')
  /*
   * **Il form si apre anche da un indirizzo**, e serve alla schermata finale del percorso guidato:
   * la sua promessa è «senza aprire un form da solo», e un collegamento che lasciasse l'utente su
   * un elenco vuoto con un pulsante da cercare sarebbe l'ultimo passo indovinato di un percorso
   * nato per toglierli tutti.
   *
   * Il parametro è la sorgente finché c'è, e chiudendo il dialogo si toglie dall'indirizzo con
   * `replace`: senza, il tasto indietro riaprirebbe il form appena chiuso, e un ricaricamento
   * altrettanto.
   */
  const fromLink = params.get(NEW_TRIP_PARAM) === '1'
  const [creating, setCreating] = useState(false)
  const open = creating || fromLink

  const closeForm = () => {
    setCreating(false)
    if (!fromLink) return
    params.delete(NEW_TRIP_PARAM)
    setParams(params, { replace: true })
  }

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
              className="w-36 tablet:w-40"
            >
              <option value="">Tutti gli stati</option>
              {Object.entries(TRIP_STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
            <Button
              variant="primary"
              onClick={() => setCreating(true)}
              {...gatedBySetup(!companyId, noteId)}
            >
              <Plus size={16} /> Nuovo viaggio
            </Button>
          </>
        }
      />

      {/* Senza titolare il pulsante è spento, e la riga dice perché: debito 8, D40. */}
      <SetupGapNote id={noteId} needs={['company']} className="mb-4" />

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Route size={20} />}
            title="Nessun viaggio"
            description="Crea un viaggio, aggiungi le tappe sulla mappa e ottieni itinerario e costi."
            action={
              <Button
                variant="primary"
                onClick={() => setCreating(true)}
                {...gatedBySetup(!companyId, noteId)}
              >
                <Plus size={16} /> Nuovo viaggio
              </Button>
            }
          />
        </div>
      ) : (
        <Card className="flex-1 overflow-hidden">
          {/* L'intestazione esiste solo dove esiste la tabella. Sotto la soglia `tablet` la riga
              va a capo e diventa una scheda che si spiega da sola, e una fila di titoli sopra
              schede impilate indicherebbe colonne che lì non ci sono più. Le larghezze sono le
              stesse della riga perché sono la stessa costante: vedi `tripColumns.ts`. */}
          <div
            className={cn(
              TRIP_ROW_CLASS,
              'hidden tablet:flex px-4 py-2 border-b border-border',
              'text-[13px] uppercase tracking-wide text-subtle font-medium',
            )}
          >
            <span className={TRIP_COLUMNS.date}>Data</span>
            <span className={TRIP_COLUMNS.name}>Viaggio</span>
            <span className={TRIP_COLUMNS.distance}>Distanza</span>
            <span className={TRIP_COLUMNS.duration}>Durata</span>
            <span className={TRIP_COLUMNS.cost}>Costo</span>
            <span className={TRIP_COLUMNS.chevron} />
          </div>
          {filtered.map((summary) => (
            <TripRow key={summary.trip.id} summary={summary} />
          ))}
        </Card>
      )}

      {companyId && <TripFormDialog open={open} onClose={closeForm} companyId={companyId} />}
    </PageContainer>
  )
}
