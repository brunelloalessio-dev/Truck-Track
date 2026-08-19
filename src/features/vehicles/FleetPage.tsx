import { useMemo, useState } from 'react'
import { Plus, Truck } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useDrivers, useMaintenanceSchedules, useVehicles } from '@/app/data'
import {
  worstScheduleStatus,
  type OdometerByVehicleId,
} from '@/features/maintenance/scheduleStatus'
import { FleetFilters } from './FleetFilters'
import { VehicleCard } from './VehicleCard'
import { VehicleFormDialog } from './VehicleFormDialog'

export function FleetPage() {
  const companyId = useActiveCompanyId()
  const [showArchived, setShowArchived] = useState(false)
  const vehicles = useVehicles(companyId, { includeArchived: showArchived })
  const drivers = useDrivers(companyId, { includeArchived: true })
  const schedules = useMaintenanceSchedules(companyId)
  const [query, setQuery] = useState('')
  const [typeId, setTypeId] = useState('')
  const [status, setStatus] = useState('')
  const [creating, setCreating] = useState(false)

  const driverNames = useMemo(
    () => new Map(drivers.map((driver) => [driver.id, driver.name])),
    [drivers],
  )

  const odometers = useMemo<OdometerByVehicleId>(
    () => new Map(vehicles.map((vehicle) => [vehicle.id, vehicle.odometerKm])),
    [vehicles],
  )

  /*
   * Le scadenze si raggruppano **una volta sola** per tutta la griglia, invece di lasciare che ogni
   * scheda cerchi le proprie: sono due elenchi già letti, e una ricerca lineare per scheda su una
   * flotta di quaranta mezzi con dieci scadenze ciascuno sarebbe un lavoro quadratico a ogni render.
   */
  const schedulesByVehicle = useMemo(() => {
    const map = new Map<string, typeof schedules>()
    for (const schedule of schedules) {
      if (schedule.subjectKind !== 'vehicle') continue
      const list = map.get(schedule.subjectId) ?? []
      list.push(schedule)
      map.set(schedule.subjectId, list)
    }
    return map
  }, [schedules])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return vehicles.filter((vehicle) => {
      if (typeId && vehicle.typeId !== typeId) return false
      if (status && vehicle.status !== status) return false
      if (!needle) return true
      // Il nome di chi guida resta cercabile: era `vehicle.driverName`, ora arriva dalla rubrica —
      // toglierlo dalla ricerca sarebbe stata una perdita silenziosa di questa migrazione.
      const driverName = vehicle.driverId ? driverNames.get(vehicle.driverId) : undefined
      return [vehicle.name, vehicle.plate, vehicle.brand, vehicle.model, driverName]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle))
    })
  }, [vehicles, query, typeId, status, driverNames])

  return (
    <PageContainer>
      <PageHeader
        title="Flotta"
        subtitle={`${vehicles.length} mezzi registrati${filtered.length !== vehicles.length ? ` · ${filtered.length} corrispondono ai filtri` : ''}`}
        actions={
          <Button variant="primary" onClick={() => setCreating(true)} disabled={!companyId}>
            <Plus size={16} /> Nuovo mezzo
          </Button>
        }
      />

      <FleetFilters
        query={query}
        onQuery={setQuery}
        typeId={typeId}
        onTypeId={setTypeId}
        status={status}
        onStatus={setStatus}
        showArchived={showArchived}
        onShowArchived={setShowArchived}
      />

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Truck size={20} />}
            title={
              vehicles.length === 0
                ? 'Nessun mezzo in questa azienda'
                : 'Nessun mezzo corrisponde ai filtri'
            }
            description={
              vehicles.length === 0
                ? 'Aggiungi il primo mezzo per poter pianificare i percorsi e calcolare i costi.'
                : 'Prova ad allargare la ricerca o a rimuovere qualche filtro.'
            }
            action={
              vehicles.length === 0 && (
                <Button variant="primary" onClick={() => setCreating(true)}>
                  <Plus size={16} /> Aggiungi mezzo
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="flex-1 grid gap-3 content-start grid-cols-[repeat(auto-fill,minmax(min(290px,100%),1fr))]">
          {filtered.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              driverName={vehicle.driverId ? driverNames.get(vehicle.driverId) : undefined}
              expiry={worstScheduleStatus(schedulesByVehicle.get(vehicle.id) ?? [], odometers)}
            />
          ))}
        </div>
      )}

      {companyId && (
        <VehicleFormDialog
          open={creating}
          onClose={() => setCreating(false)}
          companyId={companyId}
        />
      )}
    </PageContainer>
  )
}
