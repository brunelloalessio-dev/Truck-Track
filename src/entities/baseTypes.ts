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
