import { useState } from 'react'
import { Button, Dialog, Field, Input, Switch } from '@/components/ui'
import { useCarriers } from '@/app/data'
import { carrierRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { CarrierCard } from './CarrierCard'
import { RateCardFormDialog } from './RateCardFormDialog'
import type { Carrier, CarrierRateCard } from '@/entities/carrier'

export interface CarrierManagementDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
}

interface RateCardSession {
  carrier: Carrier
  base: CarrierRateCard | undefined
}

/**
 * «Vettori e listino»: dove i dati del vettore entrano **dall'interfaccia**, e non dal seme. I
 * listini veri contengono prezzi di un'azienda vera e non stanno nel repository: senza questo
 * dialogo la schermata del confronto sarebbe vuota. Si raggiunge dal dialogo del confronto — è
 * l'ingresso unico della decisione 4 — e si monta dentro di lui, perché due dialoghi Radix annidati
 * nell'albero React si passano il focus correttamente e due fratelli no.
 */
export function CarrierManagementDialog({
  open,
  onClose,
  companyId,
}: CarrierManagementDialogProps) {
  const [showArchived, setShowArchived] = useState(false)
  const carriers = useCarriers(companyId, { includeArchived: showArchived })
  const [name, setName] = useState('')
  const [session, setSession] = useState<RateCardSession | null>(null)

  const create = async () => {
    const trimmed = name.trim()
    if (trimmed === '') return
    try {
      await carrierRepo.create({ companyId, name: trimmed })
      setName('')
    } catch (error) {
      showError(error, 'Non è stato possibile aggiungere il vettore.')
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title="Vettori e listino"
      description="Il fornitore di trasporto e le sue offerte, ciascuna col giorno da cui vale."
      footer={<Button onClick={onClose}>Chiudi</Button>}
    >
      <div className="space-y-4">
        <div className="flex items-end gap-2">
          <Field label="Nuovo vettore" className="flex-1 min-w-0">
            <Input
              value={name}
              placeholder="Nome del vettore"
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') void create()
              }}
            />
          </Field>
          <Button variant="primary" onClick={() => void create()} disabled={name.trim() === ''}>
            Aggiungi
          </Button>
        </div>

        {carriers.length === 0 ? (
          <p className="text-[14px] text-muted">
            Nessun vettore. Aggiungine uno, poi inserisci il suo primo listino.
          </p>
        ) : (
          <ul className="space-y-2">
            {carriers.map((carrier) => (
              <CarrierCard
                key={carrier.id}
                carrier={carrier}
                onNewRateCard={(item, base) => setSession({ carrier: item, base })}
              />
            ))}
          </ul>
        )}

        <Switch
          checked={showArchived}
          onChange={setShowArchived}
          label="Mostra anche i vettori archiviati"
        />
      </div>

      <RateCardFormDialog
        open={session !== null}
        onClose={() => setSession(null)}
        carrierId={session?.carrier.id ?? null}
        carrierName={session?.carrier.name ?? ''}
        base={session?.base}
      />
    </Dialog>
  )
}
