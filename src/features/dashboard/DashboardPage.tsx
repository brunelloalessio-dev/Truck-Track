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
          <Link to="/trips">
            <Button variant="primary">
              <Plus size={16} /> Pianifica viaggio
            </Button>
          </Link>
        }
      />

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
                className="inline-flex items-center touch:min-h-11 text-[14px] text-primary hover:underline"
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
