/**
 * Catalogo dei dati dimostrativi: le città della rubrica, le due flotte, i nomi dei viaggi.
 *
 * Sta separato da `seed.ts` perché è materiale, non procedura: qui non si tocca il database e non
 * c'è un ordine di esecuzione da rispettare. La divisione è nata quando il file unico ha superato
 * le 350 righe (H3), ed è caduta dove il file si divideva già da sé.
 */
import { newId, nowIso } from '@/lib/id'
import { vehicleType } from '@/entities/vehicleTypes'
import { DEFAULT_FUEL_PRICES, FUEL_TYPES } from './pricingMigration'
import type { Driver } from '@/entities/maintenance'
import type { FuelPrice } from '@/entities/pricing'
import type { ID, Vehicle, VehicleTypeId } from '@/entities/types'

/** Generatore pseudocasuale con seme: i dati dimostrativi sono sempre gli stessi. */
export function makeRandom(seed: number) {
  let state = seed
  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296
    return state / 4294967296
  }
}

export const CITIES: { label: string; address: string; lng: number; lat: number }[] = [
  { label: 'Milano Ovest', address: 'Via Gallarate 200, Milano', lng: 9.119, lat: 45.503 },
  { label: 'Torino Nord', address: 'Corso Vercelli 120, Torino', lng: 7.706, lat: 45.095 },
  {
    label: 'Bologna Interporto',
    address: 'Via Nino Bixio 11, Bentivoglio (BO)',
    lng: 11.341,
    lat: 44.635,
  },
  { label: 'Verona Quadrante', address: 'Via Sommacampagna 61, Verona', lng: 10.939, lat: 45.416 },
  { label: 'Padova Zona Industriale', address: 'Via Uruguay 25, Padova', lng: 11.936, lat: 45.418 },
  {
    label: 'Venezia Marghera',
    address: 'Via delle Industrie 19, Marghera (VE)',
    lng: 12.219,
    lat: 45.469,
  },
  {
    label: 'Firenze Osmannoro',
    address: 'Via Pratese 150, Sesto Fiorentino (FI)',
    lng: 11.194,
    lat: 43.812,
  },
  {
    label: 'Roma Fiumicino',
    address: 'Via Portuense 1500, Fiumicino (RM)',
    lng: 12.283,
    lat: 41.815,
  },
  { label: 'Napoli Est', address: 'Via Argine 310, Napoli', lng: 14.325, lat: 40.86 },
  { label: 'Bergamo Orio', address: 'Via Orio al Serio 40, Bergamo', lng: 9.7, lat: 45.667 },
  { label: 'Brescia Sud', address: 'Via Labirinto 165, Brescia', lng: 10.203, lat: 45.508 },
  { label: 'Trento Nord', address: 'Via Brennero 320, Trento', lng: 11.121, lat: 46.098 },
  { label: 'Udine Est', address: 'Via Cividale 380, Udine', lng: 13.257, lat: 46.07 },
  { label: 'Parma Logistica', address: 'Strada Baganzola 30, Parma', lng: 10.301, lat: 44.837 },
  { label: 'Modena Nord', address: 'Via Emilia Ovest 1200, Modena', lng: 10.87, lat: 44.66 },
  { label: 'Genova Porto', address: 'Via Milano 51, Genova', lng: 8.905, lat: 44.42 },
  { label: 'Trieste Scalo', address: 'Via Caboto 19, Trieste', lng: 13.766, lat: 45.63 },
  { label: 'Rimini Fiera', address: 'Via Emilia 155, Rimini', lng: 12.6, lat: 44.078 },
  { label: 'Ancona Baraccola', address: 'Via Primo Maggio 142, Ancona', lng: 13.487, lat: 43.556 },
  { label: 'Ravenna Porto', address: 'Via Baiona 174, Ravenna', lng: 12.239, lat: 44.446 },
]

export interface VehicleSpec {
  name: string
  plate: string
  typeId: VehicleTypeId
  brand: string
  model: string
  year: number
  driverName: string
  consumption: number
  /**
   * Posti a pavimento, **facoltativo apposta**: lo dichiara solo la flotta della prima azienda.
   *
   * Non è pigrizia nel compilare i dati dimostrativi. I bancali sono opzionali su entrambi i lati
   * — tappa e mezzo — e il vincolo di [D24] si applica **solo quando entrambi ce l'hanno**: dei
   * dati che mostrassero un caso solo renderebbero invisibile proprio la regola che li governa.
   * Qui una flotta li conta e l'altra no, come nella realtà che la decisione descrive.
   */
  pallets?: number
}

