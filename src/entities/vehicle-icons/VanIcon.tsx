import { iconBase, type VehicleIconProps } from './iconProps'

export function VanIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <path d="M2.5 16.4V6.9a1 1 0 0 1 1-1h9.2a1 1 0 0 1 .8.4l4 5.2a1 1 0 0 1 .2.6v4.3" />
      <path d="M13.2 6.4v5.5h5.3" />
      <circle cx="7.2" cy="16.6" r="1.9" />
      <circle cx="16.6" cy="16.6" r="1.9" />
      <path d="M9.1 16.6h5.6M2.5 16.6h2.8M18.5 16.6h3" />
    </svg>
  )
}
