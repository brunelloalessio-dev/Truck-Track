import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, TabPanel, TabTrigger, Tabs, TabsList } from '@/components/ui'
import { vehicleRepo } from '@/db/repositories'
import { useDrivers } from '@/app/data'
import { isVehicleFormTab, tabOfField, type VehicleFormTab } from './vehicleFormTabs'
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

/**
 * Un campo lasciato in bianco è un'assenza, non un valore vuoto: in archivio non ci va.
 *
 * Vale per le due scadenze — una data vuota arriva come stringa — e per la capacità in bancali,
 * che il form tiene a `null` finché nessuno la dichiara. In entrambi i casi l'`undefined` è
 * esplicito e non omesso: `Table.update` di Dexie scorre le chiavi che riceve, e una chiave
 * assente non cancella niente. Chi togliesse un valore già scritto se lo ritroverebbe lì.
 */
function cleaned(draft: VehicleDraft): Omit<VehicleDraft, 'capacityPallets'> & {
  capacityPallets?: number
} {
  return {
    ...draft,
    // La stringa vuota del `<select>` significa «nessun autista», e nel modello si dice con
    // l'assenza del campo: `undefined` esplicito lo **cancella** da chi ne aveva uno, mentre una
    // chiave omessa non sarebbe un'istruzione e lascerebbe in archivio il riferimento vecchio.
    driverId: draft.driverId || undefined,
    capacityPallets: draft.capacityPallets ?? undefined,
  }
}

export function VehicleFormDialog({ open, onClose, companyId, vehicle }: VehicleFormDialogProps) {
  const form = useVehicleForm(vehicle, open)
  // Solo le persone attive: assegnare a un mezzo qualcuno che ha lasciato l'azienda è precisamente
  // ciò che l'archiviazione serve a impedire.
  const drivers = useDrivers(companyId)
  const [tab, setTab] = useState<VehicleFormTab>('identity')

  useEffect(() => {
    if (open) setTab('identity')
  }, [open])

  const save = form.handleSubmit(
    async (draft) => {
      try {
        if (vehicle) await vehicleRepo.update(vehicle.id, cleaned(draft))
        else await vehicleRepo.create({ ...cleaned(draft), companyId })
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
      description="I dati tecnici alimentano il calcolo del percorso e la stima dei costi."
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
          <VehicleFormIdentity form={form} drivers={drivers} />
        </TabPanel>
        <TabPanel value="technical">
          <VehicleFormTechnical form={form} />
        </TabPanel>
        <TabPanel value="costs">
          <VehicleFormCosts form={form} />
        </TabPanel>
      </Tabs>
    </Dialog>
  )
}
