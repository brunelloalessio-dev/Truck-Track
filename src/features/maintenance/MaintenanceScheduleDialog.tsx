import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, Field, Input, Select, Textarea } from '@/components/ui'
import { maintenanceType, maintenanceTypesFor } from '@/entities/maintenanceTypes'
import { maintenanceScheduleRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { SubjectPicker } from './SubjectPicker'
import { numberText, optionalNumber } from './numberField'
import type {
  Driver,
  MaintenanceRecurrence,
  MaintenanceSchedule,
  MaintenanceSubjectKind,
  MaintenanceTypeId,
} from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'
import type { Company } from '@/entities/company'
export interface MaintenanceScheduleDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  vehicles: Vehicle[]
  drivers: Driver[]
  company?: Company
  schedule?: MaintenanceSchedule
  fixedSubject?: { kind: MaintenanceSubjectKind; id: string }
}

/** Come torna una scadenza. Il terzo caso non è un ripiego: è la scadenza che si esaurisce. */
type Mode = 'months' | 'km' | 'once'

/**
 * Creazione e modifica di una scadenza.
 *
 * **Le tre specie stanno nella stessa tabella e qui si scelgono con un menu**: ricorrente a tempo,
 * ricorrente a chilometri, una volta sola. La forma cambia con la scelta perché i campi cambiano
 * davvero — una scadenza a chilometri non ha una data, ne ha un odometro — e mostrarli tutti
 * insieme farebbe credere che si possano riempire entrambi, che il modello vieta apposta.
 *
 * **La specie a chilometri compare solo su un mezzo**: una persona non ha un odometro, e l'azienda
 * nemmeno.
 */
