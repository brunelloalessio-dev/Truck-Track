import { iconBase, type VehicleIconProps } from './iconProps'

export function SmallTruckIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <rect x="2.3" y="6.4" width="10.4" height="9.9" rx="1" />
      <path d="M12.7 9.5h3.6a1 1 0 0 1 .82.43l2.4 3.4a1 1 0 0 1 .18.57v2.4" />
      <circle cx="6.6" cy="16.6" r="1.9" />
      <circle cx="16.8" cy="16.6" r="1.9" />
      <path d="M8.5 16.6h6.4M2.3 16.6h2.4M18.7 16.6h2.8" />
    </svg>
  )
}
