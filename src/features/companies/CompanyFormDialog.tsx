import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { ImagePlus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button, Dialog, Field, FieldGroup, Input } from '@/components/ui'
import { CompanyKindPicker } from './CompanyKindPicker'
import { companyRepo } from '@/db/repositories'
import { dataUrlByteSize, resizeImageToDataUrl } from '@/lib/imageResize'
import { bytes } from '@/lib/format'
import { showError } from '@/app/errors'
import type { Company, CompanyKind } from '@/entities/company'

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
  const [kind, setKind] = useState<CompanyKind>('business')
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
    setKind(company?.kind ?? 'business')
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

  const personal = kind === 'personal'
  const subject = personal ? 'garage' : 'azienda'

  const save = async () => {
    if (!name.trim() || saving || logoError) return
    // `logo` è sempre presente nel payload, anche quando vale `undefined`: `Table.update` di
    // Dexie tratta `undefined` come cancellazione solo se la chiave è passata, e ometterla
    // lascerebbe il vecchio logo al suo posto invece di rimuoverlo.
    /*
     * **Su un garage i quattro campi aziendali non entrano in archivio**, e la strada per
     * scriverceli è più corta di quanto sembri: il selettore nasce su «Azienda», quindi basta
     * compilare la partita IVA e **poi** passare a «Garage personale» perché quei valori restino
     * nello stato di React e finiscano nella riga di un titolare che quei campi non mostra più.
     * È lo stesso difetto che `cleaned()` del form mezzo risolve per i controlli smontati, ed è
     * un campo scritto e mai più letto — l'errore che [D16] ha già tolto una volta.
     */
    const payload = personal
      ? {
          name: name.trim(),
          vat: undefined,
          address: undefined,
          email: undefined,
          phone: undefined,
          logo,
        }
      : { name: name.trim(), vat, address, email, phone, logo }
    setSaving(true)
    try {
      // **`kind` sta solo nel ramo di creazione**, e non è una dimenticanza: la specie si sceglie
      // una volta sola. Passarla anche in modifica la renderebbe cambiabile da un payload
      // condiviso, senza che nessuno lo abbia deciso — e spostare un titolare fra le due specie
      // sposterebbe mezzi, viaggi e scadenze in un mondo che non è il loro.
      if (company) await companyRepo.update(company.id, payload)
      else await companyRepo.create({ ...payload, kind })
      // Il genere segue la specie: «creata» è di «azienda», e un garage non è un'azienda. Una
      // notifica che sgrammatica il proprio soggetto è il segnale che l'interfaccia è stata
      // adattata a metà — e questa è l'ultima frase che si legge dopo aver creato un garage.
      toast.success(
        company
          ? `"${payload.name}" ${personal ? 'aggiornato' : 'aggiornata'}.`
          : `"${payload.name}" ${personal ? 'creato' : 'creata'}.`,
      )
      onClose()
    } catch (error) {
      showError(error, `Non è stato possibile salvare ${personal ? 'il garage' : "l'azienda"}.`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={company ? `Modifica ${subject}` : 'Nuovo titolare'}
      description={
        personal
          ? 'Un garage personale ha i tuoi mezzi e i tuoi viaggi, tenuti separati dal lavoro.'
          : 'Ogni azienda ha una propria flotta, rubrica e storico viaggi, separati dalle altre.'
      }
      footer={
        <>
          <Button onClick={onClose}>Annulla</Button>
          <Button
            variant="primary"
            onClick={() => void save()}
            disabled={!name.trim() || saving || Boolean(logoError)}
          >
            {company ? 'Salva' : `Crea ${subject}`}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        {/* Solo alla nascita: vedi `CompanyKindPicker`, la specie non si cambia dopo. */}
        {!company && (
          <FieldGroup label="Di chi sono i mezzi">
            <CompanyKindPicker value={kind} onChange={setKind} />
          </FieldGroup>
        )}

        <Field label={personal ? 'Nome del garage' : 'Ragione sociale'}>
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoFocus
            placeholder={personal ? 'Auto di casa' : 'Trasporti Rossi Srl'}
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

        {/*
          I dati fiscali e di contatto sono di un'organizzazione, e su un garage personale non
          descrivono niente: chiederli lascerebbe quattro campi vuoti per sempre, e la scheda li
          mostrerebbe come mancanze. Il punto di partenza di un viaggio personale non è questo
          indirizzo — è una sede, e si gestisce da «Punti di partenza».
        */}
        {!personal && (
          <>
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
              <Input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </Field>
          </>
        )}
      </div>
    </Dialog>
  )
}
