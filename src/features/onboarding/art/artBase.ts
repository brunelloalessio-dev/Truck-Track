import type { SVGProps } from 'react'

export interface SetupArtProps extends SVGProps<SVGSVGElement> {
  size?: number
}

/**
 * Il disegno grande di un passo, nella stessa famiglia delle icone dei mezzi.
 *
 * Monocromatico senza eccezioni — [D12](../../../../docs/work-plan/00-decisioni-tecniche.md):
 * `currentColor`, nessun riempimento, nessun esadecimale, nessun token di stato. Un'illustrazione a
 * colori qui insegnerebbe che il colore non vuol dire niente, e da domani non vorrebbe dire niente
 * da nessuna parte.
 *
 * **La griglia è 96 e non 24, e la differenza è il tratto che si vede.** `iconBase()` di
 * `src/entities/vehicle-icons/iconProps.ts` fissa `strokeWidth: 1.6` su una griglia 24: ingrandita
 * a 96 px di lato, quella stessa istruzione renderebbe un tratto da 6,4 px — quattro volte quello
 * delle icone accanto. Con la griglia alla stessa misura del disegno, 1,6 resta 1,6 **a schermo**,
 * che è ciò che «in famiglia» significa qui.
 */
export function artBase({ size = 96, ...props }: SetupArtProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 96 96',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    ...props,
  }
}
