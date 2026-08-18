import { iconBase, type VehicleIconProps } from './iconProps'

export function CarIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <path d="M4.5 16.5v-3.2l1.8-4.1A2 2 0 0 1 8.1 8h7.8a2 2 0 0 1 1.8 1.2l1.8 4.1v3.2" />
      <path d="M4.5 13.3h15" />
      <path d="M8.6 13.3v-4.9M15.4 13.3v-4.9" />
      <circle cx="8" cy="16.6" r="1.9" />
      <circle cx="16" cy="16.6" r="1.9" />
      <path d="M9.9 16.6h4.2" />
    </svg>
  )
}
