import { Trash2 } from 'lucide-react'
import { Button, Field, Input } from '@/components/ui'
import { cn } from '@/lib/cn'
import { ITALIAN_REGIONS } from '@/entities/carrierRegions'
import type { ZoneDraft } from './rateCardDraft'

export interface ZoneEditorProps {
  zone: ZoneDraft
  /** Le regioni già in un'altra zona del listino: una regione sta in una zona sola. */
  takenElsewhere: ReadonlySet<string>
  onChange: (zone: ZoneDraft) => void
  onRemove: () => void
}

/**
 * Una zona del listino: nome, le tre tariffe — **€ al quintale** a schermo, €/kg nel dato — e le
 * regioni che contiene. Una tariffa lasciata vuota vuol dire «mancante», e non zero: è la
 * differenza che fa dire al confronto «tariffa mancante» invece di far vincere il vettore.
 */
export function ZoneEditor({ zone, takenElsewhere, onChange, onRemove }: ZoneEditorProps) {
  const patch = (changes: Partial<ZoneDraft>) => onChange({ ...zone, ...changes })
  const toggle = (region: string) =>
    patch({
      regions: zone.regions.includes(region)
        ? zone.regions.filter((item) => item !== region)
        : [...zone.regions, region],
    })

  return (
    <div className="rounded-xl border border-border bg-surface p-3 space-y-3 min-w-0">
      <div className="flex items-end gap-2">
        <Field label="Nome della zona" className="flex-1 min-w-0">
          <Input value={zone.name} onChange={(event) => patch({ name: event.target.value })} />
        </Field>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRemove}
          aria-label={`Rimuovi la zona ${zone.name || 'senza nome'}`}
          className="hover:text-danger"
        >
          <Trash2 size={15} />
        </Button>
      </div>

      {/* Tre numeri brevi con etichette brevi, da leggere confrontandoli. */}
      <div className="grid grid-cols-2 tablet:grid-cols-3 gap-3">
        <Field label="Forfait (€)">
          <Input
            inputMode="decimal"
            value={zone.flatRate}
            placeholder="Mancante"
            onChange={(event) => patch({ flatRate: event.target.value })}
          />
        </Field>
        <Field label="2ª fascia (€/q.le)">
          <Input
            inputMode="decimal"
            value={zone.secondBandPerQuintal}
            placeholder="Mancante"
            onChange={(event) => patch({ secondBandPerQuintal: event.target.value })}
          />
        </Field>
        <Field label="Oltre (€/q.le)">
          <Input
            inputMode="decimal"
            value={zone.overPerQuintal}
            placeholder="Mancante"
            onChange={(event) => patch({ overPerQuintal: event.target.value })}
          />
        </Field>
      </div>

      <div>
        <p className="text-[13px] font-medium text-muted mb-1.5">Regioni della zona</p>
        <div className="flex flex-wrap gap-1.5">
          {ITALIAN_REGIONS.map((region) => {
            const selected = zone.regions.includes(region)
            const taken = !selected && takenElsewhere.has(region)
            return (
              <button
                key={region}
                type="button"
                aria-pressed={selected}
                disabled={taken}
                onClick={() => toggle(region)}
                className={cn(
                  'h-8 touch:min-h-11 px-2.5 rounded-lg border text-[13px] transition-colors',
                  selected
                    ? 'bg-primary text-primary-fg border-primary font-medium'
                    : 'border-border bg-surface text-muted hover:border-border-strong',
                  taken && 'opacity-40 pointer-events-none',
                )}
              >
                {region}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
