import type { SetupProgress } from '@/app/data'

/**
 * Che cosa può mancare perché si possa pianificare, e **le parole con cui lo si dice**.
 *
 * **Le parole sono quelle del riquadro «cosa manca» del cruscotto** (`SetupChecklist`), non
 * riscritte: [D40](../../../docs/work-plan/00-decisioni-tecniche.md) chiude il debito dei pulsanti
 * spenti «con la stessa frase in un posto solo», e due formulazioni dello stesso fatto divergono al
 * primo ripensamento. Questo file ne è il posto; il cruscotto ha ancora le proprie copie, e
 * `setupGapsParity.test.tsx` rende il riquadro e **rompe** se le due smettono di coincidere.
 * Le forme `done` le legge solo il cruscotto: stanno qui perché la tabella è una, e il test le
 * copre tutte e tre.
 *
 * **Puro apposta**: importa solo il *tipo* dell'avanzamento. `setupComplete` sta in un modulo che
 * carica Dexie, e questa è una tabella di frasi e tre booleane.
 */
export type SetupGap = 'company' | 'depot' | 'vehicle'

export interface SetupGapWords {
  gap: SetupGap
  /** Come si dice quando c'è: l'elenco del cruscotto lo barra. */
  done: string
  /** Come si dice quando manca: è la riga che spiega un pulsante spento. */
  missing: string
}

/** Nell'ordine in cui il percorso guidato le chiede. */
export const SETUP_GAP_WORDS: readonly SetupGapWords[] = [
  { gap: 'company', done: 'Un titolare', missing: 'Un’azienda o il tuo garage' },
  { gap: 'depot', done: 'Un punto di partenza', missing: 'La sede da cui partono i viaggi' },
  { gap: 'vehicle', done: 'Un mezzo', missing: 'Almeno un mezzo in flotta' },
]

/** Il titolo del riquadro, uguale a quello del cruscotto. */
export const SETUP_GAPS_TITLE = 'Manca ancora qualcosa per pianificare'

/** Le due etichette del pulsante che porta al percorso: chi non ha niente comincia, chi ha già un titolare riprende. */
export const SETUP_ACTION_START = 'Comincia'
export const SETUP_ACTION_RESUME = 'Riprendi da dove eri'

/** `progress` dice se la cosa **c'è**; qui si chiede se **manca**. */
function isMissing(progress: SetupProgress, gap: SetupGap): boolean {
  if (gap === 'company') return !progress.hasCompany
  if (gap === 'depot') return !progress.hasDepot
  return !progress.hasVehicle
}

/**
 * Fra le cose che **questo** pulsante pretende, quelle che mancano davvero, con le loro parole.
 *
 * Non si elencano tutte e tre sempre: «Nuovo viaggio» senza titolare si spegne per il titolare, e
 * dire «ti manca anche un mezzo» sposterebbe l'attenzione su una cosa che non lo blocca — il
 * viaggio nasce anche «da assegnare più avanti».
 */
export function missingGaps(progress: SetupProgress, needs: readonly SetupGap[]): SetupGapWords[] {
  return SETUP_GAP_WORDS.filter(
    (words) => needs.includes(words.gap) && isMissing(progress, words.gap),
  )
}

/** Chi non ha ancora un titolare comincia; chi l'ha già riprende da dove aveva lasciato. */
export function setupActionLabel(progress: SetupProgress): string {
  return progress.hasCompany ? SETUP_ACTION_RESUME : SETUP_ACTION_START
}

/**
 * Le due prop di un pulsante spento **perché manca qualcosa**, insieme.
 *
 * Spento e spiegato nascono da qui e non si separano: un `disabled` scritto a mano è esattamente
 * come sono nati i nove pulsanti muti del debito 8. L'`aria-describedby` punta alla riga che
 * `SetupGapNote` disegna con lo stesso `id`.
 *
 * **Che cosa fa e che cosa no.** Un pulsante spento non prende il focus, quindi da tastiera non lo
 * si raggiunge e il collegamento non viene letto al Tab: lo incontra il cursore virtuale di un
 * lettore di schermo, e su un telefono non serve a nulla. Ciò che spiega davvero è la riga
 * **visibile** — e il suo pulsante, che da tastiera si raggiunge subito dopo l'intestazione.
 */
export function gatedBySetup(
  missing: boolean,
  noteId: string,
): { disabled: boolean; 'aria-describedby': string | undefined } {
  return { disabled: missing, 'aria-describedby': missing ? noteId : undefined }
}
