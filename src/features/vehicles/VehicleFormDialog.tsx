import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, TabPanel, TabTrigger, Tabs, TabsList } from '@/components/ui'
import { vehicleRepo } from '@/db/repositories'
import { useCompany, useCompanyRoutes, useDrivers } from '@/app/data'
import { isVehicleFormTab, tabOfField, type VehicleFormTab } from './vehicleFormTabs'
import { cleanVehicleDraft } from './cleanVehicleDraft'
import { useVehicleForm, type VehicleDraft } from './useVehicleForm'
import { VehicleFormCosts } from './VehicleFormCosts'
import { VehicleFormIdentity } from './VehicleFormIdentity'
import { VehicleFormTechnical } from './VehicleFormTechnical'
import type { Vehicle } from '@/entities/types'

export interface VehicleFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  vehicle?: Vehicle | null
}

export function VehicleFormDialog({ open, onClose, companyId, vehicle }: VehicleFormDialogProps) {
  const form = useVehicleForm(vehicle, open)
  // Solo le persone attive: assegnare a un mezzo qualcuno che ha lasciato l'azienda è precisamente
  // ciò che l'archiviazione serve a impedire.
  const drivers = useDrivers(companyId)
  /*
   * **La specie si legge qui e si passa giù come prop**, invece di farla rileggere a ognuno dei tre
   * pannelli: `useCompany` è una `useLiveQuery` per identificativo, e tre lettori della stessa riga
   * sono tre sottoscrizioni che possono anche arrivare in tre momenti diversi. Finché la riga non
   * è arrivata vale il caso aziendale, come in `useActiveCostItems`: è il comportamento di sempre,
   * e un campo che sparisce da solo dopo un istante si nota molto più di uno che c'è da subito.
   */
  const company = useCompany(companyId)
  const personal = company?.kind === 'personal'
  /*
   * Quanti viaggi già registrati cambierebbero valore toccando il consumo reale.
   *
   * **Si legge solo in modifica e solo a dialogo aperto**, e sono due condizioni distinte. Alla
   * creazione non esiste ancora nessun percorso di questo mezzo, quindi sarebbe una lettura pagata
   * per contare zero; e questo dialogo resta **montato da chiuso** dentro `VehicleDetailPage`, che
   * di suo già legge gli stessi percorsi da `useVehicleStats` — senza il vincolo su `open` la stessa
   * tabella verrebbe sottoscritta due volte per tutta la vita della pagina, e `useCompanyRoutes` si
   * trascina dietro la geometria completa di ogni riga.
   *
   * Un percorso per coppia viaggio-mezzo, quindi contare le righe è contare i viaggi: lo garantisce
   * l'indice `[tripId+vehicleId]` su cui `routeRepo.save` fa il proprio `put`.
   */
  const routes = useCompanyRoutes(open && vehicle ? companyId : undefined)
  const affectedTrips = vehicle
    ? routes.filter((route) => route.vehicleId === vehicle.id).length
    : 0
  const [tab, setTab] = useState<VehicleFormTab>('identity')

  useEffect(() => {
    if (open) setTab('identity')
  }, [open])

  const save = form.handleSubmit(
    async (draft) => {
      try {
        if (vehicle) await vehicleRepo.update(vehicle.id, cleanVehicleDraft(draft, personal))
        else await vehicleRepo.create({ ...cleanVehicleDraft(draft, personal), companyId })
        toast.success(
          vehicle ? `"${draft.name}" aggiornato.` : `"${draft.name}" aggiunto alla flotta.`,
        )
        onClose()
      } catch {
        toast.error('Non è stato possibile salvare il mezzo.')
      }
    },
    (errors) => {
      // Il messaggio vive dentro la scheda del campo, e le schede chiuse non sono montate: senza
      // questo salto il pulsante resterebbe muto e nessun errore comparirebbe.
      const [first] = Object.keys(errors) as (keyof VehicleDraft)[]
      if (first) setTab(tabOfField(first))
    },
  )

  return (
    <Dialog
      open={open}
      onClose={onClose}
      wide
      title={vehicle ? `Modifica ${vehicle.name}` : 'Nuovo mezzo'}
      description={
        personal
          ? 'I dati tecnici alimentano il calcolo del percorso e la stima dei costi. In un garage non si chiedono portata, autista e costi di missione: non esistono.'
          : 'I dati tecnici alimentano il calcolo del percorso e la stima dei costi.'
      }
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button
            variant="primary"
            onClick={() => void save()}
            disabled={form.formState.isSubmitting}
          >
            {vehicle ? 'Salva modifiche' : 'Crea mezzo'}
          </Button>
        </>
      }
    >
      <Tabs
        defaultValue="identity"
        value={tab}
        onValueChange={(next) => {
          if (isVehicleFormTab(next)) setTab(next)
        }}
      >
        <TabsList>
          <TabTrigger value="identity">Identità</TabTrigger>
          <TabTrigger value="technical">Dati tecnici</TabTrigger>
          <TabTrigger value="costs">Costi e note</TabTrigger>
        </TabsList>
        <TabPanel value="identity">
          <VehicleFormIdentity
            form={form}
            drivers={drivers}
            companyId={companyId}
            personal={personal}
          />
        </TabPanel>
        <TabPanel value="technical">
          <VehicleFormTechnical form={form} personal={personal} affectedTrips={affectedTrips} />
        </TabPanel>
        <TabPanel value="costs">
          <VehicleFormCosts form={form} personal={personal} />
        </TabPanel>
      </Tabs>
    </Dialog>
  )
}
