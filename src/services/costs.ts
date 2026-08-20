import { priceAt } from './fuelPrices'
import type { ActiveCostItems, CompanySettings, CostBreakdown, FuelPrice } from '@/entities/pricing'
import type { FuelType, IsoDate, Vehicle } from '@/entities/types'
import type { CompanyKind } from '@/entities/company'

/**
 * Chilogrammi di CO₂ per litro bruciato.
 *
 * L'elettrico non compare, e il motivo va detto invece di leggerlo come uno zero dimenticato: si
 * contano le emissioni **allo scarico**, che è ciò che un mezzo produce lungo la strada. Quelle
 * della centrale che ha fatto la corrente esistono, dipendono dal mix elettrico del paese e non da
 * questo mezzo, e stimarle qui vorrebbe dire scrivere in un rendiconto un numero che nessuno ha
 * misurato.
 */
const CO2_PER_LITER: Record<FuelType, number> = {
  diesel: 2.64,
  petrol: 2.31,
  lpg: 1.61,
  cng: 2.75,
  electric: 0,
}

/**
 * Le voci attive di un'azienda: le paga tutte.
 *
 * **Perché un parametro e non uno zero sul mezzo.** Perché uno zero non basta, e non è
 * un'opinione: `hourlyRate` ripiega su `rates.defaultDriverCostPerHour` con `||`, quindi un mezzo
 * personale con `driverCostPerHour: 0` ricadrebbe sulla tariffa d'azienda e il conto tornerebbe a
 * pagare un autista che non esiste. Lo zero scritto sul mezzo e sulle tariffe rende **onesto il
 * dato**; questo parametro rende **corretto il calcolo**, anche su un garage arrivato da un backup
 * più vecchio dove quei numeri valgono ancora 20 e 22.
 */
export const BUSINESS_COST_ITEMS: ActiveCostItems = { fixedCost: true, driverCost: true }

/** Nessuno paga sé stesso per guidare, e non esiste una missione da aprire. */
export const PERSONAL_COST_ITEMS: ActiveCostItems = { fixedCost: false, driverCost: false }

/**
 * Le voci attive di un titolare, dedotte dalla sua specie. **È l'unico posto in cui la deduzione si
 * fa**: chi ha bisogno delle voci attive chiama questa, non riscrive il confronto.
 */
export function activeCostItems(kind: CompanyKind): ActiveCostItems {
  return kind === 'personal' ? PERSONAL_COST_ITEMS : BUSINESS_COST_ITEMS
}

export interface CostInput {
  vehicle: Vehicle
  /** Le tariffe operative **dell'azienda del mezzo**, non quelle globali: vedi `CompanySettings`. */
  rates: CompanySettings
  /**
   * Le voci che questo titolare paga. **Assente = tutte**, cioè il caso aziendale.
   *
   * **Il valore predefinito qui è corretto e quello di `date` non lo era**, e la differenza va
   * conosciuta perché sembrano lo stesso caso. `date` è obbligatorio perché il suo predefinito
   * naturale — «oggi» — era **sbagliato per quasi tutti** i chiamanti, e lasciarlo avrebbe tenuto
   * in piedi il difetto che [D33](../../docs/work-plan/00-decisioni-tecniche.md) esiste per
   * togliere. Qui il predefinito è giusto per **tutti e otto** i chiamanti che esistevano prima di
   * questo blocco, che sono aziendali: chi se ne dimentica ottiene il comportamento di sempre, non
   * un numero falso.
   */
  activeItems?: ActiveCostItems
  /** Lo storico dei prezzi dell'azienda. Il prezzo lo sceglie `priceAt`, alla data qui sotto. */
  fuelPrices: readonly FuelPrice[]
  /**
   * **La data del viaggio**, ed è il parametro che questo blocco aggiunge.
   *
   * Senza, il carburante di ogni viaggio passato si pagava al prezzo di oggi e i consuntivi chiusi
   * si riscrivevano a ogni rincaro alla pompa. È obbligatorio di proposito: un valore predefinito
   * a «oggi» avrebbe lasciato il difetto in piedi per ogni chiamante che si fosse dimenticato di
   * passarla, cioè esattamente nel modo in cui era già successo.
   */
  date: IsoDate
  distanceM: number
  durationS: number
  serviceMinutes?: number
}

/** Quanta energia consuma il mezzo su questa distanza, divisa per fonte. */
interface EnergyUse {
  liters: number
  kwh: number
}

