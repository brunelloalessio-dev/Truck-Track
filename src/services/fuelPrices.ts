import { isoDay } from '@/lib/day'
import type { FuelPrice } from '@/entities/pricing'
import type { FuelType, IsoDate } from '@/entities/types'

/**
 * Quanto costava un litro — o un kilowattora — **il giorno del viaggio**.
 *
 * È il cuore del blocco 5. Fino a ieri il costo di un viaggio di marzo si calcolava al prezzo di
 * oggi: un rincaro alla pompa riscriveva all'indietro mesi di consuntivo già chiuso, e i confronti
 * mensili dei report perdevano significato proprio nel punto in cui servono. Lo stesso difetto che
 * [D26](../../docs/work-plan/00-decisioni-tecniche.md) ha tolto sui mezzi archiviati, in un'altra
 * forma: numeri già mostrati che cambiano da soli, senza che nessuno lo segnali.
 *
 * Funzione pura, senza React né Dexie: la usano il calcolo dei costi, l'interfaccia delle
 * impostazioni e i test, e nessuno dei tre deve aprire un database per farlo.
 */

/**
 * Il prezzo in vigore per quel carburante a quella data, in **€/litro** — o **€/kWh** per
 * `electric`.
 *
 * La regola è di tre righe e la terza è quella che va conosciuta:
 *
 * 1. **la voce più recente fra quelle che precedono la data.** È il caso normale;
 * 2. **se nessuna la precede, la voce più vecchia che si conosce.** È il caso di un viaggio più
 *    antico di tutto lo storico — e succede a tutti al primo avvio dopo questo blocco, perché la
 *    migrazione data i prezzi al giorno in cui gira. Le due alternative sono peggiori entrambe: il
 *    prezzo di **oggi** è esattamente il difetto che questa funzione esiste per togliere, e **zero**
 *    farebbe crollare in silenzio un costo già consuntivato, che è il modo in cui questa
 *    applicazione non deve sbagliare. Il prezzo più vecchio conosciuto è il più vicino nel tempo
 *    fra quelli che qualcuno ha davvero scritto;
 * 3. **nessuna voce per quel carburante: zero.** Qui lo zero è onesto — non c'è niente da cui
 *    dedurre un prezzo — e si vede subito, perché il costo del carburante sparisce dal rendiconto
 *    invece di essere plausibilmente sbagliato. Non è una situazione che l'applicazione produce da
 *    sola: un'azienda nasce con i prezzi predefiniti, e la migrazione li scrive a chi non li aveva.
 *
 * **A parità di giorno vince la voce scritta per ultima**, guardando `createdAt`. Serve perché due
 * righe con lo stesso `validFrom` possono arrivare da un file di backup, e senza un criterio
 * dichiarato il prezzo dipenderebbe dall'ordine in cui il database le restituisce — cioè
 * cambierebbe da solo. Chi corregge oggi il prezzo di oggi ha ragione sul sé stesso di stamattina.
 */
export function priceAt(prices: readonly FuelPrice[], fuelType: FuelType, date: IsoDate): number {
  return priceInForce(prices, fuelType, date)?.price ?? 0
}

/**
 * La stessa scelta di `priceAt`, ma **la voce e non solo il suo numero**: l'interfaccia deve poter
 * dire da quando vale il prezzo che sta mostrando, e un prezzo senza la sua data è la cosa che
 * questo blocco esiste per togliere.
 *
 * **`priceAt` chiama questa, e non ne ha una copia.** Sono due domande diverse — «quanto» e «da
 * quando» — con **una** risposta sola: due cicli che scelgono per conto proprio divergerebbero al
 * primo caso di parità, e a scoprirlo sarebbe chi vede una data che non spiega il costo accanto.
 *
 * Restituisce `undefined` quando quel carburante non ha nemmeno una voce — il caso 3 di `priceAt`,
 * dove non c'è nessuna data da mostrare perché non c'è nessun prezzo.
 */
export function priceInForce(
  prices: readonly FuelPrice[],
  fuelType: FuelType,
  date: IsoDate,
): FuelPrice | undefined {
  const day = isoDay(date)
  let inForce: FuelPrice | undefined
  let oldest: FuelPrice | undefined

  for (const price of prices) {
    if (price.fuelType !== fuelType) continue
    const from = isoDay(price.validFrom)

    // Il più vecchio per giorno — e **a parità di giorno vince comunque la scrittura più recente**,
    // come sul ramo qui sotto. Il criterio è uno solo: se lo fosse a metà, correggere il prezzo più
    // antico dello storico non cambierebbe niente per i viaggi che quel prezzo lo prendono dal
    // ripiego, cioè proprio per quelli a cui la correzione serviva.
    if (oldest === undefined || beats(price, from, oldest, isoDay(oldest.validFrom), 'older')) {
      oldest = price
    }

    if (from > day) continue
    if (inForce === undefined || beats(price, from, inForce, isoDay(inForce.validFrom), 'newer')) {
      inForce = price
    }
  }

  return inForce ?? oldest
}

/**
 * Se `candidate` sostituisce `current`: per giorno nella direzione chiesta, e **a parità di giorno
 * sempre per scrittura più recente**, in entrambe le direzioni.
 */
function beats(
  candidate: FuelPrice,
  candidateDay: string,
  current: FuelPrice,
  currentDay: string,
  want: 'older' | 'newer',
): boolean {
  if (candidateDay !== currentDay) {
    return want === 'older' ? candidateDay < currentDay : candidateDay > currentDay
  }
  return candidate.createdAt > current.createdAt
}

/**
 * Lo storico di un carburante, **dal più recente al più vecchio**: è l'ordine in cui si legge una
 * successione di prezzi, e il primo elemento è quello in vigore oggi.
 */
export function priceHistory(prices: readonly FuelPrice[], fuelType: FuelType): FuelPrice[] {
  return prices
    .filter((price) => price.fuelType === fuelType)
    .sort((a, b) => {
      const dayA = isoDay(a.validFrom)
      const dayB = isoDay(b.validFrom)
      if (dayA !== dayB) return dayB.localeCompare(dayA)
      return b.createdAt.localeCompare(a.createdAt)
    })
}
