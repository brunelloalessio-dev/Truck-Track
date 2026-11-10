import { newId } from '@/lib/id'
import { parseDecimal } from '@/lib/number'
import { ITALIAN_REGIONS } from '@/entities/carrierRegions'
import type { CarrierRateCard, CarrierZone } from '@/entities/carrier'

/**
 * La bozza di un listino, **come la vede chi la compila**, e la conversione verso il dato.
 *
 * Nel dato le tariffe sono €/kg e le frazioni sono frazioni (S1, D43); a schermo il vettore parla
 * in **€ al quintale** e in **percentuale**. La conversione avviene solo qui, ai bordi: il form
 * scrive testo, il dato riceve unità di base. Un campo lasciato **vuoto** vale `null` — «tariffa
 * mancante» sulle zone, «non nota» sulle voci — e **non zero**: zero è «non applicata», e confondere
 * le due cose farebbe vincere il vettore in silenzio.
 *
 * Funzioni pure (S3): il form le orchestra e basta. La validazione dei vincoli del listino (fasce in
 * ordine, regioni senza doppioni) non si ripete: la fa lo schema alla scrittura, nel repository.
 */

export interface ZoneDraft {
  /** Chiave di lista stabile e id della zona nel dato. */
  key: string
  name: string
  regions: string[]
  /** Forfait, in euro. */
  flatRate: string
  /** € al **quintale** sulla seconda fascia. */
  secondBandPerQuintal: string
  /** € al **quintale** oltre la seconda fascia. */
  overPerQuintal: string
}

export interface RateCardDraft {
  validFrom: string
  validUntil: string
  flatRateMaxKg: string
  secondBandMaxKg: string
  /** Percentuale sul solo trasporto: «12» vale 0,12 nel dato. */
  fuelSurchargePercent: string
  ddtFee: string
  /** € al **chilo**, come dice la voce («assicurazione al kg»). */
  insurancePerKg: string
  cashOnDeliveryFee: string
  /** Percentuale: «22» vale 0,22 nel dato. */
  vatPercent: string
  zones: ZoneDraft[]
}

/** Un listino vuoto, con l'IVA ordinaria: il resto lo compila chi ha l'offerta in mano. */
export function emptyRateCardDraft(today: string): RateCardDraft {
  return {
    validFrom: today,
    validUntil: '',
    flatRateMaxKg: '',
    secondBandMaxKg: '',
    fuelSurchargePercent: '',
    ddtFee: '',
    insurancePerKg: '',
    cashOnDeliveryFee: '',
    vatPercent: '22',
    zones: [],
  }
}

export function emptyZoneDraft(name = '', regions: string[] = []): ZoneDraft {
  return {
    key: newId('zone'),
    name,
    regions,
    flatRate: '',
    secondBandPerQuintal: '',
    overPerQuintal: '',
  }
}

/** Una zona per ogni regione ancora libera: la regione come identità predefinita (decisione 1). */
export function zonesPerRegion(taken: readonly string[]): ZoneDraft[] {
  return ITALIAN_REGIONS.filter((region) => !taken.includes(region)).map((region) =>
    emptyZoneDraft(region, [region]),
  )
}

/** Toglie il rumore binario dalle conversioni: 0,29 × 100 non deve comparire come 28,999…96. */
function tidy(value: number): number {
  return Math.round(value * 1e6) / 1e6
}

function show(value: number | null, scale = 1): string {
  return value === null ? '' : String(tidy(value * scale)).replace('.', ',')
}

