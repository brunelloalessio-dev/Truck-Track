import { BarChart3, Euro, Gauge, Package, Route } from 'lucide-react'
import { Card, CardBody, CardHeader, EmptyState, PageHeader, Stat } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { euro, monthLabel, num, percent } from '@/lib/format'
import { CostTrendChart } from './CostTrendChart'
import { DeliveryHeatmap } from './DeliveryHeatmap'
import { DistanceChart } from './DistanceChart'
import { MaintenanceReportSection } from './MaintenanceReportSection'
import { OptimizationSuggestions } from './OptimizationSuggestions'
import { ReportsExportMenu } from '@/features/export'
import { ReportFilters } from './ReportFilters'
import { TopStopsTable } from './TopStopsTable'
import { VehicleKmTrendChart } from './VehicleKmTrendChart'
import { VehicleUsageTable } from './VehicleUsageTable'
import { WeekdayChart } from './WeekdayChart'
import { useReportData } from './useReportData'
import { useReportFilters } from './useReportFilters'

export function ReportsPage() {
  const { filters, update, toggleVehicle, reset, active } = useReportFilters()
  const data = useReportData(filters)

  if (data.totals.trips === 0 && !active) {
    return (
      <PageContainer>
        <PageHeader title="Report" />
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<BarChart3 size={20} />}
            title="Ancora nessun dato da analizzare"
            description="I grafici si popolano man mano che vengono registrati viaggi con percorsi calcolati."
          />
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        title="Report"
        subtitle={`Andamento da ${monthLabel(data.range.from)} a ${monthLabel(data.range.to)}`}
        actions={data.totals.trips > 0 ? <ReportsExportMenu data={data} /> : undefined}
      />

      <ReportFilters
        filters={filters}
        onChange={update}
        onToggleVehicle={toggleVehicle}
        onReset={reset}
        active={active}
        vehicles={data.vehicles}
      />

      {data.totals.trips === 0 ? (
        <EmptyState
          icon={<BarChart3 size={20} />}
          title="Nessun viaggio in questo filtro"
          description="Prova ad allargare l'intervallo di date o i mezzi selezionati."
        />
      ) : (
        <>
          {/* Cinque tessere a colonne fisse non stanno in piedi a 1024 px: la pagina ne ha 796 e cinque
              colonne fanno 140 px l'una, mentre «66.306 km» a 28 px ne chiede 150 con i margini della
              scheda. Il numero finiva **dipinto fuori dalla propria tessera**, di 9-12 px, misurati.
              Il conteggio delle colonne lo fa la larghezza disponibile con un pavimento sotto cui non
              si scende: 2 colonne a 375, 3 a 768, 4 a 1024, 5 da 1150 in su. È la stessa forma già in
              uso per le griglie di schede, applicata a tessere che hanno un pavimento più basso. */}
          <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(160px,100%),1fr))] mb-5">
            <Stat
              label="Costo totale"
              value={euro(data.totals.cost, true)}
              icon={<Euro size={15} />}
              tone="primary"
            />
            <Stat
              label="Ultimo mese"
              value={euro(data.monthly.at(-1)?.costo ?? 0, true)}
              hint={
                data.deltaCost !== 0
                  ? `${data.deltaCost > 0 ? '+' : ''}${percent(data.deltaCost, 1)} sul mese precedente`
                  : undefined
              }
              tone={data.deltaCost > 0 ? 'danger' : 'success'}
            />
            <Stat
              label="Distanza"
              value={num(data.totals.km, 0)}
              unit="km"
              icon={<Gauge size={15} />}
            />
            <Stat label="Viaggi" value={data.totals.trips} icon={<Route size={15} />} />
            <Stat
              label="Costo per consegna"
              value={euro(data.totals.costPerDelivery)}
              hint={`${data.totals.deliveries} consegne`}
              icon={<Package size={15} />}
            />
          </div>

          <div className="grid gap-4 desktop:grid-cols-3">
            <Card className="desktop:col-span-2">
              <CardHeader
                title="Costi mensili per voce"
                subtitle="Carburante, pedaggi, autista e usura"
              />
              <CardBody>
                <CostTrendChart data={data.monthly} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Distribuzione settimanale"
                subtitle="Su quali giorni si concentra il lavoro"
              />
              <CardBody>
                <WeekdayChart data={data.weekdays} />
              </CardBody>
            </Card>

            <Card className="desktop:col-span-2">
              <CardHeader
                title="Confronto tra mezzi"
                subtitle="Utilizzo, costo chilometrico e consumo reale"
              />
              <CardBody>
                <VehicleUsageTable rows={data.usage} />
              </CardBody>
            </Card>

            <Card>
              <CardHeader
                title="Tappe più visitate"
                subtitle="Candidate all'accorpamento dei giri"
              />
              <CardBody>
                <TopStopsTable rows={data.stops} />
              </CardBody>
            </Card>

            <Card className="desktop:col-span-3">
              <CardHeader title="Chilometri percorsi per mese" />
              <CardBody>
                <DistanceChart data={data.monthly} />
              </CardBody>
            </Card>

            <Card className="desktop:col-span-3">
              <CardHeader
                title="Chilometri mensili per mezzo"
                subtitle="Fino a quattro mezzi: i selezionati, o i più utilizzati"
              />
              <CardBody>
                <VehicleKmTrendChart
                  points={data.vehicleKm.points}
                  series={data.vehicleKm.series}
                />
              </CardBody>
            </Card>

            <div className="desktop:col-span-3">
              <DeliveryHeatmap data={data} />
            </div>

            <div className="desktop:col-span-3">
              <OptimizationSuggestions data={data} />
            </div>
          </div>

          <MaintenanceReportSection />
        </>
      )}
    </PageContainer>
  )
}
