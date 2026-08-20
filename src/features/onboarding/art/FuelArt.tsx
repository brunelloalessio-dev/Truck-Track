import { artBase, type SetupArtProps } from './artBase'

/** I prezzi alla pompa: una colonnina, con il tubo e il cartellino del prezzo. */
export function FuelArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <path d="M20 78V26a6 6 0 0 1 6-6h22a6 6 0 0 1 6 6v52" />
      <path d="M28 32h18v14H28z" />
      <path d="M28 60h18" />
      <path d="M14 78h48" />
      <path d="M54 38h10a6 6 0 0 1 6 6v22a5 5 0 0 0 10 0V46l-6-8" />
      <path d="M74 32v6" />
    </svg>
  )
}
