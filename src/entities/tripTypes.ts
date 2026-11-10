import type { ID, IsoDate, StopPriority, TimeWindow, TripStatus, VehicleTypeId } from './baseTypes'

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
