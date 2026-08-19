import { describe, expect, it } from 'vitest'
import { advanceMonths, suggestNextDue } from './nextDue'

/**
 * Le due regole che lo Step 17 lasciava «da decidere scrivendo il codice». Sono scelte di dominio —
 * cambiano la data che l'utente si ritrova in archivio — quindi si collaudano invece di fidarsi
 * della lettura.
 */

describe('advanceMonths', () => {
  it('conta dalla scadenza vecchia, non dal giorno della chiusura', () => {
    // Un bollo scaduto il 10 marzo e pagato il 25 torna il 10 marzo dell'anno dopo: la cadenza
    // descrive il documento, non il gesto. Contare dalla chiusura sposterebbe la ricorrenza in
    // avanti a ogni ritardo, e in qualche anno marzo diventerebbe settembre da solo.
    expect(advanceMonths('2026-03-10', 12, '2026-03-25')).toBe('2027-03-10')
  })

  it('recupera quando la scadenza vecchia è più lontana di una cadenza intera', () => {
    // Una revisione dimenticata da diciotto mesi: la prima regola da sola darebbe una data ancora
    // nel passato, cioè una scadenza appena chiusa che nasce già scaduta.
    expect(advanceMonths('2025-01-15', 12, '2026-08-19')).toBe('2027-01-15')
  })

  it('non inventa il 31 febbraio, che è ciò che `Date` fa da solo', () => {
    // `setUTCMonth` normalizza in silenzio il 31 febbraio nel 3 marzo, e l'errore si porta dietro a
    // ogni rinnovo successivo. Si torna all'ultimo giorno del mese giusto.
    expect(advanceMonths('2026-01-31', 1, '2026-01-31')).toBe('2026-02-28')
    expect(advanceMonths('2028-01-31', 1, '2028-01-31')).toBe('2028-02-29')
  })

  it('non gira per sempre su una cadenza pari a zero', () => {
    // La validazione la rifiuta, ma un file di backup può contenerla: un ciclo infinito qui
    // bloccherebbe la scheda invece di segnalare un dato sbagliato.
    expect(advanceMonths('2020-01-01', 0, '2026-08-19')).toBe('2020-01-01')
  })
})

describe('suggestNextDue', () => {
  it('propone la data seguente per una scadenza a tempo di un mezzo', () => {
    expect(
      suggestNextDue({
        subjectKind: 'vehicle',
        recurrence: { months: 12 },
        previousDueDate: '2026-03-10',
        completedOn: '2026-03-25',
      }),
    ).toEqual({ dueDate: '2027-03-10' })
  })

  it('per una persona non propone niente, e la data si chiede', () => {
    // Una patente rinnovata ha la data che c'è scritta sopra: può valere cinque anni o tre secondo
    // l'età, e la motorizzazione decide senza consultare questo codice.
    expect(
      suggestNextDue({
        subjectKind: 'driver',
        recurrence: { months: 60 },
        previousDueDate: '2026-04-30',
        completedOn: '2026-04-20',
      }),
    ).toBeUndefined()
  })

  it("conta i chilometri dall'odometro di adesso, non dalla scadenza vecchia", () => {
    // L'asimmetria con le date è voluta: l'usura non recupera il ritardo. Un tagliando fatto a
    // 212.000 su una scadenza che diceva 210.000 torna fra 30.000 km da dove il mezzo è davvero.
    expect(
      suggestNextDue({
        subjectKind: 'vehicle',
        recurrence: { km: 30_000 },
        previousDueOdometerKm: 210_000,
        odometerKm: 212_000,
        completedOn: '2026-08-19',
      }),
    ).toEqual({ dueOdometerKm: 242_000 })
  })

  it('ripiega sulla scadenza vecchia quando i chilometri non sono stati inseriti', () => {
    expect(
      suggestNextDue({
        subjectKind: 'vehicle',
        recurrence: { km: 30_000 },
        previousDueOdometerKm: 210_000,
        completedOn: '2026-08-19',
      }),
    ).toEqual({ dueOdometerKm: 240_000 })
  })

  it('senza cadenza non propone niente: la scadenza è una volta sola e si esaurisce', () => {
    expect(
      suggestNextDue({
        subjectKind: 'vehicle',
        previousDueDate: '2026-03-10',
        completedOn: '2026-03-25',
      }),
    ).toBeUndefined()
  })
})