/** Da un listino esistente alla bozza: è il punto di partenza di un'offerta nuova. */
export function draftFromRateCard(card: CarrierRateCard, validFrom: string): RateCardDraft {
  return {
    validFrom,
    validUntil: '',
    flatRateMaxKg: show(card.flatRateMaxKg),
    secondBandMaxKg: show(card.secondBandMaxKg),
    fuelSurchargePercent: show(card.fuelSurchargeRate, 100),
    ddtFee: show(card.ddtFee),
    insurancePerKg: show(card.insurancePerKg),
    cashOnDeliveryFee: show(card.cashOnDeliveryFee),
    vatPercent: show(card.vatRate, 100),
    zones: card.zones.map((zone) => ({
      key: newId('zone'),
      name: zone.name,
      regions: [...zone.regions],
      flatRate: show(zone.flatRate),
      secondBandPerQuintal: show(zone.secondBandPerKg, 100),
      overPerQuintal: show(zone.overPerKg, 100),
    })),
  }
}

/** Il risultato della lettura di un campo: un numero, `null` se vuoto, oppure un errore. */
type Parsed = { value: number | null } | { error: string }

function readOptional(raw: string, label: string, scale: number): Parsed {
  if (raw.trim() === '') return { value: null }
  const parsed = parseDecimal(raw)
  if (parsed === null) return { error: `${label}: non è un numero` }
  return { value: tidy(parsed * scale) }
}

export type DraftResult =
  { ok: true; card: Omit<CarrierRateCard, 'id' | 'createdAt'> } | { ok: false; error: string }

/**
 * Dalla bozza al listino, o il primo campo che non si legge. I vincoli di dominio li controlla lo
 * schema nel repository; qui si garantisce solo che ogni campo sia un numero o sia vuoto.
 */
export function rateCardFromDraft(draft: RateCardDraft, carrierId: string): DraftResult {
  const errors: string[] = []
  const take = (parsed: Parsed): number | null => {
    if ('error' in parsed) {
      errors.push(parsed.error)
      return null
    }
    return parsed.value
  }
  const required = (raw: string, label: string, scale = 1): number => {
    const before = errors.length
    const value = take(readOptional(raw, label, scale))
    if (value === null && errors.length === before) errors.push(`${label}: è obbligatorio`)
    return value ?? 0
  }

  if (draft.validFrom.trim() === '') errors.push('Valido dal: è obbligatorio')
  const flatRateMaxKg = required(draft.flatRateMaxKg, 'Fine del forfait (kg)')
  const secondBandMaxKg = required(draft.secondBandMaxKg, 'Fine della seconda fascia (kg)')
  const vatRate = required(draft.vatPercent, 'IVA (%)', 0.01)
  const fuelSurchargeRate = take(readOptional(draft.fuelSurchargePercent, 'Carburante (%)', 0.01))
  const ddtFee = take(readOptional(draft.ddtFee, 'Diritto fisso DDT', 1))
  const insurancePerKg = take(readOptional(draft.insurancePerKg, 'Assicurazione al kg', 1))
  const cashOnDeliveryFee = take(readOptional(draft.cashOnDeliveryFee, 'Contrassegno', 1))

  const zones: CarrierZone[] = draft.zones.map((zone) => {
    const label = zone.name.trim() || 'Zona senza nome'
    return {
      id: zone.key,
      name: zone.name.trim(),
      regions: [...zone.regions],
      flatRate: take(readOptional(zone.flatRate, `${label}, forfait`, 1)),
      // €/q.le a schermo → €/kg nel dato.
      secondBandPerKg: take(
        readOptional(zone.secondBandPerQuintal, `${label}, seconda fascia`, 0.01),
      ),
      overPerKg: take(readOptional(zone.overPerQuintal, `${label}, oltre`, 0.01)),
    }
  })

  if (errors.length > 0) return { ok: false, error: errors[0] }
  return {
    ok: true,
    card: {
      carrierId,
      validFrom: draft.validFrom.trim(),
      ...(draft.validUntil.trim() !== '' ? { validUntil: draft.validUntil.trim() } : {}),
      flatRateMaxKg,
      secondBandMaxKg,
      fuelSurchargeRate,
      ddtFee,
      insurancePerKg,
      cashOnDeliveryFee,
      vatRate,
      zones,
    },
  }
}
