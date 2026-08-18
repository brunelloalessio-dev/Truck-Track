/**
 * Stile condiviso da tutti i controlli di input, così restano identici tra loro.
 *
 * `touch:min-h-11` porta il campo a 44 px per lato dove lo si tocca con un dito: `h-9.5` ne vale
 * 38, che con il mouse è giusto e con un dito è un bersaglio da mancare.
 */
export const CONTROL_CLASS =
  'w-full h-9.5 touch:min-h-11 rounded-lg bg-surface-2 border border-border px-3 text-[16px] text-fg ' +
  'placeholder:text-subtle transition-colors ' +
  'hover:border-border-strong focus:border-primary focus:outline-none ' +
  'focus:ring-2 focus:ring-[var(--ring)] disabled:opacity-50'
