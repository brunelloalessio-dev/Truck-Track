import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog } from '@/components/ui'
import { carrierRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { todayIso } from '@/lib/day'
import { RateCardFields } from './RateCardFields'
import { ZoneEditor } from './ZoneEditor'
import {
  draftFromRateCard,
  emptyRateCardDraft,
  emptyZoneDraft,
  rateCardFromDraft,
  zonesPerRegion,
  type RateCardDraft,
  type ZoneDraft,
} from './rateCardDraft'
import type { CarrierRateCard } from '@/entities/carrier'

export interface RateCardFormDialogProps {
  open: boolean
  onClose: () => void
  carrierId: string | null
  carrierName: string
  /** Il listino da cui partire — di solito l'ultimo: un'offerta nuova ritocca la precedente. */
  base: CarrierRateCard | undefined
}

/**
 * Un listino nuovo per un vettore: **riga che si aggiunge**, come i prezzi del carburante (D33).
 * Salvare con la stessa data di un listino esistente lo sostituisce — è una correzione, non
 * un'offerta nuova. La validazione completa la fa lo schema dentro `carrierRepo.saveRateCard`, alla
 * scrittura: un listino con un refuso nelle regioni non entra, altrimenti renderebbe il backup non
 * più riapribile.
 */
export function RateCardFormDialog({
  open,
  onClose,
  carrierId,
  carrierName,
  base,
}: RateCardFormDialogProps) {
  const [draft, setDraft] = useState<RateCardDraft>(() => emptyRateCardDraft(todayIso()))
  const [saving, setSaving] = useState(false)

  // Il dialogo resta montato da chiuso: a ogni apertura la bozza riparte dal listino di prima.
  useEffect(() => {
    if (!open) return
    setDraft(base ? draftFromRateCard(base, todayIso()) : emptyRateCardDraft(todayIso()))
  }, [open, base])

  const patch = (changes: Partial<RateCardDraft>) =>
    setDraft((current) => ({ ...current, ...changes }))
  const setZone = (key: string, zone: ZoneDraft) =>
    patch({ zones: draft.zones.map((item) => (item.key === key ? zone : item)) })
  const takenBy = (key: string) =>
    new Set(draft.zones.filter((zone) => zone.key !== key).flatMap((zone) => zone.regions))

  const save = async () => {
    if (!carrierId) return
    const result = rateCardFromDraft(draft, carrierId)
    if (!result.ok) {
      showError(new Error(result.error))
      return
    }
    setSaving(true)
    try {
      await carrierRepo.saveRateCard(result.card)
      toast.success(`Listino di ${carrierName} salvato.`)
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile salvare il listino.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={`Nuovo listino — ${carrierName}`}
      description="Tariffe in € al quintale, come le dà il vettore: nel dato diventano € al chilo."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={saving}>
            Salva listino
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RateCardFields draft={draft} onChange={patch} />

        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[13px] uppercase tracking-wide text-subtle font-medium">Zone</p>
            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                onClick={() =>
                  patch({
                    zones: [
                      ...draft.zones,
                      ...zonesPerRegion(draft.zones.flatMap((zone) => zone.regions)),
                    ],
                  })
                }
              >
                Una zona per regione
              </Button>
              <Button
                size="sm"
                onClick={() => patch({ zones: [...draft.zones, emptyZoneDraft()] })}
              >
                Aggiungi zona
              </Button>
            </div>
          </div>
          {draft.zones.length === 0 && (
            <p className="text-[14px] text-muted">
              Nessuna zona. Una zona è un insieme di regioni con le stesse tariffe: «Una zona per
              regione» parte dalla regione come identità e si raggruppa poi a mano.
            </p>
          )}
          {draft.zones.map((zone) => (
            <ZoneEditor
              key={zone.key}
              zone={zone}
              takenElsewhere={takenBy(zone.key)}
              onChange={(next) => setZone(zone.key, next)}
              onRemove={() => patch({ zones: draft.zones.filter((item) => item.key !== zone.key) })}
            />
          ))}
        </div>
      </div>
    </Dialog>
  )
}
