import { describe, expect, it } from 'vitest'
import { fuelTypesInUse, type Fuelled } from './fuelTypesInUse'

/**
 * La distinzione fra ciò che un mezzo **compra** e come si **muove** è la ragione per cui questa
 * funzione non è un `new Set(...map(fuelType))`, e i due casi ibridi sono l'unico modo di
 * verificarlo: si comportano in modo opposto pur chiamandosi quasi allo stesso modo.
 */
function vehicle(fuelType: Fuelled['fuelType'], powertrain: Fuelled['powertrain']): Fuelled {
  return { fuelType, powertrain }
}

describe('fuelTypesInUse', () => {
  it('su una flotta vuota non chiede nessun prezzo', () => {
    expect(fuelTypesInUse([])).toEqual([])
  })

  it('prende il carburante di un termico e basta', () => {
    expect(fuelTypesInUse([vehicle('petrol', 'combustion')])).toEqual(['petrol'])
  })

  it('un plug-in porta dentro anche la corrente', () => {
    // Due fonti vere: si parte a corrente e oltre l'autonomia si brucia gasolio. Chi guarda solo
    // `fuelType` non chiederebbe mai il prezzo del kWh a chi lo paga ogni notte.
    expect(fuelTypesInUse([vehicle('diesel', 'plugin_hybrid')])).toEqual(['diesel', 'electric'])
  })

  it('un ibrido non plug-in non aggiunge la corrente', () => {
    // Non si ricarica dalla rete: la sua energia elettrica viene tutta dal carburante che ha già
    // dichiarato, e un prezzo del kWh qui sarebbe un numero che non entra in nessun conto.
    expect(fuelTypesInUse([vehicle('petrol', 'hybrid')])).toEqual(['petrol'])
  })

  it('un elettrico puro chiede la sola corrente', () => {
    expect(fuelTypesInUse([vehicle('electric', 'electric')])).toEqual(['electric'])
  })

  it('non ripete un carburante condiviso da più mezzi', () => {
    expect(
      fuelTypesInUse([
        vehicle('diesel', 'combustion'),
        vehicle('diesel', 'combustion'),
        vehicle('lpg', 'combustion'),
      ]),
    ).toEqual(['diesel', 'lpg'])
  })

  it('segue l’ordine dei carburanti, non quello dei mezzi', () => {
    // Altrimenti la schermata cambierebbe disposizione a ogni mezzo aggiunto.
    expect(fuelTypesInUse([vehicle('cng', 'combustion'), vehicle('diesel', 'combustion')])).toEqual(
      ['diesel', 'cng'],
    )
  })
})
