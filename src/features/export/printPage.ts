import { showError } from '@/app/errors'

const PRINT_PAGE_CLASS = 'print-page'

/**
 * Stampa la pagina com'è, senza barra laterale e barra superiore (`src/print.css`, modo 2).
 *
 * La classe sta su `<html>` **solo durante la stampa**: si toglie a `afterprint` — non al ritorno
 * di `print()`, che in alcuni browser ritorna prima che l'anteprima si chiuda — e subito se
 * `print()` solleva. Le regole che ne dipendono stanno tutte dentro `@media print`, quindi se
 * `afterprint` non arrivasse mai la classe resterebbe senza effetto a video.
 */
export function printCurrentPage(): void {
  const root = document.documentElement
  const cleanup = () => {
    root.classList.remove(PRINT_PAGE_CLASS)
    window.removeEventListener('afterprint', cleanup)
  }
  root.classList.add(PRINT_PAGE_CLASS)
  window.addEventListener('afterprint', cleanup)
  try {
    window.print()
  } catch (error) {
    cleanup()
    showError(error, 'Non è stato possibile aprire la stampa.')
  }
}