export const FLEET_A: VehicleSpec[] = [
  {
    name: 'Furgone 1',
    plate: 'GK 421 TR',
    typeId: 'van',
    brand: 'Mercedes-Benz',
    model: 'Sprinter 317',
    year: 2022,
    driverName: 'Marco Rossi',
    consumption: 10.2,
    pallets: 6,
  },
  {
    name: 'Furgone 2',
    plate: 'GL 883 PA',
    typeId: 'van',
    brand: 'Ford',
    model: 'Transit 350',
    year: 2021,
    driverName: 'Luca Bianchi',
    consumption: 9.6,
    pallets: 6,
  },
  {
    name: 'Camion 3 assi',
    plate: 'FT 209 XZ',
    typeId: 'truck',
    brand: 'Iveco',
    model: 'Eurocargo 180',
    year: 2020,
    driverName: 'Giovanni Conte',
    consumption: 4.1,
    pallets: 18,
  },
  {
    name: 'Bilico A',
    plate: 'FR 774 KM',
    typeId: 'semi',
    brand: 'Scania',
    model: 'R450',
    year: 2023,
    driverName: 'Andrea Meli',
    consumption: 3.3,
    pallets: 33,
  },
  {
    name: 'Frigo 1',
    plate: 'GA 118 VV',
    typeId: 'refrigerated',
    brand: 'Volvo',
    model: 'FL 280',
    year: 2021,
    driverName: 'Sara Ferro',
    consumption: 3.9,
    pallets: 16,
  },
]

export const FLEET_B: VehicleSpec[] = [
  {
    name: 'Leggero 1',
    plate: 'ET 556 QQ',
    typeId: 'small_truck',
    brand: 'MAN',
    model: 'TGL 8.190',
    year: 2019,
    driverName: 'Paolo Neri',
    consumption: 6.3,
  },
  {
    name: 'Cisterna 1',
    plate: 'EX 902 JD',
    typeId: 'tanker',
    brand: 'DAF',
    model: 'CF 340',
    year: 2018,
    driverName: 'Davide Longo',
    consumption: 3.4,
  },
  {
    name: 'Furgone Servizi',
    plate: 'GH 340 LM',
    typeId: 'van',
    brand: 'Fiat',
    model: 'Ducato Maxi',
    year: 2023,
    driverName: 'Elena Vitali',
    consumption: 10.8,
  },
]

/**
 * Le persone della rubrica, una per nome che compare nella flotta.
 *
 * **Passa dalla stessa regola della migrazione** — nomi uguali, stessa persona — invece di
 * riscriverne una gemella: i dati dimostrativi devono somigliare a quelli che l'`upgrade()`
 * produce su un archivio vero, o mostrerebbero un modello che nessun utente ha davvero.
 */
export function buildDrivers(companyId: ID, specs: VehicleSpec[], now: string): Driver[] {
  const byName = new Map<string, Driver>()
  for (const spec of specs) {
    const key = spec.driverName.toLocaleLowerCase('it')
    if (byName.has(key)) continue
    byName.set(key, {
      id: newId('drv'),
      companyId,
      name: spec.driverName,
      phone: `+39 3${(Math.abs(hash(spec.driverName)) % 90) + 10} ${(Math.abs(hash(spec.plate)) % 9000000) + 1000000}`,
      // Il numero di patente c'è su tutti: un campo facoltativo lasciato vuoto ovunque mostra un
      // modello a metà, e nasconde proprio ciò che la rubrica serve a tenere insieme.
      licenceNumber: `${iniziali(spec.driverName)}${(Math.abs(hash(spec.driverName)) % 9000000) + 1000000}${lettera(spec.driverName)}`,
      archivedAt: null,
      createdAt: now,
      updatedAt: now,
    })
  }
  return [...byName.values()]
}

function iniziali(nome: string): string {
  return nome
    .split(' ')
    .map((parte) => parte[0]?.toUpperCase() ?? '')
    .join('')
}

function lettera(nome: string): string {
  return String.fromCharCode(65 + (Math.abs(hash(nome)) % 26))
}

/** Numeri plausibili e sempre gli stessi: i dati dimostrativi non cambiano a ogni avvio. */
function hash(text: string): number {
  let value = 0
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) | 0
  return value
}

