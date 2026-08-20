import { ArrowLeft } from 'lucide-react'
import { Button, Spinner } from '@/components/ui'

export interface SetupNavProps {
  /** Assente sul primo passo: da lì non si torna indietro. */
  onBack?: () => void
  /** Assente sui tre passi obbligatori: solo gli ultimi due si saltano. */
  onSkip?: () => void
  onConfirm: () => void
  confirmLabel: string
  /** Il passo non è ancora confermabile: il pulsante resta spento e il motivo sta nel campo. */
  disabled?: boolean
  saving?: boolean
}

/**
 * I pulsanti in fondo a un passo.
 *
 * **Vanno a capo invece di stringersi**, ed è la regola nata dal blocco 6 bis: `touch:min-w-11`
 * sostituisce il `min-width: auto` di un elemento flessibile, quindi in una riga piena un pulsante
 * si schiaccia a 44 px e la propria etichetta viene dipinta sopra i vicini —
 * [D35](../../../docs/work-plan/00-decisioni-tecniche.md). Con tre pulsanti e un'etichetta lunga
 * come «Crea il garage e continua», a 375 px la riga non ci sta: `flex-wrap` la manda a capo.
 *
 * La conferma è **sempre l'ultima** in ordine di lettura, anche quando va a capo da sola.
 */
export function SetupNav({
  onBack,
  onSkip,
  onConfirm,
  confirmLabel,
  disabled,
  saving,
}: SetupNavProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-2">
      {onBack && (
        <Button onClick={onBack} disabled={saving}>
          <ArrowLeft size={16} /> Indietro
        </Button>
      )}
      <span className="flex-1" />
      {onSkip && (
        <Button variant="ghost" onClick={onSkip} disabled={saving}>
          Salta
        </Button>
      )}
      <Button variant="primary" onClick={onConfirm} disabled={disabled || saving}>
        {saving ? <Spinner size={14} /> : null} {confirmLabel}
      </Button>
    </div>
  )
}
