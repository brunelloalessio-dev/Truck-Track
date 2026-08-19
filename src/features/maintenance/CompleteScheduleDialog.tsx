import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, Field, Input } from '@/components/ui'
import { maintenanceTypeLabel } from '@/entities/maintenanceTypes'
import { maintenanceScheduleRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { todayIso } from '@/lib/day'
import { numberText, optionalNumber } from './numberField'
import { suggestNextDue } from './nextDue'
import type { MaintenanceSchedule } from '@/entities/maintenance'

export interface CompleteScheduleDialogProps {
  open: boolean
  onClose: () => void
  schedule?: MaintenanceSchedule
  /** L'odometro attuale del mezzo, quando l'intestatario è un mezzo. */
  currentOdometerKm?: number
}

/**
 * **«Segna come fatta»**, che è il gesto attorno a cui gira tutto il registro.
 *
 * Il verbo non è «saldare», ed è una scelta dichiarata: era nato quando ogni scadenza era una spesa
 * del mezzo, e con il criterio di [D25] metà delle righe non si saldano — una patente si rinnova,
 * una visita medica si fa. Per questo **l'importo è facoltativo**: una CQC rinnovata è una scadenza
 * chiusa anche senza uno scontrino.
 *
 * Chiudere produce un movimento **e** sposta la scadenza in avanti, in una transazione sola. Le due
 * cose separate sarebbero un movimento nato senza che la scadenza si sposti, cioè una scadenza già
 * fatta che continua a comparire fra le incombenze.
 *
 * **La data nuova si propone ma non si impone**, e per le persone non si propone affatto: una
 * patente rinnovata ha la data che c'è scritta sopra, non «oggi più cinque anni». Il perché sta in
 * `nextDue.ts`, che è dove la regola vive e si collauda.
 */
export function CompleteScheduleDialog({
  open,
  onClose,
  schedule,
  currentOdometerKm,
}: CompleteScheduleDialogProps) {
  const [date, setDate] = useState(todayIso())
  const [amount, setAmount] = useState('')
  const [odometerKm, setOdometerKm] = useState('')
  const [supplier, setSupplier] = useState('')
  const [description, setDescription] = useState('')
  const [nextDueDate, setNextDueDate] = useState('')
  const [nextOdometerKm, setNextOdometerKm] = useState('')
  const [saving, setSaving] = useState(false)

  const isVehicle = schedule?.subjectKind === 'vehicle'
  const byKm = schedule?.dueDate === undefined
  const recurring = schedule?.recurrence !== undefined

  useEffect(() => {
    if (!open || !schedule) return
    const today = todayIso()
    setDate(today)
    setAmount(numberText(schedule.expectedAmount))
    setOdometerKm(numberText(schedule.subjectKind === 'vehicle' ? currentOdometerKm : undefined))
    setSupplier('')
    setDescription('')
    const suggested = suggestNextDue({
      subjectKind: schedule.subjectKind,
      recurrence: schedule.recurrence,
      previousDueDate: schedule.dueDate,
      previousDueOdometerKm: schedule.dueOdometerKm,
      odometerKm: currentOdometerKm,
      completedOn: today,
    })
    setNextDueDate(suggested?.dueDate ?? '')
    setNextOdometerKm(numberText(suggested?.dueOdometerKm))
  }, [open, schedule, currentOdometerKm])

  if (!schedule) return null

  const save = async () => {
    // Una scadenza ricorrente senza la data nuova tornerebbe a non avere scadenza: la validazione
    // la rifiuterebbe, e l'utente vedrebbe un messaggio tecnico invece della domanda vera.
    if (recurring && !byKm && !nextDueDate) {
      toast.error(
        'Indica la nuova scadenza: per una persona la data è quella scritta sul documento.',
      )
      return
    }
    setSaving(true)
    try {
      await maintenanceScheduleRepo.complete(
        schedule.id,
        {
          companyId: schedule.companyId,
          subjectKind: schedule.subjectKind,
          subjectId: schedule.subjectId,
          typeId: schedule.typeId,
          date,
          description: description.trim() || undefined,
          supplier: supplier.trim() || undefined,
          amount: optionalNumber(amount),
          odometerKm: isVehicle ? optionalNumber(odometerKm) : undefined,
        },
        recurring
          ? byKm
            ? { dueOdometerKm: optionalNumber(nextOdometerKm) }
            : { dueDate: nextDueDate }
          : undefined,
      )
      toast.success(
        recurring
          ? 'Fatta: la scadenza si è spostata in avanti.'
          : 'Fatta: la scadenza si esaurisce qui.',
      )
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile chiudere la scadenza.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Segna come fatta: ${maintenanceTypeLabel(schedule.typeId)}`}
      description={
        recurring
          ? 'Nasce una voce nel registro e la scadenza si sposta in avanti.'
          : 'Nasce una voce nel registro e la scadenza si esaurisce.'
      }
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={saving}>
            Segna come fatta
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          <Field label="Quando è stata fatta">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Fornitore">
            <Input value={supplier} onChange={(e) => setSupplier(e.target.value)} />
          </Field>
        </div>

        {/* Campi numerici brevi con etichetta breve: restano su due colonne anche stretto, perché
            si leggono confrontandoli fra loro. È l'eccezione dichiarata alla colonna singola. */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Importo" hint="Facoltativo">
            <Input
              type="number"
              inputMode="decimal"
              min={0}
              step={10}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="€"
            />
          </Field>
          {isVehicle && (
            <Field label="Chilometri">
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                placeholder="km"
              />
            </Field>
          )}
        </div>

        <Field label="Descrizione">
          <Input value={description} onChange={(e) => setDescription(e.target.value)} />
        </Field>

        {recurring &&
          (byKm ? (
            <Field
              label="Prossima scadenza"
              hint="Calcolata dalla cadenza sui chilometri di adesso"
            >
              <Input
                type="number"
                inputMode="numeric"
                min={0}
                step={1000}
                value={nextOdometerKm}
                onChange={(e) => setNextOdometerKm(e.target.value)}
                placeholder="km"
              />
            </Field>
          ) : (
            <Field
              label="Prossima scadenza"
              hint={
                schedule.subjectKind === 'driver'
                  ? 'Da compilare: è la data che c’è scritta sul documento rinnovato, non un calcolo'
                  : 'Contata dalla scadenza vecchia, non da oggi: si può cambiare'
              }
            >
              <Input
                type="date"
                value={nextDueDate}
                onChange={(e) => setNextDueDate(e.target.value)}
              />
            </Field>
          ))}
      </div>
    </Dialog>
  )
}
