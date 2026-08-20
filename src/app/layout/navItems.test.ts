import { describe, expect, it } from 'vitest'
import { navItemsFor } from './navItems'

/**
 * `navItemsFor` è pura, quindi si verifica senza montare niente — ed è il motivo per cui la scelta
 * delle voci è uscita da `SidebarNav` invece di restare un ternario dentro il JSX.
 *
 * Il test che conta davvero è l'ultimo: **cambia il nome, non la funzionalità**. Un elenco
 * personale scritto a mano prima o poi avrebbe portato un percorso diverso, e un percorso diverso è
 * una pagina che non si apre — un difetto muto, perché la voce nel menu resta al suo posto.
 */
describe('navItemsFor', () => {
  it("l'azienda ha le otto voci di sempre", () => {
    const items = navItemsFor('business')
    expect(items).toHaveLength(8)
    expect(items.map((item) => item.label)).toEqual([
      'Cruscotto',
      'Flotta',
      'Viaggi',
      'Manutenzioni',
      'Autisti',
      'Sedi',
      'Luoghi',
      'Report',
    ])
  })

  it('il garage ne ha sette e non contiene gli autisti', () => {
    const items = navItemsFor('personal')
    expect(items).toHaveLength(7)
    expect(items.map((item) => item.to)).not.toContain('/drivers')
  })

  it('le etichette del garage parlano di possesso', () => {
    const labels = Object.fromEntries(navItemsFor('personal').map((item) => [item.to, item.label]))
    expect(labels).toEqual({
      '/': 'Cruscotto',
      '/fleet': 'I tuoi mezzi',
      '/trips': 'I tuoi viaggi',
      '/maintenance': 'Manutenzioni',
      '/depots': 'Punti di partenza',
      '/places': 'Luoghi preferiti',
      '/reports': 'Report',
    })
  })

  it('i percorsi sono identici fra le due specie, tolti gli autisti', () => {
    const business = navItemsFor('business')
      .map((item) => item.to)
      .filter((to) => to !== '/drivers')
    expect(navItemsFor('personal').map((item) => item.to)).toEqual(business)
  })

  it("l'ordine e le icone non cambiano con la specie", () => {
    const business = navItemsFor('business').filter((item) => item.to !== '/drivers')
    const personal = navItemsFor('personal')
    // `end: true` sul cruscotto è ciò che impedisce alla voce di restare attiva su ogni percorso:
    // si perde con un `map` scritto male, e in silenzio.
    expect(personal.map((item) => item.Icon)).toEqual(business.map((item) => item.Icon))
    expect(personal.map((item) => item.end)).toEqual(business.map((item) => item.end))
  })
})
