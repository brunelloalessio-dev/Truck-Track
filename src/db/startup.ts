import { db } from './db'
import { settingsRepo } from './repositories'

/**
 * L'apertura dell'archivio e le due domande che si fanno prima di mostrare qualsiasi cosa.
 *
 * Vive dentro `src/db/` perché tocca Dexie; quello che espone all'esterno non lo fa mai — così
 * `main.tsx` decide che schermata mostrare senza sapere che cosa ci sia sotto.
 */

export interface ArchiveEvents {
  /**
   * Una nostra apertura è ferma perché un'altra scheda tiene aperta la versione precedente.
   * `db.open()` non si risolve e non fallisce: **resta lì**. Senza questo avviso la pagina
   * resterebbe bianca a tempo indefinito, che è esattamente il caso che il blocco 2 bis chiude.
   */
  onBlocked: () => void
  /**
   * Un'altra scheda sta aggiornando lo schema, e per farlo ha bisogno che questa lasci la presa.
   * Dexie chiude da sé la connessione: da qui in poi questa scheda mostra dati che non può più
   * salvare, quindi l'unica cosa onesta è dirlo e chiedere di ricaricare.
   */
  onVersionChange: () => void
}

export async function openArchive(events: ArchiveEvents): Promise<void> {
  // Gli ascoltatori si aggiungono a quelli predefiniti di Dexie, non li sostituiscono: la
  // chiusura della connessione continua a farla lei, qui si aggiunge solo ciò che l'utente vede.
  db.on('blocked', events.onBlocked)
  db.on('versionchange', events.onVersionChange)
  await db.open()
}

/**
 * L'archivio non contiene nulla: né aziende, né la riga delle impostazioni.
 *
 * **Perché due condizioni e non solo le aziende.** Chi sceglie di partire da zero non ha aziende
 * e non ne vuole: se la domanda fosse solo «ci sono aziende?», la scelta gli verrebbe riproposta
 * a ogni apertura. La riga delle impostazioni è la traccia che la scelta è stata fatta.
 *
 * **Perché la traccia sta qui dentro e non in `localStorage`.** Lo sfratto del browser prende
 * l'origine intera ([D27](../../docs/work-plan/00-decisioni-tecniche.md)): una sentinella scritta
 * fuori dall'archivio sopravvivrebbe alla perdita e la **nasconderebbe**, che è il difetto per cui
 * questo blocco esiste. Dentro l'archivio, invece, sparisce insieme ai dati — ed è ciò che rende
 * uno sfratto visibile.
 */
export async function isArchiveEmpty(): Promise<boolean> {
  const [companies, settings] = await Promise.all([db.companies.count(), db.settings.get('global')])
  return companies === 0 && settings === undefined
}

/**
 * Registra che il primo avvio è stato affrontato, scrivendo la riga delle impostazioni.
 *
 * Serve a chi sceglie «parti da zero»: senza aziende e senza questa riga, l'archivio resterebbe
 * indistinguibile da uno mai usato. Le altre due strade — dati dimostrativi e importazione — la
 * riga la scrivono già per conto proprio.
 */
export async function markArchiveInitialized(): Promise<void> {
  await settingsRepo.update({})
}
