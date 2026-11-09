import type { MenuItemConstructorOptions } from 'electron'

/**
 * Ciò che serve sapere di un clic destro per decidere che menu mostrare: un sottoinsieme di
 * `ContextMenuParams` di Electron, scritto qui perché questo file non importi Electron a tempo di
 * esecuzione e si possa provare senza una finestra.
 */
export interface ContextMenuInfo {
  /** Il clic è su un campo in cui si scrive: un `input`, una `textarea`, un contenuto modificabile. */
  isEditable: boolean
  selectionText: string
  /** La parola che il correttore ortografico di Chromium ha segnato, vuota se non ce n'è. */
  misspelledWord: string
  dictionarySuggestions: string[]
  editFlags: { canCut: boolean; canCopy: boolean; canPaste: boolean; canSelectAll: boolean }
}

export interface ContextMenuActions {
  replaceMisspelling: (word: string) => void
  addToDictionary: (word: string) => void
}

/** Quanti suggerimenti ortografici al massimo: oltre i cinque il menu diventa un elenco da cercare. */
const MAX_SUGGESTIONS = 5
const MAX_WORD_LABEL = 30

const shorten = (word: string): string =>
  word.length > MAX_WORD_LABEL ? `${word.slice(0, MAX_WORD_LABEL)}…` : word

/**
 * Il menu del tasto destro. Electron non ne mette uno: senza, niente «Incolla» col mouse — che è il
 * modo normale di inserire la chiave di OpenRouteService.
 *
 * **Si mostra solo ciò che serve dove si è cliccato.** Su un campo di testo: taglia, copia, incolla,
 * seleziona tutto, più i suggerimenti ortografici se Chromium ha segnato la parola. Su un testo
 * selezionato fuori da un campo: copia. Altrove: **nessun menu**, invece di un menu vuoto o di voci
 * da browser (indietro, ricarica, ispeziona) che nel programma non hanno senso.
 *
 * **L'ortografia non è un'impostazione che si accende qui**: il correttore c'è già (lingua `it`,
 * dal sistema) e controlla i campi che Chromium decide di controllare. Questo menu mostra i
 * suggerimenti solo quando esistono. Spegnerlo dove non ha senso — targa, chiave, indirizzi — vuole
 * l'attributo `spellcheck="false"` sul campo, che sta in `src/`.
 */
export function buildContextMenuTemplate(
  info: ContextMenuInfo,
  actions: ContextMenuActions,
): MenuItemConstructorOptions[] {
  const { editFlags } = info

  if (!info.isEditable) {
    return info.selectionText.trim() === ''
      ? []
      : [{ role: 'copy', label: 'Copia', enabled: editFlags.canCopy }]
  }

  const items: MenuItemConstructorOptions[] = []

  if (info.misspelledWord !== '') {
    const suggestions = info.dictionarySuggestions.slice(0, MAX_SUGGESTIONS)
    items.push(
      ...(suggestions.length > 0
        ? suggestions.map((word): MenuItemConstructorOptions => ({
            label: word,
            click: () => actions.replaceMisspelling(word),
          }))
        : [{ label: 'Nessun suggerimento', enabled: false }]),
      { type: 'separator' },
      {
        label: `Aggiungi «${shorten(info.misspelledWord)}» al dizionario`,
        click: () => actions.addToDictionary(info.misspelledWord),
      },
      { type: 'separator' },
    )
  }

  items.push(
    { role: 'cut', label: 'Taglia', enabled: editFlags.canCut },
    { role: 'copy', label: 'Copia', enabled: editFlags.canCopy },
    { role: 'paste', label: 'Incolla', enabled: editFlags.canPaste },
    { type: 'separator' },
    { role: 'selectAll', label: 'Seleziona tutto', enabled: editFlags.canSelectAll },
  )
  return items
}
