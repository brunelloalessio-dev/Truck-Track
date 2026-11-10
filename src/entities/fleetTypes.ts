import type { FuelType, ID, IsoDate, Powertrain, VehicleStatus, VehicleTypeId } from './baseTypes'

export interface Depot {
  id: ID
  companyId: ID
  name: string
  address: string
  lng: number
  lat: number
  isDefault: boolean
  /**
   * Vedi `Vehicle.archivedAt`. Su una sede il difetto era peggio che sul mezzo: un `Depot`
   * cancellato lasciava il viaggio con un `depotId` che non esiste, quindi **senza punto di
   * partenza e non più pianificabile**. Il mezzo almeno si riassegna.
   */
  archivedAt: IsoDate | null
}

export interface Vehicle {
  id: ID
  companyId: ID
  name: string
  plate: string
  typeId: VehicleTypeId
  brand: string
  model: string
  year: number | null
  status: VehicleStatus
  /**
   * Chi guida, come **riferimento** alla rubrica e non come testo.
   *
   * Era `driverName`, una stringa libera, e non reggeva: con le scadenze delle persone la stessa
   * persona su tre mezzi sarebbe stata tre stringhe, e la sua patente sarebbe comparsa tre volte
   * con tre date da tenere allineate a mano — [D25](../../docs/work-plan/00-decisioni-tecniche.md).
   * Assente vuol dire che il mezzo non ha un autista assegnato, che è un caso normale.
   */
  driverId?: ID
  depotId?: ID // sede base del mezzo, riferimento a `Depot`; assente = nessuna sede assegnata (normale, come `driverId`)

  // Tecnica — alimenta il profilo di routing per mezzi pesanti
  lengthM: number
  widthM: number
  heightM: number
  grossWeightT: number
  /** Peso a vuoto, in **chilogrammi** — non tonnellate: qui non vale l'eccezione di `grossWeightT` (S1). */
  emptyWeightKg?: number
  axles: number
  hazmat: boolean
  chassisNumber?: string // numero di telaio (VIN)

  // Capacità di carico
  capacityKg: number
  capacityM3: number
  /**
   * Posti a pavimento, **opzionale**. È il campo gemello di `Stop.demandPallets`, e il vincolo
   * che li confronta si applica solo quando entrambi i lati hanno il dato —
   * [D24](../../docs/work-plan/00-decisioni-tecniche.md). Non ha un
   * valore predefinito nel catalogo delle tipologie, e non è una dimenticanza: un predefinito lo
   * renderebbe sempre presente, cioè esattamente il contrario di ciò che «opzionale» significa
   * qui. Un conteggio di pezzi non è una grandezza convertibile, quindi non riguarda S1.
   */
  capacityPallets?: number

  // Consumi
  /**
   * Come si muove. Decide quali degli altri campi di questo gruppo vengono letti — vedi
   * `Powertrain`, e `computeCost` di `src/services/costs.ts`, che è l'unico posto in cui la
   * decisione si prende.
   */
  powertrain: Powertrain
  /**
   * Il carburante del motore **termico**. Su un `electric` puro vale `'electric'` e nessuno lo
   * legge; su un `plugin_hybrid` è il carburante che si brucia oltre l'autonomia elettrica.
   */
  fuelType: FuelType
  /** Chilometri per litro del motore termico. Non si legge su un `electric` puro. */
  consumptionKmPerL: number
  /**
   * kWh per 100 km. **Obbligatorio in pratica su `electric` e `plugin_hybrid`**, assente sugli
   * altri, ed è opzionale nel tipo perché sulla maggior parte dei mezzi non ha alcun significato.
   *
   * L'unità è quella dell'etichetta energetica e del cruscotto, come i chilometri dell'odometro in
   * [D32](../../docs/work-plan/00-decisioni-tecniche.md): si converte ciò che si misura, non ciò
   * che si legge da un quadrante.
   */
  consumptionKwhPer100Km?: number
  /**
   * Quanti chilometri il plug-in percorre a corrente prima che il termico si accenda. Solo su
   * `plugin_hybrid`: è il punto di passaggio fra le due fonti.
   *
   * **Si assume che il mezzo parta carico a ogni viaggio**, perché la ricarica avviene alla sede
   * fra un giro e l'altro. La conseguenza è che l'autonomia si applica una volta per **percorso**
   * — cioè per riga di `VehicleRoute` — e non una volta al giorno: due viaggi nello stesso giorno
   * si valorizzano ciascuno con la propria parte elettrica. È l'ipotesi che rende il calcolo
   * possibile senza modellare lo stato di carica, e va conosciuta prima di leggere un numero.
   */
  electricRangeKm?: number
  tankLiters: number
  /**
   * Quanta corrente ci sta nella batteria, in kWh: il gemello di `tankLiters` per chi non fa il
   * pieno alla pompa. Solo su `electric` e `plugin_hybrid`. **Non entra in nessun calcolo** — si
   * valorizza l'energia consumata, non quella che ci starebbe dentro — ma senza di lui la scheda di
   * un elettrico non sa dire quanto è grande. L'unità è quella del libretto.
   */
  batteryCapacityKwh?: number

