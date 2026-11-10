import { useCompany } from '@/app/data'
import { canHaveCarriers } from '@/entities/carrier'

/**
 * La voce «confronta con un vettore» si mostra a un titolare che può averne.
 *
 * **La specie decide, non un controllo scritto a parte** (decisione 5 dello Step 19): la regola sta
 * in `canHaveCarriers`, parente di `activeCostItems`. Finché il titolare non si è caricato la voce
 * non c'è: meglio una voce che compare un istante dopo che una che compare e poi sparisce.
 */
export function useCanCompareCarrier(companyId: string | undefined): boolean {
  const company = useCompany(companyId)
  return company !== undefined && canHaveCarriers(company.kind)
}
