import { isoDay } from '@/lib/day'
import { canonicalRegion } from '@/entities/carrierRegions'
import type { CarrierRateCard, CarrierZone } from '@/entities/carrier'
import type { IsoDate } from '@/entities/types'

/**
 * Quanto costa dare una spedizione a un vettore — [Step 19](../../docs/work-plan/19-confronto-vettore.md).
 *
 * Funzione pura, senza React né Dexie (S3). **Una tariffa che manca è uno stato, non un numero**: il
 * risultato è un'unione discriminata, e solo lo stato `ok` porta degli euro. Uno zero al posto di
 * una tariffa mancante farebbe vincere il vettore in silenzio, che è il modo in cui un confronto non
 * deve sbagliare.
 */

/** La fascia di peso in cui cade la spedizione. */
export type CarrierBand = 'flat' | 'second' | 'over'

/** Le voci accessorie che un listino può lasciare a `null`, cioè «non nota». */
export type CarrierAccessory = 'fuelSurcharge' | 'ddtFee' | 'insurance' | 'cashOnDelivery'

/** Le voci accessorie: si itera su questo, non su `Object.keys`, che il compilatore non controlla. */
const ACCESSORIES: readonly CarrierAccessory[] = [
  'fuelSurcharge',
  'ddtFee',
  'insurance',
  'cashOnDelivery',
]

/**
 * Il conto voce per voce, in euro, **ogni voce già arrotondata al centesimo** come in fattura:
 * l'imponibile è la somma delle voci arrotondate, e l'IVA si calcola sull'imponibile.
 *
 * Una voce `null` è una voce **non nota** e non entra nell'imponibile: lo dice anche l'avviso
 * `unknown_accessories`, perché un imponibile che ne tace una è più basso del vero.
 */
export interface CarrierCostBreakdown {
  transport: number
  fuelSurcharge: number | null
  ddtFee: number | null
  insurance: number | null
  cashOnDelivery: number | null
  taxable: number
  vat: number
  total: number
  /**
   * `false` quando almeno una voce è `null`: il totale è allora un **minimo**, non il conto. Sta nel
   * conto e non solo negli avvisi perché un confronto che legge `total` senza leggere `warnings`
   * farebbe vincere il vettore in silenzio; con questo campo il tipo glielo mette davanti.
   */
  complete: boolean
}

export type CarrierWarning =
  /**
   * **La soglia non è continua**: la fascia più pesante, applicata al peso della soglia, costa meno
   * del trasporto di adesso. In alcune zone 201 kg costano meno di 200 — il vettore va interpellato,
   * e l'applicazione deve almeno dirlo. `transportAtThreshold` è un **estremo inferiore** («da
   * `thresholdKg` kg in su si paga almeno questo»), non un prezzo che si paga: ogni peso sopra la
   * soglia costa di più, e scegliere un passo — un chilo, dieci — sarebbe una costante inventata.
   */
  | { kind: 'cheaper_above_threshold'; thresholdKg: number; transportAtThreshold: number }
  /** L'offerta dichiara una scadenza e la data è oltre: il prezzo si mostra, la scadenza si dice. */
  | { kind: 'rate_card_expired'; validUntil: IsoDate }
  /** Voci che il listino non conosce: l'imponibile le esclude, e qui sta scritto quali sono. */
  | { kind: 'unknown_accessories'; items: CarrierAccessory[] }

export type CarrierCostResult =
  /** Peso nullo, negativo o non numerico: non c'è niente da spedire. */
  | { status: 'invalid_weight' }
  /** Nessun listino in vigore alla data. Vedi `rateCardAt`: non c'è ripiego al più vecchio. */
  | { status: 'no_rate_card' }
  /** Il luogo non ha una regione riconosciuta: si sceglie a mano, non si inventa una tariffa. */
  | { status: 'no_region' }
  /** La regione c'è, ma nessuna zona del listino la contiene. */
  | { status: 'no_zone'; rateCard: CarrierRateCard; region: string }
  /** La zona c'è, ma la tariffa della fascia è vuota: «tariffa mancante», non zero. */
  | { status: 'missing_rate'; rateCard: CarrierRateCard; zone: CarrierZone; band: CarrierBand }
  | {
      status: 'ok'
      rateCard: CarrierRateCard
      zone: CarrierZone
      band: CarrierBand
      breakdown: CarrierCostBreakdown
      warnings: CarrierWarning[]
    }

export interface CarrierCostInput {
  /** Tutti i listini del vettore: quello in vigore lo sceglie `rateCardAt` alla data. */
  rateCards: readonly CarrierRateCard[]
  /** Il giorno della spedizione. Come per `computeCost`, mai «oggi» per comodità — [D33]. */
  date: IsoDate
  /** La regione della destinazione, anche non canonica: la normalizza `canonicalRegion`. */
  region: string | undefined
  weightKg: number
  cashOnDelivery: boolean
}

/**
 * Il listino in vigore a una data: **la voce più recente fra quelle che la precedono**, e a parità
 * di giorno quella scritta per ultima — la stessa regola di parità di `priceInForce`.
 *
 * **Non c'è il ripiego al listino più vecchio**, e la divergenza da `priceAt` è voluta. Là il
 * ripiego protegge un consuntivo **già mostrato**: senza, un viaggio più vecchio dello storico
 * crollerebbe a costo zero. Qui nessun confronto si registra, e prima dell'offerta il prezzo del
 * vettore **non esiste**: lo stato `no_rate_card` lo dice. La condizione che riapre la domanda è
 * la quarta casella fuori sequenza dello Step 19 — registrare il confronto con il listino alla data.
 *
 * Il ciclo non è condiviso con `priceInForce`, che è tipizzato sui prezzi del carburante e porta il
 * ramo del ripiego: la regola di parità è una riga, ed è scritta uguale nei due posti.
 */