export function buildVehicle(
  companyId: string,
  spec: VehicleSpec,
  random: () => number,
  driverId: ID | undefined,
): Vehicle {
  const type = vehicleType(spec.typeId)
  const d = type.defaults

  return {
    id: newId('veh'),
    companyId,
    name: spec.name,
    plate: spec.plate,
    typeId: spec.typeId,
    brand: spec.brand,
    model: spec.model,
    year: spec.year,
    status: 'active',
    driverId,
    lengthM: d.lengthM,
    widthM: d.widthM,
    heightM: d.heightM,
    grossWeightT: d.grossWeightT,
    axles: d.axles,
    hazmat: spec.typeId === 'tanker',
    capacityKg: d.capacityKg,
    capacityM3: d.capacityM3,
    capacityPallets: spec.pallets,
    // Tutta la flotta dimostrativa è a gasolio: l'ibrido e il plug-in esistono nel modello dal
    // blocco 5, ma inventarne uno qui vorrebbe dire mostrare come dato di prova un mezzo che
    // nessuna azienda di questo esempio possiede.
    powertrain: 'combustion',
    fuelType: d.fuelType,
    consumptionKmPerL: spec.consumption,
    tankLiters: d.tankLiters,
    costPerKmExtra: d.costPerKmExtra,
    fixedCostPerTrip: spec.typeId === 'semi' ? 45 : 20,
    driverCostPerHour: 22,
    odometerKm: Math.round(60_000 + random() * 400_000),
    // Le due date di scadenza non nascono più qui: sono `MaintenanceSchedule`, e le semina
    // `seedMaintenance.ts` — D23. Il mezzo nasce in flotta, quindi `archivedAt` è `null`.
    archivedAt: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
}

export const TRIP_NAMES = [
  'Consegne Nord-Ovest',
  'Giro Emilia',
  'Distribuzione Veneto',
  'Linea Adriatica',
  'Consegne Lombardia',
  'Ritiri Toscana',
  'Trasferta Centro-Sud',
  'Giro settimanale clienti',
  'Riassortimento punti vendita',
  'Consegna cantiere',
]

/**
 * Lo storico dei prezzi dei carburanti dei dati dimostrativi.
 *
 * **Un listino piatto renderebbe invisibile la cosa che il blocco 5 ha costruito.** I dati
 * dimostrativi servono a giudicare l'applicazione, e con un prezzo solo da sempre il grafico dei
 * costi mensili mostrerebbe soltanto quanti chilometri si sono fatti: la storicizzazione si vede
 * unicamente quando due mesi con lo stesso chilometraggio costano cifre diverse. È lo stesso
 * criterio con cui `seedMaintenance.ts` semina scadenze già scadute — uno stato va visto pieno per
 * essere giudicato.
 *
 * I fattori sono gli stessi per tutti i carburanti, e non è una semplificazione pigra: alla pompa
 * si muovono insieme, perché a muoverli è il costo della materia prima. L'ultimo è **1**, così il
 * prezzo in vigore oggi resta quello predefinito e chi apre le impostazioni ritrova i numeri che
 * il resto della documentazione cita.
 */
const DEMO_PRICE_CURVE: { monthsAgo: number; factor: number }[] = [
  { monthsAgo: 9, factor: 0.92 },
  { monthsAgo: 6, factor: 0.97 },
  { monthsAgo: 4, factor: 1.06 },
  { monthsAgo: 2, factor: 1.02 },
  { monthsAgo: 0, factor: 1 },
]

/** Il giorno di `monthsAgo` mesi fa, primo del mese: un prezzo entra in vigore a inizio mese. */
function monthStart(now: Date, monthsAgo: number): string {
  const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1))
  return date.toISOString().slice(0, 10)
}

export function demoFuelPrices(companyId: ID, now: string): FuelPrice[] {
  const today = new Date(now)
  return DEMO_PRICE_CURVE.flatMap(({ monthsAgo, factor }) =>
    FUEL_TYPES.map((fuelType) => ({
      id: newId('fp'),
      companyId,
      fuelType,
      // Tre decimali: alla pompa il gasolio si legge a millesimi, e arrotondare a due
      // trasformerebbe i fattori in variazioni che su GPL ed elettrico sparirebbero.
      price: Math.round(DEFAULT_FUEL_PRICES[fuelType] * factor * 1000) / 1000,
      // L'ultimo scaglione vale da oggi, non dal primo del mese: è il prezzo che le impostazioni
      // mostrano come «in vigore», e datarlo indietro lo farebbe sembrare vecchio di settimane.
      validFrom: monthsAgo === 0 ? now.slice(0, 10) : monthStart(today, monthsAgo),
      createdAt: now,
    })),
  )
}
