import type { ReactNode } from 'react'

/** Una coppia etichetta-valore di un foglio stampato. */
export function PrintFact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] uppercase tracking-wide">{label}</dt>
      <dd className="text-[15px]">{children}</dd>
    </div>
  )
}
