import { useEffect, useState, type InputHTMLAttributes } from 'react'
import { cn } from '@/lib/cn'
import { parseDecimal } from '@/lib/number'
import { CONTROL_CLASS } from './controlClass'
import { useFieldControl } from './fieldContext'

export interface NumberInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'onChange' | 'type'
> {
  value: number
  /** Invocata solo quando il testo contiene davvero un numero: mai su un valore a metà. */
  onCommit: (value: number) => void
}

/**
 * Campo numerico che tiene il testo digitato separato dal valore salvato.
 *
 * Serve perché un campo legato direttamente al dato persistito è inutilizzabile: scrivendo "0,85"
 * un carattere alla volta, il salvataggio del passaggio intermedio "0," torna indietro come `0` e
 * cancella quello che si stava scrivendo, lasciando `85` al posto di `0,85`. Qui il testo resta
 * quello dell'utente finché ha il fuoco, e il valore esterno lo riallinea solo quando lo lascia.
 */
export function NumberInput({
  value,
  onCommit,
  className,
  id,
  'aria-describedby': describedBy,
  onFocus,
  onBlur,
  ...props
}: NumberInputProps) {
  const field = useFieldControl()
  const [text, setText] = useState(() => String(value))
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    if (!editing) setText(String(value))
  }, [value, editing])

  return (
    <input
      {...props}
      type="text"
      inputMode="decimal"
      value={text}
      id={id ?? field?.controlId}
      aria-describedby={describedBy ?? field?.describedBy}
      aria-invalid={field?.invalid || undefined}
      className={cn(CONTROL_CLASS, field?.invalid && 'border-danger', className)}
      onFocus={(event) => {
        setEditing(true)
        onFocus?.(event)
      }}
      onChange={(event) => {
        const raw = event.target.value
        setText(raw)
        const parsed = parseDecimal(raw)
        if (parsed !== null) onCommit(parsed)
      }}
      onBlur={(event) => {
        setEditing(false)
        // Testo incompleto o illeggibile: si torna a mostrare il valore effettivamente salvato.
        if (parseDecimal(text) === null) setText(String(value))
        onBlur?.(event)
      }}
    />
  )
}
