import type { MaintenanceRecurrence, MaintenanceSubjectKind } from '@/entities/maintenance'

/**
 * Dove va una scadenza dopo essere stata segnata come fatta.
 *
 * Lo Step 17 lasciava due cose da decidere scrivendo il codice, ed è qui che si decidono. Sono
 * registrate in [D32](../../../docs/work-plan/00-decisioni-tecniche.md) perché sono scelte di
 * dominio, non dettagli: cambiano la data che l'utente si ritrova in archivio.
 *
 * **1. La cadenza si conta dalla scadenza vecchia, non dal giorno in cui si chiude.**
 * Un bollo pagato con quindici giorni di ritardo scade comunque nella stessa data dell'anno dopo:
 * la cadenza descrive **il documento**, non il gesto di chi lo rinnova. Contare dalla chiusura
 * sposterebbe la ricorrenza in avanti a ogni ritardo, e nel giro di qualche anno la revisione di
 * marzo cadrebbe a settembre senza che nessuno l'abbia deciso.
 *
 * **2. Ma non si produce mai una scadenza che nasce già scaduta.** Se la somma cade ancora nel
 * passato — una revisione dimenticata da diciotto mesi, cadenza dodici — si aggiunge un'altra
 * cadenza, e un'altra, finché la data supera il giorno della chiusura. È il caso in cui la prima
 * regola da sola darebbe una risposta assurda, e vale la pena scriverlo perché è raro e sicuro.
 *
 * **3. Per le persone la data nuova non si calcola affatto.** Una patente rinnovata ha la data che
 * c'è scritta sopra, non «oggi più cinque anni»: il rinnovo può valere cinque anni o tre a seconda
 * dell'età, e la motorizzazione decide senza consultare questo codice. Il campo va **chiesto**, e
 * questa funzione lo dichiara restituendo `undefined` invece di indovinare.
 */

/** Massimo numero di cadenze da recuperare, e il perché è nel codice: vedi `advanceMonths`. */
const MAX_CATCH_UP = 600

function addMonths(iso: string, months: number): string {
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return iso
  const day = date.getUTCDate()
  date.setUTCMonth(date.getUTCMonth() + months)
  /*
   * **Il 31 gennaio più un mese non è il 3 marzo**, che è quello che `setUTCMonth` produce da solo:
   * il 31 febbraio non esiste e `Date` lo normalizza in silenzio, portandosi dietro l'errore a ogni
   * rinnovo successivo. Si torna all'ultimo giorno del mese giusto, che è ciò che chiunque intende
   * dicendo «fra un mese».
   */
  if (date.getUTCDate() !== day) date.setUTCDate(0)
  return date.toISOString().slice(0, 10)
}

/**
 * La data della prossima scadenza, contata dalla vecchia e portata oltre il giorno della chiusura.
 *
 * `notBefore` è il giorno in cui la scadenza è stata chiusa: la data prodotta è sempre successiva.
 */
export function advanceMonths(fromIso: string, months: number, notBefore: string): string {
  let next = addMonths(fromIso, months)
  let steps = 0
  // Il limite non è difensivo a vuoto: `months` arriva da un form, e uno zero — che la validazione
  // rifiuta, ma che un file di backup può contenere — farebbe girare questo ciclo per sempre.
  while (next <= notBefore.slice(0, 10) && steps < MAX_CATCH_UP) {
    next = addMonths(next, months)
    steps += 1
  }
  return next
}

export interface NextDueSuggestion {
  dueDate?: string
  dueOdometerKm?: number
}

/**
 * Che cosa proporre nel campo «prossima scadenza» quando si segna una voce come fatta.
 *
 * È un **suggerimento**: chi chiude la scadenza lo può cambiare sempre, ed è per questo che la
 * funzione non scrive niente da sola. Per le persone non propone nulla, che è la regola 3.
 *
 * Senza cadenza non propone nulla nemmeno per un mezzo, e non è la stessa cosa: lì significa che la
 * scadenza è **una volta sola** e alla chiusura si esaurisce, invece di spostarsi.
 */
export function suggestNextDue(input: {
  subjectKind: MaintenanceSubjectKind
  recurrence?: MaintenanceRecurrence
  previousDueDate?: string
  previousDueOdometerKm?: number
  /** I chilometri al momento dell'intervento, quando chi chiude li ha inseriti. */
  odometerKm?: number
  /** Il giorno in cui la scadenza è stata chiusa. */
  completedOn: string
}): NextDueSuggestion | undefined {
  const { subjectKind, recurrence, previousDueDate, previousDueOdometerKm } = input
  if (!recurrence) return undefined

  if ('km' in recurrence) {
    /*
     * La base è **l'odometro dichiarato adesso**, e non la scadenza vecchia come per le date.
     * L'asimmetria è voluta: un tagliando fatto a 212.000 km su una scadenza che diceva 210.000
     * torna fra 30.000 km da dove il mezzo è **davvero**, perché è l'usura a consumarli e l'usura
     * non recupera il ritardo. Una data invece è un adempimento, e l'adempimento ha il proprio
     * calendario. Se i chilometri non sono stati inseriti si ripiega sulla scadenza vecchia, che è
     * il solo altro numero conosciuto.
     */
    const base = input.odometerKm ?? previousDueOdometerKm
    return base === undefined ? undefined : { dueOdometerKm: base + recurrence.km }
  }

  // Regola 3: per una persona la data si chiede, non si calcola.
  if (subjectKind === 'driver') return undefined

  const base = previousDueDate ?? input.completedOn
  return { dueDate: advanceMonths(base, recurrence.months, input.completedOn) }
}
