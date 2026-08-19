import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronDown } from 'lucide-react'
import { useActiveCompanyId, useCompanies } from '@/app/data'
import { settingsRepo } from '@/db/repositories'
import { reportFailure } from '@/app/errors'

/**
 * Selettore dell'azienda attiva.
 *
 * La versione precedente chiudeva l'elenco con `onBlur` più un rinvio, e sceglieva la voce con
 * `onMouseDown`: da tastiera era **impossibile** cambiare azienda, non difficile. Invio non
 * attivava niente perché non c'era un gestore del click, e tabulare dentro l'elenco lo smontava
 * dopo 120 ms. Trattandosi della barra superiore, il difetto era su ogni schermata.
 *
 * Le voci sono un gruppo a scelta singola e non semplici pulsanti: è ciò che sono davvero, e chi
 * usa un lettore di schermo sente quale azienda è selezionata invece di un elenco di comandi.
 */
export function CompanySwitcher() {
  const companies = useCompanies()
  const activeId = useActiveCompanyId()
  const active = companies.find((company) => company.id === activeId)

  return (
    <DropdownMenu.Root>
      {/* `min-w-0` non è decorativo: senza, questo pulsante non scende mai sotto la larghezza del
          nome dell'azienda, e a 375 px la barra superiore sborda di 4 px — misurati — appena le si
          aggiunge un'altra pastiglia. Con `min-w-0` il nome si accorcia con i puntini soltanto
          quando lo spazio manca davvero, e a schermo largo non cambia niente. */}
      <DropdownMenu.Trigger className="h-9 touch:min-h-11 min-w-0 pl-2 pr-2.5 rounded-lg flex items-center gap-2.5 border border-border bg-surface-2 hover:border-border-strong transition-colors">
        {active?.logo ? (
          <img
            src={active.logo}
            alt=""
            className="h-6 w-6 rounded-md object-contain bg-surface-2 border border-border shrink-0"
          />
        ) : (
          <span className="h-6 w-6 rounded-md grid place-items-center text-[13px] font-bold bg-primary text-primary-fg shrink-0">
            {active?.name.slice(0, 1).toUpperCase() ?? '?'}
          </span>
        )}
        <span className="text-[15px] font-medium max-w-32 tablet:max-w-44 truncate">
          {active?.name ?? 'Nessuna azienda'}
        </span>
        <ChevronDown size={14} className="text-subtle" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={6}
          className="w-64 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-surface shadow-[var(--shadow-lg)] p-1.5 z-40 data-[state=open]:animate-in"
        >
          <DropdownMenu.Label className="px-2 py-1.5 text-[13px] uppercase tracking-wide text-subtle font-medium">
            Aziende
          </DropdownMenu.Label>

          <DropdownMenu.RadioGroup
            value={activeId ?? ''}
            onValueChange={(id) =>
              void settingsRepo
                .update({ activeCompanyId: id })
                .catch(reportFailure('Non è stato possibile cambiare azienda attiva.'))
            }
          >
            {companies.map((company) => (
              <DropdownMenu.RadioItem
                key={company.id}
                value={company.id}
                className="w-full h-9 touch:min-h-11 px-2 rounded-lg flex items-center gap-2.5 outline-none data-[highlighted]:bg-surface-3 transition-colors cursor-pointer"
              >
                {company.logo ? (
                  <img
                    src={company.logo}
                    alt=""
                    className="h-5 w-5 rounded object-contain bg-surface-2 border border-border shrink-0"
                  />
                ) : (
                  <span className="h-5 w-5 rounded grid place-items-center text-[12px] font-bold bg-primary text-primary-fg shrink-0">
                    {company.name.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span className="text-[15px] truncate flex-1 text-left">{company.name}</span>
                <DropdownMenu.ItemIndicator>
                  <Check size={14} className="text-primary shrink-0" />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
