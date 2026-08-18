import type { SVGProps } from 'react'

export interface VehicleIconProps extends SVGProps<SVGSVGElement> {
  size?: number
}

/**
 * Attributi comuni a tutte le icone dei mezzi: stessa griglia 24×24, stesso spessore
 * di linea, stesso trattamento delle estremità. È ciò che le fa sembrare una famiglia.
 */
export function iconBase({ size = 24, ...props }: VehicleIconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    ...props,
  }
}
