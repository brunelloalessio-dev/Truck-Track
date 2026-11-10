/**
 * Copia un testo negli appunti. **Se non riesce, solleva**: chi chiama lo dice con `showError`.
 *
 * `navigator.clipboard` esiste solo in un contesto sicuro (https o localhost) e può rifiutare senza
 * un gesto dell'utente: il ripiego è la vecchia strada, un `<textarea>` selezionato e
 * `document.execCommand('copy')`, che nel programma desktop e nei browser più vecchi funziona dove
 * l'API moderna no. Il ripiego **non è provato in un browser reale**: i test usano jsdom, che non
 * ha né l'una né l'altra e le simula.
 */
export async function copyText(text: string): Promise<void> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return
    } catch {
      // Rifiutata (permesso, contesto non sicuro, finestra non in primo piano): si prova il ripiego.
    }
  }
  if (!copyWithSelection(text)) {
    throw new Error('Non è stato possibile copiare negli appunti.')
  }
}

function copyWithSelection(text: string): boolean {
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  // Fuori dallo schermo ma **non** `display: none`: un elemento nascosto non si può selezionare.
  area.style.position = 'fixed'
  area.style.top = '-1000px'
  document.body.appendChild(area)
  try {
    area.select()
    return typeof document.execCommand === 'function' && document.execCommand('copy')
  } catch {
    return false
  } finally {
    area.remove()
  }
}
