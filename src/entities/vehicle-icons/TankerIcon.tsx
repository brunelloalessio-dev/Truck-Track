import { iconBase, type VehicleIconProps } from './iconProps'

export function TankerIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <rect x="1.6" y="7.4" width="12" height="7.8" rx="3.9" />
      <path d="M13.6 10.2h2.9a1 1 0 0 1 .82.43l2.5 3.5a1 1 0 0 1 .18.57v1.5" />
      <path d="M5.6 7.4v7.8M9.6 7.4v7.8" />
      <circle cx="6" cy="16.6" r="1.6" />
      <circle cx="10.4" cy="16.6" r="1.6" />
      <circle cx="17.6" cy="16.6" r="1.6" />
    </svg>
  )
}
