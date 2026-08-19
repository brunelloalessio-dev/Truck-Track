import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button, Dialog, Field, Input, Textarea } from '@/components/ui'
import { driverRepo } from '@/db/repositories'
import { showError } from '@/app/errors'
import { driverDraftSchema, type DriverDraft } from './driverFormSchema'
import type { Driver } from '@/entities/maintenance'

export interface DriverFormDialogProps {
  open: boolean
  onClose: () => void
  companyId: string
  driver?: Driver
}

const EMPTY: DriverDraft = { name: '', phone: '', email: '', licenceNumber: '', notes: '' }

function toDraft(driver: Driver): DriverDraft {
  return {
    name: driver.name,
    phone: driver.phone ?? '',
    email: driver.email ?? '',
    licenceNumber: driver.licenceNumber ?? '',
    notes: driver.notes ?? '',
  }
}

/**
 * I campi vuoti si salvano come **assenti**, non come stringhe vuote: `undefined` esplicito è la
 * forma con cui `Table.update` cancella una chiave, mentre una stringa vuota resterebbe in archivio
 * come un valore che nessuno ha inserito.
 */
function cleaned(draft: DriverDraft) {
  return {
    name: draft.name.trim(),
    phone: draft.phone?.trim() || undefined,
    email: draft.email?.trim() || undefined,
    licenceNumber: draft.licenceNumber?.trim() || undefined,
    notes: draft.notes?.trim() || undefined,
  }
}

export function DriverFormDialog({ open, onClose, companyId, driver }: DriverFormDialogProps) {
  const form = useForm<DriverDraft>({
    resolver: zodResolver(driverDraftSchema),
    defaultValues: driver ? toDraft(driver) : EMPTY,
  })
  const { errors } = form.formState

  // Il dialogo resta montato da chiuso: senza questo, annullando e riaprendo la stessa persona il
  // form ripartirebbe con dentro le modifiche appena scartate. È lo stesso motivo del form mezzo.
  useEffect(() => {
    if (open) form.reset(driver ? toDraft(driver) : EMPTY)
  }, [open, driver, form])

  const save = form.handleSubmit(async (draft) => {
    try {
      if (driver) await driverRepo.update(driver.id, cleaned(draft))
      else await driverRepo.create({ ...cleaned(draft), companyId })
      toast.success(driver ? `"${draft.name}" aggiornata.` : `"${draft.name}" aggiunta.`)
      onClose()
    } catch (error) {
      showError(error, 'Non è stato possibile salvare la persona.')
    }
  })

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={driver ? 'Modifica persona' : 'Nuova persona'}
      description="Nome e contatti. Patente, CQC e visita medica si registrano come scadenze."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()}>
            Salva
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
        <Field label="Nome e cognome" error={errors.name?.message} className="tablet:col-span-2">
          <Input {...form.register('name')} placeholder="Marco Rossi" autoFocus />
        </Field>
        <Field label="Telefono">
          <Input {...form.register('phone')} placeholder="+39 333 1234567" inputMode="tel" />
        </Field>
        <Field label="Email">
          <Input {...form.register('email')} placeholder="marco.rossi@example.it" />
        </Field>
        <Field
          label="Numero di patente"
          hint="La scadenza si registra come voce del registro, non qui"
          className="tablet:col-span-2"
        >
          <Input {...form.register('licenceNumber')} placeholder="VI1234567X" />
        </Field>
        <Field label="Note" className="tablet:col-span-2">
          <Textarea {...form.register('notes')} placeholder="Annotazioni" />
        </Field>
      </div>
    </Dialog>
  )
}
