import type { VehicleDraft } from './useVehicleForm'

/**
 * Un campo lasciato in bianco è un'assenza, non un valore vuoto: in archivio non ci va.
 *
 * L'`undefined` è sempre **esplicito** e mai una chiave omessa: `Table.update` di Dexie scorre le
 * chiavi che riceve, e una chiave assente non cancella niente. Chi togliesse un valore già scritto
 * se lo ritroverebbe lì.
 *
 * **Sta in un modulo proprio dal blocco 9 bis, e prima era privata dentro `VehicleFormDialog`.**
 * Il percorso di primo avvio salva anche lui un mezzo, e questa funzione fa cinque cose che un
 * secondo scrittore rifarebbe sbagliate — i due costi azzerati sulla *specie* e non sul campo
 * vuoto, l'ADR, i cinque campi cancellati dalla *motorizzazione*. Ognuna è già costata un dato
 * falso in archivio almeno una volta.
 */
export function cleanVehicleDraft(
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
