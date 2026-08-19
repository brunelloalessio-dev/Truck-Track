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
function cleaned(draft: VehicleDraft): Omit<
  VehicleDraft,
  | 'capacityPallets'
  | 'consumptionKwhPer100Km'
  | 'electricRangeKm'
  | 'depotId'
  | 'chassisNumber'
  | 'emptyWeightKg'
> & {
  capacityPallets?: number
  consumptionKwhPer100Km?: number
  electricRangeKm?: number
  depotId?: string
  chassisNumber?: string
  emptyWeightKg?: number
} {
  return {
    ...draft,
    // La stringa vuota del `<select>` significa «nessun autista», e nel modello si dice con
    // l'assenza del campo: `undefined` esplicito lo **cancella** da chi ne aveva uno, mentre una
    // chiave omessa non sarebbe un'istruzione e lascerebbe in archivio il riferimento vecchio.
    driverId: draft.driverId || undefined,
    // Stessa forma per la sede base: vuota dal `<select>` significa «nessuna», mai una chiave omessa.
    depotId: draft.depotId || undefined,
    chassisNumber: draft.chassisNumber || undefined,
    capacityPallets: draft.capacityPallets ?? undefined,
    // Il peso a vuoto segue i bancali: `null` è «non dichiarato» nel form, `undefined` è
    // l'assenza vera in archivio.
    emptyWeightKg: draft.emptyWeightKg ?? undefined,
    /*
     * **I due campi elettrici li cancella la motorizzazione, non il fatto che siano vuoti**, ed è
     * una differenza misurata nel browser: portando un plug-in a «Termica» i campi spariscono
     * dallo schermo ma restano nella bozza — `react-hook-form` conserva il valore di un controllo
     * smontato — e il salvataggio riscriveva in archivio l'autonomia elettrica di un camion a
     * gasolio. Oggi non cambia nessun costo, perché `computeCost` li legge solo dove servono, ma è
     * un dato che dice una cosa falsa sul mezzo e che il primo lettore futuro prenderebbe per
     * buona. `undefined` **esplicito** e non chiave omessa: `Table.update` di Dexie cancella
     * ricevendo `undefined`, mentre una chiave assente non è un'istruzione per nessuno.
     */
    consumptionKwhPer100Km: takesCharge(draft)
      ? (draft.consumptionKwhPer100Km ?? undefined)
      : undefined,
    electricRangeKm:
      draft.powertrain === 'plugin_hybrid' ? (draft.electricRangeKm ?? undefined) : undefined,
  }
}

/** Chi si ricarica dalla presa, e quindi ha un consumo elettrico da dichiarare. */
function takesCharge(draft: VehicleDraft): boolean {
  return draft.powertrain === 'electric' || draft.powertrain === 'plugin_hybrid'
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
          <VehicleFormIdentity form={form} drivers={drivers} companyId={companyId} />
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
