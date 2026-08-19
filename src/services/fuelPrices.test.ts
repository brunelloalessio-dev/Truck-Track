import { describe, expect, it } from 'vitest'
import { priceAt, priceHistory, priceInForce } from './fuelPrices'
import type { FuelPrice } from '@/entities/pricing'
import type { FuelType } from '@/entities/types'

/**
 * La selezione del prezzo storico. È il cuore del blocco 5, e le tre regole di `priceAt` vanno
 * collaudate una per una: la seconda — «il prezzo più vecchio conosciuto vale anche per ciò che lo
 * precede» — non è un caso limite ma **la strada normale** subito dopo la migrazione, perché i
 * prezzi migrati nascono datati al giorno in cui la migrazione gira.
 */

function price(
  validFrom: string,
  value: number,
  fuelType: FuelType = 'diesel',
  createdAt = `${validFrom}T06:00:00.000Z`,
): FuelPrice {
  return {
    id: `fp_${validFrom}_${value}`,
    companyId: 'co_1',
    fuelType,
    price: value,
    validFrom,
    createdAt,
  }
}

describe('priceAt', () => {
  const history = [price('2026-01-01', 1.5), price('2026-04-01', 1.8), price('2026-07-01', 1.65)]

  it('prende la voce più recente fra quelle che precedono la data', () => {
    expect(priceAt(history, 'diesel', '2026-05-20')).toBe(1.8)
    expect(priceAt(history, 'diesel', '2026-02-01')).toBe(1.5)
    expect(priceAt(history, 'diesel', '2026-12-31')).toBe(1.65)
  })

  it('il giorno stesso della validità il prezzo nuovo è già in vigore', () => {
    // «Da» vuol dire «da compreso»: chi scrive che il gasolio costa 1,80 dal primo aprile intende
    // che il primo aprile costa 1,80, non 1,50.
    expect(priceAt(history, 'diesel', '2026-04-01')).toBe(1.8)
  })

  it('un viaggio più vecchio di tutto lo storico prende il prezzo più vecchio conosciuto', () => {
    // È la regola 2, ed è la risposta alla domanda «dove sta il prezzo di un viaggio che lo
    // storico non copre». Le due alternative sono peggiori: il prezzo di **oggi** è il difetto che
    // questo modulo esiste per togliere, e zero farebbe crollare in silenzio un consuntivo chiuso.
    expect(priceAt(history, 'diesel', '2025-11-30')).toBe(1.5)
  })

  it('restituisce zero quando quel carburante non ha nemmeno una voce', () => {
    expect(priceAt(history, 'petrol', '2026-05-20')).toBe(0)
    expect(priceAt([], 'diesel', '2026-05-20')).toBe(0)
  })

  it('non confonde due carburanti diversi', () => {
    const misto = [...history, price('2026-05-01', 0.9, 'lpg')]
    expect(priceAt(misto, 'lpg', '2026-06-01')).toBe(0.9)
    expect(priceAt(misto, 'diesel', '2026-06-01')).toBe(1.8)
  })

  it("confronta i giorni e non gli istanti: un prezzo salvato con l'ora vale da quel giorno", () => {
    // Senza il taglio a dieci caratteri, un prezzo con `validFrom` alle 14:32 risulterebbe
    // posteriore a un viaggio dello stesso giorno, e quel viaggio cadrebbe sul prezzo precedente
    // per una manciata di ore che nessuno ha inteso scrivere.
    const conOra = [price('2026-01-01', 1.5), price('2026-04-01T14:32:00.000Z', 1.8)]
    expect(priceAt(conOra, 'diesel', '2026-04-01')).toBe(1.8)
  })

  it('a parità di giorno vince la voce scritta per ultima', () => {
    // Due righe con lo stesso `validFrom` possono arrivare da un file di backup: senza un criterio
    // dichiarato il prezzo dipenderebbe dall'ordine in cui il database le restituisce, cioè
    // cambierebbe da solo. La correzione più recente ha ragione.
    const doppia = [
      price('2026-04-01', 1.8, 'diesel', '2026-04-01T08:00:00.000Z'),
      price('2026-04-01', 1.9, 'diesel', '2026-04-01T18:00:00.000Z'),
    ]
    expect(priceAt(doppia, 'diesel', '2026-05-01')).toBe(1.9)
    expect(priceAt([...doppia].reverse(), 'diesel', '2026-05-01')).toBe(1.9)
  })

  it('a parità di giorno vince la scrittura più recente **anche sul ripiego**', () => {
    // Il criterio è uno solo per tutti e due i rami. Se valesse solo per quello «in vigore»,
    // correggere il prezzo più antico dello storico non cambierebbe niente per i viaggi che quel
    // prezzo lo prendono dal ripiego — cioè proprio per quelli a cui la correzione serviva.
    const doppiaVecchia = [
      price('2026-01-01', 1.5, 'diesel', '2026-01-01T08:00:00.000Z'),
      price('2026-01-01', 1.6, 'diesel', '2026-01-01T18:00:00.000Z'),
      price('2026-04-01', 1.8),
    ]
    expect(priceAt(doppiaVecchia, 'diesel', '2025-06-01')).toBe(1.6)
    expect(priceAt([...doppiaVecchia].reverse(), 'diesel', '2025-06-01')).toBe(1.6)
    // E la voce mostrata dall'interfaccia è la stessa che il costo usa: le due funzioni non hanno
    // due cicli, ne hanno uno.
    expect(priceInForce(doppiaVecchia, 'diesel', '2025-06-01')?.price).toBe(1.6)
  })

  it("non dipende dall'ordine in cui le voci arrivano", () => {
    const shuffled = [history[2], history[0], history[1]]
    expect(priceAt(shuffled, 'diesel', '2026-05-20')).toBe(1.8)
    expect(priceAt(shuffled, 'diesel', '2025-01-01')).toBe(1.5)
  })
})

