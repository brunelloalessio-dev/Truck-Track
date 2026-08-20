import type { Company, Settings } from '@/entities/company'

/**
 * Il titolare attivo: quello scelto, oppure un ripiego.
 *
 * **Il ripiego preferisce un'azienda a un garage, e la riga esiste per una falla misurata.**
 * `companyRepo.list()` ordina per **nome**, quindi un `companies[0]?.id` avrebbe eletto un garage
 * chiamato «Auto di casa» a titolare attivo al primo avvio — o ogni volta che `activeCompanyId`
 * punta a un titolare cancellato. Da lì il garage non sarebbe «entrato in una somma aziendale»:
 * sarebbe **diventato** la somma, su ogni schermata, senza che nulla lo segnali
 * ([D39](../../docs/work-plan/00-decisioni-tecniche.md)).
 *
 * Il garage resta comunque raggiungibile — il ripiego non è un divieto, è un ordine di preferenza —
 * e se l'unico titolare è un garage, quello si sceglie: `?? companies[0]?.id` è il caso di chi usa
 * l'applicazione **solo** per i propri mezzi, che è un uso legittimo e non una configurazione a
 * metà.
 *
 * **Sta in una funzione pura e non dentro `useActiveCompanyId`** dal blocco 9 bis: la stessa regola
 * serve anche a `useSetupProgress`, che deve sapere di quale titolare sta misurando l'avanzamento.
 * Due copie di un ordine di preferenza divergono al primo ripensamento, e la copia sbagliata
 * sarebbe quella che riporta il garage in testa.
 */
export function pickActiveCompanyId(
  settings: Pick<Settings, 'activeCompanyId'>,
  companies: readonly Pick<Company, 'id' | 'kind'>[],
): string | undefined {
  if (settings.activeCompanyId && companies.some((c) => c.id === settings.activeCompanyId)) {
    return settings.activeCompanyId
  }
  return companies.find((c) => c.kind === 'business')?.id ?? companies[0]?.id
}
