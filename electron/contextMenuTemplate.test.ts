// @vitest-environment node
import type { MenuItemConstructorOptions } from 'electron'
import { describe, expect, it, vi } from 'vitest'
import {
  buildContextMenuTemplate,
  type ContextMenuActions,
  type ContextMenuInfo,
} from './contextMenuTemplate'

const ALL = { canCut: true, canCopy: true, canPaste: true, canSelectAll: true }

function info(over: Partial<ContextMenuInfo> = {}): ContextMenuInfo {
  return {
    isEditable: false,
    selectionText: '',
    misspelledWord: '',
    dictionarySuggestions: [],
    editFlags: ALL,
    ...over,
  }
}

function actions(): ContextMenuActions {
  return { replaceMisspelling: vi.fn(), addToDictionary: vi.fn() }
}

/**
 * Preme una voce. Le voci provate qui non leggono i parametri che Electron passa al gestore, quindi
 * si chiama senza argomenti: il tipo `never[]` lo consente senza forzare niente.
 */
function click(item: MenuItemConstructorOptions | undefined): void {
  const handler: ((...args: never[]) => void) | undefined = item?.click
  handler?.()
}

/** Le voci come `ruolo` o `etichetta`, con i separatori a `—`: si legge l'ordine a colpo d'occhio. */
const shape = (items: MenuItemConstructorOptions[]): string[] =>
  items.map((item) => (item.type === 'separator' ? '—' : (item.role ?? item.label ?? '?')))

describe('buildContextMenuTemplate', () => {
  it('su un campo di testo: taglia, copia, incolla, seleziona tutto, in italiano', () => {
    const items = buildContextMenuTemplate(info({ isEditable: true }), actions())
    expect(shape(items)).toEqual(['cut', 'copy', 'paste', '—', 'selectAll'])
    expect(items.map((item) => item.label).filter(Boolean)).toEqual([
      'Taglia',
      'Copia',
      'Incolla',
      'Seleziona tutto',
    ])
  })

  it('`enabled` rispecchia ciò che il campo consente: niente da tagliare, ma incollare sì', () => {
    const flags = { canCut: false, canCopy: false, canPaste: true, canSelectAll: true }
    const items = buildContextMenuTemplate(info({ isEditable: true, editFlags: flags }), actions())
    const enabled = Object.fromEntries(items.filter((i) => i.role).map((i) => [i.role, i.enabled]))
    expect(enabled).toEqual({ cut: false, copy: false, paste: true, selectAll: true })
  })

  it('«Incolla» è spento se negli appunti non c è niente da incollare', () => {
    const items = buildContextMenuTemplate(
      info({ isEditable: true, editFlags: { ...ALL, canPaste: false } }),
      actions(),
    )
    expect(items.find((i) => i.role === 'paste')?.enabled).toBe(false)
  })

  it('fuori da un campo, con un testo selezionato: solo «Copia»', () => {
    const items = buildContextMenuTemplate(info({ selectionText: 'Via Roma 1' }), actions())
    expect(shape(items)).toEqual(['copy'])
    expect(items[0]?.label).toBe('Copia')
  })

  it('fuori da un campo, senza selezione: nessun menu', () => {
    expect(buildContextMenuTemplate(info(), actions())).toEqual([])
    expect(buildContextMenuTemplate(info({ selectionText: '   ' }), actions())).toEqual([])
  })

  describe('ortografia', () => {
    const sbagliata = info({
      isEditable: true,
      misspelledWord: 'cammoin',
      dictionarySuggestions: ['camion', 'cammino', 'camino'],
    })

    it('con una parola segnata: i suggerimenti, «Aggiungi al dizionario», poi le voci di sempre', () => {
      const items = buildContextMenuTemplate(sbagliata, actions())
      expect(shape(items)).toEqual([
        'camion',
        'cammino',
        'camino',
        '—',
        'Aggiungi «cammoin» al dizionario',
        '—',
        'cut',
        'copy',
        'paste',
        '—',
        'selectAll',
      ])
    })

    it('il clic su un suggerimento sostituisce la parola con quel suggerimento', () => {
      const a = actions()
      const items = buildContextMenuTemplate(sbagliata, a)
      click(items[1])
      expect(a.replaceMisspelling).toHaveBeenCalledWith('cammino')
    })

    it('il clic su «Aggiungi al dizionario» passa la parola intera', () => {
      const a = actions()
      const items = buildContextMenuTemplate(sbagliata, a)
      click(items[4])
      expect(a.addToDictionary).toHaveBeenCalledWith('cammoin')
    })

    it('al massimo cinque suggerimenti', () => {
      const molti = info({
        isEditable: true,
        misspelledWord: 'x',
        dictionarySuggestions: ['a', 'b', 'c', 'd', 'e', 'f', 'g'],
      })
      const items = buildContextMenuTemplate(molti, actions())
      expect(shape(items).slice(0, 6)).toEqual(['a', 'b', 'c', 'd', 'e', '—'])
    })

    it('senza suggerimenti: una voce spenta che lo dice, e «Aggiungi» resta', () => {
      const items = buildContextMenuTemplate(
        info({ isEditable: true, misspelledWord: 'zzqx' }),
        actions(),
      )
      expect(items[0]).toMatchObject({ label: 'Nessun suggerimento', enabled: false })
      expect(shape(items)).toContain('Aggiungi «zzqx» al dizionario')
    })

    it('una parola lunghissima non allarga il menu, ma si aggiunge intera', () => {
      const lunga = 'a'.repeat(80)
      const a = actions()
      const items = buildContextMenuTemplate(info({ isEditable: true, misspelledWord: lunga }), a)
      const voce = items.find((i) => i.label?.startsWith('Aggiungi'))
      expect(voce?.label?.length).toBeLessThan(60)
      click(voce)
      expect(a.addToDictionary).toHaveBeenCalledWith(lunga)
    })

    it('una parola segnata fuori da un campo non apre il blocco ortografia', () => {
      const items = buildContextMenuTemplate(
        info({ isEditable: false, misspelledWord: 'cammoin', selectionText: 'cammoin' }),
        actions(),
      )
      expect(shape(items)).toEqual(['copy'])
    })
  })
})
