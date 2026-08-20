import { artBase, type SetupArtProps } from './artBase'

/** Il punto di partenza: un segnaposto sopra una mappa, con la strada che ne esce. */
export function DepotArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <path d="M48 16c-9.4 0-17 7.4-17 16.6C31 45 48 62 48 62s17-17 17-29.4C65 23.4 57.4 16 48 16Z" />
      <circle cx="48" cy="32" r="6" />
      <path d="M12 82V60l16-8v22" />
      <path d="M28 74h12a8 8 0 0 0 8-8" />
      <path d="M56 74h12a8 8 0 0 1 8 8" />
      <path d="M84 82V60l-16-8v22" />
      <path d="M6 82h84" />
    </svg>
  )
}
