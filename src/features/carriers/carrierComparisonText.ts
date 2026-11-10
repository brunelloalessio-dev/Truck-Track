import { euro, num, weight } from '@/lib/format'
import type { CarrierAccessory, CarrierWarning } from '@/services/carrierCost'
import type {
  CarrierComparison,
  ComparisonLineKey,
  UnavailableReason,
} from '@/services/carrierComparison'

/** I testi del confronto in un posto solo: la funzione pura dà gli stati, qui si dicono a parole. */

export const LINE_LABELS: Record<ComparisonLineKey, string> = {
  carrier: 'Vettore',
  own: 'Mezzo proprio',
  ownWithDriver: 'Mezzo proprio con autista',
}

export const UNAVAILABLE_TEXT: Record<UnavailableReason, string> = {
  invalid_weight: 'Indica il peso della spedizione',
  no_rate_card: 'Nessun listino in vigore alla data del viaggio',
  no_region: 'Regione mancante: scegli la regione di destinazione',
  no_zone: 'Nessuna zona del listino contiene questa regione',
  missing_rate: 'Tariffa mancante per questa zona e questa fascia di peso',
  no_vehicle: 'Nessun mezzo scelto',
}

const ACCESSORY_LABELS: Record<CarrierAccessory, string> = {
  fuelSurcharge: 'adeguamento carburante',
  ddtFee: 'diritto fisso DDT',
  insurance: 'assicurazione',
  cashOnDelivery: 'contrassegno',
}

/** Un avviso del listino, in una frase. Il colore di chi lo mostra dice solo che è un avviso. */
export function warningText(warning: CarrierWarning): string {
  switch (warning.kind) {
    case 'cheaper_above_threshold':
      return `Sopra i ${weight(warning.thresholdKg)} la fascia più pesante costa almeno ${euro(warning.transportAtThreshold)} di trasporto, meno di adesso: chiedi al vettore.`
    case 'rate_card_expired':
      return `L’offerta dichiara validità fino al ${warning.validUntil}: il prezzo è quello, ma potrebbe essere scaduto.`
    case 'unknown_accessories':
      return `Voci non note, escluse dall’imponibile: ${warning.items.map((item) => ACCESSORY_LABELS[item]).join(', ')}. Il costo del vettore è un minimo.`
  }
}

/**
 * Il verdetto: la prima riga dice **chi conviene**, le altre **di quanto**, in euro e in percentuale.
 *
 * Il «di quanto» confronta il vettore con ciascuna delle due righe del mezzo proprio, perché è la
 * domanda dello step — «conviene darla a un vettore?» — e perché le due righe rispondono diversamente
 * a seconda che l'autista sia un costo da contare o uno già pagato. La percentuale è sul costo del
 * mezzo proprio. Un mezzo oltre portata o senza numero non entra.
 */
export function verdictLines(comparison: CarrierComparison): string[] {
  const [carrier, own, ownWithDriver] = comparison.lines
  const eligible = comparison.lines.filter((line) => line.cost !== null && !line.overCapacity)
  if (eligible.length < 2) return []

  const winners = comparison.lines.filter((line) => line.cheapest)
  const head =
    winners.length === 1
      ? `Conviene: ${LINE_LABELS[winners[0].key].toLowerCase()}.`
      : 'Costano uguale.'

  const lines = [head]
  if (carrier.cost !== null) {
    for (const mine of [own, ownWithDriver]) {
      if (mine.cost === null || mine.overCapacity || mine.cost === 0) continue
      const diff = carrier.cost - mine.cost
      const ratio = num((Math.abs(diff) / mine.cost) * 100, 0)
      const verb =
        diff === 0
          ? 'costa come'
          : `costa ${euro(Math.abs(diff))} (${ratio} %) ${diff < 0 ? 'in meno' : 'in più'} del`
      lines.push(`Il vettore ${verb} ${LINE_LABELS[mine.key].toLowerCase()}.`)
    }
  }
  return lines
}

/** «+42,57 € (+19 %)». */
export function extraText(extraCost: number, extraRatio: number | null): string {
  const ratio = extraRatio === null ? '' : ` (+${num(extraRatio * 100, 0)} %)`
  return `+${euro(extraCost)}${ratio}`
}
