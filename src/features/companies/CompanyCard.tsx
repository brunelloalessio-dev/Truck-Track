import { Euro, Pencil, Route, Trash2, Truck } from 'lucide-react'
import { Badge, Button, Card, useConfirm } from '@/components/ui'
import { useVehicles } from '@/app/data'
import { companyRepo, settingsRepo } from '@/db/repositories'
import { reportFailure, showError } from '@/app/errors'
import { euro } from '@/lib/format'
import { CompanyMark } from './CompanyMark'
import { useCompanyStats } from './useCompanyStats'
import type { Company } from '@/entities/company'
import { toast } from 'sonner'

export interface CompanyCardProps {
  company: Company
  isActive: boolean
  onEdit: () => void
}

/**
 * Che cosa sparisce eliminando un titolare, detto con le parole della sua specie.
 *
 * **L'elenco è stato riletto contro `companyRepo.remove`, tabella per tabella**, ed è la seconda
 * volta: la frase aveva già mancato tre tabelle quando i blocchi 4 e 5 ne avevano aggiunte cinque.
 * Le quattordici che la transazione svuota sono `companies`, `depots`, `vehicles`, `places`,
 * `trips`, `stops`, `routes`, `drivers`, `maintenanceRecords`, `maintenanceSchedules`,
 * `fuelPrices`, `companySettings`, e dallo Step 19 `carriers` e `carrierRateCards`. **Il garage non
 * nomina i vettori**, per lo stesso motivo degli autisti: non può averne.
 *
 * **Il garage non nomina gli autisti**, e non è una dimenticanza: la tabella si svuota lo stesso —
 * `remove` non guarda la specie — ma nell'area personale l'anagrafica degli autisti non esiste
 * nemmeno come voce di menu, quindi nominarla vorrebbe dire promettere la cancellazione di qualcosa
 * che chi legge non ha mai visto. Una conferma che dichiara **meno** di quello che succede è il
 * difetto di prima; una che dichiara cose che non esistono è rumore, e insegna a non leggerla.
 */
function removalDescription(company: Company, vehicleCount: number): string {
  const tail =
    "tutti i viaggi, il registro delle manutenzioni con le sue scadenze, e i prezzi dei carburanti e le tariffe. L'operazione non è reversibile."
  return company.kind === 'personal'
    ? `Verranno eliminati anche ${vehicleCount} mezzi, i punti di partenza, i luoghi preferiti, ${tail}`
    : `Verranno eliminati anche ${vehicleCount} mezzi, gli autisti, le sedi, i luoghi della rubrica, i vettori con i loro listini, ${tail}`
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

  const personal = company.kind === 'personal'
  const subject = personal ? 'garage' : 'azienda'

  const remove = async () => {
    const confirmed = await confirm({
      title: `Eliminare "${company.name}"?`,
      description: removalDescription(company, vehicles.length),
      confirmLabel: `Elimina ${subject}`,
      tone: 'danger',
    })
    if (!confirmed) return
    try {
      await companyRepo.remove(company.id)
      toast.success(`"${company.name}" ${personal ? 'eliminato' : 'eliminata'}.`)
    } catch (error) {
      showError(error, `Non è stato possibile eliminare ${personal ? 'il garage' : "l'azienda"}.`)
    }
  }

  return (
    <Card className="p-4">
      <div className="flex items-start gap-3">
        <CompanyMark company={company} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="text-[16px] font-semibold truncate">{company.name}</h3>
            {isActive && <Badge tone="primary">{personal ? 'Attivo' : 'Attiva'}</Badge>}
          </div>
          {/* **Un garage non ha partita IVA né sede legale**, e il dialogo non gliele chiede
              nemmeno: due righe vuote sotto il nome — un trattino e «Partita IVA non inserita» —
              sarebbero un promemoria di compilare campi che non esistono. Un'azienda le tiene,
              perché lì il vuoto è un dato mancante davvero. */}
          {!personal && (
            <>
              <p className="text-[14px] text-muted truncate mt-0.5">{company.address || '—'}</p>
              <p className="text-[13px] text-subtle mt-0.5">
                {company.vat || 'Partita IVA non inserita'}
              </p>
            </>
          )}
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
                  .catch(reportFailure('Non è stato possibile cambiare titolare attivo.'))
              }
            >
              {personal ? 'Rendi attivo' : 'Rendi attiva'}
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onEdit}
            aria-label={`Modifica ${subject}`}
          >
            <Pencil size={14} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => void remove()}
            aria-label={`Elimina ${subject}`}
            className="hover:text-danger"
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
    </Card>
  )
}
