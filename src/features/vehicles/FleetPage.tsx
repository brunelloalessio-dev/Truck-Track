import { useId, useMemo, useState } from 'react'
import { Plus, Truck } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import {
  useActiveCompany,
  useActiveCompanyId,
  useDrivers,
  useMaintenanceSchedules,
  useTrips,
  useVehicles,
} from '@/app/data'
import {
  worstScheduleStatus,
  type OdometerByVehicleId,
} from '@/features/maintenance/scheduleStatus'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { isoDay, todayIso } from '@/lib/day'
import { FleetFilters } from './FleetFilters'
import { VehicleCard } from './VehicleCard'
import { VehicleFormDialog } from './VehicleFormDialog'

export function FleetPage() {
  const companyId = useActiveCompanyId()
  const noteId = useId()
  const company = useActiveCompany()
  const personal = company?.kind === 'personal'
  const [showArchived, setShowArchived] = useState(false)
  const vehicles = useVehicles(companyId, { includeArchived: showArchived })
  const drivers = useDrivers(companyId, { includeArchived: true })
  const schedules = useMaintenanceSchedules(companyId)
  const trips = useTrips(companyId)
  const [query, setQuery] = useState('')
  const [typeId, setTypeId] = useState('')
  const [status, setStatus] = useState('')
  const [powertrain, setPowertrain] = useState('')
  const [onlyAvailable, setOnlyAvailable] = useState(false)
  const [creating, setCreating] = useState(false)

  /**
   * Un mezzo è «impegnato oggi» quando compare in `vehicleIds` di un viaggio **in corso**
   * (`status === 'running'`) datato oggi — definizione confermata dal committente. Si raggruppa
   * una volta sola per tutta la griglia, sullo stesso modello di `schedulesByVehicle` qui sotto.
   */
  const busyVehicleIds = useMemo(() => {
    const today = todayIso()
    const ids = new Set<string>()
    for (const trip of trips) {
      // `trip.date` è un istante ISO completo (`parsedDate.toISOString()`, vedi
      // `TripFormDialog.tsx`), non un giorno piatto: va tagliato con `isoDay()` prima del
      // confronto, come fa già `maintenanceCosts.ts`. Confrontarlo con `todayIso()` senza tagliare
      // non avrebbe mai trovato una corrispondenza.
      if (trip.status !== 'running' || isoDay(trip.date) !== today) continue
      for (const vehicleId of trip.vehicleIds) ids.add(vehicleId)
    }
    return ids
  }, [trips])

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
      if (powertrain && vehicle.powertrain !== powertrain) return false
      if (onlyAvailable && (vehicle.status !== 'active' || busyVehicleIds.has(vehicle.id))) {
        return false
      }
      if (!needle) return true
      // Il nome di chi guida resta cercabile: era `vehicle.driverName`, ora arriva dalla rubrica —
      // toglierlo dalla ricerca sarebbe stata una perdita silenziosa di questa migrazione.
      const driverName = vehicle.driverId ? driverNames.get(vehicle.driverId) : undefined
      return [vehicle.name, vehicle.plate, vehicle.brand, vehicle.model, driverName]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle))
    })
  }, [vehicles, query, typeId, status, powertrain, onlyAvailable, busyVehicleIds, driverNames])

  return (
    <PageContainer>
      <PageHeader
        title="Flotta"
        subtitle={`${vehicles.length} mezzi registrati${filtered.length !== vehicles.length ? ` · ${filtered.length} corrispondono ai filtri` : ''}`}
        actions={
          <Button
            variant="primary"
            onClick={() => setCreating(true)}
            {...gatedBySetup(!companyId, noteId)}
          >
            <Plus size={16} /> Nuovo mezzo
          </Button>
        }
      />

      {/* Senza titolare il pulsante è spento, e la riga dice perché: debito 8, D40. */}
      <SetupGapNote id={noteId} needs={['company']} className="mb-4" />

      <FleetFilters
        query={query}
        onQuery={setQuery}
        typeId={typeId}
        onTypeId={setTypeId}
        status={status}
        onStatus={setStatus}
        powertrain={powertrain}
        onPowertrain={setPowertrain}
        showArchived={showArchived}
        onShowArchived={setShowArchived}
        onlyAvailable={onlyAvailable}
        onOnlyAvailable={setOnlyAvailable}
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
                // Anche questo pulsante era l'unico a non essere spento senza titolare: il clic
                // apriva un dialogo che qui sotto non si monta, e non succedeva niente.
                <Button
                  variant="primary"
                  onClick={() => setCreating(true)}
                  {...gatedBySetup(!companyId, noteId)}
                >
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
              personal={personal}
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
