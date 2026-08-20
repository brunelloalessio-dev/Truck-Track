import { artBase, type SetupArtProps } from './artBase'

/** Chi sei: un capannone e una casa, le due specie di titolare affiancate. */
export function OwnerArt(props: SetupArtProps) {
  return (
    <svg {...artBase(props)}>
      <path d="M10 74V38l20-10 20 10v36" />
      <path d="M20 74V52h20v22" />
      <path d="M27 60h6" />
      <path d="M20 44h20" />
      <path d="M54 74V54l16-12 16 12v20" />
      <path d="M64 74V62h12v12" />
      <path d="M6 74h84" />
    </svg>
  )
}
