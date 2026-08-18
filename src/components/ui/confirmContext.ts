import { createContext, useContext } from 'react'

export interface ConfirmOptions {
  title: string
  description?: string
  /** Etichetta del pulsante che esegue l'azione. Deve dire cosa fa: "Elimina", non "OK". */
  confirmLabel?: string
  cancelLabel?: string
  /** `danger` per le azioni irreversibili, che sono poi quasi tutte quelle che chiedono conferma. */
  tone?: 'default' | 'danger'
}

export type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>

export const ConfirmContext = createContext<ConfirmFn | null>(null)

/**
 * Chiede conferma e restituisce una promessa, esattamente come faceva `window.confirm` ma senza
 * bloccare la pagina.
 *
 * La forma imperativa è una scelta, non una comodità: i punti che chiedono conferma sono le cinque
 * azioni più distruttive dell'applicazione, e mantenendo la stessa forma — `if (!confermato)
 * return` — la condizione resta identica a prima. Una versione dichiarativa avrebbe richiesto di
 * riscrivere il flusso di ognuno, e lì un segno invertito significa cancellare senza aver chiesto.
 */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext)
  if (!confirm) throw new Error('useConfirm va usato dentro <ConfirmProvider>')
  return confirm
}
