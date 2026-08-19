import { ExternalLink, Info, KeyRound } from 'lucide-react'
import { Badge, Card, CardBody, CardHeader, Field, Input } from '@/components/ui'
import { useOrsApiKey } from '@/app/data'
import { apiKeyForRequests, setOrsApiKey } from '@/services/apiKey'

export function RoutingServiceCard() {
  const apiKey = useOrsApiKey()
  const configured = apiKeyForRequests(apiKey) !== undefined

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
        <Field label="Chiave API" hint="Resta su questo browser e non viene mai inviata altrove.">
          <Input
            type="password"
            value={apiKey}
            onChange={(event) => setOrsApiKey(event.target.value)}
            placeholder="Incolla qui la chiave gratuita di OpenRouteService"
            className="font-mono text-[14px]"
          />
        </Field>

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
