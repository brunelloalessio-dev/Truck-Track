import { useEffect, useId, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Dialog, Field, Input, Select, Switch } from '@/components/ui'
import { useCompany, useDepots, useVehicles } from '@/app/data'
import { tripRepo } from '@/db/repositories'
import { vehicleType } from '@/entities/vehicleTypes'
import { SetupGapNote } from '@/features/onboarding/SetupGapNote'
import { gatedBySetup } from '@/features/onboarding/setupGaps'
import { parseClock } from '@/lib/format'
import { todayIso } from '@/lib/day'

/**
 * Quante persone, da un campo di testo. **Vuoto, zero e testo non numerico valgono tutti
 * «non dichiarato»**: è l'unica risposta onesta, e un `Number('')` che vale zero sarebbe «zero
 * persone in viaggio».
 */
function peopleCount(raw: string): number | undefined {
  const value = Number(raw.trim())
  return raw.trim() !== '' && Number.isInteger(value) && value >= 1 ? value : undefined
}

export interface TripFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
}

export function TripFormDialog({ open, onClose, companyId }: TripFormDialogProps) {
  const navigate = useNavigate()
  const noteId = useId()
  const depots = useDepots(companyId)
  const vehicles = useVehicles(companyId)
  // La specie del titolare per cui si sta creando: cambia le parole e i campi, non il modello.
  const company = useCompany(companyId)
  const personal = company?.kind === 'personal'

  const [name, setName] = useState('')
  // `todayIso()` e non `toISOString()`: questo valore finisce in un `<input type="date">`, che
  // mostra il **giorno locale** — di sera in Italia i due non coincidono, e il viaggio nascerebbe
  // datato domani senza che nessuno l'abbia chiesto.
  const [date, setDate] = useState(todayIso)
  const [depotId, setDepotId] = useState('')
  const [vehicleId, setVehicleId] = useState('')
  const [returnToDepot, setReturnToDepot] = useState(true)
  /*
   * **Vuoto vuol dire «non dichiarato», non «uno»** — vedi `Trip.people`. Si tiene come testo e non
   * come numero perché un campo che si sta svuotando passa per la stringa vuota, e trasformarla in
   * zero mentre si scrive è il difetto che `blankableNumber` esiste per togliere altrove.
   */
  const [people, setPeople] = useState('')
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
        // Solo dall'area personale, e solo se dichiarato: su un giro di consegne «in quanti
        // siete» non è una domanda che qualcuno pone.
        people: personal ? peopleCount(people) : undefined,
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
      description={
        personal
          ? 'Le tappe si aggiungono dopo, sulla mappa. Andata e ritorno è la norma: lascialo acceso.'
          : 'Le tappe si aggiungono nel passo successivo, direttamente sulla mappa.'
      }
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button
            variant="primary"
            onClick={() => void create()}
            {...gatedBySetup(!depotId, noteId)}
          >
            Crea e pianifica
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        {/*
          In cima al corpo e non in fondo: il corpo scorre e il piede no, quindi su un telefono una
          riga in fondo starebbe sotto la piega, lontana dal pulsante che spiega. **Dice la sede e
          non il mezzo** perché è la sola cosa che spegne il pulsante: un viaggio nasce anche «da
          assegnare più avanti». Debito 8, D40.
        */}
        <SetupGapNote id={noteId} needs={['depot']} variant="outline" />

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
          <Field label={personal ? 'Si parte da' : 'Partenza da'}>
            <Select value={depotId} onChange={(event) => setDepotId(event.target.value)}>
              {depots.map((depot) => (
                <option key={depot.id} value={depot.id}>
                  {depot.name}
                </option>
              ))}
            </Select>
          </Field>
        </div>
        <Field
          label={personal ? 'Con quale mezzo' : 'Mezzo assegnato'}
          hint={
            personal
              ? 'Si può cambiare dopo, e il confronto dirà con quale conviene'
              : "Determina il profilo usato per calcolare l'itinerario"
          }
        >
          <Select value={vehicleId} onChange={(event) => setVehicleId(event.target.value)}>
            <option value="">{personal ? 'Decido dopo' : 'Da assegnare più avanti'}</option>
            {vehicles.map((vehicle) => (
              <option key={vehicle.id} value={vehicle.id}>
                {vehicle.name} — {vehicleType(vehicle.typeId).short}
              </option>
            ))}
          </Select>
        </Field>
        {personal && (
          <Field
            label="In quanti siete"
            hint="Facoltativo — serve solo a dividere la spesa a fine viaggio"
          >
            <Input
              type="number"
              min={1}
              step={1}
              value={people}
              onChange={(event) => setPeople(event.target.value)}
              placeholder="1"
            />
          </Field>
        )}

        <Switch
          checked={returnToDepot}
          onChange={setReturnToDepot}
          label={personal ? 'Andata e ritorno' : 'Ritorno alla sede a fine giro'}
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
