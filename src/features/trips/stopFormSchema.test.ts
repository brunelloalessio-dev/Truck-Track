import { describe, expect, it } from 'vitest'
import { stopDraftSchema, stopPatchFromDraft, toStopDraft, type StopDraft } from './stopFormSchema'
import { sampleStop } from '@/entities/schemas.fixtures'
import type { Stop } from '@/entities/types'

/**
 * Il dettaglio tappa è il primo chiamante di `stopRepo.update` di tutto il progetto, e la parte
 * che si può sbagliare in silenzio è questa: un campo svuotato che torna zero invece di sparire,
 * una priorità normale scritta in archivio, una finestra oraria tolta dal dialogo che resta lì.
 */

function draft(patch: Partial<StopDraft> = {}): StopDraft {
  return {
    demandKg: 620,
    demandM3: 4.2,
    demandPallets: null,
    serviceMinutes: 25,
    windowFrom: '',
    windowTo: '',
    priority: 'normal',
    requiredTypeId: '',
    notes: '',
    ...patch,
  }
}

describe('toStopDraft', () => {
  it('presenta una tappa nuda con i campi vuoti e la priorità normale', () => {
    expect(toStopDraft(sampleStop())).toEqual(draft())
  })

  it('legge la finestra oraria come due orari', () => {
    const stop: Stop = { ...sampleStop(), timeWindow: { fromMinutes: 480, toMinutes: 750 } }
    expect(toStopDraft(stop)).toMatchObject({ windowFrom: '08:00', windowTo: '12:30' })
  })

  it('mostra «normale» quando la priorità è assente, perché è quello che significa', () => {
    expect(toStopDraft(sampleStop()).priority).toBe('normal')
    expect(toStopDraft({ ...sampleStop(), priority: 'high' }).priority).toBe('high')
  })

  it('distingue zero bancali dal non averli dichiarati', () => {
    expect(toStopDraft({ ...sampleStop(), demandPallets: 0 }).demandPallets).toBe(0)
    expect(toStopDraft(sampleStop()).demandPallets).toBeNull()
  })
})

describe('stopPatchFromDraft', () => {
  it('cancella con `undefined` esplicito invece di omettere la chiave', () => {
    // È la differenza fra togliere davvero un valore e lasciarlo in archivio: `Table.update` di
    // Dexie scorre le chiavi dell'oggetto ricevuto, e una chiave assente non è un'istruzione.
    const patch = stopPatchFromDraft(draft())
    for (const key of ['demandPallets', 'timeWindow', 'priority', 'requiredTypeId', 'notes']) {
      expect(Object.keys(patch)).toContain(key)
      expect(patch[key as keyof typeof patch]).toBeUndefined()
    }
  })

  it('non scrive la priorità normale in archivio', () => {
    expect(stopPatchFromDraft(draft({ priority: 'normal' })).priority).toBeUndefined()
    expect(stopPatchFromDraft(draft({ priority: 'low' })).priority).toBe('low')
    expect(stopPatchFromDraft(draft({ priority: 'high' })).priority).toBe('high')
  })

  it('converte la finestra in minuti dalla mezzanotte', () => {
    const patch = stopPatchFromDraft(draft({ windowFrom: '08:00', windowTo: '12:30' }))
    expect(patch.timeWindow).toEqual({ fromMinutes: 480, toMinutes: 750 })
  })

  it('non scrive una finestra a metà', () => {
    // Lo schema la respinge prima, ma la conversione non ci si appoggia: è pura, ed è chiamata
    // anche dai test. Una finestra con un estremo solo non è un vincolo che qualcuno possa
    // applicare.
    expect(stopPatchFromDraft(draft({ windowFrom: '08:00' })).timeWindow).toBeUndefined()
    expect(stopPatchFromDraft(draft({ windowTo: '12:30' })).timeWindow).toBeUndefined()
  })

  it('tiene zero bancali e cancella i bancali non dichiarati', () => {
    expect(stopPatchFromDraft(draft({ demandPallets: 0 })).demandPallets).toBe(0)
    expect(stopPatchFromDraft(draft({ demandPallets: null })).demandPallets).toBeUndefined()
  })

  it('non salva note fatte di soli spazi', () => {
    expect(stopPatchFromDraft(draft({ notes: '   ' })).notes).toBeUndefined()
    expect(stopPatchFromDraft(draft({ notes: '  cortile interno ' })).notes).toBe('cortile interno')
  })

  it('e riporta la tappa esattamente com’era, andata e ritorno', () => {
    const stop: Stop = {
      ...sampleStop(),
      demandPallets: 6,
      timeWindow: { fromMinutes: 480, toMinutes: 720 },
      priority: 'high',
      requiredTypeId: 'refrigerated',
      notes: 'Scarico dal cortile interno',
    }
    expect(stopPatchFromDraft(toStopDraft(stop))).toEqual({
      demandKg: stop.demandKg,
      demandM3: stop.demandM3,
      demandPallets: 6,
      serviceMinutes: stop.serviceMinutes,
      timeWindow: { fromMinutes: 480, toMinutes: 720 },
      priority: 'high',
      requiredTypeId: 'refrigerated',
      notes: 'Scarico dal cortile interno',
    })
  })
})

