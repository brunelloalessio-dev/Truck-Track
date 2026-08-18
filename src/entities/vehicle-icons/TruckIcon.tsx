import { iconBase, type VehicleIconProps } from './iconProps'

export function TruckIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <rect x="1.6" y="5.6" width="11.6" height="10.7" rx="1" />
      <path d="M13.2 9h3.5a1 1 0 0 1 .82.43l2.7 3.8a1 1 0 0 1 .18.57v2.5" />
      <circle cx="5.2" cy="16.6" r="1.7" />
      <circle cx="9.6" cy="16.6" r="1.7" />
      <circle cx="17.8" cy="16.6" r="1.7" />
      <path d="M11.3 16.6h4.8M1.6 16.6h1.9M19.5 16.6h2.4" />
    </svg>
  )
}
