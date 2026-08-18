export interface LogoMarkProps {
  size?: number
  className?: string
}

/** Marchio Truck Track: un percorso pianificato tra due nodi, dentro una tessera. */
export function LogoMark({ size = 32, className }: LogoMarkProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" className={className} role="img" aria-label="Truck Track">
      <defs>
        <linearGradient id="ttLogoGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFC53D" />
          <stop offset="1" stopColor="#F97316" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill="url(#ttLogoGrad)" />
      <path
        d="M13.5 34.5C13.5 26.5 22 27.5 24 23c2-4.5 2.5-8.5 10.5-9.5"
        fill="none"
        stroke="#0B0F14"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="13.5" cy="34.5" r="4.6" fill="#0B0F14" />
      <circle cx="13.5" cy="34.5" r="1.7" fill="#FFC53D" />
      <circle cx="34.5" cy="13.5" r="4.6" fill="#0B0F14" />
    </svg>
  )
}
