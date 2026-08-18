import { useId } from 'react'

export interface LogoMarkProps {
  size?: number
  className?: string
}

/**
 * Marchio Truck Track: un percorso pianificato fra due nodi, dentro una tessera.
 *
 * Il segno è ritagliato dalla tessera invece di essere disegnato sopra: così il marchio ha un solo
 * colore, prende quello del testo circostante e si inverte da sé fra tema chiaro e scuro, senza
 * bisogno di due versioni. Il ritaglio è trasparente, quindi funziona anche su un fondo qualsiasi.
 */
export function LogoMark({ size = 32, className }: LogoMarkProps) {
  const maskId = useId()

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Truck Track"
    >
      <mask id={maskId}>
        {/* Bianco è ciò che resta, nero è ciò che viene tolto. */}
        <rect width="48" height="48" rx="13" fill="#fff" />
        <path
          d="M13.5 34.5C13.5 26.5 22 27.5 24 23c2-4.5 2.5-8.5 10.5-9.5"
          fill="none"
          stroke="#000"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="13.5" cy="34.5" r="5" fill="#000" />
        <circle cx="13.5" cy="34.5" r="1.8" fill="#fff" />
        <circle cx="34.5" cy="13.5" r="5" fill="#000" />
      </mask>

      <rect width="48" height="48" rx="13" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  )
}
