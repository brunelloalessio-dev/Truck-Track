import { describe, expect, it } from 'vitest'
import { BACKUP_SCHEMA_VERSION, upgradeBackupFile } from './backupUpgrades'
import { backupFileSchema } from './backupSchema'
import backupV5 from './backup-v5.fixture.json'

/**
 * Il passo `5 → 6` del blocco 10 bis: le due tabelle del vettore.
 *
 * `backup-v5.fixture.json` è il secondo campione congelato: un file nella forma che l'esportazione
 * produceva **prima** di questo blocco — `schemaVersion: 5`, aziende con la specie, prezzi per
 * azienda, e **nessuna** delle due tabelle nuove. È il file che oggi è in circolazione. Il campione
 * v1 attraversa già tutta la catena in `backupUpgrades.test.ts`; questo esiste perché il caso più
 * probabile non è un file di gennaio, è quello esportato la settimana scorsa.
 */

function v5(): Record<string, unknown> {
  return structuredClone(backupV5) as Record<string, unknown>
}

describe('v5 → v6: le tabelle del vettore', () => {
  it('il campione v5 non ha le due tabelle, ed è il punto del campione', () => {
    const data = v5().data as Record<string, unknown>
    expect(data).not.toHaveProperty('carriers')
    expect(data).not.toHaveProperty('carrierRateCards')
  })

  it('senza il passo, la validazione lo respingerebbe', () => {
    // La prova che il passo serve: le tabelle sono chiavi obbligatorie di `backupDataSchema`.
    const notUpgraded = { ...v5(), schemaVersion: BACKUP_SCHEMA_VERSION }
    expect(backupFileSchema.safeParse(notUpgraded).success).toBe(false)
  })

  it('si apre ancora: arriva alla versione corrente e passa la validazione', () => {
    const upgraded = upgradeBackupFile(v5())
    expect((upgraded as { schemaVersion: number }).schemaVersion).toBe(BACKUP_SCHEMA_VERSION)
    expect(backupFileSchema.safeParse(upgraded).success).toBe(true)
  })

  it('maxDayHours è opzionale: il v5 non lo porta, si apre lo stesso e nessuna riga lo riceve', () => {
    const upgraded = upgradeBackupFile(v5()) as { data: { companySettings: object[] } }
    expect(upgraded.data.companySettings.length).toBeGreaterThan(0)
    for (const row of upgraded.data.companySettings) expect(row).not.toHaveProperty('maxDayHours')
    expect(backupFileSchema.safeParse(upgraded).success).toBe(true)
  })

  it('arriva con zero vettori e zero listini', () => {
    const upgraded = upgradeBackupFile(v5()) as { data: Record<string, unknown[]> }
    expect(upgraded.data.carriers).toEqual([])
    expect(upgraded.data.carrierRateCards).toEqual([])
  })

  it('il resto del file passa intatto', () => {
    const upgraded = upgradeBackupFile(v5()) as { data: Record<string, unknown> }
    const original = v5().data as Record<string, unknown>
    const { carriers: _c, carrierRateCards: _r, ...rest } = upgraded.data
    expect(rest).toEqual(original)
  })

  it('un file che le tabelle le porta già non le perde', () => {
    // Un innalzamento parziale non deve svuotare ciò che c'è: vale per i prezzi in `fromV3`, e
    // vale qui.
    const file = v5()
    const carrier = { id: 'car_1' }
    ;(file.data as Record<string, unknown>).carriers = [carrier]
    const upgraded = upgradeBackupFile(file) as { data: Record<string, unknown[]> }
    expect(upgraded.data.carriers).toEqual([carrier])
  })
})
