import type { BadgeTone } from '@/components/ui'
import type { TripStatus } from '@/entities/types'

export const TRIP_STATUS_TONE: Record<TripStatus, BadgeTone> = {
  draft: 'neutral',
  planned: 'info',
  running: 'accent',
  done: 'success',
  cancelled: 'danger',
}
