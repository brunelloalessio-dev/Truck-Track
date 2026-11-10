import { showError } from '@/app/errors'

const PRINT_PAGE_CLASS = 'print-page'
const DARK_CLASS = 'dark'

/**
 * Quanto si aspetta fra il cambio di impaginazione e la finestra di stampa.
 *
 * I grafici si ridisegnano quando il contenitore cambia misura — la barra laterale sparisce — e
 * ripartono dall'animazione (220 ms, `CHART_ANIMATION_MS`): nella prova a video il grafico dei
 * costi era vuoto per più di un secondo dopo la reimpaginazione. Le regole di `.print-page` valgono
 * anche a video (vedi `src/print.css`), quindi **per questo tempo la pagina appare già come verrà
 * stampata** e i grafici hanno la larghezza della carta quando il browser li fotografa. 800 ms è
 * un valore scelto sulla prova a video, **non verificato nella finestra di stampa vera**, dove il
 * browser può reimpaginare ancora.
 */
export const PRINT_SETTLE_MS = 800

/**
 * Stampa la pagina com'è, senza barra laterale e barra superiore (`src/print.css`, modo 2).
 *
 * Due cose si cambiano **solo durante la stampa** e si rimettono a `afterprint`: la classe
 * `print-page` su `<html>`, e il **tema chiaro** — i token del tema scuro stamperebbero schede
 * nere, e nessun toner è fatto per quello. Si rimettono a `afterprint` e non al ritorno di
 * `print()`, che in alcuni browser ritorna prima che l'anteprima si chiuda; se `print()` solleva,
 * subito. Le regole che dipendono dalla classe stanno dentro `@media print`, quindi se
 * `afterprint` non arrivasse mai la classe resterebbe senza effetto a video (il tema scuro, no:
 * per questo lo si rimette anche nel ramo d'errore).
 */
let printing = false

export async function printCurrentPage(): Promise<void> {
  // Un secondo clic mentre la prima stampa si prepara non ne apre una seconda.
  if (printing) return
  printing = true
  const root = document.documentElement
  const wasDark = root.classList.contains(DARK_CLASS)
  const cleanup = () => {
    printing = false
    root.classList.remove(PRINT_PAGE_CLASS)
    if (wasDark) root.classList.add(DARK_CLASS)
    window.removeEventListener('afterprint', cleanup)
  }
  root.classList.add(PRINT_PAGE_CLASS)
  root.classList.remove(DARK_CLASS)
  window.addEventListener('afterprint', cleanup)
  try {
    await new Promise((resolve) => setTimeout(resolve, PRINT_SETTLE_MS))
    window.print()
    // La guardia vale per l'attesa, non per l'anteprima: se `afterprint` non arrivasse, resterebbe accesa per sempre.
    printing = false
  } catch (error) {
    cleanup()
    showError(error, 'Non è stato possibile aprire la stampa.')
  }
}
