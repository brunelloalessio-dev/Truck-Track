import { describe, expect, it } from 'vitest'
import {
  BACKUP_SCHEMA_VERSION,
  tooNewMessage,
  upgradableVersions,
  upgradeBackupFile,
} from './backupUpgrades'
import { backupFileSchema } from './backupSchema'
import backupV1 from './backup-v1.fixture.json'

/**
 * La catena si collauda **senza database**, ed è il motivo per cui è fatta di funzioni pure: il
 * caso che deve funzionare è quello di chi ha in mano l'unica copia dei propri dati, e non è un
 * caso che si possa provare la prima volta quando capita.
 *
 * `backup-v1.fixture.json` è il campione congelato: un file nella forma che l'esportazione
 * produceva **prima** del blocco 3, con `schemaVersion: 1` e senza nessuno dei quattro campi che
 * il blocco 3 ha aperto. È il file che oggi è in circolazione, e quello che il blocco 4 dovrà
 * ancora saper leggere.
 */

/** Il campione, in una copia fresca: i casi che seguono ne alterano una copia a testa. */
function v1(): Record<string, unknown> {
  return structuredClone(backupV1) as Record<string, unknown>
}

describe('upgradeBackupFile', () => {
  it('porta il campione v1 alla versione corrente', () => {
    const upgraded = upgradeBackupFile(v1()) as { schemaVersion: number }
    expect(upgraded.schemaVersion).toBe(BACKUP_SCHEMA_VERSION)
  })

  it("e il risultato passa la validazione, che è tutto il punto dell'esercizio", () => {
    // Senza l'innalzamento questo file arriverebbe a `safeParse` così com'è. Oggi passerebbe
    // comunque — i campi del blocco 3 sono opzionali — ma dal blocco 4, con due tabelle nuove
    // fra le chiavi obbligatorie, questa riga è l'unica cosa che separa un recupero riuscito da
    // «il file non è un backup valido».
    const result = backupFileSchema.safeParse(upgradeBackupFile(v1()))
    expect(result.success).toBe(true)
  })

  it('non tocca i dati del campione: v1 → v2 non ha niente da fare, e lo dichiara', () => {
    const upgraded = upgradeBackupFile(v1()) as { data: unknown }
    expect(upgraded.data).toEqual(v1().data)
  })

  it("non inventa una priorità dove l'utente non l'ha messa", () => {
    // L'assenza del campo **è** la priorità normale: materializzarla qui scriverebbe
    // nell'archivio di qualcuno un dato che quella persona non ha mai inserito, e creerebbe la
    // seconda rappresentazione che il modello esiste per non avere.
    const upgraded = upgradeBackupFile(v1()) as { data: { stops: Record<string, unknown>[] } }
    for (const stop of upgraded.data.stops) {
      expect(stop).not.toHaveProperty('priority')
      expect(stop).not.toHaveProperty('timeWindow')
      expect(stop).not.toHaveProperty('demandPallets')
    }
  })

  it('non modifica il file ricevuto', () => {
    // È una funzione pura, e chi la chiama lo dà per scontato: `readValidatedBackup` tiene ancora
    // in mano l'oggetto appena letto da `JSON.parse`.
    const original = v1()
    const untouched = structuredClone(original)
    upgradeBackupFile(original)
    expect(original).toEqual(untouched)
  })

  it('lascia stare un file già alla versione corrente', () => {
    const current = { ...v1(), schemaVersion: BACKUP_SCHEMA_VERSION }
    expect(upgradeBackupFile(current)).toEqual(current)
  })

  it('respinge un file che viene dal futuro, dicendo che cosa fare', () => {
    const future = { ...v1(), schemaVersion: BACKUP_SCHEMA_VERSION + 1 }
    expect(() => upgradeBackupFile(future)).toThrow(tooNewMessage(BACKUP_SCHEMA_VERSION + 1))
  })

  it('lascia passare intatto ciò che non riconosce, perché il perché lo dice la validazione', () => {
    // Un rifiuto anticipato qui sostituirebbe il messaggio che indica il primo campo sbagliato
    // con uno vago. Chi ha in mano un file rotto ha bisogno di sapere *dove* è rotto.
    const opachi: unknown[] = [null, 42, 'testo', [], [v1()], {}, { app: 'truck-track' }]
    for (const payload of opachi) {
      expect(upgradeBackupFile(payload)).toEqual(payload)
    }
  })

  it('lascia passare una versione che non è un numero intero positivo', () => {
    for (const schemaVersion of ['1', 0, -3, 1.5, null, undefined]) {
      const rotto = { ...v1(), schemaVersion }
      expect(upgradeBackupFile(rotto)).toEqual(rotto)
    }
  })
})

describe('la catena non ha buchi', () => {
  it('ogni versione da 1 alla corrente ha il proprio passo', () => {
    // Un buco non è un caso da gestire con clemenza: un file di una versione conosciuta che
    // passasse oltre senza il proprio passo arriverebbe alla validazione nella forma sbagliata.
    // Questo test è la ragione per cui il blocco 4 non può aggiungere una tabella e dimenticarsi
    // della catena — la riga rossa arriva prima del rilascio.
    const attese = Array.from({ length: BACKUP_SCHEMA_VERSION - 1 }, (_, i) => i + 1)
    expect(upgradableVersions()).toEqual(attese)
  })

  it('non dichiara passi oltre la versione corrente', () => {
    for (const version of upgradableVersions()) {
      expect(version).toBeLessThan(BACKUP_SCHEMA_VERSION)
    }
  })
})
