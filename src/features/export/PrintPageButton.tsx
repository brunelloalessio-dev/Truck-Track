import { Printer } from 'lucide-react'
import { Button } from '@/components/ui'
import { printCurrentPage } from './printPage'

/**
 * «Stampa» per una pagina che si stampa com'è (cruscotto). Si nasconde in stampa: un pulsante su
 * carta non serve a nessuno.
 */
export function PrintPageButton() {
  return (
    <Button
      className="no-print"
      onClick={() => void printCurrentPage()}
      title="Stampa o salva in PDF"
    >
      <Printer size={15} />
      Stampa
    </Button>
  )
}
