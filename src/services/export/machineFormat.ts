/**
 * La serializzazione **per macchine**: coordinate e istanti nei file che un altro programma legge.
 *
 * Non è formattazione, ed è il motivo per cui non passa da `src/lib/format.ts`: quella rende i
 * numeri leggibili a una persona, in italiano — virgola decimale, punto delle migliaia. XML e JSON
 * vogliono invece il punto decimale e nessun raggruppamento, **qualunque sia la lingua di chi legge**,
 * o il navigatore interpreta `45,5455` come due numeri.
 */

/**
 * Sei decimali di grado sono circa 11 centimetri: più di quanto un itinerario su strada sappia, e
 * più di quanto OpenRouteService restituisca (polilinea a cinque decimali). Si tronca qui per non
 * scrivere in un file di tappe la rappresentazione binaria di un numero come `45.54550000000001`.
 */
const COORDINATE_DECIMALS = 6

/**
 * Un grado come numero, arrotondato — per il JSON, dove il numero resta un numero.
 *
 * **Un valore non finito solleva**, come `utcInstant` per un istante: `lat="NaN"` invaliderebbe
 * l'intero file agli occhi di un navigatore, e il modello e lo schema lo escludono già — qui è la
 * rete per chi costruisce un input a mano.
 */
export function roundCoordinate(degrees: number): number {
  if (!Number.isFinite(degrees))
    throw new Error(`Coordinata non valida per l'esportazione: ${degrees}.`)
  const rounded = Number(degrees.toFixed(COORDINATE_DECIMALS))
  // `-0` si serializza come `0`, ma resta una stringa diversa da evitare nei confronti dei test.
  return rounded === 0 ? 0 : rounded
}

/** Un grado come testo, per XML: punto decimale, senza zeri in coda, mai in notazione esponenziale. */
export function coordinateText(degrees: number): string {
  return String(roundCoordinate(degrees))
}

/**
 * Un istante in ISO 8601 **UTC** (`2026-11-09T10:15:00.000Z`).
 *
 * Normalizza qualunque offset di ingresso: GPX vuole `xsd:dateTime`, e un istante scritto con
 * `+01:00` sarebbe valido ma diverso da tutti gli altri nel file. Un valore che non è una data si
 * rifiuta con un errore, non si scrive come `Invalid Date`.
 */
export function utcInstant(iso: string): string {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) throw new Error(`Istante non valido per l'esportazione: «${iso}».`)
  return new Date(time).toISOString()
}
