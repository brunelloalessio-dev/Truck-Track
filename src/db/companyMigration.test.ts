import { describe, expect, it } from 'vitest'
import { withCompanyKind } from './companyMigration'

/**
 * La migrazione del contrassegno di specie — [D23](../../docs/work-plan/00-decisioni-tecniche.md).
 *
 * Funzione pura, quindi qui non c'è niente da montare: gira **due volte** in produzione,
 * nell'`upgrade()` di Dexie e nel passo `4→5` della catena del backup, e questi casi valgono per
 * tutte e due.
 */
describe('withCompanyKind', () => {
  const row = {
    id: 'co_1',
    name: 'Brunello Logistica',
    vat: 'IT02345670248',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  }

  it("dà 'business' a una riga che non dichiara la specie", () => {
    // Non è una scelta prudenziale: prima del blocco 9 un garage personale non si poteva creare,
    // quindi non esiste in nessun archivio una riga che questo passo possa scambiare.
    expect(withCompanyKind(row)).toEqual({ ...row, kind: 'business' })
  })

  it('non riscrive una specie già dichiarata, in nessuna delle due direzioni', () => {
    // Serve alla catena del backup più che a Dexie: un file esportato da una versione nuova e
    // reimportato dopo un innalzamento parziale non deve vedersi trasformare un garage in azienda.
    const personal = { ...row, kind: 'personal' }
    expect(withCompanyKind(personal)).toBe(personal)
    const business = { ...row, kind: 'business' }
    expect(withCompanyKind(business)).toBe(business)
  })

  it('aggiunge e basta: nessun altro campo cambia', () => {
    const result = withCompanyKind(row) as Record<string, unknown>
    const { kind: _kind, ...rest } = result
    expect(rest).toEqual(row)
  })

  it('lascia passare intatto ciò che non ha la forma di una riga', () => {
    // L'ingresso non è fidato — metà dei chiamanti passa JSON che nessuno ha ancora validato — e a
    // dire perché un file non va bene resta la validazione, che sa indicare il campo.
    for (const notARow of [null, undefined, 42, 'co_1', []]) {
      expect(withCompanyKind(notARow)).toBe(notARow)
    }
  })

  it("una specie scritta male non viene creduta: diventa 'business'", () => {
    // `kind: 'garage'` non è nessuna delle due specie, e `companyKindSchema` lo respingerebbe: qui
    // si normalizza invece di lasciarlo arrivare alla validazione, che è ciò che il passo esiste
    // per evitare.
    expect(withCompanyKind({ ...row, kind: 'garage' })).toEqual({ ...row, kind: 'business' })
  })
})
