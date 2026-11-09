import { describe, expect, it } from 'vitest'
import { exportWarnings } from './exportWarnings'
import { fixtureInput } from './export.fixtures'

describe('exportWarnings', () => {
  it("sul viaggio di prova segnala la stima in linea d'aria e le due tappe senza un giro, nient'altro", () => {
    expect(exportWarnings(fixtureInput())).toEqual([
      "Il percorso di «Camion 2» è una stima in linea d'aria, non una strada vera: la traccia è fatta di segmenti dritti fra le tappe.",
      "2 tappe non sono assegnate a nessun mezzo: compaiono nell'elenco ma non in un giro.",
    ])
  })

  it('un viaggio con strada vera, tutte le tappe assegnate e gli orari calcolabili non ha avvisi', () => {
    const input = fixtureInput()
    const clean = { ...input, parts: [input.parts[0]], unassignedStops: [] }
    expect(exportWarnings(clean)).toEqual([])
  })

  it('dice che la traccia non è stata esportata quando le tappe sono cambiate dopo il calcolo', () => {
    const input = fixtureInput()
    const stale = {
      ...input,
      parts: [{ ...input.parts[0], stops: [...input.parts[0].stops].reverse() }],
    }
    expect(exportWarnings({ ...stale, unassignedStops: [] })).toEqual([
      "Il percorso di «Furgone 1» non è aggiornato rispetto alle tappe, modificate dopo l'ultimo calcolo: la traccia non è stata esportata.",
    ])
  })

  it('dice che il percorso manca, e non ripete altro per quel mezzo', () => {
    const input = fixtureInput()
    const missing = {
      ...input,
      parts: [{ ...input.parts[0], route: undefined }],
      unassignedStops: [],
    }
    expect(exportWarnings(missing)).toEqual([
      'Il percorso di «Furgone 1» non è stato calcolato: si esportano le tappe senza traccia.',
    ])
  })

  it('un mezzo senza tappe non ha nulla da avvisare', () => {
    const input = fixtureInput()
    const idle = {
      ...input,
      parts: [{ ...input.parts[0], stops: [], route: undefined }],
      unassignedStops: [],
    }
    expect(exportWarnings(idle)).toEqual([])
  })

  it("avvisa che mancano le tratte quando c'è una partenza ma il percorso è anteriore alle tratte", () => {
    const input = fixtureInput()
    const part = { ...input.parts[0], route: { ...input.parts[0].route!, legs: undefined } }
    expect(exportWarnings({ ...input, parts: [part], unassignedStops: [] })).toEqual([
      'Le tratte di «Furgone 1» mancano o non corrispondono alle tappe: gli orari previsti non sono stati calcolati.',
    ])
  })

  it('avvisa della sede mancante e della partenza non dichiarata', () => {
    const input = fixtureInput()
    const bare = {
      ...input,
      depot: undefined,
      trip: { ...input.trip, startTimeMinutes: undefined },
      parts: [input.parts[0]],
      unassignedStops: [],
    }
    expect(exportWarnings(bare)).toEqual([
      'Manca la sede di partenza: i percorsi non hanno un punto di partenza dichiarato.',
      'Il viaggio non ha un orario di partenza: gli orari previsti non sono stati calcolati.',
    ])
  })

  it('al singolare per una tappa sola', () => {
    const input = fixtureInput()
    const one = { ...input, parts: [input.parts[0]], unassignedStops: [input.unassignedStops[0]] }
    expect(exportWarnings(one)).toEqual([
      "1 tappa non è assegnata a nessun mezzo: compare nell'elenco ma non in un giro.",
    ])
  })
})

describe('exportWarnings — la sede di ripiego', () => {
  it('avvisa quando il pianificatore mostrava una sede diversa da quella del viaggio', () => {
    // `useTripPlanner` ripiega sulla prima sede se quella del viaggio non si trova: senza un avviso
    // un file chiamerebbe «Sede» la sede sbagliata, come se fosse quella giusta.
    const input = fixtureInput()
    const fallback = { ...input, depot: { ...input.depot!, id: 'dep_altra', name: 'Sede Padova' } }
    const clean = { ...fallback, parts: [fallback.parts[0]], unassignedStops: [] }
    expect(exportWarnings(clean)).toEqual([
      'La sede del viaggio non è disponibile: i percorsi partono da «Sede Padova», che non è la sede indicata dal viaggio.',
    ])
  })
})
