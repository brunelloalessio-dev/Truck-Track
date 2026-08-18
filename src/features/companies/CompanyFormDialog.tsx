import { useEffect, useState } from 'react'
import { Button, Dialog, Field, Input } from '@/components/ui'
import { companyRepo } from '@/db/repositories'
import type { Company } from '@/entities/types'

/**
 * Il campo `color` dell'azienda resta nel modello dati ma non ha più una scelta né un effetto:
 * l'interfaccia è monocromatica e la tessera porta già l'iniziale, che identifica da sola.
 * Si conserva un valore fisso per non rompere backup e importazioni già esistenti.
 */
const DEFAULT_COLOR = '#18181b'

export interface CompanyFormDialogProps {
  open: boolean
  onClose: () => void
  company?: Company | null
}

export function CompanyFormDialog({ open, onClose, company }: CompanyFormDialogProps) {
  const [name, setName] = useState('')
  const [vat, setVat] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')

  useEffect(() => {
    setName(company?.name ?? '')
    setVat(company?.vat ?? '')
    setAddress(company?.address ?? '')
    setEmail(company?.email ?? '')
    setPhone(company?.phone ?? '')
  }, [company, open])

  const save = async () => {
    if (!name.trim()) return
    const payload = { name: name.trim(), vat, address, email, phone, color: company?.color ?? DEFAULT_COLOR }
    if (company) await companyRepo.update(company.id, payload)
    else await companyRepo.create(payload)
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={company ? 'Modifica azienda' : 'Nuova azienda'}
      description="Ogni azienda ha una propria flotta, rubrica e storico viaggi, separati dalle altre."
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button variant="primary" onClick={() => void save()} disabled={!name.trim()}>
            {company ? 'Salva' : 'Crea azienda'}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Ragione sociale">
          <Input value={name} onChange={(event) => setName(event.target.value)} autoFocus placeholder="Trasporti Rossi Srl" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Partita IVA">
            <Input value={vat} onChange={(event) => setVat(event.target.value)} />
          </Field>
          <Field label="Telefono">
            <Input value={phone} onChange={(event) => setPhone(event.target.value)} />
          </Field>
        </div>
        <Field label="Sede">
          <Input value={address} onChange={(event) => setAddress(event.target.value)} />
        </Field>
        <Field label="Email">
          <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
        </Field>
      </div>
    </Dialog>
  )
}
