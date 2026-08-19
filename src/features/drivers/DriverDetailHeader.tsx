import { Link } from 'react-router-dom'
import { Archive, ArrowLeft, Mail, Pencil, Phone, RotateCcw, User } from 'lucide-react'
import { Badge, Button } from '@/components/ui'
import { dateShort } from '@/lib/format'
import type { Driver } from '@/entities/maintenance'

export interface DriverDetailHeaderProps {
  driver: Driver
  onEdit: () => void
  onArchive: () => void
  onUnarchive: () => void
}

export function DriverDetailHeader({
  driver,
  onEdit,
  onArchive,
  onUnarchive,
}: DriverDetailHeaderProps) {
  return (
    <div className="mb-5">
      <Link
        to="/drivers"
        className="inline-flex items-center gap-1.5 text-[14px] text-muted hover:text-fg transition-colors touch:min-h-11"
      >
        <ArrowLeft size={14} /> Autisti
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="h-12 w-12 rounded-xl bg-primary-soft text-primary grid place-items-center shrink-0">
            <User size={24} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-[24px] font-semibold tracking-tight leading-tight truncate">
                {driver.name}
              </h1>
              {driver.archivedAt !== null && (
                <Badge>Archiviata il {dateShort(driver.archivedAt)}</Badge>
              )}
            </div>
            <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-muted">
              {driver.phone && (
                <span className="inline-flex items-center gap-1.5">
                  <Phone size={12} className="text-subtle" /> {driver.phone}
                </span>
              )}
              {driver.email && (
                <span className="inline-flex items-center gap-1.5">
                  <Mail size={12} className="text-subtle" /> {driver.email}
                </span>
              )}
              {driver.licenceNumber && <span>Patente {driver.licenceNumber}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button onClick={onEdit}>
            <Pencil size={15} /> Modifica
          </Button>
          {driver.archivedAt === null ? (
            <Button variant="danger" onClick={onArchive}>
              <Archive size={15} /> Archivia
            </Button>
          ) : (
            <Button onClick={onUnarchive}>
              <RotateCcw size={15} /> Ripristina
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
