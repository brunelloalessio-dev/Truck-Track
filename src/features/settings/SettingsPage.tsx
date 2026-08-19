import { PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useSettings } from '@/app/data'
import { ApiCacheCard } from './ApiCacheCard'
import { ArchiveCard } from './ArchiveCard'
import { DataManagementCard } from './DataManagementCard'
import { FuelPricesCard } from './FuelPricesCard'
import { OperatingCostsCard } from './OperatingCostsCard'
import { RoutingServiceCard } from './RoutingServiceCard'

export function SettingsPage() {
  const settings = useSettings()

  return (
    <PageContainer>
      <PageHeader title="Impostazioni" subtitle="Valori globali validi per tutte le aziende" />
      <div className="grid gap-4 desktop:grid-cols-2 max-w-5xl">
        <FuelPricesCard settings={settings} />
        <OperatingCostsCard settings={settings} />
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
