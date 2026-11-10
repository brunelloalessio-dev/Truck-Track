import { encode } from 'uqr'

/**
 * Il codice QR di un collegamento, come **dati**: una funzione pura, senza React e senza DOM, che
 * restituisce il disegno come un solo tracciato SVG. Chi lo mostra è `QrCode.tsx`.
 *
 * **Nessuna rete e nessun colore**: la libreria (`uqr`) calcola la matrice dei moduli in locale, e
 * il tracciato non dichiara un colore — lo prende dal contenitore (`currentColor`).
 *
 * **Correzione d'errore media (M)**: tollera circa il 15% di moduli illeggibili, un taglio sulla
 * stampa o un riflesso sullo schermo, senza gonfiare il disegno come farebbero i livelli Q e H. Un
 * collegamento Google Maps da 9 tappe sta in una versione bassa, leggibile a un palmo di distanza.
 *
 * Un testo troppo lungo per la versione 40 fa lanciare un errore alla libreria: lo mostra chi
 * chiama, con `showError`, perché è un caso di dati e non di programma.
 */

/** La zona di quiete attorno al disegno, in moduli: quattro è il minimo della specifica. */
export const QR_QUIET_ZONE = 4

export interface QrDrawing {
  /** Il lato del quadrato di moduli, senza la zona di quiete. */
  modules: number
  /** Il lato del disegno **con** la zona di quiete: la misura del `viewBox`. */
  size: number
  /** Il tracciato SVG dei soli moduli scuri, in unità di modulo, già spostato dalla zona di quiete. */
  path: string
}

/** La matrice dei moduli, `true` per un modulo scuro. */
export function qrMatrix(text: string): boolean[][] {
  return encode(text, { ecc: 'M', border: 0 }).data
}

/**
 * Un solo `path`: ogni serie orizzontale di moduli scuri è un rettangolo (`M x y h n v 1 h -n z`).
 * Meno elementi di un `rect` per modulo, e il disegno non ha cuciture fra moduli vicini.
 */
export function qrDrawing(text: string): QrDrawing {
  const matrix = qrMatrix(text)
  const modules = matrix.length
  const commands: string[] = []
  matrix.forEach((row, y) => {
    let x = 0
    while (x < modules) {
      if (!row[x]) {
        x += 1
        continue
      }
      const start = x
      while (x < modules && row[x]) x += 1
      commands.push(`M${start + QR_QUIET_ZONE} ${y + QR_QUIET_ZONE}h${x - start}v1h${start - x}z`)
    }
  })
  return { modules, size: modules + 2 * QR_QUIET_ZONE, path: commands.join('') }
}
