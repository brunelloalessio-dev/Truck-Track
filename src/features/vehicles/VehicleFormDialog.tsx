import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, TabPanel, TabTrigger, Tabs, TabsList } from '@/components/ui'
import { vehicleRepo } from '@/db/repositories'
import { useCompany, useCompanyRoutes, useDrivers } from '@/app/data'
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
function cleaned(
  draft: VehicleDraft,
  personal: boolean,
): Omit<
  VehicleDraft,
  | 'capacityPallets'
  | 'consumptionKwhPer100Km'
  | 'electricRangeKm'
  | 'depotId'
  | 'chassisNumber'
  | 'emptyWeightKg'
  | 'batteryCapacityKwh'
  | 'actualConsumptionKmPerL'
  | 'actualConsumptionKwhPer100Km'
> & {
  capacityPallets?: number
  consumptionKwhPer100Km?: number
  electricRangeKm?: number
  depotId?: string
  chassisNumber?: string
  emptyWeightKg?: number
  batteryCapacityKwh?: number
  actualConsumptionKmPerL?: number
  actualConsumptionKwhPer100Km?: number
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
    // I tre campi del blocco 9 seguono la stessa regola dei due elettrici qui sopra: li cancella la
    // motorizzazione, non il fatto che appaiano vuoti. Una batteria da 60 kWh rimasta addosso a un
    // mezzo riportato a «Termica» è un dato che dice una cosa falsa, e un consumo reale in km/l su
    // un elettrico lo sarebbe altrettanto.
    batteryCapacityKwh: takesCharge(draft) ? (draft.batteryCapacityKwh ?? undefined) : undefined,
    actualConsumptionKmPerL: burnsFuel(draft)
      ? (draft.actualConsumptionKmPerL ?? undefined)
      : undefined,
    actualConsumptionKwhPer100Km: takesCharge(draft)
      ? (draft.actualConsumptionKwhPer100Km ?? undefined)
      : undefined,
    /*
     * **I due costi di un garage si azzerano sulla specie, non sul campo vuoto**, e la distinzione
     * è la stessa dei campi elettrici qui sopra: il controllo è smontato, `react-hook-form` ne
     * conserva il valore, e un garage salverebbe in archivio i 20 €/viaggio e i 22 €/h che
     * `emptyDraft` propone a tutti. Nascondere un campo non è mai un modo di cancellarne il valore.
     *
     * **E sono due livelli con due scopi, che vanno tenuti tutti e due.** Lo zero scritto qui rende
     * **onesto il dato** — la scheda del mezzo non dichiara un costo autista che nessuno paga —
     * mentre a rendere **corretto il conto** ci pensa `activeCostItems` dentro `computeCost`, che
     * quelle due voci non le somma affatto. Il secondo livello esiste perché lo zero da solo non
     * basta: `hourlyRate` ripiega su `rates.defaultDriverCostPerHour` con `||`, quindi uno zero sul
     * mezzo tornerebbe a pagare la tariffa d'azienda. Chi ne togliesse uno dei due riaprirebbe uno
     * dei due difetti — il commento su `BUSINESS_COST_ITEMS` in `src/services/costs.ts` racconta
     * quale.
     */
    fixedCostPerTrip: personal ? 0 : draft.fixedCostPerTrip,
    driverCostPerHour: personal ? 0 : draft.driverCostPerHour,
    /*
     * **L'interruttore ADR sparisce dalla scheda, quindi il valore non può restare.** Un mezzo di
     * garage arrivato da un backup con `hazmat: true` se lo terrebbe addosso senza che nessuna
     * schermata lo mostri più, e `restrictionsOf` in `src/services/routing.ts` lo spedisce nella
     * richiesta di itinerario **e nella chiave di cache**. Oggi non morde — il profilo di un garage
     * è sempre `driving-car`, dove le restrizioni per mezzi pesanti ORS le ignora — ma è
     * esattamente la forma di dato invisibile e falso che il blocco 5 ha già dovuto togliere dai
     * campi elettrici, e chiuderla per costruzione costa questa riga.
     */
    hazmat: personal ? false : draft.hazmat,
  }
}

/** Chi si ricarica dalla presa, e quindi ha un consumo elettrico da dichiarare. */
function takesCharge(draft: VehicleDraft): boolean {
  return draft.powertrain === 'electric' || draft.powertrain === 'plugin_hybrid'
}

/** Chi ha un motore termico, e quindi consuma litri: tutti tranne l'elettrico puro. */
function burnsFuel(draft: VehicleDraft): boolean {
  return draft.powertrain !== 'electric'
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
        if (vehicle) await vehicleRepo.update(vehicle.id, cleaned(draft, personal))
        else await vehicleRepo.create({ ...cleaned(draft, personal), companyId })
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
