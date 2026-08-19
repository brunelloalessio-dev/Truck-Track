import { isRow, type MakeId } from './maintenanceMigration'
import { isoDay } from '@/lib/day'
import type { CompanySettings, FuelPrice } from '@/entities/pricing'
import type { FuelType, IsoDate } from '@/entities/types'

/**
 * La riscrittura che il blocco 5 porta con sé, come **funzioni pure**.
 *
 * Stessa forma e stesse regole di `maintenanceMigration.ts`, e per lo stesso motivo: le stesse
 * righe vanno migrate due volte, da due parti che non si conoscono — l'`upgrade()` di Dexie sul
 * database di questo browser, e il passo `3→4` di `backupUpgrades.ts` su un file che qualcuno
 * importa. Due copie divergerebbero al primo campo, e il primo a saperlo sarebbe chi reimporta un
 * backup e trova dati diversi da quelli che aveva.
 *
 * Niente Dexie, niente React, e nessun accesso all'orologio: l'istante e il generatore di
 * identificativi arrivano da chi chiama, così tutto si collauda su valori scritti a mano.
 *
 * L'ingresso non è fidato — metà dei chiamanti passa JSON grezzo che nessuno ha ancora validato —
 * quindi ciò che non ha la forma attesa **passa intatto**: a dire perché un file non va bene resta
 * la validazione, che sa indicare il campo.
 */

/** I carburanti nell'ordine in cui l'interfaccia li mostra. Un elenco solo, come `BACKUP_TABLES`. */
export const FUEL_TYPES = [
  'diesel',
  'petrol',
  'lpg',
  'cng',
  'electric',
] as const satisfies readonly FuelType[]

/**
 * I prezzi da cui parte un archivio nuovo, in €/litro — e in €/kWh per l'elettrico.
 *
 * Erano dentro `DEFAULT_SETTINGS` e da qui in poi vivono in un modulo **puro**, perché li usano
 * tre percorsi che non possono dipendere da Dexie: la migrazione dell'archivio, l'innalzamento del
 * file di backup e la creazione di un'azienda. Averne una copia per percorso significherebbe che
 * un'azienda nata oggi e un archivio migrato oggi partono da prezzi diversi.
 */
export const DEFAULT_FUEL_PRICES: Record<FuelType, number> = {
  diesel: 1.75,
  petrol: 1.82,
  lpg: 0.72,
  cng: 1.35,
  electric: 0.28,
}

/** Le tariffe operative da cui parte un'azienda nuova. Vedi `DEFAULT_FUEL_PRICES`. */
export const DEFAULT_COMPANY_SETTINGS: Omit<CompanySettings, 'companyId'> = {
  avoidTolls: false,
  tollPerKm: 0.08,
  defaultDriverCostPerHour: 22,
}

/** Le quattro chiavi che lasciano la riga globale delle impostazioni. */
const MIGRATED_SETTINGS_KEYS = [
  'fuelPrices',
  'avoidTolls',
  'tollPerKm',
  'defaultDriverCostPerHour',
] as const

function number(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined
}

function text(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : undefined
}

export interface PricingMigrationPlan {
  fuelPrices: FuelPrice[]
  companySettings: CompanySettings[]
}

/**
 * Che cosa nasce dalla riga globale delle impostazioni: una riga di prezzi per ogni coppia
 * (azienda × carburante), e una riga di tariffe per ogni azienda.
 *
 * **La data di validità è il giorno della migrazione, e la scelta decide se i totali cambiano.**
 * Ogni viaggio già in archivio è anteriore a quel giorno, quindi nessuno di essi trova un prezzo
 * che lo preceda: cadono tutti sul ripiego di `priceAt` — «il prezzo più vecchio che si conosce» —
 * che è **esattamente il valore con cui erano già valorizzati**. I consuntivi chiusi restano al
 * centesimo quello che erano, ed è la condizione che questo blocco non poteva permettersi di
 * mancare: tutto ciò che tocca è un numero già mostrato a qualcuno.
 *
 * La strada alternativa — una data sentinella nel 1970 che copra tutto lo storico — dava lo stesso
 * risultato numerico scrivendo però in archivio un giorno che non è mai esistito per nessuno. Il
 * ripiego di `priceAt` deve comunque esistere e comunque essere giusto, quindi tanto vale che sia
 * la strada normale e non un caso che nessuno esercita.
 *
 * Ciò che non riconosce lo lascia perdere: una riga di impostazioni che non è un oggetto, un
 * prezzo che non è un numero. In quel caso il carburante prende il predefinito, perché un'azienda
 * senza prezzo non calcola nessun costo — e un costo mancante è peggio di un costo predefinito.
 */
