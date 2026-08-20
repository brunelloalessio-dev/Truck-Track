import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, ExternalLink, Info, XCircle } from 'lucide-react'
import { Badge, Button, Field, Input, Spinner } from '@/components/ui'
import { useOrsApiKey } from '@/app/data'
import { apiKeyForRequests, setOrsApiKey } from '@/services/apiKey'
import { checkOrsApiKey } from '@/services/geocoding'
import { SetupNav } from './SetupNav'
import { SetupStepLayout } from './SetupStepLayout'
import { RouteArt } from './art/RouteArt'

export interface ApiKeyStepProps {
  onNext: () => void
  onBack: () => void
}

/** L'esito della verifica dal vivo. `'unreachable'` non arriva dal servizio: lo deduce il `catch`. */
type Verification = 'idle' | 'checking' | 'valid' | 'invalid' | 'unreachable'

/**
 * Passo 5 — la chiave del servizio di itinerari.
 *
 * **Saltabile, con il perché in una riga**: senza chiave le distanze sono stimate in linea d'aria
 * con un fattore di allungamento di 1,32, e ogni costo che l'applicazione mostra poggia su quella
 * stima. Non è un guasto — l'applicazione funziona — ma è una precisione diversa, e chi non lo sa
 * legge quei numeri come se fossero misurati.
 *
 * **Questo passo non scrive in archivio**, ed è l'unico dei cinque. La chiave sta in `localStorage`
 * e non nelle tabelle Dexie, perché un file di backup si passa a un collega e una chiave personale
 * non deve viaggiarci dentro ([D28](../../../docs/work-plan/00-decisioni-tecniche.md)). Ne segue
 * che si salva **a ogni tasto**: non c'è una conferma da intercettare, e «Salta» non cancella ciò
 * che è già stato scritto.
 */
export function ApiKeyStep({ onNext, onBack }: ApiKeyStepProps) {
  const apiKey = useOrsApiKey()
  const requestKey = apiKeyForRequests(apiKey)
  const configured = requestKey !== undefined

  const [verification, setVerification] = useState<Verification>('idle')
  const controllerRef = useRef<AbortController | null>(null)

  // L'esito appartiene alla chiave che l'ha prodotto: digitare un carattere lo rende obsoleto, e
  // una richiesta in volo va annullata — altrimenti «Chiave valida» resta a schermo per una chiave
  // che non è più quella verificata. Stessa forma di `RoutingServiceCard`.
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
      // L'annullamento non è un errore da mostrare: è la richiesta superata, e chi l'ha superata
      // sa già perché.
      if (controller.signal.aborted) return
      setVerification('unreachable')
    }
  }

  return (
    <SetupStepLayout
      art={<RouteArt />}
      title="Itinerari veri, invece che stimati"
      description="Senza chiave le distanze sono calcolate in linea d'aria e allungate di un fattore fisso: ogni costo poggia su quella stima. Con la chiave gratuita gli itinerari seguono le strade, sul profilo del mezzo."
      footnote="La chiave resta su questo browser e non entra nel file di backup: dopo un ripristino, o su un altro computer, va reinserita. Puoi saltare adesso e inserirla dalle impostazioni."
    >
      <Field label="Chiave API" hint="Si salva mentre la incolli: non serve confermare.">
        <div className="flex gap-2">
          <Input
            type="password"
            value={apiKey}
            onChange={(event) => setOrsApiKey(event.target.value)}
            placeholder="Incolla qui la chiave gratuita di OpenRouteService"
            className="font-mono text-[14px]"
            autoFocus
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

      {/* 24 px per lato è il minimo con il mouse, 44 con un dito: senza `min-h-6` un collegamento
          in mezzo al testo ne misura 23, e uno sotto misura non si vede senza misurarlo. */}
      <a
        href="https://openrouteservice.org/dev/#/signup"
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1 min-h-6 touch:min-h-11 text-[15px] text-primary hover:underline"
      >
        Richiedi una chiave gratuita <ExternalLink size={12} />
      </a>

      <SetupNav onBack={onBack} onSkip={onNext} onConfirm={onNext} confirmLabel="Continua" />
    </SetupStepLayout>
  )
}
