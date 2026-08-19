/**
 * L'innalzamento di un file di backup vecchio alla forma che l'applicazione sa leggere oggi.
 *
 * **Perché esiste, e perché prima della validazione.** `backupDataSchema` è uno `z.object` con le
 * tabelle come chiavi **obbligatorie**: nel momento in cui una tabella nuova vi entra, ogni file
 * esportato prima di quel giorno fallisce `safeParse` e l'applicazione risponde «il file non è un
 * backup valido». Non è una previsione: è la conseguenza meccanica dello schema, e il backup è
 * l'unica rete di sicurezza che questo progetto abbia. L'innalzamento deve quindi girare
 * sull'oggetto JSON **prima** che qualcuno lo validi, o il file viene respinto prima di poter
 * essere recuperato.
 *
 * **Non è un motore di migrazione.** Sono funzioni pure su un oggetto JSON, un passo per versione,
 * applicate in ordine. Nessun database, nessuna transazione, niente da annullare — ed è per questo
 * che si collauda per intero senza aprire un archivio.
 *
 * **La versione del FILE non è la versione di Dexie**, e i due numeri divergono già oggi. Dexie
 * versiona gli **indici** di questo browser: una riga che guadagna un campo non indicizzato non
 * gli dà niente da fare, e dichiarare una `version(2)` per nulla farebbe partire una transazione
 * di cambio versione in ogni browser esistente — che gli ascoltatori `blocked` e `versionchange`
 * del blocco 2 bis renderebbero pure visibile. Questo numero versiona invece la **forma del
 * file**, cioè ciò che un lettore deve sapere per interpretarlo, e cambia quando quella forma
 * cambia. Il perché per esteso sta in [D31](../../docs/work-plan/00-decisioni-tecniche.md): è
 * esattamente il genere di divergenza che un lettore futuro «allinea» credendo di correggere un
 * difetto.
 */

/**
 * La forma del file che l'esportazione produce **oggi**.
 *
 * Viveva in `db.ts` e si chiamava `SCHEMA_VERSION`. Si è spostata qui per due motivi: il nome
 * diceva «lo schema» quando ne versiona uno solo dei due, e stava in un modulo che importa Dexie —
 * mentre tutto il percorso di validazione di un backup deve poter girare senza database, che è la
 * ragione dichiarata per cui `backupSchema.ts` non lo conosce.
 */
export const BACKUP_SCHEMA_VERSION = 2

/** Un passo della catena: riceve il file nella versione di partenza, lo restituisce in quella dopo. */
type BackupUpgrade = (file: Record<string, unknown>) => Record<string, unknown>

/**
 * I passi, indicizzati per la versione **da cui** partono.
 *
 * Un buco in questa tabella è un difetto, non un caso da gestire con clemenza: un file di una
 * versione conosciuta che passasse oltre senza il proprio passo arriverebbe alla validazione nella
 * forma sbagliata e verrebbe respinto con il messaggio generico, cioè con l'unico messaggio che
 * non aiuta nessuno. Il test qui accanto verifica che ogni versione da 1 in poi abbia il suo.
 */
const UPGRADES: Readonly<Record<number, BackupUpgrade>> = {
  1: fromV1,
}

/**
 * v1 → v2: **non c'è niente da fare**, ed è dichiarato invece che sottinteso.
 *
 * La versione 2 è quella in cui `Stop` ha guadagnato `demandPallets`, `timeWindow` e `priority`, e
 * `Vehicle` ha guadagnato `capacityPallets`. Tutti e quattro sono **opzionali**: un file v1 è già
 * un file v2 valido, e inventare qui un valore predefinito significherebbe scrivere nell'archivio
 * di qualcuno un dato che quella persona non ha mai inserito — per la priorità, per giunta, un
 * valore che il modello rappresenta proprio con l'assenza del campo.
 *
 * **Il passo esiste comunque, ed è il punto.** Senza, la catena non saprebbe distinguere «versione
 * conosciuta e già a posto» da «versione di cui non so nulla», e il primo passo vero della storia
 * del progetto verrebbe scritto dal blocco 4 nel momento in cui serve davvero — cioè quando un
 * errore non si può più collaudare a freddo. Qui invece la catena gira su un file vero da oggi.
 */
function fromV1(file: Record<string, unknown>): Record<string, unknown> {
  return file
}

/**
 * Il messaggio per un file prodotto da una versione dell'applicazione più recente di questa.
 *
 * Viveva in `importAll`, che però lo diceva **dopo** la validazione. Qui lo dice prima, perché è
 * l'unico punto in cui si guarda la versione, e perché un file dal futuro non è un file corrotto:
 * dirgli «non è un backup valido» manderebbe a cercare un guasto dove c'è solo un aggiornamento
 * mancante.
 */
export function tooNewMessage(version: number): string {
  return `Il backup usa lo schema ${version}, questa versione arriva alla ${BACKUP_SCHEMA_VERSION}. Aggiorna l'applicazione.`
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Porta un file di backup alla versione corrente, e lo restituisce senza toccare l'originale.
 *
 * **Riceve `unknown` e ne restituisce uno**, perché gira prima della validazione: a questo punto
 * nessuno ha ancora garantito che l'oggetto sia un backup. Ciò che non riconosce lo lascia passare
 * **intatto**, e non è indulgenza: è la validazione che deve dire perché un file non va bene, e lo
 * dice indicando il primo campo che non torna. Un rifiuto anticipato qui sostituirebbe quel
 * messaggio preciso con uno vago.
 *
 * Solleva in due soli casi, entrambi con qualcosa di utile da dire: un file che viene dal futuro,
 * e un buco nella catena.
 */
export function upgradeBackupFile(parsed: unknown): unknown {
  if (!isPlainObject(parsed)) return parsed

  const version = parsed.schemaVersion
  // Non un numero, o un numero assurdo: lo dirà la validazione, che sa indicare dove.
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) return parsed
  if (version > BACKUP_SCHEMA_VERSION) throw new Error(tooNewMessage(version))

  let current = parsed
  for (let from = version; from < BACKUP_SCHEMA_VERSION; from++) {
    const step = UPGRADES[from]
    if (!step) {
      throw new Error(
        `Manca il passo di innalzamento dalla versione ${from} alla ${from + 1}: questo backup non si può leggere.`,
      )
    }
    // La versione la stampa la catena e non il passo: così un passo si occupa dei dati soltanto,
    // e non può dimenticarsi di dichiarare a quale versione ha portato il file.
    current = { ...step(current), schemaVersion: from + 1 }
  }
  return current
}

/** Le versioni che hanno un passo dichiarato. Esiste per il test dei buchi, e per null'altro. */
export function upgradableVersions(): number[] {
  return Object.keys(UPGRADES)
    .map(Number)
    .sort((a, b) => a - b)
}
