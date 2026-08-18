import { Pencil, Trash2, Truck } from 'lucide-react'
import { Badge, Button, Card } from '@/components/ui'
import { useVehicles } from '@/app/data'
import { companyRepo, settingsRepo } from '@/db/repositories'
import type { Company } from '@/entities/types'

export interface CompanyCardProps {
  company: Company
  isActive: boolean
  onEdit: () => void
}

export function CompanyCard({ company, isActive, onEdit }: CompanyCardProps) {
  const vehicles = useVehicles(company.id)

  const remove = async () => {
    const confirmed = window.confirm(
      `Eliminare "${company.name}"?\n\nVerranno eliminati anche ${vehicles.length} mezzi, la rubrica e tutti i viaggi di questa azienda. L'operazione non è reversibile.`,
    )
    if (!confirmed) return
    await companyRepo.remove(company.id)
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <span
          className="h-11 w-11 rounded-xl grid place-items-center text-[15px] font-bold text-white shrink-0"
          style={{ background: company.color }}
        >
          {company.name.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold truncate">{company.name}</h3>
            {isActive && <Badge tone="accent">Attiva</Badge>}
          </div>
          <p className="text-[12px] text-muted truncate mt-0.5">{company.address || '—'}</p>
          <p className="text-[11px] text-subtle mt-0.5">{company.vat || 'Partita IVA non inserita'}</p>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-border flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-[12px] text-muted">
          <Truck size={13} /> {vehicles.length} mezzi
        </span>
        <div className="flex items-center gap-1.5">
          {!isActive && (
            <Button size="sm" onClick={() => void settingsRepo.update({ activeCompanyId: company.id })}>
              Rendi attiva
            </Button>
          )}
          <Button variant="ghost" size="icon-sm" onClick={onEdit} aria-label="Modifica azienda">
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void remove()}
            aria-label="Elimina azienda"
            className="hover:text-danger"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </Card>
  )
}
