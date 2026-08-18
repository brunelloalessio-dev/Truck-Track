import { useId, type ReactNode } from 'react'
import { cn } from '@/lib/cn'
import { FieldContext } from './fieldContext'
import { FIELD_ERROR_CLASS, FIELD_HINT_CLASS, FIELD_LABEL_CLASS } from './fieldClass'

export interface FieldProps {
  label?: ReactNode
  hint?: ReactNode
  /** Messaggio di errore. Prende il posto del suggerimento e marca il controllo come non valido. */
  error?: ReactNode
  children: ReactNode
  className?: string
}

/**
 * Etichetta più **un solo** controllo. Il vincolo è reale, non stilistico: l'identificativo è uno
 * e viene distribuito a tutti i figli, quindi due controlli dentro lo stesso `Field` riceverebbero
 * lo stesso `id` e l'etichetta ne raggiungerebbe solo il primo. Per due campi affiancati servono
 * due `Field`; per un gruppo di bottoni o di caselle serve `FieldGroup`.
 *
 * L'etichetta non avvolge più il controllo ma lo indica con `htmlFor`. La differenza si sente:
 * avvolgendo, il testo del suggerimento entrava nel *nome* del campo invece che nella sua
 * descrizione, e un `<select>` finiva per chiamarsi "Stato In servizio In manutenzione Fermo",
 * perché anche il testo delle opzioni fa parte dell'etichetta che le sta intorno.
 *
 * Errore e suggerimento non sono più lo stesso canale: l'errore si vede, viene annunciato quando
 * compare, e marca il controllo come non valido.
 */
export function Field({ label, hint, error, children, className }: FieldProps) {
  const controlId = useId()
  const messageId = useId()
  const hasMessage = Boolean(error || hint)

  return (
    <FieldContext.Provider
      value={{
        controlId,
        describedBy: hasMessage ? messageId : undefined,
        invalid: Boolean(error),
      }}
    >
      <div className={cn('block', className)}>
        {label && (
          <label htmlFor={controlId} className={FIELD_LABEL_CLASS}>
            {label}
          </label>
        )}
        {children}
        {error ? (
          <span id={messageId} role="alert" className={FIELD_ERROR_CLASS}>
            {error}
          </span>
        ) : (
          hint && (
            <span id={messageId} className={FIELD_HINT_CLASS}>
              {hint}
            </span>
          )
        )}
      </div>
    </FieldContext.Provider>
  )
}