  /**
   * Il consumo **misurato**, contro `consumptionKmPerL` che è quello dichiarato dal costruttore.
   * Assente vuol dire «non l'ho ancora misurato», e allora vale il dichiarato.
   *
   * **Quando c'è è lui a valere**, e la scelta si prende solo in `energyUse` di
   * `src/services/costs.ts`. Prima di questo campo il confronto dichiarato/effettivo era
   * **tautologico**: i litri «effettivi» li ricavava dal dichiarato stesso.
   *
   * **Non è storicizzato**, come `consumptionKmPerL` e `costPerKmExtra`: cambiarlo rivalorizza
   * all'indietro i viaggi già registrati di questo mezzo. Limite dichiarato in
   * [D39](../../docs/work-plan/00-decisioni-tecniche.md), con il rimedio — il form scrive accanto
   * al campo quanti viaggi cambieranno valore.
   */
  actualConsumptionKmPerL?: number
  /** Il gemello misurato di `consumptionKwhPer100Km`. Stesse regole e stesso limite. */
  actualConsumptionKwhPer100Km?: number

  // Costi
  costPerKmExtra: number
  fixedCostPerTrip: number
  driverCostPerHour: number

  // Operatività
  odometerKm: number
  notes?: string
  /**
   * Quando il mezzo ha lasciato la flotta, oppure `null` se ne fa ancora parte.
   *
   * **Non si cancella ciò che lo storico cita** — [D26](../../docs/work-plan/00-decisioni-tecniche.md).
   * Cancellare un mezzo faceva sparire il suo costo da mesi di consuntivo già chiusi, perché
   * `summarizeTrip` senza mezzo restituisce zero su ogni campo, distanza e durata comprese.
   *
   * **Non è `status: 'inactive'`**, che vuol dire «fermo, ma tornerà»: qui si dice «non fa più
   * parte della flotta», e servono tutti e due. Una data invece di un contrassegno perché dice
   * due cose in un campo solo — se è archiviato e da quando.
   *
   * `null` esplicito e non chiave assente: `undefined` e `null` sarebbero due modi di dire la
   * stessa cosa, e il primo lettore che ne tratta uno solo non se ne accorge.
   */
  archivedAt: IsoDate | null

  createdAt: IsoDate
  updatedAt: IsoDate
}

export interface Place {
  id: ID
  companyId: ID
  label: string
  address: string
  lng: number
  lat: number
  category?: string
  contact?: string
  defaultServiceMinutes: number
  notes?: string
  /** Regione canonica, per la zona del vettore: assente = non nota, si sceglie a mano (Step 19). */
  region?: string
  /** Vedi `Vehicle.archivedAt`: un luogo citato da una tappa passata si archivia, non si cancella. */
  archivedAt: IsoDate | null
  createdAt: IsoDate
}