describe('stopDraftSchema', () => {
  it('accetta una bozza vuota di tutto ciò che è facoltativo', () => {
    expect(stopDraftSchema.safeParse(draft()).success).toBe(true)
  })

  it('accetta una finestra completa e ne rifiuta una rovesciata', () => {
    expect(
      stopDraftSchema.safeParse(draft({ windowFrom: '08:00', windowTo: '12:00' })).success,
    ).toBe(true)
    const rovesciata = stopDraftSchema.safeParse(draft({ windowFrom: '12:00', windowTo: '08:00' }))
    expect(rovesciata.success).toBe(false)
    if (!rovesciata.success) {
      expect(rovesciata.error.issues[0].path).toEqual(['windowTo'])
    }
  })

  it('segnala il campo mancante quando la finestra è a metà, non un campo a caso', () => {
    // Il percorso conta: il messaggio compare sotto il campo che lo riguarda, e un percorso
    // sbagliato lo renderebbe invisibile.
    const senzaFine = stopDraftSchema.safeParse(draft({ windowFrom: '08:00' }))
    expect(senzaFine.success).toBe(false)
    if (!senzaFine.success) expect(senzaFine.error.issues[0].path).toEqual(['windowTo'])

    const senzaInizio = stopDraftSchema.safeParse(draft({ windowTo: '12:00' }))
    expect(senzaInizio.success).toBe(false)
    if (!senzaInizio.success) expect(senzaInizio.error.issues[0].path).toEqual(['windowFrom'])
  })

  it('accetta una finestra di ampiezza zero, che è un appuntamento', () => {
    // Scelta dichiarata, non svista: «alle 8 in punto» esiste, e lo Step 07 tratta le finestre
    // come vincoli morbidi con penalità — quindi degrada in «il più vicino possibile alle 8»
    // invece di rendere la tappa impossibile. Il perché per esteso sta su `timeWindowSchema`.
    const risultato = stopDraftSchema.safeParse(draft({ windowFrom: '08:00', windowTo: '08:00' }))
    expect(risultato.success).toBe(true)
    expect(
      stopPatchFromDraft(draft({ windowFrom: '08:00', windowTo: '08:00' })).timeWindow,
    ).toEqual({ fromMinutes: 480, toMinutes: 480 })
  })

  it('rifiuta un orario che non esiste', () => {
    expect(
      stopDraftSchema.safeParse(draft({ windowFrom: '25:00', windowTo: '26:00' })).success,
    ).toBe(false)
  })

  it('rifiuta un campo di carico svuotato invece di leggerlo come zero', () => {
    expect(stopDraftSchema.safeParse(draft({ demandKg: Number.NaN })).success).toBe(false)
    expect(stopDraftSchema.safeParse(draft({ serviceMinutes: Number.NaN })).success).toBe(false)
  })

  it('rifiuta i valori che non descrivono un carico', () => {
    expect(stopDraftSchema.safeParse(draft({ demandKg: -1 })).success).toBe(false)
    expect(stopDraftSchema.safeParse(draft({ demandM3: -0.5 })).success).toBe(false)
    expect(stopDraftSchema.safeParse(draft({ demandPallets: 2.5 })).success).toBe(false)
    expect(stopDraftSchema.safeParse(draft({ demandPallets: -3 })).success).toBe(false)
  })

  it('accetta «nessuna tipologia richiesta» come stringa vuota', () => {
    expect(stopDraftSchema.safeParse(draft({ requiredTypeId: '' })).success).toBe(true)
    expect(stopDraftSchema.safeParse(draft({ requiredTypeId: 'semi' })).success).toBe(true)
    expect(
      stopDraftSchema.safeParse(draft({ requiredTypeId: 'monopattino' as never })).success,
    ).toBe(false)
  })
})
