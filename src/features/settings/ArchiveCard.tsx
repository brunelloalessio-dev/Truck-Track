import { useEffect, useState } from 'react'
import { HardDrive, ShieldCheck } from 'lucide-react'
import { Badge, Button, Card, CardBody, CardHeader } from '@/components/ui'
import {
  estimateArchive,
  persistenceState,
  requestPersistence,
  type ArchiveEstimate,
  type PersistenceState,
} from '@/services/storagePersistence'
import { bytes, percent } from '@/lib/format'

const BADGE = {
  persisted: { tone: 'success', label: 'Conservazione concessa' },
  'best-effort': { tone: 'warn', label: 'Non garantita' },
  unsupported: { tone: 'neutral', label: 'Non dichiarata' },
} as const

const EXPLANATION: Record<PersistenceState, string> = {
  persisted:
    "Il browser ha accettato di conservare l'archivio: non lo rimuoverà per fare spazio. Restano fuori dalla sua promessa il disco rotto, il computer perso e chi svuota i dati del sito a mano — per quelli serve il backup.",
  'best-effort':
    "L'archivio è dichiarato «al meglio possibile»: il browser può rimuoverlo quando lo spazio scarseggia, senza chiedere niente a nessuno. Chiederlo non costa nulla, ma la risposta non dipende da noi.",
  unsupported:
    "Questo browser non dice se conserva l'archivio o no. Non vuol dire che lo cancellerà: vuol dire che non lo promette, e che il backup resta l'unica difesa verificabile.",
}

/**
 * Che cosa il browser garantisce all'archivio, e quanto spazio occupa.
 *
 * Le due cose stanno insieme perché rispondono alla stessa domanda — «i miei dati sono al
 * sicuro qui dentro?» — e nessuna delle due, da sola, ha una risposta utile.
 *
 * Due avvertenze, verificate in [D27](../../../docs/work-plan/00-decisioni-tecniche.md), che
 * questa scheda rispetta alla lettera: `persist()` è **una richiesta**, quindi un «no» è il caso
 * normale e non un guasto; e `estimate()` è **deliberatamente impreciso**, quindi si mostra come
 * ordine di grandezza e non ci si costruiscono sopra soglie di comportamento.
 */
export function ArchiveCard() {
  const [state, setState] = useState<PersistenceState | null>(null)
  const [estimate, setEstimate] = useState<ArchiveEstimate | null>(null)
  const [refused, setRefused] = useState(false)
  const [asking, setAsking] = useState(false)

  useEffect(() => {
    let alive = true
    const read = async () => {
      const [nextState, nextEstimate] = await Promise.all([persistenceState(), estimateArchive()])
      if (!alive) return
      setState(nextState)
      setEstimate(nextEstimate ?? null)
    }
    void read()
    return () => {
      alive = false
    }
    // Una volta sola: la richiesta di conservazione non sposta di un byte lo spazio occupato,
    // e rileggerlo a ogni risposta significherebbe soltanto rifare la stessa domanda.
  }, [])

  /**
   * Qui non c'è un `.catch`, e non è una dimenticanza: `requestPersistence()` non rigetta mai —
   * incarta il proprio errore e risponde `unsupported`, perché un browser che non sa rispondere è
   * un esito da mostrare e non un guasto da segnalare.
   */
  const ask = async () => {
    setAsking(true)
    try {
      // La chiamata parte da dentro il click, che è ciò che Firefox pretende per aprire il
      // proprio pannello. L'esito si mostra qualunque sia: è l'unico modo di sapere com'è andata.
      const answer = await requestPersistence()
      setState(answer)
      setRefused(answer !== 'persisted')
    } finally {
      setAsking(false)
    }
  }

  const badge = state ? BADGE[state] : null
  const used = estimate?.usageBytes
  const quota = estimate?.quotaBytes
  const parts = [
    used === undefined ? undefined : `circa ${bytes(used)} occupati`,
    quota === undefined ? undefined : `su circa ${bytes(quota)} concessi`,
  ].filter((part) => part !== undefined)
  const spaceText = parts.length > 0 ? parts.join(' ') : null
  // La percentuale si mostra solo quando dice qualcosa: sotto lo 0,1% è «0,0%», che occupa
  // spazio per non informare nessuno.
  const ratio = used !== undefined && quota !== undefined && quota > 0 ? used / quota : null
  const share = ratio !== null && ratio >= 0.001 ? ratio : null

  return (
    <Card>
      <CardHeader
        title="Archivio locale"
        subtitle="I dati vivono in questo browser: qui c'è quanto il browser promette e quanto spazio occupano"
        action={badge && <Badge tone={badge.tone}>{badge.label}</Badge>}
      />
      <CardBody className="space-y-3">
        {state && <p className="text-[14px] text-muted leading-relaxed">{EXPLANATION[state]}</p>}

        {state === 'best-effort' && (
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="primary" onClick={() => void ask()} disabled={asking}>
              <ShieldCheck size={15} /> Chiedi di conservare l'archivio
            </Button>
            {refused && (
              <span className="text-[13px] text-subtle">
                Il browser ha deciso di no. Non è un errore e si può riprovare più avanti.
              </span>
            )}
          </div>
        )}

        <div className="rounded-xl border border-border bg-surface-2 p-3">
          <div className="flex items-center gap-2 text-[13px] uppercase tracking-wide text-subtle">
            <HardDrive size={13} /> Spazio
          </div>
          {spaceText === null ? (
            <p className="text-[14px] text-muted mt-1.5">
              Questo browser non dichiara lo spazio occupato.
            </p>
          ) : (
            <>
              <p className="text-[16px] text-fg mt-1.5 tnum">
                {spaceText}
                {share !== null && <span className="text-muted"> · {percent(share, 1)}</span>}
              </p>
              <p className="text-[13px] text-subtle mt-1 leading-relaxed">
                Sono numeri arrotondati apposta dal browser: si leggono come ordine di grandezza,
                non come misura.
              </p>
            </>
          )}
        </div>
      </CardBody>
    </Card>
  )
}
