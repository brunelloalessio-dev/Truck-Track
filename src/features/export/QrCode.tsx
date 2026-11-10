import type { QrDrawing } from '@/services/export/qr'

export interface QrCodeProps {
  drawing: QrDrawing
  /** Che cosa apre il collegamento: è il nome del disegno per chi usa un lettore di schermo. */
  label: string
}

/**
 * Il codice QR di un collegamento, da inquadrare con il telefono dell'autista. Il disegno è un solo
 * tracciato SVG che prende il colore dal contenitore (`currentColor`): nessuna immagine, nessuna
 * chiamata di rete.
 *
 * **Scuro su chiaro in ogni tema, ed è un'eccezione di leggibilità, non di gusto**: molti lettori
 * non riconoscono un QR a colori invertiti, e nel tema scuro `currentColor` sarebbe chiaro su
 * scuro. Il riquadro è quindi bianco con i moduli neri anche lì, e porta con sé la zona di quiete
 * che la specifica pretende. Va registrata nell'ADR accanto alla traccia sulla mappa.
 */
export function QrCode({ drawing, label }: QrCodeProps) {
  return (
    <svg
      role="img"
      aria-label={`Codice QR: ${label}`}
      viewBox={`0 0 ${drawing.size} ${drawing.size}`}
      shapeRendering="crispEdges"
      className="block w-56 max-w-full h-auto shrink-0 rounded-lg bg-white text-black"
    >
      <path d={drawing.path} fill="currentColor" />
    </svg>
  )
}