export function MaintenanceScheduleDialog({
  open,
  onClose,
  companyId,
  vehicles,
  drivers,
  company,
  schedule,
  fixedSubject,
}: MaintenanceScheduleDialogProps) {
  const [kind, setKind] = useState<MaintenanceSubjectKind>('vehicle')
  const [subjectId, setSubjectId] = useState('')
  const [typeId, setTypeId] = useState<MaintenanceTypeId>('revision')
  const [mode, setMode] = useState<Mode>('months')
  const [dueDate, setDueDate] = useState('')
  const [dueOdometerKm, setDueOdometerKm] = useState('')
  const [months, setMonths] = useState('')
  const [km, setKm] = useState('')
  const [expectedAmount, setExpectedAmount] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) return
    const startKind = schedule?.subjectKind ?? fixedSubject?.kind ?? 'vehicle'
    setKind(startKind)
    setSubjectId(
      schedule?.subjectId ??
        fixedSubject?.id ??
        (startKind === 'vehicle' ? (vehicles[0]?.id ?? '') : (drivers[0]?.id ?? '')),
    )
    const startType = schedule?.typeId ?? maintenanceTypesFor(startKind)[0]?.id ?? 'revision'
    setTypeId(startType)
    const recurrence = schedule?.recurrence
    setMode(recurrence === undefined ? 'once' : 'km' in recurrence ? 'km' : 'months')
    setDueDate(schedule?.dueDate?.slice(0, 10) ?? '')
    setDueOdometerKm(numberText(schedule?.dueOdometerKm))
    setMonths(
      numberText(
        recurrence && 'months' in recurrence
          ? recurrence.months
          : (maintenanceType(startType).suggestedMonths ?? undefined),
      ),
    )
    setKm(
      numberText(
        recurrence && 'km' in recurrence
          ? recurrence.km
          : (maintenanceType(startType).suggestedKm ?? undefined),
      ),
    )
    setExpectedAmount(numberText(schedule?.expectedAmount))
    setNotes(schedule?.notes ?? '')
  }, [open, schedule, fixedSubject, vehicles, drivers])

  const isVehicle = kind === 'vehicle'

  const changeType = (next: MaintenanceTypeId) => {
    setTypeId(next)
    // La cadenza del catalogo è un **suggerimento** e si propone solo su una scadenza nuova: su una
    // che esiste, sovrascrivere ciò che l'utente aveva scritto sarebbe una modifica non richiesta.
    if (schedule) return
    const def = maintenanceType(next)
    if (def.suggestedKm !== undefined && isVehicle) {
      setMode('km')
      setKm(String(def.suggestedKm))
    } else if (def.suggestedMonths !== undefined) {
      setMode('months')
      setMonths(String(def.suggestedMonths))
    }
  }

  const changeSubject = (nextKind: MaintenanceSubjectKind, nextId: string) => {
    setKind(nextKind)
    setSubjectId(nextId)
    const allowed = maintenanceTypesFor(nextKind)
    if (!allowed.some((type) => type.id === typeId)) setTypeId(allowed[0]?.id ?? 'revision')
    // Una scadenza a chilometri su una persona non esiste: la validazione la rifiuterebbe, ma senza
    // dirlo finché non si preme Salva.
    if (nextKind !== 'vehicle' && mode === 'km') setMode('months')
  }

  const save = async () => {
    if (!subjectId) {
      toast.error('Scegli a chi si riferisce la scadenza.')
      return
    }
    const byKm = mode === 'km'
    if (byKm && optionalNumber(dueOdometerKm) === undefined) {
      toast.error('Indica a quanti chilometri scade.')
      return
    }
    if (!byKm && !dueDate) {
      toast.error('Indica la data di scadenza.')
      return
    }

    let recurrence: MaintenanceRecurrence | undefined
    if (mode === 'months') {
      const value = optionalNumber(months)
      recurrence = value === undefined || value <= 0 ? undefined : { months: Math.round(value) }
    } else if (mode === 'km') {
      const value = optionalNumber(km)
      recurrence = value === undefined || value <= 0 ? undefined : { km: Math.round(value) }
    }

    setSaving(true)
    try {
      const payload = {
        companyId,
        subjectKind: kind,
        subjectId,
        typeId,
        // Le due scadenze si escludono, e la chiave che non vale va **cancellata** con `undefined`
        // esplicito: cambiando una scadenza da chilometri a data, una chiave omessa lascerebbe in
        // archivio la vecchia e la riga scadrebbe due volte.
        dueDate: byKm ? undefined : dueDate,
        dueOdometerKm: byKm ? optionalNumber(dueOdometerKm) : undefined,
        recurrence,
        expectedAmount: optionalNumber(expectedAmount),
        notes: notes.trim() || undefined,
      }
      if (schedule) await maintenanceScheduleRepo.update(schedule.id, payload)
      else await maintenanceScheduleRepo.create(payload)
      toast.success(schedule ? 'Scadenza aggiornata.' : 'Scadenza creata.')
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile salvare la scadenza.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={schedule ? 'Modifica scadenza' : 'Nuova scadenza'}
      description="Quello che deve succedere: una data o dei chilometri, e ogni quanto torna."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={saving}>
            Salva
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {!fixedSubject && (
          <SubjectPicker
            kind={kind}
            id={subjectId}
            onChange={changeSubject}
            vehicles={vehicles}
            drivers={drivers}
            company={company}
          />
        )}

        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Tipo di scadenza">
            <Select
              value={typeId}
              onChange={(e) => changeType(e.target.value as MaintenanceTypeId)}
            >
              {maintenanceTypesFor(kind).map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Come torna">
            <Select value={mode} onChange={(e) => setMode(e.target.value as Mode)}>
              <option value="months">Ogni tot mesi</option>
              {/* La specie a chilometri esiste solo per un mezzo, e il menu non la offre altrove. */}
              {isVehicle && <option value="km">Ogni tot chilometri</option>}
              <option value="once">Una volta sola</option>
            </Select>
          </Field>
        </div>

        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          {mode === 'km' ? (
            <Field label="Scade a" hint="Odometro del mezzo: è una stima, non una data certa">
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={dueOdometerKm}
                onChange={(e) => setDueOdometerKm(e.target.value)}
                placeholder="km"
              />
            </Field>
          ) : (
            <Field label="Scade il">
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
          )}

          {mode === 'months' && (
            <Field label="Ogni quanti mesi">
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                value={months}
                onChange={(e) => setMonths(e.target.value)}
              />
            </Field>
          )}
          {mode === 'km' && (
            <Field label="Ogni quanti chilometri">
              <Input
                type="number"
                inputMode="numeric"
                min={1}
                step={1000}
                value={km}
                onChange={(e) => setKm(e.target.value)}
              />
            </Field>
          )}
          {mode === 'once' && (
            <Field label="Importo previsto" hint="Facoltativo">
              <Input
                type="number"
                inputMode="decimal"
                min={0}
                step={10}
                value={expectedAmount}
                onChange={(e) => setExpectedAmount(e.target.value)}
                placeholder="€"
              />
            </Field>
          )}
        </div>

        {mode !== 'once' && (
          <Field label="Importo previsto" hint="Facoltativo: serve a stimare la spesa in arrivo">
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              step={10}
              value={expectedAmount}
              onChange={(e) => setExpectedAmount(e.target.value)}
              placeholder="€"
            />
          </Field>
        )}

        <Field label="Note">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}
