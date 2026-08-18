import { useEffect, useState } from 'react'
import { Button, Dialog, TabPanel, TabTrigger, Tabs, TabsList } from '@/components/ui'
import { vehicleRepo } from '@/db/repositories'
import { isVehicleFormTab, tabOfField, type VehicleFormTab } from './vehicleFormTabs'
import { useVehicleForm } from './useVehicleForm'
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
  const form = useVehicleForm(vehicle)
  const [tab, setTab] = useState<VehicleFormTab>('identity')

  // Il dialogo resta montato anche da chiuso: senza questo la scheda aperta l'ultima volta
  // riapparirebbe alla riapertura successiva, magari su un mezzo diverso.
  useEffect(() => {
    if (open) setTab('identity')
  }, [open])

  const save = async () => {
    // Il messaggio d'errore vive dentro la scheda del campo, e le schede chiuse non sono
    // montate: senza questo salto il pulsante resterebbe muto e nessun errore comparirebbe.
    const invalid = form.validate()
    if (invalid) {
      setTab(tabOfField(invalid))
      return
    }
    if (vehicle) await vehicleRepo.update(vehicle.id, form.draft)
    else await vehicleRepo.create({ ...form.draft, companyId })
    onClose()
  }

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
          <Button variant="primary" onClick={() => void save()}>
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
          <TabTrigger value="costs">Costi e scadenze</TabTrigger>
        </TabsList>
        <TabPanel value="identity">
          <VehicleFormIdentity form={form} />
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
