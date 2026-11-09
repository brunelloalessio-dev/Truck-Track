import { describe, expect, it } from 'vitest'
import { buildTripStopsCsv } from './tripStopsCsv'
import { readCsv, readCsvRecords } from './csvTestHelpers'
import { fixtureInput } from './export.fixtures'

describe('buildTripStopsCsv', () => {
  const csv = buildTripStopsCsv(fixtureInput())
  const rows = readCsvRecords(csv)

  it("ha l'intestazione con le unità e una riga per tappa, comprese quelle senza giro", () => {
    expect(readCsv(csv)[0]).toEqual([
      'Viaggio',
      'Data',
      'Mezzo',
      'Targa',
      'N.',
      'Tappa',
      'Indirizzo',
      'Latitudine',
      'Longitudine',
      'Arrivo previsto',
      'Partenza prevista',
      'Finestra oraria',
      'Sosta (min)',
      'Carico (kg)',
      'Volume (m³)',
      'Bancali',
      'Note',
    ])
    // 2 + 2 tappe dei mezzi, più 2 senza giro (una mai assegnata, una rimasta su un mezzo uscito).
    expect(rows).toHaveLength(6)
  })

  it('la prima riga è la Pasticceria, con tutti i valori come li legge Excel in italiano', () => {
    expect(rows[0]).toEqual({
      Viaggio: 'Distribuzione Veneto / Nord-Est',
      Data: '2026-08-20',
      Mezzo: 'Furgone 1',
      Targa: 'GK 421 TR',
      'N.': '1',
      Tappa: "Pasticceria L'Angolo & C.",
      Indirizzo: 'Piazza dell\'Unità <1> "centro", Verona',
      Latitudine: '45,438400',
      Longitudine: '10,991600',
      'Arrivo previsto': '08:30',
      'Partenza prevista': '08:55',
      'Finestra oraria': '08:00 – 12:00',
      'Sosta (min)': '25',
      'Carico (kg)': '620',
      'Volume (m³)': '4,2',
      Bancali: '3',
      // La nota comincia per «=»: neutralizzata, e l'apostrofo si vede.
      Note: "'=SOMMA(A1:A9)",
    })
  })

  it('la posizione è nel giro del mezzo: ogni mezzo ricomincia da 1', () => {
    expect(rows.map((row) => [row.Mezzo, row['N.']])).toEqual([
      ['Furgone 1', '1'],
      ['Furgone 1', '2'],
      ['Camion 2', '1'],
      ['Camion 2', '2'],
      ['Non assegnata', ''],
      ['Non assegnata', ''],
    ])
  })

  it('un testo con «;», virgolette e a capo si rilegge identico, e la finestra di fine giornata dice 24:00', () => {
    expect(rows[1].Note).toBe('Consegna "urgente"; chiedere di Luca\nsecondo piano')
    expect(rows[1]['Finestra oraria']).toBe('14:00 – 24:00')
    expect(rows[1]['Arrivo previsto']).toBe('09:10')
    expect(rows[1]['Partenza prevista']).toBe('09:20')
  })

  it('le note che aprirebbero una formula sono tutte neutralizzate, anche «+» e «-»', () => {
    expect(rows[2].Note).toBe("'+39 0444 123456 citofono")
    expect(rows[3].Note).toBe("'- porta sul retro")
  })

  it('una tappa senza bancali ha la cella vuota, non zero', () => {
    expect(rows[1].Bancali).toBe('')
  })

  it("le tappe senza un giro non hanno numero né orari, e restano nell'elenco", () => {
    expect(rows[4]).toMatchObject({
      Tappa: 'Magazzino Nord',
      'Arrivo previsto': '',
      'Partenza prevista': '',
      'Carico (kg)': '900',
      'Volume (m³)': '6',
    })
    expect(rows[5].Tappa).toBe('Edicola Centrale')
  })

  it('gli orari del secondo mezzo vengono dalle sue tratte: 08:30, poi 09:20 dopo 20 min di sosta', () => {
    // sede → Ristorante 30 min: 08:30, sosta 20 → 08:50; → Bar 30 min: 09:20, sosta 15 → 09:35.
    expect(rows[2]['Arrivo previsto']).toBe('08:30')
    expect(rows[2]['Partenza prevista']).toBe('08:50')
    expect(rows[3]['Arrivo previsto']).toBe('09:20')
    expect(rows[3]['Partenza prevista']).toBe('09:35')
  })

  it('senza un orario di partenza gli orari sono celle vuote, non mezzanotte', () => {
    const input = fixtureInput()
    const undated = readCsvRecords(
      buildTripStopsCsv({ ...input, trip: { ...input.trip, startTimeMinutes: undefined } }),
    )
    expect(
      undated.every((row) => row['Arrivo previsto'] === '' && row['Partenza prevista'] === ''),
    ).toBe(true)
  })

  it('con un percorso non più valido gli orari non si dicono', () => {
    const input = fixtureInput()
    const part = { ...input.parts[0], stops: [...input.parts[0].stops].reverse() }
    const stale = readCsvRecords(
      buildTripStopsCsv({ ...input, parts: [part], unassignedStops: [] }),
    )
    expect(stale.map((row) => row['Arrivo previsto'])).toEqual(['', ''])
  })

  it('un giro che supera la mezzanotte scrive il giorno dopo', () => {
    const input = fixtureInput()
    const late = readCsvRecords(
      buildTripStopsCsv({ ...input, trip: { ...input.trip, startTimeMinutes: 1380 } }),
    )
    // 23:00 + 30 min = 23:30; sosta 25 → 23:55; + 15 = 00:10 del giorno dopo.
    expect(late[0]['Arrivo previsto']).toBe('23:30')
    expect(late[1]['Arrivo previsto']).toBe('00:10 (+1 g)')
  })

  it("non contiene il nome dell'autista: non serve al CSV delle tappe", () => {
    expect(csv).not.toContain('Marco Bianchi')
  })
})
