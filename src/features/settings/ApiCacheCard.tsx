import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { Button, Card, CardBody, CardHeader } from '@/components/ui'
import { cacheStats, clearCache, usageToday, type UsageSummary } from '@/services/cache'
import { num } from '@/lib/format'

const KIND_LABELS: Record<string, string> = {
  geocode: 'Ricerche indirizzo',
  reverse: 'Coordinate → indirizzo',
  route: 'Itinerari',
  matrix: 'Matrici distanze',
}

/** Rende visibile quanta quota è stata risparmiata: senza numeri la cache è un atto di fede. */
export function ApiCacheCard() {
  const [stats, setStats] = useState({
    entries: 0,
    byKind: {} as Record<string, number>,
    savedCalls: 0,
  })
  const [usage, setUsage] = useState<UsageSummary[]>([])

  const refresh = () => {
    void cacheStats().then(setStats)
    void usageToday().then(setUsage)
  }

  useEffect(refresh, [])

  const callsToday = usage.reduce((sum, row) => sum + row.calls, 0)
  const hitsToday = usage.reduce((sum, row) => sum + row.cacheHits, 0)

  return (
    <Card>
      <CardHeader
        title="Consumo dei servizi esterni"
        subtitle="Ogni chiamata evitata è quota che resta disponibile"
        action={
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              void clearCache().then(refresh)
            }}
          >
            <Trash2 size={14} /> Svuota cache
          </Button>
        }
      />
      <CardBody>
        {/* Stesso motivo delle tessere dei report: a 1024 px questa scheda è larga 331 px e tre
            colonne fanno 100 px l'una, dove la sola parola «MEMORIZZATE» a 13 px spaziati ne chiede
            96 e ne dipingeva 20 fuori. Il pavimento è più basso perché il contenuto è più corto. */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(140px,100%),1fr))] gap-3 mb-4">
          <div className="rounded-xl border border-border bg-surface-2 p-3">
            <p className="text-[13px] uppercase tracking-wide text-subtle">Chiamate oggi</p>
            <p className="text-[28px] font-semibold tnum mt-1">{callsToday}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface-2 p-3">
            <p className="text-[13px] uppercase tracking-wide text-subtle">Servite da cache</p>
            <p className="text-[28px] font-semibold tnum mt-1 text-success">{hitsToday}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface-2 p-3">
            <p className="text-[13px] uppercase tracking-wide text-subtle">Voci memorizzate</p>
            <p className="text-[28px] font-semibold tnum mt-1">{num(stats.entries)}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          {Object.entries(stats.byKind).map(([kind, count]) => (
            <div key={kind} className="flex items-center justify-between text-[14px]">
              <span className="text-muted">{KIND_LABELS[kind] ?? kind}</span>
              <span className="tnum">{count} voci</span>
            </div>
          ))}
          {stats.entries === 0 && (
            <p className="text-[14px] text-subtle">
              Nessuna risposta ancora memorizzata. La cache si popola al primo utilizzo.
            </p>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