/**
 * Litri e kilowattora, secondo la motorizzazione.
 *
 * **Il plug-in è l'unico caso a due tratti**, e la ragione sta in `Powertrain`: è l'unico che si
 * ricarica dalla rete, quindi l'unico in cui una parte del viaggio si paga in bolletta e il resto
 * alla pompa. L'ibrido semplice prende tutta l'energia dal carburante — il recupero in frenata sta
 * già dentro un `consumptionKmPerL` migliore — e per il calcolo è un termico.
 *
 * **Un dato che manca non ferma il conto e non lo inventa**: un plug-in senza autonomia dichiarata
 * si comporta da termico, un elettrico senza consumo dichiarato consuma zero. È la forma in cui un
 * campo vuoto si vede — un costo che manca si nota — invece di produrre un numero plausibile che
 * nessuno andrebbe a controllare. Il posto in cui quei campi si pretendono è il form del mezzo.
 *
 * **Il consumo misurato batte quello dichiarato, e questa è l'unica riga in cui la scelta si fa.**
 * `actualConsumptionKmPerL` è ciò che chi tiene i pieni sa e il costruttore no. Prima che esistesse,
 * il confronto fra dichiarato ed effettivo della scheda del mezzo era **tautologico**: i litri
 * «effettivi» uscivano da qui, cioè dal dichiarato stesso, e lo scarto era sempre zero su ogni mezzo
 * termico. Il limite di questo campo — non è storicizzato, quindi cambiarlo rivaluta all'indietro —
 * è dichiarato su `Vehicle.actualConsumptionKmPerL`.
 */
function energyUse(vehicle: Vehicle, distanceKm: number): EnergyUse {
  const effectiveKmPerL = vehicle.actualConsumptionKmPerL ?? vehicle.consumptionKmPerL
  const kmPerL = effectiveKmPerL > 0 ? effectiveKmPerL : 1
  const kwhPer100 = vehicle.actualConsumptionKwhPer100Km ?? vehicle.consumptionKwhPer100Km ?? 0

  if (vehicle.powertrain === 'electric') {
    return { liters: 0, kwh: (distanceKm / 100) * kwhPer100 }
  }

  if (vehicle.powertrain === 'plugin_hybrid') {
    // Il mezzo parte carico a ogni percorso: l'ipotesi è dichiarata su `Vehicle.electricRangeKm`.
    const electricKm = Math.min(distanceKm, Math.max(0, vehicle.electricRangeKm ?? 0))
    const thermalKm = distanceKm - electricKm
    return { liters: thermalKm / kmPerL, kwh: (electricKm / 100) * kwhPer100 }
  }

  return { liters: distanceKm / kmPerL, kwh: 0 }
}

/**
 * Da chilometri e ore a euro.
 *
 * Funzione pura: nessuna dipendenza dal database o dall'interfaccia, così è verificabile con test
 * e riutilizzabile nell'ottimizzatore dentro il Web Worker.
 *
 * **È l'unico posto in cui il costo di un mezzo si calcola.** Fino al blocco 5 ce n'era un secondo
 * — `costPerKm` in `optimizer.ts`, con una formula propria — e la conseguenza era che
 * l'ottimizzatore assegnava le tappe a costi diversi da quelli poi rendicontati. Ora quella
 * funzione chiama questa: chi cambia una formula qui la cambia per tutti e due.
 */
export function computeCost({
  vehicle,
  rates,
  fuelPrices,
  date,
  distanceM,
  durationS,
  serviceMinutes = 0,
  activeItems = BUSINESS_COST_ITEMS,
}: CostInput): CostBreakdown {
  const distanceKm = distanceM / 1000
  const { liters, kwh } = energyUse(vehicle, distanceKm)

  const fuelCost =
    liters * priceAt(fuelPrices, vehicle.fuelType, date) +
    kwh * priceAt(fuelPrices, 'electric', date)

  const kmCost = distanceKm * vehicle.costPerKmExtra
  const fixedCost = activeItems.fixedCost ? vehicle.fixedCostPerTrip : 0

  const hourlyRate = vehicle.driverCostPerHour || rates.defaultDriverCostPerHour
  const workedHours = durationS / 3600 + serviceMinutes / 60
  const driverCost = activeItems.driverCost ? workedHours * hourlyRate : 0

  const tollCost = rates.avoidTolls ? 0 : distanceKm * rates.tollPerKm

  const co2Kg = liters * CO2_PER_LITER[vehicle.fuelType]

  return {
    distanceM,
    durationS,
    fuelLiters: liters,
    energyKwh: kwh,
    fuelCost,
    kmCost,
    fixedCost,
    driverCost,
    tollCost,
    total: fuelCost + kmCost + fixedCost + driverCost + tollCost,
    co2Kg,
  }
}

export function emptyCost(): CostBreakdown {
  return {
    distanceM: 0,
    durationS: 0,
    fuelLiters: 0,
    energyKwh: 0,
    fuelCost: 0,
    kmCost: 0,
    fixedCost: 0,
    driverCost: 0,
    tollCost: 0,
    total: 0,
    co2Kg: 0,
  }
}

export function sumCosts(items: CostBreakdown[]): CostBreakdown {
  return items.reduce(
    (acc, item) => ({
      distanceM: acc.distanceM + item.distanceM,
      durationS: acc.durationS + item.durationS,
      fuelLiters: acc.fuelLiters + item.fuelLiters,
      energyKwh: acc.energyKwh + item.energyKwh,
      fuelCost: acc.fuelCost + item.fuelCost,
      kmCost: acc.kmCost + item.kmCost,
      fixedCost: acc.fixedCost + item.fixedCost,
      driverCost: acc.driverCost + item.driverCost,
      tollCost: acc.tollCost + item.tollCost,
      total: acc.total + item.total,
      co2Kg: acc.co2Kg + item.co2Kg,
    }),
    emptyCost(),
  )
}
