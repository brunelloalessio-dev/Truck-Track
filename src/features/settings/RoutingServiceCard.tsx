import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ExternalLink, Info, KeyRound, XCircle } from 'lucide-react'
import { Badge, Button, Card, CardBody, CardHeader, Field, Input, Spinner } from '@/components/ui'
import { useOrsApiKey } from '@/app/data'
import { apiKeyForRequests, setOrsApiKey } from '@/services/apiKey'
import { checkOrsApiKey } from '@/services/geocoding'
import { currentStorageWords } from '@/lib/storageWords'

/**
 * L'esito della verifica dal vivo, distinto da «configurato» (che dice solo che il campo non è
 * vuoto). `'idle'` copre sia «non ancora verificata» sia «la chiave è cambiata da quando l'ultima
 * verifica è stata fatta» — vedi l'effetto qui sotto.
 */
type Verification = 'idle' | 'checking' | 'valid' | 'invalid' | 'unreachable'

export function RoutingServiceCard() {
  const apiKey = useOrsApiKey()
  const requestKey = apiKeyForRequests(apiKey)
  const configured = requestKey !== undefined

  const [verification, setVerification] = useState<Verification>('idle')
  const controllerRef = useRef<AbortController | null>(null)

  /*
   * **L'esito di una verifica appartiene alla chiave che l'ha prodotto.** Digitare un carattere la
   * rende obsoleta: si torna a `'idle'` e si annulla la richiesta in volo, se c'era — altrimenti un
   * "Chiave valida" resterebbe a schermo per una chiave che non è più quella verificata. La stessa
   * pulizia gira alla chiusura della pagina, che è l'altro momento in cui la verifica deve smettere.
   */
  useEffect(() => {
    setVerification('idle')
    return () => controllerRef.current?.abort()
  }, [apiKey])

  const verify = async () => {
    if (!requestKey) return
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setVerification('checking')
    try {
      const result = await checkOrsApiKey(requestKey, controller.signal)
      if (controller.signal.aborted) return
      setVerification(result)
    } catch {
      // L'annullamento non è un errore da mostrare: è la richiesta superata di regole-codice §
      // Asincronia 1, e chi l'ha superata sa già perché.
      if (controller.signal.aborted) return
      setVerification('unreachable')
    }
  }

  return (
    <Card>
      <CardHeader
        title="Servizio di calcolo itinerari"
        subtitle="OpenRouteService — profilo mezzi pesanti con vincoli di peso e altezza"
        action={
          <Badge tone={configured ? 'success' : 'warn'}>
            {configured ? 'Configurato' : 'Non configurato'}
          </Badge>
        }
      />
      <CardBody className="space-y-3">
        <Field label="Chiave API" hint={currentStorageWords().keyHint}>
          <div className="flex gap-2">
            <Input
              type="password"
              value={apiKey}
              onChange={(event) => setOrsApiKey(event.target.value)}
              placeholder="Incolla qui la chiave gratuita di OpenRouteService"
              className="font-mono text-[14px]"
            />
            <Button
              variant="outline"
              onClick={() => void verify()}
              disabled={!configured || verification === 'checking'}
            >
              {verification === 'checking' ? <Spinner size={14} /> : 'Verifica'}
            </Button>
          </div>
        </Field>

        {verification === 'valid' ? (
          <Badge tone="success">
            <CheckCircle2 size={11} /> Chiave valida
          </Badge>
        ) : verification === 'invalid' ? (
          <Badge tone="danger">
            <XCircle size={11} /> Chiave rifiutata dal servizio
          </Badge>
        ) : verification === 'unreachable' ? (
          <Badge tone="warn">
            <Info size={11} /> Servizio irraggiungibile: riprova più tardi
          </Badge>
        ) : null}

        {/* Non è un dettaglio da lasciar scoprire: chi ripristina un backup su un computer nuovo
            trova tutto tranne questa, e senza avviso lo scopre quando l'itinerario cambia forma. */}
        <div className="flex gap-2.5 rounded-xl border border-border bg-surface-2 p-3">
          <KeyRound size={15} className="text-subtle shrink-0 mt-0.5" />
          <p className="text-[14px] text-muted leading-relaxed">
            <span className="text-fg font-medium">La chiave non entra nel file di backup.</span> Sta
            fuori dall'archivio apposta: un backup si passa a un collega, e una chiave personale non
            deve viaggiarci dentro. Dopo un ripristino, o su un altro computer, va reinserita qui.
          </p>
        </div>

        {!configured && (
          <div className="flex gap-2.5 rounded-xl border border-border bg-surface-2 p-3">
            <Info size={15} className="text-info shrink-0 mt-0.5" />
            <div className="text-[14px] text-muted leading-relaxed">
              <p className="text-fg font-medium mb-1">
                L'applicazione funziona anche senza chiave.
              </p>
              <p>
                Senza chiave gli itinerari sono stimati in linea d'aria con un fattore di
                allungamento, e la ricerca indirizzi usa Nominatim. Inserendo la chiave gratuita si
                ottengono percorsi stradali reali, calcolati sul profilo del mezzo: altezza, peso,
                lunghezza e divieti per i mezzi pesanti.
              </p>
              {/* 24 px per lato è il minimo con il mouse, 44 con un dito. Senza `min-h-6` questo
                  collegamento ne misurava 23: uno sotto, e nessuno se ne accorge senza misurare. */}
              <a
                href="https://openrouteservice.org/dev/#/signup"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 min-h-6 touch:min-h-11 text-primary hover:underline mt-2"
              >
                Richiedi una chiave gratuita <ExternalLink size={11} />
              </a>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  )
}
