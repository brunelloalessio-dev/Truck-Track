import { Trash2 } from 'lucide-react'
import { Badge, Button, useConfirm } from '@/components/ui'
import { useCarrierRateCards } from '@/app/data'
import { carrierRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { dateShort, num, percent } from '@/lib/format'
import type { Carrier, CarrierRateCard } from '@/entities/carrier'

export interface CarrierCardProps {
  carrier: Carrier
  onNewRateCard: (carrier: Carrier, base: CarrierRateCard | undefined) => void
}

/**
 * Un vettore, i suoi listini datati e i gesti che li riguardano. **Archiviare e non cancellare**:
 * il vettore è un'anagrafica archiviabile come le altre (D32), e sparirebbe dai confronti passati
 * il giorno in cui un confronto si registra.
 */
export function CarrierCard({ carrier, onNewRateCard }: CarrierCardProps) {
  const rateCards = useCarrierRateCards(carrier.id)
  const confirm = useConfirm()
  const archived = carrier.archivedAt !== null
  const ordered = [...(rateCards ?? [])].sort((a, b) => b.validFrom.localeCompare(a.validFrom))

  const removeCard = async (card: CarrierRateCard) => {
    const confirmed = await confirm({
      title: `Eliminare il listino di ${carrier.name} del ${dateShort(card.validFrom)}?`,
      description:
        'I confronti alle date coperte da questo listino useranno quello precedente, se c’è.',
      confirmLabel: 'Elimina listino',
      tone: 'danger',
    })
    if (confirmed) await carrierRepo.removeRateCard(card.id)
  }

  return (
    <li className="rounded-xl border border-border bg-surface p-3 space-y-2 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[15px] font-medium flex items-center gap-2 min-w-0">
          <span className="truncate">{carrier.name}</span>
          {archived && <Badge>Archiviato</Badge>}
        </p>
        <div className="flex flex-wrap gap-2">
          {!archived && (
            <Button size="sm" onClick={() => onNewRateCard(carrier, ordered[0])}>
              Nuovo listino
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              void (
                archived ? carrierRepo.unarchive(carrier.id) : carrierRepo.archive(carrier.id)
              ).catch(reportFailure('Non è stato possibile aggiornare il vettore.'))
            }
          >
            {archived ? 'Ripristina' : 'Archivia'}
          </Button>
        </div>
      </div>

      {rateCards === undefined ? null : ordered.length === 0 ? (
        <p className="text-[14px] text-muted">
          Nessun listino: senza, il confronto non ha un prezzo.
        </p>
      ) : (
        <ul className="divide-y divide-border">
          {ordered.map((card) => (
            <li key={card.id} className="flex items-center justify-between gap-2 py-1.5">
              <p className="text-[14px] text-muted tnum min-w-0">
                <span className="font-medium text-fg">Dal {dateShort(card.validFrom)}</span>
                {card.validUntil ? ` fino al ${dateShort(card.validUntil)}` : ''} ·{' '}
                {num(card.zones.length)} zone · IVA {percent(card.vatRate, 0)}
              </p>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Elimina il listino del ${dateShort(card.validFrom)}`}
                className="hover:text-danger"
                onClick={() =>
                  void removeCard(card).catch(
                    reportFailure('Non è stato possibile eliminare il listino.'),
                  )
                }
              >
                <Trash2 size={14} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
