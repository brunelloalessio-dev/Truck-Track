import { artBase, type SetupArtProps } from './artBase'

/** Si può partire: la bandiera in cima al percorso appena costruito. */
export function ReadyArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <path d="M30 80V20" />
      <path d="M30 24h34l-8 11 8 11H30" />
      <path d="M18 80h24" />
      <path d="M52 62h26" />
      <path d="M52 72h18" />
      <circle cx="82" cy="72" r="4" />
    </svg>
  )
}
