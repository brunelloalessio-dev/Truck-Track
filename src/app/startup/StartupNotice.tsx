import type { ReactNode } from 'react'
import { Button, Spinner } from '@/components/ui'

export interface StartupNoticeProps {
  icon: ReactNode
  title: string
  description: ReactNode
  /** Testo tecnico, per chi deve capire o segnalare. Sta sotto, in piccolo, e non spaventa. */
  detail?: string
  /** Mostra che qualcosa è ancora in corso invece dell'icona: l'attesa non è un guasto. */
  busy?: boolean
}

/**
 * La schermata che si vede quando l'applicazione non è ancora — o non è più — utilizzabile.
 *
 * Esiste perché fino al blocco 2 bis, in ognuno di questi casi, si vedeva **la pagina bianca**:
 * `bootstrap()` attendeva tre operazioni sul database senza un `try/catch`, e l'`errorElement`
 * del router non poteva coprire nulla, perché il router non arrivava a montarsi.
 *
 * Il pulsante è sempre lo stesso e sempre presente: ricaricare è l'unica azione che ha senso in
 * tutti e quattro i casi, e una schermata di guasto senza una via d'uscita è una porta chiusa.
 */
export function StartupNotice({ icon, title, description, detail, busy }: StartupNoticeProps) {
  return (
    <div className="min-h-full grid place-items-center px-5 py-10">
      <div className="w-full max-w-md text-center animate-in">
        <div className="mx-auto mb-4 h-11 w-11 rounded-xl bg-surface-3 grid place-items-center text-subtle">
          {busy ? <Spinner size={18} /> : icon}
        </div>
        <h1 className="text-[19px] font-semibold tracking-tight">{title}</h1>
        <div className="text-[15px] text-muted mt-2 leading-relaxed">{description}</div>
        {detail && <p className="text-[13px] text-subtle mt-3 font-mono break-words">{detail}</p>}
        <Button variant="primary" className="mt-5" onClick={() => globalThis.location.reload()}>
          Ricarica la pagina
        </Button>
      </div>
    </div>
  )
}
