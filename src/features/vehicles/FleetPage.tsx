import { useMemo, useState } from 'react'
import { Plus, Truck } from 'lucide-react'
import { Button, EmptyState, PageHeader } from '@/components/ui'
import { PageContainer } from '@/app/layout/PageContainer'
import { useActiveCompanyId, useVehicles } from '@/app/data'
import { FleetFilters } from './FleetFilters'
import { VehicleCard } from './VehicleCard'
import { VehicleFormDialog } from './VehicleFormDialog'

export function FleetPage() {
  const companyId = useActiveCompanyId()
  const vehicles = useVehicles(companyId)
  const [query, setQuery] = useState('')
  const [typeId, setTypeId] = useState('')
  const [status, setStatus] = useState('')
  const [creating, setCreating] = useState(false)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    return vehicles.filter((vehicle) => {
      if (typeId && vehicle.typeId !== typeId) return false
      if (status && vehicle.status !== status) return false
      if (!needle) return true
      return [vehicle.name, vehicle.plate, vehicle.brand, vehicle.model, vehicle.driverName]
        .filter(Boolean)
        .some((field) => field!.toLowerCase().includes(needle))
    })
  }, [vehicles, query, typeId, status])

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
            <VehicleCard key={vehicle.id} vehicle={vehicle} />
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
