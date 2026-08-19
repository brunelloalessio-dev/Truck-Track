import { Euro, Pencil, Route, Trash2, Truck } from 'lucide-react'
import { Badge, Button, Card, useConfirm } from '@/components/ui'
import { useVehicles } from '@/app/data'
import { companyRepo, settingsRepo } from '@/db/repositories'
import { reportFailure, showError } from '@/app/errors'
import { euro } from '@/lib/format'
import { useCompanyStats } from './useCompanyStats'
import type { Company } from '@/entities/types'
import { toast } from 'sonner'

export interface CompanyCardProps {
  company: Company
  isActive: boolean
  onEdit: () => void
}

export function CompanyCard({ company, isActive, onEdit }: CompanyCardProps) {
  /*
   * **Archiviati compresi**, perché `companyRepo.remove` cancella tutti i mezzi dell'azienda senza
   * guardare `archivedAt`: con il valore predefinito il numero mostrato prima di un'operazione
   * irreversibile sarebbe più basso di quello che sta per succedere. Vedi la nota su `useVehicles`
   * in `src/app/data.ts` — si filtra dove un mezzo si sceglie, non dove si conta.
   */
  const vehicles = useVehicles(company.id, { includeArchived: true })
  const stats = useCompanyStats(company.id)
  const confirm = useConfirm()

  const remove = async () => {
    const confirmed = await confirm({
      title: `Eliminare "${company.name}"?`,
      /*
       * **L'elenco dice tutte e dodici le tabelle che `companyRepo.remove` svuota**, e non le tre
       * di quando fu scritto: il blocco 4 gli ha aggiunto autisti, registro e scadenze, e il
       * blocco 5 prezzi e tariffe, senza che questa riga se ne accorgesse. Una conferma che
       * dichiara meno di quello che succede è lo stesso difetto di [D26] visto dall'altro lato —
       * lì i numeri cambiavano da soli, qui sparisce roba che nessuno aveva nominato.
       */
      description: `Verranno eliminati anche ${vehicles.length} mezzi, gli autisti, le sedi, i luoghi della rubrica, tutti i viaggi, il registro delle manutenzioni con le sue scadenze, e i prezzi dei carburanti e le tariffe di questa azienda. L'operazione non è reversibile.`,
      confirmLabel: 'Elimina azienda',
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await companyRepo.remove(company.id)
      toast.success(`"${company.name}" eliminata.`)
    } catch (error) {
      showError(error, "Non è stato possibile eliminare l'azienda.")
    }
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        {company.logo ? (
          <img
            src={company.logo}
            alt=""
            className="h-11 w-11 rounded-xl object-contain bg-surface-2 border border-border shrink-0"
          />
        ) : (
          <span className="h-11 w-11 rounded-xl grid place-items-center text-[17px] font-bold bg-primary text-primary-fg shrink-0">
            {company.name.slice(0, 1).toUpperCase()}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[16px] font-semibold truncate">{company.name}</h3>
            {isActive && <Badge tone="primary">Attiva</Badge>}
          </div>
          <p className="text-[14px] text-muted truncate mt-0.5">{company.address || '—'}</p>
          <p className="text-[13px] text-subtle mt-0.5">
            {company.vat || 'Partita IVA non inserita'}
          </p>
        </div>
      </div>

      <div className="mt-3.5 pt-3 border-t border-border">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[14px] text-muted">
          <span className="flex items-center gap-1.5">
            <Truck size={13} /> {vehicles.length} mezzi
          </span>
          <span className="flex items-center gap-1.5">
            <Route size={13} /> {stats.tripsThisMonth} viaggi questo mese
          </span>
          <span className="flex items-center gap-1.5">
            <Euro size={13} /> {euro(stats.costThisMonth, true)} questo mese
          </span>
        </div>
        <div className="mt-2.5 flex items-center justify-end gap-1.5">
          {!isActive && (
            <Button
              size="sm"
              onClick={() =>
                void settingsRepo
                  .update({ activeCompanyId: company.id })
                  .catch(reportFailure('Non è stato possibile cambiare azienda attiva.'))
              }
            >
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