export function rateCardAt(
  cards: readonly CarrierRateCard[],
  date: IsoDate,
): CarrierRateCard | undefined {
  const day = isoDay(date)
  let inForce: CarrierRateCard | undefined
  for (const card of cards) {
    const from = isoDay(card.validFrom)
    if (from > day) continue
    if (inForce === undefined) {
      inForce = card
      continue
    }
    const current = isoDay(inForce.validFrom)
    if (from > current || (from === current && card.createdAt > inForce.createdAt)) inForce = card
  }
  return inForce
}

/** La zona che contiene la regione, confrontando i nomi canonici. */
export function zoneForRegion(card: CarrierRateCard, region: string): CarrierZone | undefined {
  const canonical = canonicalRegion(region)
  if (canonical === undefined) return undefined
  return card.zones.find((zone) => zone.regions.includes(canonical))
}

/** La fascia del peso: le soglie sono **comprese** nella fascia che chiudono. */
export function bandFor(card: CarrierRateCard, weightKg: number): CarrierBand {
  if (weightKg <= card.flatRateMaxKg) return 'flat'
  if (weightKg <= card.secondBandMaxKg) return 'second'
  return 'over'
}

/**
 * Al centesimo, come in fattura. Il piccolo addendo corregge la rappresentazione binaria:
 * 201 × 0,29 vale 58,28999…, e senza diventerebbe 58,28 invece di 58,29.
 */
function roundCents(value: number): number {
  return Math.round(value * 100 + 1e-7) / 100
}

/** Il trasporto di una fascia: **tutto il peso** al prezzo della fascia, non a scaglioni. */
function transportFor(zone: CarrierZone, band: CarrierBand, weightKg: number): number | null {
  if (band === 'flat') return zone.flatRate === null ? null : roundCents(zone.flatRate)
  const perKg = band === 'second' ? zone.secondBandPerKg : zone.overPerKg
  return perKg === null ? null : roundCents(perKg * weightKg)
}

/** Le soglie oltre la fascia di adesso, ciascuna con la fascia che apre. */
function thresholdsAbove(card: CarrierRateCard, band: CarrierBand) {
  const all: { thresholdKg: number; band: CarrierBand }[] = [
    { thresholdKg: card.flatRateMaxKg, band: 'second' },
    { thresholdKg: card.secondBandMaxKg, band: 'over' },
  ]
  return band === 'flat' ? all : band === 'second' ? all.slice(1) : []
}

function thresholdWarnings(
  card: CarrierRateCard,
  zone: CarrierZone,
  band: CarrierBand,
  transport: number,
): CarrierWarning[] {
  const warnings: CarrierWarning[] = []
  for (const { thresholdKg, band: heavier } of thresholdsAbove(card, band)) {
    // Una tariffa mancante sopra la soglia non dà un avviso: non c'è un prezzo da confrontare.
    const atThreshold = transportFor(zone, heavier, thresholdKg)
    if (atThreshold !== null && atThreshold < transport) {
      warnings.push({
        kind: 'cheaper_above_threshold',
        thresholdKg,
        transportAtThreshold: atThreshold,
      })
    }
  }
  return warnings
}

export function carrierCost(input: CarrierCostInput): CarrierCostResult {
  const { weightKg } = input
  if (!Number.isFinite(weightKg) || weightKg <= 0) return { status: 'invalid_weight' }

  const rateCard = rateCardAt(input.rateCards, input.date)
  if (!rateCard) return { status: 'no_rate_card' }

  // Da qui in poi la regione è quella canonica: anche `no_zone` la restituisce così, non «Tuscany».
  const region = canonicalRegion(input.region)
  if (region === undefined) return { status: 'no_region' }
  const zone = zoneForRegion(rateCard, region)
  if (!zone) return { status: 'no_zone', rateCard, region }

  const band = bandFor(rateCard, weightKg)
  const transport = transportFor(zone, band, weightKg)
  if (transport === null) return { status: 'missing_rate', rateCard, zone, band }

  const scaled = (rate: number | null, base: number) =>
    rate === null ? null : roundCents(rate * base)
  const lines = {
    fuelSurcharge: scaled(rateCard.fuelSurchargeRate, transport),
    ddtFee: rateCard.ddtFee === null ? null : roundCents(rateCard.ddtFee),
    insurance: scaled(rateCard.insurancePerKg, weightKg),
    // Senza contrassegno la voce è zero e nota, qualunque cosa dica il listino.
    cashOnDelivery: input.cashOnDelivery ? scaled(rateCard.cashOnDeliveryFee, 1) : 0,
  }
  const unknownItems = ACCESSORIES.filter((key) => lines[key] === null)
  const taxable = roundCents(
    transport + Object.values(lines).reduce<number>((sum, line) => sum + (line ?? 0), 0),
  )
  const vat = roundCents(taxable * rateCard.vatRate)

  const warnings = thresholdWarnings(rateCard, zone, band, transport)
  if (rateCard.validUntil !== undefined && isoDay(input.date) > isoDay(rateCard.validUntil)) {
    warnings.push({ kind: 'rate_card_expired', validUntil: rateCard.validUntil })
  }
  if (unknownItems.length > 0) {
    warnings.push({ kind: 'unknown_accessories', items: unknownItems })
  }

  return {
    status: 'ok',
    rateCard,
    zone,
    band,
    breakdown: {
      transport,
      ...lines,
      taxable,
      vat,
      total: roundCents(taxable + vat),
      complete: unknownItems.length === 0,
    },
    warnings,
  }
}
