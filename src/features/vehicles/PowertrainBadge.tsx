import { BatteryCharging, Fuel, Leaf, PlugZap, type LucideIcon } from 'lucide-react'
import { Badge } from '@/components/ui'
import { POWERTRAIN_LABELS } from '@/entities/vehicleTypes'
import type { Powertrain } from '@/entities/types'

/**
 * L'icona che distingue una motorizzazione dall'altra **per forma, non per colore** —
 * l'interfaccia è monocromatica (D12) e la motorizzazione non è uno stato: un tono semantico qui
 * violerebbe S4. Le quattro forme non si assomigliano apposta: la pompa del termico, la foglia
 * dell'ibrido che non si ricarica dalla rete, la spina di chi invece la usa, la batteria di chi
 * vive solo di corrente.
 */
const POWERTRAIN_ICONS: Record<Powertrain, LucideIcon> = {
  combustion: Fuel,
  hybrid: Leaf,
  plugin_hybrid: PlugZap,
  electric: BatteryCharging,
}

export interface PowertrainBadgeProps {
  powertrain: Powertrain
  className?: string
}

/** Contrassegno di motorizzazione, da montare accanto agli altri badge di un mezzo. */
export function PowertrainBadge({ powertrain, className }: PowertrainBadgeProps) {
  const Icon = POWERTRAIN_ICONS[powertrain]
  return (
    <Badge className={className}>
      <Icon size={11} />
      {POWERTRAIN_LABELS[powertrain]}
    </Badge>
  )
}
