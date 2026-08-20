import { PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompany, useCompanySettings, useFuelPrices } from '@/app/data'
import { ApiCacheCard } from './ApiCacheCard'
import { ArchiveCard } from './ArchiveCard'
import { DataManagementCard } from './DataManagementCard'
import { FuelPricesCard } from './FuelPricesCard'
import { OperatingCostsCard } from './OperatingCostsCard'
import { RoutingServiceCard } from './RoutingServiceCard'

/**
 * **Le impostazioni sono di due specie da qui in poi**, e la pagina lo dice invece di lasciarlo
 * dedurre: prezzi e tariffe sono dell'azienda attiva e cambiano cambiandola dalla barra in alto;
 * la chiave del servizio, l'archivio e la cache valgono per tutte —
 * [D33](../../../docs/work-plan/00-decisioni-tecniche.md).
 */
export function SettingsPage() {
  const company = useActiveCompany()
  const rates = useCompanySettings(company?.id)
  const fuelPrices = useFuelPrices(company?.id)

  return (
    <PageContainer>
      <PageHeader
        title="Impostazioni"
        subtitle="Prezzi e costi valgono per l'azienda attiva, il resto per tutte"
      />
      <div className="grid gap-4 desktop:grid-cols-2 max-w-5xl">
        {/* Senza un'azienda non c'è niente di cui impostare i costi, e mostrare campi che non si
            possono salvare sarebbe peggio che non mostrarli. Il resto della pagina resta utile. */}
        {company && (
          <>
            <FuelPricesCard companyId={company.id} companyName={company.name} prices={fuelPrices} />
            <OperatingCostsCard rates={rates} companyName={company.name} kind={company.kind} />
          </>
        )}
        <RoutingServiceCard />
        <ArchiveCard />
        <ApiCacheCard />
        <div className="desktop:col-span-2">
          <DataManagementCard />
        </div>
      </div>
    </PageContainer>
  )
}
