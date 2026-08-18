import { iconBase, type VehicleIconProps } from './iconProps'

export function SemiIcon(props: VehicleIconProps) {
  return (
    <svg {...iconBase(props)}>
      <rect x="1.4" y="5.4" width="12.4" height="9.6" rx="1" />
      <path d="M13.8 12.6h1.3V9.3a1 1 0 0 1 1-1h1.9a1 1 0 0 1 .84.46l1.6 2.5a1 1 0 0 1 .16.54v3.2" />
      <circle cx="5" cy="16.6" r="1.6" />
      <circle cx="8.8" cy="16.6" r="1.6" />
      <circle cx="12.6" cy="16.6" r="1.6" />
      <circle cx="18.6" cy="16.6" r="1.6" />
      <path d="M14.2 16.6h2.8M1.4 16.6h1.9M20.2 16.6h1.6" />
    </svg>
  )
}
