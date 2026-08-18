import { LogoMark } from './LogoMark'

export interface LogoProps {
  size?: number
}

export function Logo({ size = 32 }: LogoProps) {
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark size={size} />
      <span className="text-[17px] font-semibold tracking-tight leading-none">
        <span className="text-fg">truck</span>
        <span className="text-accent">track</span>
      </span>
    </div>
  )
}
