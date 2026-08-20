import { Link } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { Button } from '@/components/ui'
import { NEW_TRIP_LINK } from '@/features/trips/newTripLink'
import { SetupStepLayout } from './SetupStepLayout'
import { ReadyArt } from './art/ReadyArt'

export interface DoneStepProps {
  companyName: string
  personal: boolean
  onBack: () => void
}

/**
 * La schermata finale: che cosa si può fare adesso.
 *
 * **Il collegamento al primo viaggio apre il form, non la pagina che lo contiene.** «Senza aprire un
 * form da solo» è la definizione di completato dello Step 18, e lasciare l'utente su un elenco vuoto
 * con un pulsante da trovare sarebbe l'ultimo passo indovinato di un percorso nato per toglierli
 * tutti.
 *
 * Le altre due voci non sono un menu: sono le due cose che a questo punto restano davvero da fare,
 * ed è il motivo per cui non ce ne sono cinque.
 */
export function DoneStep({ companyName, personal, onBack }: DoneStepProps) {
  return (
    <SetupStepLayout
      art={<ReadyArt />}
      title="Tutto pronto"
      description={
        <>
          <span className="text-fg font-medium">{companyName}</span> ha un punto di partenza e un
          mezzo: basta per pianificare un viaggio e vederne distanza, durata e costo.
        </>
      }
      footnote={
        personal
          ? 'Da qui in poi: aggiungi altri mezzi da «I tuoi mezzi», e il comparatore ti dirà con quale conviene partire.'
          : 'Da qui in poi: gli altri mezzi si aggiungono dalla flotta, e con più di uno la ripartizione divide le tappe da sola.'
      }
    >
      <div className="grid gap-2">
        <Link to={NEW_TRIP_LINK} className="contents">
          <Button variant="primary" className="w-full">
            <Plus size={16} /> Pianifica il primo viaggio
          </Button>
        </Link>
        <Link to="/fleet" className="contents">
          <Button className="w-full">
            {personal ? 'Aggiungi un altro mezzo' : 'Completa la flotta'}
          </Button>
        </Link>
        <Link to="/" className="contents">
          <Button variant="ghost" className="w-full">
            Vai al cruscotto
          </Button>
        </Link>
      </div>

      <div className="mt-2 flex">
        <Button variant="ghost" size="sm" onClick={onBack}>
          <ArrowLeft size={15} /> Torna indietro
        </Button>
      </div>
    </SetupStepLayout>
  )
}