export function pricingFromSettingsRow(
  settingsRow: unknown,
  companyRows: readonly unknown[],
  makeId: MakeId,
  now: IsoDate,
): PricingMigrationPlan {
  const stored = isRow(settingsRow) ? settingsRow : {}
  const storedPrices = isRow(stored.fuelPrices) ? stored.fuelPrices : {}
  const validFrom = isoDay(now)

  const fuelPrices: FuelPrice[] = []
  const companySettings: CompanySettings[] = []

  for (const row of companyRows) {
    if (!isRow(row)) continue
    const companyId = text(row.id)
    if (!companyId) continue

    for (const fuelType of FUEL_TYPES) {
      fuelPrices.push({
        id: makeId('fp'),
        companyId,
        fuelType,
        price: number(storedPrices[fuelType]) ?? DEFAULT_FUEL_PRICES[fuelType],
        validFrom,
        createdAt: now,
      })
    }

    companySettings.push({
      companyId,
      avoidTolls:
        typeof stored.avoidTolls === 'boolean'
          ? stored.avoidTolls
          : DEFAULT_COMPANY_SETTINGS.avoidTolls,
      tollPerKm: number(stored.tollPerKm) ?? DEFAULT_COMPANY_SETTINGS.tollPerKm,
      defaultDriverCostPerHour:
        number(stored.defaultDriverCostPerHour) ??
        DEFAULT_COMPANY_SETTINGS.defaultDriverCostPerHour,
    })
  }

  return { fuelPrices, companySettings }
}

/**
 * La riga globale senza le quattro chiavi che sono diventate righe di altre tabelle.
 *
 * Sul file di backup non servirebbe — `z.object` scarta da sé le chiavi che non conosce — ma
 * nell'archivio sì: `settingsRepo.get()` fa lo spread della riga letta, quindi un `tollPerKm`
 * dimenticato lì dentro tornerebbe a comparire dentro l'oggetto `Settings` che l'applicazione
 * maneggia, come un campo che il tipo non dichiara e che nessuno aggiorna più. Toglierlo in
 * entrambi i percorsi tiene una regola sola invece di due comportamenti che si somigliano.
 */
export function settingsRowWithoutPricing(row: unknown): unknown {
  if (!isRow(row)) return row
  const next = { ...row }
  for (const key of MIGRATED_SETTINGS_KEYS) delete next[key]
  return next
}

/**
 * La riga di un mezzo con la sua motorizzazione.
 *
 * **Nessun mezzo esistente cambia costo**, ed è il vincolo che detta le due righe qui sotto. Chi
 * aveva `fuelType: 'electric'` diventa `powertrain: 'electric'`, e il suo consumo — che era scritto
 * in `consumptionKmPerL` ma valeva **km per kWh**, perché il prezzo dell'elettrico era in €/kWh —
 * si riscrive nell'unità che il campo nuovo dichiara: `100 / (km per kWh)` sono i kWh per 100 km,
 * e i kWh che ne escono sono gli stessi di prima. Tutti gli altri diventano `combustion`, che è la
 * forma in cui il calcolo non cambia di una virgola.
 *
 * L'ibrido non compare qui perché **nessuna riga esistente può esserlo**: la motorizzazione nasce
 * con questo blocco, e prima non c'era modo di dichiararla. Chi ne ha uno lo dice adesso, dal form.
 */
export function migratedVehiclePowertrain(row: unknown): unknown {
  if (!isRow(row)) return row
  if (typeof row.powertrain === 'string') return row

  const isElectric = row.fuelType === 'electric'
  if (!isElectric) return { ...row, powertrain: 'combustion' }

  const kmPerKwh = number(row.consumptionKmPerL)
  return {
    ...row,
    powertrain: 'electric',
    ...(kmPerKwh !== undefined && kmPerKwh > 0 ? { consumptionKwhPer100Km: 100 / kmPerKwh } : {}),
  }
}