describe('priceHistory', () => {
  it('ordina dal più recente al più vecchio: è come si legge una successione di prezzi', () => {
    const history = [price('2026-01-01', 1.5), price('2026-07-01', 1.65), price('2026-04-01', 1.8)]
    expect(priceHistory(history, 'diesel').map((row) => row.validFrom)).toEqual([
      '2026-07-01',
      '2026-04-01',
      '2026-01-01',
    ])
  })

  it('tiene solo il carburante chiesto', () => {
    const misto = [price('2026-01-01', 1.5), price('2026-01-01', 0.9, 'lpg')]
    expect(priceHistory(misto, 'lpg')).toHaveLength(1)
  })
})

describe('priceInForce', () => {
  const history = [price('2026-01-01', 1.5), price('2026-04-01', 1.8)]

  it('restituisce la voce, non solo il numero: serve la sua data', () => {
    // L'interfaccia deve poter dire **da quando** vale il prezzo che mostra: un prezzo senza la
    // sua data è precisamente la cosa che questo blocco esiste per togliere.
    expect(priceInForce(history, 'diesel', '2026-06-01')?.validFrom).toBe('2026-04-01')
  })

  it('sulla data scoperta indica la voce più vecchia, coerentemente con priceAt', () => {
    const entry = priceInForce(history, 'diesel', '2025-06-01')
    expect(entry?.validFrom).toBe('2026-01-01')
    expect(entry?.price).toBe(priceAt(history, 'diesel', '2025-06-01'))
  })

  it('e la coerenza con priceAt vale su ogni data, non solo su quelle scelte a mano', () => {
    // `priceAt` **chiama** questa funzione, quindi la coerenza è per costruzione e non per
    // disciplina. Questo caso è ciò che se ne accorgerebbe se un giorno tornassero due cicli.
    const misto = [...history, price('2026-04-01', 1.9, 'diesel', '2026-04-01T20:00:00.000Z')]
    for (const giorno of ['2024-01-01', '2026-01-01', '2026-03-31', '2026-04-01', '2030-12-31']) {
      expect(priceInForce(misto, 'diesel', giorno)?.price).toBe(priceAt(misto, 'diesel', giorno))
    }
  })

  it("restituisce undefined quando non c'è nessuna voce da mostrare", () => {
    expect(priceInForce(history, 'cng', '2026-06-01')).toBeUndefined()
  })
})
