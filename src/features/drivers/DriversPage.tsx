import { useId, useMemo, useState } from 'react'
import { Plus, Search, Users } from 'lucide-react'
import { Button, EmptyState, Input, PageHeader, Switch } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useDrivers, useMaintenanceSchedules, useVehicles } from '@/app/data'
import { worstScheduleStatus } from '@/features/maintenance/scheduleStatus'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { DriverCard } from './DriverCard'
import { DriverFormDialog } from './DriverFormDialog'

/**
 * La rubrica.
 *
 * **Esiste perché a un testo non si attacca una patente** — [D25]: finché l'autista era una stringa
 * su tre mezzi diversi, la stessa persona erano tre stringhe con tre scadenze da tenere allineate a
 * mano. Non è una gestione del personale, e il criterio che lo impedisce è lo stesso che sceglie le
 * scadenze: turni, ore di guida e buste paga non condizionano la circolazione del mezzo.
 */
export function DriversPage() {
  const companyId = useActiveCompanyId()
  const noteId = useId()
  const [showArchived, setShowArchived] = useState(false)
  const drivers = useDrivers(companyId, { includeArchived: showArchived })
  const vehicles = useVehicles(companyId, { includeArchived: true })
  const schedules = useMaintenanceSchedules(companyId)
  const [query, setQuery] = useState('')
  const [creating, setCreating] = useState(false)

  const vehiclesByDriver = useMemo(() => {
    const map = new Map<string, number>()
    for (const vehicle of vehicles) {
      if (vehicle.driverId) map.set(vehicle.driverId, (map.get(vehicle.driverId) ?? 0) + 1)
    }
    return map
  }, [vehicles])

  const schedulesByDriver = useMemo(() => {
    const map = new Map<string, typeof schedules>()
    for (const schedule of schedules) {
      if (schedule.subjectKind !== 'driver') continue
      const list = map.get(schedule.subjectId) ?? []
      list.push(schedule)
      map.set(schedule.subjectId, list)
    }
    return map
  }, [schedules])

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return drivers
    return drivers.filter((driver) =>
      [driver.name, driver.phone, driver.email, driver.licenceNumber]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle)),
    )
  }, [drivers, query])

  return (
    <PageContainer>
      <PageHeader
        title="Autisti"
        subtitle={`${drivers.length} persone in rubrica${filtered.length !== drivers.length ? ` · ${filtered.length} corrispondono alla ricerca` : ''}`}
        actions={
          <Button
            variant="primary"
            onClick={() => setCreating(true)}
            {...gatedBySetup(!companyId, noteId)}
          >
            <Plus size={16} /> Nuova persona
          </Button>
        }
      />

      {/* Senza titolare il pulsante è spento, e la riga dice perché: debito 8, D40. */}
      <SetupGapNote id={noteId} needs={['company']} className="mb-4" />

      <div className="flex flex-wrap items-center gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-subtle pointer-events-none"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cerca per nome, telefono, patente"
            className="pl-9"
            aria-label="Cerca nella rubrica"
          />
        </div>
        <Switch checked={showArchived} onChange={setShowArchived} label="Mostra archiviate" />
      </div>

      {filtered.length === 0 ? (
        <div className="flex-1 grid place-items-center">
          <EmptyState
            icon={<Users size={20} />}
            title={drivers.length === 0 ? 'La rubrica è vuota' : 'Nessuna persona corrisponde'}
            description={
              drivers.length === 0
                ? 'Aggiungi chi guida i mezzi: patente, CQC e visita medica diventano scadenze da tenere d’occhio.'
                : 'Prova ad allargare la ricerca.'
            }
            action={
              drivers.length === 0 && (
                <Button
                  variant="primary"
                  onClick={() => setCreating(true)}
                  {...gatedBySetup(!companyId, noteId)}
                >
                  <Plus size={16} /> Aggiungi persona
                </Button>
              )
            }
          />
        </div>
      ) : (
        <div className="flex-1 grid gap-3 content-start grid-cols-[repeat(auto-fill,minmax(min(290px,100%),1fr))]">
          {filtered.map((driver) => (
            <DriverCard
              key={driver.id}
              driver={driver}
              vehicleCount={vehiclesByDriver.get(driver.id) ?? 0}
              // Le scadenze di una persona non hanno mai la specie a chilometri, quindi la mappa
              // degli odometri qui è vuota per costruzione e non per dimenticanza.
              expiry={worstScheduleStatus(schedulesByDriver.get(driver.id) ?? [], new Map())}
            />
          ))}
        </div>
      )}

      {companyId && (
        <DriverFormDialog
          open={creating}
          onClose={() => setCreating(false)}
          companyId={companyId}
        />
      )}
    </PageContainer>
  )
}
