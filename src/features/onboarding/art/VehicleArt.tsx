import { artBase, type SetupArtProps } from './artBase'

/** Il primo mezzo: un furgone di profilo, la sagoma più frequente di una flotta che comincia. */
export function VehicleArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <path d="M12 66V34a4 4 0 0 1 4-4h34a4 4 0 0 1 4 4v32" />
      <path d="M54 42h12l12 12v12" />
      <path d="M60 46v8h10" />
      <path d="M12 66h6" />
      <path d="M34 66h26" />
      <path d="M76 66h8" />
      <circle cx="26" cy="66" r="8" />
      <circle cx="68" cy="66" r="8" />
      <path d="M22 40h20" />
    </svg>
  )
}
