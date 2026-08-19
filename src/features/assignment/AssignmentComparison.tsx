import { ArrowRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { duration, euro, km } from '@/lib/format'

/** Il totale di una ripartizione, quella di adesso o quella proposta. */
export interface PlanTotals {
  cost: number
  distanceM: number
  durationS: number
  /** Quanti mezzi portano almeno una tappa. */
  vehicles: number
  unassigned: number
  /** Falso quando qualche mezzo è oltre la propria capacità: allora il costo non è confrontabile. */
  feasible: boolean
}

export interface AssignmentComparisonProps {
  before: PlanTotals
  after: PlanTotals
}

interface Row {
  label: string
  before: string
  after: string
  delta: number
}

/**
 * Il confronto fra la ripartizione di adesso e quella proposta.
 *
 * **I due lati sono stimati allo stesso modo**, ed è la sola forma in cui il confronto significhi
 * qualcosa: se il «prima» venisse dal percorso reale già calcolato e il «dopo» da una stima in linea
 * d'aria, la differenza mescolerebbe due metodi di misura con due ripartizioni, e nessuno saprebbe
 * quale dei due l'ha prodotta. Entrambi passano da `evaluatePlan`.
 *
 * Il colore dice uno stato — un costo che sale — ed è uno dei casi che
 * [D12](../../../docs/work-plan/00-decisioni-tecniche.md) ammette esplicitamente.
 */
export function AssignmentComparison({ before, after }: AssignmentComparisonProps) {
  const rows: Row[] = [
    {
      label: 'Costo stimato',
      before: euro(before.cost),
      after: euro(after.cost),
      delta: after.cost - before.cost,
    },
    {
      label: 'Distanza',
      before: km(before.distanceM, 0),
      after: km(after.distanceM, 0),
      delta: after.distanceM - before.distanceM,
    },
    {
      label: 'Durata di guida',
      before: duration(before.durationS),
      after: duration(after.durationS),
      delta: after.durationS - before.durationS,
    },
  ]

  return (
    <div className="rounded-[14px] border border-border bg-surface-2/40 p-3">
      <div className="flex items-baseline justify-between gap-2 mb-2.5">
        <span className="text-[13px] uppercase tracking-wide text-subtle font-medium">
          Adesso, e come sarebbe
        </span>
        <span className="text-[13px] text-muted tnum">
          {before.vehicles} → {after.vehicles} mezzi
        </span>
      </div>

      {/* **Una colonna sola sotto la soglia, e non due.** La tabella delle griglie manda le tessere
          numeriche a `grid-cols-2`, ma quelle sono tessere da **un numero**: qui ciascuna ne porta
          due con una freccia in mezzo — «2.364,80 € → 1.749,16 €» — e a 375 px in mezza larghezza
          andrebbero a capo in tre righe. Sopra la soglia sono tre, perché la finestra a `tablet` è
          già larga 720 px. */}
      <dl className="grid grid-cols-1 tablet:grid-cols-3 gap-2">
        {rows.map((row) => (
          <div key={row.label} className="rounded-lg bg-surface border border-border p-2 min-w-0">
            <dt className="text-[13px] text-subtle">{row.label}</dt>
            <dd className="flex items-center gap-1.5 mt-0.5 text-[15px] tnum">
              <span className="text-muted line-through decoration-1">{row.before}</span>
              <ArrowRight size={12} className="text-subtle shrink-0" />
              <span
                className={cn(
                  'font-semibold',
                  row.delta > 0 ? 'text-danger' : row.delta < 0 ? 'text-success' : 'text-fg',
                )}
              >
                {row.after}
              </span>
            </dd>
          </div>
        ))}
      </dl>

      {/*
        **Un'assegnazione che sfonda le capacità non ha un costo confrontabile**, e tacerlo sarebbe
        il peggior modo di presentare questa schermata: la ripartizione automatica rispetta i
        vincoli, quindi contro un giro impossibile risulta quasi sempre **più cara** — e sembrerebbe
        aver peggiorato le cose invece di aver reso il viaggio fattibile.
      */}
      {!before.feasible && (
        <p className="text-[13px] text-warn mt-2">
          La ripartizione di adesso supera la capacità di almeno un mezzo: il costo di sinistra è
          quello di un giro che non si può fare.
        </p>
      )}

      {after.unassigned > 0 && (
        <p className="text-[13px] text-warn mt-2">
          {after.unassigned} tappe resterebbero senza mezzo, e il costo qui sopra non le comprende.
        </p>
      )}
    </div>
  )
}
