import { dateLong } from '@/lib/format'
import type { TripExportInput } from '@/services/export/types'

export interface PrintHeaderProps {
  input: TripExportInput
  title: string
}

/** L'intestazione di ogni documento stampato: chi lo emette, che cos'è, di quale viaggio e quando. */
export function PrintHeader({ input, title }: PrintHeaderProps) {
  const { company, trip } = input
  return (
    <header className="print-avoid-break mb-4 border-b-2 border-black pb-2">
      <p className="text-[13px] uppercase tracking-wide">
        {company.name}
        {company.kind === 'personal' ? ' · garage personale' : ''}
      </p>
      <h1 className="text-[24px] font-semibold leading-tight">{title}</h1>
      <p className="text-[15px]">
        {trip.name} — {dateLong(trip.date)}
      </p>
    </header>
  )
}
