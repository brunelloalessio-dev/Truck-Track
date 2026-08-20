import type { ReactNode } from 'react'

export interface SetupStepLayoutProps {
  /** L'illustrazione del passo: monocromatica, in famiglia con le icone dei mezzi — vedi `artBase`. */
  art: ReactNode
  title: string
  description: ReactNode
  children: ReactNode
  /** Sotto ai campi: il perché di un passo saltabile, un avviso, una precisazione. */
  footnote?: ReactNode
}

/**
 * L'impaginazione di un passo: illustrazione, titolo, spiegazione, campi.
 *
 * **Un passo per schermata**, anche su scrivania: il percorso serve a chi non sa ancora quale form
 * aprire per primo, e due passi affiancati riporterebbero esattamente la domanda che il percorso
 * toglie. L'illustrazione si stringe sotto `tablet` invece di sparire — è l'unica cosa che dice a
 * colpo d'occhio di che cosa si sta parlando prima di leggere.
 */
export function SetupStepLayout({
  art,
  title,
  description,
  children,
  footnote,
}: SetupStepLayoutProps) {
  return (
    <div>
      <div className="flex flex-col items-center text-center">
        <span className="text-subtle">{art}</span>
        <h2 className="mt-3 text-[24px] font-semibold tracking-tight text-fg">{title}</h2>
        <p className="mt-1.5 text-[15px] text-muted leading-relaxed max-w-md">{description}</p>
      </div>

      <div className="mt-5 space-y-3.5">{children}</div>

      {footnote && (
        <div className="mt-4 rounded-xl border border-border bg-surface-2 p-3 text-[14px] text-muted leading-relaxed">
          {footnote}
        </div>
      )}
    </div>
  )
}
