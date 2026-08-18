import { useEffect, useState } from 'react'
import { Button, Dialog, Field, FieldGroup, Input } from '@/components/ui'
import { companyRepo } from '@/db/repositories'
import { cn } from '@/lib/cn'
import type { Company } from '@/entities/types'

const COLORS = ['#ff8a1f', '#5aa9ff', '#35c08a', '#a78bfa', '#f472b6', '#facc15']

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
  const [color, setColor] = useState(COLORS[0])

  useEffect(() => {
    setName(company?.name ?? '')
    setVat(company?.vat ?? '')
    setAddress(company?.address ?? '')
    setEmail(company?.email ?? '')
    setPhone(company?.phone ?? '')
    setColor(company?.color ?? COLORS[0])
  }, [company, open])

  const save = async () => {
    if (!name.trim()) return
    const payload = { name: name.trim(), vat, address, email, phone, color }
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
        <FieldGroup label="Colore identificativo">
          <div className="flex gap-2">
            {COLORS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setColor(option)}
                aria-pressed={color === option}
                className={cn(
                  'h-8 w-8 rounded-lg border-2 transition-transform',
                  color === option ? 'border-fg scale-110' : 'border-transparent',
                )}
                style={{ background: option }}
                aria-label={`Colore ${option}`}
              />
            ))}
          </div>
        </FieldGroup>
      </div>
    </Dialog>
  )
}
