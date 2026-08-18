import { iconBase, type VehicleIconProps } from './iconProps'

export function RefrigeratedIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <rect x="2.3" y="6.4" width="10.4" height="9.9" rx="1" />
      <path d="M12.7 9.5h3.6a1 1 0 0 1 .82.43l2.4 3.4a1 1 0 0 1 .18.57v2.4" />
      <circle cx="6.6" cy="16.6" r="1.9" />
      <circle cx="16.8" cy="16.6" r="1.9" />
      <path d="M7.5 8.7v5.3M5.2 10v2.7M9.8 10v2.7M5.4 9.6l4.2 3.5M9.6 9.6l-4.2 3.5" />
    </svg>
  )
}
