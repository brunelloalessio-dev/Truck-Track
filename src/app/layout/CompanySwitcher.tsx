import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { ChevronDown } from 'lucide-react'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { settingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'
import { CompanyMark } from '@/features/companies/CompanyMark'
import { CompanySwitcherGroup } from './CompanySwitcherGroup'

/**
 * Selettore del titolare attivo.
 *
 * La versione precedente chiudeva l'elenco con `onBlur` più un rinvio, e sceglieva la voce con
 * `onMouseDown`: da tastiera era **impossibile** cambiare azienda, non difficile. Invio non
 * attivava niente perché non c'era un gestore del click, e tabulare dentro l'elenco lo smontava
 * dopo 120 ms. Trattandosi della barra superiore, il difetto era su ogni schermata.
 *
 * Le voci sono un gruppo a scelta singola e non semplici pulsanti: è ciò che sono davvero, e chi
 * usa un lettore di schermo sente quale azienda è selezionata invece di un elenco di comandi.
 *
 * **Si deve vedere che si sta guardando il proprio**, e il segno è la forma del contrassegno —
 * `CompanyMark`, quadrato per un'azienda e cerchio per un garage. Non una pastiglia accanto al
 * nome: vedi la misura qui sotto.
 */
export function CompanySwitcher() {
  const companies = useCompanies()
  const activeId = useActiveCompanyId()
  const active = companies.find((company) => company.id === activeId)

  const choose = (id: string) =>
    void settingsRepo
      .update({ activeCompanyId: id })
      .catch(reportFailure('Non è stato possibile cambiare titolare attivo.'))

  return (
    <DropdownMenu.Root>
      {/* `min-w-0` non è decorativo: senza, questo pulsante non scende mai sotto la larghezza del
          nome dell'azienda, e a 375 px la barra superiore sborda di 4 px — misurati — appena le si
          aggiunge un'altra pastiglia. Con `min-w-0` il nome si accorcia con i puntini soltanto
          quando lo spazio manca davvero, e a schermo largo non cambia niente. È anche il motivo per
          cui la specie del titolare **non** è un'etichetta in più: quei 4 px sono già spesi. */}
      <DropdownMenu.Trigger className="h-9 touch:min-h-11 min-w-0 pl-2 pr-2.5 rounded-lg flex items-center gap-2.5 border border-border bg-surface-2 hover:border-border-strong transition-colors">
        {active ? (
          <CompanyMark company={active} />
        ) : (
          <span className="h-6 w-6 rounded-md grid place-items-center text-[13px] font-bold bg-primary text-primary-fg shrink-0">
            ?
          </span>
        )}
        <span className="text-[15px] font-medium max-w-32 tablet:max-w-44 truncate">
          {active?.name ?? 'Nessun titolare'}
        </span>
        <ChevronDown size={14} className="text-subtle" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 z-40 data-[state=open]:animate-in"
        >
          {/* Le aziende prima, come nel ripiego di `useActiveCompanyId`: il lavoro è il caso
              frequente, il garage quello che si cerca apposta. */}
          <CompanySwitcherGroup
            label="Aziende"
            companies={companies.filter((company) => company.kind === 'business')}
            value={activeId ?? ''}
            onValueChange={choose}
          />
          <CompanySwitcherGroup
            label="Personale"
            companies={companies.filter((company) => company.kind === 'personal')}
            value={activeId ?? ''}
            onValueChange={choose}
          />
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
