import { iconBase, type VehicleIconProps } from './iconProps'

export function PickupIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <path d="M2.5 16.5v-4.2h6.2V8.4a1 1 0 0 1 1-1h3.4a1 1 0 0 1 .82.43l2.6 3.7a1 1 0 0 1 .18.57v4.4" />
      <path d="M8.7 12.3h8.9" />
      <path d="M17.6 12.3h3.9v4.2" />
      <circle cx="6.4" cy="16.6" r="1.9" />
      <circle cx="17" cy="16.6" r="1.9" />
    </svg>
  )
}
