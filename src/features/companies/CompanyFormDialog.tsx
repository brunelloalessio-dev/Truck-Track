import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Dialog, Field, FieldGroup, Input } from '@/components/ui'
import { companyRepo } from '@/db/repositories'
import { dataUrlByteSize, resizeImageToDataUrl } from '@/lib/imageResize'
import { bytes } from '@/lib/format'
import { showError } from '@/app/errors'
import type { Company } from '@/entities/types'

export interface CompanyFormDialogProps {
  open: boolean
  onClose: () => void
  company?: Company | null
}

/** Riquadro entro cui il logo si ridimensiona, mantenendo l'aspect ratio. */
const MAX_LOGO_DIMENSION = 256

/**
 * Soglia sulla data URL risultante, non sui pixel: è quella stringa a finire in ogni file di
 * backup esportato. 150 KB è già generoso per un PNG 256×256 compresso — un logo vero ci sta con
 * margine, un file che lo supera è quasi sempre una fotografia caricata per sbaglio al posto di un
 * disegno.
 */
const MAX_LOGO_BYTES = 150 * 1024

export function CompanyFormDialog({ open, onClose, company }: CompanyFormDialogProps) {
  const [name, setName] = useState('')
  const [vat, setVat] = useState('')
  const [address, setAddress] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [logo, setLogo] = useState<string | undefined>(undefined)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const logoInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setName(company?.name ?? '')
    setVat(company?.vat ?? '')
    setAddress(company?.address ?? '')
    setEmail(company?.email ?? '')
    setPhone(company?.phone ?? '')
    setLogo(company?.logo)
    setLogoError(null)
    // Il dialogo non si smonta mai fra un'apertura e l'altra (`CompaniesPage` lo tiene sempre
    // montato, cambia solo `open`): senza reset, chiudere il dialogo durante un salvataggio
    // ancora in volo e riaprirlo prima che finisca lascerebbe «Salva» disabilitato in silenzio,
    // per colpa di uno stato di un salvataggio ormai abbandonato.
    setSaving(false)
  }, [company, open])

  const handleLogoChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      const resized = await resizeImageToDataUrl(file, MAX_LOGO_DIMENSION)
      const size = dataUrlByteSize(resized)
      if (size > MAX_LOGO_BYTES) {
        setLogoError(
          `Il logo occupa ${bytes(size)}, oltre il limite di ${bytes(MAX_LOGO_BYTES)}: prova un'immagine più semplice o più piccola.`,
        )
        return
      }
      setLogoError(null)
      setLogo(resized)
    } catch (error) {
      showError(error, 'Non è stato possibile caricare il logo.')
    }
  }

  const save = async () => {
    if (!name.trim() || saving || logoError) return
    // `logo` è sempre presente nel payload, anche quando vale `undefined`: `Table.update` di
    // Dexie tratta `undefined` come cancellazione solo se la chiave è passata, e ometterla
    // lascerebbe il vecchio logo al suo posto invece di rimuoverlo.
    const payload = { name: name.trim(), vat, address, email, phone, logo }
    setSaving(true)
    try {
      if (company) await companyRepo.update(company.id, payload)
      else await companyRepo.create(payload)
      toast.success(company ? `"${payload.name}" aggiornata.` : `"${payload.name}" creata.`)
      onClose()
    } catch (error) {
      showError(error, "Non è stato possibile salvare l'azienda.")
    } finally {
      setSaving(false)
    }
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
          <Button
            variant="primary"
            onClick={() => void save()}
            disabled={!name.trim() || saving || Boolean(logoError)}
          >
            {company ? 'Salva' : 'Crea azienda'}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <Field label="Ragione sociale">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            placeholder="Trasporti Rossi Srl"
          />
        </Field>

        {/*
          `FieldGroup` e non `Field`: l'etichetta di `Field` si associa a **un** controllo, e qui
          i figli sono due bottoni — «Carica logo» e «Rimuovi». Un'etichetta cliccabile ne
          attiverebbe uno a caso, ed è esattamente il caso che il commento di `FieldGroup` descrive.
        */}
        <FieldGroup
          label="Logo"
          hint={
            logoError ? (
              <span role="alert" className="font-medium text-danger">
                {logoError}
              </span>
            ) : (
              'Immagine, max 256×256 px dopo il ridimensionamento'
            )
          }
        >
          <div className="flex items-center gap-3">
            {logo ? (
              <img
                src={logo}
                alt=""
                className="h-14 w-14 rounded-lg object-contain bg-surface-2 border border-border shrink-0"
              />
            ) : (
              <div className="h-14 w-14 rounded-lg grid place-items-center bg-surface-2 border border-border text-subtle shrink-0">
                <ImagePlus size={18} />
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <Button type="button" size="sm" onClick={() => logoInput.current?.click()}>
                {logo ? 'Cambia' : 'Carica logo'}
              </Button>
              {logo && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => {
                    setLogo(undefined)
                    setLogoError(null)
                  }}
                  aria-label="Rimuovi logo"
                >
                  <X size={14} />
                </Button>
              )}
            </div>
            <input
              ref={logoInput}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(event) => void handleLogoChange(event)}
            />
          </div>
        </FieldGroup>

        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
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
