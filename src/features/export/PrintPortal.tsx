import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { showError } from '@/app/errors'

export interface PrintPortalProps {
  children: ReactNode
  /** Quando la stampa è finita o annullata: chi ha montato il portale lo smonta. */
  onDone: () => void
}

/**
 * Monta un documento **sotto `body`** e apre la finestra di stampa del browser.
 *
 * Il documento sta in `#print-root`, fuori dalla radice dell'applicazione: `src/print.css` nasconde
 * tutto il resto del corpo e, a video, `#print-root` stesso. Così non serve un `print:hidden`
 * dentro ogni componente della shell. La stampa parte **dopo il disegno** (`requestAnimationFrame`),
 * altrimenti il browser fotografa un documento ancora vuoto.
 *
 * **Non verificato dentro Electron né su una stampante vera**: `window.print()` in jsdom non
 * esiste, e il test lo sostituisce.
 */
export function PrintPortal({ children, onDone }: PrintPortalProps) {
  const done = useRef(onDone)
  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    // In StrictMode l'effetto gira due volte: la pulizia annulla il primo fotogramma, e la
    // finestra di stampa si apre una volta sola.
    const frame = requestAnimationFrame(() => {
      try {
        window.print()
      } catch (error) {
        showError(error, 'Non è stato possibile aprire la stampa.')
      } finally {
        done.current()
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  return createPortal(<div id="print-root">{children}</div>, document.body)
}
