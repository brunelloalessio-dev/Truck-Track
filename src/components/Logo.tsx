import { LogoMark } from './LogoMark'

export interface LogoProps {
  size?: number
}

/**
 * Le due metà del nome si distinguono per peso e intensità, non per tinta: è la stessa regola che
 * vale in tutta l'interfaccia, e regge anche in stampa o in bianco e nero puro.
 */
export function Logo({ size = 32 }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} className="text-fg" />
      <span className="text-[19px] tracking-tight leading-none">
        <span className="font-semibold text-fg">truck</span>
        <span className="font-normal text-muted">track</span>
      </span>
    </div>
  )
}
