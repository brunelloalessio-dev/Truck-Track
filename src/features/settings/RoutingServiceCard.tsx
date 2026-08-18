import { ExternalLink, Info } from 'lucide-react'
import { Badge, Card, CardBody, CardHeader, Field, Input } from '@/components/ui'
import { settingsRepo } from '@/db/repositories'
import type { Settings } from '@/entities/types'

export function RoutingServiceCard({ settings }: { settings: Settings }) {
  const configured = settings.orsApiKey.trim().length > 0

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
        <Field
          label="Chiave API"
          hint="Resta salvata solo su questo computer e non viene mai inviata altrove."
        >
          <Input
            type="password"
            value={settings.orsApiKey}
            onChange={(event) => void settingsRepo.update({ orsApiKey: event.target.value })}
            placeholder="Incolla qui la chiave gratuita di OpenRouteService"
            className="font-mono text-[14px]"
          />
        </Field>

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
              <a
                href="https://openrouteservice.org/dev/#/signup"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 touch:min-h-11 text-primary hover:underline mt-2"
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
