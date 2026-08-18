import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Dialog, Field, Input, Select, Switch } from '@/components/ui'
import { useDepots, useVehicles } from '@/app/data'
import { tripRepo } from '@/db/repositories'
import { vehicleType } from '@/entities/vehicleTypes'

export interface TripFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
}

export function TripFormDialog({ open, onClose, companyId }: TripFormDialogProps) {
  const navigate = useNavigate()
  const depots = useDepots(companyId)
  const vehicles = useVehicles(companyId)

  const [name, setName] = useState('')
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [depotId, setDepotId] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const [returnToDepot, setReturnToDepot] = useState(true)

  useEffect(() => {
    if (!depotId && depots.length > 0) setDepotId(depots.find((d) => d.isDefault)?.id ?? depots[0].id)
  }, [depots, depotId])

  useEffect(() => {
    if (!vehicleId && vehicles.length > 0) setVehicleId(vehicles[0].id)
  }, [vehicles, vehicleId])

  const create = async () => {
    if (!depotId) return
    const trip = await tripRepo.create({
      companyId,
      name: name.trim() || 'Nuovo viaggio',
      date: new Date(date).toISOString(),
      status: 'draft',
      depotId,
      vehicleIds: vehicleId ? [vehicleId] : [],
      returnToDepot,
    })
    onClose()
    navigate(`/trips/${trip.id}`)
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nuovo viaggio"
      description="Le tappe si aggiungono nel passo successivo, direttamente sulla mappa."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void create()} disabled={!depotId}>
            Crea e pianifica
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Nome del viaggio">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Consegne Nord-Ovest"
            autoFocus
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Partenza da">
            <Select value={depotId} onChange={(event) => setDepotId(event.target.value)}>
              {depots.map((depot) => (
                <option key={depot.id} value={depot.id}>{depot.name}</option>
              ))}
            </Select>
          </Field>
        </div>
        <Field label="Mezzo assegnato" hint="Determina il profilo usato per calcolare l'itinerario">
          <Select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            <option value="">Da assegnare più avanti</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} — {vehicleType(vehicle.typeId).short}
              </option>
            ))}
          </Select>
        </Field>
        <Switch checked={returnToDepot} onChange={setReturnToDepot} label="Ritorno alla sede a fine giro" />
      </div>
    </Dialog>
  )
}
