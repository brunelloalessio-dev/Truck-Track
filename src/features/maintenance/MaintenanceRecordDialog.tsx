import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Button, Dialog, Field, Input, Select } from '@/components/ui'
import { maintenanceTypesFor } from '@/entities/maintenanceTypes'
import { maintenanceRecordRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { SubjectPicker } from './SubjectPicker'
import { todayIso } from '@/lib/day'
import { numberText, optionalNumber } from './numberField'
import type {
  Driver,
  MaintenanceRecord,
  MaintenanceSubjectKind,
  MaintenanceTypeId,
} from '@/entities/maintenance'
import type { Vehicle } from '@/entities/types'
import type { Company } from '@/entities/company'
export interface MaintenanceRecordDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  vehicles: Vehicle[]
  drivers: Driver[]
  company?: Company
  /** La voce da modificare. Assente = se ne registra una nuova. */
  record?: MaintenanceRecord
  /** L'intestatario già deciso, quando si arriva dalla scheda di un mezzo o di una persona. */
  fixedSubject?: { kind: MaintenanceSubjectKind; id: string }
}

/**
 * Registrazione di una voce del registro.
 *
 * **L'importo è facoltativo e i chilometri compaiono solo su un mezzo**: sono le due caselle dello
 * Step 17, e sono la stessa idea vista da due lati — il form non deve chiedere ciò che per questa
 * specie di intestatario non esiste. Una persona non ha un odometro, e una CQC rinnovata è una voce
 * del registro anche senza uno scontrino.
 */
export function MaintenanceRecordDialog({
  open,
  onClose,
  companyId,
  vehicles,
  drivers,
  company,
  record,
  fixedSubject,
}: MaintenanceRecordDialogProps) {
  const [kind, setKind] = useState<MaintenanceSubjectKind>('vehicle')
  const [subjectId, setSubjectId] = useState('')
  const [typeId, setTypeId] = useState<MaintenanceTypeId>('service')
  const [date, setDate] = useState(todayIso())
  const [description, setDescription] = useState('')
  const [supplier, setSupplier] = useState('')
  const [amount, setAmount] = useState('')
  const [odometerKm, setOdometerKm] = useState('')
  const [saving, setSaving] = useState(false)

  // Il dialogo resta montato da chiuso: senza il reset, riaprendolo si ritroverebbe dentro quello
  // che si era appena annullato. Stessa ragione del form mezzo e del form della rubrica.
  useEffect(() => {
    if (!open) return
    const startKind = record?.subjectKind ?? fixedSubject?.kind ?? 'vehicle'
    setKind(startKind)
    setSubjectId(
      record?.subjectId ??
        fixedSubject?.id ??
        (startKind === 'vehicle' ? (vehicles[0]?.id ?? '') : (drivers[0]?.id ?? '')),
    )
    setTypeId(record?.typeId ?? maintenanceTypesFor(startKind)[0]?.id ?? 'service')
    setDate(record?.date.slice(0, 10) ?? todayIso())
    setDescription(record?.description ?? '')
    setSupplier(record?.supplier ?? '')
    setAmount(numberText(record?.amount))
    setOdometerKm(numberText(record?.odometerKm))
  }, [open, record, fixedSubject, vehicles, drivers])

  const types = maintenanceTypesFor(kind)
  const isVehicle = kind === 'vehicle'

  const changeSubject = (nextKind: MaintenanceSubjectKind, nextId: string) => {
    setKind(nextKind)
    setSubjectId(nextId)
    // Un tipo che la specie nuova non ammette non si può tenere: lo rifiuterebbe la validazione,
    // ma senza dire nulla finché non si preme Salva. Si sceglie il primo tipo valido, subito.
    const allowed = maintenanceTypesFor(nextKind)
    if (!allowed.some((type) => type.id === typeId)) setTypeId(allowed[0]?.id ?? 'service')
    if (nextKind !== 'vehicle') setOdometerKm('')
  }

  const save = async () => {
    if (!subjectId) {
      toast.error('Scegli a chi si riferisce la voce.')
      return
    }
    setSaving(true)
    try {
      const payload = {
        companyId,
        subjectKind: kind,
        subjectId,
        typeId,
        date,
        description: description.trim() || undefined,
        supplier: supplier.trim() || undefined,
        // `undefined` esplicito su entrambi, e non è ridondante: svuotando un importo già scritto
        // la chiave va **cancellata** dalla riga, e una chiave omessa non è un'istruzione per
        // `Table.update` — il vecchio valore resterebbe in archivio.
        amount: optionalNumber(amount),
        odometerKm: isVehicle ? optionalNumber(odometerKm) : undefined,
      }
      if (record) await maintenanceRecordRepo.update(record.id, payload)
      else await maintenanceRecordRepo.create(payload)
      toast.success(record ? 'Voce aggiornata.' : 'Voce registrata.')
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile salvare la voce.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={record ? 'Modifica voce' : 'Registra una voce'}
      description="Quello che è successo: un intervento, un rinnovo, una spesa."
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
          <Field label="Tipo di voce">
            <Select value={typeId} onChange={(e) => setTypeId(e.target.value as MaintenanceTypeId)}>
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Data">
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
        </div>

        <Field label="Descrizione">
          <Input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tagliando 180.000 km"
          />
        </Field>

        {/* Importo e chilometri stanno su due colonne anche stretto: sono campi numerici brevi con
            etichetta breve, che si leggono confrontandoli fra loro. È l'unica eccezione dichiarata
            alla colonna singola. */}
        <div className="grid grid-cols-2 gap-3">
          <Field label="Importo" hint="Facoltativo: una patente rinnovata non ha uno scontrino">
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
            <Field label="Chilometri" hint="Odometro al momento dell’intervento">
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

        <Field label="Fornitore">
          <Input
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
            placeholder="Officina Zanella"
          />
        </Field>
      </div>
    </Dialog>
  )
}
