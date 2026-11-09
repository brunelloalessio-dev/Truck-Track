export type ID = string
export type IsoDate = string

export type VehicleTypeId =
  'car' | 'pickup' | 'van' | 'small_truck' | 'truck' | 'semi' | 'refrigerated' | 'tanker'

/**
 * Il vettore energetico che si **compra**: è l'elenco delle cose che hanno un prezzo.
 *
 * **«Ibrido» non sta qui, e non è una dimenticanza.** Un ibrido non si rifornisce di ibrido: brucia
 * gasolio o benzina, e un plug-in prende anche corrente. Metterlo in questo elenco vorrebbe dire
 * chiedere il «prezzo dell'ibrido» in una tabella di prezzi, cioè inventare un numero che non
 * esiste — e da lì produrre costi sbagliati **in silenzio**, che per un'applicazione che serve a
 * calcolare i costi è il peggior modo di sbagliare. Come si muove il mezzo lo dice `Powertrain`.
 */
export type FuelType = 'diesel' | 'petrol' | 'lpg' | 'cng' | 'electric'

/**
 * Come il mezzo si muove, cioè **quante fonti di energia paga e in che ordine**.
 *
 * È l'asse che `FuelType` non poteva descrivere, e i due insieme dicono tutto: un plug-in a
 * gasolio è `powertrain: 'plugin_hybrid'` con `fuelType: 'diesel'`.
 *
 * - `combustion` — una sola fonte, il carburante di `fuelType`, al consumo di `consumptionKmPerL`
 * - `hybrid` — un motore elettrico c'è, ma **non si ricarica dalla rete**: l'energia viene tutta
 *   dal carburante, e il recupero in frenata si vede già dentro un `consumptionKmPerL` migliore.
 *   Per il calcolo è identico a `combustion`, e questo è il motivo per cui non ha campi propri
 * - `plugin_hybrid` — **due fonti vere**: si parte a corrente fino a `electricRangeKm`, oltre si
 *   brucia carburante. È l'unico che si ricarica dalla presa, ed è per questo che è l'unico a
 *   costare in due modi nello stesso viaggio
 * - `electric` — solo corrente, al consumo di `consumptionKwhPer100Km`
 */
export type Powertrain = 'combustion' | 'hybrid' | 'plugin_hybrid' | 'electric'

export type VehicleStatus = 'active' | 'maintenance' | 'inactive'

export type TripStatus = 'draft' | 'planned' | 'running' | 'done' | 'cancelled'

/**
 * Quanto una tappa viene prima delle altre.
 *
 * **L'assenza del campo È «normale».** Non esiste un secondo modo di dire la stessa cosa: chi
 * salva una priorità normale toglie il campo invece di scrivervi `'normal'`, così due tappe
 * ugualmente ordinarie hanno la stessa riga. Se le rappresentazioni fossero due, ogni lettore
 * dovrebbe ricordarsi di trattarle uguali — e il primo che se ne dimentica non se ne accorge.
 */
export type StopPriority = 'low' | 'normal' | 'high'

/**
 * L'intervallo entro cui la tappa va servita, in **minuti dalla mezzanotte** del giorno del
 * viaggio.
 *
 * Non un istante ISO, ed è una scelta: la tappa non ha una data propria — ce l'ha il viaggio — e
 * un istante scritto qui la duplicherebbe potendo contraddirla. Una finestra è un orario del
 * giorno, «dalle 8 alle 12», non un momento nel tempo. L'unità sta nel nome come in
 * `serviceMinutes`, e `clock()` di `src/lib/format.ts` la rende leggibile.
 *
 * **Due limiti dichiarati.** Una finestra a cavallo della mezzanotte non si modella, perché
 * `fromMinutes <= toMinutes`; il giorno arriva a 1440, che è la mezzanotte successiva. E
 * l'ampiezza zero — «08:00–08:00» — **è ammessa**: è un appuntamento, non un intervallo degenere,
 * e le finestre sono vincoli morbidi con penalità, non rifiuti.
 */
export interface TimeWindow {
  fromMinutes: number
  toMinutes: number
}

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

