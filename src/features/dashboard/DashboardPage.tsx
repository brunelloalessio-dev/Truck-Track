import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button, Card, CardBody, CardHeader, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompany, useActiveCompanyId, useVehicles } from '@/app/data'
import { CostTrendChart } from '@/features/reports/CostTrendChart'
import { useReportData } from '@/features/reports/useReportData'
import { DashboardKpis } from './DashboardKpis'
import { FleetSnapshot } from './FleetSnapshot'
import { UpcomingTrips } from './UpcomingTrips'
import { PrintPageButton } from '@/features/export'
import { UpcomingDuties } from '@/features/maintenance/UpcomingDuties'
import { SetupChecklist } from './SetupChecklist'

export function DashboardPage() {
  const companyId = useActiveCompanyId()
  const company = useActiveCompany()
  const vehicles = useVehicles(companyId)
  const data = useReportData()

  return (
    <PageContainer>
      <PageHeader
        title={company?.name ?? 'Cruscotto'}
        subtitle="Panoramica di flotta, viaggi e costi"
        actions={
          <>
            <PrintPageButton />
            <Link to="/trips" className="no-print">
              <Button variant="primary">
                <Plus size={16} /> Pianifica viaggio
              </Button>
            </Link>
          </>
        }
      />

      {/* Sopra i KPI, e non in fondo: quando manca qualcosa, quattro numeri a zero non sono la
          prima cosa da leggere — sono la conseguenza di ciò che questo riquadro spiega. */}
      <SetupChecklist />

      <DashboardKpis
        data={data}
        fleetSize={vehicles.length}
        activeVehicles={vehicles.filter((vehicle) => vehicle.status === 'active').length}
      />

      <div className="flex-1 grid gap-4 desktop:grid-cols-3 content-start">
        <Card className="desktop:col-span-2">
          <CardHeader
            title="Andamento dei costi"
            subtitle="Ripartiti per voce, ultimi otto mesi"
            action={
              <Link
                to="/reports"
                className="inline-flex items-center min-h-6 touch:min-h-11 text-[14px] text-primary hover:underline"
              >
                Vedi i report
              </Link>
            }
          />
          <CardBody>
            <CostTrendChart data={data.monthly} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Composizione della flotta" subtitle={`${vehicles.length} mezzi`} />
          <CardBody>
            <FleetSnapshot vehicles={vehicles} />
          </CardBody>
        </Card>

        {/* Il riquadro occupa due colonne su tre perché ogni riga porta un intestatario, uno stato
            e un importo: stretto, il nome del mezzo verrebbe troncato proprio dove serve. */}
        <Card className="desktop:col-span-2">
          <CardHeader
            title="Incombenze"
            subtitle="Scadenze entro 30 giorni e arretrati, su tutte le aziende"
            action={
              <Link
                to="/maintenance"
                // `touch:min-w-11` oltre all'altezza: misurato a 375 px, «Vedi tutte» è largo
                // 43 px — uno sotto il minimo, e un pixel sotto misura è sotto misura.
                className="inline-flex items-center justify-center min-h-6 min-w-6 touch:min-h-11 touch:min-w-11 text-[14px] text-primary hover:underline"
              >
                Vedi tutte
              </Link>
            }
          />
          <CardBody>
            <UpcomingDuties />
          </CardBody>
        </Card>

        <Card className="desktop:col-span-3">
          <CardHeader title="Prossimi viaggi" subtitle="Bozze e viaggi già pianificati" />
          <CardBody>
            <UpcomingTrips summaries={data.summaries} />
          </CardBody>
        </Card>
      </div>
    </PageContainer>
  )
}
