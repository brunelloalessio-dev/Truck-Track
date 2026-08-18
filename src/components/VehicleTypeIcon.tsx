import { vehicleType } from '@/entities/vehicleTypes'
import type { VehicleTypeId } from '@/entities/types'

export interface VehicleTypeIconProps {
  typeId: VehicleTypeId
  size?: number
  className?: string
}

export function VehicleTypeIcon({ typeId, size = 24, className }: VehicleTypeIconProps) {
  const { Icon } = vehicleType(typeId)
  return <Icon size={size} className={className} />
}