export interface Trip {
  id: ID
  companyId: ID
  name: string
  date: IsoDate
  status: TripStatus
  depotId: ID
  /** Mezzi coinvolti. Uno solo = pianificazione diretta, più di uno = ripartizione automatica. */
  vehicleIds: ID[]
  returnToDepot: boolean
  /** Partenza prevista, minuti dalla mezzanotte — stessa convenzione di `Stop.timeWindow`. */
  startTimeMinutes?: number
  /**
   * In quanti si viaggia, per dividere la spesa. **Assente vuol dire «non dichiarato»**, non «uno»:
   * chi non compila il campo non sta dicendo di essere solo, e il costo a persona non si mostra
   * affatto invece di ripetere il totale con un'aria di precisione che non ha. Esiste su ogni
   * viaggio ma **si compila solo nell'area personale**.
   */
  people?: number
  notes?: string
  createdAt: IsoDate
  updatedAt: IsoDate
}

export interface Stop {
  id: ID
  tripId: ID
  /**
   * L'azienda a cui la tappa appartiene, **denormalizzata dal viaggio**.
   *
   * Si deduce già da `Trip`, e la ridondanza è deliberata: senza, `useCompanyStops` deve leggere
   * **la tabella intera di tutte le aziende** e filtrare in JavaScript, perché l'appartenenza si
   * raggiunge solo passando dal viaggio. Paga per intero anche se il progetto resta locale per
   * sempre.
   *
   * **L'invariante che la rende sicura va detta, o la denormalizzazione diventa una bugia: un
   * viaggio non cambia mai azienda.** Non esiste un'operazione che lo sposti, e se un giorno
   * esistesse, questa è la riga da rileggere. Il valore lo scrivono i repository in creazione,
   * mai i chiamanti.
   */
  companyId: ID
  seq: number
  label: string
  address: string
  lng: number
  lat: number
  placeId?: ID
  /** Vedi `Place.region`. Opzionale, quindi nessuna migrazione (criterio di D39). */
  region?: string
  demandKg: number
  demandM3: number
  /**
   * Bancali da scaricare, **opzionale**: non tutte le tappe si contano così. Terza dimensione
   * vera e non una conversione delle altre due — un bancale occupa un posto a pavimento qualunque
   * cosa pesi, quindi un mezzo può saturare i posti con metà del peso disponibile e viceversa.
   * Il campo gemello è `Vehicle.capacityPallets` —
   * [D24](../../docs/work-plan/00-decisioni-tecniche.md).
   */
  demandPallets?: number
  serviceMinutes: number
  /** Finestra entro cui servire la tappa. Assente = si serve quando capita. */
  timeWindow?: TimeWindow
  /** Assente significa `'normal'`: vedi `StopPriority`. */
  priority?: StopPriority
  /** Vincolo: questa tappa richiede una tipologia di mezzo specifica. */
  requiredTypeId?: VehicleTypeId
  /** Mezzo a cui la tappa è assegnata (impostato a mano o dall'ottimizzatore). */
  assignedVehicleId?: ID
  notes?: string
}

export type RouteProvider = 'ors' | 'estimate'

/** Perché un percorso è in stima (`provider: 'estimate'`) invece che reale. */
export type RouteFallbackReason =
  'no_api_key' | 'service_unreachable' | 'quota_exceeded' | 'no_route_for_vehicle'

/** Distanza e durata di una tratta fra due tappe consecutive. */
export interface RouteLeg {
  distanceM: number
  durationS: number
}

export interface VehicleRoute {
  id: ID
  tripId: ID
  /** Vedi `Stop.companyId`: stessa denormalizzazione, stessa invariante, stesso motivo. */
  companyId: ID
  vehicleId: ID
  stopIds: ID[]
  geometry: [number, number][]
  distanceM: number
  durationS: number
  /**
   * Le singole tratte, quando chi ha calcolato il percorso le ha restituite.
   *
   * **Il produttore esisteva già e le buttava via:** `calculateRoute` le calcola in entrambi i
   * rami — reale e di ripiego — e `routeRepo.save` non aveva dove metterle. Ogni percorso
   * calcolato le perdeva, e riottenerle costa una chiamata di rete a quota limitata.
   *
   * Il consumatore invece non c'è ancora: il riepilogo per tratta è una casella dello
   * [Step 06](../../docs/work-plan/06-pianificazione-percorso.md). È l'unico campo di questo
   * modello scritto prima di essere letto, ed è una scelta dichiarata in
   * [D32](../../docs/work-plan/00-decisioni-tecniche.md) — non l'errore di `Company.color`, che
   * non aveva nemmeno chi lo scrivesse.
   *
   * Assente vuol dire che il percorso è stato salvato prima che il campo esistesse.
   */
  legs?: RouteLeg[]
  provider: RouteProvider
  /** Perché `provider` è `'estimate'`. Assente su un percorso reale. */
  fallbackReason?: RouteFallbackReason
  computedAt: IsoDate
}
