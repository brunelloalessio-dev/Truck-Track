import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Dialog, Field, Input, Select, Switch } from '@/components/ui'
import { useDepots, useVehicles } from '@/app/data'
import { tripRepo } from '@/db/repositories'
import { vehicleType } from '@/entities/vehicleTypes'
import { parseClock } from '@/lib/format'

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
  // "HH:MM" o vuota: `parseClock` la converte in minuti dalla mezzanotte solo al salvataggio, con
  // la stessa distinzione fra «vuoto» e «non valido» che già usa `Stop.timeWindow`.
  const [startTime, setStartTime] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Il dialogo resta montato anche da chiuso: senza questo l'errore del tentativo precedente
  // sarebbe già lì alla riapertura, prima ancora che l'utente provi qualcosa.
  useEffect(() => {
    if (open) setError(null)
  }, [open])

  /*
   * **I predefiniti si applicano una volta per apertura, e non ogni volta che il campo è vuoto.**
   *
   * Era il contrario, e «Da assegnare più avanti» **non si riusciva a scegliere**: quell'opzione
   * vale stringa vuota, l'effetto dipendeva da `vehicleId`, e appena il valore si svuotava
   * l'effetto ripartiva riscrivendoci dentro il primo mezzo della flotta. Il menu tornava indietro
   * da solo, e un viaggio senza mezzo — che il modello ammette eccome, `vehicleIds: []` — non si
   * poteva creare.
   *
   * La causa è quella di sempre: **la stringa vuota voleva dire due cose diverse** — «non ho ancora
   * caricato la flotta» e «ho deciso di non assegnare nessuno» — e una condizione sola non può
   * distinguerle. Il riferimento tiene la differenza fuori dal valore, dove appartiene.
   *
   * Non basta guardare `open`: gli elenchi arrivano da `useLiveQuery` e possono essere ancora vuoti
   * nell'istante in cui il dialogo si apre. Si aspetta il primo elenco non vuoto, e da lì in poi la
   * scelta è dell'utente.
   */
  const prefilled = useRef(false)
  useEffect(() => {
    if (!open) {
      prefilled.current = false
      return
    }
    if (prefilled.current || depots.length === 0) return
    prefilled.current = true
    setDepotId(depots.find((depot) => depot.isDefault)?.id ?? depots[0].id)
    setVehicleId(vehicles[0]?.id ?? '')
  }, [open, depots, vehicles])

  const create = async () => {
    if (!depotId) return

    // Un campo data svuotato produce una data non valida, e `toISOString` su una data non valida
    // solleva: senza questa guardia il pulsante si limitava a non fare nulla.
    const parsedDate = new Date(date)
    if (Number.isNaN(parsedDate.getTime())) {
      setError('Inserisci una data valida.')
      return
    }

    try {
      setError(null)
      // Un campo vuoto resta `undefined`: un viaggio senza orario dichiarato non ne finge uno. Un
      // testo non riconosciuto da `parseClock` (non dovrebbe capitare da un `<input type="time">`,
      // ma non si assume) si comporta allo stesso modo, invece di bloccare la creazione del viaggio.
      const startTimeMinutes = parseClock(startTime) ?? undefined
      const trip = await tripRepo.create({
        companyId,
        name: name.trim() || 'Nuovo viaggio',
        date: parsedDate.toISOString(),
        status: 'draft',
        depotId,
        vehicleIds: vehicleId ? [vehicleId] : [],
        returnToDepot,
        startTimeMinutes,
      })
      onClose()
      navigate(`/trips/${trip.id}`)
    } catch {
      setError('Non è stato possibile creare il viaggio. Riprova.')
    }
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
        <div className="grid grid-cols-1 tablet:grid-cols-3 gap-3">
          <Field label="Data">
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </Field>
          <Field label="Ora di partenza" hint="Facoltativa">
            <Input
              type="time"
              value={startTime}
              onChange={(event) => setStartTime(event.target.value)}
            />
          </Field>
          <Field label="Partenza da">
            <Select value={depotId} onChange={(event) => setDepotId(event.target.value)}>
              {depots.map((depot) => (
                <option key={depot.id} value={depot.id}>
                  {depot.name}
                </option>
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
        <Switch
          checked={returnToDepot}
          onChange={setReturnToDepot}
          label="Ritorno alla sede a fine giro"
        />

        {error && (
          <p role="alert" className="text-[14px] text-danger">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  )
}
