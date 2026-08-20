import { artBase, type SetupArtProps } from './artBase'

/** La chiave degli itinerari: un percorso che segue le strade invece di tagliare in linea d'aria. */
export function RouteArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <circle cx="20" cy="24" r="6" />
      <circle cx="76" cy="72" r="6" />
      <path d="M20 30v18a10 10 0 0 0 10 10h16a10 10 0 0 1 10 10v4" />
      <path d="M62 72h8" />
      <path d="M20 24h34" strokeDasharray="4 6" />
      <path d="M76 66V30a6 6 0 0 0-6-6h-6" strokeDasharray="4 6" />
      <path d="M38 78h20" />
      <path d="M44 84h8" />
    </svg>
  )
}
