import { useState } from 'react'
import { useCompany, useDepots, useFuelPrices, useVehicles } from '@/app/data'
import { ApiKeyStep } from './ApiKeyStep'
import { DepotStep } from './DepotStep'
import { DoneStep } from './DoneStep'
import { FuelPricesStep } from './FuelPricesStep'
import { OwnerStep } from './OwnerStep'
import { SetupProgressBar } from './SetupProgressBar'
import { VehicleStep } from './VehicleStep'
import { nextSetupStep, previousSetupStep, type SetupStepId } from './setupSteps'
import type { CompanyKind } from '@/entities/company'

export interface SetupFlowProps {
  /** Il passo da cui si comincia, deciso una volta sola da chi monta: vedi `SetupPage`. */
  initialStep: SetupStepId
  /** Il titolare su cui si sta lavorando, se esiste già. */
  initialCompanyId?: string
  /** La specie da proporre quando il percorso nasce per crearne uno nuovo. */
  initialKind: CompanyKind
}

/**
 * Il percorso: quale passo si vede, e sotto quale titolare si scrive.
 *
 * **Il passo vive in uno `useState` e non si ricalcola dai dati**, ed è la differenza fra un
 * percorso e un elenco di cose mancanti: derivandolo, «Indietro» tornerebbe avanti da solo un
 * istante dopo, perché il passo appena confermato risulta fatto. Chi decide il passo di partenza è
 * `SetupPage`, una volta sola, quando l'archivio ha già risposto.
 *
 * **Un passo per volta, montato e smontato.** Il selettore di posizione del passo 2 crea un'istanza
 * di MapLibre: tenerne cinque montati per non perdere una bozza costerebbe più di quanto valga, e
 * ogni passo salva alla conferma — quindi tornare indietro non trova il vuoto, trova il proprio
 * dato e lo aggiorna.
 */
export function SetupFlow({ initialStep, initialCompanyId, initialKind }: SetupFlowProps) {
  const [step, setStep] = useState<SetupStepId>(initialStep)
  const [companyId, setCompanyId] = useState<string | undefined>(initialCompanyId)
  const [madeDepotId, setMadeDepotId] = useState<string | undefined>(undefined)
  const [madeVehicleId, setMadeVehicleId] = useState<string | undefined>(undefined)

  const readCompany = useCompany(companyId)
  const depots = useDepots(companyId)
  const vehicles = useVehicles(companyId)
  const fuelPrices = useFuelPrices(companyId)

  /*
   * **Il filtro sul titolare non è ridondante, ed è la riga che tiene insieme il resto.**
   * Cambiando `companyId` al passo 1, `useLiveQuery` continua a restituire il risultato del
   * titolare **precedente** finché la query nuova non ha risposto: senza questo filtro, chi crea la
   * seconda azienda vedeva al passo 2 la sede della prima già compilata, e alla conferma il percorso
   * ne avrebbe aggiornata una che non era sua — misurato a schermo, non dedotto.
   *
   * **Si filtra tutto e non solo ciò che si scrive**, perché la regola valga senza eccezioni da
   * ricordare: sul nome e sui prezzi il valore stantio è solo un lampo che si corregge da sé, ma
   * `company.kind` decide anche `personal`, cioè quali voci di costo un mezzo salva.
   */
  const company = readCompany?.id === companyId ? readCompany : undefined
  const ownDepots = depots.filter((item) => item.companyId === companyId)
  const ownVehicles = vehicles.filter((item) => item.companyId === companyId)
  const ownPrices = fuelPrices.filter((item) => item.companyId === companyId)

  /** La riga che **questo** percorso ha scritto, e nessun'altra: vedi `alreadyThere`. */
  const madeDepot = ownDepots.find((item) => item.id === madeDepotId)
  const madeVehicle = ownVehicles.find((item) => item.id === madeVehicleId)

  /*
   * **Un passo obbligatorio già soddisfatto da una riga che non è nata qui non si attraversa**, né
   * avanti né indietro. Senza, capita davvero: chi archivia l'unica sede di un'azienda che ha già
   * dei mezzi torna sul passo 2, lo conferma, e si ritrova al passo 3 con un **mezzo vero**
   * precompilato sotto il titolo «Il primo mezzo» — un aggiornamento in silenzio dove ci si aspetta
   * una creazione. Il percorso guidato modifica solo ciò che ha creato lui.
   */
  const alreadyThere = (id: SetupStepId) =>
    (id === 'depot' && ownDepots.length > 0 && madeDepot === undefined) ||
    (id === 'vehicle' && ownVehicles.length > 0 && madeVehicle === undefined)

  const personal = company?.kind === 'personal'

  const goNext = () => {
    let next = nextSetupStep(step)
    while (alreadyThere(next)) next = nextSetupStep(next)
    setStep(next)
  }

  /*
   * Il passo precedente **raggiungibile**. Non è mai `undefined` fuori dal primo passo: la catena
   * dei salti finisce comunque su `owner`, che è l'unico passo che nessuna riga può rendere
   * superfluo — il nome del titolare si rivede sempre.
   */
  const goBack = () => {
    let previous = previousSetupStep(step)
    while (previous && alreadyThere(previous)) previous = previousSetupStep(previous)
    if (previous) setStep(previous)
  }

  return (
    <div className="animate-in">
      <SetupProgressBar current={step} />

      <div className="mt-6">
        {step === 'owner' ? (
          <OwnerStep
            company={company}
            initialKind={initialKind}
            onSaved={(saved) => {
              setCompanyId(saved.id)
              goNext()
            }}
          />
        ) : !companyId ? null : step === 'depot' ? (
          <DepotStep
            companyId={companyId}
            personal={personal}
            depot={madeDepot}
            onSaved={(saved) => {
              setMadeDepotId(saved.id)
              goNext()
            }}
            onBack={goBack}
          />
        ) : step === 'vehicle' ? (
          <VehicleStep
            companyId={companyId}
            personal={personal}
            vehicle={madeVehicle}
            onSaved={(saved) => {
              setMadeVehicleId(saved.id)
              goNext()
            }}
            onBack={goBack}
          />
        ) : step === 'prices' ? (
          <FuelPricesStep
            companyId={companyId}
            vehicles={ownVehicles}
            prices={ownPrices}
            onNext={goNext}
            onBack={goBack}
          />
        ) : step === 'apiKey' ? (
          <ApiKeyStep onNext={goNext} onBack={goBack} />
        ) : (
          <DoneStep
            companyName={company?.name ?? 'Il titolare'}
            personal={personal}
            onBack={() => setStep('apiKey')}
          />
        )}
      </div>
    </div>
  )
}
